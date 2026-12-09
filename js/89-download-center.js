/* ══ ডাউনলোড সেন্টার (v74) — যখন যেটা দরকার Excel / CSV ══ */
const _dcLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _dcSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _dcE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _dc={range:'all',from:'',to:'',fmt:'xlsx',sel:new Set()};
const _dcN=v=>+(+v||0).toFixed(2);
const _dcCat=id=>{const c=DB.cats.find(x=>x.id===id);return c?c.name:'';};
function _dcRangeOk(d){
  if(_dc.range==='all'||!d)return true;const t=today();let a='',b='';
  if(_dc.range==='today')a=b=t;
  else if(_dc.range==='7'||_dc.range==='30'){const x=new Date();x.setDate(x.getDate()-(+_dc.range-1));a=localDate(x.toISOString());b=t;}
  else if(_dc.range==='month'){a=localMonth()+'-01';b=t;}
  else{a=_dc.from;b=_dc.to;}
  return (!a||d>=a)&&(!b||d<=b);
}
/* ডেটাসেট: key → {name, icon, dated, build()→rows, sum} */
const _DC_SETS=[
 {k:'products',n:'পণ্য তালিকা',i:'📦',d:'সব পণ্য — দাম, স্টক, বারকোড',build:()=>[['নাম','ক্যাটাগরি','ব্র্যান্ড','বারকোড','একক','ক্রয়দাম','বিক্রয়দাম','MRP','স্টক','স্টক মূল্য']].concat(DB.products.map(p=>[p.name,_dcCat(p.cat),p.brand||'',p.barcode||'',p.unit||'',_dcN(p.cost),_dcN(p.price),_dcN(p.mrp),+p.stock||0,_dcN((+p.cost||0)*(+p.stock||0))])),sum:['স্টক','স্টক মূল্য']},
 {k:'lowstock',n:'কম স্টক পণ্য',i:'⚠️',d:'রিঅর্ডার দরকার এমন পণ্য',build:()=>[['নাম','ক্যাটাগরি','স্টক','একক','সরবরাহকারী']].concat(DB.products.filter(p=>typeof isLowOrOutStock==='function'?isLowOrOutStock(p):(+p.stock||0)<=5).map(p=>[p.name,_dcCat(p.cat),+p.stock||0,p.unit||'',p.supplier||'']))},
 {k:'sales',n:'বিক্রয় (বিল)',i:'🧾',dated:1,d:'সব বিল ও পেমেন্ট',build:()=>[['বিল ID','তারিখ','কাস্টমার','ফোন','পেমেন্ট','ধরন','সাবটোটাল','ছাড়','ট্যাক্স','মোট','বাকি']].concat(DB.sales.filter(s=>_dcRangeOk(localDate(s.time))).map(s=>[s.id,localDate(s.time),s.custName||'সাধারণ কাস্টমার',s.custPhone||'',s.payment||'',s.type==='online'?'অনলাইন':'দোকান',_dcN(s.subtotal),_dcN(s.discount),_dcN(s.tax),_dcN(s.total),_dcN(s.dueAmount)])),sum:['মোট','বাকি','ছাড়']},
 {k:'items',n:'বিক্রিত পণ্যের লাইন',i:'🛍️',dated:1,d:'প্রতিটি বিলের পণ্যভিত্তিক সারি',build:()=>{const r=[['বিল ID','তারিখ','পণ্য','পরিমাণ','একক দাম','মোট']];DB.sales.filter(s=>_dcRangeOk(localDate(s.time))).forEach(s=>(s.items||[]).forEach(it=>r.push([s.id,localDate(s.time),it.name||'',+it.qty||0,_dcN(it.price),_dcN((+it.price||0)*(+it.qty||0))])));return r;},sum:['পরিমাণ','মোট']},
 {k:'orders',n:'অনলাইন অর্ডার',i:'🚚',dated:1,d:'অর্ডার, স্ট্যাটাস, কুরিয়ার',build:()=>[['অর্ডার ID','তারিখ','কাস্টমার','ফোন','ঠিকানা','পেমেন্ট','স্ট্যাটাস','মোট']].concat(DB.orders.filter(o=>_dcRangeOk(localDate(o.time))).map(o=>[o.id,localDate(o.time),o.custName||'',o.custPhone||'',o.custAddr||o.addr||'',o.payment||'',o.status||'',_dcN(o.total)])),sum:['মোট']},
 {k:'due',n:'বাকি তালিকা',i:'📒',dated:1,d:'যাদের কাছে টাকা পাওনা',build:()=>[['বিল ID','তারিখ','কাস্টমার','ফোন','মোট বিল','বাকি']].concat(DB.sales.filter(s=>(+s.dueAmount||0)>0&&_dcRangeOk(localDate(s.time))).map(s=>[s.id,localDate(s.time),s.custName||'',s.custPhone||'',_dcN(s.total),_dcN(s.dueAmount)])),sum:['মোট বিল','বাকি']},
 {k:'customers',n:'কাস্টমার (অ্যাকাউন্ট)',i:'👥',dated:0,d:'নিবন্ধিত ক্রেতা — ফোন, ইমেইল',build:()=>[['নাম','ফোন','ইমেইল','ঠিকানা','যোগদান','শেষ লগইন']].concat(DB.custUsers.map(u=>[u.name,u.phone||'',u.email||'',u.addr||'',u.joinDate?localDate(u.joinDate):'',u.lastLogin?localDate(u.lastLogin):'']))},
 {k:'expenses',n:'খরচ',i:'💸',dated:1,d:'খরচের তালিকা ও ক্যাটাগরি',build:()=>[['তারিখ','ক্যাটাগরি','শিরোনাম','পরিমাণ','নোট']].concat((DB.expenses||[]).filter(e=>_dcRangeOk(e.date)).map(e=>[e.date||'',e.cat||'',e.title||'',_dcN(e.amount),e.note||''])),sum:['পরিমাণ']},
 {k:'cashbook',n:'ক্যাশবুক',i:'📖',dated:1,d:'আয়-ব্যয়ের এন্ট্রি',build:()=>[['তারিখ','ধরন','ক্যাটাগরি','বিবরণ','পরিমাণ']].concat((typeof getCashbookEntries==='function'?getCashbookEntries():[]).filter(e=>_dcRangeOk(e.date)).map(e=>[e.date||'',e.type==='in'||e.type==='income'?'আয়':'ব্যয়',e.cat||e.category||'',e.note||e.title||e.desc||'',_dcN(e.amount)])),sum:['পরিমাণ']},
 {k:'suppliers',n:'সরবরাহকারী',i:'🏭',d:'নাম, ফোন, ঠিকানা',build:()=>[['নাম','ফোন','ইমেইল','ঠিকানা','পণ্য','নোট']].concat((DB.settings.suppliers||[]).map(s=>[s.name||'',s.phone||'',s.email||'',s.addr||'',s.products||'',s.note||'']))},
 {k:'reviews',n:'রিভিউ',i:'⭐',dated:1,d:'ক্রেতার রিভিউ ও রেটিং',build:()=>[['তারিখ','পণ্য','ক্রেতা','রেটিং','মন্তব্য','অবস্থা']].concat((DB.reviews||[]).filter(r=>_dcRangeOk(r.time?localDate(r.time):'')).map(r=>{const p=DB.products.find(x=>x.id===r.productId);return[r.time?localDate(r.time):'',p?p.name:'',r.custName||'',+r.rating||0,r.text||r.comment||'',r.status||''];}))},
 {k:'staff',n:'স্টাফ',i:'👷',d:'কর্মীদের তালিকা (পাসওয়ার্ড ছাড়া)',build:()=>[['নাম','ভূমিকা','ফোন','যোগদান']].concat((DB.staff||[]).map(s=>[s.name||'',s.role||'',s.phone||'',s.joinDate||s.joined||'']))},
 {k:'log',n:'কার্যক্রম লগ',i:'📜',dated:1,d:'সাম্প্রতিক কার্যক্রম',build:()=>[['তারিখ','সময়','কাজ','বিবরণ','কে']].concat((DB.actLog||[]).filter(l=>_dcRangeOk(localDate(l.time))).map(l=>[localDate(l.time),new Date(l.time).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'}),l.title||'',l.detail||'',l.by||'']))}
];
const _dcSet1=k=>_DC_SETS.find(s=>s.k===k);
function _dcRows(k){const s=_dcSet1(k);try{return s.build();}catch(e){console.error(e);return[[s.n]];}}
function _dcFile(s,ext){return `${s.n.replace(/[\\/:*?"<>|\s()]+/g,'-')}-${today()}.${ext}`.replace(/-+/g,'-');}
function _dcHist(k,fmt,n){const h=_dcLS('ss_dc_hist',[]);h.unshift({k,fmt,n,t:new Date().toISOString(),range:_dc.range==='custom'?`${_dc.from}→${_dc.to}`:_dc.range});_dcSet('ss_dc_hist',h.slice(0,8));}
function dcOne(k,fmt){
  const s=_dcSet1(k),rows=_dcRows(k);if(rows.length<2){toast('এই সময়ে কোনো ডেটা নেই','warn');return;}
  const name=_dcFile(s,fmt==='csv'?'csv':'xlsx');
  if(fmt==='csv')_exportCsv(rows,name);else _saveBlob(_xlsxBlob([{name:s.n,title:s.n,rows,sum:s.sum}]),name);
  _dcHist(k,fmt,rows.length-1);try{localStorage.setItem('ss_export_fmt',fmt);logActivity('📥','ডাউনলোড',`${s.n} — ${fmt==='csv'?'CSV':'Excel'}, ${rows.length-1}টি সারি`);}catch(e){}
  toast(`⬇️ ${s.n} (${fmt==='csv'?'CSV':'Excel'}) নামছে`,'success');dcRender(true);
}
function dcMulti(kind){
  const ks=[..._dc.sel];if(!ks.length){toast('অন্তত একটি ডেটা বেছে নিন','warn');return;}
  const parts=ks.map(k=>({s:_dcSet1(k),rows:_dcRows(k)})).filter(p=>p.rows.length>1);
  if(!parts.length){toast('বাছাই করা ডেটায় কিছু নেই','warn');return;}
  const shop=(DB.settings&&DB.settings.name)||'SuperShop';
  if(kind==='zip'){
    const z=_zipStore(parts.map(p=>({name:_dcFile(p.s,'csv'),text:'﻿'+p.rows.map(r=>r.map(_csvCell).join(',')).join('\r\n')})));
    _saveBlob(new Blob([z],{type:'application/zip'}),`${shop}-CSV-${today()}.zip`);toast(`🗜️ ${parts.length}টি CSV সহ ZIP নামছে`,'success');
  }else{
    const cover={name:'সূচি',title:`${shop} — ডেটা এক্সপোর্ট`,rows:[['শিট','সারি','সময়সীমা']].concat(parts.map(p=>[p.s.n,p.rows.length-1,p.s.dated?_dcRangeLabel():'সব']))};
    _saveBlob(_xlsxBlob([cover].concat(parts.map(p=>({name:p.s.n,title:p.s.n,rows:p.rows,sum:p.s.sum})))),`${shop}-ডেটা-${today()}.xlsx`);toast(`📊 ${parts.length}টি শিটসহ Excel নামছে`,'success');
  }
  _dcHist('multi',kind,parts.length);logActivity('📥','একাধিক ডেটা ডাউনলোড',parts.map(p=>p.s.n).join(', '));dcRender(true);
}
function _dcRangeLabel(){return ({all:'সব সময়',today:'আজ','7':'শেষ ৭ দিন','30':'শেষ ৩০ দিন',month:'এই মাস',custom:`${_dc.from||'…'} থেকে ${_dc.to||'…'}`})[_dc.range];}
function dcRange(r){_dc.range=r;dcRender(true);}
function dcDate(k,v){_dc[k]=v;dcRender(true);}
function dcPick(k,on){on?_dc.sel.add(k):_dc.sel.delete(k);dcRender(true);}
function dcAll(on){_dc.sel=on?new Set(_DC_SETS.map(s=>s.k)):new Set();dcRender(true);}
function dcFmt(f){_dc.fmt=f;dcRender(true);}
function dcRender(keep){
  const body=$('modalBody');const sc=keep&&body?body.scrollTop:0;
  const fm=_dc.fmt,R=[['all','সব'],['today','আজ'],['7','৭ দিন'],['30','৩০ দিন'],['month','এই মাস'],['custom','তারিখ বাছুন']];
  const cards=_DC_SETS.map(s=>{const n=Math.max(0,_dcRows(s.k).length-1),on=_dc.sel.has(s.k);
    return `<div class="dc-card${on?' on':''}${n?'':' empty'}"><label class="dc-chk"><input type="checkbox" ${on?'checked':''} onchange="dcPick('${s.k}',this.checked)" aria-label="${_dcE(s.n)} বাছুন"><i aria-hidden="true">${s.i}</i></label>
      <div class="dc-t"><b data-no-i18n>${_dcE(s.n)}</b><small data-no-i18n>${_dcE(s.d)}</small><em>${n.toLocaleString('bn-BD')}টি সারি${s.dated?'':' · সব সময়'}</em></div>
      <div class="dc-b"><button type="button" class="dc-x" ${n?'':'disabled'} onclick="dcOne('${s.k}','xlsx')" title="Excel (.xlsx)">Excel</button><button type="button" class="dc-c" ${n?'':'disabled'} onclick="dcOne('${s.k}','csv')" title="CSV">CSV</button></div></div>`;}).join('');
  const hist=_dcLS('ss_dc_hist',[]).map(h=>{const s=_dcSet1(h.k);return `<li><span data-no-i18n>${h.k==='multi'?'📦 একাধিক ('+h.n+'টি)':_dcE((s?s.i+' '+s.n:h.k))}</span><small>${h.fmt==='csv'?'CSV':h.fmt==='zip'?'ZIP':h.fmt==='json'?'JSON':'Excel'} · ${new Date(h.t).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></li>`;}).join('');
  const html=`<div class="dc-top"><div class="dc-rg" role="group" aria-label="সময়সীমা">${R.map(([v,l])=>`<button type="button" class="${_dc.range===v?'on':''}" aria-pressed="${_dc.range===v}" onclick="dcRange('${v}')">${l}</button>`).join('')}</div>
    ${_dc.range==='custom'?`<div class="dc-dt"><input type="date" value="${_dc.from}" onchange="dcDate('from',this.value)" aria-label="শুরু"><span>থেকে</span><input type="date" value="${_dc.to}" onchange="dcDate('to',this.value)" aria-label="শেষ"></div>`:''}
    <small class="dc-hint">⏱ সময়সীমা শুধু তারিখ থাকা ডেটায় (বিক্রয়, অর্ডার, খরচ ইত্যাদি) কাজ করে।</small></div>
    <div class="dc-sel"><label><input type="checkbox" ${_dc.sel.size===_DC_SETS.length?'checked':''} onchange="dcAll(this.checked)"> সব বাছুন</label><span>${_dc.sel.size?`${_dc.sel.size}টি বাছাই হয়েছে`:'একাধিক বেছে একসাথে নামান'}</span></div>
    <div class="dc-grid">${cards}</div>
    ${hist?`<details class="dc-h"><summary>🕘 সাম্প্রতিক ডাউনলোড</summary><ul>${hist}</ul></details>`:''}`;
  const foot=`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-ghost" ${_dc.sel.size?'':'disabled'} onclick="dcMulti('zip')">🗜️ ZIP (CSV)</button><button class="btn btn-primary" ${_dc.sel.size?'':'disabled'} onclick="dcMulti('xlsx')">📊 একটি Excel-এ (${_dc.sel.size})</button>`;
  if(keep&&$('modalBody')&&$('modalBox').classList.contains('dc-modal')){$('modalBody').innerHTML=html;$('modalFooter').innerHTML=foot;$('modalBody').scrollTop=sc;}
  else{openModal('⬇️ ডাউনলোড সেন্টার',html,foot);$('modalBox').classList.add('dc-modal');}
}
function openDownloadCenter(){if(typeof isAdmin!=='undefined'&&!isAdmin&&!(typeof currentStaff!=='undefined'&&currentStaff)){toast('অ্যাডমিন লগইন দরকার','warn');return;}_dc.sel=new Set();dcRender(false);}
/* প্রবেশপথ: টপবার বাটন, কীবোর্ড, ইমপোর্ট পেজ */
(function(){
  const add=()=>{const nav=document.getElementById('topnavEl');if(!nav||document.getElementById('dcBtn'))return;
    nav.insertAdjacentHTML('beforeend','<button type="button" id="dcBtn" class="dc-nav adm-only" onclick="openDownloadCenter()" title="ডাউনলোড সেন্টার (Ctrl+Shift+E)">⬇️ ডাউনলোড</button>');};
  window.addEventListener('load',()=>setTimeout(add,300));setInterval(add,3000);
  document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&(e.key==='E'||e.key==='e')){e.preventDefault();openDownloadCenter();}});
  const o=window.closeModal;window.closeModal=function(){const r=o.apply(this,arguments);try{$('modalBox').classList.remove('dc-modal');}catch(e){}return r;};
})();
