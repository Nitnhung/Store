// ============================================================
// CheckoutPage.jsx — Trang xác nhận địa chỉ và thanh toán đơn hàng STORE
// Chịu trách nhiệm:
//   1. Kiểm tra giỏ hàng có sản phẩm hay không; nếu trống thì tự động chuyển về /cart.
//   2. Thu thập thông tin giao hàng của khách: Số điện thoại, Địa chỉ chi tiết, Ghi chú.
//   3. Lựa chọn hình thức thanh toán (COD - Nhận hàng trả tiền hoặc Chuyển khoản QR).
//   4. Hiển thị tóm tắt danh sách món hàng kèm hình ảnh và tổng số tiền thanh toán.
//   5. Gọi Backend API `POST /api/orders` để tạo đơn hàng trong cơ sở dữ liệu.
//   6. Xóa giỏ hàng (clearCart) sau khi đặt hàng thành công và chuyển sang /orders.
// ============================================================

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../api/axios'

// Hàm định dạng tiền tệ VND
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Ngưỡng miễn phí vận chuyển
const FREESHIP_THRESHOLD = 399000

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const navigate = useNavigate()

  // State thông tin form giao hàng
  const [form, setForm] = useState({ address: '', phone: '', note: '' })
  // State phương thức thanh toán ('cod' hoặc 'bank')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Nếu giỏ hàng trống thì điều hướng về lại trang giỏ hàng
  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  // Tính phí vận chuyển (Miễn phí nếu tổng đơn >= 399.000₫, ngược lại 30.000₫)
  const shippingFee = totalPrice >= FREESHIP_THRESHOLD ? 0 : 30000
  const finalTotal = totalPrice + shippingFee

  // Xử lý gửi đơn hàng lên Backend
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Gửi yêu cầu đặt hàng tới Backend API: POST /api/orders
      await api.post('/orders', {
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity })),
        address: form.address,
        phone: form.phone,
        note: form.note ? `${form.note} [PTTT: ${paymentMethod.toUpperCase()}]` : `[PTTT: ${paymentMethod.toUpperCase()}]`,
      })
      // Dọn sạch giỏ hàng trong Context và localStorage
      clearCart()
      // Chuyển hướng sang trang lịch sử đơn hàng kèm cờ success=true
      navigate('/orders', { state: { success: true } })
    } catch (err) {
      setError(err.response?.data?.message || 'Đặt hàng thất bại, vui lòng thử lại sau ít phút')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="checkout-page-root">
      <div className="container page">
        {/* Breadcrumb điều hướng */}
        <nav className="breadcrumb-nav" style={{ marginBottom: 20 }}>
          <Link to="/">Trang chủ</Link>
          <span className="separator">/</span>
          <Link to="/cart">Giỏ hàng</Link>
          <span className="separator">/</span>
          <span className="current">Thanh toán</span>
        </nav>

        <h1 className="page-heading-uppercase">THÔNG TIN THANH TOÁN & ĐẶT HÀNG</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="checkout-main-grid">
          {/* ── 1. CỘT TRÁI: ĐỊA CHỈ NHẬN HÀNG & PHƯƠNG THỨC ── */}
          <div className="checkout-details-column">
            {/* Bước 1: Địa chỉ giao nhận */}
            <div className="checkout-section-card">
              <div className="checkout-card-header">
                <span className="step-num">1</span>
                <h3>ĐỊA CHỈ NHẬN HÀNG</h3>
              </div>

              <div className="checkout-form-body">
                <div className="form-group">
                  <label className="form-label">Số điện thoại liên hệ nhận hàng *</label>
                  <input
                    className="form-control"
                    type="tel"
                    placeholder="Ví dụ: 0908123456"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Địa chỉ nhận hàng chi tiết *</label>
                  <input
                    className="form-control"
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ghi chú giao hàng (Tùy chọn)</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao hàng..."
                    value={form.note}
                    onChange={e => setForm({ ...form, note: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Bước 2: Hình thức vận chuyển */}
            <div className="checkout-section-card">
              <div className="checkout-card-header">
                <span className="step-num">2</span>
                <h3>HÌNH THỨC VẬN CHUYỂN</h3>
              </div>

              <div className="shipping-option-row selected">
                <div className="shipping-left">
                  <input type="radio" checked readOnly id="ship-std" />
                  <label htmlFor="ship-std">
                    <strong>Giao hàng tiêu chuẩn toàn quốc (1 - 3 ngày)</strong>
                    <p className="shipping-sub">Đối tác vận chuyển Viettel Post / Giao Hàng Tiết Kiệm</p>
                  </label>
                </div>
                <div className="shipping-price-tag">
                  {shippingFee === 0 ? (
                    <span className="free-tag">MIỄN PHÍ</span>
                  ) : (
                    <span>{formatPrice(shippingFee)}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bước 3: Phương thức thanh toán */}
            <div className="checkout-section-card">
              <div className="checkout-card-header">
                <span className="step-num">3</span>
                <h3>PHƯƠNG THỨC THANH TOÁN</h3>
              </div>

              <div className="payment-methods-list">
                <label className={`payment-method-item ${paymentMethod === 'cod' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <div className="payment-item-content">
                    <span className="payment-icon">💵</span>
                    <div>
                      <strong>Thanh toán khi nhận hàng (COD)</strong>
                      <p>Khách hàng được mở bưu phẩm kiểm tra hàng ưng ý trước khi thanh toán</p>
                    </div>
                  </div>
                </label>

                <label className={`payment-method-item ${paymentMethod === 'bank' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="bank"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                  />
                  <div className="payment-item-content">
                    <span className="payment-icon">🏦</span>
                    <div>
                      <strong>Chuyển khoản VietQR / Mobile Banking</strong>
                      <p>Quét mã QR tự động điền nội dung, hệ thống xác nhận thanh toán tức thì</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* ── 2. CỘT PHẢI: XEM LẠI ĐƠN HÀNG & NÚT XÁC NHẬN ── */}
          <div className="checkout-summary-column">
            <div className="cart-summary-card">
              <h3 className="summary-title">ĐƠN HÀNG CỦA BẠN</h3>

              <div className="checkout-items-list">
                {items.map((item) => (
                  <div key={item.id} className="checkout-mini-item">
                    <img
                      src={item.image || 'https://placehold.co/60x80?text=IMG'}
                      alt={item.name}
                      className="checkout-mini-img"
                      onError={(e) => { e.target.src = 'https://placehold.co/60x80?text=IMG' }}
                    />
                    <div className="checkout-mini-info">
                      <div className="checkout-mini-title">{item.name}</div>
                      <div className="checkout-mini-qty">Số lượng: <strong>{item.quantity}</strong></div>
                      <div className="checkout-mini-price">{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row">
                <span>Tạm tính ({items.length} món):</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>

              <div className="summary-row">
                <span>Phí vận chuyển:</span>
                <span>
                  {shippingFee === 0 ? (
                    <strong style={{ color: '#2b8a3e' }}>MIỄN PHÍ</strong>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total-row">
                <span>TỔNG CỘNG:</span>
                <span className="total-amount-highlight">{formatPrice(finalTotal)}</span>
              </div>

              <button
                type="submit"
                className="btn btn-brand btn-block btn-lg"
                disabled={loading}
                style={{ marginTop: 20 }}
              >
                {loading ? 'ĐANG XỬ LÝ ĐƠN HÀNG...' : '✓ XÁC NHẬN ĐẶT HÀNG'}
              </button>

              <div className="summary-guarantee-note">
                <p>✓ Đổi trả trong vòng 15 ngày tận nhà</p>
                <p>✓ Bảo hành đường may trọn đời tại hệ thống STORE</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
