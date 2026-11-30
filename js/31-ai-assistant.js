// ══════════════════════════════════════
//  🤖 AI ASSISTANT (Claude API)
// ══════════════════════════════════════
const _aiHistory=[];
const AI_DISPLAY_LOG_KEY='ss_ai_display_log';
let _aiDisplayLog=JSON.parse(localStorage.getItem(AI_DISPLAY_LOG_KEY)||'[]');
function _saveAiDisplayLog(){
  if(_aiDisplayLog.length>60) _aiDisplayLog=_aiDisplayLog.slice(-60);
  localStorage.setItem(AI_DISPLAY_LOG_KEY,JSON.stringify(_aiDisplayLog));
}
function _aiCopyReply(btn){
  const bubble=btn.closest('div').querySelector('.ai-reply-text');
  if(!bubble) return;
  navigator.clipboard?.writeText(bubble.innerText).then(()=>toast('📋 কপি হয়েছে','success')).catch(()=>toast('কপি করা যায়নি','warn'));
}
function _renderAiUserBubble(q){
  const conv=$('aiConversation');if(!conv)return;
  const userDiv=document.createElement('div');
  userDiv.style.cssText='display:flex;justify-content:flex-end;margin-bottom:10px';
  userDiv.innerHTML=`<div style="background:linear-gradient(135deg,var(--accent),#c0223d);color:#fff;padding:10px 14px;border-radius:14px 14px 4px 14px;font-size:13px;max-width:80%;line-height:1.5">${q}</div>`;
  conv.appendChild(userDiv);
}
function _renderAiReplyBubble(reply){
  const conv=$('aiConversation');if(!conv)return;
  const formatted=reply.replace(/\n/g,'<br>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  const aiDiv=document.createElement('div');
  aiDiv.style.cssText='display:flex;gap:8px;align-items:flex-start;margin-bottom:10px';
  aiDiv.innerHTML=`<div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#748ffc,#4a6cf7);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;box-shadow:0 4px 12px rgba(116,143,252,.3)">🤖</div>
  <div style="flex:1;max-width:88%">
    <div class="ai-reply-text" style="background:var(--card2);border:1px solid var(--border);padding:12px 16px;border-radius:4px 14px 14px 14px;font-size:13px;line-height:1.7">${formatted}</div>
    <button onclick="_aiCopyReply(this)" style="background:none;border:none;color:var(--text3);font-size:10px;cursor:pointer;font-family:inherit;margin-top:3px;padding:2px 4px">📋 কপি করুন</button>
  </div>`;
  conv.appendChild(aiDiv);
}
function restoreAiConversation(){
  const conv=$('aiConversation');if(!conv||!_aiDisplayLog.length)return;
  conv.innerHTML='';
  _aiHistory.length=0;
  _aiDisplayLog.forEach(m=>{
    if(m.role==='user'){_renderAiUserBubble(m.text);_aiHistory.push({role:'user',content:m.text});}
    else{_renderAiReplyBubble(m.text);_aiHistory.push({role:'assistant',content:m.text});}
  });
  conv.scrollTop=conv.scrollHeight;
}
const AI_KEY_STORE='ss_ai_api_key';

function getAiApiKey(){
  return localStorage.getItem(AI_KEY_STORE)||'';
}
function saveAiApiKey(val){
  if(val.trim()) localStorage.setItem(AI_KEY_STORE,val.trim());
  else localStorage.removeItem(AI_KEY_STORE);
  // Update status
  const st=$('aiKeyStatus');
  if(st){
    if(val.trim()){st.style.display='block';st.innerHTML='<span style="color:var(--success)">✅ API Key সেট করা হয়েছে</span>';}
    else{st.style.display='none';}
  }
}
function loadAiKeyField(){
  const k=getAiApiKey();
  const inp=$('aiApiKey');if(inp&&k) inp.value=k;
  const st=$('aiKeyStatus');
  if(st&&k){st.style.display='block';st.innerHTML='<span style="color:var(--success)">✅ API Key সেট আছে — AI ব্যবহারের জন্য প্রস্তুত</span>';}
  restoreAiConversation();
}
async function testAiKey(){
  const key=($('aiApiKey')||{value:''}).value.trim()||getAiApiKey();
  if(!key){toast('আগে API Key দিন','warn');return;}
  const btn=$('aiTestBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ Test করছে...';}
  const st=$('aiKeyStatus');
  try{
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-sonnet-5',max_tokens:50,messages:[{role:'user',content:'হ্যালো, একটি বাংলা শব্দ বলো।'}]})
    });
    const data=await resp.json();
    if(data.content?.[0]?.text){
      if(st){st.style.display='block';st.innerHTML='<span style="color:var(--success)">✅ API Key কাজ করছে! AI সহকারী প্রস্তুত।</span>';}
      toast('✅ AI সংযোগ সফল!','success');
      saveAiApiKey(key);
    }else if(data.error){
      if(st){st.style.display='block';st.innerHTML=`<span style="color:var(--danger)">❌ ${data.error.message||'API Key ভুল'}</span>`;}
      toast('❌ API Key সমস্যা','warn');
    }
  }catch(e){
    if(st){st.style.display='block';st.innerHTML='<span style="color:var(--danger)">❌ সংযোগ ব্যর্থ — CORS বা নেটওয়ার্ক সমস্যা</span>';}
    toast('❌ সংযোগ ব্যর্থ','warn');
  }finally{
    if(btn){btn.disabled=false;btn.textContent='🧪 Test';}
  }
}
function clearAiConversation(){
  _aiHistory.length=0;
  _aiDisplayLog=[];
  localStorage.removeItem(AI_DISPLAY_LOG_KEY);
  const conv=$('aiConversation');
  if(conv) conv.innerHTML='';
  toast('🗑️ কথোপকথন মুছে ফেলা হয়েছে');
}
async function askAI(q){
  q=(q||'').trim();
  if(!q){const inp=$('aiInput');if(inp)q=inp.value.trim();}
  if(!q){toast('প্রশ্ন লিখুন','warn');return;}
  const apiKey=getAiApiKey();
  if(!apiKey){
    toast('⚠️ AI Page-এ গিয়ে API Key সেট করুন','warn');
    showPage('ai',document.querySelector('.sidebar-item[onclick*="\'ai\'"]'));
    setTimeout(()=>$('aiApiKey')?.focus(),400);
    return;
  }
  const inp=$('aiInput');if(inp)inp.value='';
  // Build shop context
  const todayStr=today();
  const todaySales=DB.sales.filter(s=>s.time.slice(0,10)===todayStr);
  const thisMonth=todayStr.slice(0,7);
  const monthSales=DB.sales.filter(s=>s.time.slice(0,7)===thisMonth);
  const lowStock=DB.products.filter(p=>isLowStock(p));
  const outOfStock=DB.products.filter(p=>p.stock<1);
  const topProds=Object.entries(DB.sales.reduce((m,s)=>{
    (s.items||[]).forEach(i=>{m[i.name]=(m[i.name]||0)+i.qty;});return m;},{})
  ).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,q])=>`${n}(${q}টি)`).join(', ')||'কোনো বিক্রয় নেই';
  const totalDue=DB.sales.filter(s=>s.dueAmount>0).reduce((s,x)=>s+x.dueAmount,0);
  const context=`দোকানের নাম: ${DB.settings.name||'SuperShop'} | ঠিকানা: ${DB.settings.addr||''}
আজ (${todayStr}): ${todaySales.length}টি বিক্রয়, আয়: ৳${todaySales.reduce((s,x)=>s+x.total,0).toFixed(0)}
এই মাস (${thisMonth}): ${monthSales.length}টি বিক্রয়, আয়: ৳${monthSales.reduce((s,x)=>s+x.total,0).toFixed(0)}
পণ্য: মোট ${DB.products.length}টি | কম স্টক: ${lowStock.length}টি | স্টকশেষ: ${outOfStock.length}টি
সেরা পণ্য (বিক্রয় অনুযায়ী): ${topProds}
কাস্টমার: ${DB.custUsers.length}জন নিবন্ধিত | বকেয়া: ৳${totalDue.toFixed(0)} (${DB.sales.filter(s=>s.dueAmount>0).length}টি বিল)
মোট অর্ডার: ${DB.orders.length}টি | চলমান: ${DB.orders.filter(o=>o.status!=='Delivered'&&o.status!=='Cancelled').length}টি`;
  // Show user message
  const conv=$('aiConversation');
  if(conv){
    _renderAiUserBubble(q);
    _aiDisplayLog.push({role:'user',text:q});_saveAiDisplayLog();
    // Loading bubble
    const loadDiv=document.createElement('div');
    loadDiv.id='aiLoading';
    loadDiv.style.cssText='display:flex;gap:8px;align-items:flex-start;margin-bottom:10px';
    loadDiv.innerHTML=`<div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#748ffc,#4a6cf7);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;box-shadow:0 4px 12px rgba(116,143,252,.3)">🤖</div>
    <div style="background:var(--card2);border:1px solid var(--border);padding:12px 14px;border-radius:4px 14px 14px 14px;font-size:13px;color:var(--text2)">
      <span style="display:inline-flex;gap:4px"><span style="animation:pulse 1s .0s infinite">●</span><span style="animation:pulse 1s .2s infinite">●</span><span style="animation:pulse 1s .4s infinite">●</span></span>
    </div>`;
    conv.appendChild(loadDiv);
    conv.scrollTop=conv.scrollHeight;
  }
  try{
    _aiHistory.push({role:'user',content:`দোকানের ডেটা:\n${context}\n\nপ্রশ্ন: ${q}`});
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-api-key':apiKey,
        'anthropic-version':'2023-06-01',
        'anthropic-dangerous-direct-browser-access':'true'
      },
      body:JSON.stringify({
        model:'claude-sonnet-5',max_tokens:1000,
        system:'তুমি একজন অভিজ্ঞ ব্যবসায়িক পরামর্শদাতা এবং বাংলাদেশি দোকানদারের AI সহকারী। সংক্ষিপ্ত, practical এবং কার্যকর পরামর্শ দাও। সবসময় বাংলায় উত্তর দাও। প্রাসঙ্গিক emoji ব্যবহার করো। তথ্য bullet point বা numbered list-এ দাও।',
        messages:_aiHistory.slice(-8)
      })
    });
    if(!resp.ok){
      const errData=await resp.json();
      throw new Error(errData.error?.message||`HTTP ${resp.status}`);
    }
    const data=await resp.json();
    const reply=data.content?.[0]?.text||'উত্তর পাওয়া যায়নি।';
    _aiHistory.push({role:'assistant',content:reply});
    const loadEl=$('aiLoading');if(loadEl)loadEl.remove();
    if(conv){
      _renderAiReplyBubble(reply);
      _aiDisplayLog.push({role:'assistant',text:reply});_saveAiDisplayLog();
      conv.scrollTop=conv.scrollHeight;
    }
  }catch(err){
    const loadEl=$('aiLoading');if(loadEl)loadEl.remove();
    if(conv){
      const errDiv=document.createElement('div');
      errDiv.style.cssText='display:flex;gap:8px;margin-bottom:10px';
      const isKeyErr=err.message?.includes('401')||err.message?.includes('invalid')||err.message?.includes('authentication');
      errDiv.innerHTML=`<div style="width:34px;height:34px;border-radius:50%;background:var(--danger);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">⚠️</div>
      <div style="background:rgba(233,69,96,.1);border:1px solid rgba(233,69,96,.3);padding:12px 14px;border-radius:4px 14px 14px 14px;font-size:12px;color:var(--danger)">
        ${isKeyErr?'❌ API Key ভুল বা মেয়াদ শেষ। AI Page-এ গিয়ে নতুন key দিন।':'❌ সংযোগ ব্যর্থ। ইন্টারনেট ও API Key চেক করুন।'}<br>
        <span style="opacity:.7;font-size:11px">${err.message||''}</span>
      </div>`;
      conv.appendChild(errDiv);
      conv.scrollTop=conv.scrollHeight;
    }
    // Remove failed message from history
    if(_aiHistory.length&&_aiHistory[_aiHistory.length-1].role==='user') _aiHistory.pop();
  }
}

function clearActivityLog(){
  confirm2('সব কার্যক্রম লগ মুছে ফেলবেন?',()=>{
    DB.actLog=[];save(KEYS.actLog,[]);renderActivityLog();
    toast('কার্যক্রম লগ মুছে ফেলা হয়েছে','warn');
  });
}
