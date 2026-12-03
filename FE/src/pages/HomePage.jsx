// ============================================================
// HomePage.jsx — Trang chủ của hệ thống thời trang STORE
// Chịu trách nhiệm:
//   1. Banner Hero chính với khẩu hiệu hiện đại và nút kêu gọi mua sắm.
//   2. Thanh tính năng nổi bật (Hàng chính hãng, Giao hỏa tốc, Đổi trả 15 ngày, COD).
//   3. Lưới hiển thị 4 danh mục chính (Quần Jeans, Áo Thun & Polo, Áo Khoác, Phụ Kiện).
//   4. Lấy danh sách 8 sản phẩm mới nhất từ Backend API (`GET /api/products?limit=8&sort=newest`).
//   5. Khối banner giới thiệu công nghệ chất liệu Smart Denim độc quyền của STORE.
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import ProductCard from '../components/ProductCard'

// Dữ liệu tĩnh hiển thị các nhóm danh mục chủ đạo trên trang chủ
const CATEGORY_CARDS = [
  {
    name: 'Quần Jeans',
    title: 'QUẦN SMART JEANS',
    subtitle: 'Co dãn 4 chiều • Chuẩn form Smart Fit',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    url: '/products?category=Quần Jeans',
  },
  {
    name: 'Áo Thun & Polo',
    title: 'ÁO THUN & POLO',
    subtitle: '100% Premium Cotton • Thoáng mát ngày hè',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    url: '/products?category=Áo Thun & Polo',
  },
  {
    name: 'Áo Khoác & Sơ Mi',
    title: 'ÁO KHOÁC & SƠ MI',
    subtitle: 'Thiết kế denim skyfold độc bản',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    url: '/products?category=Áo Khoác & Sơ Mi',
  },
  {
    name: 'Phụ Kiện & Khác',
    title: 'JOGGER & PHỤ KIỆN',
    subtitle: 'Phong cách đường phố Streetwear đỉnh cao',
    image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80',
    url: '/products?category=Phụ Kiện & Khác',
  },
]

export default function HomePage() {
  // Danh sách sản phẩm nổi bật tải từ Backend
  const [featuredProducts, setFeaturedProducts] = useState([])
  // Trạng thái đang tải dữ liệu
  const [loading, setLoading] = useState(true)

  // Gọi API lấy các sản phẩm hot nhất khi trang được gắn (mount)
  useEffect(() => {
    api.get('/products', { params: { limit: 8, sort: 'newest' } })
      .then(res => setFeaturedProducts(res.data.products || []))
      .catch(() => setFeaturedProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="home-page-root">
      {/* ── 1. BANNER HERO CHÍNH (HERO SECTION) ── */}
      <section className="home-hero-section">
        <div className="hero-slider-slide">
          <div className="hero-text-container">
            <span className="hero-tagline">NEW COLLECTION 2026</span>
            <h1 className="hero-main-heading">
              STORE FASHION INNOVATION
            </h1>
            <p className="hero-subtext">
              Định hình phong cách thời trang nam hiện đại với công nghệ vải Denim co dãn vượt trội và form dáng chuẩn mực.
            </p>
            <div className="hero-cta-buttons">
              <Link to="/products" className="btn btn-brand btn-lg">
                KHÁM PHÁ NGAY →
              </Link>
              <Link to="/products?category=Quần Jeans" className="btn btn-outline-light btn-lg">
                BST QUẦN JEANS
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. THANH LỢI ÍCH KHÁCH HÀNG (USP STRIP) ── */}
      <section className="home-usp-strip">
        <div className="container">
          <div className="usp-strip-grid">
            <div className="usp-strip-item">
              <div className="usp-strip-icon">🏷️</div>
              <div>
                <h5>HÀNG HIỆU CHÍNH HÃNG</h5>
                <p>Thiết kế độc quyền từ STORE</p>
              </div>
            </div>
            <div className="usp-strip-item">
              <div className="usp-strip-icon">⚡</div>
              <div>
                <h5>GIAO HÀNG HỎA TỐC</h5>
                <p>Nội thành 2H • Toàn quốc 1-3 ngày</p>
              </div>
            </div>
            <div className="usp-strip-item">
              <div className="usp-strip-icon">🔄</div>
              <div>
                <h5>ĐỔI TRẢ TRONG 15 NGÀY</h5>
                <p>Hỗ trợ đổi tận nơi tiện lợi</p>
              </div>
            </div>
            <div className="usp-strip-item">
              <div className="usp-strip-icon">💳</div>
              <div>
                <h5>THANH TOÁN TIỆN LỢI</h5>
                <p>Nhận hàng kiểm tra rồi thanh toán (COD)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. KHÁM PHÁ THEO DANH MỤC (CATEGORY SHOWCASE) ── */}
      <section className="home-categories-section">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-pretitle">DANH MỤC SẢN PHẨM</span>
            <h2 className="section-main-title">PHONG CÁCH DÀNH RIÊNG CHO BẠN</h2>
            <div className="section-title-divider"></div>
          </div>

          <div className="category-showcase-grid">
            {CATEGORY_CARDS.map((cat, idx) => (
              <Link key={idx} to={cat.url} className="category-showcase-card">
                <div className="cat-card-img-wrap">
                  <img src={cat.image} alt={cat.title} />
                  <div className="cat-card-overlay"></div>
                </div>
                <div className="cat-card-content">
                  <span className="cat-subtitle">{cat.subtitle}</span>
                  <h3 className="cat-title">{cat.title}</h3>
                  <span className="cat-view-link">XEM THÊM →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. SẢN PHẨM NỔI BẬT (FEATURED PRODUCTS) ── */}
      <section className="home-featured-products-section">
        <div className="container">
          <div className="section-header-toolbar">
            <div>
              <span className="section-pretitle">SẢN PHẨM NỔI BẬT</span>
              <h2 className="section-main-title">HOT ITEMS MỚI NHẤT</h2>
            </div>
            <Link to="/products" className="view-all-link">
              XEM TẤT CẢ ({featuredProducts.length ? '30+' : ''} SP) →
            </Link>
          </div>

          {loading ? (
            <div className="collection-loader-wrap">
              <div className="brand-spinner"></div>
              <p>Đang tải sản phẩm STORE...</p>
            </div>
          ) : (
            <div className="store-product-grid">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 5. CÂU CHUYỆN THƯƠNG HIỆU & CÔNG NGHỆ CHẤT LIỆU ── */}
      <section className="home-story-banner">
        <div className="container story-inner">
          <div className="story-content">
            <span className="story-badge">CÔNG NGHỆ ĐỘT PHÁ</span>
            <h2>SMART JEANS — CO DÃN VƯỢT TRỘI, TÔN DÁNG TỐI ĐA</h2>
            <p>
              Khắc phục hoàn toàn sự thô cứng của quần jeans truyền thống. Dòng sản phẩm Smart Jeans từ STORE kết hợp sợi Spandex cao cấp cùng kỹ thuật dệt chéo thông minh, mang đến độ đàn hồi và êm ái tuyệt đối cho mọi chuyển động.
            </p>
            <Link to="/products?category=Quần Jeans" className="btn btn-brand btn-lg">
              TRẢI NGHIỆM SMART JEANS NGAY
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
