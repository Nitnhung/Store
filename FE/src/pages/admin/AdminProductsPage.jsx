// ============================================================
// AdminProductsPage.jsx — Trang quản trị sản phẩm & tồn kho STORE
// Chịu trách nhiệm:
//   1. Hiển thị danh sách sản phẩm dưới dạng bảng (Ảnh, Tên, Danh mục, Giá, Tồn kho).
//   2. Thêm mới sản phẩm (POST /api/products) kèm upload file ảnh qua FormData.
//   3. Chỉnh sửa sản phẩm hiện có (PUT /api/products/:id) kèm thay đổi ảnh linh hoạt.
//   4. Xóa sản phẩm khỏi hệ thống (DELETE /api/products/:id) kèm hộp thoại xác nhận.
//   5. Phân trang quản lý sản phẩm (10 sản phẩm mỗi trang).
// ============================================================

import { useState, useEffect } from 'react'
import api from '../../api/axios'

// Hàm định dạng tiền tệ VND
function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

// Biểu mẫu trắng dùng khi bấm "Thêm sản phẩm mới"
const EMPTY_FORM = { name: '', description: '', price: '', stock: '', category_id: '', image: null }

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  // State điều khiển mở/đóng Modal thêm hoặc sửa sản phẩm
  const [showForm, setShowForm] = useState(false)
  // State lưu sản phẩm đang được chỉnh sửa (null nếu là thêm mới)
  const [editing, setEditing] = useState(null)
  // State dữ liệu form
  const [form, setForm] = useState(EMPTY_FORM)
  // State đường dẫn xem trước ảnh được chọn
  const [preview, setPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  // State phân trang
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 10

  // Gọi API lấy danh sách sản phẩm theo số trang
  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await api.get('/products', { params: { page, limit } })
      setProducts(res.data.products)
      setTotal(res.data.total)
    } catch { }
    setLoading(false)
  }

  useEffect(() => { fetchProducts() }, [page])

  // Lấy danh sách danh mục để đổ vào thẻ <select>
  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(() => {})
  }, [])

  // Mở modal thêm sản phẩm mới
  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setPreview(null)
    setError('')
    setShowForm(true)
  }

  // Mở modal chỉnh sửa sản phẩm đã có
  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      category_id: product.category_id || '',
      image: null,
    })
    setPreview(product.image || null)
    setError('')
    setShowForm(true)
  }

  // Xử lý sự kiện người dùng chọn file ảnh từ máy tính
  const handleImageChange = e => {
    const file = e.target.files[0]
    if (!file) return
    setForm(f => ({ ...f, image: file }))
    // Tạo URL blob tạm thời để hiển thị ảnh xem trước
    setPreview(URL.createObjectURL(file))
  }

  // Xử lý submit lưu sản phẩm (Thêm mới hoặc Cập nhật)
  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      // Đóng gói dữ liệu dạng multipart/form-data để hỗ trợ upload file
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('description', form.description)
      fd.append('price', form.price)
      fd.append('stock', form.stock)
      fd.append('category_id', form.category_id)
      if (form.image) fd.append('image', form.image)

      if (editing) {
        // Cập nhật sản phẩm
        await api.put(`/products/${editing.id}`, fd)
        setSuccess('Cập nhật sản phẩm thành công!')
      } else {
        // Thêm sản phẩm mới
        await api.post('/products', fd)
        setSuccess('Thêm sản phẩm thành công!')
      }
      setShowForm(false)
      fetchProducts()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm')
    } finally {
      setSubmitting(false)
    }
  }

  // Xử lý xóa sản phẩm
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}" khỏi hệ thống STORE?`)) return
    try {
      await api.delete(`/products/${id}`)
      setSuccess('Đã xóa sản phẩm khỏi hệ thống!')
      fetchProducts()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      alert(err.response?.data?.message || 'Xóa thất bại')
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      {/* Tiêu đề trang & Nút thêm sản phẩm */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 className="page-heading-uppercase" style={{ marginBottom: 4 }}>QUẢN LÝ SẢN PHẨM</h1>
          <p style={{ color: '#868e96', fontSize: '.9rem' }}>Tổng số {total} sản phẩm trong hệ thống STORE</p>
        </div>
        <button className="btn btn-brand" onClick={openCreate}>+ THÊM SẢN PHẨM MỚI</button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}

      {/* ── MODAL FORM THÊM / SỬA SẢN PHẨM ── */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 999, padding: 16
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontWeight: 800, fontSize: '1.25rem' }}>
                {editing ? 'CHỈNH SỬA SẢN PHẨM' : 'THÊM SẢN PHẨM MỚI'}
              </h2>
              <button className="btn btn-outline-dark btn-sm" onClick={() => setShowForm(false)}>✕</button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Tên sản phẩm *</label>
                <input
                  className="form-control"
                  placeholder="Ví dụ: Quần Smart Jeans Nam..."
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả sản phẩm</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Chất liệu, form dáng, tính năng nổi bật..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Giá bán (₫) *</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    placeholder="449000"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tồn kho (Số lượng)</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    placeholder="40"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Danh mục sản phẩm</label>
                <select
                  className="form-control form-select"
                  value={form.category_id}
                  onChange={e => setForm({ ...form, category_id: e.target.value })}
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ảnh sản phẩm (Upload file ảnh hoặc giữ ảnh cũ)</label>
                <input
                  className="form-control"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {preview && (
                  <div style={{ marginTop: 12 }}>
                    <p style={{ fontSize: '.8rem', color: '#868e96', marginBottom: 4 }}>Xem trước ảnh:</p>
                    <img
                      src={preview}
                      alt="preview"
                      style={{ width: 100, height: 133, objectFit: 'cover', borderRadius: 8, border: '1px solid #ced4da' }}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
                <button type="button" className="btn btn-outline-dark" onClick={() => setShowForm(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-brand" disabled={submitting}>
                  {submitting ? 'ĐANG LƯU...' : (editing ? 'CẬP NHẬT' : 'THÊM MỚI')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── BẢNG DANH SÁCH SẢN PHẨM ── */}
      {loading ? (
        <div className="collection-loader-wrap">
          <div className="brand-spinner"></div>
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá niêm yết</th>
                  <th>Tồn kho</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>
                      <img
                        src={p.image || 'https://placehold.co/48x64?text=IMG'}
                        alt={p.name}
                        style={{ width: 44, height: 58, objectFit: 'cover', borderRadius: 6, background: '#f1f3f5' }}
                        onError={e => { e.target.src = 'https://placehold.co/48x64?text=IMG' }}
                      />
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: '.78rem', color: '#868e96' }}>ID: #{p.id}</div>
                    </td>
                    <td>
                      <span className="badge badge-info">{p.category_name || 'Chưa phân loại'}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#111111' }}>
                      {formatPrice(p.price)}
                    </td>
                    <td>
                      <span style={{ color: p.stock > 0 ? '#2b8a3e' : '#c1121f', fontWeight: 600 }}>
                        {p.stock > 0 ? `${p.stock} cái` : 'Hết hàng'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button className="btn btn-outline-dark btn-sm" onClick={() => openEdit(p)}>
                          ✏️ Sửa
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}>
                          🗑 Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phân trang danh sách sản phẩm */}
          {totalPages > 1 && (
            <div className="collection-pagination" style={{ marginTop: 24 }}>
              <button
                className="page-nav-btn prev"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                ← Trước
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-num-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="page-nav-btn next"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Sau →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
