// ══════════════════════════════════════
//  📋 অনলাইন অর্ডার আপডেট: স্ট্যাটাস কার্ড, সাজানো, রঙিন স্ট্যাটাস,
//  কাস্টমারের নিচে ঠিকানা/পণ্য সংখ্যা, দ্রুত কনফার্ম, "⋯ আরও" মেনু
// ══════════════════════════════════════
const _om={sort:''};
const _OM_ST=[['Pending','⏳','Pending','warn'],['Confirmed','✅','Confirmed','info'],['Delivered','📦','Delivered','ok'],['Cancelled','❌','Cancelled','bad']];
function _omAgo(t){
  const m=Math.max(0,Math.round((Date.now()-new Date(t).getTime())/60000)),en=window.LANG==='en';
  if(m<1) return en?'just now':'এইমাত্র';
  if(m<60) return en?`${m} min ago`:`${m} মিনিট আগে`;
  const h=Math.round(m/60);
  if(h<24) return en?`${h} hr ago`:`${h} ঘণ্টা আগে`;
  const d=Math.round(h/24);
  return en?`${d} day${d>1?'s':''} ago`:`${d} দিন আগে`;
}
function omStatus(s){
  const st=$('ordStatus');if(st) st.value=(st.value===s?'':s);
  ordPage=1;renderOrders();
}
function omSort(v){_om.sort=v;ordPage=1;renderOrders();}
function _omBar(){
  const page=$('page-orders');if(!page) return;
  const old=$('ordStatsBar');if(old) old.style.display='none';
  let bar=$('omBar');
  if(!bar){bar=document.createElement('div');bar.id='omBar';(old||page.querySelector('.toolbar')).insertAdjacentElement('beforebegin',bar);}
  const cur=($('ordStatus')||{value:''}).value,O=DB.orders;
  const cnt=s=>O.filter(o=>o.status===s).length;
  const day=today(),todayN=O.filter(o=>localDate(o.time)===day).length;
  const live=O.filter(o=>o.status!=='Cancelled').reduce((s,o)=>s+(+o.total||0),0);
  const oldP=O.filter(o=>o.status==='Pending'&&Date.now()-new Date(o.time).getTime()>24*3600000).length;
  const card=([k,ic,l,cls])=>`<button type="button" class="om-card ${cls}${cur===k?' on':''}" aria-pressed="${cur===k}" onclick="omStatus('${k}')"><span class="om-ic" aria-hidden="true">${ic}</span><span><b>${cnt(k)}</b><small>${l}</small></span></button>`;
  bar.innerHTML=`<div class="om-cards">${_OM_ST.map(card).join('')}
    <div class="om-card static"><span class="om-ic" aria-hidden="true">📅</span><span><b>${todayN}</b><small>আজকের অর্ডার</small></span></div>
    <div class="om-card static"><span class="om-ic" aria-hidden="true">💰</span><span><b>${_money(live)}</b><small>বাতিল বাদে মোট</small></span></div></div>
    ${oldP?`<div class="om-alert" role="status">⚠️ ${oldP}টি অর্ডার ২৪ ঘণ্টার বেশি সময় ধরে Pending আছে <button type="button" class="btn btn-warn btn-sm" onclick="omStatus('Pending')">দেখুন</button></div>`:''}`;
  if(!$('omSortWrap')){
    const tb=page.querySelector('.toolbar'),sp=tb&&tb.querySelector('.spacer');
    const w=document.createElement('label');w.id='omSortWrap';w.className='om-sort';
    w.innerHTML='<span>সাজান</span><select id="omSortSel" onchange="omSort(this.value)"><option value="">নতুন আগে</option><option value="old">পুরনো আগে</option><option value="total">মোট বেশি আগে</option><option value="pending">Pending আগে</option></select>';
    if(sp) sp.insertAdjacentElement('beforebegin',w);
  }
  $('omSortSel').value=_om.sort;
}
function _omOrdered(){
  const l=DB.orders.slice(),t=o=>new Date(o.time).getTime();
  const S={old:(a,b)=>t(a)-t(b),total:(a,b)=>(+b.total||0)-(+a.total||0),pending:(a,b)=>(b.status==='Pending')-(a.status==='Pending')||t(b)-t(a)}[_om.sort];
  return S?l.sort(S):l;
}
const _OM_LBL={viewOrder:'বিস্তারিত দেখুন',openCourierModal:'ডেলিভারি ট্র্যাকিং',openOrderNoteModal:'স্টাফ নোট',printOrderById:'রিসিপ্ট প্রিন্ট',a4OrderById:'A4 ইনভয়েস',pdfOrderById:'PDF ডাউনলোড',shareOrderById:'PDF শেয়ার',deleteOrder:'অর্ডার মুছুন'};
function _omDecorate(){
  document.querySelectorAll('#ordersBody tr').forEach(tr=>{
    const chk=tr.querySelector('.ord-chk');if(!chk||tr.dataset.om) return;
    const o=DB.orders.find(x=>x.id===chk.value);if(!o) return;
    tr.dataset.om='1';tr.classList.add('om-row','om-'+o.status);
    // কাস্টমারের নিচে ছোট তথ্য
    const place=o.area||o.address||'',n=(o.items||[]).reduce((s,i)=>s+(+i.qty||0),0);
    const cust=tr.children[2];
    if(cust) cust.insertAdjacentHTML('beforeend',`<small class="om-sub" data-no-i18n>🛍️ ${n} ${window.LANG==='en'?'items':'টি পণ্য'}${place?' · 📍 '+_esc(String(place).slice(0,28)):''}</small>`);
    // মোটের নিচে পেমেন্ট
    const tot=tr.children[4],pm=o.payMethod?payLabel(o.payMethod):(o.payment||'');
    if(tot&&pm) tot.insertAdjacentHTML('beforeend',`<small class="om-sub" data-no-i18n>${_esc(pm)}</small>`);
    // রঙিন স্ট্যাটাস
    const sel=tr.querySelector('select');if(sel) sel.classList.add('om-st','om-st-'+o.status);
    // আপেক্ষিক সময়
    const tm=tr.children[6];
    if(tm) tm.insertAdjacentHTML('beforeend',`<small class="om-sub" data-no-i18n>${_omAgo(o.time)}</small>`);
    // অ্যাকশন: দেখুন, দ্রুত পরের ধাপ, বাকি "⋯" মেনুতে
    const act=tr.lastElementChild,btns=[...act.children];
    const keep=btns.filter(b=>/viewOrder|openCourierModal/.test(b.getAttribute('onclick')||''));
    const rest=btns.filter(b=>!keep.includes(b));
    const next={Pending:['Confirmed','✅ কনফার্ম'],Confirmed:['Delivered','📦 ডেলিভারড']}[o.status];
    if(next) keep.unshift(Object.assign(document.createElement('button'),{type:'button',className:'btn btn-success btn-sm om-next',textContent:next[1],onclick:()=>updateOrderStatus(o.id,next[0])}));
    keep.forEach(b=>act.appendChild(b));
    if(rest.length>1){
      const wrap=document.createElement('span');wrap.className='pm-more-wrap';
      wrap.innerHTML='<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>';
      const menu=wrap.lastChild;
      rest.forEach(b=>{
        if(/a4OrderById/.test(b.getAttribute('onclick')||'')) b.textContent='📄';
        b.classList.remove('btn-sm');b.setAttribute('role','menuitem');
        const fn=((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1],t=_OM_LBL[fn]||b.getAttribute('title')||'';
        b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(t)}</span>`);menu.appendChild(b);
      });
      act.appendChild(wrap);
    }
    act.classList.add('om-act');
  });
}
(function(){
  const orig=window.renderOrders;
  window.renderOrders=function(){
    const full=DB.orders;
    try{DB.orders=_omOrdered();var r=orig.apply(this,arguments);}finally{DB.orders=full;}
    try{_omBar();_omDecorate();}catch(e){console.error(e);}
    return r;
  };
})();
