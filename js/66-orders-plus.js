// ══════════════════════════════════════
//  📋 অনলাইন অর্ডার প্লাস: বোর্ড ভিউ (টেনে স্ট্যাটাস বদল), প্যাকিং লিস্ট,
//  এলাকা/সময়/পেমেন্ট ফিল্টার, নতুন অর্ডার চিহ্ন, অর্ডারের বিস্তারিতে কাস্টমার ইতিহাস
// ══════════════════════════════════════
const _oxEn=()=>window.LANG==='en';
const _ox=(()=>{let v='list';try{v=localStorage.getItem('ss_ord_view')||'list';}catch(e){}return {view:v,pay:'',area:'',slot:'',newOnly:false};})();
const _oxSeen=()=>{try{return +localStorage.getItem('ss_ord_seen')||0;}catch(e){return 0;}};
try{if(localStorage.getItem('ss_ord_seen')===null) localStorage.setItem('ss_ord_seen',String(Date.now()-60000));}catch(e){}
const _oxT=o=>new Date(o.time).getTime();
const _oxIsNew=o=>o.status==='Pending'&&_oxT(o)>_oxSeen();
function oxSet(k,v){_ox[k]=v;ordPage=1;renderOrders();}
function oxView(v){_ox.view=v;try{localStorage.setItem('ss_ord_view',v);}catch(e){}renderOrders();}
function oxSeenAll(){try{localStorage.setItem('ss_ord_seen',String(Date.now()));}catch(e){}_ox.newOnly=false;renderOrders();}

// ───────────── ফিল্টার (এলাকা / সময় / পেমেন্ট / নতুন) ─────────────
function _omOrdered(){
  const t=_oxT;
  let l=DB.orders.slice();
  if(_ox.pay) l=l.filter(o=>(o.payMethod||o.payment||'')===_ox.pay);
  if(_ox.area) l=l.filter(o=>(o.area||'')===_ox.area);
  if(_ox.slot) l=l.filter(o=>(o.slot||'')===_ox.slot);
  if(_ox.newOnly) l=l.filter(_oxIsNew);
  const S={old:(a,b)=>t(a)-t(b),total:(a,b)=>(+b.total||0)-(+a.total||0),pending:(a,b)=>(b.status==='Pending')-(a.status==='Pending')||t(b)-t(a)}[_om.sort];
  return S?l.sort(S):l;
}
function _oxUniq(k){return [...new Set(DB.orders.map(o=>k==='pay'?(o.payMethod||o.payment||''):(o[k]||'')).filter(Boolean))];}
function _oxFilters(){
  const bar=$('omBar');if(!bar) return;const en=_oxEn();
  let w=$('oxFilters');if(!w){w=document.createElement('div');w.id='oxFilters';w.className='ox-filters';bar.insertAdjacentElement('afterend',w);}
  const sel=(k,label,vals,fmtv)=>vals.length?`<label class="ox-sel"><span>${label}</span><select onchange="oxSet('${k}',this.value)" aria-label="${label}"><option value="">${en?'All':'সব'}</option>${vals.map(v=>`<option value="${_esc(v)}"${_ox[k]===v?' selected':''}>${_esc(fmtv?fmtv(v):v)}</option>`).join('')}</select></label>`:'';
  const nNew=DB.orders.filter(_oxIsNew).length;
  w.innerHTML=`${sel('pay',en?'Payment':'পেমেন্ট',_oxUniq('pay'),v=>{try{return payLabel(v);}catch(e){return v;}})}${sel('area',en?'Area':'এলাকা',_oxUniq('area'))}${sel('slot',en?'Time slot':'ডেলিভারির সময়',_oxUniq('slot'))}
    ${nNew?`<button type="button" class="ox-new${_ox.newOnly?' on':''}" aria-pressed="${_ox.newOnly}" onclick="oxSet('newOnly',${!_ox.newOnly})">🔔 ${en?`${nNew} new`:`${nNew}টি নতুন`}</button><button type="button" class="btn btn-ghost btn-sm" onclick="oxSeenAll()">${en?'Mark all seen':'সব দেখা হয়েছে'}</button>`:''}
    <span class="spacer"></span>
    <button type="button" class="btn btn-ghost btn-sm" onclick="oxPack()">📋 ${en?'Packing list':'প্যাকিং লিস্ট'}</button>
    <span class="pp-view" role="group"><button type="button" data-v="list" class="${_ox.view==='list'?'on':''}" aria-pressed="${_ox.view==='list'}" aria-label="${en?'List view':'লিস্ট ভিউ'}" onclick="oxView('list')">☰</button><button type="button" data-v="board" class="${_ox.view==='board'?'on':''}" aria-pressed="${_ox.view==='board'}" aria-label="${en?'Board view':'বোর্ড ভিউ'}" onclick="oxView('board')">▥</button></span>`;
}

