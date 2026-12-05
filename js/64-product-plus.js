// ══════════════════════════════════════
//  📦 পণ্য ব্যবস্থাপনা প্লাস: সমস্যা ফিল্টার, টুলস মেনু, গ্রিড ভিউ,
//  দাম/স্টকে ডাবল-ক্লিক এডিট, বাল্ক অ্যাকশন বাড়ানো, সম্ভাব্য মুনাফা
// ══════════════════════════════════════
const _ppEn=()=>window.LANG==='en';
const _ppv=(()=>{let s='table';try{s=localStorage.getItem('ss_prod_view')||'table';}catch(e){}return {view:s};})();
_pm.flag=_pm.flag||'';

// ───────────── সমস্যা ফিল্টার ─────────────
const _PP_FLAGS=[
  ['noimg','🖼️','ছবি নেই','No image',p=>!p.img],
  ['nobar','🔢','বারকোড নেই','No barcode',p=>!p.barcode],
  ['nocost','💲','ক্রয়দাম নেই','No cost price',p=>!(p.cost>0)],
  ['lowm','📉','মার্জিন কম (১০%-এর নিচে)','Low margin (<10%)',p=>p.cost>0&&p.price>0&&(p.price-p.cost)/p.price<0.1],
  ['exp','⏳','মেয়াদ শেষ/কাছে','Expiring/expired',p=>{try{return !!getExpiryStatus(p.expiryDate);}catch(e){return false;}}],
  ['nocat','🗂️','ক্যাটাগরি নেই','No category',p=>!p.cat||!DB.cats.some(c=>c.id===p.cat)]
];
function ppFlag(k){_pm.flag=_pm.flag===k?'':k;prodPage=1;renderProducts();}
function _pmList(){
  let l=DB.products.slice();
  if(_pm.stock==='low') l=l.filter(p=>p.stock>0&&isLowOrOutStock(p));
  else if(_pm.stock==='out') l=l.filter(p=>p.stock===0);
  const f=_PP_FLAGS.find(x=>x[0]===_pm.flag);if(f) l=l.filter(f[4]);
  const m=p=>p.price?(p.price-(p.cost||0))/p.price:0;
  const S={name:(a,b)=>String(a.name).localeCompare(String(b.name),'bn'),'stock-asc':(a,b)=>a.stock-b.stock,'stock-desc':(a,b)=>b.stock-a.stock,'price-desc':(a,b)=>b.price-a.price,'price-asc':(a,b)=>a.price-b.price,margin:(a,b)=>m(b)-m(a),
    value:(a,b)=>(b.stock*(b.cost||b.price||0))-(a.stock*(a.cost||a.price||0)),newest:(a,b)=>String(b.id).localeCompare(String(a.id))}[_pm.sort];
  if(S) l.sort(S);
  return l;
}
function _ppInsight(){
  const act=DB.products.filter(p=>p.active!==false&&p.cost>0);
  const pot=act.reduce((s,p)=>s+(p.price-p.cost)*p.stock,0);
  const ms=act.filter(p=>p.price>0).map(p=>(p.price-p.cost)/p.price*100),avg=ms.length?ms.reduce((a,b)=>a+b,0)/ms.length:0;
  return {pot,avg,n:act.length};
}
function _ppBar(){
  const bar=$('pmBar');if(!bar) return;
  let w=$('ppFlags');if(!w){w=document.createElement('div');w.id='ppFlags';w.className='pp-flags';bar.insertAdjacentElement('afterend',w);}
  const en=_ppEn(),act=DB.products.filter(p=>p.active!==false),ins=_ppInsight();
  w.innerHTML=`<div class="pp-chips" role="group" aria-label="${en?'Data quality filters':'তথ্যের সমস্যা ফিল্টার'}">${_PP_FLAGS.map(([k,ic,bn,e,fn])=>{const n=act.filter(fn).length;return n||_pm.flag===k?`<button type="button" class="${_pm.flag===k?'on':''}" aria-pressed="${_pm.flag===k}" onclick="ppFlag('${k}')"><span aria-hidden="true">${ic}</span>${en?e:bn} <b>${n}</b></button>`:'';}).join('')||`<span class="pp-ok">✅ ${en?'Product data looks complete':'সব পণ্যের তথ্য সম্পূর্ণ'}</span>`}</div>
    ${ins.n?`<div class="pp-ins" data-no-i18n>${en?'Potential profit if all stock sells':'সব স্টক বিক্রি হলে সম্ভাব্য মুনাফা'}: <b>${_money(ins.pot)}</b> · ${en?'avg margin':'গড় মার্জিন'} <b>${ins.avg.toFixed(0)}%</b></div>`:''}`;
  // সাজানোর নতুন অপশন
  const s=$('pmSort');
  if(s&&!s.querySelector('option[value="value"]')){
    s.insertAdjacentHTML('beforeend',`<option value="value">${en?'Stock value':'স্টক মূল্য অনুযায়ী'}</option><option value="newest">${en?'Newest first':'নতুন আগে'}</option>`);s.value=_pm.sort;
  }
}

