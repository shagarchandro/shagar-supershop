// ══════════════════════════════════════
//  📦 পণ্য ব্যবস্থাপনা আপডেট: সারাংশ কার্ড, স্টক ফিল্টার ও সাজানো,
//  ছবির থাম্বনেইল, স্টক বার, অ্যাকশন বাটনের "⋯ আরও" মেনু
// ══════════════════════════════════════
const _pm={stock:'all',sort:''};
function _pmStats(){
  const act=DB.products.filter(p=>p.active!==false);
  const val=act.reduce((s,p)=>s+(p.cost>0?p.cost:(p.price||0))*(p.stock||0),0);
  return {n:act.length,val,low:act.filter(p=>p.stock>0&&isLowOrOutStock(p)).length,out:act.filter(p=>p.stock===0).length};
}
function pmSet(k,v){_pm[k]=v;prodPage=1;renderProducts();}
function _pmBar(){
  const page=$('page-products');if(!page) return;
  let bar=$('pmBar');
  if(!bar){
    bar=document.createElement('div');bar.id='pmBar';
    const tb=page.querySelector('.toolbar');if(tb) tb.insertAdjacentElement('beforebegin',bar);
  }
  const s=_pmStats();
  const card=(k,ic,n,l,cls='')=>`<button type="button" class="pm-card ${cls}${_pm.stock===k?' on':''}" onclick="pmSet('stock','${k}')" aria-pressed="${_pm.stock===k}"><span class="pm-ic" aria-hidden="true">${ic}</span><span><b>${n}</b><small>${l}</small></span></button>`;
  bar.innerHTML=`<div class="pm-cards">${card('all','📦',s.n,'সক্রিয় পণ্য')}
    <div class="pm-card static"><span class="pm-ic" aria-hidden="true">💰</span><span><b>${_money(s.val)}</b><small>স্টক মূল্য</small></span></div>
    ${card('low','⚠️',s.low,'কম স্টক','warn')}${card('out','⛔',s.out,'স্টক শেষ','bad')}</div>
    <div class="pm-sort"><label for="pmSort">সাজান</label><select id="pmSort" onchange="pmSet('sort',this.value)">
      <option value="">ডিফল্ট</option><option value="name">নাম (অ-ঔ)</option><option value="stock-asc">স্টক: কম থেকে বেশি</option><option value="stock-desc">স্টক: বেশি থেকে কম</option><option value="price-desc">দাম: বেশি থেকে কম</option><option value="price-asc">দাম: কম থেকে বেশি</option><option value="margin">মার্জিন: বেশি আগে</option></select></div>`;
  $('pmSort').value=_pm.sort;
}
function _pmList(){
  let l=DB.products.slice();
  if(_pm.stock==='low') l=l.filter(p=>p.stock>0&&isLowOrOutStock(p));
  else if(_pm.stock==='out') l=l.filter(p=>p.stock===0);
  const m=p=>p.price?(p.price-(p.cost||0))/p.price:0;
  const S={name:(a,b)=>String(a.name).localeCompare(String(b.name),'bn'),'stock-asc':(a,b)=>a.stock-b.stock,'stock-desc':(a,b)=>b.stock-a.stock,'price-desc':(a,b)=>b.price-a.price,'price-asc':(a,b)=>a.price-b.price,margin:(a,b)=>m(b)-m(a)}[_pm.sort];
  if(S) l.sort(S);
  return l;
}
function pmMenu(btn){
  const menu=btn.nextElementSibling,open=!menu.classList.contains('show');
  document.querySelectorAll('.pm-menu.show').forEach(m=>m.classList.remove('show'));
  if(open){
    menu.classList.add('show');
    const r=btn.getBoundingClientRect();
    menu.style.top=(r.bottom+4)+'px';menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,r.right-menu.offsetWidth))+'px';
  }
}
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.pm-more,.pm-menu')) document.querySelectorAll('.pm-menu.show').forEach(m=>m.classList.remove('show'));});
window.addEventListener('scroll',()=>document.querySelectorAll('.pm-menu.show').forEach(m=>m.classList.remove('show')),true);
function _pmDecorate(){
  document.querySelectorAll('#productsBody tr').forEach(tr=>{
    const chk=tr.querySelector('.prod-chk');if(!chk) return;
    const p=DB.products.find(x=>x.id===chk.value);if(!p) return;
    // ছবির থাম্বনেইল
    const nameTd=tr.children[2],ic=nameTd&&nameTd.querySelector('span');
    if(ic&&!nameTd.querySelector('.pm-th')){
      const th=document.createElement('span');th.className='pm-th';th.setAttribute('aria-hidden','true');
      th.innerHTML=p.img?`<img src="${_esc(p.img)}" alt="" loading="lazy">`:_esc(p.icon||'📦');
      ic.replaceWith(th);
    }
    // স্টক বার
    const st=tr.children[7]&&tr.children[7].querySelector('.badge');
    if(st&&!tr.querySelector('.pm-bar')){
      const ref=Math.max(p.reorderLevel||0,10)*3,pct=Math.min(100,Math.round((p.stock||0)/ref*100));
      st.insertAdjacentHTML('afterend',`<div class="pm-bar" title="স্টক লেভেল"><span class="${p.stock===0?'bad':isLowOrOutStock(p)?'warn':'ok'}" style="width:${pct}%"></span></div>`);
    }
    // অ্যাকশন: প্রথম ২টি থাকবে, বাকি "⋯" মেনুতে
    const act=tr.lastElementChild;
    if(act&&!act.querySelector('.pm-more')){
      const btns=[...act.children];
      const keep=btns.filter(b=>/openProductModal|quickRestock/.test(b.getAttribute('onclick')||''));
      const rest=btns.filter(b=>!keep.includes(b));
      if(rest.length>1){
        const wrap=document.createElement('span');wrap.className='pm-more-wrap';
        wrap.innerHTML=`<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>`;
        const menu=wrap.lastChild;
        rest.forEach(b=>{
          b.classList.remove('btn-sm');b.setAttribute('role','menuitem');
          const t=b.getAttribute('title')||'';b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(t)}</span>`);
          menu.appendChild(b);
        });
        act.appendChild(wrap);
      }
    }
  });
}
(function(){
  const orig=window.renderProducts;
  window.renderProducts=function(){
    const full=DB.products;
    try{
      DB.products=_pmList();
      var r=orig.apply(this,arguments);
    }finally{DB.products=full;}
    try{_pmBar();_pmDecorate();}catch(e){console.error(e);}
    return r;
  };
})();
