// ============================================================
// AuthContext.jsx — Quản lý trạng thái xác thực toàn cục (Global Auth State)
// Chịu trách nhiệm:
//   1. Khởi tạo trạng thái `user` từ localStorage (nếu có).
//   2. Xác thực phiên làm việc khi app khởi chạy qua endpoint `GET /api/auth/me`.
//   3. Hàm `login(email, password)`: gọi API, lưu JWT token, lưu user vào state.
//   4. Hàm `register(name, email, password)`: tạo tài khoản mới và lưu phiên.
//   5. Hàm `logout()`: xóa token khỏi localStorage và dọn dẹp state user.
//   6. Cung cấp custom hook `useAuth()` cho toàn bộ các component.
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

// Tạo Context cho Auth
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Khởi tạo state user từ localStorage nếu đã đăng nhập trước đó
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'))
    } catch {
      return null
    }
  })
  // State đánh dấu đang xác thực token khi mở trang
  const [loading, setLoading] = useState(true)

  // Kiểm tra token khi ứng dụng khởi chạy (Mount)
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    // Gửi token lên server để kiểm tra tính hợp lệ và hạn sử dụng
    api.get('/auth/me')
      .then(res => setUser(res.data.user))
      .catch(() => {
        // Token không hợp lệ hoặc đã hết hạn -> xóa bỏ
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  // Hàm xử lý Đăng nhập
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  // Hàm xử lý Đăng ký
  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  // Hàm xử lý Đăng xuất
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook tiện ích để lấy context xác thực ở bất kỳ component nào
export function useAuth() {
  return useContext(AuthContext)
}
