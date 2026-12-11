/* ══ স্টকে এলে জানান প্লাস (v152): হারানো বিক্রির আনুমানিক মূল্য, সবচেয়ে বেশি চাহিদার স্টক-শেষ পণ্য (রিস্টক তালিকা), স্টকে-এসেছে "জানানোর" তালিকা (জানানো হয়েছে চিহ্ন), অপেক্ষার দিন, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const days=x=>Math.max(0,Math.floor((Date.now()-new Date(x.time))/864e5));
  const prod=id=>DB.products.find(p=>p.id===id);
  const msg=(x,p)=>encodeURIComponent(L(`আসসালামু আলাইকুম${x.name?' '+x.name:''}, ${p.name} এখন স্টকে এসেছে। অর্ডার করতে পারেন।`,`Hello${x.name?' '+x.name:''}, ${p.name} is back in stock. You can order now.`));
  window.nf5Sent=function(id){const a=_asLS('ss_notify',[]),x=a.find(y=>y.id===id);if(x){x.sent=new Date().toISOString();_asSv('ss_notify',a);}setTimeout(()=>asRender('notifyme'),400);};
  window.nf5Wa=function(id){const x=_asLS('ss_notify',[]).find(y=>y.id===id),p=x&&prod(x.pid);if(!x||!p)return;window.open('https://wa.me/'+waNumber(x.phone)+'?text='+msg(x,p),'_blank','noopener');nf5Sent(id);};
  window.nf5Clean=function(){const a=_asLS('ss_notify',[]),k=a.filter(x=>!(x.sent&&(prod(x.pid)||{}).stock>0));const n=a.length-k.length;if(!n){toast(L('পরিষ্কার করার মতো কিছু নেই','Nothing to clear'),'warn');return;}
    confirm2(L(`${n}টি জানানো-হয়ে-গেছে অনুরোধ মুছবেন?`,`Remove ${n} already-notified requests?`),()=>{_asSv('ss_notify',k);toast(L('পরিষ্কার হয়েছে','Cleared'),'success');asRender('notifyme');});};
  function stats(){
    const a=_asLS('ss_notify',[]).filter(x=>prod(x.pid)),by={};a.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
    const rows=Object.keys(by).map(id=>({p:prod(id),a:by[id]}));
    const out=rows.filter(r=>r.p.stock<1).sort((x,y)=>y.a.length-x.a.length);
    const ready=a.filter(x=>prod(x.pid).stock>0&&!x.sent);
    return {a,rows,out,ready,lost:out.reduce((s,r)=>s+r.a.length*(+r.p.price||0),0),oldest:a.reduce((m,x)=>Math.max(m,days(x)),0)};
  }
  window.nf5Print=function(){const S=stats();if(!S.out.length){toast(L('রিস্টক তালিকায় কিছু নেই','No restock items'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Restock</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}</style><h2>🔔 ${L('রিস্টক তালিকা (ক্রেতা অপেক্ষায়)','Restock list (customers waiting)')}</h2><table><tr><th>${L('পণ্য','Product')}</th><th>${L('অপেক্ষারত','Waiting')}</th><th>${L('বিক্রয়দাম','Price')}</th><th>${L('সম্ভাব্য বিক্রি','Potential sales')}</th></tr>${S.out.map(r=>`<tr><td>${E(r.p.name)}</td><td>${r.a.length}</td><td>${E(fmt(r.p.price))}</td><td>${E(fmt(r.a.length*(+r.p.price||0)))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(box){
    const old=box.querySelector('#nf5');if(old)old.remove();
    const S=stats();if(!S.a.length)return;const mx=Math.max(1,...S.out.map(r=>r.a.length));
    const w=document.createElement('div');w.id='nf5';w.className='nf5';
    w.innerHTML=`<div class="nf5-top"><div class="nf5-k"><small>${L('সম্ভাব্য হারানো বিক্রি','Potential lost sales')}</small><b class="bad" data-no-i18n>${E(fmt(S.lost))}</b></div><div class="nf5-k"><small>${L('সবচেয়ে পুরনো অপেক্ষা','Longest wait')}</small><b data-no-i18n>${N(S.oldest)} ${L('দিন','days')}</b></div><div class="nf5-a"><button class="btn btn-ghost btn-sm" onclick="nf5Print()">🖨️ ${L('রিস্টক তালিকা','Restock list')}</button><button class="btn btn-ghost btn-sm" onclick="nf5Clean()">🧹 ${L('জানানো হয়ে গেছে মুছুন','Clear notified')}</button></div></div>
    ${S.ready.length?`<div class="nf5-c ready"><h4>✅ ${L('স্টকে এসেছে — এখনই জানান','Back in stock — notify now')} (<span data-no-i18n>${N(S.ready.length)}</span>)</h4>${S.ready.map(x=>{const p=prod(x.pid);return `<div class="nf5-r"><span data-no-i18n><b>${E(x.name||L('ক্রেতা','Customer'))}</b> · ${E(x.phone)}<br><small>${E(p.name)} · ${N(days(x))} ${L('দিন অপেক্ষা','days waiting')}</small></span><button class="btn btn-primary btn-sm" onclick="nf5Wa('${E(x.id)}')">💬 ${L('জানান','Notify')}</button></div>`;}).join('')}</div>`:''}
    ${S.out.length?`<div class="nf5-c"><h4>📦 ${L('কোন পণ্য আগে রিস্টক করবেন','Restock priority')}</h4>${S.out.slice(0,6).map(r=>`<div class="nf5-b"><span data-no-i18n>${E(r.p.name)}</span><div><i style="width:${Math.max(6,Math.round(r.a.length/mx*100))}%"></i></div><b data-no-i18n>${N(r.a.length)}</b></div>`).join('')}</div>`:''}`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='notifyme');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
