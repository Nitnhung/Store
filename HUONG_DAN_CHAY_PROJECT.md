# HƯỚNG DẪN CÀI ĐẶT & CHẠY PROJECT — STORE E-COMMERCE

> **Hệ thống:** Website Thương Mại Điện Tử Thời Trang Nam **STORE**  
> **Chủ cửa hàng:** Thắng | **Hotline:** `0123456789` | **Email:** `thang@gmail.com`  
> **Công nghệ:** React 18 + Vite (Frontend) | Node.js + Express 5 (Backend) | PostgreSQL + DBeaver (Database)

---

## 1. Yêu cầu môi trường

Trước khi chạy dự án, máy tính cần cài đặt sẵn:
- **Node.js** (phiên bản 18 trở lên) và **npm**
- **PostgreSQL** (mặc định chạy ở cổng `5432`)
- **DBeaver** *(tùy chọn, dùng để xem và quản lý trực quan các bảng dữ liệu)*

Kiểm tra nhanh Node.js đã cài chưa:
```bash
node -v
npm -v
```

---

## 2. Cấu trúc thư mục dự án

```text
ASM/
├── BE/                        # Mã nguồn Backend (Node.js + Express + PostgreSQL)
│   ├── .env                   # File cấu hình PORT, JWT_SECRET và kết nối PostgreSQL
│   ├── index.js               # Điểm khởi chạy server Backend (cổng 5000)
│   └── src/                   # Database (db.js), middleware, routes, dữ liệu mẫu
├── FE/                        # Mã nguồn Frontend (React + Vite)
│   ├── index.html             # Trang HTML gốc
│   └── src/                   # Components, Pages, Context, Axios API (cổng 5173)
├── LOGIC_CODE_BE.md           # Tài liệu giải thích chi tiết toàn bộ logic Backend
└── HUONG_DAN_CHAY_PROJECT.md  # File hướng dẫn chạy project (file này)
```

---

## 3. Bước 1: Cài đặt PostgreSQL & Tạo Database `icondenim_store`

### Trên Ubuntu / Linux
1. Cài đặt và bật dịch vụ PostgreSQL:
```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
```

2. Đặt mật khẩu user `postgres` thành `postgres` và tạo database `icondenim_store`:
```bash
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
sudo -u postgres psql -c "CREATE DATABASE icondenim_store;"
```

3. Kiểm tra database đã tạo thành công:
```bash
sudo -u postgres psql -c "\l"
```
*(Thấy dòng `icondenim_store` là thành công. Nhấn phím `q` để thoát màn hình `(END)`).*

### Trên Windows (nếu chạy trên máy Windows)
1. Tải và cài đặt PostgreSQL (khi cài đặt, đặt mật khẩu cho user `postgres` là `postgres`, giữ cổng mặc định `5432`).
2. Mở **pgAdmin** hoặc **DBeaver** → kết nối tới `localhost:5432` → chuột phải vào **Databases** → chọn **Create → Database** → đặt tên là `icondenim_store`.

---

## 4. Bước 2: Kiểm tra cấu hình file `BE/.env`

Mở file `BE/.env` và đảm bảo thông số khớp với PostgreSQL trên máy của bạn:
```env
PORT=5000
JWT_SECRET=supersecretkey_change_in_production

PGHOST=localhost
PGPORT=5432
PGDATABASE=icondenim_store
PGUSER=postgres
PGPASSWORD=postgres
```
> *Lưu ý:* Nếu bạn dùng PostgreSQL trên Cloud (Supabase, Neon, Railway...), chỉ cần bỏ dấu `#` ở dòng `DATABASE_URL=...` trong file `BE/.env` và dán chuỗi kết nối của bạn vào.

---

## 5. Bước 3: Cài đặt thư viện (Chỉ cần làm 1 lần trên máy mới)

Đứng tại thư mục gốc của project (`ASM/`), chạy:
```bash
cd BE && npm install
cd ../FE && npm install
```

---

## 6. Bước 4: Khởi chạy Project

Mở **2 cửa sổ Terminal** đứng tại thư mục gốc `ASM/`:

### Terminal 1 — Chạy Backend (Cổng 5000)
```bash
cd BE
npm run dev
```
*(Hoặc chạy `npm start` nếu không cần chế độ tự động reload khi sửa code).*