// ───────────── নতুন চিহ্ন ─────────────
function _oxMarkNew(){
  document.querySelectorAll('#ordersBody tr').forEach(tr=>{
    const chk=tr.querySelector('.ord-chk');if(!chk) return;const o=DB.orders.find(x=>x.id===chk.value);
    if(o&&_oxIsNew(o)&&!tr.querySelector('.ox-badge')){const c=tr.children[1];if(c) c.insertAdjacentHTML('beforeend',`<span class="ox-badge">${_oxEn()?'NEW':'নতুন'}</span>`);}
  });
}

// ───────────── বোর্ড ভিউ ─────────────
let _oxDrag=null;
function _oxBoardList(){
  const q=($('ordSearch')||{value:''}).value.toLowerCase(),from=($('ordFrom')||{value:''}).value,to=($('ordTo')||{value:''}).value;
  return _omOrdered().filter(o=>(!q||o.id.toLowerCase().includes(q)||(o.custName||'').toLowerCase().includes(q)||(o.custPhone||'').includes(q))&&(!from||localDate(o.time)>=from)&&(!to||localDate(o.time)<=to));
}
function _oxBoard(){
  const tw=document.querySelector('#page-orders .table-wrap');if(!tw) return;
  let b=$('oxBoard');if(!b){b=document.createElement('div');b.id='oxBoard';b.className='ox-board';tw.insertAdjacentElement('afterend',b);}
  const board=_ox.view==='board',pg=$('ordersPagination');
  tw.style.display=board?'none':'';b.style.display=board?'':'none';if(pg) pg.style.display=board?'none':'';
  if(!board) return;
  const en=_oxEn(),l=_oxBoardList();
  const nxt={Pending:['Confirmed',en?'Confirm':'কনফার্ম'],Confirmed:['Delivered',en?'Delivered':'ডেলিভারড']};
  b.innerHTML=_OM_ST.map(([k,ic,lbl,cls])=>{
    const col=l.filter(o=>o.status===k),tot=col.reduce((s,o)=>s+(+o.total||0),0);
    return `<section class="ox-col ${cls}" data-st="${k}" aria-label="${lbl}"><header><span>${ic} ${lbl}</span><b>${col.length}</b></header><small class="ox-tot" data-no-i18n>${_money(tot)}</small>
      <div class="ox-list">${col.slice(0,40).map(o=>{const n=(o.items||[]).reduce((s,i)=>s+(+i.qty||0),0),place=o.area||'';return `<article class="ox-card${_oxIsNew(o)?' fresh':''}" draggable="true" data-id="${_esc(o.id)}">
        <div class="ox-top"><code>${_esc(o.id)}</code><small data-no-i18n>${_omAgo(o.time)}</small></div>
        <b class="ox-nm" data-no-i18n>${_esc(o.custName||'')}</b>
        <div class="ox-meta" data-no-i18n>🛍️ ${n} · ${fmt(o.total)}${place?' · 📍 '+_esc(String(place).slice(0,18)):''}</div>
        <div class="ox-act"><button type="button" class="btn btn-ghost btn-sm" onclick="viewOrder('${_esc(o.id)}')" aria-label="${en?'View':'দেখুন'}">👁️</button>${nxt[k]?`<button type="button" class="btn btn-success btn-sm" onclick="updateOrderStatus('${_esc(o.id)}','${nxt[k][0]}')">${nxt[k][1]} →</button>`:''}</div></article>`;}).join('')||`<p class="ox-none">${en?'Drop here':'এখানে নামান'}</p>`}${col.length>40?`<p class="ox-none">+${col.length-40}</p>`:''}</div></section>`;
  }).join('');
  b.querySelectorAll('.ox-card').forEach(c=>{c.ondragstart=e=>{_oxDrag=c.dataset.id;c.classList.add('drag');try{e.dataTransfer.setData('text/plain',_oxDrag);}catch(x){}e.dataTransfer.effectAllowed='move';};c.ondragend=()=>{_oxDrag=null;b.querySelectorAll('.drag,.over').forEach(x=>x.classList.remove('drag','over'));};});
  b.querySelectorAll('.ox-col').forEach(col=>{
    col.ondragover=e=>{if(_oxDrag){e.preventDefault();col.classList.add('over');}};
    col.ondragleave=e=>{if(!col.contains(e.relatedTarget)) col.classList.remove('over');};
    col.ondrop=e=>{e.preventDefault();col.classList.remove('over');const o=DB.orders.find(x=>x.id===_oxDrag);_oxDrag=null;if(!o||o.status===col.dataset.st) return;
      if(col.dataset.st==='Cancelled') confirm2(en?`Cancel order ${o.id}?`:`অর্ডার ${o.id} বাতিল করবেন?`,()=>{updateOrderStatus(o.id,'Cancelled');renderOrders();});
      else{updateOrderStatus(o.id,col.dataset.st);renderOrders();}};
  });
}

