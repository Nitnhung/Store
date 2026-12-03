// ============================================================
// RegisterPage.jsx — Trang đăng ký thành viên mới của STORE
// Chịu trách nhiệm:
//   1. Thu thập họ tên, email, mật khẩu và xác nhận mật khẩu.
//   2. Kiểm tra tính hợp lệ dữ liệu ở Client (mật khẩu khớp nhau, tối thiểu 6 ký tự).
//   3. Gọi hàm register() từ AuthContext (thực hiện POST /api/auth/register).
//   4. Lưu token đăng nhập và điều hướng ngay về trang chủ sau khi tạo tài khoản thành công.
// ============================================================

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  // State biểu mẫu đăng ký
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Xử lý gửi biểu mẫu đăng ký
  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    // Kiểm tra mật khẩu xác nhận
    if (form.password !== form.confirm) {
      setError('Mật khẩu xác nhận không trùng khớp')
      return
    }

    // Kiểm tra độ dài mật khẩu tối thiểu
    if (form.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự để đảm bảo an toàn')
      return
    }

    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      // Đăng ký thành công -> chuyển về trang chủ
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại, email có thể đã được sử dụng')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        {/* Logo thương hiệu STORE */}
        <div className="auth-brand-header">
          <span className="brand-word-icon">STORE</span>
          <span className="brand-orange-dot"></span>
        </div>

        <h1 className="auth-title">ĐĂNG KÝ THÀNH VIÊN</h1>
        <p className="auth-subtitle">Trở thành thành viên STORE để nhận voucher giảm 10% và tích điểm ưu đãi</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Họ và tên *</label>
            <input
              className="form-control"
              type="text"
              placeholder="Ví dụ: Nguyễn Văn A"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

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
              placeholder="Tối thiểu 6 ký tự"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Xác nhận mật khẩu *</label>
            <input
              className="form-control"
              type="password"
              placeholder="Nhập lại mật khẩu phía trên"
              value={form.confirm}
              onChange={e => setForm({ ...form, confirm: e.target.value })}
              required
            />
          </div>

          <button className="btn btn-brand btn-block btn-lg" type="submit" disabled={loading}>
            {loading ? 'ĐANG TẠO TÀI KHOẢN...' : 'TẠO TÀI KHOẢN NGAY'}
          </button>
        </form>

        <p className="auth-footer-switch">
          Đã có tài khoản tại STORE?{' '}
          <Link to="/login" className="highlight-link">Đăng nhập ngay</Link>
        </p>
      </div>
    </div>
  )
}