Khi chạy thành công lần đầu, Backend sẽ **tự động**:
- Tạo đủ 5 bảng trong PostgreSQL (`users`, `categories`, `products`, `orders`, `order_items`).
- Tạo tài khoản Quản trị viên mặc định (`admin@store.com` / `admin123`).
- Nạp 4 danh mục và 30 sản phẩm thời trang mẫu cho STORE.

### Terminal 2 — Chạy Frontend (Cổng 5173)
```bash
cd FE
npm run dev
```

### Mẹo: Chạy gộp cả 2 trong 1 lệnh duy nhất (Linux/macOS)
```bash
(cd BE && npm run dev) & (cd FE && npm run dev)
```

---

## 7. Bước 5: Truy cập Website & Tài khoản sử dụng

Sau khi cả 2 server đã chạy, mở trình duyệt:

| Thành phần | Đường dẫn | Ghi chú |
| :--- | :--- | :--- |
| **Giao diện Website (FE)** | `http://localhost:5173` | Trang mua sắm khách hàng & trang Admin |
| **API Backend (BE)** | `http://localhost:5000` | Máy chủ RESTful API |
| **Kiểm tra trạng thái API** | `http://localhost:5000/api/health` | Trả về `{"status":"ok",...}` nếu server hoạt động |

**Tài khoản Quản trị viên (Admin) mặc định:**
- **Email:** `admin@store.com`
- **Mật khẩu:** `admin123`
- Sau khi đăng nhập Admin, bấm mục **⚙️ QUẢN TRỊ ADMIN** trên thanh menu (hoặc truy cập `http://localhost:5173/admin`) để quản lý sản phẩm và duyệt đơn hàng.

---

## 8. Kết nối & Xem dữ liệu bằng DBeaver

1. Mở **DBeaver** → bấm **New Database Connection** (`Ctrl + Shift + N`).
2. Chọn **PostgreSQL** → bấm **Next**.
3. Điền thông số:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `icondenim_store`
   - **Username:** `postgres`
   - **Password:** `postgres`
4. Bấm **Test Connection** (nếu được hỏi tải Driver PostgreSQL thì chọn **Download**) → thấy **Connected** → bấm **Finish**.
5. Mở theo đường dẫn: `icondenim_store` → `Schemas` → `public` → `Tables` để xem 5 bảng dữ liệu (`users`, `categories`, `products`, `orders`, `order_items`).

---

## 9. Lệnh kiểm tra & Xử lý các lỗi thường gặp

### Lệnh kiểm tra nhanh trước khi nộp/báo cáo
```bash
# Kiểm tra cú pháp toàn bộ Backend
cd BE && node --check index.js && node --check src/db.js

# Kiểm tra build Frontend không lỗi
cd FE && npm run build
```

### Một số lỗi thường gặp và cách sửa
1. **Lỗi `connect ECONNREFUSED 127.0.0.1:5432`:**
   - Nguyên nhân: Dịch vụ PostgreSQL chưa được bật.
   - Cách sửa: Chạy `sudo systemctl start postgresql` rồi khởi động lại Backend.
2. **Lỗi `database "icondenim_store" does not exist`:**
   - Nguyên nhân: Chưa tạo database.
   - Cách sửa: Chạy `sudo -u postgres psql -c "CREATE DATABASE icondenim_store;"`.
3. **Lỗi `password authentication failed for user "postgres"`:**
   - Nguyên nhân: Mật khẩu trong `BE/.env` không khớp với mật khẩu PostgreSQL trên máy.
   - Cách sửa: Chạy `sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"` hoặc sửa `PGPASSWORD` trong `BE/.env`.
4. **Lỗi `EADDRINUSE :::5000` hoặc `Port 5173 is in use`:**
   - Nguyên nhân: Đã có một cửa sổ Terminal khác đang chạy sẵn Backend/Frontend rồi.
   - Cách sửa: Tắt Terminal cũ bằng `Ctrl + C` trước khi chạy lại.
5. **Cách dừng Server:**
   - Tại cửa sổ Terminal đang chạy BE hoặc FE, nhấn tổ hợp phím `Ctrl + C`.
