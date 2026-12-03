// ============================================================
// OrdersPage.jsx — Trang xem lịch sử đơn hàng của khách hàng STORE
// Chịu trách nhiệm:
//   1. Gọi Backend API `GET /api/orders/my` để lấy các đơn hàng của user đang đăng nhập.
//   2. Hiển thị banner chúc mừng nếu vừa đặt hàng thành công từ trang Checkout.
//   3. Hiển thị trạng thái đơn hàng trực quan với màu sắc (Đang xử lý, Đang giao, Đã giao, Đã hủy).
//   4. Hiển thị thông tin người nhận, địa chỉ giao hàng, ghi chú và tổng tiền.
//   5. Cho phép mở rộng (expand/collapse) để xem chi tiết danh sách từng món hàng đã đặt.
// ============================================================

import { useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import api from '../api/axios'

// Hàm định dạng tiền tệ VND
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Hàm định dạng thời gian đặt hàng theo chuẩn Việt Nam
function formatDate(d) {
  return new Date(d).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// Bảng ánh xạ lớp CSS màu sắc tương ứng với trạng thái đơn hàng
const STATUS_BADGE = {
  'Đang xử lý':    'badge-warning',
  'Đang giao hàng': 'badge-info',
  'Đã giao':        'badge-success',
  'Đã hủy':         'badge-danger',
}

export default function OrdersPage() {
  const location = useLocation()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  // State lưu id đơn hàng đang được bấm mở rộng xem chi tiết
  const [expanded, setExpanded] = useState(null)

  // Gọi API lấy lịch sử đơn hàng cá nhân
  useEffect(() => {
    api.get('/orders/my')
      .then(res => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="collection-loader-wrap page">
        <div className="brand-spinner"></div>
        <p>Đang tải danh sách đơn hàng STORE...</p>
      </div>
    )
  }

  return (
    <div className="orders-page-root">
      <div className="container page">
        {/* Breadcrumb điều hướng */}
        <nav className="breadcrumb-nav" style={{ marginBottom: 20 }}>
          <Link to="/">Trang chủ</Link>
          <span className="separator">/</span>
          <span className="current">Lịch sử đơn hàng</span>
        </nav>

        <h1 className="page-heading-uppercase">LỊCH SỬ ĐƠN HÀNG CỦA BẠN</h1>

        {/* Banner thông báo đặt hàng thành công */}
        {location.state?.success && (
          <div className="alert alert-success order-success-banner">
            <span className="alert-icon">🎉</span>
            <div>
              <strong>ĐẶT HÀNG THÀNH CÔNG!</strong>
              <p>Mã đơn hàng đã được ghi nhận. Đội ngũ cửa hàng STORE sẽ sớm liên hệ xác nhận và tiến hành giao hàng cho bạn.</p>
            </div>
          </div>
        )}

        {/* Trường hợp chưa từng đặt đơn nào */}
        {orders.length === 0 ? (
          <div className="empty-cart-card" style={{ marginTop: 24 }}>
            <div className="empty-cart-icon">📦</div>
            <h2>BẠN CHƯA CÓ ĐƠN HÀNG NÀO</h2>
            <p>Trải nghiệm các sản phẩm thời trang cao cấp từ STORE ngay hôm nay!</p>
            <Link to="/products" className="btn btn-brand btn-lg">
              KHÁM PHÁ SẢN PHẨM →
            </Link>
          </div>
        ) : (
          /* Danh sách các thẻ đơn hàng */
          <div className="orders-list-wrap">
            {orders.map(order => (
              <div key={order.id} className="order-history-card">
                {/* Đầu thẻ đơn hàng */}
                <div className="order-card-header">
                  <div className="order-header-left">
                    <span className="order-id-badge">ĐƠN HÀNG #{order.id}</span>
                    <span className="order-date-text">Đặt lúc: {formatDate(order.created_at)}</span>
                  </div>
                  <div className="order-header-right">
                    <span className={`badge ${STATUS_BADGE[order.status] || 'badge-warning'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Thân thẻ đơn hàng */}
                <div className="order-card-body">
                  <div className="order-shipping-details">
                    <p><strong>Người nhận / SĐT:</strong> {order.phone}</p>
                    <p><strong>Địa chỉ giao:</strong> {order.address}</p>
                    {order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}
                  </div>

                  <div className="order-total-preview">
                    <span className="total-label">Tổng thanh toán:</span>
                    <span className="total-value">{formatPrice(order.total)}</span>
                  </div>
                </div>

                {/* Nút bấm xem chi tiết / thu gọn */}
                <div className="order-card-actions">
                  <button
                    className="btn btn-outline-dark btn-sm"
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  >
                    {expanded === order.id ? '▲ Thu gọn chi tiết' : '▼ Xem chi tiết sản phẩm'}
                  </button>
                </div>

                {/* Chi tiết danh sách các món hàng bên trong đơn */}
                {expanded === order.id && (
                  <div className="order-expanded-items">
                    <h4 className="expanded-title">DANH SÁCH SẢN PHẨM ({order.items.length})</h4>
                    <div className="expanded-items-list">
                      {order.items.map((item, i) => (
                        <div key={i} className="order-item-row">
                          <img
                            src={item.image || 'https://placehold.co/60x80?text=IMG'}
                            alt={item.product_name}
                            className="order-item-img"
                            onError={e => { e.target.src = 'https://placehold.co/60x80?text=IMG' }}
                          />
                          <div className="order-item-meta">
                            <span className="item-title">{item.product_name}</span>
                            <span className="item-price-calc">
                              {formatPrice(item.price)} × {item.quantity} = <strong>{formatPrice(item.price * item.quantity)}</strong>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
