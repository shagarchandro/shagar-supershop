/* ══ ক্যাটাগরি প্লাস ৩ (v160): স্টক-বনাম-বিক্রয় ভারসাম্য (অতিরিক্ত/কম স্টক ক্যাটাগরি), আটকে থাকা মূলধন (৩০ দিনে বিক্রি নেই), ক্যাটাগরিহীন পণ্য সতর্কতা ও এক ক্লিকে ঠিক করা, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const pv=p=>(+p.stock||0)*((+p.cost>0)?+p.cost:(+p.price||0));
  function data(){
    const from=Date.now()-30*864e5,rev={};
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{const p=DB.products.find(x=>x.id===i.productId)||DB.products.find(x=>x.name===i.name);if(p)rev[p.cat]=(rev[p.cat]||0)+(+i.qty||0)*(+i.price||0);});});
    const ids=new Set((DB.cats||[]).map(c=>c.id)),act=DB.products.filter(p=>p.active!==false);
    const rows=(DB.cats||[]).map(c=>{const ps=act.filter(p=>p.cat===c.id);return {c,n:ps.length,sv:ps.reduce((a,p)=>a+pv(p),0),rv:rev[c.id]||0};}).filter(r=>r.n);
    const ST=rows.reduce((a,r)=>a+r.sv,0)||1,RT=rows.reduce((a,r)=>a+r.rv,0)||0;
    rows.forEach(r=>{r.ss=r.sv/ST*100;r.rs=RT?r.rv/RT*100:0;r.v=r.rv<=0&&r.sv>0?'dead':(RT&&r.ss>=8&&r.ss>=r.rs*2)?'over':(RT&&r.rs>=r.ss*1.5&&r.rv>0)?'under':'';});
    const orphan=act.filter(p=>!ids.has(p.cat));
    return {rows:rows.sort((a,b)=>b.sv-a.sv),orphan,RT,locked:rows.filter(r=>r.v==='dead').reduce((a,r)=>a+r.sv,0)};
  }
  const VL={dead:['💤',L('৩০ দিনে বিক্রি নেই','No sales in 30d'),'bad'],over:['📦',L('অতিরিক্ত স্টক','Overstocked'),'warn'],under:['🔥',L('স্টক কম, বিক্রি বেশি','Understocked'),'ok']};
  window.ct5Fix=function(){
    const d=data();if(!d.orphan.length)return;
    let oth=(DB.cats||[]).find(c=>c.name==='অন্যান্য'||c.name==='Others');
    confirm2(L(`${d.orphan.length}টি ক্যাটাগরিহীন পণ্য "অন্যান্য" ক্যাটাগরিতে নেবেন?`,`Move ${d.orphan.length} uncategorised products to "Others"?`),()=>{
      if(!oth){oth={id:'cat_oth_'+Date.now().toString(36),name:'অন্যান্য',icon:'📦'};DB.cats.push(oth);save(KEYS.cats,DB.cats);}
      d.orphan.forEach(p=>{p.cat=oth.id;});save(KEYS.products,DB.products);toast(L('ঠিক হয়েছে','Fixed'),'success');renderCats();});
  };
  window.ct5Print=function(){const d=data();if(!d.rows.length){toast(L('তথ্য নেই','No data'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Categories</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>🏷️ ${L('ক্যাটাগরি ভারসাম্য রিপোর্ট','Category balance report')}</h2><table><tr><th>${L('ক্যাটাগরি','Category')}</th><th>${L('পণ্য','Items')}</th><th>${L('স্টক মূল্য','Stock value')}</th><th>${L('স্টক অংশ','Stock share')}</th><th>${L('৩০ দিনের বিক্রি','30d sales')}</th><th>${L('বিক্রি অংশ','Sales share')}</th><th>${L('মন্তব্য','Note')}</th></tr>${d.rows.map(r=>`<tr><td>${E(r.c.name)}</td><td>${r.n}</td><td>${E(fmt(r.sv))}</td><td>${Math.round(r.ss)}%</td><td>${E(fmt(r.rv))}</td><td>${Math.round(r.rs)}%</td><td>${r.v?VL[r.v][1]:''}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(){
    const page=$('page-categories');if(!page)return;const old=$('ct5');if(old)old.remove();
    const d=data();if(!d.rows.length)return;
    const anchor=page.querySelector('.cat-cards');if(!anchor)return;
    const mx=Math.max(1,...d.rows.slice(0,8).map(r=>Math.max(r.ss,r.rs)));
    const w=document.createElement('div');w.id='ct5';w.className='ct5';
    w.innerHTML=`${d.orphan.length?`<div class="ct5-al">⚠️ <b data-no-i18n>${N(d.orphan.length)}</b> ${L('টি পণ্যের ক্যাটাগরি নেই বা মুছে গেছে — রিপোর্টে ধরা পড়ছে না','products have no valid category — missing from reports')} <button class="btn btn-ghost btn-sm" onclick="ct5Fix()">🛠️ ${L('ঠিক করুন','Fix')}</button></div>`:''}
    <div class="ct5-c"><div class="ct5-h"><h4>⚖️ ${L('স্টক বনাম বিক্রয়ের ভারসাম্য','Stock vs. sales balance')}</h4><button class="btn btn-ghost btn-sm" onclick="ct5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>
    <div class="ct5-lg"><span><i class="s"></i>${L('স্টক মূল্যের অংশ','Share of stock value')}</span><span><i class="r"></i>${L('৩০ দিনের বিক্রির অংশ','Share of 30-day sales')}</span></div>
    ${d.rows.slice(0,8).map(r=>`<div class="ct5-r"><span class="ct5-n" data-no-i18n>${E(r.c.icon||'')} ${E(r.c.name)}</span><div class="ct5-b"><i class="s" style="width:${Math.max(2,Math.round(r.ss/mx*100))}%"></i><i class="r" style="width:${r.rs?Math.max(2,Math.round(r.rs/mx*100)):0}%"></i></div><span class="ct5-p" data-no-i18n>${N(Math.round(r.ss))}% / ${N(Math.round(r.rs))}%</span>${r.v?`<span class="ct5-v ${VL[r.v][2]}">${VL[r.v][0]} ${VL[r.v][1]}</span>`:'<span class="ct5-v"></span>'}</div>`).join('')}
    ${d.locked>0?`<div class="ct5-ft">💰 ${L('বিক্রি-নেই ক্যাটাগরিতে আটকে থাকা মূলধন','Capital stuck in no-sales categories')}: <b data-no-i18n>${_asE(fmt(d.locked))}</b></div>`:''}</div>`;
    anchor.insertAdjacentElement('beforebegin',w);
  }
  const o=window.renderCats;
  window.renderCats=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
