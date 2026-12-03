// ============================================================
// src/middleware/auth.js — Middleware xác thực JWT & Phân quyền người dùng
// Hệ thống E-Commerce Thời Trang Nam STORE
//
// Khái niệm Middleware trong Express.js:
//   - Là các hàm trung gian nằm giữa lúc Client gửi HTTP Request và lúc Server phản hồi HTTP Response.
//   - Cú pháp chuẩn: (req, res, next) => { ... }
//   - req  : Chứa toàn bộ thông tin yêu cầu gửi từ client (headers, body, params, query...).
//   - res  : Đối tượng dùng để gửi dữ liệu và mã trạng thái HTTP (status code) về cho client.
//   - next : Hàm chuyển giao quyền xử lý sang middleware hoặc controller tiếp theo trong chuỗi.
//
// File này cung cấp 2 Middleware cốt lõi:
//   1. authenticate : Xác thực danh tính người dùng qua JSON Web Token (JWT).
//   2. requireAdmin  : Kiểm tra phân quyền quản trị viên (Role-Based Access Control - RBAC).
// ============================================================

const jwt = require('jsonwebtoken'); // Thư viện chuẩn mã hóa và xác thực JSON Web Token

// ── 1. Middleware Xác Thực: authenticate ─────────────────────
// Mục đích: Xác nhận người dùng đã đăng nhập hợp lệ trước khi cho phép vào các trang cá nhân
// (ví dụ: tạo đơn hàng, xem lịch sử đơn, truy cập dữ liệu bảo mật).
//
// Quy trình xử lý:
//   Bước 1: Client gửi token trong HTTP Request Header: "Authorization: Bearer <token>"
//   Bước 2: Middleware trích xuất chuỗi token từ header.
//   Bước 3: Sử dụng jwt.verify() để kiểm tra chữ ký số (Signature) và hạn sử dụng (Expiration).
//   Bước 4: Nếu token chuẩn, gắn payload giải mã được vào req.user và gọi next() để tiếp tục.
//   Bước 5: Nếu token thiếu hoặc không hợp lệ, lập tức trả về mã lỗi 401 Unauthorized.
function authenticate(req, res, next) {
  // Lấy giá trị chuỗi từ header Authorization
  const authHeader = req.headers['authorization'];

  // Nếu không có header -> người dùng chưa đăng nhập
  if (!authHeader) {
    return res.status(401).json({ message: 'Không tìm thấy mã xác thực (Token). Vui lòng đăng nhập.' });
  }

  // Chuỗi header có dạng: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  // Tách chuỗi theo dấu cách ' ' để lấy phần thứ 2 chính là token
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Định dạng Token không hợp lệ.' });
  }

  try {
    // jwt.verify() thực hiện 2 nhiệm vụ bảo mật then chốt:
    //   1. Kiểm tra chữ ký bằng khóa bí mật JWT_SECRET để đảm bảo dữ liệu không bị sửa đổi.
    //   2. Kiểm tra thời gian hết hạn (ví dụ: token sống 7 ngày).
    // Nếu hợp lệ: trả về đối tượng payload đã lưu lúc đăng nhập: { id, email, name, role }
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Gắn thông tin người dùng vào req.user để các Route Handler phía sau có thể sử dụng
    // Ví dụ: req.user.id để lưu đơn hàng, req.user.role để kiểm tra quyền
    req.user = payload;

    // Chuyển giao sang Middleware hoặc Route Handler tiếp theo
    next();
  } catch (err) {
    // Xảy ra lỗi nếu token bị giả mạo chữ ký hoặc đã hết hạn
    return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn hoặc Token không hợp lệ.' });
  }
}

// ── 2. Middleware Phân Quyền Quản Trị: requireAdmin ───────────
// Mục đích: Bảo vệ các tác vụ nhạy cảm của hệ thống cửa hàng STORE
// (như: thêm sản phẩm mới, cập nhật giá, xóa sản phẩm, duyệt trạng thái đơn hàng).
//
// Lưu ý quan trọng: Middleware này PHẢI đặt sau `authenticate` trong chuỗi route,
// vì nó cần đọc thông tin `req.user` đã được middleware `authenticate` giải mã trước đó.
//
// Ví dụ sử dụng trong route:
//   router.post('/', authenticate, requireAdmin, upload.single('image'), handler);
function requireAdmin(req, res, next) {
  // Kiểm tra thuộc tính role trong req.user
  if (req.user?.role !== 'admin') {
    // Trả về mã lỗi 403 Forbidden: Đã đăng nhập nhưng không đủ thẩm quyền truy cập
    return res.status(403).json({ message: 'Quyền truy cập bị từ chối: Chỉ Quản trị viên (Admin) mới có quyền thực hiện thao tác này.' });
  }

  // Là Quản trị viên -> Cho phép tiếp tục xử lý
  next();
}

// Xuất các middleware để tái sử dụng trong các tập tin Route
module.exports = {
  authenticate,
  requireAdmin,
};
