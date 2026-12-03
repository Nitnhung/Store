# TÀI LIỆU TOÀN BỘ LOGIC CODE BACKEND (STORE BACKEND)
> **Dự án:** Hệ Thống Thương Mại Điện Tử Thời Trang Nam STORE  
> **Chủ cửa hàng:** Thắng  
> **Hotline hỗ trợ:** 0123456789  
> **Email liên hệ:** thang@gmail.com  
> **Công nghệ nền tảng:** Node.js, Express.js 5, PostgreSQL, JWT, Bcrypt, Multer, pg (Connection Pool)

---

## MỤC LỤC TỔNG QUAN

1. [Kiến Trúc Tổng Thể & Luồng Xử Lý (Architecture & Request Lifecycle)](#1-kiến-trúc-tổng-thể--luồng-xử-lý)
2. [Cấu Hình & Khởi Động Server (`index.js`)](#2-cấu-hình--khởi-động-server-indexjs)
3. [Cơ Sở Dữ Liệu PostgreSQL, Schema DDL & Seed Data (`src/db.js`)](#3-cơ-sở-dữ-liệu-postgresql-schema-ddl--seed-data-srcdbjs)
4. [Middleware Xác Thực JWT & Phân Quyền RBAC (`src/middleware/auth.js`)](#4-middleware-xác-thực-jwt--phân-quyền-rbac-srcmiddlewareauthjs)
5. [Logic Xác Thực & Quản Lý Phiên (`src/routes/auth.js`)](#5-logic-xác-thực--quản-lý-phiên-srcroutesauthjs)
6. [Logic Danh Mục Sản Phẩm (`src/routes/categories.js`)](#6-logic-danh-mục-sản-phẩm-srcroutescategoriesjs)
7. [Logic Quản Lý & Lọc Sản Phẩm Thời Trang (`src/routes/products.js`)](#7-logic-quản-lý--lọc-sản-phẩm-thời-trang-srcroutesproductsjs)
8. [Logic Đặt Hàng & Giao Dịch ACID Transaction (`src/routes/orders.js`)](#8-logic-đặt-hàng--giao-dịch-acid-transaction-srcroutesordersjs)
9. [Cơ Chế Bảo Mật & Phòng Chống Lỗ Hổng Web](#9-cơ-chế-bảo-mật--phòng-chống-lỗ-hổng-web)
10. [Hướng Dẫn Kết Nối & Kiểm Tra Bằng DBeaver](#10-hướng-dẫn-kết-nối--kiểm-tra-bằng-dbeaver)
11. [Hướng Dẫn Cài Đặt & Chạy Project](#11-hướng-dẫn-cài-đặt--chạy-project)

---

## 1. KIẾN TRÚC TỔNG THỂ & LUỒNG XỬ LÝ

### 1.1. Mô hình Phân Tầng (Layered Architecture)
Backend của hệ thống STORE được thiết kế theo mô hình kiến trúc phân tầng chuẩn mực trong phát triển phần mềm hiện đại:
- **Tầng Entry Point (`index.js`)**: Điểm tập trung cấu hình, nạp middleware toàn cục, gắn các nhánh định tuyến (routes) và khởi chạy server HTTP.
- **Tầng Định Tuyến & Điều Khiển (Routing & Controller Layer trong `src/routes/`)**: Tiếp nhận yêu cầu HTTP từ client, kiểm tra tính hợp lệ của tham số, điều phối nghiệp vụ và trả về dữ liệu định dạng chuẩn JSON kèm HTTP status code.
- **Tầng Middleware (`src/middleware/`)**: Thực thi các tác vụ kiểm tra trung gian như giải mã JSON Web Token, kiểm tra quyền Admin trước khi yêu cầu đi sâu vào hệ thống.
- **Tầng Dữ Liệu (`src/db.js`)**: Quản lý hồ kết nối (Connection Pool), thực thi các câu lệnh truy vấn SQL tham số hóa an toàn và điều phối các giao dịch cơ sở dữ liệu (Database Transactions).

```
[ Client: Trình duyệt / Frontend React ]
                  │
                  ▼ (HTTP Request: JSON / FormData / Bearer Token)
┌─────────────────────────────────────────────────────────────┐
│                      Express Application                    │
│  1. CORS Middleware (Cho phép http://localhost:5173)        │
│  2. express.json() & express.urlencoded()                   │
│  3. express.static('/uploads')                              │
└──────────────────────────────┬──────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
   [ Tuyến Công Khai ]                   [ Tuyến Được Bảo Vệ ]
(GET /api/products, /categories)           (Đặt hàng, Lịch sử, Admin)
            │                                     │
            │                                     ▼
            │                        ┌────────────────────────┐
            │                        │ Middleware authenticate│
            │                        └────────────┬───────────┘
            │                                     │
            │                         (Nếu là tác vụ Admin)
            │                                     ▼
            │                        ┌────────────────────────┐
            │                        │ Middleware requireAdmin│
            │                        └────────────┬───────────┘
            │                                     │
            ▼                                     ▼
┌─────────────────────────────────────────────────────────────┐
│                        Route Handlers                       │
│    (products.js, auth.js, categories.js, orders.js)         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Database Layer (src/db.js - pg.Pool)            │
│  - Parameterized Queries ($1, $2...)                        │
│  - ACID Transactions (BEGIN -> FOR UPDATE -> COMMIT)        │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
                    [ PostgreSQL Database ]
   (users, categories, products, orders, order_items)
```

### 1.2. Vòng đời của một HTTP Request (Request Lifecycle)
1. **Tiếp nhận Request**: Client gửi request kèm Method (GET/POST/PUT/DELETE), Headers (Content-Type, Authorization), Query Parameters hoặc Body Payload.
2. **Xử lý sơ bộ qua Middleware toàn cục**:
   - `cors`: Kiểm tra xem request có đến từ nguồn gốc được phép (`http://localhost:5173`) hay không.
   - `express.json()`: Nếu request có body dạng JSON, middleware này sẽ parse chuỗi text thành đối tượng JavaScript gán vào `req.body`.
3. **Phân phối Route (Routing)**: Request được so khớp theo tiền tố URL (ví dụ: `/api/orders`) và chuyển đến router tương ứng.
4. **Kiểm tra quyền hạn qua Middleware bảo vệ**:
   - Nếu route yêu cầu đăng nhập: chạy qua hàm `authenticate`. Token được giải mã, lấy ra thông tin user gắn vào `req.user`. Nếu token sai hoặc hết hạn -> Dừng ngay lập tức, trả về lỗi 401.
   - Nếu route yêu cầu quyền quản trị: chạy tiếp qua `requireAdmin`. Kiểm tra `req.user.role === 'admin'`. Nếu không phải -> Dừng ngay, trả về lỗi 403.
5. **Thực thi nghiệp vụ & Truy vấn CSDL**: Router Handler thực hiện kiểm tra dữ liệu đầu vào, gọi hàm truy vấn CSDL qua `db.query()` hoặc mở Transaction qua `db.getClient()`.
6. **Định dạng & Phản hồi (Response)**: Chuyển đổi dữ liệu sang JSON (ép kiểu số thực, định dạng ngày tháng) và trả về Client kèm mã HTTP thích hợp (200 OK, 201 Created, 400 Bad Request, 404 Not Found...).
7. **Bắt lỗi toàn cục (Global Error Handling)**: Nếu trong quá trình thực thi có bất kỳ ngoại lệ nào phát sinh, hàm `next(err)` sẽ kích hoạt middleware xử lý lỗi cuối cùng trong `index.js`, trả về mã 500 an toàn, ngăn chặn việc server bị crash.

---

## 2. CẤU HÌNH & KHỞI ĐỘNG SERVER (`index.js`)

Tập tin `index.js` là điểm xuất phát (Entry Point) của toàn bộ hệ thống Backend. Mỗi dòng lệnh đều phục vụ một chức năng cụ thể:

### Chi tiết logic mã nguồn:
1. **Nạp biến môi trường (`dotenv.config()`)**:
   - Quét tập tin `.env` ở thư mục gốc của Backend.
   - Đưa các biến cấu hình nhạy cảm (`PORT`, `DATABASE_URL`, `JWT_SECRET`, `PGHOST`...) vào `process.env`.
   - Giúp mã nguồn tách biệt hoàn toàn với thông tin cấu hình bí mật.

2. **Cấu hình CORS (`cors({...})`)**:
   ```javascript
   app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
   ```
   - Trình duyệt web có cơ chế bảo vệ **Same-Origin Policy** chặn các request từ domain/port khác. Vì Frontend Vite chạy ở cổng `5173` và Backend chạy ở cổng `5000`, nếu không cấu hình CORS thì trình duyệt sẽ chặn đứng toàn bộ các cuộc gọi API.
   - `credentials: true` cho phép gửi kèm cookie hoặc header ủy quyền.

3. **Phân tích Body Request**:
   - `express.json()`: Đọc payload dạng JSON từ các form hiện đại (React Axios).
   - `express.urlencoded({ extended: true })`: Đọc dữ liệu form mã hóa URL truyền thống.

4. **Phục vụ Static File (`express.static`)**:
   ```javascript
   app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
   ```
   - Ánh xạ đường dẫn URL `/uploads/...` tới thư mục vật lý `BE/uploads/`. Khi người dùng hoặc quản trị viên tải ảnh sản phẩm lên, ảnh được lưu tại thư mục này và có thể truy cập công khai qua đường dẫn URL tĩnh.

5. **Đăng ký các Router module hóa**:
   - `app.use('/api/auth', require('./src/routes/auth'))`: Nhóm xác thực tài khoản.
   - `app.use('/api/products', require('./src/routes/products'))`: Nhóm sản phẩm.
   - `app.use('/api/categories', require('./src/routes/categories'))`: Nhóm danh mục.
   - `app.use('/api/orders', require('./src/routes/orders'))`: Nhóm đơn hàng.

6. **Endpoint Kiểm tra Sức Khỏe (`GET /api/health`)**:
   - Trả về `{ status: 'ok', store: 'STORE Fashion API', time: ... }` để công cụ giám sát hoặc lập trình viên kiểm tra nhanh server còn sống không.

7. **Middleware Bắt Lỗi Tập Trung Toàn Cục**:
   ```javascript
   app.use((err, req, res, next) => {
     console.error('❌ Lỗi hệ thống Backend:', err);
     res.status(500).json({ message: err.message || 'Lỗi xử lý nội bộ tại máy chủ STORE' });
   });
   ```
   - Nhận diện bởi 4 tham số `(err, req, res, next)`. Bất kỳ lỗi runtime nào chưa được bắt ở tầng trên đều sẽ hội tụ về đây, ghi log ra màn hình console và phản hồi JSON rõ ràng cho client thay vì làm sập tiến trình Node.js.

---

## 3. CƠ SỞ DỮ LIỆU POSTGRESQL, SCHEMA DDL & SEED DATA (`src/db.js`)

Tập tin `src/db.js` chịu trách nhiệm kết nối đến hệ quản trị cơ sở dữ liệu quan hệ PostgreSQL và tự động khởi tạo dữ liệu mẫu khi hệ thống khởi động.

### 3.1. Cơ chế Quản lý Kết nối: Connection Pool (`pg.Pool`)
Thay vì mỗi request từ client phải tạo mới 1 kết nối TCP đến PostgreSQL (tốn từ 50-100ms và tiêu hao RAM máy chủ DB), hệ thống sử dụng **Connection Pool**:
- Pool duy trì sẵn một số lượng kết nối nhất định (tối đa `max: 20` kết nối).
- Khi có request cần truy vấn: Client mượn một kết nối có sẵn từ Pool, thực thi truy vấn trong vài mili-giây, sau đó hoàn trả kết nối về lại Pool.
- Cơ chế `idleTimeoutMillis: 30000` sẽ tự động đóng các kết nối không dùng đến sau 30 giây để giải phóng tài nguyên.
- Cấu hình thông minh: Nếu có biến `DATABASE_URL` thì ưu tiên dùng chuỗi URL (tiện ích cho cloud); nếu không thì dùng các biến riêng lẻ `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` (khớp với công cụ DBeaver).

### 3.2. Cấu Trúc Bảng DDL (Data Definition Language)
Hệ thống thiết lập 5 bảng có quan hệ chặt chẽ:
1. **`users` (Người dùng)**:
   - `id`: Khóa chính (SERIAL tự tăng).
   - `name`: Tên hiển thị người dùng (VARCHAR 255).
   - `email`: Email đăng nhập (VARCHAR 255, UNIQUE - không được trùng lặp).
   - `password`: Mật khẩu đã băm một chiều qua Bcrypt (VARCHAR 255).
   - `role`: Vai trò ('customer' cho khách hàng, 'admin' cho quản trị viên).
   - `created_at`: Thời điểm tạo tài khoản (mặc định lấy giờ hệ thống).

2. **`categories` (Danh mục thời trang)**:
   - `id`: Khóa chính (SERIAL tự tăng).
   - `name`: Tên danh mục (VARCHAR 255, UNIQUE - ví dụ: 'Quần Jeans', 'Áo Thun & Polo'...).

3. **`products` (Sản phẩm thời trang STORE)**:
   - `id`: Khóa chính (SERIAL tự tăng).
   - `name`: Tên sản phẩm.
   - `description`: Mô tả chi tiết chất liệu, form dáng, tính năng.
   - `price`: Giá bán niêm yết (NUMERIC(12, 2) đảm bảo độ chính xác tuyệt đối về tiền tệ).
   - `stock`: Số lượng sản phẩm còn trong kho (INTEGER, mặc định 0).
   - `image`: Đường dẫn hình ảnh đại diện (TEXT).
   - `category_id`: Khóa ngoại tham chiếu `categories(id)`. Ràng buộc `ON DELETE SET NULL`: Khi danh mục bị xóa thì trường này tự động chuyển về NULL, không làm mất sản phẩm.

4. **`orders` (Đơn hàng)**:
   - `id`: Khóa chính (SERIAL tự tăng).
   - `user_id`: Khóa ngoại tham chiếu `users(id)`. Ràng buộc `ON DELETE CASCADE`.
   - `total`: Tổng tiền đơn hàng sau khi tính toán (NUMERIC(12, 2)).
   - `status`: Trạng thái xử lý ('Đang xử lý', 'Đang giao hàng', 'Đã giao', 'Đã hủy').
   - `address`, `phone`, `note`: Thông tin giao nhận của khách hàng.
   - `created_at`: Thời gian đặt hàng.

5. **`order_items` (Chi tiết từng món trong đơn hàng)**:
   - `id`: Khóa chính (SERIAL tự tăng).
   - `order_id`: Khóa ngoại tham chiếu `orders(id)` (`ON DELETE CASCADE`).
   - `product_id`: Khóa ngoại tham chiếu `products(id)`.
   - `quantity`: Số lượng mua của mặt hàng đó.
   - `price`: Giá bán tại thời điểm đặt hàng (lưu cố định để đảm bảo lịch sử giá không đổi kể cả khi sau này sản phẩm tăng giá).

### 3.3. Quy trình Tự Động Seed Dữ Liệu Ban Đầu (`initDB()`)
Khi server khởi động lần đầu, hàm `initDB()` tự động chạy:
1. Thực thi script DDL tạo 5 bảng nêu trên (`CREATE TABLE IF NOT EXISTS`).
2. Kiểm tra tài khoản Admin: Nếu email `admin@store.com` chưa có, tự động tạo tài khoản Admin mặc định với mật khẩu `admin123` đã băm qua Bcrypt.
3. Kiểm tra và chèn 4 danh mục chuẩn của STORE (`ON CONFLICT (name) DO NOTHING`).
4. Kiểm tra số lượng sản phẩm trong bảng `products`: Nếu bảng đang rỗng (`count === 0`), hệ thống sẽ đọc file `products_seed.json` và chèn tự động 30 sản phẩm thời trang cao cấp của STORE vào CSDL.

---

## 4. MIDDLEWARE XÁC THỰC JWT & PHÂN QUYỀN RBAC (`src/middleware/auth.js`)

Bảo mật là yếu tố sống còn của một hệ thống thương mại điện tử. File `src/middleware/auth.js` cung cấp hai cơ chế bảo vệ trung gian:

### 4.1. Middleware `authenticate`: Xác Thực Phiên Đăng Nhập
- **Nguyên lý hoạt động**:
  1. Khi người dùng thực hiện một yêu cầu cần định danh (như đặt hàng hoặc xem lịch sử), Frontend sẽ đính kèm token trong Header:  
     `Authorization: Bearer <token_jwt_chuoi_dai>`
  2. Middleware trích xuất chuỗi token bằng cách tách chuỗi `authHeader.split(' ')[1]`.
  3. Gọi hàm `jwt.verify(token, process.env.JWT_SECRET)`:
     - Kiểm tra chữ ký mật mã (Cryptographic Signature) để đảm bảo token không bị kẻ xấu can thiệp sửa đổi dữ liệu bên trong.
     - Kiểm tra thời hạn hiệu lực (token sống 7 ngày).
  4. Nếu hợp lệ: Dữ liệu payload được giải mã và gắn thẳng vào `req.user` (`{ id, email, name, role }`). Sau đó hàm `next()` được gọi để chuyển quyền điều khiển cho controller tiếp theo.
  5. Nếu token sai, bị sửa đổi hoặc hết hạn: Lập tức trả về mã `401 Unauthorized` kèm thông báo tiếng Việt rõ ràng.

### 4.2. Middleware `requireAdmin`: Kiểm Soát Quyền Truy Cập (RBAC)
- **Nguyên lý hoạt động**:
  - Đặt sau `authenticate` trong chuỗi middleware.
  - Đọc thuộc tính `req.user.role`.
  - Nếu `req.user.role !== 'admin'`, lập tức ngắt chuỗi và phản hồi mã `403 Forbidden` ("Chỉ Quản trị viên mới có quyền thực hiện").
  - Chỉ khi role là `'admin'`, hàm `next()` mới được kích hoạt để cho phép thực hiện các thao tác quản trị như Thêm/Sửa/Xóa sản phẩm, Đổi trạng thái đơn hàng.

---

## 5. LOGIC XÁC THỰC & QUẢN LÝ PHIÊN (`src/routes/auth.js`)

Quản lý toàn bộ quy trình vòng đời tài khoản của người dùng:

### 5.1. Đăng ký tài khoản (`POST /api/auth/register`)
- **Đầu vào**: `name`, `email`, `password`.
- **Kiểm tra dữ liệu**:
  1. Kiểm tra các trường có bị rỗng hay không.
  2. Kiểm tra email đã tồn tại trong CSDL chưa bằng câu lệnh:  
     `SELECT id FROM users WHERE email = $1`  
     Nếu đã có -> Trả về mã lỗi `409 Conflict`.
- **Băm mật khẩu an toàn**:
  - Không bao giờ lưu mật khẩu dạng văn bản thô (Plaintext).
  - Sử dụng `bcrypt.hashSync(password, 10)` để băm mật khẩu kèm Salt 10 vòng lặp.
- **Lưu trữ CSDL**:
  - Thêm tài khoản mới vào bảng `users` với vai trò mặc định là `'customer'`.
  - Sử dụng mệnh đề `RETURNING id, name, email, role` để lấy ra dữ liệu vừa chèn mà không cần thực hiện thêm một câu SELECT phụ.
- **Phát hành Token**:
  - Tạo mã JWT chứa thông tin tài khoản với thời hạn 7 ngày (`expiresIn: '7d'`).
  - Trả về mã HTTP `201 Created` kèm token và thông tin người dùng.

### 5.2. Đăng nhập hệ thống (`POST /api/auth/login`)
- **Đầu vào**: `email`, `password`.
- **Logic xác thực**:
  1. Tìm bản ghi người dùng theo email: `SELECT * FROM users WHERE email = $1`. Nếu không thấy -> Trả về mã `401 Unauthorized`.
  2. So sánh mật khẩu bằng thuật toán:  
     `bcrypt.compareSync(password, user.password)`.  
     Nếu không khớp -> Trả về mã `401 Unauthorized`.
  3. Cấp mã JWT có payload: `{ id: user.id, email: user.email, name: user.name, role: user.role }`.
  4. Trả về token và object user (đã lược bỏ trường mật khẩu).

### 5.3. Xác minh phiên làm việc (`GET /api/auth/me`)
- Dùng khi người dùng tải lại trang (F5) hoặc mở lại trình duyệt.
- Frontend gửi token lưu trong `localStorage` lên endpoint này.
- Backend xác thực token và truy vấn thông tin mới nhất của người dùng từ CSDL để cập nhật lại trạng thái hiển thị trên giao diện.

---

## 6. LOGIC DANH MỤC SẢN PHẨM (`src/routes/categories.js`)

- **API Endpoint**: `GET /api/categories`
- **Mục đích**:
  - Cung cấp danh sách các danh mục sản phẩm thời trang (Quần Jeans, Áo Thun & Polo, Áo Khoác & Sơ Mi, Phụ Kiện & Khác).
  - Phục vụ render động thanh menu danh mục trên Navbar, thanh filter chip trên trang sản phẩm và dropdown chọn danh mục khi Admin tạo mới sản phẩm.
- **Logic thực thi**:
  - `SELECT * FROM categories ORDER BY id ASC`.
  - Trả về mảng JSON danh mục.

---

## 7. LOGIC QUẢN LÝ & LỌC SẢN PHẨM THỜI TRANG (`src/routes/products.js`)

Tập tin này xử lý toàn bộ các tính năng hiển thị sản phẩm cho khách hàng cũng như các thao tác nghiệp vụ nâng cao của Quản trị viên:

### 7.1. Cấu hình Upload File Ảnh với Multer
- Lưu trữ trên đĩa cứng máy chủ (`multer.diskStorage`) tại thư mục `BE/uploads/`.
- Quy tắc sinh tên file tự động:  
  `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`  
  -> Đảm bảo không bao giờ xảy ra hiện tượng ghi đè ảnh trùng tên khi nhiều người cùng tải ảnh lên một lúc.
- Giới hạn kích thước file tải lên tối đa 5MB và bộ lọc kiểm tra MIME type bắt đầu bằng `image/`.

### 7.2. Lọc Đa Tiêu Chí & Phân Trang (`GET /api/products`)
Đây là một trong những API phức tạp và tối ưu nhất của hệ thống:
- **Kỹ thuật Dynamic SQL với mệnh đề an toàn `WHERE 1=1`**:
  - Ban đầu thiết lập câu truy vấn cơ sở:
    ```sql
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
    ```
  - Nếu có tham số tìm kiếm `q`: Thêm điều kiện `AND p.name ILIKE $x` (tìm kiếm gần đúng, không phân biệt hoa thường).
  - Nếu có tham số `category`: Thêm điều kiện `AND c.name = $x`.
  - Nếu có khoảng giá `minPrice`: Thêm điều kiện `AND p.price >= $x`.
  - Nếu có khoảng giá `maxPrice`: Thêm điều kiện `AND p.price <= $x`.
- **Chống SQL Injection**: Mọi giá trị tham số đều được truyền qua mảng `params` và gắn vị trí `$1, $2, $3...`. Tuyệt đối không cộng chuỗi trực tiếp.
- **Tính tổng số bản ghi (Count Query)**:
  - Sử dụng subquery: `SELECT COUNT(*) as c FROM (...) as sub`.
  - Trả về giá trị `total` để Frontend tính toán tổng số trang và hiển thị số đếm sản phẩm.
- **Sắp xếp linh hoạt qua Whitelist**:
  - Hỗ trợ các kiểu sắp xếp: Mới nhất (`created_at DESC`), Giá thấp đến cao (`price ASC`), Giá cao đến thấp (`price DESC`), Tên A-Z (`name ASC`).
- **Phân trang bằng LIMIT & OFFSET**:
  - `LIMIT = limit` (số lượng sản phẩm mỗi trang, mặc định 12).
  - `OFFSET = (page - 1) * limit` (số lượng bản ghi cần bỏ qua).
  - Trả về cấu trúc: `{ products, total, page, limit }`.

### 7.3. Chi tiết Sản phẩm (`GET /api/products/:id`)
- Thực hiện `LEFT JOIN` với bảng `categories` để lấy kèm `category_name`.
- Nếu không tìm thấy sản phẩm theo ID -> Trả về mã lỗi 404 Not Found.

### 7.4. Thao tác CRUD của Quản trị viên (Admin)
- **Thêm sản phẩm (`POST /api/products`)**:
  - Middleware: `authenticate`, `requireAdmin`, `upload.single('image')`.
  - Tiếp nhận tên, mô tả, giá bán, số lượng tồn kho, danh mục và file ảnh.
  - Lưu vào CSDL và trả về mã HTTP 201 Created.
- **Cập nhật sản phẩm (`PUT /api/products/:id`)**:
  - Tìm sản phẩm cũ. Nếu có file ảnh mới được upload lên, hệ thống sẽ tự động dùng hàm `fs.unlinkSync()` để **xóa file ảnh cũ trên ổ cứng máy chủ**, giúp tiết kiệm tối đa dung lượng lưu trữ.
  - Cập nhật các trường thông tin trong CSDL.
- **Xóa sản phẩm (`DELETE /api/products/:id`)**:
  - Tự động xóa file ảnh liên kết trên đĩa máy chủ.
  - Thực thi lệnh `DELETE FROM products WHERE id = $1`.

---

## 8. LOGIC ĐẶT HÀNG & GIAO DỊCH ACID TRANSACTION (`src/routes/orders.js`)

Quy trình đặt hàng là phần nhạy cảm và quan trọng nhất đối với một hệ thống E-commerce, liên quan trực tiếp đến tiền tệ và số lượng hàng tồn kho.

### 8.1. Đặt Hàng An Toàn với PostgreSQL Transaction (`POST /api/orders`)
Nếu xử lý đặt hàng theo cách thông thường (từng câu lệnh UPDATE riêng lẻ), hệ thống sẽ gặp các thảm họa:
- **Race Condition (Bán âm kho - Overselling)**: Khi một chiếc quần jeans chỉ còn 1 cái trong kho, nếu 2 khách hàng cùng bấm "Đặt hàng" vào cùng một mili-giây, cả hai đều đọc được stock = 1 và đặt thành công, dẫn đến kho bị âm.
- **Lỗi mạng nửa chừng (Inconsistency)**: Tạo được đơn hàng nhưng lúc trừ kho bị mất điện/lỗi mạng, dẫn đến dữ liệu không khớp.

**Giải pháp toàn diện của STORE Backend:**
1. **Mở Transaction chuyên biệt**:
   ```javascript
   const client = await db.getClient();
   await client.query('BEGIN');
   ```
2. **Khóa dòng dữ liệu (Row-Level Locking với `FOR UPDATE`)**:
   ```sql
   SELECT * FROM products WHERE id = $1 FOR UPDATE
   ```
   - Câu lệnh này khóa chặt bản ghi sản phẩm trong PostgreSQL. Bất kỳ tiến trình nào khác muốn đọc/ghi sản phẩm này đều phải xếp hàng chờ cho đến khi Transaction hiện tại hoàn tất.
3. **Kiểm tra tồn kho & Lấy giá chuẩn**:
   - So sánh tồn kho thực tế `product.stock` với số lượng khách mua `requestedQty`.
   - Nếu không đủ hàng: Gọi ngay `await client.query('ROLLBACK')` để hoàn tác mọi thay đổi và trả về lỗi 400.
   - Luôn sử dụng giá `product.price` lưu trong CSDL để tính tổng tiền, tuyệt đối không tin tưởng giá từ Frontend gửi lên để tránh kẻ gian sửa giá trên trình duyệt.
4. **Tạo bản ghi Đơn hàng (`orders`)**:
   - Chèn đơn hàng mới kèm `user_id`, `total`, `address`, `phone`, `note`. Lấy ra `orderId`.
5. **Tạo chi tiết đơn hàng (`order_items`) & Trừ tồn kho**:
   - Chèn từng mặt hàng vào bảng `order_items`.
   - Thực thi trừ tồn kho tương ứng:  
     `UPDATE products SET stock = stock - $1 WHERE id = $2`.
6. **Xác nhận giao dịch (`COMMIT`)**:
   - Gọi `await client.query('COMMIT')`: Toàn bộ các thao tác trên được ghi nhận vĩnh viễn vào CSDL một cách đồng thời (Atomicity).
7. **Giải phóng kết nối (`client.release()`)**:
   - Đặt trong khối `finally` để đảm bảo dù đơn hàng thành công hay thất bại thì kết nối vẫn được trả về cho Pool, không gây rò rỉ tài nguyên (Connection Leak).

### 8.2. Kỹ thuật JSON Aggregation Xem Lịch Sử Đơn (`GET /api/orders/my`)
Để lấy danh sách các đơn hàng kèm theo mảng các sản phẩm bên trong mỗi đơn, cách làm thông thường là truy vấn bảng `orders`, sau đó duyệt qua từng đơn để chạy thêm câu lệnh truy vấn `order_items` (gây ra vấn đề kinh điển **N+1 Query Problem**, làm chậm hệ thống khi có nhiều đơn).

Backend STORE sử dụng kỹ thuật gộp JSON trực tiếp trong PostgreSQL:
```sql
SELECT
  o.*,
  COALESCE(
    json_agg(
      json_build_object(
        'id',           oi.id,
        'product_id',   oi.product_id,
        'product_name', p.name,
        'quantity',     oi.quantity,
        'price',        oi.price,
        'image',        p.image
      )
    ) FILTER (WHERE oi.id IS NOT NULL),
    '[]'::json
  ) AS items
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
LEFT JOIN products p     ON p.id = oi.product_id
WHERE o.user_id = $1
GROUP BY o.id
ORDER BY o.created_at DESC;
```
- **Ưu điểm vượt trội**: Chỉ tốn **1 câu truy vấn SQL duy nhất**, cơ sở dữ liệu tự động đóng gói chi tiết món hàng thành một mảng JSON `items` lồng bên trong từng đơn hàng, tốc độ xử lý nhanh gấp hàng chục lần so với cách duyệt vòng lặp.

### 8.3. Quản lý Đơn Hàng cho Quản Trị Viên (`GET /api/orders` & `PATCH /api/orders/:id/status`)
- Admin có thể xem toàn bộ đơn hàng của tất cả khách hàng, kèm theo tên và email người mua.
- Hỗ trợ lọc theo trạng thái đơn hàng (`Đang xử lý`, `Đang giao hàng`, `Đã giao`, `Đã hủy`).
- Cập nhật trạng thái đơn hàng theo thời gian thực để thông báo cho khách hàng biết tiến độ vận chuyển.

---

## 9. CƠ CHẾ BẢO MẬT & PHÒNG CHỐNG LỖ HỔNG WEB

| Nguy cơ bảo mật | Biện pháp kỹ thuật áp dụng trong Backend STORE | Vị trí cài đặt |
| :--- | :--- | :--- |
| **SQL Injection** | Tuyệt đối không ghép chuỗi SQL; 100% sử dụng Parameterized Queries (`$1, $2...`) của thư viện `pg`. | `src/db.js`, toàn bộ `src/routes/` |
| **Lộ mật khẩu người dùng** | Sử dụng thuật toán băm một chiều Bcrypt với Salt 10 vòng; mật khẩu thô không bao giờ được lưu trữ. | `src/routes/auth.js`, `src/db.js` |
| **Giả mạo danh tính (Impersonation)** | Cấp Token JWT ký bằng chuỗi bí mật `JWT_SECRET`; kiểm tra chữ ký và hạn dùng ở mỗi request. | `src/middleware/auth.js` |
| **Leo thang đặc quyền (Privilege Escalation)** | Phân quyền nghiêm ngặt RBAC; kiểm tra `role === 'admin'` cho mọi tác vụ can thiệp dữ liệu. | `src/middleware/auth.js` |
| **Upload file độc hại (Malicious Uploads)** | Kiểm tra MIME type, đuôi mở rộng, giới hạn kích thước 5MB và đổi tên file ngẫu nhiên tránh ghi đè. | `src/routes/products.js` (Multer) |
| **Xung đột kho hàng (Race Condition)** | Khóa dòng cấp độ CSDL với `SELECT ... FOR UPDATE` trong Transaction `BEGIN/COMMIT/ROLLBACK`. | `src/routes/orders.js` |
| **Tấn công Cross-Origin (CORS)** | Cấu hình giới hạn chỉ cho phép đúng Origin của Frontend (`http://localhost:5173`). | `BE/index.js` |

---

## 10. HƯỚNG DẪN KẾT NỐI & KIỂM TRA BẰNG DBEAVER

Để trực tiếp quan sát cơ sở dữ liệu PostgreSQL hoạt động phía sau hệ thống STORE:

### 10.1. Thông số kết nối trên DBeaver
1. Mở phần mềm **DBeaver** -> Nhấp vào biểu tượng **New Database Connection** (phím tắt `Ctrl + Shift + N`).
2. Chọn loại CSDL: **PostgreSQL** -> Bấm **Next**.
3. Điền các thông số kết nối:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `icondenim_store`
   - **Username:** `postgres`
   - **Password:** `postgres` (hoặc mật khẩu postgres máy tính của bạn đã cấu hình trong `BE/.env`).
4. Bấm **Test Connection**: Nếu hiện thông báo *"Connected - Success"* tức là kết nối thành công -> Bấm **Finish**.

### 10.2. Các bảng cần kiểm tra trong DBeaver
Mở rộng nhánh: `Databases` -> `icondenim_store` -> `Schemas` -> `public` -> `Tables`:
- **`users`**: Nhấp đúp chuột vào bảng, chọn tab **Data** để xem tài khoản Admin (`admin@store.com`) và các khách hàng đã đăng ký.
- **`categories`**: Xem 4 danh mục chuẩn của STORE.
- **`products`**: Xem toàn bộ 30 sản phẩm thời trang cao cấp kèm giá bán, số lượng tồn kho và đường dẫn ảnh.
- **`orders`**: Xem các đơn hàng phát sinh khi người dùng tiến hành thanh toán trên web.
- **`order_items`**: Xem chi tiết các sản phẩm trong từng đơn hàng.

### 10.3. Các câu lệnh SQL mẫu hữu ích kiểm tra nhanh trên DBeaver
Mở một trình soạn thảo SQL mới (phím tắt `F3` hoặc `Ctrl + ]`) trên DBeaver và chạy các lệnh sau:

```sql
-- 1. Xem danh sách toàn bộ sản phẩm và danh mục tương ứng
SELECT p.id, p.name, p.price, p.stock, c.name AS category_name
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
ORDER BY p.id ASC;

-- 2. Kiểm tra tồn kho của sản phẩm có ID = 1
SELECT id, name, price, stock FROM products WHERE id = 1;

-- 3. Xem danh sách các đơn hàng mới nhất và tổng tiền
SELECT id, user_id, total, status, address, phone, created_at
FROM orders
ORDER BY created_at DESC;

-- 4. Xem chi tiết các món hàng thuộc đơn hàng vừa đặt (ví dụ đơn #1)
SELECT oi.id, oi.order_id, p.name AS product_name, oi.quantity, oi.price, (oi.quantity * oi.price) AS line_total
FROM order_items oi
JOIN products p ON p.id = oi.product_id
WHERE oi.order_id = 1;
```

---

## 11. HƯỚNG DẪN CÀI ĐẶT & CHẠY PROJECT

### 11.1. Yêu cầu môi trường
- **Node.js** (khuyến nghị bản v18 trở lên) và **npm**.
- **PostgreSQL** đang hoạt động ở cổng `5432` và đã tạo sẵn cơ sở dữ liệu `icondenim_store` (khớp với thông tin trong file `BE/.env`).

### 11.2. Khởi động PostgreSQL & Cài đặt thư viện (Lần đầu chạy)
Bật dịch vụ PostgreSQL trên Linux:
```bash
sudo systemctl start postgresql
```
*(Trên Windows: mở Services → đảm bảo dịch vụ `postgresql-x64-...` đang ở trạng thái Running).*

Nếu chạy lần đầu trên máy mới, cài đặt các gói thư viện cho cả Backend và Frontend:
```bash
# Cài thư viện Backend
cd BE && npm install

# Cài thư viện Frontend
cd ../FE && npm install
```

### 11.3. Chạy Project (Mở 2 cửa sổ Terminal tại thư mục gốc)

**Terminal 1 — Chạy Backend (Node.js + Express):**
```bash
cd BE
npm run dev
```
> *Ghi chú:* Dùng `npm run dev` để server tự động khởi động lại khi sửa code, hoặc dùng `npm start` để chạy bình thường. Khi khởi chạy thành công, Backend sẽ tự động tạo 5 bảng CSDL, tài khoản Admin và nạp 30 sản phẩm mẫu vào PostgreSQL.

**Terminal 2 — Chạy Frontend (React + Vite):**
```bash
cd FE
npm run dev
```

**Hoặc chạy nhanh cả Backend và Frontend trong 1 lệnh duy nhất (Linux/macOS):**
```bash
(cd BE && npm run dev) & (cd FE && npm run dev)
```

### 11.4. Thông tin truy cập sau khi chạy
- **Giao diện Website (Frontend):** `http://localhost:5173`
- **API Server (Backend):** `http://localhost:5000`
- **Kiểm tra trạng thái Server (Health Check):** `http://localhost:5000/api/health`
- **Tài khoản Quản trị viên (Admin) mặc định:**
  - **Email:** `admin@store.com`
  - **Mật khẩu:** `admin123`

### 11.5. Kiểm tra lỗi & Build bản Production (Tùy chọn)
```bash
# Kiểm tra cú pháp các file Backend
cd BE && node --check index.js && node --check src/db.js

# Build bản hoàn chỉnh cho Frontend (xuất ra thư mục FE/dist)
cd FE && npm run build
```

---
*Tài liệu được biên soạn chi tiết và chuẩn hóa theo toàn bộ mã nguồn của hệ thống STORE để phục vụ học tập, báo cáo và bảo vệ đồ án.*
