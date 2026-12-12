/* ══ রেফারেল প্লাস (v156): আয়/খরচ হিসাব, ৬ মাসের ট্রেন্ড, সেরা রেফারার (ধন্যবাদ WhatsApp), সম্ভাব্য অ্যাম্বাসেডর (৩+ অর্ডারের ক্রেতা, কোডসহ আমন্ত্রণ), অফার বার্তা কপি, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const ph=s=>String(s||'').replace(/\D/g,'').slice(-11);
  const log=()=>_asLS('ss_ref_log',[]);
  const ordTotal=id=>{const o=(DB.orders||[]).find(x=>x.id===id);return o?+o.total||0:0;};
  function data(){
    const lg=log(),cfg=_asLS('ss_ref_cfg',{on:false,friend:0,referrer:0});
    const rev=lg.reduce((a,x)=>a+ordTotal(x.order),0),disc=lg.reduce((a,x)=>a+(+x.disc||0),0),pts=lg.reduce((a,x)=>a+(+x.pts||0),0);
    const by={};lg.forEach(x=>{const k=x.refPhone||x.ref,e=by[k]||(by[k]={n:x.ref,p:x.refPhone,c:0,r:0,pt:0});e.c++;e.r+=ordTotal(x.order);e.pt+=+x.pts||0;});
    const top=Object.values(by).sort((a,b)=>b.c-a.c||b.r-a.r).slice(0,4);
    const m6=asMonths(6).slice().reverse().map(([k,l])=>({l,n:lg.filter(x=>String(x.time).slice(0,7)===k).length}));
    const cnt={};(DB.orders||[]).forEach(o=>{if(o.status==='Cancelled')return;const k=ph(o.custPhone||o.phone);if(k)cnt[k]=(cnt[k]||0)+1;});
    const referred=new Set(lg.map(x=>ph(x.refPhone)));
    const amb=(DB.custUsers||[]).filter(u=>cnt[ph(u.phone)]>=3&&!referred.has(ph(u.phone))).map(u=>({u,c:cnt[ph(u.phone)]})).sort((a,b)=>b.c-a.c).slice(0,4);
    const avgO=(DB.orders||[]).length?(DB.orders.reduce((a,o)=>a+(+o.total||0),0)/DB.orders.length):0;
    return {lg,cfg,rev,disc,pts,top,m6,amb,avgO};
  }
  const shop=()=>(DB.settings&&DB.settings.name)||L('আমাদের দোকান','our shop');
  window.rf5Msg=function(){const c=_asLS('ss_ref_cfg',{friend:0});const t=L(`${shop()}-এ প্রথম অর্ডারে ${c.friend} টাকা ছাড় পেতে কার্টে বন্ধুর রেফারেল কোড দিন।`,`Get ${c.friend} BDT off your first order at ${shop()} with a friend's referral code at checkout.`);
    try{navigator.clipboard.writeText(t).then(()=>toast(L('বার্তা কপি হয়েছে','Message copied'),'success'),()=>toast(t,'info'));}catch(e){toast(t,'info');}};
  window.rf5Thank=function(p,n){if(!p)return;const c=_asLS('ss_ref_cfg',{referrer:0});window.open('https://wa.me/'+waNumber(p)+'?text='+encodeURIComponent(L(`আসসালামু আলাইকুম ${n||''}, ${shop()}-এ বন্ধুদের রেফার করার জন্য ধন্যবাদ! আপনি ${c.referrer} পয়েন্ট পেয়েছেন।`,`Hello ${n||''}, thank you for referring friends to ${shop()}! You earned ${c.referrer} points per referral.`)),'_blank','noopener');};
  window.rf5Invite=function(p,n){const c=_asLS('ss_ref_cfg',{friend:0,referrer:0}),code=_rfCode(p);window.open('https://wa.me/'+waNumber(p)+'?text='+encodeURIComponent(L(`আসসালামু আলাইকুম ${n||''}, আপনি আমাদের নিয়মিত ক্রেতা! আপনার রেফারেল কোড ${code}। বন্ধু এই কোড দিয়ে প্রথম অর্ডারে ${c.friend} টাকা ছাড় পাবে, আর আপনি পাবেন ${c.referrer} পয়েন্ট।`,`Hello ${n||''}, you are a valued customer! Your referral code is ${code}. A friend gets ${c.friend} BDT off the first order and you earn ${c.referrer} points.`)),'_blank','noopener');};
  window.rf5Print=function(){const d=data();if(!d.lg.length){toast(L('এখনো রেফারেল নেই','No referrals yet'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Referral</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>👥 ${L('রেফারেল রিপোর্ট','Referral report')}</h2><p>${L('মোট রেফারেল','Referrals')}: <b>${d.lg.length}</b> · ${L('আয়','Revenue')}: <b>${E(fmt(d.rev))}</b> · ${L('ছাড়','Discounts')}: <b>${E(fmt(d.disc))}</b> · ${L('পয়েন্ট','Points')}: <b>${d.pts}</b></p><table><tr><th>${L('রেফারার','Referrer')}</th><th>${L('রেফার','Referrals')}</th><th>${L('আয়','Revenue')}</th></tr>${d.top.map(x=>`<tr><td>${E(x.n)}</td><td>${x.c}</td><td>${E(fmt(x.r))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(box){
    const old=box.querySelector('#rf5');if(old)old.remove();
    const d=data(),mx=Math.max(1,...d.m6.map(x=>x.n)),roi=d.disc>0?d.rev/d.disc:0,hi=d.avgO>0&&d.cfg.friend>d.avgO*.15;
    const w=document.createElement('div');w.id='rf5';w.className='rf5';
    w.innerHTML=`${!d.cfg.on?`<div class="rf5-al">⏸️ ${L('রেফারেল এখন বন্ধ — চালু করলে ক্রেতারা কোড শেয়ার করতে পারবেন','Referral is off — turn it on so customers can share codes')}</div>`:''}${hi?`<div class="rf5-al w">⚠️ ${L('বন্ধুর ছাড় গড় অর্ডারের ১৫%-এর বেশি — লাভ কমে যেতে পারে','Friend discount is over 15% of the average order — margin may suffer')}</div>`:''}
    <div class="rf5-top"><div class="rf5-k"><small>${L('রেফারেল থেকে আয়','Revenue from referrals')}</small><b data-no-i18n>${E(fmt(d.rev))}</b></div><div class="rf5-k"><small>${L('প্রতি ১ টাকা ছাড়ে আয়','Revenue per 1 discount')}</small><b data-no-i18n>${d.disc?'৳'+N(Math.round(roi*10)/10):'—'}</b></div><div class="rf5-a"><button class="btn btn-ghost btn-sm" onclick="rf5Msg()">📋 ${L('অফার বার্তা কপি','Copy offer message')}</button><button class="btn btn-ghost btn-sm" onclick="rf5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div></div>
    ${d.lg.length?`<div class="rf5-c"><h4>📈 ${L('৬ মাসের রেফারেল','Referrals, last 6 months')}</h4><div class="rf5-tr">${d.m6.map(x=>`<div title="${E(x.l)}"><b data-no-i18n>${x.n?N(x.n):''}</b><i style="height:${x.n?Math.max(8,Math.round(x.n/mx*100)):2}%"></i><span data-no-i18n>${E(String(x.l).split(' ')[0])}</span></div>`).join('')}</div></div>`:''}
    ${d.top.length?`<div class="rf5-c"><h4>🏆 ${L('সেরা রেফারার','Top referrers')}</h4>${d.top.map((x,i)=>`<div class="rf5-r"><span data-no-i18n>${['🥇','🥈','🥉','4️⃣'][i]} <b>${E(x.n)}</b><br><small>${N(x.c)} ${L('রেফার','referrals')} · ${E(fmt(x.r))} ${L('আয়','revenue')}</small></span>${x.p?`<button class="btn btn-ghost btn-sm" onclick="rf5Thank('${E(x.p)}','${E(x.n)}')">💬 ${L('ধন্যবাদ','Thank')}</button>`:''}</div>`).join('')}</div>`:''}
    ${d.amb.length?`<div class="rf5-c"><h4>🌟 ${L('সম্ভাব্য অ্যাম্বাসেডর (৩+ অর্ডার, এখনো রেফার করেননি)','Potential ambassadors (3+ orders, no referral yet)')}</h4>${d.amb.map(x=>`<div class="rf5-r"><span data-no-i18n><b>${E(x.u.name||x.u.phone)}</b><br><small>${N(x.c)} ${L('অর্ডার','orders')} · ${L('কোড','code')} ${E(_rfCode(x.u.phone))}</small></span><button class="btn btn-ghost btn-sm" onclick="rf5Invite('${E(x.u.phone)}','${E(x.u.name||'')}')">💬 ${L('আমন্ত্রণ','Invite')}</button></div>`).join('')}</div>`:''}`;
    const f=box.querySelector('.op-form');if(f)f.insertAdjacentElement('afterend',w);else box.insertAdjacentElement('afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='referral');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
