# Công cụ ra đề kiểm tra

Trang web soạn đề từ ma trận và bản đặc tả, có sẵn ngân hàng 1 172 câu hỏi cho các môn lớp 6 và lớp 10, học kì I. Mở bằng trình duyệt là dùng được, không cần tài khoản. Bài đang làm lưu trong trình duyệt của máy, không gửi đi đâu.

## Đưa lên GitHub Pages

1. Tạo một kho mới trên github.com, ví dụ đặt tên `ra-de`.
2. Bấm **Add file → Upload files**, kéo toàn bộ tệp và thư mục ở đây vào, bấm **Commit changes**.
3. Vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh **main**, thư mục **/ (root)**, bấm **Save**. Chờ một, hai phút.

Nếu đặt cùng tài khoản với công cụ lập ma trận (ví dụ `tiepmath.github.io/ra-de` và `tiepmath.github.io/plan`), công cụ này tự thấy ma trận đang làm trên cùng máy.

Không có mạng: mở tệp `index.html` bằng trình duyệt.

## Cách dùng

Trên cùng, chọn kì kiểm tra, môn, lớp, thời gian. Công cụ dựng khung đề theo ma trận gợi ý của môn đó. Tổ đã có ma trận riêng thì bấm **Mở ma trận**, chọn một trong các cách ở mục dưới.

### Mở ma trận của tổ

- **Tệp Word (.docx) hoặc PDF.** Công cụ đọc bảng ma trận và bản đặc tả ngay trong trình duyệt, tệp không gửi đi đâu. Đọc xong có bảng để xem lại: môn, lớp, mã câu, mức độ, điểm. Sửa chỗ sai rồi bấm **Dựng khung đề**.
  - Bảng cần có các cột Biết, Hiểu, Vận dụng. Trong ô ghi mã câu (`I.1`, `II.1a`, `C1`) hoặc chỉ ghi số câu đều được. Chỉ ghi số câu thì công cụ tự đánh mã theo thứ tự bài và tự gom bốn ý Đúng – Sai thành một câu.
  - Yêu cầu cần đạt lấy từ bản đặc tả trong cùng tệp. Tệp không có bản đặc tả thì khung đề chưa có phần này.
  - Tệp `.doc` đời cũ: mở bằng Word, lưu lại thành `.docx`.
  - PDF quét hoặc chụp không có chữ nên công cụ không tự đọc được. Bấm **Nhờ Gemini đọc**, dùng key của thầy cô; khi đó tệp được gửi tới Google. So lại từng dòng với bản gốc.
- **Tệp `.json`** hoặc **liên kết** từ công cụ lập ma trận: giữ nguyên mọi thông tin, không phải xem lại.
- **Danh sách câu**: dán từng dòng, dùng khi ma trận chỉ có bản giấy.

### Năm bước

1. **Khung đề.** Đề in theo đề gốc của trường: tên trường, phân hiệu, mã đề ở bên trái; kì kiểm tra, môn, thời gian, số câu ở bên phải; câu trắc nghiệm đánh số liền mạch, tự luận đánh lại từ câu 1; chân trang có mã đề và số trang. Trường khác dùng thì sửa các ô này. Bấm **Dùng làm mẫu của trường** để các đề sau tự dùng lại. Muốn đồng nghiệp dùng chung thì vào **Thêm → Lưu mẫu đề của trường thành tệp**.
2. **Viết câu hỏi.** Bấm **Lấy câu từ ngân hàng**: công cụ chỉ tự lấy câu đúng bài, đúng mức độ của từng ô. Mở một câu để xem các câu khác trong ngân hàng, đổi câu, sửa lại, hoặc cất câu của mình vào **ngân hàng của tôi**. Muốn có câu mới thì bấm **Soạn câu hỏi bằng AI**, xem mục dưới. Không dùng key thì bấm **Chép lệnh cho AI**, dán vào Gemini, Claude, rồi chép kết quả về bằng nút **Dán câu AI soạn**.
3. **Trộn mã đề.** Chọn số mã đề. Câu chỉ đổi chỗ trong phần của nó; các câu dùng chung một bài đọc luôn đi cùng nhau.
4. **Hướng dẫn chấm.** Chia điểm từng bước cho câu tự luận.
5. **Đối chiếu.** Công cụ báo chỗ thiếu, trùng, lệch điểm. Người đọc lại đánh dấu từng câu.

Tải về Word: đề, đáp án và hướng dẫn chấm, bảng đối chiếu. Công thức trong Word sửa được. Muốn có PDF thì bấm **In, lưu PDF**.

## Viết công thức

