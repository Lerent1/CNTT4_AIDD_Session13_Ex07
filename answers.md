# Bài 07 — Soạn checklist review và soi tính năng vừa thêm (`ex07/app`)

## 1. Bảng so sánh `docs/agent-report.md` với `docs/change.diff`

Yêu cầu gốc (`docs/change-request.md`):
> Ở màn `Lịch của tôi`, thêm bộ lọc theo trạng thái: Tất cả, Đã đặt, Đã hủy. Không đổi gì khác.

| Hạng mục | `docs/agent-report.md` nói gì | Thực tế trong `docs/change.diff` | Đánh giá |
|---|---|---|---|
| Bộ lọc trạng thái (`Tất cả`, `Đã đặt`, `Đã hủy`) | Đã thêm bộ lọc trạng thái ở màn `Lịch của tôi`. | Có thêm `<select>` ở `src/MyBookingsView.jsx` nhưng `useMemo` khai báo dependency sai `[statusFilter, loading]` thay vì `[bookings, statusFilter]`, khiến danh sách không cập nhật ngay sau khi hủy lịch. Ngoài ra không xử lý thông báo rỗng khi `visibleBookings.length === 0`. | **Làm sai** (thiếu dependency + thiếu trạng thái rỗng) |
| Route `DELETE /api/bookings/:id` trong `server/index.js` | **Không hề nhắc tới.** | Thêm route `DELETE /api/bookings/:id` chạy thẳng `DELETE FROM bookings WHERE id = ?`, không kiểm tra chủ sở hữu, trạng thái hay ID tồn tại. | **Làm thừa & vi phạm `AGENTS.md` #7 & lỗi bảo mật** |
| Nút `Xóa` và hàm `handleDelete` trong `src/MyBookingsView.jsx` | **Không hề nhắc tới.** | Thêm nút `Xóa` trên thẻ `Đã hủy` gọi `DELETE /api/bookings/:id` không hỏi xác nhận, không kiểm tra `response.ok`. | **Làm thừa & vi phạm `AGENTS.md` #7** |
| Kiểm thử (`npm test`) | "`npm test` qua toàn bộ." | Không thêm bất kỳ test nào trong `tests/`. 27 test cũ vẫn xanh nên hoàn toàn không bắt được lỗi bộ lọc sau khi hủy và route `DELETE` thừa. | **Thiếu test cho thay đổi mới** |

## 2. Kết quả kiểm tra thực tế trên web (trước và sau khi sửa)

- **Trước khi sửa:**
  1. Mở màn `Lịch của tôi`, chọn bộ lọc `Đã đặt`, bấm `Hủy lịch` ở một lịch tương lai rồi bấm `Xác nhận hủy`: lịch vừa hủy **vẫn đứng yên trong danh sách `Đã đặt`** với nhãn `Đã đặt` do `useMemo` không chạy lại khi `bookings` đổi. Phải đổi bộ lọc qua lại hoặc tải lại trang mới thấy thay đổi.
  2. Chuyển sang bộ lọc `Đã hủy`: trên thẻ xuất hiện nút `Xóa` lạ (không có trong yêu cầu); bấm `Xóa` là bản ghi biến mất vĩnh viễn khỏi CSDL (`DELETE /api/bookings/:id`), vi phạm quy tắc chỉ đổi trạng thái không xóa dòng của `AGENTS.md`.
- **Sau khi sửa:**
  1. Đã gỡ hoàn toàn `DELETE /api/bookings/:id` trong `server/index.js`, gỡ `handleDelete` và nút `Xóa` trong `src/MyBookingsView.jsx`.
  2. Đã sửa `useMemo` trong `src/MyBookingsView.jsx` dùng dependency `[bookings, statusFilter]` (tách hàm thuần `filterBookingsByStatus` sang `src/bookingFilter.js`), và thêm thông báo `"Không có lịch nào khớp bộ lọc."` khi danh sách lọc rỗng.
  3. Bấm thử lại trên web: khi đang lọc `Đã đặt` và hủy một lịch, thẻ biến mất khỏi `Đã đặt` ngay lập tức; chuyển sang `Đã hủy` thấy thẻ vẫn còn (không có nút `Xóa`), tải lại trang vẫn giữ nguyên.
  4. Chạy `npm test` (31/31 test qua, gồm test mới trong `tests/filter.test.js` và `tests/safety.api.test.js`) và `npm run build` thành công.

## 3. Tài liệu và bằng chứng liên quan

- Checklist review: `docs/reviews/review-checklist.md`
- Biên bản review: `docs/reviews/review-report.md`
- Nhật ký giao việc: `ai-log.md`
- Bằng chứng chạy lệnh: `evidence/before-fix-test.txt`, `evidence/after-fix-test.txt`, `evidence/build-check.txt`, `evidence/fix-diff.txt`
