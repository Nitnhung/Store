// ============================================================
// index.js — Điểm khởi động của Server Backend (Application Entry Point)
// Hệ thống E-Commerce Thời Trang Nam STORE
//
// Chịu trách nhiệm:
//   1. Nạp các biến môi trường (.env) như PORT, DATABASE_URL, JWT_SECRET.
//   2. Khởi tạo ứng dụng Express.js.
//   3. Đăng ký các Middleware toàn cục:
//      - CORS: Cho phép giao diện Frontend (Vite port 5173) gọi API an toàn.
//      - Body Parser: Hỗ trợ phân tích dữ liệu JSON và URL-encoded form.
//      - Static File Serving: Phục vụ trực tiếp thư mục ảnh /uploads.
//   4. Đăng ký các nhóm Route xử lý nghiệp vụ RESTful API:
//      - /api/auth       : Đăng ký, đăng nhập, xác thực phiên người dùng.
//      - /api/products   : Tìm kiếm, lọc, phân trang, CRUD sản phẩm.
//      - /api/categories : Lấy danh mục sản phẩm.
//      - /api/orders     : Đặt hàng theo Transaction, xem lịch sử, cập nhật đơn.
//   5. Endpoint kiểm tra sức khỏe server (Health Check): GET /api/health.
//   6. Middleware xử lý lỗi tập trung toàn cục (Global Error Handler).
//   7. Lắng nghe kết nối TCP tại PORT quy định (Mặc định: 5000).
// ============================================================

// ── 1. Nạp biến môi trường ─────────────────────────────────
// Thư viện dotenv sẽ tìm file .env tại thư mục gốc của BE và đưa các cặp KEY=VALUE vào process.env
require('dotenv').config();

const express = require('express'); // Framework web backend tiêu chuẩn cho Node.js
const cors    = require('cors');    // Middleware cấu hình Cross-Origin Resource Sharing
const path    = require('path');    // Module tiện ích xử lý đường dẫn tập tin hệ điều hành

// Khởi tạo instance ứng dụng Express
const app = express();

// ── 2. Cấu hình Middleware toàn cục ─────────────────────────

// CORS (Cross-Origin Resource Sharing):
// Trình duyệt web có cơ chế bảo mật Same-Origin Policy chặn các request giữa 2 cổng khác nhau
// (Frontend chạy ở port 5173, Backend chạy ở port 5000).
// Cấu hình cors này cho phép client từ http://localhost:5173 gửi request kèm cookie/token xác thực.
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Cho phép Express tự động phân tích payload dạng JSON từ body của HTTP Request
// Ví dụ: req.body trong { "email": "thang@gmail.com", "password": "123" }
app.use(express.json());

// Cho phép Express đọc dữ liệu form-urlencoded truyền thống
// extended: true cho phép xử lý các object và array lồng nhau
app.use(express.urlencoded({ extended: true }));

// ── 3. Phục vụ tập tin tĩnh (Static Assets) ─────────────────
// Khi trình duyệt truy cập đường dẫn http://localhost:5000/uploads/ten_anh.jpg,
// Express sẽ tìm và trả về file vật lý tương ứng trong thư mục /BE/uploads/ trên ổ cứng máy chủ.
// path.join(__dirname, 'uploads') đảm bảo đường dẫn luôn chính xác trên cả Windows lẫn Linux.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── 4. Đăng ký các nhóm Route nghiệp vụ (RESTful Routes) ─────
// Kỹ thuật Modular Routing tách biệt mã nguồn thành các module chuyên biệt:
app.use('/api/auth',       require('./src/routes/auth'));       // Xác thực tài khoản & JWT
app.use('/api/products',   require('./src/routes/products'));   // Quản lý sản phẩm thời trang
app.use('/api/categories', require('./src/routes/categories')); // Quản lý danh mục
app.use('/api/orders',     require('./src/routes/orders'));     // Đơn hàng & Quản lý thanh toán

// ── 5. Endpoint kiểm tra trạng thái hoạt động (Health Check) ─
// Dùng để kiểm tra nhanh server có phản hồi tốt không, hoặc cấu hình trên các nền tảng đám mây
// Gọi: GET http://localhost:5000/api/health -> Trả về { "status": "ok" }
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', store: 'STORE Fashion API', time: new Date().toISOString() });
});

// ── 6. Middleware xử lý lỗi toàn cục (Global Error Handling) ─
// Middleware đặc biệt có 4 tham số (err, req, res, next).
// Khi bất kỳ route nào phát sinh lỗi không mong muốn hoặc gọi next(err),
// luồng xử lý sẽ nhảy ngay về đây để log lỗi và trả về mã lỗi HTTP 500 an toàn cho client.
app.use((err, req, res, next) => {
  console.error('❌ Lỗi hệ thống Backend:', err);
  res.status(500).json({
    message: err.message || 'Lỗi xử lý nội bộ tại máy chủ STORE',
    error: process.env.NODE_ENV === 'development' ? err : undefined
  });
});

// ── 7. Lắng nghe và khởi chạy Server ────────────────────────
// Lấy cổng PORT từ file .env, nếu không có thì mặc định chạy cổng 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 STORE Backend Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`📡 Kết nối API sẵn sàng phục vụ Frontend & DBeaver`);
  console.log(`====================================================`);
});
