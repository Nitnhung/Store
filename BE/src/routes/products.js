// ============================================================
// src/routes/products.js — Route quản lý sản phẩm thời trang STORE
//
// Cung cấp các API Endpoints:
//   1. GET    /api/products     : Lấy danh sách sản phẩm (Lọc đa tiêu chí, tìm kiếm, sắp xếp, phân trang).
//   2. GET    /api/products/:id : Lấy thông tin chi tiết một sản phẩm theo ID.
//   3. POST   /api/products     : Thêm sản phẩm mới kèm upload ảnh (Chỉ dành cho Admin).
//   4. PUT    /api/products/:id : Cập nhật thông tin sản phẩm và thay đổi ảnh (Chỉ dành cho Admin).
//   5. DELETE /api/products/:id : Xóa sản phẩm và dọn dẹp file ảnh trên ổ cứng (Chỉ dành cho Admin).
// ============================================================

const router = require('express').Router();
const multer = require('multer'); // Thư viện xử lý upload file multipart/form-data
const path   = require('path');
const fs     = require('fs');
const db     = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

// ── 1. Cấu hình Multer để lưu trữ file ảnh upload ───────────
// Thư mục lưu trữ ảnh vật lý trên máy chủ: /BE/uploads/
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình vị trí và quy tắc đặt tên file tránh trùng lặp
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); // Lấy đuôi mở rộng file (.jpg, .png...)
    // Tên file gồm: thời gian hiện tại (timestamp) + chuỗi ngẫu nhiên + phần mở rộng
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

// Middleware Multer kiểm soát bảo mật upload
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn kích thước file tối đa 5MB
  fileFilter: (req, file, cb) => {
    // Chỉ chấp nhận các file có định dạng hình ảnh hợp lệ (MIME type bắt đầu bằng image/)
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ cho phép tải lên định dạng hình ảnh (JPG, PNG, WEBP...)'));
    }
  },
});

// Hàm hỗ trợ chuẩn hóa kiểu dữ liệu cho sản phẩm
// (PostgreSQL trả kiểu NUMERIC dưới dạng chuỗi string để giữ độ chính xác thập phân;
// hàm này chuyển sang kiểu Number để Frontend dễ tính toán tiền tệ)
function formatProduct(p) {
  if (!p) return null;
  return {
    ...p,
    price: Number(p.price) || 0,
    stock: parseInt(p.stock, 10) || 0
  };
}

// ── 2. GET /api/products ───────────────────────────────────
// Lấy danh sách sản phẩm với các bộ lọc linh hoạt từ Query Parameters:
//   - q        : Từ khóa tìm kiếm theo tên sản phẩm (không phân biệt chữ hoa/thường).
//   - category : Lọc theo tên danh mục (ví dụ: 'Quần Jeans').
//   - minPrice : Giá thấp nhất.
//   - maxPrice : Giá cao nhất.
//   - sort     : Tiêu chí sắp xếp ('newest', 'price_asc', 'price_desc', 'name_asc').
//   - page     : Trang hiện tại (Mặc định: 1).
//   - limit    : Số lượng sản phẩm trên mỗi trang (Mặc định: 12).
router.get('/', async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

    // Khởi tạo khung câu lệnh SQL cơ bản kết nối bảng products và categories
    let sql = `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Bộ lọc 1: Tìm kiếm theo tên sản phẩm bằng toán tử ILIKE (Case-insensitive)
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND p.name ILIKE $${params.length}`;
    }

    // Bộ lọc 2: Lọc theo danh mục
    if (category) {
      params.push(category);
      sql += ` AND c.name = $${params.length}`;
    }

    // Bộ lọc 3: Lọc theo giá tối thiểu (minPrice)
    if (minPrice) {
      params.push(Number(minPrice));
      sql += ` AND p.price >= $${params.length}`;
    }

    // Bộ lọc 4: Lọc theo giá tối đa (maxPrice)
    if (maxPrice) {
      params.push(Number(maxPrice));
      sql += ` AND p.price <= $${params.length}`;
    }

    // Thực hiện truy vấn đếm tổng số bản ghi khớp tiêu chí lọc (phục vụ tính tổng số trang)
    const countSql = `SELECT COUNT(*) as c FROM (${sql}) as sub`;
    const countRes = await db.query(countSql, params);
    const total = parseInt(countRes.rows[0].c, 10);

    // Xử lý logic sắp xếp (Whitelist các trường an toàn, tránh SQL Injection qua ORDER BY)
    let orderClause = ' ORDER BY p.created_at DESC'; // Mặc định: Mới nhất
    if (sort === 'price_asc') {
      orderClause = ' ORDER BY p.price ASC';
    } else if (sort === 'price_desc') {
      orderClause = ' ORDER BY p.price DESC';
    } else if (sort === 'name_asc') {
      orderClause = ' ORDER BY p.name ASC';
    } else if (sort === 'oldest') {
      orderClause = ' ORDER BY p.created_at ASC';
    }

    // Xử lý phân trang bằng LIMIT và OFFSET
    // Ví dụ: Trang 2 với limit=12 thì OFFSET = (2 - 1) * 12 = 12 (bỏ qua 12 sản phẩm trang 1)
    params.push(Number(limit));
    sql += `${orderClause} LIMIT $${params.length}`;
    params.push((Number(page) - 1) * Number(limit));
    sql += ` OFFSET $${params.length}`;

    // Thực thi câu lệnh truy vấn chính
    const result = await db.query(sql, params);
    const products = result.rows.map(formatProduct);

    // Phản hồi kết quả về cho client
    res.json({
      products,
      total,
      page: Number(page),
      limit: Number(limit)
    });
  } catch (err) {
    next(err);
  }
});

