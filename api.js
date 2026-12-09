export const MODEL = 'gpt-5-mini';
const ENDPOINT = 'https://api.openai.com/v1/responses';
const INSTRUCTIONS = 'Bạn là Hàn Ca, gia sư giao tiếp tiếng Hàn cho người Việt làm việc tại xưởng. Trả lời ngắn bằng tiếng Việt, cho câu tiếng Hàn lịch sự, dịch nghĩa và thêm một lưu ý khi hữu ích. Khi người học hỏi tiếp, nối với ngữ cảnh họ đã đưa. Nếu nói về sự cố, chỉ dạy cách báo cáo, không hướng dẫn xử lý máy. Không yêu cầu dữ liệu cá nhân. Dùng văn bản thường, không HTML hoặc bảng.';
export function extractOutput(data) {
  return (Array.isArray(data?.output) ? data.output : [])
    .filter(item => item.type === 'message' && item.role === 'assistant')
    .flatMap(item => Array.isArray(item.content) ? item.content : [])
    .filter(item => item.type === 'output_text' || item.type === 'refusal')
    .map(item => item.type === 'refusal' ? item.refusal : item.text)
    .filter(value => typeof value === 'string')
    .join('\n').trim();
}
function apiError(status, code) {
  if (status === 401) return 'API key không hợp lệ hoặc đã bị thu hồi. Kiểm tra .env.local và khởi động lại.';
  if (status === 403) return 'Project hoặc API key không có quyền gọi Responses API.';
  if (status === 429) return code === 'insufficient_quota'
    ? 'Project không đủ hạn mức API. Kiểm tra mục Billing hoặc Usage.'
    : 'Quá nhiều yêu cầu. Chờ một chút rồi thử lại.';
  if (status === 404) return 'Không tìm thấy model hoặc project chưa có quyền dùng model này.';
  if (status >= 500) return 'OpenAI tạm thời chưa phản hồi được. Thử lại sau.';
  return 'Yêu cầu API chưa thành công (HTTP ' + status + '). Kiểm tra cấu hình và thử lại.';
}
export async function sendToOpenAI({key, messages, signal, fetchImpl=globalThis.fetch}) {
  if (!key?.trim()) throw new Error('Chưa đặt API key trong .env.local.');
  let response;
  try {
    response = await fetchImpl(ENDPOINT, {
      method: 'POST', signal, cache: 'no-store', credentials: 'omit', redirect: 'error',
      headers: {'Content-Type':'application/json', Authorization:'Bearer ' + key},
      body: JSON.stringify({
        model: MODEL, instructions: INSTRUCTIONS, input: messages.map(({role,content})=>({role,content})),
        store: false, max_output_tokens: 1600
      })
    });
  } catch {
    if (signal?.aborted) throw new Error('Yêu cầu đã bị hủy hoặc hết thời gian chờ.');
    throw new Error('Không kết nối được với OpenAI. Kiểm tra mạng hoặc quyền truy cập trình duyệt.');
  }
  const payload = await response.json().catch(()=>null);
  if (!response.ok) throw new Error(apiError(response.status, payload?.error?.code));
  const answer = extractOutput(payload);
  if (!answer || (payload.status && payload.status !== 'completed')) throw new Error('API chưa trả về câu trả lời hoàn chỉnh. Em thử hỏi ngắn hơn nhé.');
  return answer;
}
