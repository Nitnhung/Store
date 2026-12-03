# ĐỀ TÀI DỰ ÁN THỰC HÀNH FULL STACK WEB DEVELOPMENT
### Dành cho sinh viên đã nắm vững Front-end (HTML/CSS/JS/React) — Áp dụng theo Syllabus Full Stack Web Development

**Mục tiêu chung:** Sinh viên vận dụng toàn bộ kiến thức Full Stack (Node.js/Express, Database, Authentication, kết nối Front-end/Back-end, Deploy) để xây dựng 1 sản phẩm hoàn chỉnh, có thể đưa vào portfolio cá nhân khi đi xin việc.

**Cấu trúc chung của mỗi đề tài:** Mô tả — Đối tượng người dùng — Yêu cầu chức năng bắt buộc — Yêu cầu kỹ thuật — Yêu cầu nâng cao (tùy chọn, cộng điểm) — Gợi ý phân chia công việc nếu làm nhóm.

**Stack công nghệ khuyến nghị chung (áp dụng cho mọi đề tài):**
- Front-end: React, React Router, Axios
- Back-end: Node.js, Express.js
- Database: chọn 1 trong 2 — MySQL/PostgreSQL (Prisma/Sequelize) hoặc MongoDB (Mongoose)
- Authentication: JWT + bcrypt
- Deploy: Front-end (Vercel/Netlify), Back-end (Render/Railway), Database (MongoDB Atlas/Supabase)

---

## ĐỀ TÀI 1: Website Bán Hàng Mini (Mini E-commerce)
**Độ khó:** ⭐⭐☆☆☆ (Cơ bản — phù hợp làm quen Full Stack lần đầu)

### Mô tảx
Xây dựng một website bán hàng đơn giản (quần áo, sách, đồ handmade, đồ ăn vặt...) cho phép người dùng xem sản phẩm, thêm vào giỏ hàng và đặt hàng; admin quản lý sản phẩm và đơn hàng.

### Đối tượng người dùng
- **Khách hàng (Customer)**: xem, tìm kiếm, mua sản phẩm
- **Quản trị viên (Admin)**: quản lý sản phẩm, đơn hàng

### Yêu cầu chức năng bắt buộc
| STT | Chức năng | Vai trò |
|---|---|---|
| 1 | Đăng ký / Đăng nhập / Đăng xuất | Customer |
| 2 | Xem danh sách sản phẩm, xem chi tiết 1 sản phẩm | Customer |
| 3 | Tìm kiếm sản phẩm theo tên, lọc theo danh mục/giá | Customer |
| 4 | Thêm/xóa/sửa số lượng sản phẩm trong giỏ hàng | Customer (đã đăng nhập) |
| 5 | Đặt hàng (checkout) — lưu đơn hàng vào database | Customer |
| 6 | Xem lịch sử đơn hàng của bản thân | Customer |
| 7 | Thêm/sửa/xóa sản phẩm (CRUD) | Admin |
| 8 | Xem danh sách đơn hàng, cập nhật trạng thái đơn (Đang xử lý/Đã giao...) | Admin |

### Yêu cầu kỹ thuật
- Phân quyền rõ ràng giữa Customer và Admin (Role-based access control)
- Upload ảnh sản phẩm (dùng Multer, lưu local hoặc Cloudinary)
- Giỏ hàng phải được lưu trạng thái ngay cả khi tải lại trang (dùng Context API/localStorage phía client, hoặc lưu vào database)

### Yêu cầu nâng cao (cộng điểm)
- Tích hợp thanh toán giả lập (Stripe test mode/VNPay sandbox)
- Đánh giá & bình luận sản phẩm (rating, review)
- Gửi email xác nhận đơn hàng (Nodemailer)
- Thống kê doanh thu cơ bản cho Admin (biểu đồ)

---

## ĐỀ TÀI 2: Ứng Dụng Quản Lý Công Việc (Task Management — kiểu Trello mini)
**Độ khó:** ⭐⭐⭐☆☆ (Trung bình)

### Mô tả
Xây dựng ứng dụng quản lý công việc theo mô hình Kanban board (các cột: To Do / In Progress / Done), cho phép người dùng tạo project, thêm task, kéo-thả task giữa các cột.

### Đối tượng người dùng
- **Cá nhân/nhóm nhỏ** quản lý công việc của mình

### Yêu cầu chức năng bắt buộc
| STT | Chức năng |
|---|---|
| 1 | Đăng ký/Đăng nhập |
| 2 | Tạo/sửa/xóa **Project** (mỗi user có nhiều project) |
| 3 | Trong 1 project: tạo/sửa/xóa **Task**, mỗi task có tiêu đề, mô tả, deadline, trạng thái (To Do/In Progress/Done) |
| 4 | Kéo-thả (drag & drop) task giữa các cột trạng thái, cập nhật ngay vào database |
| 5 | Mời thành viên khác vào cùng project bằng email (tối thiểu: thêm user vào danh sách thành viên project) |
| 6 | Lọc/sắp xếp task theo deadline, theo người phụ trách |