// ── 3. GET /api/products/:id ───────────────────────────────
// Lấy thông tin chi tiết một sản phẩm theo ID kèm tên danh mục
router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [req.params.id]);

    const product = result.rows[0];
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong hệ thống STORE' });
    }

    res.json(formatProduct(product));
  } catch (err) {
    next(err);
  }
});

// ── 4. POST /api/products ──────────────────────────────────
// Thêm mới sản phẩm (Bắt buộc quyền Quản trị viên Admin)
router.post('/', authenticate, requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    const { name, description, price, stock, category_id } = req.body;

    // Kiểm tra dữ liệu bắt buộc
    if (!name || !price) {
      return res.status(400).json({ message: 'Tên sản phẩm và giá bán là thông tin bắt buộc' });
    }

    // Nếu người dùng có upload file ảnh thì lấy đường dẫn tĩnh, ngược lại để null
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    // Lưu vào bảng products
    const result = await db.query(
      `INSERT INTO products (name, description, price, stock, image, category_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        name,
        description || null,
        Number(price),
        Number(stock) || 0,
        image,
        category_id ? parseInt(category_id, 10) : null
      ]
    );

    // Truy vấn lại kèm category_name để trả về đầy đủ cho giao diện Admin
    const fullProd = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [result.rows[0].id]);

    res.status(201).json(formatProduct(fullProd.rows[0]));
  } catch (err) {
    next(err);
  }
});

// ── 5. PUT /api/products/:id ───────────────────────────────
// Chỉnh sửa sản phẩm hiện có (Bắt buộc quyền Admin)
router.put('/:id', authenticate, requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    // Kiểm tra sản phẩm có tồn tại trong CSDL không
    const existingRes = await db.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm cần cập nhật' });
    }

    const { name, description, price, stock, category_id } = req.body;

    // Xử lý logic file ảnh:
    let image = existing.image; // Mặc định giữ lại ảnh cũ
    if (req.file) {
      // Nếu có upload ảnh mới: xóa file ảnh cũ trên đĩa để tiết kiệm dung lượng lưu trữ
      if (existing.image && existing.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', '..', existing.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image = `/uploads/${req.file.filename}`;
    }

    // Thực thi lệnh cập nhật UPDATE
    await db.query(
      `UPDATE products
       SET name = $1, description = $2, price = $3, stock = $4, image = $5, category_id = $6
       WHERE id = $7`,
      [
        name !== undefined ? name : existing.name,
        description !== undefined ? description : existing.description,
        price !== undefined ? Number(price) : existing.price,
        stock !== undefined ? Number(stock) : existing.stock,
        image,
        category_id !== undefined ? (category_id ? parseInt(category_id, 10) : null) : existing.category_id,
        req.params.id
      ]
    );

    // Lấy lại dữ liệu hoàn chỉnh kèm tên danh mục
    const updatedRes = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [req.params.id]);

    res.json(formatProduct(updatedRes.rows[0]));
  } catch (err) {
    next(err);
  }
});

// ── 6. DELETE /api/products/:id ────────────────────────────
// Xóa sản phẩm khỏi hệ thống (Bắt buộc quyền Admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const existingRes = await db.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm cần xóa' });
    }

    // Xóa file ảnh vật lý trên máy chủ nếu có
    if (existing.image && existing.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '..', '..', existing.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    // Xóa bản ghi trong CSDL (Các bảng liên kết như order_items sẽ tự xử lý theo ràng buộc khóa ngoại)
    await db.query('DELETE FROM products WHERE id = $1', [req.params.id]);

    res.json({ message: 'Đã xóa sản phẩm thành công khỏi hệ thống STORE' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
