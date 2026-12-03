// ============================================================
// src/routes/categories.js — Route quản lý danh mục sản phẩm STORE
//
// Cung cấp API Endpoint:
//   GET /api/categories : Lấy toàn bộ danh sách danh mục phục vụ:
//     - Menu điều hướng trên Navbar (Header).
//     - Bộ lọc danh mục trên trang Sản phẩm (ProductsPage).
//     - Dropdown chọn danh mục trong modal Admin (AdminProductsPage).
// ============================================================

const router = require('express').Router();
const db     = require('../db');

// ── GET /api/categories ────────────────────────────────────
// Trả về danh sách danh mục sắp xếp theo thứ tự ID tăng dần
router.get('/', async (req, res, next) => {
  try {
    // Truy vấn tất cả các bản ghi trong bảng categories
    const result = await db.query('SELECT * FROM categories ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
