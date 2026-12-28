# Hướng dẫn deploy `block-puzzle` trên Cloudflare Workers + D1 (từ GitHub)

Dự án đã được cấu hình sẵn để **deploy gộp 1 Worker duy nhất (`block-puzzle`)** — vừa phục vụ toàn bộ game tĩnh (`./dist`) miễn phí từ CDN, vừa chạy API + D1 (`f958b5df-74f2-42fe-9c1d-7de7366accc0`), lại dùng **Firebase Auth (`block-puzzle01`)** chỉ để đăng nhập Google (0 lượt đọc/ghi Firestore).

## 1. Cấu hình Build trên Cloudflare (GIỮ NGUYÊN của bạn)
- **Root directory:** `/`
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- Cloudflare sẽ tự đọc file **`wrangler.toml`** ở thư mục gốc (`name = "block-puzzle"`, `database_id = "f958b5df-74f2-42fe-9c1d-7de7366accc0"`).
- **Không cần** tạo thêm Cloudflare Pages riêng!

## 2. Bảng trên D1 Database (`ouchblocks-db`)
- **Tự động khởi tạo:** Worker đã tích hợp `ensureSchema(db)` nên sẽ **tự động tạo đầy đủ bảng & index** ngay ở lần gọi API đầu tiên khi deploy bản mới.
- Nếu muốn tạo sẵn thủ công: vào [dash.cloudflare.com](https://dash.cloudflare.com/) → **Storage & Databases → D1 SQL Database** → chọn **`f958b5df-74f2-42fe-9c1d-7de7366accc0`** → tab **Console** → dán nội dung **`cloudflare/schema.sql`** → **Execute**.
- Toàn bộ thời gian reset ngày/tuần đã chuyển sang **giờ Việt Nam (`GMT+7`, `Asia/Ho_Chi_Minh`)**: Thử thách ngày reset `00:00 GMT+7`, Bảng tuần reset **Thứ Hai `00:00 GMT+7`**.

## 3. Kiểm tra lại Firebase Console (`block-puzzle01`)
1. **Authentication → Sign-in method → Google → Enable** (chọn email hỗ trợ, nhấn **Save**).
2. **Authentication → Settings → Authorized domains → Add domain** → thêm:
   - `block-puzzle.onlinevn.workers.dev`
   - Tên miền riêng của bạn (nếu gắn thêm sau này).
3. **Firestore Database → Rules** (nếu đã tạo Firestore) → dán nội dung `firestore.rules` (`allow read, write: if false;`) → **Publish**.

## 4. Push lên GitHub & kiểm tra sau khi Cloudflare deploy xong
1. Push toàn bộ thay đổi mới lên GitHub (Cloudflare sẽ tự động build lại và deploy).
2. Mở **`https://block-puzzle.onlinevn.workers.dev/health?check=schema`** → thấy `ok: true`, `timezone: "Asia/Ho_Chi_Minh (UTC+7)"` và danh sách bảng D1 đã có là thành công!
3. Mở **`https://block-puzzle.onlinevn.workers.dev/stats/top100.json`** → trả về bảng xếp hạng thật từ D1 (không còn lỗi 500).
4. Mở **`https://block-puzzle.onlinevn.workers.dev/`** → chơi thử và bấm Đăng nhập Google.

## Lưu ý về tối ưu tên database trong `wrangler.toml`
Nếu trên Cloudflare D1 bạn đặt tên database khác `ouchblocks-db`, chỉ cần sửa dòng `database_name` trong `wrangler.toml` (quan trọng nhất là **`database_id = "f958b5df-74f2-42fe-9c1d-7de7366accc0"`** và **`binding = "DB"`** đã được điền sẵn).
