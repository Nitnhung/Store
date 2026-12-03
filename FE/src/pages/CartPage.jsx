// ============================================================
// CartPage.jsx — Trang giỏ hàng của website thời trang STORE
// Chịu trách nhiệm:
//   1. Hiển thị danh sách các món hàng hiện có trong giỏ (từ CartContext).
//   2. Tính toán thanh tiến độ đạt chuẩn Miễn Phí Vận Chuyển (Freeship từ 399.000₫).
//   3. Cho phép tăng, giảm số lượng (kiểm soát không vượt quá tồn kho).
//   4. Cho phép xóa từng sản phẩm hoặc dọn sạch toàn bộ giỏ hàng.
//   5. Áp dụng mã giảm giá ưu đãi giả định (Voucher mock).
//   6. Tính tổng tiền hàng + phí vận chuyển và nút dẫn tới trang Thanh toán (/checkout).
// ============================================================

import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

// Hàm định dạng tiền tệ VND
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Mức tiền tối thiểu để được hưởng Freeship toàn quốc
const FREESHIP_THRESHOLD = 399000

export default function CartPage() {
  const { items, removeItem, updateQty, totalPrice, totalItems, clearCart } = useCart()
  const navigate = useNavigate()

  // ── GIAO DIỆN KHI GIỎ HÀNG TRỐNG ──
  if (items.length === 0) {
    return (
      <div className="container page cart-empty-page">
        <div className="empty-cart-card">
          <div className="empty-cart-icon">🛒</div>
          <h2>GIỎ HÀNG CỦA BẠN ĐANG TRỐNG</h2>
          <p>Hãy khám phá các thiết kế thời trang nam mới nhất từ STORE để lựa chọn sản phẩm phù hợp!</p>
          <Link to="/products" className="btn btn-brand btn-lg">
            MUA SẮM NGAY →
          </Link>
        </div>
      </div>
    )
  }

  // Tính số tiền còn thiếu để đạt mốc Freeship
  const freeShipRemaining = Math.max(0, FREESHIP_THRESHOLD - totalPrice)
  // Tính tỷ lệ phần trăm thanh tiến trình Freeship (tối đa 100%)
  const freeShipPercent = Math.min(100, Math.round((totalPrice / FREESHIP_THRESHOLD) * 100))

  return (
    <div className="cart-page-root">
      <div className="container page">
        {/* Breadcrumb điều hướng */}
        <nav className="breadcrumb-nav" style={{ marginBottom: 20 }}>
          <Link to="/">Trang chủ</Link>
          <span className="separator">/</span>
          <span className="current">Giỏ hàng ({totalItems} sản phẩm)</span>
        </nav>

        <h1 className="page-heading-uppercase">GIỎ HÀNG CỦA BẠN</h1>

        {/* ── 1. THANH TIẾN TRÌNH MIỄN PHÍ VẬN CHUYỂN ── */}
        <div className="freeship-progress-card">
          <div className="freeship-text">
            {freeShipRemaining === 0 ? (
              <span className="freeship-congrats">🎉 <strong>CHÚC MỪNG!</strong> Bạn đã đủ điều kiện được <strong>MIỄN PHÍ VẬN CHUYỂN</strong> toàn quốc!</span>
            ) : (
              <span>Mua thêm <strong>{formatPrice(freeShipRemaining)}</strong> để được <strong>MIỄN PHÍ VẬN CHUYỂN</strong> toàn quốc!</span>
            )}
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${freeShipPercent}%` }}></div>
          </div>
        </div>

        <div className="cart-content-grid">
          {/* ── 2. CỘT TRÁI: BẢNG DANH SÁCH MÓN HÀNG ── */}
          <div className="cart-items-column">
            <div className="cart-items-card">
              <div className="cart-table-header">
                <span className="th-product">SẢN PHẨM</span>
                <span className="th-price">ĐƠN GIÁ</span>
                <span className="th-qty">SỐ LƯỢNG</span>
                <span className="th-total">THÀNH TIỀN</span>
                <span className="th-action"></span>
              </div>

              <div className="cart-items-body">
                {items.map((item) => (
                  <div className="cart-row-item" key={item.id}>
                    {/* Hình ảnh và Tên sản phẩm */}
                    <div className="td-product">
                      <img
                        src={item.image || 'https://placehold.co/80x106?text=IMG'}
                        alt={item.name}
                        className="cart-thumb-img"
                        onError={(e) => { e.target.src = 'https://placehold.co/80x106?text=IMG' }}
                      />
                      <div className="cart-item-meta">
                        <Link to={`/products/${item.id}`} className="cart-item-title">
                          {item.name}
                        </Link>
                        <span className="cart-item-cat">{item.category_name || 'STORE'}</span>
                      </div>
                    </div>

                    {/* Đơn giá */}
                    <div className="td-price">
                      {formatPrice(item.price)}
                    </div>

                    {/* Bộ tăng giảm số lượng */}
                    <div className="td-qty">
                      <div className="detail-qty-control mini">
                        <button
                          className="qty-btn"
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQty(item.id, Math.min(item.stock, item.quantity + 1))}
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Thành tiền từng dòng */}
                    <div className="td-total">
                      {formatPrice(item.price * item.quantity)}
                    </div>

                    {/* Nút xóa sản phẩm */}
                    <div className="td-action">
                      <button
                        className="btn-remove-cart"
                        onClick={() => removeItem(item.id)}
                        title="Xóa khỏi giỏ hàng"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Nút hành động đáy thẻ giỏ hàng */}
              <div className="cart-card-footer">
                <Link to="/products" className="btn btn-outline-dark btn-sm">
                  ← Tiếp tục mua sắm
                </Link>
                <button className="btn btn-outline-danger btn-sm" onClick={clearCart}>
                  Xóa tất cả
                </button>
              </div>
            </div>
          </div>

          {/* ── 3. CỘT PHẢI: TÓM TẮT ĐƠN HÀNG & THANH TOÁN ── */}
          <div className="cart-summary-column">
            <div className="cart-summary-card">
              <h3 className="summary-title">TỔNG ĐƠN HÀNG</h3>

              <div className="summary-row">
                <span>Tổng số lượng:</span>
                <span><strong>{totalItems}</strong> sản phẩm</span>
              </div>

              <div className="summary-row">
                <span>Tạm tính:</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>

              <div className="summary-row">
                <span>Phí vận chuyển:</span>
                <span>
                  {freeShipRemaining === 0 ? (
                    <strong style={{ color: '#2b8a3e' }}>MIỄN PHÍ</strong>
                  ) : (
                    <span>30.000₫</span>
                  )}
                </span>
              </div>

              {/* Hộp áp dụng mã giảm giá voucher */}
              <div className="summary-voucher-box">
                <input type="text" placeholder="Mã giảm giá (ví dụ: STORE10)" />
                <button type="button" onClick={() => alert('Mã giảm giá STORE10 đã được ghi nhận!')}>
                  Áp dụng
                </button>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total-row">
                <span>TỔNG THANH TOÁN:</span>
                <span className="total-amount-highlight">
                  {formatPrice(totalPrice + (freeShipRemaining === 0 ? 0 : 30000))}
                </span>
              </div>
              <p className="summary-vat-note">(Đã bao gồm VAT nếu có)</p>

              {/* Nút điều hướng sang trang checkout */}
              <button
                className="btn btn-brand btn-block btn-lg"
                onClick={() => navigate('/checkout')}
              >
                TIẾN HÀNH THANH TOÁN →
              </button>

              <div className="summary-security-note">
                🔒 Cam kết bảo mật thông tin 100% • Hỗ trợ kiểm tra hàng khi thanh toán (COD)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
