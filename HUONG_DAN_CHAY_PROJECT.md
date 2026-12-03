# HƯỚNG DẪN CHẠY PROJECT LẦN ĐẦU TIÊN — STORE E-COMMERCE

> **Hệ thống:** Website Thương Mại Điện Tử Thời Trang Nam **STORE**  
> **Repository GitHub:** https://github.com/Nitnhung/Store.git  
> **Chủ cửa hàng:** Thắng | **Hotline:** `0123456789` | **Email:** `thang@gmail.com`  
> **Công nghệ:** React 18 + Vite (Frontend) | Node.js + Express 5 (Backend) | PostgreSQL + DBeaver (Database)

---

## 1. Yêu cầu môi trường trước khi chạy

Máy tính cần cài đặt sẵn:
- **Git**
- **Node.js** (v18 trở lên) và **npm**
- **PostgreSQL** (mặc định cổng `5432`)
- **DBeaver** *(tùy chọn, dùng để xem trực quan các bảng dữ liệu)*

Kiểm tra nhanh trên Terminal:
```bash
git --version
node -v
npm -v
```

---

## 2. Toàn bộ lệnh chạy trên Terminal cho lần đầu tiên (Từ lúc Clone code)

Thực hiện lần lượt từng bước dưới đây trên Terminal:

### Bước 1: Clone mã nguồn từ GitHub về máy
```bash
git clone https://github.com/Nitnhung/Store.git
cd Store
```

---

### Bước 2: Cài đặt PostgreSQL & Tạo Database `icondenim_store`

#### Trên Ubuntu / Linux:
```bash
# Cài đặt và bật dịch vụ PostgreSQL
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql

# Đặt mật khẩu tài khoản postgres là 'postgres' và tạo database 'icondenim_store'
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
sudo -u postgres psql -c "CREATE DATABASE icondenim_store;"

# Kiểm tra lại danh sách database (nhấn phím 'q' để thoát)
sudo -u postgres psql -c "\l"
```

#### Trên Windows (nếu chạy trên máy Windows):
1. Cài đặt **PostgreSQL** (đặt mật khẩu cho user `postgres` là `postgres`, cổng `5432`).
2. Mở **PowerShell** hoặc **Command Prompt** (hoặc tạo trực tiếp bằng DBeaver / pgAdmin):
```powershell
psql -U postgres -c "CREATE DATABASE icondenim_store;"
```

---

### Bước 3: Tạo file cấu hình biến môi trường `BE/.env`

Vì file `.env` không được đẩy lên Git để bảo mật, bạn cần sao chép từ file mẫu `BE/.env.example`:

- **Trên Linux / macOS:**
```bash
cp BE/.env.example BE/.env
```
- **Trên Windows (PowerShell / CMD):**
```powershell
copy BE\.env.example BE\.env
```

Nội dung mặc định của `BE/.env` (đã khớp sẵn với Bước 2):
```env
PORT=5000
JWT_SECRET=supersecretkey_change_in_production

PGHOST=localhost
PGPORT=5432
PGDATABASE=icondenim_store
PGUSER=postgres
PGPASSWORD=postgres
```
> *Lưu ý:* Nếu mật khẩu PostgreSQL trên máy bạn khác `postgres`, hãy sửa lại dòng `PGPASSWORD=...` trong file `BE/.env`.

---

### Bước 4: Cài đặt các gói thư viện (`npm install`)

Đứng tại thư mục gốc `Store/`, chạy lần lượt để cài thư viện cho Backend và Frontend:
```bash
# Cài thư viện Backend
cd BE
npm install

# Quay lại thư mục gốc và cài thư viện Frontend
cd ../FE
npm install

# Quay lại thư mục gốc
cd ..
```

---

### Bước 5: Chạy Backend và Frontend

Mở **2 cửa sổ Terminal** cùng đứng tại thư mục gốc `Store/`:

#### Terminal 1 — Chạy Backend (Cổng 5000)
```bash
cd BE
npm run dev
```
*(Hoặc `npm start` nếu không cần chế độ tự động khởi động lại khi sửa code).*

Khi chạy lần đầu thành công, Backend sẽ **tự động**:
- Tạo đủ 5 bảng dữ liệu (`users`, `categories`, `products`, `orders`, `order_items`).
- Tạo tài khoản Quản trị viên mặc định (`admin@store.com` / `admin123`).
- Nạp sẵn 4 danh mục và 30 sản phẩm thời trang STORE vào PostgreSQL.

