/* ══ AI সহকারী প্লাস (v62) ══ */
const _ayLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _aySet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _AY_MODELS=[['claude-sonnet-5-5','⚡ Sonnet (ভারসাম্য)'],['claude-haiku-5-5','🚀 Haiku (দ্রুত ও সস্তা)'],['claude-opus-5-5','🧠 Opus (গভীর বিশ্লেষণ)']];
const _AY_SCOPES=[['sales','🛒 বিক্রয়'],['stock','📦 স্টক'],['due','📒 বাকি'],['exp','💸 খরচ'],['cust','👥 কাস্টমার']];
const _AY_PROMPTS={'📊 বিক্রয়':[['☀️ আজকের ব্রিফিং','আজকের ব্রিফিং দাও: আজকের বিক্রয়, গতকালের সাথে তুলনা, সবচেয়ে জরুরি ৩টি কাজ'],['📈 সাপ্তাহিক তুলনা','গত ৭ দিন বনাম তার আগের ৭ দিনের বিক্রয় তুলনা করো এবং কারণ অনুমান করো'],['⏰ ব্যস্ত সময়','কোন দিন ও সময়ে বিক্রয় বেশি হয়? সেই অনুযায়ী কী করা উচিত?'],['🎯 বিক্রয় বাড়ানো','আগামী ৭ দিনে বিক্রয় বাড়ানোর ৫টি বাস্তব উপায় বলো']],
 '📦 স্টক':[['🔁 রিঅর্ডার তালিকা','কম স্টকের পণ্যগুলোর মধ্যে কোনগুলো আগে রিঅর্ডার করা উচিত এবং কতটা?'],['🐢 Slow মুভিং','যে পণ্যগুলো বিক্রি হচ্ছে না সেগুলো কীভাবে বিক্রি করব? অফার আইডিয়া দাও'],['💰 মূলধন আটকে','কোন পণ্যে বেশি টাকা আটকে আছে বলো']],
 '👥 কাস্টমার':[['👑 সেরা কাস্টমার','আমার সেরা কাস্টমারদের ধরে রাখতে কী করব?'],['😴 হারানো কাস্টমার','যারা অনেকদিন কেনেননি তাদের ফিরিয়ে আনতে একটি WhatsApp বার্তা লিখে দাও'],['🎁 লয়্যালটি আইডিয়া','আমার দোকানের জন্য একটি সহজ লয়্যালটি অফার প্ল্যান করো']],
 '💸 হিসাব':[['💰 লাভ-ক্ষতি','এই মাসের আয়-ব্যয়ের হিসাব করো এবং খরচ কমানোর উপায় বলো'],['📒 বাকি আদায়','বাকি আদায়ের জন্য একটি কার্যকর পরিকল্পনা ও রিমাইন্ডার বার্তা লিখে দাও'],['📅 মাসের পূর্বাভাস','এই গতিতে মাস শেষে বিক্রয় কত হতে পারে?']]};