### Yêu cầu kỹ thuật
- Xử lý quan hệ dữ liệu nhiều-nhiều (1 project có nhiều thành viên, 1 user tham gia nhiều project)
- Thư viện kéo-thả gợi ý: `react-beautiful-dnd` hoặc `dnd-kit`
- Cập nhật trạng thái task theo thời gian thực là điểm cộng lớn (có thể dùng Socket.IO — nâng cao)

### Yêu cầu nâng cao (cộng điểm)
- Thông báo real-time khi có task mới được giao (Socket.IO)
- Bình luận (comment) trong từng task
- Biểu đồ tiến độ project (bao nhiêu % task đã Done)
- Dark mode / Light mode

---

## ĐỀ TÀI 3: Nền Tảng Blog Cá Nhân Có CMS (Blogging Platform)
**Độ khó:** ⭐⭐☆☆☆ (Cơ bản — Trung bình)

### Mô tả
Xây dựng nền tảng viết blog, cho phép người dùng đăng ký tài khoản, viết bài, người khác có thể đọc và bình luận. Có khu vực quản trị nội dung (CMS) đơn giản.

### Đối tượng người dùng
- **Tác giả (Author)**: viết, sửa, xóa bài viết của mình
- **Người đọc (Reader)**: đọc bài, bình luận
- **Admin**: duyệt/ẩn bài viết vi phạm

### Yêu cầu chức năng bắt buộc
| STT | Chức năng | Vai trò |
|---|---|---|
| 1 | Đăng ký/Đăng nhập | Tất cả |
| 2 | Viết bài mới với trình soạn thảo văn bản có định dạng (Rich Text Editor) | Author |
| 3 | Sửa/xóa bài viết của chính mình | Author |
| 4 | Xem danh sách bài viết (có phân trang - pagination) | Reader |
| 5 | Xem chi tiết 1 bài viết, bình luận vào bài viết | Reader |
| 6 | Tìm kiếm bài viết theo tiêu đề/tag | Reader |
| 7 | Ẩn/xóa bài viết vi phạm, khóa tài khoản người dùng | Admin |

### Yêu cầu kỹ thuật
- Rich Text Editor gợi ý: `react-quill` hoặc `TinyMCE`
- Slug cho URL bài viết thân thiện SEO (vd: `/blog/hoc-full-stack-nhu-the-nao`)
- Phân trang (pagination) khi danh sách bài viết dài

### Yêu cầu nâng cao (cộng điểm)
- Like/Bookmark bài viết
- Hệ thống tag/category, lọc bài theo tag
- Đếm lượt xem bài viết
- SEO cơ bản: meta tag động theo từng bài viết

---

## ĐỀ TÀI 4: Hệ Thống Đặt Lịch Dịch Vụ (Booking System)
**Độ khó:** ⭐⭐⭐⭐☆ (Trung bình cao)

### Mô tả
Xây dựng hệ thống đặt lịch cho 1 loại hình dịch vụ tự chọn (salon tóc, phòng khám nha khoa, sân bóng, phòng gym...). Khách hàng chọn dịch vụ, chọn khung giờ trống, đặt lịch; chủ dịch vụ quản lý lịch và xác nhận.

### Đối tượng người dùng
- **Khách hàng**: đặt lịch
- **Chủ dịch vụ/Nhân viên**: quản lý lịch, xác nhận/từ chối đặt lịch

### Yêu cầu chức năng bắt buộc
| STT | Chức năng | Vai trò |
|---|---|---|
| 1 | Đăng ký/Đăng nhập (2 loại tài khoản: Khách hàng, Chủ dịch vụ) | Tất cả |
| 2 | Xem danh sách dịch vụ, giá, thời lượng | Khách hàng |
| 3 | Xem lịch trống theo ngày (khung giờ đã có người đặt phải bị khóa, không cho đặt trùng) | Khách hàng |
| 4 | Đặt lịch hẹn, chọn dịch vụ + khung giờ | Khách hàng |
| 5 | Xem/hủy lịch hẹn đã đặt (trước 1 khoảng thời gian quy định) | Khách hàng |
| 6 | Thêm/sửa/xóa dịch vụ, thiết lập khung giờ làm việc | Chủ dịch vụ |
| 7 | Xem danh sách lịch hẹn theo ngày, xác nhận/từ chối lịch hẹn | Chủ dịch vụ |

