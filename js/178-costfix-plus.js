/* ══ ক্রয়দাম পূরণ প্লাস (v151): লাভের অন্ধ-দাগ (ক্রয়দাম ছাড়া বিক্রি), আগে-পূরণের তালিকা, GRN-এর শেষ দাম থেকে ভরা, ক্যাটাগরির গড় মার্জিনে ভরা, শেষ সেভ ফেরত (আনডু), প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const UK='ss_cf_undo';
  const miss=()=>DB.products.filter(p=>p.active!==false&&!(+p.cost>0));
  function sold30(){const m={},rv={},from=Date.now()-30*864e5;(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{m[i.name]=(m[i.name]||0)+(+i.qty||0);rv[i.name]=(rv[i.name]||0)+(+i.qty||0)*(+i.price||0);});});return {m,rv};}
  function grnCost(){const r={};(DB.settings.grns||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(g=>(g.items||[]).forEach(i=>{if(i.pid&&+i.cost>0)r[i.pid]=+i.cost;}));return r;}
  function catMargin(){const g={};DB.products.forEach(p=>{if(+p.cost>0&&+p.price>0){(g[p.cat]=g[p.cat]||[]).push((p.price-p.cost)/p.price);}});const r={};Object.keys(g).forEach(k=>{r[k]=g[k].reduce((a,x)=>a+x,0)/g[k].length;});return r;}
  function setBox(p,v){const i=$('cfc_'+p.id);if(i&&!(+i.value>0)&&v>0){i.value=v;try{cfLive(p.id);}catch(e){}return 1;}return 0;}
  window.cf5Grn=function(){const g=grnCost();let n=0;miss().forEach(p=>{if(g[p.id])n+=setBox(p,g[p.id]);});toast(n?L(n+'টি ঘর GRN-এর শেষ দাম থেকে ভরেছে — যাচাই করে "সব সেভ" চাপুন',n+' filled from last GRN cost — review then Save all'):L('GRN-এ মিলে যাওয়া পণ্য নেই','No matching GRN costs'),n?'info':'warn');};
  window.cf5Cat=function(){const c=catMargin();let n=0;miss().forEach(p=>{const m=c[p.cat];if(m!==undefined&&+p.price>0)n+=setBox(p,Math.round(p.price*(1-Math.min(.9,Math.max(.02,m)))));});toast(n?L(n+'টি ঘর ক্যাটাগরির গড় মার্জিনে ভরেছে — আনুমানিক, যাচাই করুন',n+' filled at category average margin — estimates, please review'):L('ক্যাটাগরিতে তুলনার মতো ক্রয়দাম নেই','No category data to estimate from'),n?'info':'warn');};
  window.cf5Focus=function(id){const i=$('cfc_'+id);if(i){i.scrollIntoView({block:'center',behavior:'smooth'});i.focus();}else{toast(L('পণ্যটি তালিকায় নেই (সার্চ ফাঁকা করুন)','Not in list (clear search)'),'warn');}};
  window.cf5Undo=function(){const u=_asLS(UK,null);if(!u||!u.length){toast(L('ফেরত নেওয়ার মতো কিছু নেই','Nothing to undo'),'warn');return;}
    confirm2(L(`শেষ সেভের ${u.length}টি ক্রয়দাম আগের অবস্থায় ফেরাবেন?`,`Revert ${u.length} costs from the last save?`),()=>{u.forEach(x=>{const p=DB.products.find(y=>y.id===x.id);if(p)p.cost=x.old;});save(KEYS.products,DB.products);_asSv(UK,[]);toast(L('ফেরত নেওয়া হয়েছে','Reverted'),'success');asRender('costfix');});};
  const oSave=window.cfSave;
  window.cfSave=function(){const before={};DB.products.forEach(p=>{before[p.id]=+p.cost||0;});const r=oSave.apply(this,arguments);try{const ch=DB.products.filter(p=>(+p.cost||0)!==before[p.id]).map(p=>({id:p.id,old:before[p.id]}));if(ch.length)_asSv(UK,ch);}catch(e){}return r;};
  window.cf5Print=function(){const s=sold30(),a=miss().sort((x,y)=>(s.m[y.name]||0)-(s.m[x.name]||0));if(!a.length){toast(L('সব পণ্যে ক্রয়দাম আছে','All products have cost'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Cost</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}td.b{width:120px}</style><h2>💲 ${L('ক্রয়দাম লেখার তালিকা','Cost entry sheet')}</h2><table><tr><th>${L('পণ্য','Product')}</th><th>${L('বিক্রয়দাম','Price')}</th><th>${L('৩০ দিনে বিক্রি','Sold 30d')}</th><th>${L('ক্রয়দাম','Cost')}</th></tr>${a.map(p=>`<tr><td>${E(p.name)}</td><td>${E(fmt(p.price))}</td><td>${s.m[p.name]||0}</td><td class="b"></td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(box){
    const old=box.querySelector('#cf5');if(old)old.remove();
    const all=DB.products.filter(p=>p.active!==false);if(!all.length)return;
    const M=miss(),s=sold30(),cov=Math.round((all.length-M.length)/all.length*100);
    const blindRev=M.reduce((a,p)=>a+(s.rv[p.name]||0),0),totRev=Object.values(s.rv).reduce((a,x)=>a+x,0),blind=totRev?blindRev/totRev*100:0;
    const top=M.filter(p=>s.m[p.name]>0).sort((a,b)=>s.m[b.name]-s.m[a.name]).slice(0,5);
    const g=grnCost(),gN=M.filter(p=>g[p.id]).length,u=_asLS(UK,[]);
    const w=document.createElement('div');w.id='cf5';w.className='cf5';
    w.innerHTML=`<div class="cf5-c"><div class="cf5-p"><span>${L('ক্রয়দাম পূরণের অগ্রগতি','Cost coverage')}</span><div><i class="${cov<80?'bad':''}" style="width:${cov}%"></i></div><b data-no-i18n>${N(cov)}%</b></div>
      ${M.length&&blindRev>0?`<div class="cf5-al">🕳️ ${L('গত ৩০ দিনের বিক্রির','Of last 30 days’ sales,')} <b data-no-i18n>${N(Math.round(blind))}%</b> ${L('ক্রয়দাম ছাড়া পণ্য থেকে — এর লাভ হিসাবে আসছে না','is from products without cost — profit is not counted')}</div>`:''}
      <div class="cf5-bt"><button class="btn btn-ghost btn-sm" onclick="cf5Grn()" ${gN?'':'disabled'}>🧾 ${L('GRN-এর শেষ দাম থেকে','From last GRN')} (<span data-no-i18n>${N(gN)}</span>)</button><button class="btn btn-ghost btn-sm" onclick="cf5Cat()" ${M.length?'':'disabled'}>📊 ${L('ক্যাটাগরির গড় মার্জিনে','By category margin')}</button><button class="btn btn-ghost btn-sm" onclick="cf5Undo()" ${u.length?'':'disabled'}>↩️ ${L('শেষ সেভ ফেরত','Undo last save')}</button><button class="btn btn-ghost btn-sm" onclick="cf5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div></div>
      ${top.length?`<div class="cf5-c"><h4>🔥 ${L('আগে এগুলোর ক্রয়দাম দিন (বেশি বিক্রি হচ্ছে)','Fill these first (best sellers)')}</h4>${top.map(p=>`<button class="cf5-t" onclick="cf5Focus('${E(p.id)}')"><span data-no-i18n>${E(p.name)}</span><b data-no-i18n>${N(s.m[p.name])} ${L('পিস','pcs')}</b></button>`).join('')}</div>`:''}`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='costfix');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
