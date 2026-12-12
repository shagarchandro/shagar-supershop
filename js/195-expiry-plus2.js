// ══════════════════════════════════════
//  ⏳ ব্যাচ ও মেয়াদ v168: বিক্রি-পূর্বাভাস (FEFO), স্টক-ব্যাচ মিল, ব্যাচ সম্পাদনা, সাপ্লায়ার ফেরত
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const N=v=>window.LANG==='en'?String(v):_asBn(v);
  const cost=p=>+p.cost>0?+p.cost:+p.price||0;
  function rate30(){
    const since=Date.now()-30*864e5,m={};
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const t=new Date(s.time||s.date).getTime();if(isNaN(t)||t<since)return;(s.items||[]).forEach(i=>{const k=i.productId||i.id;m[k]=(m[k]||0)+(+i.qty||0);});});
    return m;
  }
  // FEFO: আগের মেয়াদের ব্যাচ আগে বিক্রি হয় ধরে প্রতিটি ব্যাচের নষ্ট হওয়ার ঝুঁকি
  function forecast(){
    const sold=rate30(),by={};
    _bxpList().forEach(b=>{const p=DB.products.find(x=>x.id===b.pid);if(p)(by[p.id]=by[p.id]||[]).push({b,p,d:_opDays(b.exp)});});
    const out=[];
    Object.values(by).forEach(arr=>{
      arr.sort((a,c)=>a.d-c.d);const rate=(sold[arr[0].p.id]||0)/30;let used=0;
      arr.forEach(x=>{
        if(x.d<0){out.push(Object.assign(x,{waste:x.b.qty,cap:0,expired:true,rate}));return;}
        const cap=Math.max(0,Math.floor(rate*x.d)-used),sell=Math.min(x.b.qty,cap);used+=sell;
        out.push(Object.assign(x,{waste:x.b.qty-sell,cap:sell,rate,expired:false}));
      });
    });
    return out.sort((a,b)=>a.d-b.d);
  }
  function action(x){
    if(x.expired) return ['bad',L('স্টক থেকে বাদ দিন','Write off')];
    if(x.waste<=0) return ['ok',L('ঠিক আছে — সময়মতো বিক্রি হবে','On track')];
    if(x.rate===0) return ['bad',L('বিক্রি নেই — ছাড়/ফেরত দিন','No sales — discount or return')];
    if(x.d<=7) return ['bad',L('এখনই ছাড় দিন','Discount now')];
    return ['warn',L('ছাড় বা কম্বোতে দিন','Discount or bundle')];
  }
  function mismatch(){
    const by={};_bxpList().forEach(b=>{by[b.pid]=(by[b.pid]||0)+(+b.qty||0);});
    return Object.keys(by).map(id=>{const p=DB.products.find(x=>x.id===id);return p&&p.stock!==by[id]?{p,bq:by[id]}:null;}).filter(Boolean);
  }
  window.bx6Edit=function(id){
    const b=_bxpList().find(x=>x.id===id);if(!b) return;const p=DB.products.find(x=>x.id===b.pid);
    openModal('✏️ '+L('ব্যাচ সম্পাদনা','Edit batch'),`<div class="form-group"><label>${L('পণ্য','Product')}</label><input value="${_asE(p?p.name:'')}" disabled></div>
    <div class="two-col"><div class="form-group"><label>${L('পরিমাণ','Quantity')}</label><input id="bx6Q" type="number" min="1" value="${+b.qty||1}"></div>
    <div class="form-group"><label>${L('মেয়াদ শেষ','Expiry date')}</label><input id="bx6E" type="date" value="${_asE(b.exp||'')}"></div></div>
    <div class="form-group"><label>${L('নোট','Note')}</label><input id="bx6N" value="${_asE(b.note||'')}"></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="bx6Save('${_asE(id)}')">💾 ${L('সেভ','Save')}</button>`);
  };
  window.bx6Save=function(id){
    const q=+$('bx6Q').value,e=$('bx6E').value;if(!(q>0)||!e){toast(L('পরিমাণ ও মেয়াদ দিন','Enter quantity and date'),'warn');return;}
    const l=_bxpList().map(x=>x.id===id?Object.assign({},x,{qty:q,exp:e,note:($('bx6N').value||'').trim()}):x);
    _asSv('ss_batches',l);closeModal();toast(L('ব্যাচ হালনাগাদ হয়েছে ✅','Batch updated ✅'),'success');asRender('expiry');
  };
  window.bx6Fix=function(pid){
    const p=DB.products.find(x=>x.id===pid);if(!p) return;
    const bq=_bxpList().filter(b=>b.pid===pid).reduce((s,b)=>s+(+b.qty||0),0);
    confirm2(L(`"${p.name}" এর স্টক ${p.stock} থেকে ব্যাচ-যোগফল ${bq} করবেন?`,`Set "${p.name}" stock from ${p.stock} to batch total ${bq}?`),()=>{
      try{if(typeof logStockMovement==='function')logStockMovement(p.id,bq>p.stock?'in':'out',Math.abs(bq-p.stock),'ব্যাচ মিলানো');}catch(e){}
      p.stock=bq;save(KEYS.products,DB.products);toast(L('স্টক মেলানো হয়েছে ✅','Stock aligned ✅'),'success');asRender('expiry');});
  };
  window.bx6Ret=function(i){
    const g=groups(),k=Object.keys(g)[i];if(k==null) return;
    const t=`↩️ *${DB.settings.name||'SuperShop'}* — ${L('মেয়াদি মাল ফেরত/বদল অনুরোধ','Near-expiry return/exchange request')}\n${L('প্রিয়','Dear')} ${k},\n\n`+g[k].map(x=>`• ${x.p.name} — ${x.waste} ${L('পিস','pcs')} (${L('মেয়াদ','exp')} ${x.b.exp})`).join('\n')+`\n\n${L('ফেরত বা বদলের ব্যবস্থা করলে ভালো হয়। ধন্যবাদ।','Please arrange a return or exchange. Thanks.')}`;
    const s=(DB.settings.suppliers||[]).find(x=>x.name===k);
    if(s&&s.phone) window.open(`https://wa.me/${waNumber(s.phone)}?text=${encodeURIComponent(t)}`,'_blank');
    else{try{navigator.clipboard.writeText(t).then(()=>toast(L('সাপ্লায়ারের ফোন নেই — বার্তা কপি হয়েছে','No supplier phone — message copied'),'info'),()=>{});}catch(e){}}
  };
  function groups(){const g={};forecast().filter(x=>!x.expired&&x.waste>0&&x.p.supplierId).forEach(x=>{(g[x.p.supplierId]=g[x.p.supplierId]||[]).push(x);});return g;}
  function panel(box){
    const old=box.querySelector('#bx6');if(old)old.remove();
    const F=forecast();if(!F.length) return;
    const risk=F.filter(x=>!x.expired&&x.waste>0),rv=risk.reduce((s,x)=>s+x.waste*cost(x.p),0),ok=F.filter(x=>!x.expired&&x.waste<=0).length;
    const mm=mismatch(),g=groups(),gk=Object.keys(g);
    const w=document.createElement('div');w.id='bx6';w.className='bx6';
    w.innerHTML=`<h4 class="st-h">🔮 ${L('মেয়াদের আগে কতটা বিক্রি হবে (গত ৩০ দিনের গতিতে)','Will it sell before expiry? (30-day pace)')}</h4>
    <div class="bx6-kp" data-no-i18n><div class="${risk.length?'bad':''}"><small>${L('নষ্ট হওয়ার ঝুঁকি','At risk of waste')}</small><b>${fmt(rv)}</b><em>${N(risk.length)} ${L('ব্যাচ','batches')}</em></div><div><small>${L('সময়মতো বিক্রি হবে','Will sell in time')}</small><b>${N(ok)}</b><em>${L('ব্যাচ','batches')}</em></div><div class="${mm.length?'warn':''}"><small>${L('স্টক ≠ ব্যাচ','Stock ≠ batches')}</small><b>${N(mm.length)}</b><em>${L('পণ্য','products')}</em></div></div>
    ${F.length?`<div class="table-wrap"><table class="as-tbl bx6-t"><thead><tr><th>${L('পণ্য','Product')}</th><th>${L('মেয়াদ','Expiry')}</th><th>${L('ব্যাচ','Batch')}</th><th>${L('বিক্রি হবে','Will sell')}</th><th>${L('নষ্ট হতে পারে','May waste')}</th><th>${L('করণীয়','Action')}</th><th></th></tr></thead><tbody>${F.slice(0,40).map(x=>{const a=action(x);return `<tr><td data-l="${L('পণ্য','Product')}" data-no-i18n><b>${_asE(x.p.name)}</b></td><td data-l="${L('মেয়াদ','Expiry')}" data-no-i18n>${x.d<0?L(`${N(-x.d)} দিন আগে শেষ`,`${-x.d}d ago`):L(`${N(x.d)} দিন`,`${x.d}d`)}</td><td data-l="${L('ব্যাচ','Batch')}" data-no-i18n>${N(x.b.qty)}</td><td data-l="${L('বিক্রি হবে','Will sell')}" data-no-i18n>${N(x.cap)}</td><td data-l="${L('নষ্ট হতে পারে','May waste')}" data-no-i18n><b class="${x.waste>0?'bx6-r':''}">${N(x.waste)}</b>${x.waste>0?` <small>${fmt(x.waste*cost(x.p))}</small>`:''}</td><td data-l="${L('করণীয়','Action')}" data-no-i18n><span class="bx6-a ${a[0]}">${a[1]}</span></td><td><button class="btn btn-ghost btn-sm" onclick="bx6Edit('${_asE(x.b.id)}')" aria-label="${L('সম্পাদনা','Edit')}">✏️</button></td></tr>`;}).join('')}</tbody></table></div>`:''}
    ${mm.length?`<div class="bx6-mm"><b>⚖️ ${L('স্টক আর ব্যাচের যোগফল মিলছে না','Stock and batch totals differ')}</b>${mm.slice(0,8).map(x=>`<div data-no-i18n><span>${_asE(x.p.name)}: ${L('স্টক','stock')} ${N(x.p.stock)} · ${L('ব্যাচ','batches')} ${N(x.bq)}</span><button class="btn btn-ghost btn-sm" onclick="bx6Fix('${_asE(x.p.id)}')">${L('ব্যাচে মেলান','Align to batches')}</button></div>`).join('')}</div>`:''}
    ${gk.length?`<div class="bx6-sup"><b>↩️ ${L('সাপ্লায়ারকে ফেরত/বদলের অনুরোধ','Ask suppliers for return/exchange')}</b><div>${gk.map((k,i)=>`<button class="btn btn-ghost btn-sm" onclick="bx6Ret(${i})" data-no-i18n>🏭 ${_asE(k)} · ${N(g[k].length)} ${L('ব্যাচ','batches')} · ${fmt(g[k].reduce((s,x)=>s+x.waste*cost(x.p),0))}</button>`).join('')}</div></div>`:''}`;
    const ref=box.querySelector('#bx5')||box.querySelector('.sa-cards,.as-cards')||box.firstChild;
    ref.insertAdjacentElement('afterend',w);
  }
  const p=_asPages.find(x=>x.id==='expiry');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},800);
})();
