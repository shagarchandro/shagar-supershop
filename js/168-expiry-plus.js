/* ══ ব্যাচ ও মেয়াদ প্লাস (v141): ৮ সপ্তাহের মেয়াদ টাইমলাইন, ঝুঁকিতে থাকা মূল্য, ফিল্টার, মেয়াদি পণ্যে ছাড় ক্যাম্পেইন, বাদ-দেওয়া ক্ষতির হিসাব, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const LOSS='ss_bx_loss',st={f:'all',days:14,pc:25};
  const cost=p=>+p.cost>0?+p.cost:+p.price||0;
  function rows(){
    const r=[];_bxpList().forEach(b=>{const p=DB.products.find(x=>x.id===b.pid);if(p)r.push({b,p,d:_opDays(b.exp),qty:b.qty});});
    DB.products.forEach(p=>{if(p.expiryDate&&p.stock>0&&!r.some(x=>x.p.id===p.id))r.push({b:{id:'',exp:p.expiryDate},p,d:_opDays(p.expiryDate),qty:p.stock,leg:true});});
    return r.sort((a,b)=>a.d-b.d);
  }
  const val=a=>a.reduce((s,r)=>s+r.qty*cost(r.p),0);
  const losses=()=>_asLS(LOSS,[]);
  /* বাদ দেওয়া হলে ক্ষতি রেকর্ড */
  const ol=window.logStockMovement;
  if(typeof ol==='function')window.logStockMovement=function(pid,type,qty,reason){
    const r=ol.apply(this,arguments);
    try{if(reason==='মেয়াদ-উত্তীর্ণ বাদ'){const p=DB.products.find(x=>x.id===pid),a=losses();a.unshift({t:new Date().toISOString(),n:p?p.name:'',q:+qty||0,v:(+qty||0)*(p?cost(p):0)});_asSv(LOSS,a.slice(0,200));}}catch(e){console.error(e);}
    return r;
  };
  window.bx5F=function(f){st.f=f;asRender('expiry');};
  const np=(p,pc)=>Math.round(p.price*(100-pc)/100);
  const targets=()=>{const seen={};return rows().filter(r=>r.d>=0&&r.d<=st.days).filter(r=>{if(seen[r.p.id])return false;seen[r.p.id]=1;return true;});};
  window.bx5Plan=function(){
    const t=targets(),rec=t.reduce((s,r)=>s+np(r.p,st.pc)*r.qty,0),bad=t.filter(r=>np(r.p,st.pc)<cost(r.p)&&+r.p.cost>0);
    openModal('🏷️ '+L('মেয়াদি পণ্যে ছাড়','Near-expiry discount'),`<div class="bx5-f"><label>${L('মেয়াদ শেষ হবে','Expiring within')} <select id="bx5D" onchange="bx5Set()">${[7,14,30].map(d=>`<option value="${d}" ${d===st.days?'selected':''}>${N(d)} ${L('দিনের মধ্যে','days')}</option>`).join('')}</select></label><label>${L('ছাড়','Discount')} <input id="bx5P" type="number" min="1" max="90" value="${st.pc}" style="width:70px" onchange="bx5Set()"> %</label></div>
      <div class="bx5-kv" data-no-i18n><span>${L('পণ্য','Products')}<b>${N(t.length)}</b></span><span>${L('আনুমানিক নগদ','Est. cash')}<b>${E(fmt(rec))}</b></span></div>
      ${bad.length?`<div class="bx5-w">⚠️ ${L(`${N(bad.length)}টি পণ্য ক্রয়মূল্যের নিচে বিক্রি হবে — তবু নষ্ট হওয়ার চেয়ে ভালো কি না ভেবে দেখুন`,`${bad.length} product(s) would sell below cost — still may beat throwing them away`)}</div>`:''}
      <div class="bx5-pv">${t.slice(0,40).map(r=>`<div data-no-i18n><span>${E(r.p.icon||'📦')} ${E(r.p.name)} <small>${N(r.d)}${L('দি','d')}</small></span><s>${E(fmt(r.p.price))}</s><b>${E(fmt(np(r.p,st.pc)))}</b></div>`).join('')||`<p class="pf-n">${L('এই সময়ে মেয়াদ শেষ হওয়ার মতো পণ্য নেই','Nothing expiring in this window')}</p>`}</div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="bx5Apply()" ${t.length?'':'disabled'}>🏷️ ${L('ছাড় দিন','Apply')}</button>`);
  };
  window.bx5Set=function(){st.days=+($('bx5D')||{value:st.days}).value;st.pc=Math.min(90,Math.max(1,Math.floor(+($('bx5P')||{value:st.pc}).value||25)));bx5Plan();};
  window.bx5Apply=function(){
    const t=targets();if(!t.length)return;
    confirm2(L(`${N(t.length)}টি পণ্যের দাম ${N(st.pc)}% কমাবেন? (আগের দাম MRP হিসেবে থাকবে। ছাড় পণ্যের সব স্টকে প্রযোজ্য হবে।)`,`Cut ${t.length} product price(s) by ${st.pc}%? (old price kept as MRP; applies to all stock of the product)`),()=>{
      t.forEach(({p})=>{if(!(p.mrp>p.price))p.mrp=p.price;p.price=np(p,st.pc);});save(KEYS.products,DB.products);
      try{logActivity('🏷️','মেয়াদি পণ্যে ছাড়',t.length+'টি −'+st.pc+'%');}catch(e){}closeModal();toast(L('দাম আপডেট হয়েছে ✅','Prices updated ✅'),'success');asRender('expiry');});
  };
  window.bx5Print=function(){
    const r=rows();if(!r.length){toast(L('কোনো ব্যাচ নেই','No batches'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Expiry</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>⏳ ${L('মেয়াদ তালিকা','Expiry list')}</h2><table><tr><th>${L('পণ্য','Product')}</th><th>${L('পরিমাণ','Qty')}</th><th>${L('মেয়াদ','Expiry')}</th><th>${L('অবস্থা','Status')}</th><th>${L('মূল্য','Value')}</th></tr>${r.map(x=>`<tr><td>${E(x.p.name)}${x.b.note?' ('+E(x.b.note)+')':''}</td><td>${x.qty}</td><td>${E(x.b.exp)}</td><td>${x.d<0?L('মেয়াদ শেষ','Expired'):x.d+' '+L('দিন বাকি','d left')}</td><td>${E(fmt(x.qty*cost(x.p)))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#bx5');if(old)old.remove();
    const R=rows();if(!R.length&&!losses().length)return;
    const wk=[];for(let i=0;i<8;i++)wk.push({n:0,v:0});let ex={n:0,v:0};
    R.forEach(r=>{if(r.d<0){ex.n++;ex.v+=r.qty*cost(r.p);}else{const i=Math.floor(r.d/7);if(i<8){wk[i].n++;wk[i].v+=r.qty*cost(r.p);}}});
    const mx=Math.max(1,ex.v,...wk.map(x=>x.v)),at=R.filter(r=>r.d<=30),atv=val(at);
    const m=new Date().toISOString().slice(0,7),ls=losses().filter(x=>String(x.t).slice(0,7)===m),lv=ls.reduce((s,x)=>s+x.v,0);
    const F=[['all',L('সব','All'),()=>true],['exp',L('মেয়াদ শেষ','Expired'),r=>r.d<0],['w',L('৭ দিনে','7 days'),r=>r.d>=0&&r.d<=7],['m',L('৩০ দিনে','30 days'),r=>r.d>7&&r.d<=30],['ok',L('নিরাপদ','Safe'),r=>r.d>30]];
    const col=(n,v,lab,bad)=>`<div class="bx5-col ${bad?'bad':''}" title="${E(lab)}: ${N(n)} · ${E(fmt(v))}"><b data-no-i18n>${n||''}</b><i style="height:${v?Math.max(6,Math.round(v/mx*100)):2}%"></i><span data-no-i18n>${E(lab)}</span></div>`;
    const w=document.createElement('div');w.id='bx5';w.className='bx5';
    w.innerHTML=`<div class="bx5-kp"><div><small>${L('৩০ দিনে ঝুঁকিতে থাকা মূল্য','Value at risk (30 days)')}</small><b data-no-i18n class="${atv?'bad':''}">${E(fmt(atv))}</b></div><div><small>${L('এই মাসে বাদ দেওয়া ক্ষতি','Written off this month')}</small><b data-no-i18n class="${lv?'bad':''}">${E(fmt(lv))}</b><em data-no-i18n>${N(ls.length)} ${L('বার','times')}</em></div></div>
    <h4 class="st-h">📅 ${L('মেয়াদ টাইমলাইন (ক্রয়মূল্যে)','Expiry timeline (at cost)')}</h4><div class="bx5-ch" role="img" aria-label="${L('৮ সপ্তাহের মেয়াদ চার্ট','8-week expiry chart')}">${col(ex.n,ex.v,L('শেষ','Expired'),true)}${wk.map((x,i)=>col(x.n,x.v,i===0?L('এ সপ্তাহ','This wk'):'+'+i+L('সপ্তা','w'),i===0&&x.n>0)).join('')}</div>
    <div class="bx5-bar"><span class="bx5-fl" role="group">${F.map(([k,l,f])=>`<button type="button" class="${st.f===k?'on':''}" aria-pressed="${st.f===k}" onclick="bx5F('${k}')">${l} (${N(R.filter(f).length)})</button>`).join('')}</span><span class="spacer"></span><button class="btn btn-primary btn-sm" onclick="bx5Plan()">🏷️ ${L('মেয়াদি পণ্যে ছাড়','Near-expiry discount')}</button><button class="btn btn-ghost btn-sm" onclick="bx5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    /* সারি ফিল্টার */
    const f=F.find(x=>x[0]===st.f)[2];
    box.querySelectorAll('tbody tr').forEach((tr,i)=>{tr.style.display=R[i]&&!f(R[i])?'none':'';});
  }
  const p=_asPages.find(x=>x.id==='expiry');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
