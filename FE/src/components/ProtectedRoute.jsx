// ============================================================
// ProtectedRoute.jsx — Thành phần bảo vệ định tuyến (Route Guard)
// Chịu trách nhiệm:
//   1. RequireAuth: Bảo vệ các trang cá nhân (Giỏ hàng, Thanh toán, Đơn hàng)
//      - Nếu chưa đăng nhập: tự động chuyển hướng về trang /login.
//      - Nếu đang kiểm tra phiên (loading): hiển thị Spinner chờ.
//   2. RequireAdmin: Bảo vệ toàn bộ phân hệ quản trị /admin
//      - Nếu chưa đăng nhập: chuyển về /login.
//      - Nếu đã đăng nhập nhưng role !== 'admin': chuyển về trang chủ /
//      - Nếu hợp lệ: cho phép render các trang con trong AdminLayout.
// ============================================================

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Guard yêu cầu đăng nhập đối với Khách hàng
export function RequireAuth({ children }) {
  const { user, loading } = useAuth()

  // Chờ khôi phục phiên từ localStorage hoặc API /auth/me
  if (loading) {
    return (
      <div className="collection-loader-wrap page">
        <div className="brand-spinner"></div>
        <p>Đang xác thực thông tin...</p>
      </div>
    )
  }

  // Chưa đăng nhập -> điều hướng về trang đăng nhập
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Đã đăng nhập -> hiển thị component con
  return children
}

// Guard yêu cầu quyền Quản trị viên (Admin)
export function RequireAdmin({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="collection-loader-wrap page">
        <div className="brand-spinner"></div>
        <p>Đang kiểm tra quyền quản trị...</p>
      </div>
    )
  }

  // Chưa đăng nhập -> điều hướng về login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Không phải admin -> từ chối truy cập và chuyển về trang chủ
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  // Là quản trị viên hợp lệ
  return children
}
