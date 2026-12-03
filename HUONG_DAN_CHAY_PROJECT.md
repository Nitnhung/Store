# HƯỚNG DẪN CHẠY PROJECT LẦN ĐẦU TIÊN TRÊN WINDOWS (VS CODE)

> **Hệ thống:** Website Thương Mại Điện Tử Thời Trang Nam **STORE**  
> **Repository GitHub:** https://github.com/Nitnhung/Store.git  
> **Chủ cửa hàng:** Thắng | **Hotline:** `0123456789` | **Email:** `thang@gmail.com`  
> **Công nghệ:** React 18 + Vite (Frontend) | Node.js + Express 5 (Backend) | PostgreSQL + DBeaver (Database)

---

## 1. Cài đặt phần mềm cần thiết trên Windows

Trước khi chạy dự án lần đầu, đảm bảo máy Windows đã cài:
1. **Visual Studio Code (VS Code):** https://code.visualstudio.com/
2. **Git for Windows:** https://git-scm.com/download/win
3. **Node.js (bản LTS — v18 trở lên):** https://nodejs.org/
4. **PostgreSQL cho Windows:** https://www.postgresql.org/download/windows/  
   *(Trong lúc cài PostgreSQL, đặt mật khẩu tài khoản `postgres` là **`postgres`** và giữ nguyên cổng mặc định **`5432`** để khớp sẵn với code).*
5. **DBeaver Community** *(dùng để xem dữ liệu bảng trực quan)*: https://dbeaver.io/download/

> **Mẹo mở Terminal trong VS Code:** Nhấn tổ hợp phím **`Ctrl + ~`** (phím ngay dưới phím `Esc`) hoặc chọn menu **Terminal → New Terminal** (mặc định là **PowerShell**).

Kiểm tra nhanh môi trường trong Terminal của VS Code:
```powershell
git --version
node -v
npm -v
```

> **Lưu ý quan trọng trên Windows PowerShell:** Nếu chạy `npm` bị báo lỗi đỏ `running scripts is disabled on this system`, hãy chạy lệnh sau **1 lần duy nhất** rồi thử lại:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

---

## 2. Toàn bộ lệnh chạy trên Terminal VS Code cho lần đầu tiên

