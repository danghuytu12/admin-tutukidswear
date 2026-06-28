# Admin Kho — Quản lý sản phẩm & hàng tồn

Trang admin quản lý sản phẩm và hàng tồn kho.
Next.js 16 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · MongoDB Atlas (Mongoose).

## Tính năng

- **Tổng quan** (`/`): tổng số sản phẩm, giá trị tồn kho, danh sách sản phẩm sắp hết hàng.
- **Sản phẩm** (`/products`): thêm / sửa (trang riêng) / xóa, tìm kiếm theo tên hoặc SKU, lọc theo trạng thái. Upload nhiều ảnh từ máy (lưu base64, tự nén). Mỗi sản phẩm có nhiều **biến thể** (size · màu · số lượng).
- **Hàng tồn** (`/inventory`): chỉnh số lượng từng biến thể rồi lưu, badge cảnh báo khi tổng tồn ≤ ngưỡng (`LOW_STOCK_THRESHOLD`, mặc định 5).

Tồn kho của sản phẩm = tổng số lượng các biến thể (tính tự động, không lưu riêng).

## Cấu hình

Tạo file `.env.local` (xem mẫu `.env.local.example`):

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/admin-inventory?retryWrites=true&w=majority
```

> Lưu ý: trong Atlas, vào **Network Access** và cho phép IP của bạn (hoặc `0.0.0.0/0` khi dev) để kết nối được.

## Chạy

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build production
```

## Cấu trúc

```
src/
  app/
    page.tsx                  # Tổng quan
    products/page.tsx         # Trang sản phẩm
    inventory/page.tsx        # Trang hàng tồn
    api/products/             # REST API: list, create, get, update, delete, patch stock
  components/
    nav.tsx                   # Thanh điều hướng
    products-table.tsx        # Bảng sản phẩm + tìm/lọc/xóa
    product-form-dialog.tsx   # Dialog thêm/sửa
    inventory-table.tsx       # Bảng tồn kho + chỉnh nhanh
    ui/                       # shadcn/ui
  lib/
    mongodb.ts                # Kết nối MongoDB (cache)
    models/Product.ts         # Mongoose model
    products.ts               # Truy vấn dùng trong Server Components
    validateProduct.ts        # Validate payload
    serialize.ts              # Serialize document -> DTO
```

## API

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/products` | Danh sách sản phẩm |
| POST | `/api/products` | Tạo sản phẩm |
| GET | `/api/products/:id` | Chi tiết |
| PUT | `/api/products/:id` | Cập nhật |
| DELETE | `/api/products/:id` | Xóa |
| PATCH | `/api/products/:id/stock` | Cập nhật nhanh tồn kho |
