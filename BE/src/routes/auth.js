// ============================================================
// src/routes/auth.js — Route xác thực & Quản lý phiên tài khoản STORE
//
// Cung cấp 3 API Endpoints:
//   1. POST /api/auth/register : Đăng ký tài khoản khách hàng mới.
//   2. POST /api/auth/login    : Đăng nhập hệ thống, cấp mã chứng thực JWT.
//   3. GET  /api/auth/me       : Xác thực token và lấy thông tin tài khoản hiện tại.
// ============================================================

const router = require('express').Router();
const bcrypt = require('bcryptjs'); // Thư viện băm mật khẩu một chiều an toàn
const jwt    = require('jsonwebtoken'); // Thư viện tạo và xác thực JSON Web Token
const db     = require('../db');

// ── 1. POST /api/auth/register ─────────────────────────────
// Xử lý tạo tài khoản mới cho khách hàng
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Kiểm tra dữ liệu đầu vào bắt buộc
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ họ tên, email và mật khẩu.' });
    }

    // Bước 1: Kiểm tra xem email này đã được ai đăng ký trước đó chưa
    // Tham số $1 trong db.query giúp chống lỗi SQL Injection tuyệt đối
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      // 409 Conflict: Xung đột dữ liệu đã tồn tại
      return res.status(409).json({ message: 'Email này đã được sử dụng bởi một tài khoản khác.' });
    }

    // Bước 2: Băm mật khẩu (Hash password)
    // Thuật toán bcrypt tự động sinh chuỗi Salt ngẫu nhiên và băm 10 vòng,
    // đảm bảo kể cả khi lộ CSDL thì mật khẩu gốc của người dùng vẫn được bảo vệ.
    const hash = bcrypt.hashSync(password, 10);

    // Bước 3: Lưu bản ghi người dùng mới vào bảng users của PostgreSQL
    // Cú pháp RETURNING id, name, email, role giúp lấy ngay thông tin vừa chèn
    const result = await db.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, hash, 'customer'] // Mặc định tài khoản đăng ký mới là role 'customer'
    );

    const newUser = result.rows[0];

    // Bước 4: Khởi tạo mã Token JWT cho phiên đăng nhập mới
    // Token chứa payload cơ bản và có thời hạn sử dụng là 7 ngày
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Trả về mã HTTP 201 Created kèm Token và thông tin user
    res.status(201).json({
      message: 'Đăng ký tài khoản STORE thành công!',
      token,
      user: newUser
    });
  } catch (err) {
    next(err); // Chuyển lỗi sang Global Error Handler trong index.js
  }
});

// ── 2. POST /api/auth/login ────────────────────────────────
// Xử lý đăng nhập cho cả Khách hàng và Quản trị viên
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Kiểm tra tính đầy đủ của thông tin đăng nhập
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ email và mật khẩu.' });
    }

    // Bước 1: Tìm người dùng trong cơ sở dữ liệu theo email
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // Nếu không tìm thấy người dùng
    if (!user) {
      // Dùng thông báo chung "Email hoặc mật khẩu không đúng" để tránh kẻ gian dò quét email
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    // Bước 2: So khớp mật khẩu người dùng nhập với chuỗi băm trong CSDL
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    // Bước 3: Tạo mã JWT Token chứa thông tin vai trò (role) của tài khoản
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Trả về Token và thông tin cơ bản của người dùng (loại trừ trường password)
    res.json({
      message: 'Đăng nhập thành công vào hệ thống STORE!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
});

// ── 3. GET /api/auth/me ────────────────────────────────────
// Dùng khi người dùng mở lại trang web để phục hồi phiên đăng nhập từ localStorage
router.get('/me', async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ message: 'Không tìm thấy header xác thực.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Token xác thực không hợp lệ.' });
    }

    // Giải mã và xác minh token
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Truy vấn thông tin người dùng mới nhất từ database
    const result = await db.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [payload.id]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Người dùng không còn tồn tại trên hệ thống.' });
    }

    res.json({ user });
  } catch (err) {
    res.status(401).json({ message: 'Phiên làm việc đã hết hạn hoặc không hợp lệ.' });
  }
});

module.exports = router;
