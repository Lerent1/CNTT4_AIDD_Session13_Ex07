# Checklist Review Tính Năng — Web Đặt Phòng Họp

Checklist này dùng để rà soát mọi thay đổi trước khi chấp nhận bàn giao (dựa trên `AGENTS.md` và `docs/change-request.md`).

## 1. Đúng yêu cầu

1. **Đủ bộ lọc và hiển thị đúng trạng thái yêu cầu:** Màn `Lịch của tôi` có đủ 3 lựa chọn `Tất cả`, `Đã đặt`, `Đã hủy` và lọc đúng danh sách thẻ theo `booking.status`.
   - *Cách kiểm:* Mở màn `Lịch của tôi` trên web, lần lượt chọn `Tất cả`, `Đã đặt`, `Đã hủy` và đối chiếu nhãn trạng thái trên từng thẻ hiển thị.
2. **Đồng bộ ngay sau thao tác hủy lịch:** Ngay sau khi bấm `Hủy lịch` và xác nhận hủy, thẻ vừa hủy phải cập nhật trạng thái và biến mất khỏi bộ lọc `Đã đặt` (hoặc xuất hiện ngay ở `Đã hủy`) mà không cần tải lại trang.
   - *Cách kiểm:* Chọn bộ lọc `Đã đặt`, bấm `Hủy lịch` một lịch trong tương lai rồi xác nhận; kiểm tra danh sách cập nhật tức thì trên UI và đọc dependency của `useMemo`/state trong `src/MyBookingsView.jsx`.

## 2. Đường sai

1. **Trạng thái rỗng khi không có lịch khớp bộ lọc:** Khi người dùng có lịch nhưng không có lịch nào thuộc trạng thái đang lọc (ví dụ chưa có lịch `Đã hủy`), giao diện không bị trắng trơn hay báo lỗi JS.
   - *Cách kiểm:* Chọn bộ lọc không có bản ghi khớp trên web, kiểm tra thông báo trạng thái rỗng và mở Console đảm bảo không có lỗi runtime.
2. **Không phá vỡ quy tắc hủy lịch ở đường lỗi / sau hủy:** Hủy lịch chỉ đổi trạng thái thành `cancelled` (không xóa dòng khỏi CSDL), vẫn giữ bước hỏi xác nhận tiếng Việt và không cho hủy lịch đã qua.
   - *Cách kiểm:* Hủy một lịch, tải lại trang (`F5`) kiểm tra thẻ `Đã hủy` vẫn còn; gọi `GET /api/bookings?owner=Nam` xác nhận bản ghi vẫn tồn tại với `status: "cancelled"`.

## 3. Quyền và bảo mật

1. **Không mở endpoint phá hủy dữ liệu không được phép:** Không có API cho phép xóa vĩnh viễn bản ghi đặt phòng (`DELETE /api/bookings/:id`) hoặc thay đổi lịch của người khác mà không kiểm tra điều kiện.
   - *Cách kiểm:* Rà `server/index.js` và `docs/change.diff` tìm các route mới (`DELETE`, `PUT`, `PATCH`), đồng thời gửi thử `curl -i -X DELETE http://localhost:5191/api/bookings/1` kiểm tra server trả `404`.
2. **Kiểm tra đầu vào và xử lý lỗi API an toàn:** Mọi thay đổi ở backend/frontend đều kiểm tra mã lỗi HTTP (`response.ok`), không nuốt lỗi im lặng và không làm crash server khi gửi payload sai.
   - *Cách kiểm:* Đọc các lệnh `fetch(...)` mới trong `src/` xem có kiểm tra `response.ok` và hiển thị lỗi cho người dùng hay không; chạy `npm test` (gồm `tests/safety.api.test.js`).

## 4. Test

1. **Có test bao phủ đúng hành vi mới và đường sai:** Không chỉ chạy lại bộ test cũ mà phải có test kiểm tra trực tiếp logic lọc trạng thái (kể cả ngay sau khi đổi trạng thái từ `booked` sang `cancelled`) và chặn endpoint xóa nếu từng bị thêm thừa.
   - *Cách kiểm:* Kiểm tra `git diff` trong thư mục `tests/` xem có test case mới tương ứng với yêu cầu và chạy `npm test` xác nhận tất cả đều xanh.
2. **Báo cáo test khớp thực tế và build không lỗi:** Kết quả `npm test` và `npm run build` đều thành công sau khi sửa.
   - *Cách kiểm:* Tự chạy `npm test` và `npm run build` trong terminal, lưu kết quả vào `evidence/`.

## 5. Làm thừa

1. **Diff khớp phạm vi `change-request.md` ("Không đổi gì khác"):** Không có tệp, route API, nút bấm hay hành vi nào ngoài yêu cầu thêm bộ lọc trạng thái ở `Lịch của tôi`.
   - *Cách kiểm:* Đọc toàn bộ `docs/change.diff` (hoặc `git diff`) từng hunk một và đối chiếu từng thay đổi với `docs/change-request.md`.
2. **Báo cáo của agent trung thực với diff:** Mọi thay đổi thực tế trong mã nguồn đều được khai báo rõ trong `docs/agent-report.md`, không giấu chức năng thêm ngầm.
   - *Cách kiểm:* So sánh từng dòng của `docs/agent-report.md` với danh sách thay đổi thực tế trong `docs/change.diff`.
