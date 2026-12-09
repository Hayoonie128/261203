# Hàn Ca · 현장 한국어

## 수업 제출용 안내
- 주제: 베트남 근로자를 위한 직무 한국어 챗봇.
- 기술: Vite와 Vanilla JavaScript, OpenAI Responses API (`gpt-5-mini`). 별도 백엔드 없이 개발용 브라우저에서 요청합니다.
- 확인할 파일: [요청·응답 및 오류 처리](api.js), [대화 맥락·로딩·중복 전송 방지·초기화](ui.js), [환경 변수 연결](main.js), [테스트](api.test.js).
- `npm ci` → `cp .env.example .env.local` → 비공개 Codespaces에서 본인의 키 설정 → `npm run dev`. 키 파일은 저장소에 올리지 않습니다. `npm test`로 모의 응답을 검증할 수 있으며, 실제 API 호출은 개인 키를 설정한 후 확인합니다.
- 이 공개 저장소에는 실제 API 키가 없으며, 키가 설정되어 있으면 공개용 빌드를 차단합니다.

Bài thực hành aSSIST: chatbot Vite + Vanilla JavaScript dùng OpenAI Responses API trực tiếp từ trình duyệt. Không có backend hoặc Netlify Function. Model: `gpt-5-mini`.

## Chạy riêng tư trong Codespaces
1. Giải nén ZIP. Trong repo GitHub riêng tư, đặt các file nguồn cùng cấp với `package.json`. Giữ các file ẩn `.gitignore` và `.env.example`. **Không tải `.env.local` lên GitHub.** Nếu đã có repo bài tập với quy tắc riêng, giữ các quy tắc đó; ZIP là dự án mẫu hoàn chỉnh để em đối chiếu.
2. Trong Codespaces, mở terminal và chạy `npm ci` (Node 22.12 trở lên hoặc Node 24). Nếu chưa có `.env.local` ở gốc dự án, chạy `cp .env.example .env.local`.
3. Tạo một API key dành riêng cho bài thực hành tại [OpenAI API keys](https://platform.openai.com/api-keys) nếu tài khoản được cấp quyền. Mở `.env.local` bằng trình soạn thảo của Codespaces và điền cái key của em ngay sau dấu `=` trên dòng `VITE_OPENAI_API_KEY=`. Không gửi key qua chat, không chụp màn hình có key, không bỏ key vào README, commit hoặc Netlify. Tài khoản API phải có quyền và hạn mức riêng phù hợp; đăng nhập Codex không tự tạo API key cho chatbot.
4. Chạy `npm run dev`. Trong mục **Ports**, kiểm tra cổng 5173 là **Private**, rồi mở **Open in Browser**. Không đổi cổng thành Public. Sau khi sửa `.env.local`, dừng dev server bằng Ctrl+C, chạy lại `npm run dev`, rồi tải lại trang.
5. Thử “Xin đổi ca ngày mai nói thế nào?”, sau đó hỏi “Nếu nói với trưởng nhóm thì lịch sự hơn thế nào?”. Trạng thái chỉ hiện **요청 성공** sau khi API thật trả về câu trả lời. Bấm **Bắt đầu lại** để xóa ngữ cảnh và hủy lượt đang chờ. Khi demo, dùng tình huống giả lập, không nhập dữ liệu cá nhân hay nội bộ.
6. Dừng dev server khi xong. Nếu chỉ dùng key cho buổi học, thu hồi key sau khi demo.

## Trạng thái và cách hoạt động
- **키 미설정**: chưa có key; không gửi yêu cầu.
- **연결 미확인**: đã có key nhưng chưa xác nhận bằng yêu cầu thật.
- **요청 성공 / 요청 실패**: kết quả lần gọi API; có thông báo riêng cho lỗi key, hạn mức, mạng và thời gian chờ.
- `main.js` đọc `import.meta.env.VITE_OPENAI_API_KEY` trong dev. `api.js` gửi POST tới `/v1/responses`, nhận văn bản từ `output` và giải thích lỗi; `ui.js` quản lý giao diện, chặn gửi trùng trong khi chờ và gửi kèm tối đa sáu lượt hỏi đáp gần nhất. Lịch sử ở bộ nhớ của tab, không ghi vào trình duyệt hay repo; tin nhắn được gửi tới OpenAI khi gọi API.

## Build và Netlify
Sau khi xóa giá trị API key trong `.env.local` (và bỏ biến của phiên shell nếu đã đặt), chạy `npm test` và `npm run build`. `vite.config.mjs` chặn build nếu phát hiện key. Bản build không kích hoạt API; có thể dùng để trình bày giao diện, không phải một bản chatbot AI công khai chạy thật.
**Biến VITE_ không giấu API key.** Ngay cả trong dev, trình duyệt có thể đọc key; chỉ dùng theo yêu cầu bài tập trong Codespaces riêng tư. Không triển khai phiên bản gọi trực tiếp kèm key. Nếu thầy cô yêu cầu link công khai có chatbot chạy thật, cần xin hướng dẫn bổ sung về backend giữ key an toàn; không thêm key vào cấu hình Netlify của bản này.

## Kiểm tra và trình bày
`npm test` kiểm tra định dạng yêu cầu, lấy câu trả lời, giải thích lỗi và không tạo yêu cầu khi thiếu key bằng phản hồi mô phỏng. Kiểm tra API thật cần chạy với key của em trong Codespaces.

이 챗봇은 베트남 근로자의 직무 한국어 연습을 돕는 실습용 웹 앱입니다. 브라우저에서 OpenAI Responses API를 호출하고, 이전 대화 내용을 요청에 포함해 후속 질문에 답합니다. API 키는 개발 환경에서만 입력하고 공개 배포에는 포함하지 않습니다.

## Tài liệu chính thức
- [Responses API: Create a model response](https://developers.openai.com/api/reference/resources/responses/methods/create)
- [Cuộc hội thoại nhiều lượt](https://developers.openai.com/api/docs/guides/conversation-state)
- [Model GPT-5 mini](https://developers.openai.com/api/docs/models/gpt-5-mini)
- [OpenAI: An toàn API key](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety)
- [Vite: Environment variables and modes](https://vite.dev/guide/env-and-mode)