// ───────────── টুলস মেনু ─────────────
function _ppTools(){
  const tb=document.querySelector('#page-products .toolbar');if(!tb||tb.querySelector('.pp-tools')) return;
  const keep=/openProductModal\(\)/;
  const btns=[...tb.querySelectorAll(':scope>button')].filter(b=>!keep.test(b.getAttribute('onclick')||''));
  if(!btns.length) return;
  const wrap=document.createElement('span');wrap.className='pm-more-wrap pp-tools';
  wrap.innerHTML=`<button type="button" class="btn btn-ghost btn-sm pm-more" aria-haspopup="true" onclick="pmMenu(this)">🛠️ <span>টুলস</span> ▾</button><div class="pm-menu" role="menu"></div>`;
  const menu=wrap.lastChild;
  btns.forEach(b=>{b.className='btn';b.setAttribute('role','menuitem');if(b.title&&!b.textContent.includes(b.title)) b.insertAdjacentHTML('beforeend',`<small class="pp-sub">${_esc(b.title)}</small>`);menu.appendChild(b);});
  const sp=tb.querySelector('.spacer');(sp?sp.insertAdjacentElement('afterend',wrap):tb.appendChild(wrap));
  // ভিউ টগল
  const v=document.createElement('span');v.className='pp-view';v.setAttribute('role','group');
  v.innerHTML=`<button type="button" data-v="table" onclick="ppView('table')" aria-label="টেবিল ভিউ" title="টেবিল">☰</button><button type="button" data-v="grid" onclick="ppView('grid')" aria-label="গ্রিড ভিউ" title="গ্রিড">▦</button>`;
  wrap.insertAdjacentElement('beforebegin',v);
}
function ppView(v){_ppv.view=v;try{localStorage.setItem('ss_prod_view',v);}catch(e){}renderProducts();}
function _ppApplyView(){
  document.querySelectorAll('.pp-view button').forEach(b=>{const on=b.dataset.v===_ppv.view;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  const tw=document.querySelector('#page-products .table-wrap');if(!tw) return;
  let g=$('ppGrid');if(!g){g=document.createElement('div');g.id='ppGrid';g.className='pp-grid';tw.insertAdjacentElement('afterend',g);}
  const grid=_ppv.view==='grid';tw.style.display=grid?'none':'';g.style.display=grid?'':'none';
  if(!grid) return;
  const en=_ppEn();
  const ids=[...document.querySelectorAll('#productsBody .prod-chk')].map(c=>c.value);
  g.innerHTML=ids.map(id=>{
    const p=DB.products.find(x=>x.id===id);if(!p) return '';
    const low=isLowOrOutStock(p),mg=p.cost>0&&p.price>0?Math.round((p.price-p.cost)/p.price*100):null;
    return `<article class="pp-card${p.active===false?' off':''}">
      <label class="pp-sel"><input type="checkbox" ${_prodSelected.has(p.id)?'checked':''} onchange="toggleProductSelect('${p.id}',this);ppSyncChk()" aria-label="${en?'Select':'সিলেক্ট'}"></label>
      <div class="pp-img">${p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:`<span>${_esc(p.icon||'📦')}</span>`}</div>
      <h4 data-no-i18n title="${_esc(p.name)}">${_esc(p.name)}</h4>
      <div class="pp-row"><b data-no-i18n>${fmt(p.price)}</b>${mg!==null?`<small class="${mg<10?'bad':'ok'}" data-no-i18n>${mg}%</small>`:''}</div>
      <div class="pp-row"><span class="badge badge-${p.stock===0?'danger':low?'warn':'success'}" data-no-i18n>${p.stock===0?(en?'Out':'⛔ শেষ'):p.stock+' '+_esc(p.unit||'')}</span>
        <span class="pp-acts">${canDo('canEditProduct')?`<button type="button" class="btn btn-warn btn-sm" aria-label="${en?'Edit':'সম্পাদনা'}" onclick="openProductModal('${p.id}')">✏️</button>`:''}${canDo('canGRN')?`<button type="button" class="btn btn-info btn-sm" aria-label="${en?'Add stock':'স্টক যোগ'}" onclick="quickRestock('${p.id}')">📦+</button>`:''}</span></div>
    </article>`;
  }).join('')||`<div class="pp-empty">${en?'No products':'কোনো পণ্য নেই'}</div>`;
}
function ppSyncChk(){const sa=$('prodSelectAll');if(sa) sa.checked=false;}

// ───────────── ডাবল-ক্লিকে দাম/স্টক এডিট ─────────────
function _ppEditable(){
  document.querySelectorAll('#productsBody tr').forEach(tr=>{
    const chk=tr.querySelector('.prod-chk');if(!chk||!canDo('canEditProduct')) return;
    [[5,'price','দাম বদলাতে ডাবল-ক্লিক করুন'],[7,'stock','স্টক বদলাতে ডাবল-ক্লিক করুন']].forEach(([i,k,t])=>{
      const td=tr.children[i];if(!td||td.dataset.pp) return;td.dataset.pp='1';td.classList.add('pp-edit');td.title=t;
      td.addEventListener('dblclick',()=>ppInline(td,chk.value,k));
    });
  });
}
function ppInline(td,id,k){
  const p=DB.products.find(x=>x.id===id);if(!p||td.querySelector('input')) return;
  const old=td.innerHTML;
  td.innerHTML=`<input class="pp-in" type="number" min="0" step="any" value="${p[k]}" aria-label="${k==='price'?'দাম':'স্টক'}">`;
  const inp=td.firstChild;inp.focus();inp.select();
  let done=false;
  const finish=ok=>{
    if(done) return;done=true;
    const v=parseFloat(inp.value);
    if(!ok||isNaN(v)||v<0||v===p[k]){td.innerHTML=old;return;}
    if(k==='price'){
      if(!p.priceHistory) p.priceHistory=[];p.priceHistory.unshift({oldPrice:p.price,newPrice:v,date:new Date().toISOString()});p.price=v;
    }else{
      const d=v-p.stock;try{logStockMovement(p.id,'adjust',d,'দ্রুত এডিট');}catch(e){}p.stock=v;
    }
    save(KEYS.products,DB.products);logActivity('✏️',`পণ্য আপডেট: ${p.name}`,k==='price'?`দাম → ${fmt(v)}`:`স্টক → ${v}`);
    toast('✅ '+(k==='price'?'দাম':'স্টক')+' আপডেট হয়েছে','success');
    renderProducts();try{realtimeUpdate();}catch(e){}
  };
  inp.addEventListener('keydown',e=>{if(e.key==='Enter') finish(true);if(e.key==='Escape') finish(false);});
  inp.addEventListener('blur',()=>finish(true));
}

// ───────────── বাল্ক অ্যাকশন ─────────────
function _ppBulk(){
  const bar=$('prodBulkBar');if(!bar||$('ppBulkMore')) return;
  const en=_ppEn();
  const clr=bar.querySelector('button[onclick^="clearProductSelection"]');
  const html=`<span id="ppBulkMore" class="pp-bulk"><button class="btn btn-ghost btn-sm" onclick="ppBulkPrice()">💲 ${en?'Price ±%':'দাম ±%'}</button><button class="btn btn-ghost btn-sm" onclick="ppBulkStock()">📦 ${en?'Stock ±':'স্টক ±'}</button><button class="btn btn-ghost btn-sm" onclick="ppBulkReorder()">🔔 ${en?'Reorder level':'রিঅর্ডার লেভেল'}</button><button class="btn btn-ghost btn-sm" onclick="ppBulkArchive()">🗄️ ${en?'Archive/Restore':'আর্কাইভ/সক্রিয়'}</button><button class="btn btn-ghost btn-sm" onclick="ppBulkExport()">📤 ${en?'Export selected':'সিলেক্টেড রপ্তানি'}</button></span>`;
  if(clr) clr.insertAdjacentHTML('beforebegin',html);else bar.insertAdjacentHTML('beforeend',html);
}
function _ppSel(){if(!_prodSelected.size){toast('কোনো পণ্য সিলেক্ট করা নেই','warn');return null;}return DB.products.filter(p=>_prodSelected.has(p.id));}
function _ppAsk(title,label,fn,ph){
  const en=_ppEn();
  openModal(title,`<div class="form-group"><label>${label}</label><input id="ppAskIn" type="number" step="any" placeholder="${ph||''}" autofocus></div><p class="pp-hint" id="ppAskHint"></p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${en?'Cancel':'বাতিল'}</button><button class="btn btn-primary" onclick="window._ppAskGo()">${en?'Apply':'প্রয়োগ করুন'}</button>`);
  window._ppAskGo=()=>{const v=parseFloat($('ppAskIn').value);if(isNaN(v)){toast(en?'Enter a number':'একটি সংখ্যা দিন','warn');return;}fn(v);};
  setTimeout(()=>{const i=$('ppAskIn');if(i) i.focus();},50);
}
function ppBulkPrice(){
  const l=_ppSel();if(!l) return;const en=_ppEn();
  _ppAsk(`💲 ${l.length}${en?' products — price change':'টি পণ্যের দাম বদলান'}`,en?'Percent (+ increase, − decrease)':'শতাংশ (+ বাড়ান, − কমান)',v=>{
    if(v<=-100){toast(en?'Invalid percent':'সঠিক শতাংশ দিন','warn');return;}
    l.forEach(p=>{const n=Math.max(0,Math.round(p.price*(1+v/100)));if(n===p.price) return;if(!p.priceHistory) p.priceHistory=[];p.priceHistory.unshift({oldPrice:p.price,newPrice:n,date:new Date().toISOString()});p.price=n;});
    save(KEYS.products,DB.products);logActivity('💲','বাল্ক দাম পরিবর্তন',`${l.length}টি পণ্য, ${v>0?'+':''}${v}%`);closeModal();clearProductSelection();renderProducts();toast(`✅ ${l.length}${en?' prices updated':'টি পণ্যের দাম আপডেট হয়েছে'}`,'success');
  },'10');
}
function ppBulkStock(){
  const l=_ppSel();if(!l) return;const en=_ppEn();
  _ppAsk(`📦 ${l.length}${en?' products — stock adjust':'টি পণ্যের স্টক সমন্বয়'}`,en?'Add (+) or remove (−) units from each':'প্রতিটিতে যোগ (+) বা বিয়োগ (−) করুন',v=>{
    l.forEach(p=>{const n=Math.max(0,p.stock+v);try{logStockMovement(p.id,'adjust',n-p.stock,'বাল্ক সমন্বয়');}catch(e){}p.stock=n;});
    save(KEYS.products,DB.products);logActivity('📦','বাল্ক স্টক সমন্বয়',`${l.length}টি পণ্য, ${v>0?'+':''}${v}`);closeModal();clearProductSelection();renderProducts();try{realtimeUpdate();}catch(e){}toast(en?'Stock updated':'স্টক আপডেট হয়েছে','success');
  },'5');
}
function ppBulkReorder(){
  const l=_ppSel();if(!l) return;const en=_ppEn();
  _ppAsk(`🔔 ${l.length}${en?' products — reorder level':'টি পণ্যের রিঅর্ডার লেভেল'}`,en?'Alert when stock falls to':'স্টক এই সংখ্যায় নামলে সতর্ক করুন',v=>{
    if(v<0){toast(en?'Invalid':'সঠিক সংখ্যা দিন','warn');return;}
    l.forEach(p=>{p.reorderLevel=Math.round(v);});save(KEYS.products,DB.products);logActivity('🔔','বাল্ক রিঅর্ডার লেভেল',`${l.length}টি পণ্য → ${v}`);closeModal();clearProductSelection();renderProducts();toast(en?'Updated':'আপডেট হয়েছে','success');
  },'10');
}
function ppBulkArchive(){
  const l=_ppSel();if(!l) return;const en=_ppEn();
  const arch=l.some(p=>p.active!==false);
  confirm2(en?`${arch?'Archive':'Restore'} ${l.length} products?`:`${l.length}টি পণ্য ${arch?'আর্কাইভ':'সক্রিয়'} করবেন?`,()=>{
    l.forEach(p=>{p.active=arch?false:true;});save(KEYS.products,DB.products);logActivity('🗄️',arch?'বাল্ক আর্কাইভ':'বাল্ক সক্রিয়',`${l.length}টি পণ্য`);clearProductSelection();renderProducts();toast(en?'Done':'সম্পন্ন','success');
  });
}
function ppBulkExport(){
  const l=_ppSel();if(!l) return;
  const rows=[['নাম','ক্যাটাগরি','বারকোড','ক্রয়দাম','বিক্রয়দাম','স্টক','একক']].concat(l.map(p=>[p.name,(DB.cats.find(c=>c.id===p.cat)||{}).name||'',p.barcode||'',p.cost||0,p.price,p.stock,p.unit||'']));
  _exportRows(rows,{file:'selected-products',title:'নির্বাচিত পণ্য'});
}

// ───────────── hook ─────────────
(function(){
  const o=window.renderProducts;
  window.renderProducts=function(){
    const r=o.apply(this,arguments);
    try{_ppTools();_ppBar();_ppBulk();_ppEditable();_ppApplyView();}catch(e){console.error(e);}
    return r;
  };
})();
