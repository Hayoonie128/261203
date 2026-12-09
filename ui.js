import { MODEL, sendToOpenAI } from './api.js';
const examples = [
  ['Nhờ nhắc lại','Em chưa nghe rõ hướng dẫn. Nhờ quản lý nói lại bằng tiếng Hàn như thế nào?'],
  ['Xin đổi ca','Xin trưởng nhóm đổi ca ngày mai bằng tiếng Hàn như thế nào?'],
  ['Báo máy có tiếng lạ','Nói với trưởng nhóm rằng em nghe tiếng lạ từ máy. Chỉ cho em câu để báo cáo.'],
  ['Xác nhận số lượng','Hỏi bằng tiếng Hàn xem em cần chuẩn bị 10 linh kiện có đúng không.']
];
export function mountChat(doc, { key='', request=sendToOpenAI } = {}) {
  const find = id => doc.getElementById(id);
  const log=find('log'), form=find('chat-form'), input=find('input'), prompts=find('prompts'),
    reset=find('reset'), status=find('api-status'), send=find('send');
  let history=[], pending=null, phase=key?'unknown':'missing';
  const topicButtons=[];
  const statusLabels={missing:'키 미설정 · Chưa đặt API key',unknown:'연결 미확인 · Chưa xác nhận kết nối',
    success:'요청 성공 · Yêu cầu thành công',failure:'요청 실패 · Yêu cầu thất bại'};
  function state(detail='') {
    status.textContent='API · '+statusLabels[phase]+(detail?' · '+detail:'');
    send.disabled=Boolean(pending);
    input.readOnly=Boolean(pending);
    topicButtons.forEach(b=>{b.disabled=Boolean(pending)});
    if(pending) form.setAttribute('aria-busy','true'); else form.removeAttribute('aria-busy');
  }
  function add(text,kind) {
    const bubble=doc.createElement('div');
    bubble.className='bubble'+(kind==='user'?' user':'');
    bubble.textContent=text;
    log.append(bubble);log.scrollTop=log.scrollHeight;
    return bubble;
  }
  function welcome() {add('Chào em! Chọn một tình huống hoặc nhập câu muốn luyện. Model: '+MODEL+'.','bot');}
  async function submit(value) {
    const text=value.trim().slice(0,300);
    if (!text || pending) return;
    if(!key){add('Chưa có API key. Xem hướng dẫn .env.local trong README; chatbot chưa gửi yêu cầu nào.','bot');state();return;}
    add(text,'user');input.value='';
    const controller=new AbortController();pending=controller;state('Đang chờ phản hồi…');
    const timer=setTimeout(()=>controller.abort(),45000);
    const loading=add('Đang soạn câu trả lời…','bot');
    const next=[...history.slice(-12),{role:'user',content:text}];
    try{
      const reply=await request({key,messages:next,signal:controller.signal});
      if(pending!==controller)return;
      loading.textContent=reply;phase='success';
      history=[...next,{role:'assistant',content:reply}];
    }catch(error){
      if(pending!==controller)return;
      loading.textContent=error.message || 'Không nhận được phản hồi.';phase='failure';
    }finally{
      clearTimeout(timer);
      if(pending===controller){pending=null;state();log.scrollTop=log.scrollHeight;input.focus();}
    }
  }
  for(const [label,text] of examples){
    const b=doc.createElement('button');b.type='button';b.textContent=label;
    b.addEventListener('click',()=>void submit(text));prompts.append(b);topicButtons.push(b);
  }
  form.addEventListener('submit',event=>{event.preventDefault();void submit(input.value);});
  reset.addEventListener('click',()=>{
    const previous=pending;pending=null;previous?.abort();history=[];
    log.replaceChildren();input.value='';phase=key?'unknown':'missing';welcome();state();input.focus();
  });
  welcome();state();
  return {submit};
}
