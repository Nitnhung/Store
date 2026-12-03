// ============================================================
// AdminOrdersPage.jsx — Trang quản trị đơn hàng hệ thống STORE
// Chịu trách nhiệm:
//   1. Hiển thị toàn bộ danh sách đơn hàng của khách hàng (GET /api/orders).
//   2. Lọc đơn hàng theo trạng thái: Đang xử lý, Đang giao hàng, Đã giao, Đã hủy.
//   3. Cập nhật trạng thái đơn hàng thời gian thực (PATCH /api/orders/:id/status).
//   4. Xem chi tiết thông tin khách hàng, số điện thoại, địa chỉ nhận hàng, ghi chú.
//   5. Xem chi tiết từng mặt hàng và tính toán tiền trong đơn hàng.
// ============================================================

import { useState, useEffect } from 'react'
import api from '../../api/axios'

// Hàm định dạng tiền tệ VND
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Hàm định dạng thời gian đặt hàng chuẩn Việt Nam
function formatDate(d) {
  return new Date(d).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// Danh sách các trạng thái đơn hàng hợp lệ
const STATUSES = ['Đang xử lý', 'Đang giao hàng', 'Đã giao', 'Đã hủy']

// Ánh xạ lớp badge màu sắc cho từng trạng thái
const STATUS_BADGE = {
  'Đang xử lý':    'badge-warning',
  'Đang giao hàng': 'badge-info',
  'Đã giao':        'badge-success',
  'Đã hủy':         'badge-danger',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  // State lọc theo trạng thái
  const [filterStatus, setFilterStatus] = useState('')
  // State lưu id đơn hàng đang mở rộng xem chi tiết
  const [expanded, setExpanded] = useState(null)
  // State lưu id đơn hàng đang thực hiện cập nhật trạng thái
  const [updating, setUpdating] = useState(null)
  const [page, setPage] = useState(1)
  const limit = 15

  // Gọi API lấy danh sách đơn hàng của toàn hệ thống STORE
  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = { page, limit }
      if (filterStatus) params.status = filterStatus
      const res = await api.get('/orders', { params })
      setOrders(res.data)
    } catch { }
    setLoading(false)
  }

  // Nạp lại dữ liệu khi đổi bộ lọc trạng thái hoặc số trang
  useEffect(() => { fetchOrders() }, [filterStatus, page])

  // Xử lý Admin cập nhật trạng thái đơn hàng
  const updateStatus = async (orderId, status) => {
    setUpdating(orderId)
    try {
      await api.patch(`/orders/${orderId}/status`, { status })
      // Cập nhật trạng thái trực tiếp trong state cục bộ để giao diện phản hồi tức thì
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o))
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật trạng thái thất bại')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div>
      {/* Tiêu đề trang & Thanh lọc trạng thái */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 className="page-heading-uppercase" style={{ marginBottom: 4 }}>QUẢN LÝ ĐƠN HÀNG</h1>
          <p style={{ color: '#868e96', fontSize: '.9rem' }}>Theo dõi và xử lý trạng thái đơn hàng của khách hàng STORE</p>
        </div>

        {/* Dropdown lọc trạng thái */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <label className="form-label" style={{ marginBottom: 0, fontWeight: 600 }}>Lọc theo:</label>
          <select
            className="form-control form-select"
            style={{ width: 'auto', minWidth: 160 }}
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
          >
            <option value="">Tất cả trạng thái</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="collection-loader-wrap">
          <div className="brand-spinner"></div>
          <p>Đang tải đơn hàng STORE...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-cart-card">
          <div className="empty-cart-icon">📭</div>
          <h3>Không tìm thấy đơn hàng nào</h3>
          <p>Hiện chưa có đơn hàng nào khớp với trạng thái đã lọc.</p>
        </div>
      ) : (
        /* Danh sách thẻ đơn hàng của Admin */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order.id} className="order-history-card">
              {/* Đầu thẻ đơn */}
              <div className="order-card-header">
                <div className="order-header-left">
                  <span className="order-id-badge">ĐƠN HÀNG #{order.id}</span>
                  <span className="order-date-text">{formatDate(order.created_at)}</span>
                </div>
                <div className="order-header-right">
                  <span className={`badge ${STATUS_BADGE[order.status] || 'badge-warning'}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Thân thẻ đơn */}
              <div className="order-card-body" style={{ alignItems: 'flex-start' }}>
                <div className="order-shipping-details">
                  <p><strong>Khách hàng:</strong> {order.customer_name} ({order.customer_email})</p>
                  <p><strong>Điện thoại:</strong> {order.phone}</p>
                  <p><strong>Địa chỉ:</strong> {order.address}</p>
                  {order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
                  <div className="order-total-preview" style={{ textAlign: 'right' }}>
                    <span className="total-label">Tổng tiền:</span>
                    <span className="total-value">{formatPrice(order.total)}</span>
                  </div>

                  {/* Dropdown cập nhật nhanh trạng thái */}
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: '.85rem', color: '#666' }}>Cập nhật:</span>
                    <select
                      className="form-control form-select"
                      style={{ width: 170, fontSize: '.85rem', padding: '6px 12px' }}
                      value={order.status}
                      onChange={e => updateStatus(order.id, e.target.value)}
                      disabled={updating === order.id}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Nút xem chi tiết sản phẩm */}
              <div className="order-card-actions">
                <button
                  className="btn btn-outline-dark btn-sm"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  {expanded === order.id ? '▲ Thu gọn chi tiết' : '▼ Xem chi tiết sản phẩm'}
                </button>
              </div>

              {/* Danh sách các sản phẩm bên trong đơn hàng */}
              {expanded === order.id && (
                <div className="order-expanded-items">
                  <h4 className="expanded-title">CHI TIẾT SẢN PHẨM TRONG ĐƠN #{order.id}</h4>
                  <div className="expanded-items-list">
                    {order.items?.map((item, i) => (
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

      {/* Phân trang */}
      {orders.length === limit && (
        <div className="collection-pagination" style={{ marginTop: 24 }}>
          {page > 1 && (
            <button className="page-nav-btn prev" onClick={() => setPage(p => p - 1)}>
              ← Trước
            </button>
          )}
          <button className="page-num-btn active">{page}</button>
          <button className="page-nav-btn next" onClick={() => setPage(p => p + 1)}>
            Sau →
          </button>
        </div>
      )}
    </div>
  )
}
