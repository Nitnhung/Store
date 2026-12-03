// ============================================================
// Navbar.jsx — Thanh điều hướng chính (Header & Navigation) của STORE
// Chịu trách nhiệm:
//   1. Hiển thị thanh thông báo đầu trang (Hotline: 0123456789, freeship).
//   2. Logo thương hiệu STORE và liên kết trang chủ.
//   3. Menu các danh mục sản phẩm (Quần Jeans, Áo Thun, Áo Khoác, Phụ Kiện).
//   4. Tab quản trị Admin (chỉ hiển thị khi tài khoản có role='admin').
//   5. Ô tìm kiếm sản phẩm nhanh (Quick Search) điều hướng qua query URL.
//   6. Nút tra cứu đơn hàng cá nhân và Giỏ hàng kèm badge số lượng.
//   7. Đăng nhập / Đăng ký hoặc hiển thị tên người dùng và nút Đăng xuất.
// ============================================================

import { useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  // Lấy trạng thái đăng nhập từ AuthContext
  const { user, logout } = useAuth()
  // Lấy tổng số lượng sản phẩm trong giỏ hàng từ CartContext
  const { totalItems } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  // State điều khiển menu di động (Mobile Hamburger Drawer)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  // State từ khóa tìm kiếm nhanh
  const [quickSearch, setQuickSearch] = useState('')
  // State đóng/mở ô nhập tìm kiếm trên desktop
  const [showSearchInput, setShowSearchInput] = useState(false)

  // Xử lý sự kiện đăng xuất tài khoản
  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Xử lý submit tìm kiếm nhanh: chuyển hướng đến trang /products kèm query ?q=...
  const handleQuickSearch = (e) => {
    e.preventDefault()
    if (quickSearch.trim()) {
      navigate(`/products?q=${encodeURIComponent(quickSearch.trim())}`)
      setQuickSearch('')
      setShowSearchInput(false)
      setMobileMenuOpen(false)
    }
  }

  return (
    <header className="site-header-wrapper">
      {/* ── 1. THANH THÔNG BÁO ĐẦU TRANG (TOP ANNOUNCEMENT BAR) ── */}
      <div className="top-announcement-bar">
        <div className="container announcement-inner">
          <div className="announcement-left">
            <span>📞 Hotline: <strong>0123456789</strong> (8:30 - 22:00)</span>
          </div>
          <div className="announcement-center">
            <span>🔥 <strong>MIỄN PHÍ VẬN CHUYỂN</strong> ĐƠN HÀNG TỪ 399.000₫ • ĐỔI HÀNG TRONG 15 NGÀY</span>
          </div>
          <div className="announcement-right">
            <span>Hệ thống Showroom thời trang nam STORE</span>
          </div>
        </div>
      </div>

      {/* ── 2. THANH ĐIỀU HƯỚNG CHÍNH (MAIN NAVBAR) ── */}
      <nav className="navbar">
        <div className="container">
          <div className="navbar-inner">
            {/* Nút Hamburger bật/tắt menu trên thiết bị di động */}
            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            {/* Logo Thương Hiệu STORE */}
            <Link to="/" className="navbar-brand-icon">
              <span className="brand-word-icon">STORE</span>
              <span className="brand-orange-dot"></span>
            </Link>

            {/* Danh sách liên kết điều hướng (Desktop & Mobile Menu) */}
            <div className={`navbar-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
              <NavLink
                to="/products"
                end
                className={({ isActive }) => 'nav-link' + (isActive && !location.search ? ' active' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                TẤT CẢ SẢN PHẨM
              </NavLink>

              <NavLink
                to="/products?category=Quần Jeans"
                className={() => 'nav-link' + (location.search.includes('Quần%20Jeans') || location.search.includes('Quần Jeans') ? ' active' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                QUẦN JEANS
              </NavLink>

              <NavLink
                to="/products?category=Áo Thun & Polo"
                className={() => 'nav-link' + (location.search.includes('Áo%20Thun') || location.search.includes('Áo Thun') ? ' active' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                ÁO THUN & POLO
              </NavLink>

              <NavLink
                to="/products?category=Áo Khoác & Sơ Mi"
                className={() => 'nav-link' + (location.search.includes('Áo%20Khoác') || location.search.includes('Áo Khoác') ? ' active' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                ÁO KHOÁC & SƠ MI
              </NavLink>

              <NavLink
                to="/products?category=Phụ Kiện & Khác"
                className={() => 'nav-link' + (location.search.includes('Phụ%20Kiện') || location.search.includes('Phụ Kiện') ? ' active' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                PHỤ KIỆN & KHÁC
              </NavLink>

              {/* Nút chuyển trang Quản trị Admin: chỉ render nếu tài khoản đăng nhập có quyền admin */}
              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) => 'nav-link admin-nav-pill' + (isActive ? ' active' : '')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  ⚙️ QUẢN TRỊ ADMIN
                </NavLink>
              )}
            </div>

            {/* Các icon thao tác bên phải: Tìm kiếm, Giỏ hàng, Đơn hàng, Tài khoản */}
            <div className="navbar-actions">
              {/* Ô tìm kiếm nhanh (Quick Search Form) */}
              <div className="search-widget">
                {showSearchInput ? (
                  <form onSubmit={handleQuickSearch} className="quick-search-form">
                    <input
                      type="text"
                      className="quick-search-input"
                      placeholder="Tìm quần jeans, áo thun..."
                      value={quickSearch}
                      onChange={(e) => setQuickSearch(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className="quick-search-submit" title="Tìm kiếm">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="quick-search-close"
                      onClick={() => setShowSearchInput(false)}
                      title="Đóng tìm kiếm"
                    >
                      ✕
                    </button>
                  </form>
                ) : (
                  <button
                    className="icon-action-btn"
                    onClick={() => setShowSearchInput(true)}
                    title="Tìm kiếm sản phẩm"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Nút xem lịch sử đơn hàng (Chỉ hiển thị khi khách hàng đã đăng nhập) */}
              {user && (
                <NavLink
                  to="/orders"
                  className={({ isActive }) => 'icon-action-btn' + (isActive ? ' active-icon' : '')}
                  title="Lịch sử đơn hàng"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                </NavLink>
              )}

              {/* Nút Giỏ hàng: hiển thị số đếm sản phẩm thời gian thực (Real-time Badge) */}
              <Link to="/cart" className="icon-action-btn cart-action-btn" title="Giỏ hàng">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                {totalItems > 0 && <span className="cart-badge-count">{totalItems}</span>}
              </Link>

              {/* Khu vực trạng thái tài khoản người dùng */}
              {user ? (
                <div className="user-profile-menu">
                  <div className="user-greeting">
                    {/* Chữ cái đầu tiên của tên người dùng làm avatar */}
                    <span className="user-avatar-circle">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                    <span className="user-display-name">{user.name}</span>
                  </div>
                  <button
                    className="btn btn-outline-dark btn-xs"
                    onClick={handleLogout}
                    title="Đăng xuất khỏi tài khoản"
                  >
                    Thoát
                  </button>
                </div>
              ) : (
                <div className="auth-buttons-group">
                  <NavLink to="/login" className="btn btn-outline-dark btn-sm">
                    ĐĂNG NHẬP
                  </NavLink>
                  <Link to="/register" className="btn btn-brand btn-sm">
                    ĐĂNG KÝ
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