#### Terminal 2 — Chạy Frontend (Cổng 5173)
```bash
cd FE
npm run dev
```

#### Hoặc chạy gộp cả Backend & Frontend trong 1 lệnh duy nhất (Linux / macOS):
```bash
(cd BE && npm run dev) & (cd FE && npm run dev)
```

---

## 3. Tóm tắt chuỗi lệnh chạy nhanh từ đầu đến cuối (Ubuntu / Linux)

Bạn có thể copy lần lượt 2 khối lệnh sau nếu cài đặt mới hoàn toàn trên máy Ubuntu:

```bash
# 1. Clone code, cài PostgreSQL, tạo DB, tạo .env và cài thư viện
git clone https://github.com/Nitnhung/Store.git && cd Store
sudo apt update && sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
sudo -u postgres psql -c "CREATE DATABASE icondenim_store;"
cp BE/.env.example BE/.env
(cd BE && npm install) && (cd FE && npm install)
```

```bash
# 2. Chạy đồng thời cả Backend (5000) và Frontend (5173)
(cd BE && npm run dev) & (cd FE && npm run dev)
```

---

## 4. Thông tin truy cập sau khi chạy

| Thành phần | Đường dẫn | Ghi chú |
| :--- | :--- | :--- |
| **Giao diện Website (FE)** | `http://localhost:5173` | Trang mua sắm khách hàng & quản trị Admin |
| **API Backend (BE)** | `http://localhost:5000` | Máy chủ RESTful API |
| **Kiểm tra trạng thái API** | `http://localhost:5000/api/health` | Trả về `{"status":"ok",...}` khi server hoạt động |

**Tài khoản Quản trị viên (Admin) mặc định:**
- **Email:** `admin@store.com`
- **Mật khẩu:** `admin123`
- Sau khi đăng nhập Admin, chọn mục **⚙️ QUẢN TRỊ ADMIN** trên thanh menu (hoặc vào `http://localhost:5173/admin`) để quản lý sản phẩm và duyệt đơn hàng.

---

## 5. Kết nối & Xem dữ liệu trên DBeaver

1. Mở **DBeaver** → bấm **New Database Connection** (`Ctrl + Shift + N`).
2. Chọn **PostgreSQL** → bấm **Next**.
3. Nhập thông số:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `icondenim_store`
   - **Username:** `postgres`
   - **Password:** `postgres`
4. Bấm **Test Connection** (nếu hiện yêu cầu tải Driver thì bấm **Download**) → thấy **Connected** → bấm **Finish**.
5. Mở nhánh `icondenim_store` → `Schemas` → `public` → `Tables` để xem 5 bảng: `users`, `categories`, `products`, `orders`, `order_items`.

---

## 6. Những lần chạy tiếp theo (Sau khi đã cài xong)

Từ lần thứ 2 trở đi, bạn **không cần** clone hay `npm install` nữa, chỉ cần đứng tại thư mục `Store/` và chạy:

```bash
# Bật PostgreSQL (nếu máy vừa khởi động lại)
sudo systemctl start postgresql

# Terminal 1: Chạy Backend
cd BE && npm run dev

# Terminal 2: Chạy Frontend
cd FE && npm run dev
```

---

## 7. Xử lý các lỗi thường gặp

1. **`connect ECONNREFUSED 127.0.0.1:5432`**: Dịch vụ PostgreSQL chưa bật → chạy `sudo systemctl start postgresql` rồi khởi động lại Backend.
2. **`database "icondenim_store" does not exist`**: Chưa tạo database → chạy `sudo -u postgres psql -c "CREATE DATABASE icondenim_store;"`.
3. **`password authentication failed for user "postgres"`**: Mật khẩu trong `BE/.env` không khớp PostgreSQL → chạy `sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"` hoặc sửa `PGPASSWORD` trong `BE/.env`.
4. **`EADDRINUSE :::5000` hoặc `Port 5173 is in use`**: Đã có Terminal khác đang chạy server → tắt Terminal cũ bằng `Ctrl + C`.
5. **Cách dừng Server:** Nhấn `Ctrl + C` tại cửa sổ Terminal đang chạy Backend / Frontend.
