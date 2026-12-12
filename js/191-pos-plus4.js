// ══════════════════════════════════════
//  🖥️ POS v164: বিল সহকারী — লাইভ লাভ, ঝুঁকি সতর্কতা, অ্যাড-অন পণ্য
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  let pairCache=null,pairAt=0;
  function pairs(){
    if(pairCache&&Date.now()-pairAt<60000&&pairCache.n===DB.sales.length) return pairCache.m;
    const m={},from=localDate(new Date(Date.now()-90*86400000));
    DB.sales.forEach(s=>{
      if(localDate(s.time)<from) return;
      const ids=[...new Set((s.items||[]).map(i=>i.productId).filter(Boolean))];
      if(ids.length<2||ids.length>12) return;
      ids.forEach(a=>ids.forEach(b=>{if(a!==b){(m[a]=m[a]||{})[b]=(m[a][b]||0)+1;}}));
    });
    pairCache={m,n:DB.sales.length};pairAt=Date.now();return m;
  }
  function render(){
    const items=document.getElementById('posBillItems');if(!items||typeof posBill==='undefined') return;
    let box=document.getElementById('pos5');
    if(!posBill.length){if(box) box.remove();return;}
    if(!box){box=document.createElement('div');box.id='pos5';box.className='pos5';items.insertAdjacentElement('afterend',box);}
    const pm={};DB.products.forEach(p=>pm[p.id]=p);
    let rev=0,prof=0,known=0;const warns=[];
    posBill.forEach(i=>{
      const p=pm[i.productId],line=(+i.price||0)*(+i.qty||0);rev+=line;
      if(p&&+p.cost>0){known+=line;prof+=((+i.price||0)-p.cost)*i.qty;if(i.price<p.cost) warns.push({t:'bad',x:L(`${i.name}: দাম ক্রয়দামের নিচে`,`${i.name}: priced below cost`)});}
      if(p&&i.qty>=p.stock&&p.stock>0) warns.push({t:'warn',x:L(`${i.name}: সব স্টক (${p.stock}) কার্টে`,`${i.name}: all ${p.stock} in stock added`)});
    });
    const mg=known>0?prof/known*100:null;
    // add-ons
    const inCart=new Set(posBill.map(i=>i.productId)),sc={},pr=pairs();
    inCart.forEach(id=>Object.entries(pr[id]||{}).forEach(([b,c])=>{if(!inCart.has(b)) sc[b]=(sc[b]||0)+c;}));
    const add=Object.entries(sc).filter(([id])=>pm[id]&&pm[id].stock>0&&pm[id].active!==false).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const qty=sum=>posBill.reduce((s,i)=>s+(+i.qty||0),0);
    box.innerHTML=`<div class="pos5-row"><span>💹 ${L('আনুমানিক লাভ','Est. profit')}</span><b data-no-i18n class="${prof<0?'neg':''}">${known>0?fmt(prof)+(mg!=null?` · ${mg.toFixed(0)}%`:''):'—'}</b></div>
    <div class="pos5-row sm"><span>${L('মোট পিস','Total pcs')}</span><b data-no-i18n>${qty()}</b><span>${L('গড় দাম','Avg price')}</span><b data-no-i18n>${fmt(rev/Math.max(qty(),1))}</b></div>
    ${warns.map(w=>`<div class="pos5-w ${w.t}" data-no-i18n>${w.t==='bad'?'🚫':'⚠️'} ${w.x}</div>`).join('')}
    ${add.length?`<div class="pos5-add"><small>${L('সাথে বেশি কেনা হয়','Often bought together')}</small><div>${add.map(([id])=>`<button type="button" onclick="addToPOS('${id}')" data-no-i18n>${pm[id].icon||'📦'} ${_esc(pm[id].name)} <b>${fmt(pm[id].price)}</b></button>`).join('')}</div></div>`:''}`;
  }
  const o=window.updatePosBill;
  window.updatePosBill=function(){const r=o.apply(this,arguments);try{render();}catch(e){console.error(e);}return r;};
})();
