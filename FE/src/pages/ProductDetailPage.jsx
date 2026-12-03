// ============================================================
// ProductDetailPage.jsx — Trang thông tin chi tiết sản phẩm STORE
// Chịu trách nhiệm:
//   1. Đọc ID sản phẩm từ URL (useParams) và gọi API `GET /api/products/:id`.
//   2. Hiển thị hình ảnh sản phẩm lớn, ảnh thumbnail xem trước và huy hiệu giảm giá.
//   3. Hiển thị thông tin thương hiệu STORE® OFFICIAL, SKU, đánh giá sao, số lượng đã bán.
//   4. Bộ chọn kích cỡ (Size S, M, L, XL, 2XL) và link xem hướng dẫn chọn size.
//   5. Bộ tăng giảm số lượng mua có kiểm tra giới hạn tồn kho (product.stock).
//   6. Nút "Thêm vào giỏ hàng" và nút "Mua ngay" (tự động chuyển hướng sang /cart).
//   7. Các tab thông tin bổ sung: Mô tả chi tiết, Bảng quy đổi kích cỡ, Cách bảo quản.
// ============================================================

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

// Hàm định dạng giá tiền tệ Việt Nam
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Danh sách các size thời trang chuẩn
const SIZES = ['S', 'M', 'L', 'XL', '2XL']

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { user } = useAuth()

  // State dữ liệu sản phẩm
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  // State số lượng mua (mặc định 1)
  const [qty, setQty] = useState(1)
  // State size được chọn (mặc định L)
  const [selectedSize, setSelectedSize] = useState('L')
  // State hiệu ứng sau khi thêm vào giỏ thành công
  const [added, setAdded] = useState(false)
  // State tab đang chọn (description | sizeguide | care)
  const [activeTab, setActiveTab] = useState('description')

  // Cuộn trang lên đầu và gọi API lấy chi tiết sản phẩm theo ID
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    api.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  // Xử lý thêm sản phẩm vào giỏ hàng
  const handleAdd = () => {
    if (!user) {
      navigate('/login')
      return
    }
    addItem(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  // Xử lý mua ngay: thêm vào giỏ hàng và điều hướng sang trang giỏ hàng
  const handleBuyNow = () => {
    if (!user) {
      navigate('/login')
      return
    }
    addItem(product, qty)
    navigate('/cart')
  }

  if (loading) {
    return (
      <div className="collection-loader-wrap page">
        <div className="brand-spinner"></div>
        <p>Đang tải chi tiết sản phẩm STORE...</p>
      </div>
    )
  }

  if (!product) return null

  // Tính giá niêm yết cũ để hiển thị mức tiết kiệm 20%
  const comparePrice = Math.round((product.price * 1.25) / 1000) * 1000

  return (
    <div className="product-detail-page-root">
      {/* ── 1. THANH BREADCRUMB ĐIỀU HƯỚNG ── */}
      <div className="detail-breadcrumb-bar">
        <div className="container">
          <nav className="breadcrumb-nav">
            <Link to="/">Trang chủ</Link>
            <span className="separator">/</span>
            <Link to={`/products?category=${encodeURIComponent(product.category_name || '')}`}>
              {product.category_name || 'Bộ sưu tập'}
            </Link>
            <span className="separator">/</span>
            <span className="current">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container detail-container">
        <div className="detail-main-grid">
          {/* ── 2. CỘT TRÁI: THƯ VIỆN HÌNH ẢNH SẢN PHẨM ── */}
          <div className="detail-gallery-col">
            <div className="detail-main-image-wrap">
              <img
                className="detail-main-img"
                src={product.image || 'https://placehold.co/600x800?text=STORE'}
                alt={product.name}
                onError={e => { e.target.src = 'https://placehold.co/600x800?text=STORE' }}
              />
              <span className="detail-sale-badge">-20%</span>
            </div>

            {/* Các ảnh nhỏ xem trước (Thumbnails) */}
            <div className="detail-thumbnails-row">
              <div className="detail-thumb active">
                <img src={product.image || 'https://placehold.co/100x133?text=IMG'} alt="Thumb 1" />
              </div>
              <div className="detail-thumb">
                <img src={product.image || 'https://placehold.co/100x133?text=IMG'} alt="Thumb 2" />
              </div>
              <div className="detail-thumb">
                <img src={product.image || 'https://placehold.co/100x133?text=IMG'} alt="Thumb 3" />
              </div>
            </div>
          </div>

          {/* ── 3. CỘT PHẢI: THÔNG TIN VÀ NÚT MUA HÀNG ── */}
          <div className="detail-info-col">
            {/* Nhãn thương hiệu & Mã sản phẩm */}
            <div className="detail-brand-badge">
              <span>STORE® OFFICIAL</span>
              <span className="detail-sku">SKU: ST-{product.id.toString().padStart(5, '0')}</span>
            </div>

            {/* Tên sản phẩm */}
            <h1 className="detail-product-title">{product.name}</h1>

            {/* Đánh giá sao và số lượng đã bán */}
            <div className="detail-ratings-row">
              <div className="stars-gold">★★★★★</div>
              <span className="rating-score">5.0</span>
              <span className="rating-count">(142 đánh giá xác thực)</span>
              <span className="rating-sold">• Đã bán 520+</span>
            </div>

            {/* Hộp hiển thị giá bán & khuyến mãi */}
            <div className="detail-price-box">
              <span className="detail-current-price">{formatPrice(product.price)}</span>
              <span className="detail-compare-price">{formatPrice(comparePrice)}</span>
              <span className="detail-discount-tag">TIẾT KIỆM 20%</span>
            </div>

            {/* Bộ chọn kích cỡ (Size Selector) */}
            <div className="detail-option-group">
              <div className="option-header">
                <span className="option-label">Chọn kích cỡ: <strong>{selectedSize}</strong></span>
                <span className="size-guide-link">📏 Hướng dẫn chọn size</span>
              </div>
              <div className="size-buttons-list">
                {SIZES.map(s => (
                  <button
                    key={s}
                    type="button"
                    className={`size-btn ${selectedSize === s ? 'active' : ''}`}
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Bộ tăng/giảm số lượng & Trạng thái còn hàng trong kho */}
            <div className="detail-option-group">
              <span className="option-label">Số lượng:</span>
              <div className="qty-row">
                <div className="detail-qty-control">
                  <button
                    className="qty-btn"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span className="qty-value">{qty}</span>
                  <button
                    className="qty-btn"
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    disabled={qty >= product.stock}
                  >
                    +
                  </button>
                </div>

                <div className="detail-stock-status">
                  {product.stock > 0 ? (
                    <span className="in-stock-pill">
                      <span className="green-dot"></span> Còn {product.stock} sản phẩm sẵn sàng giao
                    </span>
                  ) : (
                    <span className="out-of-stock-pill">Tạm hết hàng</span>
                  )}
                </div>
              </div>
            </div>

            {/* Nhóm nút hành động mua hàng */}
            <div className="detail-actions-group">
              <button
                className="btn btn-outline-dark btn-lg flex-1"
                onClick={handleAdd}
                disabled={product.stock === 0}
              >
                {added ? '✓ ĐÃ THÊM VÀO GIỎ!' : '🛒 THÊM VÀO GIỎ HÀNG'}
              </button>

              <button
                className="btn btn-brand btn-lg flex-1"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
              >
                MUA NGAY
              </button>
            </div>

            {/* Cam kết của cửa hàng STORE */}
            <div className="detail-guarantees-card">
              <div className="guarantee-row">
                <span className="guarantee-icon">🚚</span>
                <div>
                  <strong>Miễn phí vận chuyển</strong>
                  <p>Cho mọi đơn hàng từ 399.000₫ trên toàn quốc</p>
                </div>
              </div>
              <div className="guarantee-row">
                <span className="guarantee-icon">🔄</span>
                <div>
                  <strong>Đổi trả 15 ngày tận nơi</strong>
                  <p>Hỗ trợ đổi size, đổi mẫu nếu mặc không vừa ý</p>
                </div>
              </div>
              <div className="guarantee-row">
                <span className="guarantee-icon">🛡️</span>
                <div>
                  <strong>Cam kết chuẩn gu thời trang STORE</strong>
                  <p>Bảo hành đường chỉ may trọn đời tại hệ thống cửa hàng</p>
                </div>
              </div>
            </div>

            {/* ── 4. CÁC TAB NỘI DUNG MÔ TẢ & BẢO QUẢN ── */}
            <div className="detail-tabs-section">
              <div className="detail-tabs-header">
                <button
                  className={`tab-link ${activeTab === 'description' ? 'active' : ''}`}
                  onClick={() => setActiveTab('description')}
                >
                  MÔ TẢ SẢN PHẨM
                </button>
                <button
                  className={`tab-link ${activeTab === 'sizeguide' ? 'active' : ''}`}
                  onClick={() => setActiveTab('sizeguide')}
                >
                  BẢNG QUY ĐỔI SIZE
                </button>
                <button
                  className={`tab-link ${activeTab === 'care' ? 'active' : ''}`}
                  onClick={() => setActiveTab('care')}
                >
                  BẢO QUẢN
                </button>
              </div>

              <div className="detail-tab-body">
                {activeTab === 'description' && (
                  <div className="tab-pane-content">
                    <p>{product.description || 'Sản phẩm cao cấp được thiết kế và sản xuất độc quyền bởi thương hiệu STORE. Chất liệu co dãn mềm mại, giữ form bền bỉ.'}</p>
                    <ul className="product-highlights-list">
                      <li><strong>Thương hiệu:</strong> STORE</li>
                      <li><strong>Danh mục:</strong> {product.category_name}</li>
                      <li><strong>Kiểu dáng:</strong> Form dáng Slim Fit / Smart Fit tôn dáng nam giới</li>
                      <li><strong>Đặc tính:</strong> Vải co dãn 4 chiều, thoáng khí, kháng nhăn tự nhiên</li>
                    </ul>
                  </div>
                )}

                {activeTab === 'sizeguide' && (
                  <div className="tab-pane-content">
                    <table className="mini-size-table">
                      <thead>
                        <tr>
                          <th>Size</th>
                          <th>Chiều cao</th>
                          <th>Cân nặng</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>S</td><td>1m55 - 1m65</td><td>48 - 55 kg</td></tr>
                        <tr><td>M</td><td>1m65 - 1m72</td><td>56 - 65 kg</td></tr>
                        <tr><td>L</td><td>1m70 - 1m78</td><td>66 - 74 kg</td></tr>
                        <tr><td>XL</td><td>1m75 - 1m83</td><td>75 - 82 kg</td></tr>
                        <tr><td>2XL</td><td>1m78 - 1m88</td><td>83 - 92 kg</td></tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'care' && (
                  <div className="tab-pane-content">
                    <p>• Giặt máy ở chế độ nhẹ nhàng với nước lạnh để giữ độ bền màu tối ưu.</p>
                    <p>• Không sử dụng hóa chất tẩy rửa mạnh hoặc thuốc tẩy chứa clo.</p>
                    <p>• Lộn mặt trái sản phẩm khi phơi, tránh ánh nắng trực tiếp gay gắt.</p>
                    <p>• Ủi ở nhiệt độ trung bình (dưới 150°C).</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
