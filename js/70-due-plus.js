/* ══ বাকি / Due প্লাস (v55) ══ */
const _dxLS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const _dx={view:localStorage.getItem('ss_due_view')||'bills',f:'',promise:_dxLS('ss_due_promise',{})};
const _dxKey=s=>s.custPhone||s.custName||'—';
const _dxDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return localDate(d);};
const _dxSaveP=()=>{try{localStorage.setItem('ss_due_promise',JSON.stringify(_dx.promise))}catch(e){}};
const _dxEn=()=>window.LANG==='en';
function _dxGroups(){
  const by={};
  getDueSales().forEach(s=>{
    const k=_dxKey(s),g=by[k]=by[k]||{k,name:s.custName||'—',phone:s.custPhone||'',due:0,bills:[],oldest:Date.now()};
    g.due+=s.dueAmount;g.bills.push(s);g.oldest=Math.min(g.oldest,new Date(s.time).getTime());
  });
  return Object.values(by).map(g=>(g.age=Math.floor((Date.now()-g.oldest)/86400000),g));
}
function _dxCollected(){
  const t=today(),m=t.slice(0,7);let d=0,mo=0;
  DB.sales.forEach(s=>(s.dueHistory||[]).forEach(h=>{if(!(h.amount>0))return;const x=localDate(new Date(h.time));if(x===t)d+=h.amount;if(x.slice(0,7)===m)mo+=h.amount;}));
  return {d,mo};
}
function _dxPStat(){
  const t=today();let due=0,over=0;
  _dxGroups().forEach(g=>{const p=_dx.promise[g.k];if(!p)return;if(p.d===t)due++;else if(p.d<t)over++;});
  return {due,over};
}
function dxView(v){_dx.view=v;localStorage.setItem('ss_due_view',v);renderDuePage();}
function dxF(f){_dx.f=_dx.f===f?'':f;renderDuePage();}
function _dxPass(s){
  const p=_dx.promise[_dxKey(s)],t=today();
  if(_dx.f==='promise') return !!p&&p.d>=t;
  if(_dx.f==='overdue') return !!p&&p.d<t;
  if(_dx.f==='nophone') return !s.custPhone;
  if(_dx.f==='big') return s.dueAmount>=1000;
  return true;
}
function _dxBar(){
  const page=$('page-due');if(!page) return;
  let w=$('dxBar');
  if(!w){w=document.createElement('div');w.id='dxBar';w.className='dx-bar';const a=$('dmBar')||$('dueStats');a.insertAdjacentElement('afterend',w);}
  const c=_dxCollected(),p=_dxPStat(),en=_dxEn();
  const chip=(k,l)=>`<button type="button" class="${_dx.f===k?'on':''}" aria-pressed="${_dx.f===k}" onclick="dxF('${k}')">${l}</button>`;
  w.innerHTML=`<div class="dx-sum"><span>💵 আজ আদায় <b data-no-i18n>${fmt(c.d)}</b></span><span>📅 এ মাসে আদায় <b data-no-i18n>${fmt(c.mo)}</b></span><span>🤝 আজ প্রতিশ্রুতি <b>${p.due}</b></span><span class="${p.over?'bad':''}">⏰ প্রতিশ্রুতি পেরিয়েছে <b>${p.over}</b></span></div>
  <div class="dx-row"><div class="pp-view" role="group" aria-label="${en?'View':'ভিউ'}"><button type="button" class="${_dx.view==='bills'?'on':''}" onclick="dxView('bills')" title="${en?'Bills':'বিল অনুযায়ী'}" aria-label="${en?'Bills':'বিল অনুযায়ী'}">🧾</button><button type="button" class="${_dx.view==='cust'?'on':''}" onclick="dxView('cust')" title="${en?'Customers':'কাস্টমার অনুযায়ী'}" aria-label="${en?'Customers':'কাস্টমার অনুযায়ী'}">👥</button></div>
  <div class="ac-chips">${chip('promise','🤝 প্রতিশ্রুতি আছে')}${chip('overdue','⏰ প্রতিশ্রুতি পেরিয়েছে')}${chip('big','৳১০০০+ বাকি')}${chip('nophone','📵 ফোন নেই')}</div>
  <button class="btn btn-ghost btn-sm" onclick="dxExportCust()">📥 কাস্টমার সারাংশ</button></div>`;
}
function _dxRows(){
  const body=$('dueTableBody'),tw=$('page-due').querySelector('.table-wrap');
  body.querySelectorAll('tr[data-dm]').forEach(tr=>{
    const m=tr.innerHTML.match(/(?:viewDueHistory|openCollectDueModal)\('([^']+)'/);if(!m)return;
    const s=DB.sales.find(x=>x.id===m[1]);if(!s)return;
    const p=_dx.promise[_dxKey(s)];
    if(s.dueAmount>0&&p&&!tr.querySelector('.dx-pr')){
      const over=p.d<today();
      tr.children[6].insertAdjacentHTML('beforeend',`<div class="dx-pr ${over?'bad':''}" data-no-i18n title="${_esc(p.n||'')}">🤝 ${_esc(p.d)}</div>`);
    }
    if(tr.style.display!=='none'&&!_dxPass(s)) tr.style.display='none';
    if(s.dueAmount>0&&!tr.querySelector('.dx-pbtn')){
      const act=tr.lastElementChild,menu=act.querySelector('.pm-menu');
      if(menu){menu.insertAdjacentHTML('afterbegin',`<button class="btn dx-pbtn" role="menuitem" onclick="dxPromise('${_esc(_dxKey(s)).replace(/'/g,"\\'")}')">🤝 প্রতিশ্রুতির তারিখ</button><button class="btn" role="menuitem" onclick="dxCollectAll('${_esc(_dxKey(s)).replace(/'/g,"\\'")}')">💰 কাস্টমারের সব বাকি আদায়</button>`);}
    }
  });
  tw.style.display=_dx.view==='cust'?'none':'';
}
function _dxCust(){
  let c=$('dxCust');
  if(!c){c=document.createElement('div');c.id='dxCust';c.className='dx-cust';$('page-due').querySelector('.table-wrap').insertAdjacentElement('afterend',c);}
  if(_dx.view!=='cust'){c.style.display='none';return;}
  c.style.display='';
  const q=($('dueSearch')||{value:''}).value.toLowerCase(),t=today(),en=_dxEn();
  let L=_dxGroups().filter(g=>(g.name.toLowerCase().includes(q)||g.phone.includes(q)));
  if(_dx.f==='promise')L=L.filter(g=>_dx.promise[g.k]&&_dx.promise[g.k].d>=t);
  else if(_dx.f==='overdue')L=L.filter(g=>_dx.promise[g.k]&&_dx.promise[g.k].d<t);
  else if(_dx.f==='nophone')L=L.filter(g=>!g.phone);
  else if(_dx.f==='big')L=L.filter(g=>g.due>=1000);
  const sort=(typeof _dm!=='undefined'&&_dm.sort)||'';
  L.sort(sort==='old'?(a,b)=>b.age-a.age:(a,b)=>b.due-a.due);
  c.innerHTML=L.length?L.map(g=>{
    const p=_dx.promise[g.k],ac=g.age>30?'old':g.age>15?'mid':'fresh',k=_esc(g.k).replace(/'/g,"\\'");
    return `<div class="dx-card ac-${ac}"><div class="dx-h"><b data-no-i18n>${_esc(g.name)}</b><span class="dx-amt" data-no-i18n>${fmt(g.due)}</span></div>
    <div class="dx-m" data-no-i18n>${g.phone?_esc(g.phone)+' · ':''}${g.bills.length} ${en?'bills':'টি বিল'} · ${g.age} ${en?'days':'দিন'}</div>
    ${p?`<div class="dx-pr ${p.d<t?'bad':''}" data-no-i18n>🤝 ${_esc(p.d)}${p.n?' — '+_esc(p.n):''}</div>`:''}
    <div class="dx-b"><button class="btn btn-success btn-sm" onclick="dxCollectAll('${k}')">💰 আদায়</button><button class="btn btn-ghost btn-sm" onclick="dxPromise('${k}')">🤝 প্রতিশ্রুতি</button>${g.phone?`<button class="btn btn-whatsapp btn-sm" onclick="sendWhatsAppToCustomer('${_esc(g.phone)}','${_esc(g.name).replace(/'/g,"\\'")}','due')" aria-label="WhatsApp">📱</button><button class="btn btn-ghost btn-sm" onclick="showCustomerDueStatement('${_esc(g.phone)}','${_esc(g.name).replace(/'/g,"\\'")}')" aria-label="Statement">📄</button>`:''}</div></div>`;}).join('')
  :'<div class="dx-empty">কোনো বাকিদার নেই ✅</div>';
}
function dxPromise(k){
  const p=_dx.promise[k]||{};
  openModal('🤝 পরিশোধের প্রতিশ্রুতি',`<div class="form-group"><label>কাস্টমার</label><input value="${_esc(k)}" disabled data-no-i18n></div>
  <div class="form-group"><label>কবে দেবেন *</label><input type="date" id="dxPd" value="${_esc(p.d||_dxDays(7))}" min="${today()}"></div>
  <div class="dx-quick">${[[1,'কাল'],[3,'৩ দিন'],[7,'৭ দিন'],[15,'১৫ দিন'],[30,'৩০ দিন']].map(([n,l])=>`<button type="button" class="btn btn-ghost btn-sm" onclick="$('dxPd').value=_dxDays(${n})">${l}</button>`).join('')}</div>
  <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="dxPn" value="${_esc(p.n||'')}" placeholder="যেমন: বেতন পেলে দেবেন"></div>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>${p.d?`<button class="btn btn-danger" onclick="dxPromiseSave('${_esc(k).replace(/'/g,"\\'")}',true)">মুছুন</button>`:''}<button class="btn btn-success" onclick="dxPromiseSave('${_esc(k).replace(/'/g,"\\'")}')">সংরক্ষণ</button>`);
}
function dxPromiseSave(k,clear){
  if(clear){delete _dx.promise[k];}
  else{const d=$('dxPd').value;if(!d){toast('তারিখ দিন','warn');return;}_dx.promise[k]={d,n:$('dxPn').value.trim()};}
  _dxSaveP();closeModal();renderDuePage();toast(clear?'প্রতিশ্রুতি মুছেছে':'🤝 প্রতিশ্রুতি সংরক্ষিত');
}
const _DX_PAY=[['cash','নগদ'],['bkash','বিকাশ'],['nagad','নগদ (Nagad)'],['card','কার্ড'],['bank','ব্যাংক']];
function dxCollectAll(k){
  const bills=getDueSales().filter(s=>_dxKey(s)===k).sort((a,b)=>new Date(a.time)-new Date(b.time));
  if(!bills.length){toast('বাকি নেই','warn');return;}
  const tot=bills.reduce((s,x)=>s+x.dueAmount,0);
  openModal('💰 একসাথে বাকি আদায়',`<div class="dx-box"><b data-no-i18n>${_esc(bills[0].custName||k)}</b><span>${bills.length}টি বিল · মোট বাকি <b data-no-i18n>${fmt(tot)}</b></span></div>
  <div class="form-group"><label>আদায়ের পরিমাণ (৳) *</label><input id="dxAmt" type="number" min="0" max="${tot}" value="${tot.toFixed(2)}" style="font-size:18px;font-weight:700;text-align:center"></div>
  <div class="dx-quick">${[['সবটা',1],['অর্ধেক',.5],['এক-চতুর্থাংশ',.25]].map(([l,f])=>`<button type="button" class="btn btn-ghost btn-sm" onclick="$('dxAmt').value=(${tot}*${f}).toFixed(2)">${l}</button>`).join('')}</div>
  <div class="form-group"><label>মাধ্যম</label><select id="dxMeth">${_DX_PAY.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>
  <div class="form-group"><label>নোট (ঐচ্ছিক)</label><input id="dxNote"></div>
  <p class="dx-hint">পুরনো বিল আগে পরিশোধ হবে।</p>`,
  `<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-success" onclick="dxCollectDo('${_esc(k).replace(/'/g,"\\'")}')">✅ আদায় নিশ্চিত করুন</button>`);
}
function dxCollectDo(k){
  const bills=getDueSales().filter(s=>_dxKey(s)===k).sort((a,b)=>new Date(a.time)-new Date(b.time));
  const tot=bills.reduce((s,x)=>s+x.dueAmount,0),amt=parseFloat($('dxAmt').value);
  if(isNaN(amt)||amt<=0||amt>tot+.001){toast('সঠিক পরিমাণ দিন (সর্বোচ্চ '+fmt(tot)+')','warn');return;}
  const meth=$('dxMeth').value,note=$('dxNote').value.trim()||'একসাথে আদায়',by=currentStaff?currentStaff.name:(DB.adminUser||'Owner');
  let left=amt,n=0;
  for(const s of bills){if(left<=0)break;const a=Math.min(left,s.dueAmount);
    s.paidAmount=(s.paidAmount||0)+a;s.dueAmount=Math.max(0,+(s.dueAmount-a).toFixed(2));left=+(left-a).toFixed(2);
    (s.dueHistory=s.dueHistory||[]).push({amount:a,time:new Date().toISOString(),note,method:meth,by});n++;}
  save(KEYS.sales,DB.sales);
  const rem=tot-amt;if(rem<=0.001&&_dx.promise[k]){delete _dx.promise[k];_dxSaveP();}
  closeModal();
  addNotif('💰 বাকি আদায়',`${bills[0].custName} থেকে ${fmt(amt)} আদায় (${n}টি বিল)${rem>0.001?` — বাকি ${fmt(rem)}`:' — সম্পূর্ণ পরিশোধিত ✅'}`,'sale');
  logActivity('💰','বাকি আদায়',`${bills[0].custName} — ${fmt(amt)}`);
  toast(rem>0.001?`✅ ${fmt(amt)} আদায় — বাকি ${fmt(rem)}`:'✅ সম্পূর্ণ পরিশোধিত!');
  realtimeUpdate();renderDuePage();
}
function dxExportCust(){
  const L=_dxGroups().sort((a,b)=>b.due-a.due);if(!L.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['কাস্টমার','ফোন','বিল সংখ্যা','মোট বাকি','সবচেয়ে পুরনো (দিন)','প্রতিশ্রুতির তারিখ']];
  L.forEach(g=>rows.push([g.name,g.phone,g.bills.length,g.due.toFixed(2),g.age,(_dx.promise[g.k]||{}).d||'']));
  _exportRows(rows,{file:`Due-customers-${today()}`,title:'কাস্টমার অনুযায়ী বাকি',sum:['মোট বাকি']});
}
/* collect modal: method + quick amounts */
(function(){const o=window.openCollectDueModal;window.openCollectDueModal=function(id){const r=o.apply(this,arguments);try{
  const s=DB.sales.find(x=>x.id===id),inp=$('dc_amount');if(!s||!inp)return r;
  inp.parentNode.insertAdjacentHTML('afterend',`<div class="dx-quick">${[['সবটা',1],['অর্ধেক',.5],['এক-চতুর্থাংশ',.25]].map(([l,f])=>`<button type="button" class="btn btn-ghost btn-sm" onclick="$('dc_amount').value=(${s.dueAmount}*${f}).toFixed(2)">${l}</button>`).join('')}</div><div class="form-group"><label>মাধ্যম</label><select id="dc_meth">${_DX_PAY.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>`);
}catch(e){console.error(e)}return r;};})();
(function(){const o=window.collectDuePayment;window.collectDuePayment=function(id){const m=($('dc_meth')||{}).value,s0=DB.sales.find(x=>x.id===id),n0=s0&&s0.dueHistory?s0.dueHistory.length:0;
  const patch=()=>{const s=DB.sales.find(x=>x.id===id);if(!s||!s.dueHistory||s.dueHistory.length<=n0)return false;if(m)s.dueHistory[s.dueHistory.length-1].method=m;return s;};
  const og=window.realtimeUpdate;let done=false;
  window.realtimeUpdate=function(){if(!done){done=true;try{if(patch())save(KEYS.sales,DB.sales);}catch(e){}}return og.apply(this,arguments);};
  let r;try{r=o.apply(this,arguments);}finally{window.realtimeUpdate=og;}
  try{const s=patch();if(s&&!done)save(KEYS.sales,DB.sales);
  if(s&&s.dueAmount<=0&&_dx.promise[_dxKey(s)]&&!getDueSales().some(x=>_dxKey(x)===_dxKey(s))){delete _dx.promise[_dxKey(s)];_dxSaveP();renderDuePage();}}catch(e){console.error(e)}return r;};})();
/* history modal: show method */
(function(){const o=window.viewDueHistory;window.viewDueHistory=function(id){const r=o.apply(this,arguments);try{
  const s=DB.sales.find(x=>x.id===id);if(!s)return r;const L={};_DX_PAY.forEach(([v,l])=>L[v]=l);
  [...document.querySelectorAll('#modalBody > div')].filter(d=>d.style.justifyContent==='space-between'&&d.style.alignItems==='center').forEach((d,i)=>{const h=(s.dueHistory||[])[i];if(h&&h.method){const sm=d.querySelector('div div:nth-child(2)');if(sm)sm.textContent+=' · '+(L[h.method]||h.method);}});
}catch(e){console.error(e)}return r;};})();
(function(){const o=window.renderDuePage;window.renderDuePage=function(){const r=o.apply(this,arguments);try{_dxBar();_dxRows();_dxCust();}catch(e){console.error(e)}return r;};})();
