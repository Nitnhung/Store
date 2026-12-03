// ============================================================
// Footer.jsx — Thành phần chân trang (Footer) của website STORE
// Chịu trách nhiệm:
//   1. Hiển thị thanh cam kết bán hàng (USP: Freeship, Đổi trả, Bảo hành).
//   2. Cung cấp thông tin liên hệ cửa hàng (Chủ cửa hàng: Thắng, Hotline, Email).
//   3. Liên kết nhanh đến các danh mục sản phẩm và chính sách hỗ trợ.
//   4. Form đăng ký nhận tin khuyến mãi (Newsletter).
//   5. Hiển thị phương thức thanh toán và bản quyền website.
// ============================================================

import { Link } from 'react-router-dom'

export default function Footer() {
  // Xử lý sự kiện đăng ký nhận ưu đãi qua email
  const handleNewsletterSubmit = (e) => {
    e.preventDefault()
    alert('Cảm ơn bạn đã đăng ký nhận thông tin khuyến mãi từ STORE!')
  }

  return (
    <footer className="site-footer">
      {/* ── 1. THANH CAM KẾT VÀ ƯU ĐÃI NỔI BẬT (USP BAR) ── */}
      <div className="footer-usp-bar">
        <div className="container usp-grid">
          <div className="usp-item">
            <div className="usp-icon">🚚</div>
            <div className="usp-text">
              <h4>FREESHIP TỪ 399K</h4>
              <p>Giao hàng nhanh chóng trên toàn quốc</p>
            </div>
          </div>
          <div className="usp-item">
            <div className="usp-icon">🔄</div>
            <div className="usp-text">
              <h4>ĐỔI TRẢ 15 NGÀY</h4>
              <p>Hỗ trợ đổi size, đổi mẫu tận nơi tiện lợi</p>
            </div>
          </div>
          <div className="usp-item">
            <div className="usp-icon">✨</div>
            <div className="usp-text">
              <h4>CHẤT LƯỢNG HÀNG ĐẦU</h4>
              <p>Chất vải co dãn 4 chiều, giữ form chuẩn mực</p>
            </div>
          </div>
          <div className="usp-item">
            <div className="usp-icon">🛡️</div>
            <div className="usp-text">
              <h4>BẢO HÀNH ĐƯỜNG CHỈ</h4>
              <p>Bảo hành trọn đời tại hệ thống cửa hàng</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. NỘI DUNG CHÍNH CỦA FOOTER (4 CỘT) ── */}
      <div className="container footer-main">
        {/* Cột 1: Thông tin thương hiệu STORE và liên hệ chủ cửa hàng */}
        <div className="footer-col brand-col">
          <div className="footer-logo">
            <span className="brand-word-icon">STORE</span>
            <span className="brand-orange-dot"></span>
          </div>
          <p className="footer-desc">
            STORE là hệ thống thời trang nam hiện đại, mang đến phong cách thời thượng, năng động và chuẩn gu.
            Cam kết mang lại trải nghiệm mua sắm tiện lợi và sản phẩm chất lượng cao nhất cho khách hàng.
          </p>
          <div className="footer-contact-info">
            <p><strong>Chủ cửa hàng:</strong> Thắng</p>
            <p><strong>Hotline:</strong> 0123456789 (8:30 - 22:00)</p>
            <p><strong>Email:</strong> thang@gmail.com</p>
            <p><strong>Địa chỉ:</strong> Số 123 Đường Thời Trang, Quận 1, TP. Hồ Chí Minh</p>
          </div>
        </div>

        {/* Cột 2: Danh mục thời trang nam nổi bật */}
        <div className="footer-col">
          <h4 className="footer-heading">DANH MỤC NỔI BẬT</h4>
          <ul className="footer-links">
            <li><Link to="/products?category=Quần Jeans">Quần Smart Jeans Nam</Link></li>
            <li><Link to="/products?category=Quần Jeans">Quần Jeans Baggy & Slimfit</Link></li>
            <li><Link to="/products?category=Áo Thun & Polo">Áo Thun Cotton Form Rộng</Link></li>
            <li><Link to="/products?category=Áo Thun & Polo">Áo Polo Nam Thể Thao</Link></li>
            <li><Link to="/products?category=Áo Khoác & Sơ Mi">Áo Khoác Denim Skyfold</Link></li>
            <li><Link to="/products?category=Phụ Kiện & Khác">Quần Jogger & Phụ Kiện</Link></li>
          </ul>
        </div>

        {/* Cột 3: Chính sách khách hàng và hỗ trợ mua hàng */}
        <div className="footer-col">
          <h4 className="footer-heading">CHÍNH SÁCH & HỖ TRỢ</h4>
          <ul className="footer-links">
            <li><Link to="/orders">Tra cứu đơn hàng của bạn</Link></li>
            <li><a href="#policy" onClick={(e) => e.preventDefault()}>Chính sách đổi hàng trong 15 ngày</a></li>
            <li><a href="#shipping" onClick={(e) => e.preventDefault()}>Chính sách giao nhận & vận chuyển</a></li>
            <li><a href="#warranty" onClick={(e) => e.preventDefault()}>Chính sách bảo hành đường chỉ trọn đời</a></li>
            <li><a href="#size" onClick={(e) => e.preventDefault()}>Bảng hướng dẫn chọn kích cỡ (Size Chart)</a></li>
            <li><a href="#privacy" onClick={(e) => e.preventDefault()}>Chính sách bảo mật thông tin khách hàng</a></li>
          </ul>
        </div>

        {/* Cột 4: Form đăng ký khuyến mãi và huy hiệu phương thức thanh toán */}
        <div className="footer-col">
          <h4 className="footer-heading">ĐĂNG KÝ NHẬN ƯU ĐÃI</h4>
          <p className="footer-sub-text">Nhận ngay voucher giảm 10% cho đơn hàng đầu tiên và thông báo các đợt sale sớm nhất.</p>
          <form className="footer-newsletter" onSubmit={handleNewsletterSubmit}>
            <input type="email" placeholder="Nhập email của bạn..." required />
            <button type="submit">GỬI</button>
          </form>
          <div className="footer-payment-methods">
            <span className="payment-badge">COD</span>
            <span className="payment-badge">VNPAY</span>
            <span className="payment-badge">MOMO</span>
            <span className="payment-badge">VISA</span>
          </div>
        </div>
      </div>

      {/* ── 3. DÒNG BẢN QUYỀN VÀ PHÁP LÝ (COPYRIGHT) ── */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2026 STORE. Chủ cửa hàng: Thắng. Tất cả các quyền được bảo lưu. Dự án thực hành Full Stack E-commerce.</p>
          <div className="footer-bottom-links">
            <span>Điều khoản sử dụng</span>
            <span>•</span>
            <span>Quy chế hoạt động</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
