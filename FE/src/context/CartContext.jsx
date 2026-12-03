// ============================================================
// CartContext.jsx — Quản lý giỏ hàng toàn cục (Global Cart State)
// Chịu trách nhiệm:
//   1. Khởi tạo mảng sản phẩm giỏ hàng từ localStorage (`loadCart`).
//   2. Tự động đồng bộ hóa giỏ hàng vào localStorage mỗi khi có thay đổi (useEffect).
//   3. Hàm `addItem(product, quantity)`: thêm sản phẩm mới hoặc tăng số lượng,
//      kiểm soát không cho mua vượt quá tồn kho (`product.stock`).
//   4. Hàm `removeItem(productId)`: xóa sản phẩm khỏi giỏ hàng.
//   5. Hàm `updateQty(productId, quantity)`: điều chỉnh số lượng (nếu <= 0 thì tự xóa).
//   6. Hàm `clearCart()`: làm rỗng toàn bộ giỏ hàng sau khi đặt hàng thành công.
//   7. Tự động tính toán tổng số lượng (`totalItems`) và tổng tiền (`totalPrice`).
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

// Hàm đọc giỏ hàng từ localStorage khi khởi động
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  // Đồng bộ giỏ hàng vào localStorage mỗi khi danh sách món hàng thay đổi
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items))
  }, [items])

  // Thêm sản phẩm vào giỏ hàng
  const addItem = (product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        // Nếu đã có thì cộng thêm số lượng, không vượt quá tồn kho
        return prev.map(i =>
          i.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        )
      }
      // Nếu chưa có thì thêm dòng mới vào mảng
      return [...prev, { ...product, quantity: Math.min(quantity, product.stock) }]
    })
  }

  // Xóa sản phẩm khỏi giỏ theo id
  const removeItem = (productId) => {
    setItems(prev => prev.filter(i => i.id !== productId))
  }

  // Cập nhật số lượng sản phẩm
  const updateQty = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    setItems(prev => prev.map(i => i.id === productId ? { ...i, quantity } : i))
  }

  // Dọn sạch toàn bộ giỏ hàng
  const clearCart = () => setItems([])

  // Tính tổng số lượng mặt hàng
  const totalItems = items.reduce((s, i) => s + i.quantity, 0)
  // Tính tổng tiền toàn bộ giỏ hàng
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  )
}

// Hook tiện ích sử dụng giỏ hàng trong các trang và component
export function useCart() {
  return useContext(CartContext)
}
