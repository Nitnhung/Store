// ============================================================
// src/routes/orders.js — Route quản lý đơn hàng & Giao dịch thanh toán STORE
//
// Cung cấp các API Endpoints:
//   1. POST  /api/orders            : Khách hàng đặt hàng với PostgreSQL Transaction (ACID).
//   2. GET   /api/orders/my         : Khách hàng xem lịch sử các đơn hàng của chính mình.
//   3. GET   /api/orders            : Quản trị viên (Admin) xem toàn bộ đơn hàng trong hệ thống.
//   4. PATCH /api/orders/:id/status : Quản trị viên cập nhật trạng thái xử lý đơn hàng.
// ============================================================

const router = require('express').Router();
const db     = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

// Hàm chuẩn hóa dữ liệu đơn hàng (Chuyển chuỗi tiền tệ PostgreSQL thành Number)
function formatOrder(o) {
  if (!o) return null;
  return {
    ...o,
    total: Number(o.total) || 0,
    items: Array.isArray(o.items)
      ? o.items.map(it => ({
          ...it,
          price: Number(it.price) || 0,
          quantity: parseInt(it.quantity, 10) || 0
        }))
      : []
  };
}

// ── 1. POST /api/orders ────────────────────────────────────
// Quy trình đặt hàng quan trọng nhất hệ thống, sử dụng Database Transaction:
//   - Đảm bảo tính toàn vẹn dữ liệu ACID (Atomicity - Consistency - Isolation - Durability).
//   - Kỹ thuật Khóa dòng (Row-level Locking) với cú pháp "FOR UPDATE" để ngăn ngừa tranh chấp kho (Race Condition).
//   - Tự động trừ tồn kho khi tạo đơn thành công.
//   - Rollback (hoàn tác) toàn bộ nếu có bất kỳ sản phẩm nào hết hàng hoặc gặp sự cố.
router.post('/', authenticate, async (req, res, next) => {
  const { items, address, phone, note } = req.body;

  // Kiểm tra tính hợp lệ của giỏ hàng gửi lên
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Giỏ hàng của bạn đang trống. Vui lòng chọn sản phẩm.' });
  }

  // Kiểm tra thông tin giao nhận bắt buộc
  if (!address || !phone) {
    return res.status(400).json({ message: 'Vui lòng cung cấp địa chỉ nhận hàng và số điện thoại liên hệ.' });
  }

  // Lấy một kết nối chuyên biệt (Dedicated Client) từ Pool để quản lý Transaction
  const client = await db.getClient();
  try {
    // ── BƯỚC 1: BẮT ĐẦU GIAO DỊCH (BEGIN TRANSACTION) ──
    await client.query('BEGIN');

    let total = 0;
    const lines = [];

    // ── BƯỚC 2: KHÓA DÒNG VÀ KIỂM TRA TỒN KHO TỪNG SẢN PHẨM ──
    for (const item of items) {
      // Cú pháp "FOR UPDATE":
      // Khóa dòng sản phẩm này lại trong CSDL cho đến khi Transaction kết thúc.
      // Nếu có 2 khách hàng cùng đặt cái áo cuối cùng tại một thời điểm,
      // người thứ 2 sẽ phải chờ người thứ nhất hoàn tất, tránh tuyệt đối lỗi bán âm kho (Overselling).
      const prodRes = await client.query(
        'SELECT * FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );
      const product = prodRes.rows[0];

      // Nếu sản phẩm không tồn tại trong hệ thống
      if (!product) {
        await client.query('ROLLBACK'); // Hủy bỏ giao dịch
        return res.status(400).json({ message: `Sản phẩm #${item.product_id} không tồn tại trên hệ thống STORE.` });
      }

      // Kiểm tra số lượng tồn kho so với số lượng khách yêu cầu
      const requestedQty = parseInt(item.quantity, 10) || 1;
      if (product.stock < requestedQty) {
        await client.query('ROLLBACK'); // Hủy bỏ giao dịch ngay lập tức
        return res.status(400).json({
          message: `Sản phẩm "${product.name}" hiện chỉ còn ${product.stock} cái trong kho, không đủ đáp ứng số lượng bạn đặt.`
        });
      }

      // Tính tiền theo giá thực tế trong Database (không tin tưởng giá từ Frontend gửi lên)
      const price = Number(product.price);
      total += price * requestedQty;

      lines.push({
        product,
        quantity: requestedQty,
        price
      });
    }

    // ── BƯỚC 3: TẠO BẢN GHI ĐƠN HÀNG TRONG BẢNG ORDERS ──
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total, address, phone, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, total, address, phone, note || null]
    );

    const orderId = orderRes.rows[0].id;

    // ── BƯỚC 4: TẠO CHI TIẾT ĐƠN HÀNG & TRỪ TỒN KHO SẢN PHẨM ──
    for (const line of lines) {
      // Thêm bản ghi chi tiết đơn hàng (order_items)
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, line.product.id, line.quantity, line.price]
      );

      // Cập nhật giảm số lượng tồn kho của sản phẩm
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [line.quantity, line.product.id]
      );
    }

    // ── BƯỚC 5: XÁC NHẬN GIAO DỊCH THÀNH CÔNG (COMMIT) ──
    await client.query('COMMIT');

    // Phản hồi mã HTTP 201 Created cùng dữ liệu đơn hàng
    res.status(201).json(formatOrder(orderRes.rows[0]));
  } catch (err) {
    // Nếu có bất kỳ ngoại lệ nào xảy ra, rollback toàn bộ để CSDL không bị sai lệch
    await client.query('ROLLBACK');
    next(err);
  } finally {
    // Luôn giải phóng kết nối trả về lại Pool
    client.release();
  }
});

