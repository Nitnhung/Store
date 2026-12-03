// ============================================================
// LoginPage.jsx — Trang đăng nhập tài khoản hệ thống STORE
// Chịu trách nhiệm:
//   1. Thu thập thông tin Email và Mật khẩu của người dùng.
//   2. Gọi hàm login() từ AuthContext (thực hiện POST /api/auth/login).
//   3. Lưu trữ JWT token và thông tin user vào localStorage.
//   4. Tự động điều hướng: nếu là Admin -> vào /admin, nếu là Khách hàng -> trang trước đó hoặc /.
//   5. Cung cấp nút tự động điền tài khoản mẫu Admin (Demo Admin Credentials).
// ============================================================

import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Lấy đường dẫn trang trước đó (nếu bị chặn bởi RequireAuth)
  const from = location.state?.from?.pathname || '/'

  // State biểu mẫu đăng nhập
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Xử lý gửi biểu mẫu đăng nhập
  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      // Nếu là quản trị viên thì chuyển thẳng vào trang Admin Portal
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại, vui lòng kiểm tra email hoặc mật khẩu')
    } finally {
      setLoading(false)
    }
  }

  // Tiện ích tự động điền tài khoản quản trị Demo cho bài thi/thuyết trình
  const fillAdminDemo = () => {
    setForm({ email: 'admin@store.com', password: 'admin123' })
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        {/* Logo thương hiệu STORE */}
        <div className="auth-brand-header">
          <span className="brand-word-icon">STORE</span>
          <span className="brand-orange-dot"></span>
        </div>

        <h1 className="auth-title">ĐĂNG NHẬP TÀI KHOẢN</h1>
        <p className="auth-subtitle">Đăng nhập để theo dõi đơn hàng và lưu giỏ hàng của bạn tại STORE</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email tài khoản *</label>
            <input
              className="form-control"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mật khẩu *</label>
            <input
              className="form-control"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button className="btn btn-brand btn-block btn-lg" type="submit" disabled={loading}>
            {loading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP NGAY'}
          </button>
        </form>

        <p className="auth-footer-switch">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="highlight-link">Đăng ký tài khoản mới</Link>
        </p>

        {/* Hộp thông tin tài khoản Demo phục vụ thuyết trình */}
        <div className="admin-demo-box">
          <div className="demo-header">
            <span>🔑 Tài khoản Demo Admin:</span>
            <button type="button" className="demo-fill-btn" onClick={fillAdminDemo}>
              Tự động điền
            </button>
          </div>
          <p className="demo-credentials">admin@store.com / admin123</p>
        </div>
      </div>
    </div>
  )
}