// ───────────── প্যাকিং লিস্ট ─────────────
function _oxPackRows(scope){
  let os=DB.orders;
  if(scope==='sel') os=os.filter(o=>_ordSelected.has(o.id));
  else if(scope==='confirmed') os=os.filter(o=>o.status==='Confirmed');
  else if(scope==='today') os=os.filter(o=>['Pending','Confirmed'].includes(o.status)&&localDate(o.time)===today());
  else os=os.filter(o=>['Pending','Confirmed'].includes(o.status));
  const m={};
  os.forEach(o=>(o.items||[]).forEach(i=>{const r=m[i.productId||i.name]||(m[i.productId||i.name]={name:i.name,qty:0,orders:new Set(),pid:i.productId});r.qty+=+i.qty||0;r.orders.add(o.id);}));
  return {os,rows:Object.values(m).map(r=>{const p=DB.products.find(x=>x.id===r.pid);return {...r,n:r.orders.size,stock:p?p.stock:null,unit:p&&p.unit||''};}).sort((a,b)=>a.name.localeCompare(b.name,'bn'))};
}
function oxPack(scope){
  const en=_oxEn();scope=scope||(_ordSelected.size?'sel':'open');window._oxScope=scope;
  const {os,rows}=_oxPackRows(scope),short=rows.filter(r=>r.stock!==null&&r.stock<r.qty).length;
  const opt=(k,l)=>`<option value="${k}"${scope===k?' selected':''}>${l}</option>`;
  openModal('📋 '+(en?'Packing list':'প্যাকিং লিস্ট'),`
    <div class="ox-tools"><label>${en?'Orders':'অর্ডার'} <select onchange="oxPack(this.value)">${opt('open',en?'Pending + Confirmed':'Pending + Confirmed')}${opt('today',en?'Today (open)':'আজকের (চলমান)')}${opt('confirmed',en?'Confirmed only':'শুধু Confirmed')}${_ordSelected.size?opt('sel',en?'Selected':'সিলেক্টেড'):''}</select></label>
      <span data-no-i18n>${os.length} ${en?'orders':'টি অর্ডার'} · ${rows.reduce((s,r)=>s+r.qty,0)} ${en?'units':'একক'}</span></div>
    ${short?`<div class="ox-short" role="alert">⚠️ ${en?`${short} items are short on stock`:`${short}টি পণ্যের স্টক চাহিদার চেয়ে কম`}</div>`:''}
    ${rows.length?`<div class="ox-ptab"><table><thead><tr><th>${en?'Item':'পণ্য'}</th><th>${en?'Need':'লাগবে'}</th><th>${en?'In stock':'স্টকে'}</th><th>${en?'Orders':'অর্ডার'}</th></tr></thead><tbody data-no-i18n>${rows.map(r=>`<tr class="${r.stock!==null&&r.stock<r.qty?'short':''}"><td>${_esc(r.name)}</td><td><b>${r.qty}</b></td><td>${r.stock===null?'—':r.stock}</td><td>${r.n}</td></tr>`).join('')}</tbody></table></div>`:`<p class="ox-none">${en?'Nothing to pack':'প্যাক করার মতো কিছু নেই'}</p>`}`,
    `<button class="btn btn-ghost" onclick="closeModal()">বন্ধ</button><button class="btn btn-ghost" onclick="oxPackExport()" ${rows.length?'':'disabled'}>📤 ${en?'Export':'রপ্তানি'}</button><button class="btn btn-primary" onclick="oxPackPrint()" ${rows.length?'':'disabled'}>🖨️ ${en?'Print':'প্রিন্ট'}</button>`);
}
function oxPackExport(){
  const {rows}=_oxPackRows(window._oxScope);
  _exportRows([['পণ্য','লাগবে','স্টকে','অর্ডার সংখ্যা']].concat(rows.map(r=>[r.name,r.qty,r.stock===null?'':r.stock,r.n])),{file:'packing-list',title:'প্যাকিং লিস্ট'});
}
function oxPackPrint(){
  const {os,rows}=_oxPackRows(window._oxScope),w=window.open('','_blank');if(!w){toast('পপ-আপ ব্লক করা আছে','warn');return;}
  w.document.write(`<!doctype html><meta charset="utf-8"><title>প্যাকিং লিস্ট</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px 10px;text-align:left}tr.s td{background:#fee}h2{margin:0 0 4px}</style><h2>প্যাকিং লিস্ট</h2><p>${new Date().toLocaleString('bn-BD')} · ${os.length}টি অর্ডার</p><table><tr><th>☐</th><th>পণ্য</th><th>লাগবে</th><th>স্টকে</th></tr>${rows.map(r=>`<tr class="${r.stock!==null&&r.stock<r.qty?'s':''}"><td>☐</td><td>${_esc(r.name)}</td><td><b>${r.qty}</b></td><td>${r.stock===null?'—':r.stock}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
}

// ───────────── অর্ডারের বিস্তারিতে কাস্টমার ইতিহাস ও স্টক ─────────────
function _oxInfo(o){
  const en=_oxEn(),ph=String(o.custPhone||'').replace(/\D/g,'').slice(-10);
  const mine=ph.length>=6?DB.orders.filter(x=>x.id!==o.id&&String(x.custPhone||'').replace(/\D/g,'').slice(-10)===ph&&x.status!=='Cancelled'):[];
  const spent=mine.reduce((s,x)=>s+(+x.total||0),0);
  const miss=(o.items||[]).filter(i=>{const p=DB.products.find(x=>x.id===i.productId);return p&&p.stock<i.qty;});
  const cost=(o.items||[]).reduce((s,i)=>{const p=DB.products.find(x=>x.id===i.productId);return s+((p&&p.cost>0?p.cost:0)*(+i.qty||0));},0);
  const hasCost=(o.items||[]).every(i=>{const p=DB.products.find(x=>x.id===i.productId);return p&&p.cost>0;});
  return `<div class="ox-info">
    <div class="ox-chips" data-no-i18n>${mine.length?`<span class="ox-chip good">🔁 ${en?`Returning · ${mine.length} earlier orders · ${fmt(spent)}`:`পুরনো কাস্টমার · আগে ${mine.length}টি অর্ডার · ${fmt(spent)}`}</span>`:`<span class="ox-chip">🆕 ${en?'First order':'প্রথম অর্ডার'}</span>`}
      ${hasCost&&(o.items||[]).length?`<span class="ox-chip">💹 ${en?'Est. profit':'আনুমানিক মুনাফা'} ${fmt((o.subtotal!=null?o.subtotal:o.total)-cost)}</span>`:''}</div>
    ${miss.length&&['Pending','Confirmed'].includes(o.status)?`<div class="ox-short" role="alert" data-no-i18n>⚠️ ${en?'Short on stock':'স্টক কম'}: ${miss.map(i=>`${_esc(i.name)} (${en?'need':'লাগবে'} ${i.qty}, ${en?'have':'আছে'} ${(DB.products.find(x=>x.id===i.productId)||{}).stock})`).join(', ')}</div>`:''}
    <div class="ox-quick">${o.custPhone?`<a class="btn btn-ghost btn-sm" href="tel:${_esc(o.custPhone)}">📞 ${en?'Call':'কল'}</a>`:''}${o.address?`<button type="button" class="btn btn-ghost btn-sm" onclick="oxCopy(${JSON.stringify([o.custName,o.custPhone,o.address,o.area].filter(Boolean).join(', ')).replace(/"/g,'&quot;')})">📋 ${en?'Copy address':'ঠিকানা কপি'}</button>`:''}</div></div>`;
}
function oxCopy(t){
  const done=()=>toast(_oxEn()?'Copied':'কপি হয়েছে','success');
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,()=>toast('কপি করা যায়নি','warn'));else toast('কপি করা যায়নি','warn');
}
(function(){
  const v=window.viewOrder;
  window.viewOrder=function(id){const r=v.apply(this,arguments);try{const o=DB.orders.find(x=>x.id===id),b=$('modalBody');if(o&&b&&!b.querySelector('.ox-info')) b.insertAdjacentHTML('afterbegin',_oxInfo(o));}catch(e){console.error(e);}return r;};
  const o=window.renderOrders;
  window.renderOrders=function(){const r=o.apply(this,arguments);try{_oxFilters();_oxMarkNew();_oxBoard();}catch(e){console.error(e);}return r;};
  const bulk=window.updateOrderBulkBar;
  window.updateOrderBulkBar=function(){const r=bulk.apply(this,arguments);try{const bar=$('ordBulkBar');if(bar&&!$('oxBulk')){const c=bar.querySelector('button[onclick^="clearOrderSelection"]');c.insertAdjacentHTML('beforebegin',`<button id="oxBulk" class="btn btn-ghost btn-sm" onclick="oxPack('sel')">📋 ${_oxEn()?'Packing list':'প্যাকিং লিস্ট'}</button>`);}}catch(e){}return r;};
})();
