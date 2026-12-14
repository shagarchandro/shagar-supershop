// ══════════════════════════════════════
//  👤 আমার প্রোফাইল v183: ৬ মাসের খরচ চার্ট, বেশি কেনা পণ্য ("আবার কিনুন"), পয়েন্টের মূল্য, ডেটা ডাউনলোড
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const loc=()=>window.LANG==='en'?'en-GB':'bn-BD';
  function months(O){
    const out=[],now=new Date();
    for(let k=5;k>=0;k--){const d=new Date(now.getFullYear(),now.getMonth()-k,1);out.push({y:d.getFullYear(),m:d.getMonth(),v:0,l:d.toLocaleDateString(loc(),{month:'short'})});}
    O.forEach(o=>{const d=new Date(o.time);const s=out.find(x=>x.y===d.getFullYear()&&x.m===d.getMonth());if(s)s.v+=(+o.total||0);});
    return out;
  }
  function topItems(O){
    const m={};
    O.forEach(o=>(o.items||[]).forEach(i=>{const id=i.productId||i.id;if(!id) return;(m[id]=m[id]||{id,n:0});m[id].n+=(+i.qty||1);}));
    return Object.values(m).filter(x=>DB.products.find(p=>p.id===x.id)).sort((a,b)=>b.n-a.n).slice(0,3);
  }
  function block(){
    const O=_pxOrders();if(!O.length) return '';
    const M=months(O),mx=Math.max(1,...M.map(x=>x.v)),sum=M.reduce((s,x)=>s+x.v,0);
    const top=topItems(O);
    const bars=M.map(x=>`<div class="ac3-b"><i style="height:${Math.max(x.v?6:2,Math.round(x.v/mx*100))}%" title="${E(fmt(x.v))}"></i><small>${E(x.l)}</small></div>`).join('');
    const tops=top.map(t=>{const p=DB.products.find(x=>x.id===t.id);const hv=typeof hasVariants==='function'&&hasVariants(p);
      return `<div class="ac3-t"><span data-no-i18n>${E(p.name)}<small>${bn(t.n)} ${L('বার কেনা','bought')} · ${fmt(p.price)}</small></span>${p.stock>0?`<button type="button" data-id="${E(p.id)}" onclick="ac3Buy(this.dataset.id)">${hv?L('দেখুন','View'):L('আবার কিনুন','Buy again')}</button>`:`<em>${L('স্টক নেই','Out of stock')}</em>`}</div>`;}).join('');
    const lo=DB.loyalty||{},val=lo.redeemValue||1,min=lo.minRedeem||100,pts=(typeof getLoyaltyPoints==='function'&&currentCust)?getLoyaltyPoints(currentCust.phone):0;
    return `<div class="ac3"><div class="ac3-h"><b>📊 ${L('গত ৬ মাসের কেনাকাটা','Last 6 months')}</b><span data-no-i18n>${fmt(sum)}</span></div>
      <div class="ac3-ch" role="img" aria-label="${L('মাসভিত্তিক খরচ','Monthly spend')}">${bars}</div>
      ${top.length?`<div class="ac3-h"><b>🔁 ${L('আপনি যা বেশি কেনেন','Your top items')}</b></div>${tops}`:''}
      <div class="ac3-pt">💎 ${L('আপনার','You have')} <b>${bn(pts)}</b> ${L('পয়েন্ট','points')} = <b data-no-i18n>${fmt(pts*val)}</b> ${L('ছাড়','off')}${pts<min?` <small>(${L('ভাঙাতে কমপক্ষে','min to redeem:')} ${bn(min)})</small>`:''}</div>
      <button type="button" class="ac3-dl" onclick="ac3Export()">⬇️ ${L('আমার অর্ডারের তথ্য ডাউনলোড (CSV)','Download my orders (CSV)')}</button></div>`;
  }
  window.ac3Buy=function(id){
    const p=DB.products.find(x=>x.id===id);if(!p) return;
    if(typeof hasVariants==='function'&&hasVariants(p)){closeModal();setTimeout(()=>openProductQuickView(id),120);return;}
    addToCart(id);
  };
  window.ac3Export=function(){
    const O=_pxOrders();
    const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
    const rows=[['Order','Date','Status','Items','Total']].concat(O.map(o=>[o.id,String(o.time).slice(0,10),o.status||'',(o.items||[]).map(i=>i.name+' x'+i.qty).join('; '),o.total]));
    const blob=new Blob(['﻿'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-orders.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
    toast(L('ডাউনলোড শুরু হয়েছে ✅','Download started ✅'));
  };
  const sp=window.showMyProfile;
  window.showMyProfile=function(){
    const r=sp.apply(this,arguments);
    try{if(currentCust){const st=document.querySelector('#modalBody .pfx-links');if(st&&!document.querySelector('#modalBody .ac3')){const h=block();if(h)st.insertAdjacentHTML('afterend',h);}}}catch(e){console.error(e);}
    return r;
  };
})();
