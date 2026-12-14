// ══════════════════════════════════════
//  🔎 সার্চ/ফিল্টার v181: দ্রুত ফিল্টার চিপ (স্টকে আছে, ছাড়ে, ৪★+, দামের সীমা), "বেশি বিক্রি" সর্ট
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  let sold=null,sig=-1;
  function soldMap(){
    const A=[...(DB.sales||[]),...(DB.orders||[])];if(sig===A.length&&sold) return sold;
    const m={};A.forEach(s=>{if(s.status==='Cancelled')return;(s.items||[]).forEach(i=>{const k=i.productId||i.id;if(k)m[k]=(m[k]||0)+(+i.qty||1);});});
    sig=A.length;sold=m;return m;
  }
  const oS=window.shopExtraSort;
  window.shopExtraSort=function(list,sort){
    if(sort==='best'){const m=soldMap();list.sort((a,b)=>(m[b.id]||0)-(m[a.id]||0));return;}
    if(typeof oS==='function') return oS.apply(this,arguments);
  };
  const defs=[
    {k:'stock',t:()=>'✅ '+L('স্টকে আছে','In stock'),on:()=>shopFilters.stock,tg:()=>{shopFilters.stock=!shopFilters.stock;}},
    {k:'disc',t:()=>'🏷️ '+L('ছাড়ে','On offer'),on:()=>shopFilters.disc,tg:()=>{shopFilters.disc=!shopFilters.disc;}},
    {k:'rate',t:()=>'⭐ '+L('৪+ রেটিং','4+ rating'),on:()=>shopFilters.rating,tg:()=>{shopFilters.rating=!shopFilters.rating;}},
    {k:'p100',t:()=>'৳'+bn(100)+' '+L('এর নিচে','or less'),on:()=>String(shopFilters.max)==='100',tg:()=>{shopFilters.max=String(shopFilters.max)==='100'?'':'100';shopFilters.min='';}},
    {k:'p500',t:()=>'৳'+bn(500)+' '+L('এর নিচে','or less'),on:()=>String(shopFilters.max)==='500',tg:()=>{shopFilters.max=String(shopFilters.max)==='500'?'':'500';shopFilters.min='';}}
  ];
  function ensure(){
    let r=document.getElementById('qf3');
    if(!r){const sc=document.querySelector('.shop-controls');if(!sc) return null;
      r=document.createElement('div');r.id='qf3';r.className='qf3';r.setAttribute('role','group');r.setAttribute('aria-label',L('দ্রুত ফিল্টার','Quick filters'));
      const chips=document.getElementById('shopCatChips');
      if(chips) chips.insertAdjacentElement('afterend',r);else sc.appendChild(r);
      r.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b) return;const d=defs.find(x=>x.k===b.dataset.k);if(!d) return;d.tg();try{renderShop();}catch(_){}});}
    return r;
  }
  function paint(){
    if(typeof shopFilters==='undefined') return;const r=ensure();if(!r) return;
    const h=defs.map(d=>`<button type="button" data-k="${d.k}" aria-pressed="${!!d.on()}">${d.t()}</button>`).join('');
    if(r.dataset.h!==h){r.dataset.h=h;r.innerHTML=h;}
    // সর্টে "বেশি বিক্রি"
    const so=document.getElementById('shopSort');
    if(so&&!so.querySelector('option[value="best"]')){const o=document.createElement('option');o.value='best';o.textContent=L('বেশি বিক্রি','Best selling');so.appendChild(o);}
  }
  const o=window.renderShop;
  window.renderShop=function(){const r=o.apply(this,arguments);try{paint();}catch(e){console.error(e);}return r;};
  setTimeout(paint,1500);
})();
