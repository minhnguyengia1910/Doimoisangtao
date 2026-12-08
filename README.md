# Thẻ quyết định mua — React + Node.js

Bản mẫu tương tác cho môn Kỹ năng đổi mới sáng tạo, chuyển từ bốn màn hình của nhóm: trang sản phẩm, giá cuối cùng, đánh giá theo tiêu chí và hoàn trả.

## Chạy nhanh

Cài **Node.js 22.12 trở lên** (kèm npm). Mở terminal tại thư mục chứa `package.json`:

```bash
npm install
npm run dev
```

Mở **http://127.0.0.1:5173**. Lệnh `dev` chạy đồng thời frontend React và backend Node.js; nhấn Ctrl+C để dừng.

- Frontend: cổng 5173. Vite chuyển `/api` sang backend cổng 3001.
- Backend: cổng 3001, chỉ lắng nghe trên máy hiện tại.
- Không cần cơ sở dữ liệu, API key, tài khoản Shopee hoặc cấu hình `.env`.
- Lần cài gói đầu tiên cần mạng. Sau khi đã cài và build, bản demo có thể chạy không cần mạng.

## Chạy bản build để trình diễn

```bash
npm run build
npm start
```

Mở **http://127.0.0.1:3001**. Backend phục vụ cả API và frontend đã build. Đây là cách gọn nhất để trình diễn bằng một server.

Các lệnh riêng:

```bash
npm run dev:frontend
npm run dev:backend
npm test
```

Nếu cổng 3001/5173 đang được dùng, dừng tiến trình demo cũ rồi chạy lại. Không đổi cổng backend riêng trong chế độ dev trừ khi đồng thời sửa proxy trong `frontend/vite.config.js`.

## Cấu trúc

```text
Shopee_React_Nodejs/
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Các màn hình và trạng thái React
│   │   ├── Hoodie.jsx    # Hình minh họa của bản mẫu
│   │   ├── api.js        # Gọi API, mã phiên demo
│   │   ├── main.jsx      # Điểm khởi động React
│   │   └── style.css     # Giao diện máy tính và điện thoại
│   ├── index.html
│   └── vite.config.js
├── backend/
│   ├── src/data.mjs      # Dữ liệu mẫu, công thức giá
│   ├── src/server.mjs    # REST API Node.js và phục vụ bản build
│   └── test/api.test.mjs # Kiểm thử API bằng node:test
├── scripts/dev.mjs      # Chạy hai tiến trình bằng một lệnh
├── package.json
└── README.md
```

Frontend dùng React + Vite. Backend dùng module HTTP có sẵn của Node.js, không yêu cầu Express. Đây là ứng dụng React thực sự với component, state và effect; dữ liệu sản phẩm, lọc đánh giá, tính giá, giỏ hàng, đơn thử và hoàn trả được xử lý qua API.

## API

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET | `/api/health` | Kiểm tra backend |
| GET | `/api/product` | Sản phẩm và các tiêu chí |
| GET | `/api/policy` | Điều kiện và các bước hoàn trả minh họa |
| GET | `/api/reviews?filter=all` | Bộ lọc `all`, `photo`, `match`, `video` |
| POST | `/api/quote` | Tính giá tại server |
| GET / POST | `/api/cart` | Đọc / thay số lượng giỏ |
| POST | `/api/orders` | Tạo đơn mô phỏng |
| POST | `/api/returns` | Ghi nhận yêu cầu hoàn trả thử |
| DELETE | `/api/session` | Reset giỏ, đơn và hoàn trả của phiên |

Ví dụ body `/api/quote` hoặc `/api/orders`:

```json
{"quantity": 1, "shopVoucher": true, "platformVoucher": true}
```

Ví dụ body `/api/cart`: `{"quantity": 2}`.

Ví dụ body `/api/returns`:

```json
{"reason": "Hàng không đúng mô tả", "demoAttachment": true}
```

API giỏ hàng, đơn thử, hoàn trả và reset cần header `X-Demo-Session` (8–80 ký tự chữ/số/dấu gạch ngang). Frontend tự tạo và lưu mã này trong `sessionStorage`. Đây chỉ là mã phân biệt phiên mô phỏng, không phải hệ thống đăng nhập.

## Dữ liệu và phạm vi

- Giá minh họa: **129.000 − 10.000 − 15.000 + 14.000 = 118.000đ**.
- Với nhiều sản phẩm: giá sản phẩm nhân số lượng; mỗi voucher và phí vận chuyển áp dụng một lần trên đơn demo.
- Các điểm đánh giá, phản hồi và hình áo đều phục vụ minh họa. Không phải bằng chứng khảo sát hay dữ liệu Shopee thật. Bộ lọc video có bản ghi mẫu nhưng chưa có tệp video.
- Không tạo đơn Shopee, không thanh toán và không gửi yêu cầu hoàn trả tới bên thứ ba.
- Giỏ hàng, đơn và hoàn trả lưu trong bộ nhớ backend; mất khi khởi động lại server hoặc reset phiên. Phiên không hoạt động hơn hai giờ được dọn khi có yêu cầu mới.
- Không có tài khoản, phân quyền hoặc cơ sở dữ liệu bền vững. Dự án dùng để học và trình diễn trên máy cá nhân.

## Kịch bản trình diễn

1. Trang sản phẩm: giới thiệu thẻ giá cuối và tiêu chí tin cậy.
2. Bấm giá **118.000đ**, bật/tắt voucher để xem tổng cập nhật.
3. Về sản phẩm, mở đánh giá; lọc theo ảnh/đúng mô tả và phóng to ảnh.
4. Mở hoàn trả, xem điều kiện, thêm ảnh minh họa và gửi yêu cầu thử.
5. Thêm sản phẩm vào giỏ, xem tổng. Bấm **Bắt đầu lại** để xóa phiên demo.
6. Dùng nút **Toàn màn hình** hoặc F11 khi trình chiếu.

## Tài liệu công nghệ

- [React createRoot](https://react.dev/reference/react-dom/client/createRoot)
- [Vite — hướng dẫn chạy và yêu cầu Node.js](https://vite.dev/guide/)

Gói phụ thuộc được ghim phiên bản trong `package.json`; kèm `pnpm-lock.yaml` từ môi trường đã kiểm thử. Có thể dùng `pnpm install --frozen-lockfile` nếu máy có pnpm; cách chạy bằng npm ở trên vẫn được hỗ trợ.
