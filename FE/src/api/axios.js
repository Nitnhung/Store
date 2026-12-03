// ============================================================
// api/axios.js — Cấu hình HTTP Client Axios cho Frontend STORE
// Chịu trách nhiệm:
//   1. Khởi tạo instance Axios với baseURL: '/api'.
//   2. Request Interceptor: Tự động đính kèm header `Authorization: Bearer <token>`
//      từ localStorage vào mọi request gửi lên Backend.
//   3. Response Interceptor: Bắt lỗi 401 (Unauthorized - hết hạn hoặc sai token),
//      tự động dọn dẹp localStorage và chuyển hướng về trang /login.
// ============================================================

import axios from 'axios'

// Tạo instance axios với tiền tố /api
const api = axios.create({ baseURL: '/api' })

// ── Can thiệp Request trước khi gửi đi ──────────────────────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    // Đính kèm token xác thực vào HTTP Header
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Can thiệp Response nhận về từ Server ────────────────────
api.interceptors.response.use(
  res => res,
  err => {
    // Nếu Backend phản hồi mã 401 Unauthorized
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // Điều hướng về trang đăng nhập nếu token không còn hiệu lực
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
