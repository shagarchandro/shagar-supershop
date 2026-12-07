/* ══ ফ্রন্টএন্ড প্লাস ২ (v89): ফ্ল্যাশ সেল, রেফারেল, প্রশ্ন-উত্তর, অর্ডার পরিবর্তনের অনুরোধ, একসাথে কেনা ══ */
const _pmWho=()=>(typeof currentStaff!=='undefined'&&currentStaff&&currentStaff.name)||DB.adminUser||'মালিক';
const _pmDT=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
/* ── ১. ফ্ল্যাশ সেল ── */
const _flCfg=()=>_spLS('ss_flash',{on:false});
const _fl={sel:new Set(),q:''};
function flStart(){
  const pct=Math.min(90,Math.max(1,+$('flPct').value||0)),hrs=Math.max(0.1,+$('flHrs').value||0);
  if(!_fl.sel.size){toast('কমপক্ষে একটি পণ্য বাছুন','warn');return;}
  if(!pct||!hrs){toast('ছাড় ও সময় দিন','warn');return;}
  let n=0;_fl.sel.forEach(id=>{const p=DB.products.find(x=>x.id===id);if(!p||p.flashOrig)return;p.flashOrig={price:p.price,mrp:p.mrp};if(!(p.mrp>p.price))p.mrp=p.price;p.price=Math.max(1,Math.round(p.price*(100-pct)/100));n++;});
  save(KEYS.products,DB.products);_spSv('ss_flash',{on:true,pct,start:Date.now(),end:Date.now()+hrs*3600000,n});
  try{logActivity('⚡','ফ্ল্যাশ সেল শুরু',n+'টি পণ্য — '+pct+'% ছাড়');}catch(e){}toast('⚡ ফ্ল্যাশ সেল শুরু হয়েছে','success');_fl.sel.clear();asRender('flashsale');try{renderShop();}catch(e){}
}
function flStop(silent){
  let n=0;DB.products.forEach(p=>{if(p.flashOrig){p.price=p.flashOrig.price;if(p.flashOrig.mrp===undefined)delete p.mrp;else p.mrp=p.flashOrig.mrp;delete p.flashOrig;n++;}});
  if(n)save(KEYS.products,DB.products);_spSv('ss_flash',{on:false});const b=$('spFlash');if(b)b.remove();
  if(!silent){try{logActivity('⚡','ফ্ল্যাশ সেল শেষ',n+'টি পণ্যের দাম আগের অবস্থায়');}catch(e){}toast('ফ্ল্যাশ সেল বন্ধ, দাম আগের মতো হয়েছে','success');}
  try{asRender('flashsale');}catch(e){}try{renderShop();}catch(e){}
}
function flTog(id,on){on?_fl.sel.add(id):_fl.sel.delete(id);const c=$('flCnt');if(c)c.textContent=_asBn(_fl.sel.size)+'টি বাছা হয়েছে';}
function flQ(v){_fl.q=v;asRender('flashsale');const i=$('flQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}
const _flLeft=()=>{const c=_flCfg();if(!c.on)return 0;return Math.max(0,c.end-Date.now());};
const _flFmt=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');return _asBn(p(h)+':'+p(m)+':'+p(x));};
function _flRender(box){
  const c=_flCfg();
  if(c.on){const L=DB.products.filter(p=>p.flashOrig);box.innerHTML=`<div class="pf-hero"><b>⚡ ফ্ল্যাশ সেল চলছে — ${_asBn(c.pct)}% ছাড়</b><span>বাকি <b id="flLeft">${_flFmt(_flLeft())}</b> · ${_asBn(L.length)}টি পণ্য</span></div><div class="op-form"><button class="btn btn-danger btn-sm" onclick="confirm2('সেল এখনই বন্ধ করবেন?',()=>flStop())">⏹ এখনই বন্ধ করুন</button></div>
    <div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>আগের দাম</th><th>সেল দাম</th></tr></thead><tbody>${L.map(p=>`<tr><td data-l="পণ্য"><b>${_asE(p.name)}</b></td><td data-l="আগের দাম">${fmt(p.flashOrig.price)}</td><td data-l="সেল দাম"><b>${fmt(p.price)}</b></td></tr>`).join('')}</tbody></table></div><p class="pf-n">সময় শেষে দাম নিজে থেকে আগের অবস্থায় ফিরবে (অ্যাপ খোলা থাকলে বা পরের বার খুললে)। সেলের মধ্যে দাম বদলালে সেল শেষে আগের দামই ফিরবে।</p>`;return;}
  const q=_fl.q.trim().toLowerCase(),L=DB.products.filter(p=>p.active!==false&&p.stock>0&&(!q||p.name.toLowerCase().includes(q))).slice(0,150);
  box.innerHTML=`<div class="op-form"><label class="ro-lb">ছাড় <input id="flPct" type="number" min="1" max="90" value="10" style="width:70px">%</label><label class="ro-lb">সময় <input id="flHrs" type="number" min="0.5" step="0.5" value="24" style="width:80px"> ঘণ্টা</label><input id="flQ" type="search" placeholder="🔍 পণ্য খুঁজুন…" value="${_asE(_fl.q)}" oninput="flQ(this.value)"><span id="flCnt" class="ro-lb">${_asBn(_fl.sel.size)}টি বাছা হয়েছে</span><button class="btn btn-primary btn-sm" onclick="flStart()">⚡ সেল শুরু করুন</button></div>
  <div class="pf-warn">💡 সেল চলার সময় বাছা পণ্যের দাম কমে যাবে (POS-এও)। সময় শেষে আগের দাম ফিরে আসবে এবং ক্রেতারা কাউন্টডাউন দেখবেন।</div>
  <div class="table-wrap"><table class="as-tbl"><thead><tr><th></th><th>পণ্য</th><th>দাম</th><th>স্টক</th></tr></thead><tbody>${L.map(p=>`<tr><td><input type="checkbox" ${_fl.sel.has(p.id)?'checked':''} onchange="flTog('${_asE(p.id)}',this.checked)" aria-label="${_asE(p.name)}"></td><td data-l="পণ্য"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b></td><td data-l="দাম">${fmt(p.price)}</td><td data-l="স্টক">${_asBn(p.stock)}</td></tr>`).join('')}</tbody></table></div>`;
}
asReg({id:'flashsale',icon:'⚡',label:'ফ্ল্যাশ সেল',title:'ফ্ল্যাশ সেল',sub:'সময় ধরে ছাড়ের অফার — ক্রেতারা কাউন্টডাউন দেখবেন',after:'notifyme',render:_flRender});
setInterval(()=>{try{
  const c=_flCfg();if(!c.on){const b=$('spFlash');if(b)b.remove();return;}
  if(Date.now()>=c.end){flStop(true);return;}
  const sp=$('shopPanel');if(sp){let b=$('spFlash');if(!b){b=document.createElement('div');b.id='spFlash';b.className='sp-flash';b.setAttribute('role','timer');sp.prepend(b);}b.innerHTML=`<span>⚡ ফ্ল্যাশ সেল — ${_asBn(c.pct)}% পর্যন্ত ছাড়!</span><b>${_flFmt(_flLeft())}</b>`;}
  const l=$('flLeft');if(l)l.textContent=_flFmt(_flLeft());}catch(e){}},1000);
/* ── ২. রেফারেল ── */
const _rfCfg=()=>Object.assign({on:true,friend:50,referrer:50},_spLS('ss_ref_cfg',{}));
const _rfCode=ph=>'REF'+String(ph||'').replace(/\D/g,'').slice(-5);
function _rfFind(code){code=(code||'').trim().toUpperCase();if(!/^REF\d{5}$/.test(code))return null;return (DB.custUsers||[]).find(x=>_rfCode(x.phone)===code)||null;}
(function(){
  const o=window._spCoupon;if(o)window._spCoupon=function(code){
    const c=o.apply(this,arguments);if(c&&!c.err)return c;const u=_rfFind(code);if(!u)return c;const cfg=_rfCfg();
    if(!cfg.on)return {err:'রেফারেল অফার এখন বন্ধ'};if(!currentCust)return {err:'রেফারেল কোডের জন্য লগইন করুন'};
    if(u.phone===currentCust.phone)return {err:'নিজের কোড নিজে ব্যবহার করা যায় না'};
    if((DB.orders||[]).some(x=>x.custPhone===currentCust.phone&&x.status!=='Cancelled')||(DB.sales||[]).some(s=>s.custPhone===currentCust.phone))return {err:'রেফারেল কোড শুধু প্রথম অর্ডারে চলে'};
    return {code:String(code).trim().toUpperCase(),type:'flat',value:cfg.friend,_ref:u.phone};};
  const c=window._createOnlineOrder;if(c)window._createOnlineOrder=function(){
    const r=c.apply(this,arguments);
    try{if(window._spOn&&r&&/^REF\d{5}$/.test(r.couponCode||'')){const u=_rfFind(r.couponCode),cfg=_rfCfg();if(u&&cfg.referrer>0){DB.loyalty.points[u.phone]=(DB.loyalty.points[u.phone]||0)+cfg.referrer;save(KEYS.loyalty,DB.loyalty);const L=_spLS('ss_ref_log',[]);L.unshift({time:new Date().toISOString(),ref:u.name||u.phone,refPhone:u.phone,friend:r.custName,order:r.id,pts:cfg.referrer,disc:cfg.friend});_spSv('ss_ref_log',L.slice(0,300));addNotif('👥 রেফারেল',(u.name||u.phone)+' এর রেফারে '+r.custName+' অর্ডার করেছেন — '+cfg.referrer+' পয়েন্ট দেওয়া হয়েছে','info');}}}catch(e){console.error(e);}
    return r;};
  const s=window.spRefresh;if(s)window.spRefresh=function(){const r=s.apply(this,arguments);try{spRefBox();}catch(e){console.error(e);}return r;};
})();
function spRefBox(){
  const d=$('spDisc');if(!d)return;let b=$('spRef');const cfg=_rfCfg();
  if(!currentCust||!cfg.on){if(b)b.remove();return;}
  if(!b){b=document.createElement('div');b.id='spRef';b.className='sp-ref';d.appendChild(b);}
  const code=_rfCode(currentCust.phone);if(b.dataset.c===code)return;b.dataset.c=code;
  b.innerHTML=`<span>👥 বন্ধুকে রেফার করুন: কোড <b>${code}</b><br><small>বন্ধু প্রথম অর্ডারে ${fmt(cfg.friend)} ছাড় পাবে, আপনি পাবেন ${cfg.referrer} পয়েন্ট</small></span><button type="button" onclick="spRefShare('${code}')">শেয়ার</button>`;
}
function spRefShare(code){const cfg=_rfCfg(),t=`${DB.settings.name||'আমাদের দোকান'}-এ প্রথম অর্ডারে ${cfg.friend} টাকা ছাড় পেতে কার্টে এই কোড দিন: ${code}`;if(navigator.share){navigator.share({text:t}).catch(()=>{});}else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');}
function rfSave(){_spSv('ss_ref_cfg',{on:$('rfOn').checked,friend:Math.max(0,+$('rfF').value||0),referrer:Math.max(0,+$('rfR').value||0)});toast('সেভ হয়েছে ✅','success');asRender('referral');}
function _rfRender(box){
  const c=_rfCfg(),L=_spLS('ss_ref_log',[]),top={};L.forEach(x=>top[x.ref]=(top[x.ref]||0)+1);
  box.innerHTML=`<div class="op-form"><label class="ro-lb"><input type="checkbox" id="rfOn" ${c.on?'checked':''}> রেফারেল চালু</label><label class="ro-lb">বন্ধুর ছাড় ৳ <input id="rfF" type="number" min="0" value="${c.friend}" style="width:80px"></label><label class="ro-lb">রেফারারের পয়েন্ট <input id="rfR" type="number" min="0" value="${c.referrer}" style="width:80px"></label><button class="btn btn-primary btn-sm" onclick="rfSave()">💾 সেভ</button></div>
  ${asCards([['মোট রেফারেল',_asBn(L.length)+'টি'],['দেওয়া ছাড়',fmt(L.reduce((s,x)=>s+x.disc,0))],['দেওয়া পয়েন্ট',_asBn(L.reduce((s,x)=>s+x.pts,0))],['সেরা রেফারার',_asE(Object.entries(top).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—')]])}
  <div class="pf-warn">💡 প্রতিটি কাস্টমারের কোড: REF + মোবাইলের শেষ ৫ অঙ্ক। শুধু নতুন (আগে অর্ডার না করা) ক্রেতা কার্টে কোডটি দিলে ছাড় পায়।</div>
  ${L.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>সময়</th><th>রেফারার</th><th>বন্ধু</th><th>অর্ডার</th></tr></thead><tbody>${L.slice(0,50).map(x=>`<tr><td data-l="সময়">${_pmDT(x.time)}</td><td data-l="রেফারার">${_asE(x.ref)}</td><td data-l="বন্ধু">${_asE(x.friend)}</td><td data-l="অর্ডার">${_asE(x.order)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">এখনো কোনো রেফারেল হয়নি</div>'}`;
}
asReg({id:'referral',icon:'👥',label:'রেফারেল',title:'রেফারেল',sub:'বন্ধুকে ডাকলে দুজনেই লাভ — অফার ঠিক করুন ও হিসাব দেখুন',after:'flashsale',render:_rfRender});
/* ── ৩. পণ্যের প্রশ্ন-উত্তর ── */
const _qaAll=()=>_spLS('ss_qna',[]);
function spQaDraw(pid){
  const box=$('spQa');if(!box)return;const me=_spVoter(),L=_qaAll().filter(x=>x.pid===pid&&!x.hidden&&(x.a||x.me===me)).slice(0,8);
  box.innerHTML=`<h4>❓ প্রশ্ন ও উত্তর${L.length?' ('+L.length+')':''}</h4>${L.map(x=>`<div class="sp-q"><b>প্রশ্ন:</b> ${_esc(x.q)}<small> — ${_esc(x.name||'ক্রেতা')}</small>${x.a?`<div class="sp-a"><b>উত্তর:</b> ${_esc(x.a)}</div>`:'<div class="sp-a wait">⏳ উত্তরের অপেক্ষায়</div>'}</div>`).join('')}
  <form class="sp-qf" onsubmit="event.preventDefault();spQaAsk('${_esc(pid)}')"><input id="spQin" maxlength="200" placeholder="পণ্য নিয়ে কিছু জানতে চান?" aria-label="প্রশ্ন"><button type="submit">জিজ্ঞেস করুন</button></form>`;
}
function spQaAsk(pid){const v=($('spQin').value||'').trim();if(v.length<5){toast('প্রশ্নটি একটু বিস্তারিত লিখুন','warn');return;}const L=_qaAll();L.unshift({id:'qa'+Date.now().toString(36),pid,q:v,name:(currentCust&&currentCust.name)||'অতিথি',me:_spVoter(),time:new Date().toISOString(),a:'',hidden:false});_spSv('ss_qna',L.slice(0,500));const p=DB.products.find(x=>x.id===pid);try{addNotif('❓ নতুন প্রশ্ন',(p?p.name:'')+': '+v,'info');}catch(e){}toast('প্রশ্ন পাঠানো হয়েছে ✅','success');spQaDraw(pid);}
function qaAns(id){const t=$('qa_'+id);if(!t||!t.value.trim()){toast('উত্তর লিখুন','warn');return;}const L=_qaAll(),q=L.find(x=>x.id===id);if(!q)return;q.a=t.value.trim();q.aTime=new Date().toISOString();q.by=_pmWho();_spSv('ss_qna',L);toast('উত্তর সেভ হয়েছে ✅','success');asRender('qna');}
function qaHide(id){const L=_qaAll(),q=L.find(x=>x.id===id);if(!q)return;q.hidden=!q.hidden;_spSv('ss_qna',L);asRender('qna');}
function qaDel(id){confirm2('প্রশ্নটি মুছবেন?',()=>{_spSv('ss_qna',_qaAll().filter(x=>x.id!==id));asRender('qna');});}
function _qaRender(box){
  const L=_qaAll(),un=L.filter(x=>!x.a&&!x.hidden),done=L.filter(x=>x.a||x.hidden),pn=id=>(DB.products.find(p=>p.id===id)||{name:'(মুছে গেছে)'}).name;
  const card=x=>`<div class="po-card"><div class="po-h"><b>${_asE(pn(x.pid))}</b><span class="ro-b ${x.hidden?'na':x.a?'ok':'warn'}">${x.hidden?'লুকানো':x.a?'উত্তর দেওয়া':'নতুন'}</span></div><p style="margin:6px 0"><b>${_asE(x.name)}:</b> ${_asE(x.q)} <small>${_pmDT(x.time)}</small></p>${x.a&&!x.hidden?`<p style="margin:6px 0;color:var(--text2)">↳ ${_asE(x.a)}</p>`:''}<div class="po-f" style="gap:8px;flex-wrap:wrap">${x.a?'':`<input id="qa_${x.id}" placeholder="উত্তর লিখুন…" style="flex:1 1 200px;height:38px"><button class="btn btn-primary btn-sm" onclick="qaAns('${x.id}')">উত্তর দিন</button>`}<span class="as-act"><button class="btn btn-ghost btn-sm" onclick="qaHide('${x.id}')">${x.hidden?'দেখান':'লুকান'}</button><button class="btn btn-ghost btn-sm" onclick="qaDel('${x.id}')">🗑</button></span></div></div>`;
  box.innerHTML=`${asCards([['উত্তরের অপেক্ষায়',_asBn(un.length)+'টি',un.length?'bad':''],['উত্তর দেওয়া',_asBn(L.filter(x=>x.a).length)+'টি'],['মোট প্রশ্ন',_asBn(L.length)+'টি']])}${un.map(card).join('')}${done.length?`<h4 class="st-h">আগের প্রশ্ন</h4>${done.slice(0,30).map(card).join('')}`:''}${L.length?'':'<div class="sr-empty">এখনো কেউ প্রশ্ন করেনি</div>'}`;
}
asReg({id:'qna',icon:'❓',label:'ক্রেতার প্রশ্ন',title:'ক্রেতার প্রশ্ন',sub:'পণ্য নিয়ে ক্রেতাদের প্রশ্নের উত্তর দিন — উত্তর পণ্যের পেজে দেখাবে',after:'referral',render:_qaRender});
/* ── ৪. অর্ডার বাতিল/ঠিকানা বদলের অনুরোধ ── */
const _orAll=()=>_spLS('ss_order_req',[]);
const _orCan=o=>!['Delivered','Cancelled'].includes(o.status)&&(!o.courierStatus||['Pending','Confirmed'].includes(o.courierStatus));
(function(){const o=window.showMyOrders;if(!o)return;window.showMyOrders=function(){const r=o.apply(this,arguments);try{spOrdBtns();}catch(e){console.error(e);}return r;};})();
function spOrdBtns(){
  const R=_orAll();document.querySelectorAll('.order-history-item').forEach(el=>{
    const id=(el.querySelector('.oh-id')||{}).textContent,od=DB.orders.find(x=>x.id===id);if(!od||el.querySelector('.sp-oreq'))return;
    const mine=R.filter(x=>x.oid===id).sort((a,b)=>new Date(b.time)-new Date(a.time))[0];let h='';
    if(mine&&mine.st==='pending')h=`<span class="sp-or-st">⏳ ${mine.type==='cancel'?'বাতিলের':'ঠিকানা বদলের'} অনুরোধ অপেক্ষায়</span>`;
    else{if(mine)h=`<span class="sp-or-st ${mine.st}">${mine.st==='ok'?'✅ অনুরোধ মঞ্জুর':'❌ অনুরোধ নাকচ'}</span>`;if(_orCan(od))h+=`<button type="button" onclick="spReqOpen('${_esc(id)}','addr')">✏️ ঠিকানা বদলান</button><button type="button" class="d" onclick="spReqOpen('${_esc(id)}','cancel')">❌ বাতিলের অনুরোধ</button>`;}
    if(h)el.insertAdjacentHTML('beforeend',`<div class="sp-oreq">${h}</div>`);});
}
function spReqOpen(oid,type){const o=DB.orders.find(x=>x.id===oid);if(!o)return;
  openModal(type==='cancel'?'❌ অর্ডার বাতিলের অনুরোধ':'✏️ ঠিকানা বদলান',`<p style="margin:0 0 10px;color:var(--text2)">অর্ডার <b>${_esc(oid)}</b>। দোকান অনুরোধটি দেখে নিশ্চিত করবে (পাঠানোর আগে হলে মঞ্জুর হবে)।</p>${type==='cancel'?'<textarea id="spReqT" rows="3" style="width:100%" placeholder="বাতিলের কারণ (ঐচ্ছিক)"></textarea>':`<textarea id="spReqT" rows="3" style="width:100%" placeholder="নতুন পুরো ঠিকানা">${_esc(o.address||'')}</textarea>`}`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="spReqSend('${_esc(oid)}','${type}')">অনুরোধ পাঠান</button>`);}
function spReqSend(oid,type){const o=DB.orders.find(x=>x.id===oid),v=($('spReqT').value||'').trim();if(!o)return;if(type==='addr'&&v.length<6){toast('পুরো ঠিকানা লিখুন','warn');return;}
  const L=_orAll();L.unshift({id:'rq'+Date.now().toString(36),oid,type,addr:type==='addr'?v:'',reason:type==='cancel'?v:'',time:new Date().toISOString(),st:'pending',cust:o.custName,phone:o.custPhone});_spSv('ss_order_req',L);
  try{addNotif(type==='cancel'?'❌ বাতিলের অনুরোধ':'✏️ ঠিকানা বদলের অনুরোধ',oid+' — '+o.custName,'order');}catch(e){}closeModal();toast('অনুরোধ পাঠানো হয়েছে ✅','success');}
function orqDo(id,ok){
  const L=_orAll(),r=L.find(x=>x.id===id),o=r&&DB.orders.find(x=>x.id===r.oid);if(!r)return;
  if(ok&&o){
    if(r.type==='cancel'){if(o.status==='Delivered'||o.status==='Cancelled'){toast('এই অর্ডার আর বাতিল করা যাবে না','warn');return;}
      (o.items||[]).forEach(it=>{if(it.bundle)it.bundle.forEach(b=>{const p=DB.products.find(x=>x.id===b.id);if(p)p.stock+=b.qty*it.qty;});else{const p=DB.products.find(x=>x.id===it.productId);if(p)p.stock+=it.qty;}});
      o.status='Cancelled';if(o.pointsUsed&&o.custPhone){DB.loyalty.points[o.custPhone]=(DB.loyalty.points[o.custPhone]||0)+o.pointsUsed;save(KEYS.loyalty,DB.loyalty);}
      try{if(typeof syncCourierWithStatus==='function')syncCourierWithStatus(o);}catch(e){}save(KEYS.products,DB.products);}
    else{o.address=r.addr;o.custAddr=r.addr;(o.courierHistory=o.courierHistory||[]).push({status:o.courierStatus||'Pending',time:new Date().toISOString(),note:'ঠিকানা বদলানো হয়েছে',by:_pmWho()});}
    save(KEYS.orders,DB.orders);try{logActivity(r.type==='cancel'?'❌':'✏️','অর্ডার অনুরোধ মঞ্জুর',r.oid);}catch(e){}
  }
  r.st=ok?'ok':'no';_spSv('ss_order_req',L);toast(ok?'মঞ্জুর করা হয়েছে ✅':'নাকচ করা হয়েছে','success');asRender('orderreq');
}
function _orqRender(box){
  const L=_orAll(),p=L.filter(x=>x.st==='pending');
  const card=x=>{const o=DB.orders.find(q=>q.id===x.oid);return `<div class="po-card"><div class="po-h"><b>${_asE(x.oid)} — ${_asE(x.cust||'')}</b><span class="ro-b ${x.type==='cancel'?'bad':'warn'}">${x.type==='cancel'?'বাতিল':'ঠিকানা বদল'}</span></div><p style="margin:6px 0">${x.type==='cancel'?(x.reason?'কারণ: '+_asE(x.reason):'কারণ দেননি'):'নতুন ঠিকানা: '+_asE(x.addr)+(o?'<br><small>আগের: '+_asE(o.address||'—')+'</small>':'')} <small>${_pmDT(x.time)}${o?' · স্ট্যাটাস: '+_asE(o.status):''}</small></p>${x.st==='pending'?`<div class="po-f"><span class="as-act"><button class="btn btn-primary btn-sm" onclick="orqDo('${x.id}',true)">✓ মঞ্জুর</button><button class="btn btn-ghost btn-sm" onclick="orqDo('${x.id}',false)">✕ নাকচ</button></span></div>`:`<span class="ro-b ${x.st==='ok'?'ok':'na'}">${x.st==='ok'?'মঞ্জুর হয়েছে':'নাকচ হয়েছে'}</span>`}</div>`;};
  box.innerHTML=`${asCards([['অপেক্ষায়',_asBn(p.length)+'টি',p.length?'bad':''],['মোট অনুরোধ',_asBn(L.length)+'টি']])}${p.map(card).join('')||'<div class="sr-empty">কোনো অপেক্ষারত অনুরোধ নেই 🎉</div>'}${L.length>p.length?`<h4 class="st-h">আগের অনুরোধ</h4>${L.filter(x=>x.st!=='pending').slice(0,20).map(card).join('')}`:''}`;
}
asReg({id:'orderreq',icon:'📝',label:'অর্ডার অনুরোধ',title:'অর্ডার বাতিল/বদলের অনুরোধ',sub:'ক্রেতার ঠিকানা বদল ও বাতিলের অনুরোধ মঞ্জুর বা নাকচ করুন',after:'qna',render:_orqRender});
/* ── ৫. একসাথে কেনা সাজেশন ── */
let _fbtC={n:-1,m:{}};
function _fbtMap(){const A=[...(DB.sales||[]),...(DB.orders||[])];if(_fbtC.n===A.length)return _fbtC.m;const m={};A.forEach(s=>{if(s.status==='Cancelled')return;const ids=[...new Set((s.items||[]).map(i=>i.productId).filter(x=>x&&!String(x).startsWith('bundle_')))];ids.forEach(a=>ids.forEach(b=>{if(a!==b){(m[a]=m[a]||{})[b]=(m[a][b]||0)+1;}}));});_fbtC={n:A.length,m};return m;}
function _fbt(pids,n){const m=_fbtMap(),sc={};pids.forEach(a=>Object.entries(m[a]||{}).forEach(([b,c])=>{if(!pids.includes(b))sc[b]=(sc[b]||0)+c;}));return Object.entries(sc).sort((a,b)=>b[1]-a[1]).map(([id])=>DB.products.find(p=>p.id===id)).filter(p=>p&&shopVisible(p)&&p.stock>0).slice(0,n);}
function _fbtCards(L){return L.map(p=>`<div class="sp-fb"><span class="sp-fi">${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:_esc(p.icon||'📦')}</span><span class="sp-fn">${_esc(p.name)}<b>${_money(p.price)}</b></span><button type="button" data-id="${_esc(p.id)}" onclick="spFbAdd(this.dataset.id)" aria-label="${_esc(p.name)} কার্টে নিন">＋</button></div>`).join('');}
function spFbAdd(id){const p=DB.products.find(x=>x.id===id);if(!p)return;if(typeof hasVariants==='function'&&hasVariants(p)){openProductQuickView(id);return;}addToCart(id);}
(function(){
  const q=window.openProductQuickView;if(q)window.openProductQuickView=function(pid){
    const r=q.apply(this,arguments);
    try{const info=document.querySelector('#modalBox .pv-info');if(info&&!$('spQa')){const f=_fbt([pid],3);
      info.insertAdjacentHTML('beforeend',(f.length?`<section class="sp-fbt"><h4>🛍️ একসাথে কেনেন অনেকে</h4>${_fbtCards(f)}</section>`:'')+'<section class="sp-qa" id="spQa"></section>');spQaDraw(pid);}}catch(e){console.error(e);}
    return r;};
  const u=window.updateCartUI;if(u)window.updateCartUI=function(){const r=u.apply(this,arguments);try{spFbtCart();}catch(e){console.error(e);}return r;};
})();
function spFbtCart(){
  const host=$('cartItemsList');if(!host)return;let b=$('spFbtC');
  const f=cart.length?_fbt([...new Set(cart.map(i=>i.productId))],3):[];
  if(!f.length){if(b)b.remove();return;}
  if(!b){b=document.createElement('div');b.id='spFbtC';b.className='sp-fbt';host.after(b);}
  const h='<h4>🛍️ একসাথে কেনেন অনেকে</h4>'+_fbtCards(f);if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;}
}
setTimeout(()=>{try{asInit();}catch(e){}},3200);
