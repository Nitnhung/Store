// ============================================================
// App.jsx — Cấu trúc định tuyến chính (Routing Root) của STORE
// Chịu trách nhiệm:
//   1. Bao bọc ứng dụng trong BrowserRouter, AuthProvider và CartProvider.
//   2. Định tuyến các trang công khai: Trang chủ (/), Đăng nhập (/login), Đăng ký (/register),
//      Danh mục sản phẩm (/products), Chi tiết sản phẩm (/products/:id).
//   3. Định tuyến các trang cần đăng nhập của Khách hàng: Giỏ hàng (/cart), Thanh toán (/checkout),
//      Lịch sử đơn hàng (/orders) được bảo vệ bởi <RequireAuth>.
//   4. Định tuyến phân hệ quản trị Admin (/admin): Quản lý sản phẩm (/admin/products),
//      Quản lý đơn hàng (/admin/orders) được bảo vệ bởi <RequireAdmin>.
//   5. Hiển thị Header/Navbar ở đầu và Footer ở chân trang cho toàn bộ website.
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { RequireAuth, RequireAdmin } from './components/ProtectedRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'

export default function App() {
  return (
    <BrowserRouter>
      {/* Cung cấp dữ liệu phiên xác thực cho toàn bộ cây component */}
      <AuthProvider>
        {/* Cung cấp dữ liệu giỏ hàng cho toàn bộ cây component */}
        <CartProvider>
          {/* Thanh điều hướng Navbar đầu trang */}
          <Navbar />

          <Routes>
            {/* ── Tuyến đường công khai (Public Routes) ── */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />

            {/* ── Tuyến đường yêu cầu Khách hàng đăng nhập (Protected Customer Routes) ── */}
            <Route path="/cart" element={<RequireAuth><CartPage /></RequireAuth>} />
            <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />

            {/* ── Tuyến đường yêu cầu quyền Quản trị viên (Protected Admin Routes) ── */}
            <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
              <Route index element={<Navigate to="products" replace />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
            </Route>

            {/* ── Bắt các đường dẫn không tồn tại và chuyển về trang chủ ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Chân trang Footer cuối trang */}
          <Footer />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