### Yêu cầu kỹ thuật — đây là đề tài rèn tư duy xử lý logic nghiệp vụ (business logic) mạnh nhất trong danh sách
- **Xử lý tránh trùng lịch (race condition)**: khi 2 khách cùng đặt 1 khung giờ cùng lúc, hệ thống phải đảm bảo chỉ 1 người đặt thành công
- Validate thời gian: không cho đặt lịch trong quá khứ, không cho đặt ngoài giờ làm việc
- Thiết kế database quan hệ chặt chẽ: Dịch vụ — Khung giờ — Lịch hẹn — Người dùng

### Yêu cầu nâng cao (cộng điểm)
- Gửi email/SMS nhắc lịch hẹn trước 1 giờ
- Thanh toán đặt cọc online khi đặt lịch
- Thống kê doanh thu, tỷ lệ hủy lịch cho Chủ dịch vụ
- Đánh giá dịch vụ sau khi hoàn thành lịch hẹn

---

## ĐỀ TÀI 5: Mạng Xã Hội Thu Nhỏ (Mini Social Network)
**Độ khó:** ⭐⭐⭐⭐⭐ (Nâng cao — phù hợp nhóm sinh viên khá giỏi, làm đồ án tốt nghiệp)

### Mô tả
Xây dựng mạng xã hội đơn giản: người dùng tạo hồ sơ cá nhân, đăng bài (có ảnh), theo dõi (follow) người khác, thả tim/bình luận bài viết, xem newsfeed từ những người mình theo dõi.

### Đối tượng người dùng
- **Người dùng** (chỉ 1 loại vai trò, không cần phân quyền phức tạp)

### Yêu cầu chức năng bắt buộc
| STT | Chức năng |
|---|---|
| 1 | Đăng ký/Đăng nhập, chỉnh sửa hồ sơ cá nhân (ảnh đại diện, tiểu sử) |
| 2 | Đăng bài viết (text + ảnh), sửa/xóa bài viết của mình |
| 3 | Newsfeed: hiển thị bài viết từ những người mình đang follow, sắp xếp theo thời gian |
| 4 | Follow/Unfollow người dùng khác |
| 5 | Thả tim (Like) và bình luận bài viết |
| 6 | Xem trang cá nhân của người dùng khác (bài viết, số follower/following) |
| 7 | Tìm kiếm người dùng theo tên |

### Yêu cầu kỹ thuật
- Thiết kế database cho quan hệ **Follow** (nhiều-nhiều, tự tham chiếu vào bảng User)
- Newsfeed đòi hỏi query dữ liệu phức tạp hơn (lấy bài viết từ danh sách người mình follow, sắp xếp theo thời gian, có phân trang/infinite scroll)
- Upload nhiều ảnh cho 1 bài viết

### Yêu cầu nâng cao (cộng điểm)
- Chat real-time giữa 2 người dùng (Socket.IO)
- Thông báo (notification) khi có người like/comment/follow mình
- Infinite scroll thay vì phân trang truyền thống
- Đề xuất người dùng nên follow (dựa trên số lượng bạn chung — thuật toán đơn giản)

---

## GỢI Ý CHỌN ĐỀ TÀI THEO NĂNG LỰC LỚP

| Nếu sinh viên/nhóm... | Nên chọn |
|---|---|
| Mới học Full Stack lần đầu, muốn chắc nền tảng CRUD + Auth | Đề tài 1 (E-commerce) hoặc Đề tài 3 (Blog) |
| Đã quen CRUD, muốn thử thách về UX tương tác (drag-drop) | Đề tài 2 (Task Management) |
| Muốn rèn tư duy xử lý logic nghiệp vụ phức tạp | Đề tài 4 (Booking System) |
| Nhóm khá giỏi, định hướng làm đồ án tốt nghiệp/portfolio ấn tượng | Đề tài 5 (Mini Social Network) |

## TIÊU CHÍ ĐÁNH GIÁ CHUNG (gợi ý áp dụng cho mọi đề tài)

| Tiêu chí | Trọng số |
|---|---|
| Hoàn thành đầy đủ chức năng bắt buộc | 40% |
| Chất lượng code (tổ chức thư mục, đặt tên, tách logic rõ ràng) | 15% |
| Bảo mật cơ bản (mã hóa password, validate input, bảo vệ route) | 15% |
| Giao diện UX/UI hợp lý, responsive | 10% |
| Đã Deploy thành công, có link demo hoạt động thực tế | 10% |
| Chức năng nâng cao (bonus) | 10% |

## Gợi ý quy trình làm việc nhóm (nếu làm theo nhóm 2-3 người)
1. **Tuần 1**: Thiết kế Database (ERD), thiết kế wireframe UI, phân chia công việc Front-end/Back-end
2. **Tuần 2-3**: Xây dựng API Back-end (CRUD + Auth) song song với giao diện Front-end (dùng dữ liệu giả — mock data)
3. **Tuần 4**: Kết nối Front-end với API thật, xử lý lỗi, testing
4. **Tuần 5**: Hoàn thiện chức năng nâng cao, Deploy, viết báo cáo/chuẩn bị thuyết trình
