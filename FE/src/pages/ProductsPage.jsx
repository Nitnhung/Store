// ============================================================
// ProductsPage.jsx — Trang danh mục & bộ sưu tập sản phẩm STORE
// Chịu trách nhiệm:
//   1. Đồng bộ trạng thái lọc và tìm kiếm qua URL Search Parameters (useSearchParams).
//   2. Gọi Backend API `GET /api/products` với các tham số: q, category, minPrice, maxPrice, sort, page, limit.
//   3. Hiển thị thanh Breadcrumb, thanh danh mục dạng chips ngang (Quick Category Chips).
//   4. Cung cấp bộ lọc khoảng giá nhanh (Price Presets) và xóa bộ lọc linh hoạt.
//   5. Cung cấp dropdown sắp xếp (Mới nhất, Giá tăng/giảm, Tên A-Z).
//   6. Phân trang sản phẩm (Pagination) với các nút Trước/Sau và số trang.
// ============================================================

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../api/axios'
import ProductCard from '../components/ProductCard'

// Các mốc khoảng giá được định nghĩa trước cho người dùng bấm chọn nhanh
const PRICE_PRESETS = [
  { label: 'Tất cả mức giá', min: '', max: '' },
  { label: 'Dưới 200.000₫', min: '', max: '200000' },
  { label: '200.000₫ - 400.000₫', min: '200000', max: '400000' },
  { label: 'Trên 400.000₫', min: '400000', max: '' },
]