const _ay={st:{scopes:_ayLS('ss_ai_scopes',['sales','stock','due','exp','cust']),model:localStorage.getItem('ss_ai_model')||'claude-sonnet-5-5',group:'📊 বিক্রয়',custom:_ayLS('ss_ai_prompts',[]),saved:_ayLS('ss_ai_saved',[]),usage:_ayLS('ss_ai_usage',{in:0,out:0,n:0,m:''})},busy:false,ctl:null};
const _ayEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---- markdown ---- */
function _ayMd(t){
  const lines=_ayEsc(t).split('\n'),out=[];let list=null,code=false;
  const inline=s=>s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>');
  const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
  for(const raw of lines){
    if(/^```/.test(raw)){close();out.push(code?'</pre>':'<pre>');code=!code;continue;}
    if(code){out.push(raw+'\n');continue;}
    let m;
    if((m=raw.match(/^#{1,4}\s+(.*)/))){close();out.push(`<h4 class="ay-h">${inline(m[1])}</h4>`);}
    else if((m=raw.match(/^\s*[-•*]\s+(.*)/))){if(list!=='ul'){close();out.push('<ul>');list='ul';}out.push(`<li>${inline(m[1])}</li>`);}
    else if((m=raw.match(/^\s*\d+[.)]\s+(.*)/))){if(list!=='ol'){close();out.push('<ol>');list='ol';}out.push(`<li>${inline(m[1])}</li>`);}
    else if(/^\s*$/.test(raw)){close();out.push('<div class="ay-sp"></div>');}
    else if(/^\|.*\|$/.test(raw.trim())){close();if(!/^\|[\s:-]+\|/.test(raw.trim()))out.push(`<div class="ay-tr">${raw.trim().slice(1,-1).split('|').map(c=>`<span>${inline(c.trim())}</span>`).join('')}</div>`);}
    else{close();out.push(`<p>${inline(raw)}</p>`);}
  }
  close();if(code)out.push('</pre>');return out.join('');
}
function _renderAiUserBubble(q){
  const conv=$('aiConversation');if(!conv)return;const d=document.createElement('div');d.className='ay-u';d.innerHTML=`<div data-no-i18n>${_ayEsc(q).replace(/\n/g,'<br>')}</div>`;conv.appendChild(d);
}
function _renderAiReplyBubble(reply,live){
  const conv=$('aiConversation');if(!conv)return null;const d=document.createElement('div');d.className='ay-a';
  d.innerHTML=`<div class="ay-av" aria-hidden="true">🤖</div><div class="ay-body"><div class="ai-reply-text ay-md" data-no-i18n>${_ayMd(reply)}</div>${live?'':_ayActs()}</div>`;conv.appendChild(d);return d;
}
function _ayActs(){return `<div class="ay-acts"><button type="button" onclick="_aiCopyReply(this)">📋 কপি</button><button type="button" onclick="ayRegen()">🔄 আবার</button><button type="button" onclick="ayWa(this)">📱 WhatsApp</button><button type="button" onclick="aySave(this)">⭐ সংরক্ষণ</button></div>`;}
function _aiCopyReply(btn){const b=btn.closest('.ay-body').querySelector('.ai-reply-text');navigator.clipboard?.writeText(b.innerText).then(()=>toast('📋 কপি হয়েছে')).catch(()=>toast('কপি করা যায়নি','warn'));}
function ayWa(btn){const t=btn.closest('.ay-body').querySelector('.ai-reply-text').innerText;window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');}
function aySave(btn){const t=btn.closest('.ay-body').querySelector('.ai-reply-text').innerText,u=[..._aiDisplayLog].reverse().find(m=>m.role==='user');
  _ay.st.saved.unshift({q:u?u.text:'',a:t,d:new Date().toISOString()});_ay.st.saved=_ay.st.saved.slice(0,30);_aySet('ss_ai_saved',_ay.st.saved);toast('⭐ সংরক্ষিত');_ayPanel();}
function ayRegen(){const u=[..._aiDisplayLog].reverse().find(m=>m.role==='user');if(!u||_ay.busy)return;
  while(_aiDisplayLog.length&&_aiDisplayLog[_aiDisplayLog.length-1].role==='assistant')_aiDisplayLog.pop();_aiDisplayLog.pop();_saveAiDisplayLog();_aiHistory.length=0;const c=$('aiConversation');if(c)c.innerHTML='';restoreAiConversation();askAI(u.text);}
/* ---- context ---- */
function _ayContext(){
  const sc=_ay.st.scopes,t=today(),n=new Date(),d=k=>localDate(new Date(n.getTime()-k*86400000)),sum=a=>a.reduce((s,x)=>s+(+x.total||0),0);
  const inRange=(a,b)=>DB.sales.filter(s=>{const x=localDate(s.time);return x>=a&&x<=b;});
  const L=[`দোকান: ${DB.settings.name||'SuperShop'} | আজ: ${t}`];
  if(sc.includes('sales')){
    const td=inRange(t,t),yd=inRange(d(1),d(1)),w1=inRange(d(6),t),w2=inRange(d(13),d(7)),mo=DB.sales.filter(s=>localMonth(s.time)===t.slice(0,7));
    L.push(`বিক্রয় — আজ: ${td.length}টি/৳${sum(td).toFixed(0)}; গতকাল: ৳${sum(yd).toFixed(0)}; গত ৭ দিন: ৳${sum(w1).toFixed(0)}; আগের ৭ দিন: ৳${sum(w2).toFixed(0)}; এ মাস: ${mo.length}টি/৳${sum(mo).toFixed(0)}`);
    const pm={};DB.sales.filter(s=>localDate(s.time)>=d(29)).forEach(s=>(s.items||[]).forEach(i=>{const r=pm[i.name]=pm[i.name]||[0,0];r[0]+=+i.qty||0;r[1]+=(+i.price||0)*(+i.qty||0);}));
    L.push('গত ৩০ দিনের সেরা পণ্য: '+(Object.entries(pm).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8).map(([k,v])=>`${k}(${v[0]}টি/৳${v[1].toFixed(0)})`).join(', ')||'নেই'));
    const hr={};DB.sales.forEach(s=>{const h=new Date(s.time).getHours();hr[h]=(hr[h]||0)+1;});const th=Object.entries(hr).sort((a,b)=>b[1]-a[1])[0];if(th)L.push(`সবচেয়ে ব্যস্ত ঘণ্টা: ${th[0]}:00`);
    L.push(`অনলাইন অর্ডার: মোট ${DB.orders.length}, চলমান ${DB.orders.filter(o=>o.status!=='Delivered'&&o.status!=='Cancelled').length}`);
  }
  if(sc.includes('stock')){
    const low=DB.products.filter(isLowStock),out=DB.products.filter(p=>p.stock<1);
    L.push(`পণ্য ${DB.products.length}টি | কম স্টক ${low.length}টি: ${low.slice(0,12).map(p=>`${p.name}(${p.stock})`).join(', ')||'—'} | শেষ ${out.length}টি: ${out.slice(0,8).map(p=>p.name).join(', ')||'—'}`);
    const sold=new Set();DB.sales.filter(s=>localDate(s.time)>=d(30)).forEach(s=>(s.items||[]).forEach(i=>sold.add(i.name)));
    const slow=DB.products.filter(p=>p.stock>0&&!sold.has(p.name));L.push(`৩০ দিনে বিক্রি হয়নি (${slow.length}টি): ${slow.slice(0,10).map(p=>p.name).join(', ')||'—'}`);
  }
  if(sc.includes('due')){const ds=getDueSales(),tot=ds.reduce((s,x)=>s+x.dueAmount,0),by={};ds.forEach(s=>{const k=s.custName||'?';by[k]=(by[k]||0)+s.dueAmount;});
    L.push(`বাকি মোট ৳${tot.toFixed(0)} (${ds.length}টি বিল) | বড় বাকিদার: ${Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`${k}(৳${v.toFixed(0)})`).join(', ')||'নেই'}`);}
  if(sc.includes('exp')){const m=t.slice(0,7),ex=(DB.expenses||[]).filter(e=>e.date.slice(0,7)===m),by={};ex.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
    L.push(`এ মাসের খরচ ৳${ex.reduce((s,e)=>s+(+e.amount||0),0).toFixed(0)}: ${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ৳${v.toFixed(0)}`).join(', ')||'নেই'}`);}
  if(sc.includes('cust')){const by={};[...DB.sales,...DB.orders].forEach(o=>{if(o.custName&&o.custName!=='সাধারণ কাস্টমার'){const k=o.custName,r=by[k]=by[k]||[0,0,''];r[0]++;r[1]+=+o.total||0;if(o.time>r[2])r[2]=o.time;}});
    const top=Object.entries(by).sort((a,b)=>b[1][1]-a[1][1]).slice(0,6);L.push(`কাস্টমার ${Object.keys(by).length}জন | সেরা: ${top.map(([k,v])=>`${k}(${v[0]}বার/৳${v[1].toFixed(0)})`).join(', ')||'নেই'}`);}
  return L.join('\n');
}
/* ---- streaming ask ---- */
function _ayUsage(i,o){const u=_ay.st.usage,m=today().slice(0,7);if(u.m!==m){u.in=0;u.out=0;u.n=0;u.m=m;}u.in+=i||0;u.out+=o||0;if(o)u.n++;_aySet('ss_ai_usage',u);_ayUsageEl();}
function _ayUsageEl(){const e=$('ayUsage');if(!e)return;const u=_ay.st.usage;e.textContent=u.n?`এ মাসে ${u.n}টি প্রশ্ন · ${((u.in+u.out)/1000).toFixed(1)}k টোকেন`:'';}
function ayStop(){if(_ay.ctl)_ay.ctl.abort();}
async function askAI(q){
  q=(q||'').trim();if(!q){const i=$('aiInput');if(i)q=i.value.trim();}
  if(!q){toast('প্রশ্ন লিখুন','warn');return;}
  if(_ay.busy){toast('উত্তর আসছে, একটু অপেক্ষা করুন','warn');return;}
  const key=getAiApiKey();
  if(!key){toast('⚠️ API Key সেট করুন','warn');showPage('ai',document.querySelector('.sidebar-item[onclick*="\'ai\'"]'));setTimeout(()=>$('aiApiKey')&&$('aiApiKey').focus(),400);return;}
  const inp=$('aiInput');if(inp){inp.value='';inp.style.height='';}
  const conv=$('aiConversation');_renderAiUserBubble(q);_aiDisplayLog.push({role:'user',text:q});_saveAiDisplayLog();
  _ayRecent(q);
  _ay.busy=true;_ayBusyUI(true);
  const holder=_renderAiReplyBubble('…',true),box=holder.querySelector('.ai-reply-text');box.classList.add('ay-typing');conv.scrollTop=conv.scrollHeight;
  _aiHistory.push({role:'user',content:`দোকানের ডেটা:\n${_ayContext()}\n\nপ্রশ্ন: ${q}`});
  let text='',ctl=new AbortController(),stopped=false;_ay.ctl=ctl;
  try{
    const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:_ay.st.model,max_tokens:1500,stream:true,system:'তুমি একজন অভিজ্ঞ ব্যবসায়িক পরামর্শদাতা এবং বাংলাদেশি দোকানদারের AI সহকারী। সংক্ষিপ্ত, practical এবং কার্যকর পরামর্শ দাও। সবসময় বাংলায় উত্তর দাও। প্রাসঙ্গিক emoji ব্যবহার করো। দেওয়া ডেটার বাইরে সংখ্যা বানাবে না; ডেটা না থাকলে বলো। তথ্য bullet point বা numbered list-এ দাও।',messages:_aiHistory.slice(-8)})});
    if(!resp.ok){let m='HTTP '+resp.status;try{const j=await resp.json();m=(j.error&&j.error.message)||m;}catch(e){}throw new Error(m);}
    const rd=resp.body.getReader(),dec=new TextDecoder();let buf='',tin=0,tout=0,last=0;
    for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});
      let i;while((i=buf.indexOf('\n\n'))>=0){const ev=buf.slice(0,i);buf=buf.slice(i+2);
        const dl=ev.split('\n').find(l=>l.startsWith('data:'));if(!dl)continue;let j;try{j=JSON.parse(dl.slice(5));}catch(e){continue;}
        if(j.type==='content_block_delta'&&j.delta&&j.delta.text)text+=j.delta.text;
        else if(j.type==='message_start'&&j.message&&j.message.usage)tin=j.message.usage.input_tokens||0;
        else if(j.type==='message_delta'&&j.usage)tout=j.usage.output_tokens||tout;
        else if(j.type==='error')throw new Error((j.error&&j.error.message)||'stream error');}
      if(Date.now()-last>80){last=Date.now();box.innerHTML=_ayMd(text);conv.scrollTop=conv.scrollHeight;}}
    _ayUsage(tin,tout);
  }catch(err){
    if(err.name==='AbortError')stopped=true;
    else{
      holder.remove();if(_aiHistory.length&&_aiHistory[_aiHistory.length-1].role==='user')_aiHistory.pop();
      const isKey=/401|invalid|authentication/i.test(err.message||'');
      const e=document.createElement('div');e.className='ay-err';e.innerHTML=`⚠️ ${isKey?'API Key ভুল বা মেয়াদ শেষ। নতুন key দিন।':'সংযোগ ব্যর্থ। ইন্টারনেট ও API Key চেক করুন।'}<small data-no-i18n>${_ayEsc(err.message||'')}</small><button class="btn btn-ghost btn-sm" onclick="this.parentNode.remove();askAI(${JSON.stringify(q).replace(/"/g,'&quot;')})">🔄 আবার চেষ্টা</button>`;
      conv.appendChild(e);_ay.busy=false;_ay.ctl=null;_ayBusyUI(false);return;}
  }
  _ay.busy=false;_ay.ctl=null;_ayBusyUI(false);box.classList.remove('ay-typing');
  if(!text){holder.remove();return;}
  box.innerHTML=_ayMd(text+(stopped?'\n\n_(থামানো হয়েছে)_':''));holder.querySelector('.ay-body').insertAdjacentHTML('beforeend',_ayActs());
  _aiHistory.push({role:'assistant',content:text});_aiDisplayLog.push({role:'assistant',text});_saveAiDisplayLog();conv.scrollTop=conv.scrollHeight;
}
function _ayBusyUI(b){const s=$('aiSendBtn'),x=$('aiStopBtn');if(s)s.disabled=b;if(x)x.style.display=b?'':'none';}
/* ---- recent / custom prompts ---- */
function _ayRecent(q){const r=_ayLS('ss_ai_recent',[]).filter(x=>x!==q);r.unshift(q);_aySet('ss_ai_recent',r.slice(0,8));_ayPanel();}
function ayUse(i,kind){const L=kind==='c'?_ay.st.custom:kind==='r'?_ayLS('ss_ai_recent',[]):[];askAI(typeof i==='string'?i:(L[i]&&(L[i].t||L[i])));}
function ayGroup(g){_ay.st.group=g;_ayPanel();}
function ayScope(k){const s=_ay.st.scopes,i=s.indexOf(k);if(i<0)s.push(k);else if(s.length>1)s.splice(i,1);_aySet('ss_ai_scopes',s);_ayPanel();}
function ayModel(v){_ay.st.model=v;localStorage.setItem('ss_ai_model',v);}
function ayAddPrompt(){const v=($('aiInput')||{}).value.trim();if(!v){toast('আগে ইনপুটে প্রশ্ন লিখুন','warn');return;}if(!_ay.st.custom.some(x=>x.t===v)){_ay.st.custom.unshift({t:v});_aySet('ss_ai_prompts',_ay.st.custom.slice(0,20));}toast('⭐ প্রশ্ন সংরক্ষিত');_ayPanel();}
function ayDelPrompt(i){_ay.st.custom.splice(i,1);_aySet('ss_ai_prompts',_ay.st.custom);_ayPanel();}
/* ---- saved answers / export ---- */
function aySaved(){
  const L=_ay.st.saved;openModal('⭐ সংরক্ষিত উত্তর',L.length?L.map((s,i)=>`<div class="ay-sv"><div class="ay-svq" data-no-i18n>${_ayEsc(s.q)}</div><div class="ai-reply-text ay-md" data-no-i18n>${_ayMd(s.a)}</div><button class="btn btn-ghost btn-sm" onclick="ayDelSaved(${i})">🗑️</button></div>`).join(''):'<div style="text-align:center;color:var(--text2);padding:18px">কিছু সংরক্ষিত নেই। উত্তরের নিচে ⭐ চাপুন।</div>',`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button>`);
}
function ayDelSaved(i){_ay.st.saved.splice(i,1);_aySet('ss_ai_saved',_ay.st.saved);aySaved();_ayPanel();}
function ayExport(){
  if(!_aiDisplayLog.length){toast('কথোপকথন খালি','warn');return;}
  const txt=_aiDisplayLog.map(m=>(m.role==='user'?'আপনি: ':'AI: ')+m.text).join('\n\n');
  const b=new Blob(['﻿'+txt],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`AI-chat-${today()}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
/* ---- voice ---- */
function ayMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('এই ব্রাউজারে ভয়েস ইনপুট নেই','warn');return;}
  const r=new SR();r.lang='bn-BD';r.interimResults=false;const b=$('ayMic');b.classList.add('on');
  r.onresult=e=>{const i=$('aiInput');i.value=(i.value+' '+e.results[0][0].transcript).trim();};r.onend=()=>b.classList.remove('on');r.onerror=()=>{b.classList.remove('on');toast('ভয়েস ধরা যায়নি','warn');};r.start();
}
/* ---- local insights (no API needed) ---- */
function _ayInsights(){
  const t=today(),n=new Date(),d=k=>localDate(new Date(n.getTime()-k*86400000)),out=[],sum=a=>a.reduce((s,x)=>s+(+x.total||0),0);
  const r=(a,b)=>DB.sales.filter(s=>{const x=localDate(s.time);return x>=a&&x<=b;});
  const w1=sum(r(d(6),t)),w2=sum(r(d(13),d(7)));
  if(w2>0){const p=(w1-w2)/w2*100;out.push({ic:p>=0?'📈':'📉',cls:p>=0?'ok':'warn',h:`গত ৭ দিনে বিক্রয় ${Math.abs(p).toFixed(0)}% ${p>=0?'বেড়েছে':'কমেছে'}`,s:`৳${w1.toFixed(0)} (আগের ৭ দিন ৳${w2.toFixed(0)})`,q:'গত ৭ দিন বনাম তার আগের ৭ দিনের বিক্রয় তুলনা করো এবং কারণ অনুমান করো'});}
  const low=DB.products.filter(isLowOrOutStock);if(low.length)out.push({ic:'📦',cls:'warn',h:`${low.length}টি পণ্যের স্টক কম/শেষ`,s:low.slice(0,3).map(p=>p.name).join(', ')+(low.length>3?'…':''),q:'কম স্টকের পণ্যগুলোর মধ্যে কোনগুলো আগে রিঅর্ডার করা উচিত এবং কতটা?'});
  const sold=new Set();DB.sales.filter(s=>localDate(s.time)>=d(30)).forEach(s=>(s.items||[]).forEach(i=>sold.add(i.name)));const slow=DB.products.filter(p=>p.stock>0&&!sold.has(p.name));
  if(slow.length&&DB.sales.length)out.push({ic:'🐢',cls:'',h:`${slow.length}টি পণ্য ৩০ দিনে বিক্রি হয়নি`,s:slow.slice(0,3).map(p=>p.name).join(', ')+(slow.length>3?'…':''),q:'যে পণ্যগুলো বিক্রি হচ্ছে না সেগুলো কীভাবে বিক্রি করব? অফার আইডিয়া দাও'});
  const old=getDueSales().filter(s=>(Date.now()-new Date(s.time))/86400000>30),ot=old.reduce((s,x)=>s+x.dueAmount,0);if(old.length)out.push({ic:'📒',cls:'bad',h:`৩০ দিনের বেশি পুরনো বাকি ৳${ot.toFixed(0)}`,s:`${old.length}টি বিল`,q:'বাকি আদায়ের জন্য একটি কার্যকর পরিকল্পনা ও রিমাইন্ডার বার্তা লিখে দাও'});
  const m=t.slice(0,7),pm=localMonth(new Date(n.getFullYear(),n.getMonth()-1,1)),ex=(DB.expenses||[]),e1=ex.filter(e=>e.date.slice(0,7)===m).reduce((s,e)=>s+(+e.amount||0),0),e0=ex.filter(e=>e.date.slice(0,7)===pm).reduce((s,e)=>s+(+e.amount||0),0);
  if(e0>0&&e1>e0*(n.getDate()/30)*1.3)out.push({ic:'💸',cls:'warn',h:'এ মাসের খরচ গত মাসের গতির চেয়ে বেশি',s:`এ মাস ৳${e1.toFixed(0)} · গত মাস ৳${e0.toFixed(0)}`,q:'এই মাসের আয়-ব্যয়ের হিসাব করো এবং খরচ কমানোর উপায় বলো'});
  const by={};[...DB.sales,...DB.orders].forEach(o=>{if(o.custName&&o.custName!=='সাধারণ কাস্টমার'){by[o.custName]=(by[o.custName]||0)+(+o.total||0);}});const tc=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  if(tc)out.push({ic:'👑',cls:'ok',h:`সেরা কাস্টমার: ${tc[0]}`,s:`মোট ৳${tc[1].toFixed(0)}`,q:'আমার সেরা কাস্টমারদের ধরে রাখতে কী করব?'});
  return out;
}
function ayInsightAsk(i){const x=_ayInsights()[i];if(x)askAI(x.q);}
/* ---- panel ---- */
function _ayPanel(){
  const page=$('page-ai');if(!page)return;
  let w=$('ayPanel');if(!w){const g=$('aiSetupCard').nextElementSibling;w=document.createElement('div');w.id='ayPanel';w.className='ay-panel';g.insertAdjacentElement('afterend',w);}
  const st=_ay.st,ins=_ayInsights(),rec=_ayLS('ss_ai_recent',[]);
  w.innerHTML=`<div class="ay-ins"><div class="ay-t">⚡ লোকাল ইনসাইট <small>(API ছাড়াই, আপনার ডেটা থেকে)</small></div>${ins.length?`<div class="ay-cards">${ins.map((x,i)=>`<button type="button" class="ay-card ${x.cls}" onclick="ayInsightAsk(${i})"><span aria-hidden="true">${x.ic}</span><span><b data-no-i18n>${_ayEsc(x.h)}</b><small data-no-i18n>${_ayEsc(x.s)}</small></span></button>`).join('')}</div>`:'<div class="ay-none">এখনো যথেষ্ট ডেটা নেই</div>'}</div>
  <div class="ay-cfg"><label>মডেল <select onchange="ayModel(this.value)">${_AY_MODELS.map(([v,l])=>`<option value="${v}" ${v===st.model?'selected':''}>${l}</option>`).join('')}</select></label><div class="ay-scopes" role="group" aria-label="ডেটার পরিধি"><small>AI যা দেখবে:</small>${_AY_SCOPES.map(([k,l])=>`<button type="button" class="${st.scopes.includes(k)?'on':''}" aria-pressed="${st.scopes.includes(k)}" onclick="ayScope('${k}')">${l}</button>`).join('')}</div></div>
  <div class="ay-groups" role="tablist">${Object.keys(_AY_PROMPTS).map(g=>`<button type="button" role="tab" class="${st.group===g?'on':''}" aria-selected="${st.group===g}" onclick="ayGroup('${g}')">${g}</button>`).join('')}${st.custom.length?`<button type="button" role="tab" class="${st.group==='⭐ আমার'?'on':''}" onclick="ayGroup('⭐ আমার')">⭐ আমার</button>`:''}</div>
  <div class="ay-prompts">${st.group==='⭐ আমার'?st.custom.map((c,i)=>`<span class="ay-cp"><button type="button" onclick="ayUse(${i},'c')" data-no-i18n>${_ayEsc(c.t.slice(0,48))}</button><button type="button" onclick="ayDelPrompt(${i})" aria-label="Delete">✕</button></span>`).join(''):(_AY_PROMPTS[st.group]||[]).map(([l,p])=>`<button type="button" onclick="askAI(${JSON.stringify(p).replace(/"/g,'&quot;')})">${l}</button>`).join('')}</div>
  ${rec.length?`<div class="ay-rec"><small>সাম্প্রতিক:</small>${rec.slice(0,4).map((r,i)=>`<button type="button" onclick="ayUse(${i},'r')" data-no-i18n>${_ayEsc(r.slice(0,34))}${r.length>34?'…':''}</button>`).join('')}</div>`:''}
  <div class="ay-tools"><button class="btn btn-ghost btn-sm" onclick="aySaved()">⭐ সংরক্ষিত${st.saved.length?' ('+st.saved.length+')':''}</button><button class="btn btn-ghost btn-sm" onclick="ayExport()">📄 চ্যাট এক্সপোর্ট</button><span id="ayUsage" class="ay-usage"></span></div>`;
  _ayUsageEl();
  const row=$('aiInput')&&$('aiInput').parentNode;if(row&&!$('aiSendBtn')){
    const send=row.querySelector('button.btn-primary');if(send)send.id='aiSendBtn';
    row.insertAdjacentHTML('beforeend','<button type="button" class="btn btn-ghost" id="ayMic" onclick="ayMic()" title="ভয়েস ইনপুট" aria-label="Voice">🎤</button><button type="button" class="btn btn-danger" id="aiStopBtn" style="display:none" onclick="ayStop()">⏹️ থামান</button>');
    const a=$('aiInput').parentNode.nextElementSibling;if(a)a.insertAdjacentHTML('afterbegin','<button type="button" class="ay-link" onclick="ayAddPrompt()">⭐ এই প্রশ্ন সংরক্ষণ</button>');
  }
}
/* key test uses chosen model */
async function testAiKey(){
  const key=($('aiApiKey')||{value:''}).value.trim()||getAiApiKey();if(!key){toast('আগে API Key দিন','warn');return;}
  const btn=$('aiTestBtn'),st=$('aiKeyStatus');if(btn){btn.disabled=true;btn.textContent='⏳ Test করছে...';}
  try{
    const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:_ay.st.model,max_tokens:30,messages:[{role:'user',content:'হ্যালো, একটি বাংলা শব্দ বলো।'}]})});
    const data=await resp.json();
    if(data.content&&data.content[0]&&data.content[0].text){if(st){st.style.display='block';st.innerHTML='<span style="color:var(--success)">✅ API Key কাজ করছে! AI সহকারী প্রস্তুত।</span>';}toast('✅ AI সংযোগ সফল!');saveAiApiKey(key);_ayPanel();}
    else if(data.error){if(st){st.style.display='block';st.innerHTML=`<span style="color:var(--danger)">❌ ${_ayEsc(data.error.message||'API Key ভুল')}</span>`;}toast('❌ API Key সমস্যা','warn');}
  }catch(e){if(st){st.style.display='block';st.innerHTML='<span style="color:var(--danger)">❌ সংযোগ ব্যর্থ — নেটওয়ার্ক সমস্যা</span>';}toast('❌ সংযোগ ব্যর্থ','warn');}
  finally{if(btn){btn.disabled=false;btn.textContent='🧪 Test';}}
}
(function(){const o=window.loadAiKeyField;window.loadAiKeyField=function(){const r=o.apply(this,arguments);try{_ayPanel();}catch(e){console.error(e)}return r;};})();
(function(){const o=window.restoreAiConversation;window.restoreAiConversation=function(){const r=o.apply(this,arguments);try{document.querySelectorAll('#aiConversation .ay-a:not(:has(.ay-acts)) .ay-body').forEach(b=>b.insertAdjacentHTML('beforeend',_ayActs()));}catch(e){}return r;};})();
