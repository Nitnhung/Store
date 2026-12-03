// ============================================================
// src/db.js — Kết nối cơ sở dữ liệu PostgreSQL & Khởi tạo Schema
// Hệ thống E-Commerce Thời Trang Nam STORE
//
// Chịu trách nhiệm:
//   1. Quản lý hồ kết nối (Connection Pool) qua thư viện 'pg' (node-postgres).
//      - Tối ưu hiệu năng: Tái sử dụng kết nối thay vì mở/đóng liên tục.
//      - Giới hạn tải: Cho phép tối đa 20 kết nối đồng thời (max: 20).
//   2. Hỗ trợ 2 phương thức kết nối linh hoạt:
//      - Chuỗi URL: DATABASE_URL (tiện lợi khi deploy lên Supabase, Neon, Railway...).
//      - Các biến rời: PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD (tiện khi chạy nội bộ hoặc DBeaver).
//   3. Hàm initDB() tự động chạy khi khởi động:
//      - Tự động tạo 5 bảng quan hệ chuẩn (DDL: users, categories, products, orders, order_items).
//      - Tự động tạo tài khoản Quản trị viên (Admin) mặc định nếu chưa tồn tại.
//      - Tự động nạp 4 danh mục thời trang chuẩn của STORE.
//      - Tự động nạp 30 sản phẩm thời trang mẫu từ file JSON nếu bảng products đang trống.
//   4. Export hàm query tiện ích và getClient() phục vụ Transaction.
// ============================================================

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// ── 1. Thiết lập cấu hình kết nối PostgreSQL ────────────────
let poolConfig = {};

if (process.env.DATABASE_URL) {
  // Phương thức 1: Sử dụng chuỗi kết nối URL đầy đủ
  // postgresql://username:password@host:port/database_name
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    // Bật SSL nếu không phải chạy trên máy tính cục bộ localhost
    ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false }
  };
} else {
  // Phương thức 2: Sử dụng các tham số kết nối riêng lẻ (khớp với công cụ DBeaver)
  poolConfig = {
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432', 10),
    database: process.env.PGDATABASE || 'icondenim_store',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    max: 20,                          // Số lượng kết nối tối đa cùng lúc trong Pool
    idleTimeoutMillis: 30000,         // Thời gian giải phóng kết nối nhàn rỗi (30s)
    connectionTimeoutMillis: 5000,    // Hết thời gian chờ kết nối nếu máy chủ DB không phản hồi (5s)
  };
}

// Khởi tạo Connection Pool
const pool = new Pool(poolConfig);

// Lắng nghe sự kiện lỗi ngoài ý muốn trên một client nhàn rỗi trong Pool
pool.on('error', (err) => {
  console.error('❌ Lỗi phát sinh ngoài dự kiến trên Client PostgreSQL:', err.message);
});

// ── 2. Hàm khởi tạo cấu trúc CSDL và nạp dữ liệu mẫu (initDB) ─
async function initDB() {
  // Lấy một kết nối từ Pool ra để thực thi các lệnh khởi tạo
  const client = await pool.connect();
  try {
    console.log('🔄 Đang kiểm tra và khởi tạo cấu trúc CSDL PostgreSQL cho STORE...');

    // Bước 1: Tạo các bảng cơ sở dữ liệu nếu chưa tồn tại (DDL)
    await client.query(`
      -- Bảng người dùng (Khách hàng & Quản trị viên)
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Bảng danh mục sản phẩm thời trang
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
      );

      -- Bảng sản phẩm thời trang STORE
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price NUMERIC(12, 2) NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        image TEXT,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Bảng đơn hàng
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        total NUMERIC(12, 2) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Đang xử lý',
        address TEXT,
        phone VARCHAR(50),
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Bảng chi tiết từng món hàng trong đơn
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price NUMERIC(12, 2) NOT NULL
      );
    `);

    // Bước 2: Nạp tài khoản Admin quản trị mặc định (admin@store.com / admin123)
    const adminCheck = await client.query('SELECT id FROM users WHERE email = $1', ['admin@store.com']);
    if (adminCheck.rows.length === 0) {
      // Băm mật khẩu admin123 bằng thuật toán bcrypt an toàn (10 salt rounds)
      const hash = bcrypt.hashSync('admin123', 10);
      await client.query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
        ['Admin Quản Trị', 'admin@store.com', hash, 'admin']
      );
      console.log('✅ Đã tạo tài khoản Admin mặc định: admin@store.com / admin123');
    }

    // Bước 3: Nạp 4 Danh mục thời trang chủ đạo của STORE
    const categories = ['Quần Jeans', 'Áo Thun & Polo', 'Áo Khoác & Sơ Mi', 'Phụ Kiện & Khác'];
    for (const catName of categories) {
      // ON CONFLICT (name) DO NOTHING: nếu danh mục đã có thì bỏ qua, không gây lỗi trùng lặp
      await client.query(
        'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
        [catName]
      );
    }

    // Lấy bản đồ ánh xạ { [Tên danh mục]: ID } để liên kết khóa ngoại category_id cho sản phẩm
    const catRows = await client.query('SELECT id, name FROM categories');
    const catMap = {};
    catRows.rows.forEach(r => { catMap[r.name] = r.id; });

    // Bước 4: Nạp 30 sản phẩm thời trang mẫu nếu bảng products hiện đang trống
    const prodCountRes = await client.query('SELECT COUNT(*) as count FROM products');
    if (parseInt(prodCountRes.rows[0].count, 10) === 0) {
      const seedFile = path.join(__dirname, 'products_seed.json');
      if (fs.existsSync(seedFile)) {
        const seedProducts = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
        for (const p of seedProducts) {
          const categoryId = catMap[p.category] || null;
          await client.query(
            `INSERT INTO products (name, description, price, stock, image, category_id)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [p.name, p.description, p.price, p.stock, p.image, categoryId]
          );
        }
        console.log(`✅ Đã nạp thành công ${seedProducts.length} sản phẩm thời trang STORE vào PostgreSQL!`);
      }
    }

    console.log('✅ Kết nối và cấu hình cơ sở dữ liệu PostgreSQL cho STORE thành công!');
  } catch (err) {
    console.error('⚠️ Không thể khởi tạo database PostgreSQL:', err.message);
    console.error('👉 Vui lòng đảm bảo bạn đã tạo Database trên PostgreSQL (DBeaver) và cấu hình đúng thông tin trong file BE/.env');
  } finally {
    // Luôn luôn trả kết nối về lại Pool dù thành công hay xảy ra lỗi
    client.release();
  }
}

// Tự động gọi initDB() khi file này được import lần đầu
initDB().catch(() => {});

// Xuất các phương thức hỗ trợ tương tác CSDL
module.exports = {
  pool,
  // Helper thực thi một truy vấn đơn giản thông qua Pool: db.query('SELECT ...', [params])
  query: (text, params) => pool.query(text, params),
  // Helper lấy Client độc lập từ Pool để thực thi Transaction (BEGIN, COMMIT, ROLLBACK)
  getClient: () => pool.connect(),
  initDB,
};
