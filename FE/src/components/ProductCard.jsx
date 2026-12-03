// ============================================================
// ProductCard.jsx — Card hiển thị từng sản phẩm thời trang STORE
// Chịu trách nhiệm:
//   1. Hiển thị hình ảnh sản phẩm kèm hiệu ứng hover mượt mà.
//   2. Tính toán giá gốc so sánh (compare price) để hiển thị badge giảm giá -20%.
//   3. Hiển thị thông tin thương hiệu STORE, danh mục, tên và giá niêm yết (VND).
//   4. Hiển thị trạng thái kho hàng: Còn hàng (số lượng) hoặc Tạm hết hàng.
//   5. Nút bấm Thêm nhanh vào giỏ (+ THÊM NHANH) với hiệu ứng thành công.
//   6. Điều hướng người dùng sang trang chi tiết khi nhấp vào thẻ.
// ============================================================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

// Hàm định dạng tiền tệ Việt Nam (Ví dụ: 399000 -> 399.000 ₫)
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { user } = useAuth()
  // Trạng thái hiệu ứng animation khi bấm "Thêm nhanh"
  const [addedAnimation, setAddedAnimation] = useState(false)

  // Tính giá niêm yết cũ giả định cao hơn 25% để tạo hiệu ứng khuyến mãi hấp dẫn
  const comparePrice = Math.round((product.price * 1.25) / 1000) * 1000

  // Xử lý sự kiện bấm nút Thêm nhanh vào giỏ hàng
  const handleAdd = (e) => {
    // Ngăn chặn sự kiện click lan truyền ra thẻ cha (tránh vô tình chuyển trang)
    e.stopPropagation()

    // Bắt buộc đăng nhập trước khi thêm hàng vào giỏ
    if (!user) {
      navigate('/login')
      return
    }

    // Thêm sản phẩm với số lượng 1 vào Context
    addItem(product, 1)

    // Kích hoạt hiệu ứng thông báo thành công trong 1.5 giây
    setAddedAnimation(true)
    setTimeout(() => setAddedAnimation(false), 1500)
  }

  return (
    <div className="product-loop-card" onClick={() => navigate(`/products/${product.id}`)}>
      {/* ── KHU VỰC HÌNH ẢNH SẢN PHẨM ── */}
      <div className="product-image-wrapper">
        <img
          src={product.image || 'https://placehold.co/400x533?text=STORE'}
          alt={product.name}
          loading="lazy"
          className="product-loop-img"
          onError={(e) => {
            e.target.src = 'https://placehold.co/400x533?text=STORE'
          }}
        />

        {/* Huy hiệu Sale / Hết hàng */}
        <div className="product-badge-group">
          {product.stock > 0 ? (
            <span className="badge-sale-orange">-20%</span>
          ) : (
            <span className="badge-soldout">HẾT HÀNG</span>
          )}
        </div>

        {/* Nút thêm nhanh khi hover vào ảnh sản phẩm */}
        {product.stock > 0 && (
          <div className="product-quick-add-wrap">
            <button
              className={`btn-quick-add ${addedAnimation ? 'added-success' : ''}`}
              onClick={handleAdd}
            >
              {addedAnimation ? '✓ ĐÃ THÊM VÀO GIỎ' : '+ THÊM NHANH'}
            </button>
          </div>
        )}
      </div>

      {/* ── KHU VỰC THÔNG TIN SẢN PHẨM ── */}
      <div className="product-loop-info">
        {/* Nhãn thương hiệu STORE & danh mục */}
        <div className="product-loop-brand">
          <span>STORE</span>
          <span className="product-loop-category">• {product.category_name || 'THỜI TRANG NAM'}</span>
        </div>

        {/* Tên sản phẩm */}
        <h3 className="product-loop-name" title={product.name}>
          {product.name}
        </h3>

        {/* Giá bán hiện tại và giá so sánh */}
        <div className="product-loop-prices">
          <span className="price-current">{formatPrice(product.price)}</span>
          <span className="price-compare">{formatPrice(comparePrice)}</span>
        </div>

        {/* Trạng thái số lượng tồn kho */}
        <div className="product-loop-meta">
          {product.stock > 0 ? (
            <span className="stock-indicator in-stock">
              <span className="stock-dot"></span> Còn {product.stock} sp
            </span>
          ) : (
            <span className="stock-indicator out-of-stock">Tạm hết hàng</span>
          )}
        </div>
      </div>
    </div>
  )
}
