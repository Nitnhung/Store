// ============================================================
// AdminLayout.jsx — Khung giao diện quản trị phân hệ Admin của STORE
// Chịu trách nhiệm:
//   1. Cung cấp thanh điều hướng bên trái (Sidebar) cố định cho Quản trị viên.
//   2. Logo thương hiệu STORE và nhãn PORTAL QUẢN TRỊ.
//   3. Menu chuyển đổi giữa: Quản lý Sản phẩm / Tồn kho và Quản lý Đơn hàng.
//   4. Nút bấm quay lại giao diện website khách hàng.
//   5. Render các trang quản trị con thông qua component <Outlet /> của react-router-dom.
// ============================================================

import { NavLink, Outlet, Link } from 'react-router-dom'

export default function AdminLayout() {
  return (
    <div className="admin-layout-root">
      {/* ── THANH ĐIỀU HƯỚNG BÊN TRÁI (SIDEBAR) ── */}
      <aside className="admin-sidebar">
        {/* Thẻ nhận diện thương hiệu Admin */}
        <div className="admin-brand-card">
          <div className="admin-brand-logo">
            <span className="brand-word-icon">STORE</span>
            <span className="brand-orange-dot"></span>
          </div>
          <span className="admin-tag-badge">PORTAL QUẢN TRỊ</span>
        </div>

        {/* Nhóm menu quản lý */}
        <div className="admin-nav-group">
          <div className="admin-sidebar-section-title">QUẢN LÝ CỬA HÀNG</div>
          <NavLink
            to="/admin/products"
            className={({ isActive }) => 'admin-nav-item' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon">📦</span>
            <span>Sản phẩm & Tồn kho</span>
          </NavLink>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) => 'admin-nav-item' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon">🧾</span>
            <span>Đơn hàng & Trạng thái</span>
          </NavLink>
        </div>

        {/* Nút thoát về giao diện bán hàng */}
        <div className="admin-sidebar-footer">
          <Link to="/" className="btn btn-outline-light btn-block btn-sm">
            ← Quay lại Website
          </Link>
        </div>
      </aside>

      {/* ── KHU VỰC NỘI DUNG CHÍNH (MAIN CONTENT) ── */}
      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  )
}