export default function ProductsPage() {
  // Quản lý query string trên URL, ví dụ: ?category=Quần Jeans&sort=price_asc&page=1
  const [searchParams, setSearchParams] = useSearchParams()

  // State danh sách sản phẩm và tổng số lượng
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  // State đóng/mở panel bộ lọc mở rộng
  const [showFilterDrawer, setShowFilterDrawer] = useState(false)

  // Đọc các giá trị lọc từ URL
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = Number(searchParams.get('page') || 1)
  const limit = 12

  // State nhập từ khóa trong ô tìm kiếm của toolbar
  const [searchInput, setSearchInput] = useState(q)

  // Cập nhật lại input khi query url thay đổi (ví dụ bấm tìm từ Navbar)
  useEffect(() => {
    setSearchInput(q)
  }, [q])

  // Tải danh sách danh mục một lần khi trang được nạp
  useEffect(() => {
    api.get('/categories')
      .then(res => setCategories(res.data))
      .catch(() => {})
  }, [])

  // Hàm gọi API lấy danh sách sản phẩm theo toàn bộ tiêu chí lọc hiện tại
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit }
      if (q) params.q = q
      if (category) params.category = category
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      if (sort) params.sort = sort

      const res = await api.get('/products', { params })
      setProducts(res.data.products)
      setTotal(res.data.total)
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [q, category, minPrice, maxPrice, sort, page])

  // Kích hoạt fetch dữ liệu mỗi khi tham số lọc hoặc số trang thay đổi
  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Hàm hỗ trợ cập nhật SearchParams trên URL và tự động reset về trang 1
  const updateParams = (newParams) => {
    const current = Object.fromEntries(searchParams)
    const merged = { ...current, ...newParams, page: 1 }
    // Xóa các key rỗng để URL luôn gọn gàng và chuẩn SEO
    Object.keys(merged).forEach(key => {
      if (!merged[key]) delete merged[key]
    })
    setSearchParams(merged)
  }

  // Xử lý khi bấm chọn danh mục (bấm lại vào danh mục đang chọn sẽ bỏ lọc)
  const handleCategoryClick = (catName) => {
    updateParams({ category: catName === category ? '' : catName })
  }

  // Xử lý khi chọn khoảng giá định sẵn
  const handlePricePreset = (preset) => {
    updateParams({ minPrice: preset.min, maxPrice: preset.max })
  }

  // Xử lý thay đổi tiêu chí sắp xếp
  const handleSortChange = (e) => {
    updateParams({ sort: e.target.value })
  }

  // Xử lý submit tìm kiếm trong toolbar
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    updateParams({ q: searchInput.trim() })
  }

  // Xóa toàn bộ các bộ lọc đang kích hoạt
  const clearAllFilters = () => {
    setSearchInput('')
    setSearchParams({})
  }

  // Tính tổng số trang dựa trên tổng số sản phẩm và số lượng mỗi trang
  const totalPages = Math.ceil(total / limit)

  // Kiểm tra preset giá nào đang được áp dụng
  const isPresetActive = (p) => p.min === minPrice && p.max === maxPrice

  return (
    <div className="collection-page-root">
      {/* ── 1. BANNER TIÊU ĐỀ BỘ SƯU TẬP (HERO BANNER) ── */}
      <div className="collection-hero-banner">
        <div className="hero-banner-overlay"></div>
        <div className="container hero-banner-content">
          <nav className="breadcrumb-nav">
            <Link to="/">Trang chủ</Link>
            <span className="separator">/</span>
            <span>Bộ sưu tập</span>
            <span className="separator">/</span>
            <span className="current">{category || 'Tất cả sản phẩm'}</span>
          </nav>
          <h1 className="collection-hero-title">
            {category ? category.toUpperCase() : 'TẤT CẢ SẢN PHẨM'}
          </h1>
          <p className="collection-hero-desc">
            Khám phá trọn bộ thiết kế Denim & Trang phục Nam hiện đại từ STORE. Co dãn tối ưu, tôn dáng chuẩn mực.
          </p>
        </div>
      </div>

      <div className="container collection-main-wrap">
        {/* ── 2. THANH CHỌN DANH MỤC NHANH (CHIPS) ── */}
        <div className="collection-category-chips">
          <button
            className={`chip-btn ${!category ? 'active' : ''}`}
            onClick={() => handleCategoryClick('')}
          >
            TẤT CẢ
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`chip-btn ${category === c.name ? 'active' : ''}`}
              onClick={() => handleCategoryClick(c.name)}
            >
              {c.name.toUpperCase()}
            </button>
          ))}
        </div>

        {/* ── 3. THANH CÔNG CỤ (TOOLBAR: TÌM KIẾM, BỘ LỌC, SẮP XẾP) ── */}
        <div className="collection-toolbar">
          <div className="toolbar-left">
            <h2 className="toolbar-title">
              {category || 'TẤT CẢ SẢN PHẨM'}
              <span className="toolbar-count">({total} sản phẩm)</span>
            </h2>
          </div>

          <div className="toolbar-right">
            {/* Form tìm kiếm trực tiếp trong trang sản phẩm */}
            <form onSubmit={handleSearchSubmit} className="toolbar-search-box">
              <input
                type="text"
                placeholder="Tìm kiếm sản phẩm..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit" title="Tìm">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </form>

            {/* Nút bật/tắt bảng bộ lọc giá */}
            <button
              className={`toolbar-filter-btn ${minPrice || maxPrice || q ? 'has-active' : ''}`}
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>Bộ lọc {(minPrice || maxPrice || q) ? '●' : ''}</span>
            </button>

            {/* Dropdown tùy chọn sắp xếp kết quả */}
            <div className="toolbar-sort-wrap">
              <label htmlFor="sortSelect" className="sort-label">Sắp xếp:</label>
              <select
                id="sortSelect"
                className="toolbar-sort-select"
                value={sort}
                onChange={handleSortChange}
              >
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá: Thấp đến Cao</option>
                <option value="price_desc">Giá: Cao đến Thấp</option>
                <option value="name_asc">Tên: A - Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── 4. PANEL BỘ LỌC GIÁ MỞ RỘNG (FILTER DRAWER) ── */}
        {showFilterDrawer && (
          <div className="collection-filter-panel">
            <div className="filter-section">
              <span className="filter-section-title">Khoảng giá:</span>
              <div className="price-presets-list">
                {PRICE_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`price-tag-btn ${isPresetActive(p) ? 'active' : ''}`}
                    onClick={() => handlePricePreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {(q || category || minPrice || maxPrice) && (
              <div className="filter-actions-row">
                <span className="filter-applied-text">Đang áp dụng bộ lọc tùy chỉnh</span>
                <button type="button" className="btn-clear-filters" onClick={clearAllFilters}>
                  ✕ Xóa tất cả bộ lọc
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── 5. THANH THẺ BỘ LỌC ĐANG HOẠT ĐỘNG (ACTIVE TAGS) ── */}
        {(q || category || minPrice || maxPrice) && (
          <div className="active-filters-bar">
            <span>Đang lọc theo:</span>
            {q && (
              <span className="active-tag">
                Từ khóa: "{q}"
                <button onClick={() => updateParams({ q: '' })}>✕</button>
              </span>
            )}
            {category && (
              <span className="active-tag">
                Danh mục: {category}
                <button onClick={() => updateParams({ category: '' })}>✕</button>
              </span>
            )}
            {(minPrice || maxPrice) && (
              <span className="active-tag">
                Giá: {minPrice ? `${Number(minPrice).toLocaleString('vi-VN')}₫` : '0₫'} - {maxPrice ? `${Number(maxPrice).toLocaleString('vi-VN')}₫` : '∞'}
                <button onClick={() => updateParams({ minPrice: '', maxPrice: '' })}>✕</button>
              </span>
            )}
            <button className="clear-all-link" onClick={clearAllFilters}>Xóa lọc</button>
          </div>
        )}

        {/* ── 6. LƯỚI SẢN PHẨM / TRẠNG THÁI LOADING / EMPTY ── */}
        {loading ? (
          <div className="collection-loader-wrap">
            <div className="brand-spinner"></div>
            <p>Đang tải bộ sưu tập STORE...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="collection-empty-wrap">
            <div className="empty-icon">🔍</div>
            <h3>Không tìm thấy sản phẩm phù hợp</h3>
            <p>Hãy thử thay đổi từ khóa tìm kiếm hoặc bỏ bớt các tiêu chí lọc giá.</p>
            <button className="btn btn-brand" onClick={clearAllFilters}>
              XEM TẤT CẢ SẢN PHẨM
            </button>
          </div>
        ) : (
          <div className="store-product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* ── 7. THANH PHÂN TRANG (PAGINATION) ── */}
        {totalPages > 1 && (
          <div className="collection-pagination">
            <button
              className="page-nav-btn prev"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
            >
              ← Trước
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`page-num-btn ${p === page ? 'active' : ''}`}
                onClick={() => updateParams({ page: p })}
              >
                {p}
              </button>
            ))}

            <button
              className="page-nav-btn next"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Sau →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