### Bước 1: Clone mã nguồn từ GitHub và mở bằng VS Code
Mở Terminal (PowerShell hoặc VS Code Terminal) tại thư mục bạn muốn lưu code (ví dụ `Desktop` hoặc ổ `D:\`), sau đó chạy từng dòng:
```powershell
git clone https://github.com/Nitnhung/Store.git
cd Store
code .
```
*(Lệnh `code .` sẽ tự mở thư mục `Store` trong VS Code. Từ bước tiếp theo, bạn mở Terminal ngay bên trong cửa sổ VS Code mới mở bằng phím `Ctrl + ~`).*

---

### Bước 2: Tạo Database `icondenim_store` trên PostgreSQL

Chọn **1 trong 2 cách** dưới đây:

#### Cách A — Tạo nhanh bằng lệnh trong Terminal VS Code:
```powershell
psql -U postgres -c "CREATE DATABASE icondenim_store;"
```
*(Nhập mật khẩu `postgres` khi được hỏi).*

> *Nếu PowerShell báo lỗi `psql is not recognized` (chưa thêm vào PATH), dùng lệnh sau — thay `16` bằng phiên bản PostgreSQL bạn đã cài như `15`, `16`, `17`:*
> ```powershell
> & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE icondenim_store;"
> ```

#### Cách B — Tạo trực quan bằng DBeaver (dễ nhất nếu chưa quen lệnh):
1. Mở **DBeaver** → bấm **New Database Connection** (`Ctrl + Shift + N`) → chọn **PostgreSQL** → **Next**.
2. Nhập: **Host:** `localhost` | **Port:** `5432` | **Database:** `postgres` | **Username:** `postgres` | **Password:** `postgres` → **Finish**.
3. Mở kết nối vừa tạo → chuột phải vào mục **Databases** → chọn **Create New Database** → đặt tên là **`icondenim_store`** → bấm **OK**.

---

### Bước 3: Tạo file cấu hình `BE/.env`
Chạy lệnh sau tại thư mục gốc `Store` trong Terminal VS Code:
```powershell
Copy-Item BE\.env.example BE\.env
```

Mở file `BE/.env` để kiểm tra (mặc định đã khớp sẵn với PostgreSQL cài ở trên):
```env
PORT=5000
JWT_SECRET=supersecretkey_change_in_production

PGHOST=localhost
PGPORT=5432
PGDATABASE=icondenim_store
PGUSER=postgres
PGPASSWORD=postgres
```
*(Nếu lúc cài PostgreSQL bạn đặt mật khẩu khác `postgres`, hãy sửa lại dòng `PGPASSWORD=...` cho khớp).*

---

### Bước 4: Cài đặt thư viện cho Backend và Frontend (`npm install`)
Chạy lần lượt các lệnh sau tại thư mục gốc `Store` trong Terminal VS Code:
```powershell
cd BE
npm install
cd ..\FE
npm install
cd ..
```

---

### Bước 5: Chạy Backend và Frontend trong VS Code

Trong khung Terminal của VS Code, bạn cần mở **2 tab Terminal song song** (bấm vào biểu tượng dấu **`+`** ở góc trên bên phải khung Terminal để mở tab thứ 2):

#### Terminal 1 — Chạy Backend (Cổng 5000)
```powershell
cd BE
npm run dev
```
Khi chạy lần đầu thành công, Terminal 1 sẽ tự động khởi tạo CSDL và in ra:
- `🚀 STORE Backend Server đang chạy tại: http://localhost:5000`
- `✅ Đã tạo tài khoản Admin mặc định: admin@store.com / admin123`
- `✅ Đã nạp thành công 30 sản phẩm thời trang STORE vào PostgreSQL!`

#### Terminal 2 — Chạy Frontend (Cổng 5173)
Bấm dấu **`+`** mở Terminal mới trong VS Code, rồi chạy:
```powershell
cd FE
npm run dev
```
Khi thấy dòng `➜ Local: http://localhost:5173/` là đã chạy xong!

---

## 3. Tóm tắt chuỗi lệnh copy-paste nhanh trên PowerShell (VS Code)

**Bước chuẩn bị (chạy 1 lần duy nhất tại Terminal 1):**
```powershell
git clone https://github.com/Nitnhung/Store.git
cd Store
Copy-Item BE\.env.example BE\.env
cd BE
npm install
cd ..\FE
npm install
cd ..
```
*(Đảm bảo đã tạo database `icondenim_store` theo Bước 2).*

**Khởi chạy Server:**
- **Terminal 1 (Backend):**
  ```powershell
  cd BE
  npm run dev
  ```
- **Terminal 2 (Frontend — bấm dấu `+` mở tab mới trong VS Code):**
  ```powershell
  cd FE
  npm run dev
  ```

---

## 4. Thông tin truy cập sau khi chạy

| Thành phần | Đường dẫn | Ghi chú |
| :--- | :--- | :--- |
| **Giao diện Website (FE)** | `http://localhost:5173` | Mở bằng Chrome / Edge để xem và mua hàng |
| **API Backend (BE)** | `http://localhost:5000` | Máy chủ RESTful API |
| **Kiểm tra trạng thái API** | `http://localhost:5000/api/health` | Trả về `{"status":"ok",...}` khi server đang chạy |

**Tài khoản Quản trị viên (Admin) mặc định:**
- **Email:** `admin@store.com`
- **Mật khẩu:** `admin123`
- Đăng nhập xong, chọn **⚙️ QUẢN TRỊ ADMIN** trên thanh menu (hoặc mở `http://localhost:5173/admin`) để quản lý sản phẩm và đơn hàng.

---

## 5. Kết nối và xem bảng dữ liệu trên DBeaver

1. Mở **DBeaver** → bấm **New Database Connection** (`Ctrl + Shift + N`).
2. Chọn **PostgreSQL** → **Next**.
3. Điền thông số:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `icondenim_store`
   - **Username:** `postgres`
   - **Password:** `postgres`
4. Bấm **Test Connection** (nếu hiện thông báo tải Driver thì bấm **Download**) → thấy **Connected** → bấm **Finish**.
5. Mở theo đường dẫn: `icondenim_store` → `Schemas` → `public` → `Tables` để xem đủ 5 bảng: `users`, `categories`, `products`, `orders`, `order_items`.

---

## 6. Những lần chạy tiếp theo (Từ lần thứ 2 trở đi)

Khi đã cài đặt xong, các lần sau bạn chỉ cần mở thư mục `Store` bằng VS Code, mở 2 tab Terminal (`Ctrl + ~`) và chạy:

- **Terminal 1:**
  ```powershell
  cd BE
  npm run dev
  ```
- **Terminal 2:**
  ```powershell
  cd FE
  npm run dev
  ```

---

## 7. Xử lý các lỗi thường gặp trên Windows / VS Code

1. **Lỗi `npm : File ... cannot be loaded because running scripts is disabled on this system`:**
   - Do PowerShell trên Windows chặn chạy script `.ps1`.
   - Cách sửa: Chạy lệnh sau trong Terminal VS Code rồi chạy lại `npm`:
     ```powershell
     Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
     ```
2. **Lỗi `connect ECONNREFUSED 127.0.0.1:5432`:**
   - Do dịch vụ PostgreSQL chưa chạy.
   - Cách sửa: Nhấn `Win + R` → gõ `services.msc` → Enter → tìm dịch vụ **`postgresql-x64-...`** → chuột phải chọn **Start**, sau đó chạy lại Backend.
3. **Lỗi `database "icondenim_store" does not exist`:**
   - Do chưa tạo database `icondenim_store`. Xem lại **Bước 2** ở trên để tạo.
4. **Lỗi `password authentication failed for user "postgres"`:**
   - Mật khẩu PostgreSQL trên máy khác với `postgres` trong `BE/.env`.
   - Cách sửa: Mở file `BE/.env` và sửa `PGPASSWORD=` đúng với mật khẩu bạn đặt khi cài PostgreSQL, rồi lưu lại.
5. **Lỗi `EADDRINUSE :::5000` hoặc `Port 5173 is in use`:**
   - Đã có một Terminal khác đang chạy server trước đó.
   - Cách sửa: Tắt tab Terminal cũ (hoặc nhấn `Ctrl + C`) rồi chạy lại.
6. **Cách dừng Server:**
   - Bấm vào tab Terminal đang chạy Backend/Frontend và nhấn **`Ctrl + C`** (nếu hỏi `Terminate batch job (Y/N)?` thì gõ `Y` rồi Enter).
