/* ══ কম্বো / বান্ডেল ম্যানেজার (v84) ══ */
function _cbData(){
  const sold={};
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;(s.items||[]).forEach(i=>{if(/\(বান্ডেল\)$/.test(i.name||'')){const k=i.name.replace(/ \(বান্ডেল\)$/,'');const e=sold[k]||(sold[k]={q:0,r:0});e.q+=+i.qty||0;e.r+=(+i.price||0)*(+i.qty||0);}});});
  return (DB.settings.bundles||[]).map((b,i)=>{
    let normal=0,cost=0,miss=0,poss=Infinity,gone=0;
    (b.items||[]).forEach(it=>{const p=DB.products.find(x=>x.id===it.id);if(!p){gone++;return;}normal+=(+p.price||0)*it.qty;if(+p.cost>0)cost+=p.cost*it.qty;else miss++;poss=Math.min(poss,Math.floor((+p.stock||0)/it.qty));});
    const sv=sold[b.name]||{q:0,r:0};
    return {b,i,normal,cost:miss?null:cost,poss:poss===Infinity?0:poss,gone,sv,save:normal-b.price,m:!miss&&b.price>0?(b.price-cost)/b.price*100:null};
  });
}
function cbToggle(i){const b=DB.settings.bundles[i];b.active=b.active===false;save(KEYS.settings,DB.settings);toast(b.active===false?'কম্বো বন্ধ হয়েছে':'কম্বো চালু হয়েছে','success');asRender('combos');}
function cbExport(f){asExport(f,'combos','কম্বো',[['কম্বো','পণ্য','কম্বো দাম','আলাদা কিনলে','সাশ্রয়','মার্জিন %','বানানো সম্ভব','বিক্রি (সেট)','আয়','অবস্থা']].concat(_cbData().map(x=>[x.b.name,(x.b.items||[]).map(it=>{const p=DB.products.find(y=>y.id===it.id);return (p?p.name:it.id)+'×'+it.qty;}).join(', '),x.b.price,x.normal,x.save,x.m===null?'':Math.round(x.m),x.poss,x.sv.q,Math.round(x.sv.r),x.b.active===false?'বন্ধ':'চালু'])));}
function _cbRender(box){
  const A=_cbData(),on=A.filter(x=>x.b.active!==false);
  box.innerHTML=`<div class="toolbar"><div class="spacer"></div><button class="btn btn-primary btn-sm" onclick="openBundleModal(null)">＋ নতুন কম্বো</button><button class="btn btn-ghost btn-sm" onclick="cbExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="cbExport('xlsx')">Excel</button></div>
  ${asCards([['মোট কম্বো',_asBn(A.length)+'টি'],['চালু',_asBn(on.length)+'টি'],['মোট বিক্রি',_asBn(A.reduce((a,x)=>a+x.sv.q,0))+' সেট'],['কম্বো থেকে আয়',fmt(A.reduce((a,x)=>a+x.sv.r,0))]])}
  ${A.length?`<div class="po-list">${A.map(x=>{const w=[];if(x.gone)w.push('একটি পণ্য মুছে গেছে');if(x.b.price>x.normal&&x.normal>0)w.push('আলাদা কিনলে সস্তা পড়ে');if(x.m!==null&&x.m<0)w.push('লোকসানে বিক্রি হচ্ছে');if(x.b.active!==false&&x.poss===0)w.push('স্টক নেই');
    return `<div class="po-card ${x.b.active===false?'cb-off':''}"><div class="po-h"><b>🎁 ${_asE(x.b.name)}</b><span class="ro-b ${x.b.active===false?'na':'ok'}">${x.b.active===false?'বন্ধ':'চালু'}</span></div>
    <div class="po-it">${(x.b.items||[]).map(it=>{const p=DB.products.find(y=>y.id===it.id);return `<span>${_asE(p?p.name:'(মুছে গেছে)')} ×${it.qty}</span>`;}).join('')}</div>
    <div class="cb-nums"><div><small>কম্বো দাম</small><b>${fmt(x.b.price)}</b></div><div><small>আলাদা কিনলে</small><b>${fmt(x.normal)}</b></div><div><small>কাস্টমারের সাশ্রয়</small><b class="${x.save>0?'up':'dn'}">${fmt(x.save)}${x.normal?' ('+_asBn(Math.round(x.save/x.normal*100))+'%)':''}</b></div><div><small>মার্জিন</small><b class="${x.m!==null&&x.m<10?'dn':''}">${x.m===null?'ক্রয়দাম নেই':_asBn(Math.round(x.m))+'%'}</b></div><div><small>বানানো সম্ভব</small><b>${_asBn(x.poss)} সেট</b></div><div><small>বিক্রি হয়েছে</small><b>${_asBn(x.sv.q)} সেট</b></div></div>
    ${w.map(t=>`<div class="pf-warn cb-w">⚠️ ${t}</div>`).join('')}
    <div class="po-f"><span></span><div class="as-act"><button class="btn btn-ghost btn-sm" onclick="cbToggle(${x.i})">${x.b.active===false?'▶️ চালু':'⏸️ বন্ধ'}</button><button class="btn btn-ghost btn-sm" onclick="addBundleToPOS(${x.i})">🛒 POS</button><button class="btn btn-warn btn-sm" onclick="openBundleModal(${x.i})">✏️</button><button class="btn btn-danger btn-sm" onclick="deleteBundle(${x.i})">🗑️</button></div></div></div>`;}).join('')}</div>`:'<div class="sr-empty">কোনো কম্বো নেই। "নতুন কম্বো" চেপে একসাথে কয়েকটি পণ্যের ছাড়ের প্যাক বানান।</div>'}`;
}
/* কম্বো বিক্রিতে উপাদান পণ্যের স্টক কাটা (আগে কাটত না) */
(function(){
  const oc=window._commitSale;if(oc)window._commitSale=function(sale){
    try{posBill.forEach(ci=>{const m=/^bundle_(\d+)_/.exec(ci.productId||'');if(!m)return;const b=(DB.settings.bundles||[])[+m[1]];if(!b)return;
      (b.items||[]).forEach(it=>{const p=DB.products.find(x=>x.id===it.id);if(p){const q=it.qty*ci.qty;p.stock-=q;try{logStockMovement(p.id,'out',q,'কম্বো '+b.name+' — '+sale.id);}catch(e){}}});});}catch(e){console.error(e);}
    return oc.apply(this,arguments);};
  ['saveBundle','deleteBundle'].forEach(n=>{const o=window[n];if(!o)return;window[n]=function(){const r=o.apply(this,arguments);setTimeout(()=>{const p=$('page-combos');if(p&&p.classList.contains('active'))asRender('combos');},80);return r;};});
})();
asReg({id:'combos',icon:'🎁',label:'কম্বো ম্যানেজার',title:'কম্বো / বান্ডেল ম্যানেজার',sub:'কম্বো ডিলের দাম, সাশ্রয়, মার্জিন, স্টক ও বিক্রি একজায়গায়',after:'coupons',render:_cbRender});
