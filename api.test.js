import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sendToOpenAI,extractOutput,MODEL} from './api.js';
const clean={status:'completed',output:[{type:'reasoning'},{type:'message',role:'assistant',content:[{type:'output_text',text:'바꿀 수 있을까요?'},{type:'output_text',text:'Có thể đổi được không?'}]}]};
const res=(data,status=200)=>new Response(JSON.stringify(data),{status});
const msgs=[{role:'user',content:'Xin đổi ca'},{role:'assistant',content:'Có thể nói như sau…'},{role:'user',content:'Lịch sự hơn thì sao?'}];
test('request matches API and preserves prior turns',async()=>{
 const answer=await sendToOpenAI({key:'test-only',messages:msgs,fetchImpl:async(url,init)=>{
  assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(init.method,'POST');
  assert.equal(init.headers.Authorization,'Bearer test-only');const b=JSON.parse(init.body);
  assert.equal(b.model,MODEL);assert.equal(b.store,false);assert.deepEqual(b.input,msgs);
  return res(clean);
 }});
 assert.equal(answer,'바꿀 수 있을까요?\nCó thể đổi được không?');
});
test('extracts refusal safely or returns empty',()=>{
 assert.equal(extractOutput({output:[{type:'message',role:'assistant',content:[{type:'refusal',refusal:'Không thể trả lời.'}]}]}),'Không thể trả lời.');
 assert.equal(extractOutput({output:[{type:'reasoning'}]}),'');
});
test('no key means no fetch',async()=>assert.rejects(sendToOpenAI({key:'',messages:msgs,fetchImpl:()=>assert.fail('fetch called')}),/Chưa đặt/));
test('authentication and quota errors explain next step',async()=>{
 for(const [http,code,hint] of [[401,'invalid_api_key',/không hợp lệ/],[429,'insufficient_quota',/Billing/],[403,'',/không có quyền/]]){
  await assert.rejects(sendToOpenAI({key:'test',messages:msgs,fetchImpl:async()=>res({error:{code}},http)}),hint);
 }
});
test('network errors and incomplete replies do not count as success',async()=>{
 await assert.rejects(sendToOpenAI({key:'test',messages:msgs,fetchImpl:async()=>{throw TypeError('Network')} }),/Không kết nối/);
 await assert.rejects(sendToOpenAI({key:'test',messages:msgs,fetchImpl:async()=>res({...clean,status:'incomplete'})}),/chưa trả về/);
});