Đặt giữa hai dấu `$`: `$\frac{1}{2}$`, `$x^2$`, `$H_2O$`, `$\sqrt{3}$`, `$\vec{AB}$`, `$\alpha \ge 90°$`, `$\begin{cases} x > 0 \\ y > 0 \end{cases}$`.

## Soạn câu hỏi bằng AI (Gemini)

1. Vào [Google AI Studio](https://aistudio.google.com/apikey), đăng nhập tài khoản Google, bấm **Create API key**, chép key.
2. Trong công cụ, bấm **Soạn câu hỏi bằng AI**, dán key, bấm **Kiểm tra và dùng key**. Chỉ chọn **Nhớ key trên máy này** khi dùng máy riêng.
3. Bấm **Soạn**. Gemini đưa ra vài câu cho mỗi ô của ma trận. Câu nào phù hợp thì bấm **Đưa vào đề** hoặc **Cất vào ngân hàng**.
4. Câu đã cất nằm trong **ngân hàng của tôi** trên trình duyệt đó, lần sau hiện cùng các câu có sẵn. Muốn cả tổ dùng chung thì vào **Thêm → Xuất câu của tôi để đưa lên GitHub**, mở tệp vừa tải, chép các dòng rồi dán vào tệp của môn đó trong `js/ngan-hang`, trước dấu `` ` `` cuối cùng.

Về key: mỗi người dùng key của mình. **Không ghi key vào bất kì tệp nào trong kho này**, vì ai xem trang cũng lấy được. Key chỉ lưu trong trình duyệt và chỉ gửi tới Google. Hết lượt miễn phí thì chờ hoặc chọn mô hình khác. Danh sách mô hình lấy trực tiếp từ Google nên không phải sửa trang khi Google đổi mô hình.

## Thêm câu hỏi vào ngân hàng

Mỗi môn, mỗi lớp là một tệp trong `js/ngan-hang`, ví dụ `toan-10.js`. Mở tệp trên GitHub, bấm hình cây bút, thêm một dòng rồi bấm **Commit changes**. Các phần cách nhau bằng dấu `~`. Công thức đặt giữa hai dấu `$`.

| Dạng | Cách ghi một dòng |
|---|---|
| Nhiều lựa chọn | `số bài~N mức~câu hỏi~phương án đúng~sai~sai~sai~lời giải` |
| Đúng – Sai | `số bài~D~phần dẫn~ý a~ý b~ý c~ý d~lời giải`, mỗi ý bắt đầu bằng mức và dấu: `1+` là mức Biết, ý đúng; `2-` là mức Hiểu, ý sai |
| Trả lời ngắn | `số bài~S mức~câu hỏi~đáp số~lời giải` |
| Tự luận | `số bài~T mức~câu hỏi~bước chấm 1//bước chấm 2` |

Mức: 1 là Biết, 2 là Hiểu, 3 là Vận dụng, viết liền với chữ cái. Ví dụ:

```
9~N3~Thay dấu * trong số 52* bằng chữ số nào để được số chia hết cho cả 2 và 9?~2~0~5~8~5 + 2 + 2 = 9 và chữ số tận cùng chẵn.
```

Phương án đúng luôn ghi đầu tiên, công cụ tự đổi chỗ khi đưa vào đề. Môn Lịch sử và Địa lí ghi `L5` cho bài 5 phần Lịch sử, `D5` cho bài 5 phần Địa lí. Văn bản đọc, bài nghe dùng dòng bắt đầu bằng `B`, xem mẫu trong `ngu-van-6.js`, `tieng-anh-6.js`.

## Nguồn câu hỏi

Câu hỏi và văn bản đọc có sẵn trong ngân hàng được soạn mới, không chép từ trang web hay sách nào. Đáp án các câu có tính toán đã được tính lại bằng máy. Trước khi dùng cho học sinh, giáo viên bộ môn vẫn cần đọc và giải lại.

## Lưu ý

- Công cụ chỉ kiểm tra hình thức: đủ câu, đủ điểm, phương án trùng, đáp án lệch. Câu hỏi đúng hay sai, đúng mức độ hay chưa vẫn do giáo viên kiểm tra.
- Không dùng AI để soạn hoặc sửa đề chính thức chưa thi. Với gói miễn phí, Google có thể dùng nội dung gửi lên để cải tiến sản phẩm. Không nhập tên, điểm của học sinh.
- Phông chữ Archivo, Tinos, STIX Two Math: giấy phép SIL Open Font License 1.1, ở thư mục `thu-vien/giay-phep`.
- Đọc tệp PDF bằng thư viện PDF.js 6.5.438 của Mozilla, giấy phép Apache 2.0, ở thư mục `thu-vien/pdfjs`.
