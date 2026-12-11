/* ══ দাম কমলে জানান প্লাস (v153): কতজন অপেক্ষায়, দাম-কমেছে "এখনই জানান" তালিকা (জানানো চিহ্ন), চাহিদা অনুযায়ী পণ্য + নিরাপদ ছাড়ের প্রস্তাব (মার্জিন ১০% রেখে) এক ক্লিকে দাম কমান, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const K='ss_pdrop',KEEP=10;
  const prod=id=>DB.products.find(p=>p.id===id);
  const days=x=>Math.max(0,Math.floor((Date.now()-new Date(x.time))/864e5));
  const pct=(a,b)=>a>0?Math.round((a-b)/a*100):0;
  function stats(){
    const a=_asLS(K,[]).filter(x=>prod(x.pid)),by={};a.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
    const ready=a.filter(x=>x.ev&&!x.sent);
    const want=Object.keys(by).map(id=>({p:prod(id),a:by[id].filter(x=>!x.ev)})).filter(r=>r.a.length&&r.p.stock>0).map(r=>{const p=r.p,c=+p.cost||0,floor=c>0?Math.ceil(c/(1-KEEP/100)):0,np=floor>0&&floor<p.price?Math.max(floor,Math.round(p.price*.95)):0;return {p,n:r.a.length,np,base:r.a.map(x=>+x.base||0).reduce((m,x)=>Math.max(m,x),0)};}).sort((x,y)=>y.n-x.n);
    const ev=a.filter(x=>x.ev),avg=ev.length?ev.reduce((s,x)=>s+pct(x.ev.from,x.ev.to),0)/ev.length:0;
    return {a,ready,want,ev,avg};
  }
  const msg=(x,p)=>encodeURIComponent(L(`আসসালামু আলাইকুম${x.name?' '+x.name:''}, ${p.name} এর দাম কমে এখন ${Math.round(p.price)} টাকা। অর্ডার করতে পারেন।`,`Hello${x.name?' '+x.name:''}, ${p.name} is now ${Math.round(p.price)} BDT. You can order now.`));
  window.pa5Sent=function(id){const a=_asLS(K,[]),x=a.find(y=>y.id===id);if(x){x.sent=new Date().toISOString();_asSv(K,a);}setTimeout(()=>asRender('pricealert'),400);};
  window.pa5Wa=function(id){const x=_asLS(K,[]).find(y=>y.id===id),p=x&&prod(x.pid);if(!x||!p)return;window.open('https://wa.me/'+waNumber(x.phone)+'?text='+msg(x,p),'_blank','noopener');pa5Sent(id);};
  window.pa5Drop=function(pid,np){const p=prod(pid);if(!p||!(np>0)||np>=p.price)return;
    confirm2(L(`"${p.name}" এর দাম ${fmt(p.price)} থেকে ${fmt(np)} করবেন? অপেক্ষারত ক্রেতারা জানানোর তালিকায় আসবেন।`,`Lower "${p.name}" from ${fmt(p.price)} to ${fmt(np)}? Waiting customers will move to the notify list.`),()=>{
      (p.priceHistory=p.priceHistory||[]).unshift({oldPrice:p.price,newPrice:np,date:new Date().toISOString()});p.priceHistory=p.priceHistory.slice(0,30);p.price=np;save(KEYS.products,DB.products);
      const a=_asLS(K,[]);a.forEach(x=>{if(x.pid===pid&&!x.ev){x.ev={from:x.price,to:np,t:Date.now(),cus:false,adm:true};x.price=np;}});_asSv(K,a);
      try{logActivity('দাম কমানো',p.name+' → '+np);}catch(e){}toast(L('দাম কমানো হয়েছে','Price lowered'),'success');asRender('pricealert');});};
  window.pa5Clean=function(){const a=_asLS(K,[]),k=a.filter(x=>!(x.ev&&x.sent)),n=a.length-k.length;if(!n){toast(L('পরিষ্কার করার মতো কিছু নেই','Nothing to clear'),'warn');return;}
    confirm2(L(`${n}টি জানানো-হয়ে-গেছে অনুরোধ মুছবেন?`,`Remove ${n} already-notified requests?`),()=>{_asSv(K,k);toast(L('পরিষ্কার হয়েছে','Cleared'),'success');asRender('pricealert');});};
  window.pa5Print=function(){const S=stats();if(!S.want.length){toast(L('তালিকায় কিছু নেই','Nothing to print'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Price</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}</style><h2>📉 ${L('দাম কমার অপেক্ষায় পণ্য','Products awaiting a price drop')}</h2><table><tr><th>${L('পণ্য','Product')}</th><th>${L('অপেক্ষারত','Waiting')}</th><th>${L('এখনকার দাম','Price now')}</th><th>${L('নিরাপদ প্রস্তাব','Safe suggestion')}</th></tr>${S.want.map(r=>`<tr><td>${E(r.p.name)}</td><td>${r.n}</td><td>${E(fmt(r.p.price))}</td><td>${r.np?E(fmt(r.np)):'—'}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(box){
    const old=box.querySelector('#pa5');if(old)old.remove();
    const S=stats();if(!S.a.length)return;
    const w=document.createElement('div');w.id='pa5';w.className='pa5';
    w.innerHTML=`<div class="pa5-top"><div class="pa5-k"><small>${L('দাম কমেছে এমন অনুরোধ','Requests with a drop')}</small><b data-no-i18n>${N(S.ev.length)}</b></div><div class="pa5-k"><small>${L('গড় দাম কমা','Average drop')}</small><b data-no-i18n>${N(Math.round(S.avg))}%</b></div><div class="pa5-a"><button class="btn btn-ghost btn-sm" onclick="pa5Print()">🖨️ ${L('প্রিন্ট','Print')}</button><button class="btn btn-ghost btn-sm" onclick="pa5Clean()">🧹 ${L('জানানো হয়ে গেছে মুছুন','Clear notified')}</button></div></div>
    ${S.ready.length?`<div class="pa5-c ready"><h4>✅ ${L('দাম কমেছে — এখনই জানান','Price dropped — notify now')} (<span data-no-i18n>${N(S.ready.length)}</span>)</h4>${S.ready.map(x=>{const p=prod(x.pid);return `<div class="pa5-r"><span data-no-i18n><b>${E(x.name||L('ক্রেতা','Customer'))}</b> · ${E(x.phone)}<br><small>${E(p.name)} · ${E(fmt(x.ev.from))} → <b>${E(fmt(x.ev.to))}</b> (−${N(pct(x.ev.from,x.ev.to))}%)</small></span><button class="btn btn-primary btn-sm" onclick="pa5Wa('${E(x.id)}')">💬 ${L('জানান','Notify')}</button></div>`;}).join('')}</div>`:''}
    ${S.want.length?`<div class="pa5-c"><h4>🎯 ${L('দামের অপেক্ষায় থাকা পণ্য','Products customers are waiting on')}</h4>${S.want.slice(0,6).map(r=>`<div class="pa5-r"><span data-no-i18n><b>${E(r.p.name)}</b><br><small>${N(r.n)} ${L('জন অপেক্ষায়','waiting')} · ${L('এখন','now')} ${E(fmt(r.p.price))}</small></span>${r.np?`<button class="btn btn-ghost btn-sm" onclick="pa5Drop('${E(r.p.id)}',${r.np})" title="${L('মার্জিন ১০% রেখে','keeps ≥10% margin')}">📉 ${E(fmt(r.np))} ${L('করুন','set')}</button>`:`<small class="pa5-n">${L('ক্রয়দাম নেই/ছাড়ের জায়গা নেই','No cost / no room')}</small>`}</div>`).join('')}</div>`:''}`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='pricealert');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