// ── 2. GET /api/orders/my ──────────────────────────────────
// Khách hàng xem lịch sử mua sắm của chính mình
// Sử dụng hàm tổng hợp nâng cao của PostgreSQL (json_agg & json_build_object)
// giúp lấy toàn bộ đơn hàng kèm mảng danh sách chi tiết sản phẩm chỉ trong 1 câu SQL duy nhất
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const sql = `
      SELECT
        o.*,
        COALESCE(
          json_agg(
            json_build_object(
              'id',           oi.id,
              'product_id',   oi.product_id,
              'product_name', p.name,
              'quantity',     oi.quantity,
              'price',        oi.price,
              'image',        p.image
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN products p     ON p.id = oi.product_id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;

    const result = await db.query(sql, [req.user.id]);
    res.json(result.rows.map(formatOrder));
  } catch (err) {
    next(err);
  }
});

// ── 3. GET /api/orders ─────────────────────────────────────
// Quản trị viên (Admin) xem danh sách tất cả các đơn hàng trong hệ thống STORE
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let sql = `
      SELECT
        o.*,
        u.name  as customer_name,
        u.email as customer_email,
        COALESCE(
          json_agg(
            json_build_object(
              'id',           oi.id,
              'product_id',   oi.product_id,
              'product_name', p.name,
              'quantity',     oi.quantity,
              'price',        oi.price,
              'image',        p.image
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM orders o
      LEFT JOIN users u        ON u.id = o.user_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN products p     ON p.id = oi.product_id
      WHERE 1=1
    `;
    const params = [];

    // Lọc theo trạng thái đơn nếu có
    if (status) {
      params.push(status);
      sql += ` AND o.status = $${params.length}`;
    }

    params.push(Number(limit));
    const limitPlaceholder = `$${params.length}`;
    params.push((Number(page) - 1) * Number(limit));
    const offsetPlaceholder = `$${params.length}`;

    sql += ` GROUP BY o.id, u.id ORDER BY o.created_at DESC LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}`;

    const result = await db.query(sql, params);
    res.json(result.rows.map(formatOrder));
  } catch (err) {
    next(err);
  }
});

// ── 4. PATCH /api/orders/:id/status ────────────────────────
// Quản trị viên cập nhật trạng thái đơn hàng (Ví dụ: 'Đang giao hàng', 'Đã giao')
router.patch('/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;

    // Danh sách các trạng thái được phép cập nhật
    const allowed = ['Đang xử lý', 'Đang giao hàng', 'Đã giao', 'Đã hủy'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Trạng thái cập nhật không hợp lệ.' });
    }

    const result = await db.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );

    const order = result.rows[0];
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng cần cập nhật.' });
    }

    res.json(formatOrder(order));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
