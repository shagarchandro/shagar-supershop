/* ══ ডেড স্টক প্লাস (v140): বয়স-ভিত্তিক ভাগ, ক্যাটাগরি অনুযায়ী আটকে থাকা মূলধন, খোঁজা, ক্লিয়ারেন্স ক্যাম্পেইন (প্রিভিউসহ বাল্ক ছাড়), প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const q={s:'',pc:20,min:90};
  function list(days){
    const last={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const d=new Date(s.time||s.date).getTime();(s.items||[]).forEach(i=>{const k=i.productId||i.id;if(k&&d>(last[k]||0))last[k]=d;});});
    const now=Date.now();
    return DB.products.filter(p=>p.active!==false&&p.stock>0).map(p=>{const l=last[p.id],age=l?Math.floor((now-l)/864e5):null;return {p,age,cost:+p.cost>0?+p.cost:null,v:p.stock*(+p.cost>0?p.cost:p.price)};}).filter(r=>r.age===null||r.age>=days).sort((a,b)=>b.v-a.v);
  }
  const catName=id=>{const c=(DB.cats||[]).find(x=>x.id===id);return c?c.name:L('অন্যান্য','Other');};
  window.dk5Q=function(v){q.s=(v||'').trim().toLowerCase();filt();};
  function filt(){
    document.querySelectorAll('#page-deadstock tbody tr').forEach(tr=>{tr.style.display=!q.s||tr.textContent.toLowerCase().includes(q.s)?'':'none';});
  }
  const newPrice=(p,pc)=>Math.round(p.price*(100-pc)/100);
  window.dk5Plan=function(){
    const rows=list(q.min),n=rows.length;
    const loss=rows.filter(r=>r.cost&&newPrice(r.p,q.pc)<r.cost),rec=rows.reduce((s,r)=>s+newPrice(r.p,q.pc)*r.p.stock,0);
    openModal('🏷️ '+L('ক্লিয়ারেন্স ক্যাম্পেইন','Clearance campaign'),`<div class="dk5-f"><label>${L('কতদিন বিক্রি নেই','Not sold for')} <select id="dk5Min" onchange="dk5Set()">${[30,60,90,180].map(d=>`<option value="${d}" ${d===q.min?'selected':''}>${N(d)} ${L('দিন+','days+')}</option>`).join('')}</select></label>
      <label>${L('ছাড়','Discount')} <input id="dk5Pc" type="number" min="1" max="90" value="${q.pc}" style="width:70px" onchange="dk5Set()"> %</label></div>
      <div class="dk5-kv" data-no-i18n><span>${L('পণ্য','Products')}<b>${N(n)}</b></span><span>${L('আনুমানিক নগদ ফেরত (সব বিক্রি হলে)','Est. cash if all sold')}<b>${E(fmt(rec))}</b></span><span>${L('আটকে থাকা মূলধন','Locked capital')}<b>${E(fmt(rows.reduce((s,r)=>s+r.v,0)))}</b></span></div>
      ${loss.length?`<div class="dk5-w">⚠️ ${L(`${N(loss.length)}টি পণ্যের নতুন দাম ক্রয়মূল্যের নিচে যাবে — লোকসান হবে`,`${loss.length} product(s) would sell below cost`)}</div>`:''}
      <div class="dk5-pv">${rows.slice(0,40).map(r=>`<div data-no-i18n><span>${E(r.p.icon||'📦')} ${E(r.p.name)}</span><s>${E(fmt(r.p.price))}</s><b class="${r.cost&&newPrice(r.p,q.pc)<r.cost?'bad':''}">${E(fmt(newPrice(r.p,q.pc)))}</b></div>`).join('')||`<p class="pf-n">${L('কোনো পণ্য নেই','No products')}</p>`}${n>40?`<small>+${N(n-40)} ${L('আরও','more')}</small>`:''}</div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="dk5Apply()" ${n?'':'disabled'}>🏷️ ${L('সবগুলোতে ছাড় দিন','Apply to all')}</button>`);
  };
  window.dk5Set=function(){q.min=+($('dk5Min')||{value:q.min}).value;q.pc=Math.min(90,Math.max(1,Math.floor(+($('dk5Pc')||{value:q.pc}).value||20)));dk5Plan();};
  window.dk5Apply=function(){
    const rows=list(q.min);if(!rows.length)return;
    confirm2(L(`${N(rows.length)}টি পণ্যের দাম ${N(q.pc)}% কমাবেন? (আগের দাম MRP হিসেবে থাকবে)`,`Cut prices of ${rows.length} product(s) by ${q.pc}%? (old price kept as MRP)`),()=>{
      rows.forEach(({p})=>{if(!(p.mrp>p.price))p.mrp=p.price;p.price=newPrice(p,q.pc);});
      save(KEYS.products,DB.products);try{logActivity('🏷️','ডেড স্টক ক্লিয়ারেন্স',rows.length+'টি −'+q.pc+'%');}catch(e){}
      closeModal();toast(L('দাম আপডেট হয়েছে ✅','Prices updated ✅'),'success');asRender('deadstock');});
  };
  window.dk5Print=function(){
    const rows=list(_ddk.days);if(!rows.length){toast(L('ডেড স্টক নেই','No dead stock'),'warn');return;}
    const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Dead stock</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>🧊 ${L('ডেড স্টক তালিকা','Dead stock list')} (${N(_ddk.days)}+ ${L('দিন','days')})</h2><p>${L('আটকে থাকা মূলধন','Locked capital')}: <b>${E(fmt(rows.reduce((s,r)=>s+r.v,0)))}</b></p><table><tr><th>#</th><th>${L('পণ্য','Product')}</th><th>${L('স্টক','Stock')}</th><th>${L('শেষ বিক্রি','Last sold')}</th><th>${L('মূল্য','Value')}</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${E(r.p.name)}</td><td>${r.p.stock}</td><td>${r.age===null?L('কখনো না','Never'):r.age+' '+L('দিন আগে','d ago')}</td><td>${E(fmt(r.v))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#dk5');if(old)old.remove();
    const rows=list(_ddk.days);if(!rows.length)return;
    const tot=rows.reduce((s,r)=>s+r.v,0)||1;
    const B=[[L('কখনো বিক্রি হয়নি','Never sold'),r=>r.age===null,'#d92d20'],['180+',r=>r.age!==null&&r.age>=180,'#f59e0b'],['90–179',r=>r.age!==null&&r.age>=90&&r.age<180,'#eab308'],['60–89',r=>r.age!==null&&r.age>=60&&r.age<90,'#3b82f6'],['30–59',r=>r.age!==null&&r.age>=30&&r.age<60,'#16a34a']];
    const bk=B.map(([l,f,c])=>{const a=rows.filter(f);return {l,c,n:a.length,v:a.reduce((s,r)=>s+r.v,0)};}).filter(x=>x.n);
    const cat={};rows.forEach(r=>{const k=catName(r.p.cat);cat[k]=(cat[k]||0)+r.v;});
    const cl=Object.entries(cat).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const w=document.createElement('div');w.id='dk5';w.className='dk5';
    w.innerHTML=`<div class="dk5-st" role="img" aria-label="${L('বয়স অনুযায়ী ভাগ','Split by age')}">${bk.map(x=>`<i style="flex:${x.v};background:${x.c}" title="${E(x.l)}: ${E(fmt(x.v))}"></i>`).join('')}</div>
    <div class="dk5-lg">${bk.map(x=>`<span data-no-i18n><i style="background:${x.c}"></i>${E(x.l)} · ${N(x.n)}${L('টি','')} · ${E(fmt(x.v))} (${Math.round(x.v/tot*100)}%)</span>`).join('')}</div>
    <div class="dk5-g"><div class="dk5-c"><h4>📂 ${L('ক্যাটাগরি অনুযায়ী আটকে থাকা মূলধন','Locked capital by category')}</h4>${cl.map(([k,v])=>`<div class="dk5-r"><span data-no-i18n>${E(k)}</span><div><i style="width:${Math.round(v/cl[0][1]*100)}%"></i></div><b data-no-i18n>${E(fmt(v))}</b></div>`).join('')}</div>
    <div class="dk5-c dk5-a"><h4>🏷️ ${L('দ্রুত মূলধন ফেরত আনুন','Free up cash fast')}</h4><p>${L('একসাথে অনেক পণ্যে ছাড় দিন — আগে প্রিভিউ দেখে নিন।','Discount many products at once — preview first.')}</p><button class="btn btn-primary btn-sm" onclick="dk5Plan()">🏷️ ${L('ক্লিয়ারেন্স ক্যাম্পেইন','Clearance campaign')}</button> <button class="btn btn-ghost btn-sm" onclick="dk5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div></div>
    <div class="dk5-s"><label><span aria-hidden="true">🔎</span><input type="search" placeholder="${L('পণ্যের নাম খুঁজুন…','Search product…')}" value="${E(q.s)}" oninput="dk5Q(this.value)" aria-label="${L('পণ্য খুঁজুন','Search product')}"></label></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    filt();
  }
  const p=_asPages.find(x=>x.id==='deadstock');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
