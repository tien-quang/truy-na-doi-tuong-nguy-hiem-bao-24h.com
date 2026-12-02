# truy-na-doi-tuong-nguy-hiem-bao-24h.com

## Thiết lập upload ảnh

1. Trong Vercel, mở project và vào **Storage** → **Create Storage** → **Blob**. Tạo store với quyền **Public** và kết nối vào project này.
2. Trong **Settings** → **Environment Variables**, thêm `UPLOAD_PASSWORD` với mật khẩu mạnh do bạn tự đặt. Không đưa mật khẩu vào mã nguồn hoặc GitHub.
3. Redeploy project. Trên website, bấm **Thay ảnh**, chọn ảnh JPG/PNG/WebP tối đa 4 MB và nhập mật khẩu upload.

Ảnh được lưu trên Vercel Blob và ảnh mới sẽ hiển thị cho mọi khách truy cập. Upload chỉ dành cho người biết mật khẩu.
