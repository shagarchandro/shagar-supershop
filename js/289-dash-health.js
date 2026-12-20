/* ══ ড্যাশবোর্ড (v266): ব্যবসার স্বাস্থ্য স্কোর + সুপারিশ, তারিখ চিপ, অর্ডারের বাংলা স্ট্যাটাস ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=v=>String(v).replace(/\d/g,d=>window.LANG==='en'?d:'০১২৩৪৫৬৭৮৯'[d]);
  const money=v=>typeof _money==='function'?_money(v):fmt(v);
  const ymd=d=>d.toLocaleDateString('en-CA');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const DAY=86400000;

  /* ── ডেটা থেকে স্কোর ── */
  function calc(){
    const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    const sales=DB.sales||[],orders=DB.orders||[];
    const sumBetween=(a,b)=>sales.reduce((s,x)=>{const t=new Date(x.time).getTime();return t>=a&&t<b?s+(x.total||0):s;},0);
    const cur=sumBetween(t0-6*DAY,t0+DAY),prev=sumBetween(t0-13*DAY,t0-6*DAY),today=sumBetween(t0,t0+DAY);
    let g=null,sSales;
    if(prev>0){g=(cur-prev)/prev;sSales=clamp(70+g*100,20,100);}
    else if(cur>0){sSales=90;}else{sSales=60;}
    const act=(DB.products||[]).filter(p=>p.active!==false);
    const low=act.filter(p=>isLowOrOutStock(p));
    const sStock=act.length?clamp(100-low.length/act.length*250,0,100):100;
    const pend=orders.filter(o=>o.status==='Pending');
    const old=pend.filter(o=>now-new Date(o.time)>DAY);
    const sOrd=clamp(100-old.length*25-(pend.length-old.length)*5,0,100);
    const dueList=typeof getDueSales==='function'?getDueSales():[];
    const due=dueList.reduce((s,x)=>s+(x.dueAmount||0),0);
    const rev30=sumBetween(t0-29*DAY,t0+DAY);
    const sDue=due>0?clamp(100-due/Math.max(rev30,1)*200,0,100):100;
    const mk=ymd(now).slice(0,7);
    const mRev=sales.reduce((s,x)=>ymd(new Date(x.time)).slice(0,7)===mk?s+(x.total||0):s,0);
    const mExp=(DB.expenses||[]).reduce((s,e)=>String(e.date||'').slice(0,7)===mk?s+(e.amount||0):s,0);
    const sProf=mRev+mExp===0?60:mRev>=mExp?100:30;
    const parts=[
      {k:L('বিক্রয়','Sales'),v:sSales,w:30},{k:L('স্টক','Stock'),v:sStock,w:25},
      {k:L('অর্ডার','Orders'),v:sOrd,w:20},{k:L('বাকি','Dues'),v:sDue,w:15},{k:L('মুনাফা','Profit'),v:sProf,w:10}];
    const score=Math.round(parts.reduce((s,p)=>s+p.v*p.w,0)/100);
    return {score,parts,g,cur,prev,today,low,pend,old,due,dueN:dueList.length,mRev,mExp,hour:now.getHours()};
  }

  /* ── সুপারিশ (গুরুতর আগে) ── */
  function tips(d){
    const t=[];
    if(d.old.length) t.push({s:2,i:'⏳',x:L(`${N(d.old.length)}টি অর্ডার ২৪ ঘণ্টার বেশি পেন্ডিং`,`${d.old.length} orders pending for over 24 hours`),b:L('অর্ডার দেখুন','Open orders'),go:'orders'});
    else if(d.pend.length) t.push({s:1,i:'📋',x:L(`${N(d.pend.length)}টি অর্ডার কনফার্মের অপেক্ষায়`,`${d.pend.length} orders waiting to be confirmed`),b:L('অর্ডার দেখুন','Open orders'),go:'orders'});
    if(d.low.length){const out=d.low.filter(p=>p.stock<=0).length;
      t.push({s:out?2:1,i:'📦',x:L(`${N(d.low.length)}টি পণ্যের স্টক কম বা শেষ${out?` (${N(out)}টি একদম শেষ)`:''}`,`${d.low.length} products low or out of stock${out?` (${out} sold out)`:''}`),b:L('রিঅর্ডার সাজেশন','Reorder list'),go:'reorder'});}
    if(d.due>0) t.push({s:d.due>d.cur*.5&&d.cur>0?2:1,i:'📒',x:L(`${money(d.due)} বাকি আদায় হয়নি (${N(d.dueN)}টি বিল)`,`${money(d.due)} in unpaid dues (${d.dueN} bills)`),b:L('বাকি আদায়','Collect dues'),go:'due'});
    if(d.mExp>d.mRev&&d.mExp>0) t.push({s:2,i:'💸',x:L(`এই মাসে খরচ (${money(d.mExp)}) আয়ের (${money(d.mRev)}) চেয়ে বেশি`,`This month's expenses (${money(d.mExp)}) exceed sales (${money(d.mRev)})`),b:L('খরচ দেখুন','View expenses'),go:'expenses'});
    if(d.g!=null&&d.g<=-.1) t.push({s:d.g<=-.3?2:1,i:'📉',x:L(`গত ৭ দিনের বিক্রয় আগের ৭ দিনের চেয়ে ${N(Math.round(-d.g*100))}% কম`,`Last 7 days are ${Math.round(-d.g*100)}% below the 7 days before`),b:L('নতুন বিল','New bill'),go:'pos'});
    if(d.g!=null&&d.g>=.1) t.push({s:0,i:'📈',x:L(`গত ৭ দিনের বিক্রয় আগের ৭ দিনের চেয়ে ${N(Math.round(d.g*100))}% বেশি`,`Last 7 days are ${Math.round(d.g*100)}% above the 7 days before`),b:'',go:''});
    if(d.today===0&&d.hour>=12) t.push({s:1,i:'🕛',x:L('আজ দুপুর পর্যন্ত কোনো বিক্রয় হয়নি','No sales recorded today yet'),b:L('নতুন বিল','New bill'),go:'pos'});
    if(!t.length) t.push({s:0,i:'🎉',x:L('এখন জরুরি কিছু নেই, সবকিছু ঠিকঠাক চলছে','Nothing urgent right now, all is running well'),b:'',go:''});
    return t.sort((a,b)=>b.s-a.s).slice(0,4);
  }

  /* ── কার্ড আঁকা ── */
  function draw(){
    const pg=document.getElementById('page-dashboard');if(!pg||typeof DB==='undefined')return;
    let box=document.getElementById('dhyCard');
    if(!box){
      box=document.createElement('section');box.id='dhyCard';box.className='dhy';box.setAttribute('aria-label',L('ব্যবসার স্বাস্থ্য','Business health'));
      const ref=document.getElementById('dpPulse')||document.getElementById('stockAlertBar')||pg.children[1];
      if(!ref)return;ref.parentNode.insertBefore(box,ref);
      box.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)try{const k=b.dataset.go;if(k==='reorder')showReorderSuggestions();else admGo(k);}catch(x){console.error(x);}});
    }
    const d=calc(),st=d.score>=80?'ok':d.score>=60?'warn':'bad';
    const word=st==='ok'?L('চমৎকার','Great'):st==='warn'?L('মোটামুটি','Fair'):L('মনোযোগ দরকার','Needs attention');
    const sub=st==='ok'?L('ব্যবসা ভালো চলছে','The shop is doing well'):st==='warn'?L('কয়েকটি বিষয় দেখে নিন','A few things to check'):L('নিচের কাজগুলো আগে সারুন','Fix the items on the right first');
    box.className='dhy '+st;
    box.innerHTML=`<div class="dhy-l"><div class="dhy-ring" style="--p:${d.score}" role="img" aria-label="${L('স্কোর','Score')} ${d.score}/100"><b data-no-i18n>${N(d.score)}</b><small>/${N(100)}</small></div>
      <div class="dhy-t"><h3>🩺 ${L('ব্যবসার স্বাস্থ্য','Business health')}</h3><span class="dhy-pill">${word}</span><p>${sub}</p></div></div>
      <div class="dhy-m" aria-label="${L('স্কোরের ভাগ','Score breakdown')}">${d.parts.map(p=>`<div><span>${p.k}</span><i><u class="${p.v>=80?'ok':p.v>=60?'warn':'bad'}" style="width:${Math.round(p.v)}%"></u></i><em data-no-i18n>${N(Math.round(p.v))}</em></div>`).join('')}</div>
      <ul class="dhy-r">${tips(d).map(t=>`<li class="s${t.s}"><span aria-hidden="true">${t.i}</span><p data-no-i18n>${t.x}</p>${t.b?`<button type="button" data-go="${E(t.go)}">${t.b}</button>`:''}</li>`).join('')}</ul>`;
  }

  /* ── তারিখ চিপ ── */
  function chips(){
    const bar=document.querySelector('#page-dashboard > .dash-range');if(!bar||bar.querySelector('.dhy-chips'))return;
    const f=document.getElementById('dashDateFrom'),t=document.getElementById('dashDateTo');if(!f||!t)return;
    const now=new Date(),d0=n=>{const x=new Date(now);x.setDate(x.getDate()-n);return ymd(x);};
    const mS=new Date(now.getFullYear(),now.getMonth(),1),pS=new Date(now.getFullYear(),now.getMonth()-1,1),pE=new Date(now.getFullYear(),now.getMonth(),0);
    const R=[['today',L('আজ','Today')],['y',L('গতকাল','Yesterday'),d0(1),d0(1)],['7',L('৭ দিন','7 days'),d0(6),ymd(now)],['30',L('৩০ দিন','30 days'),d0(29),ymd(now)],['m',L('এই মাস','This month'),ymd(mS),ymd(now)],['pm',L('গত মাস','Last month'),ymd(pS),ymd(pE)]];
    const div=document.createElement('div');div.className='dhy-chips';div.setAttribute('role','group');div.setAttribute('aria-label',L('দ্রুত পরিসীমা','Quick range'));
    div.innerHTML=R.map(r=>`<button type="button" data-k="${r[0]}" ${r[0]==='today'?'class="on" aria-pressed="true"':'aria-pressed="false"'}>${r[1]}</button>`).join('');
    bar.insertBefore(div,bar.firstChild);
    div.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const r=R.find(x=>x[0]===b.dataset.k);
      div.querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});
      if(r[0]==='today'){if(typeof clearDashDateRange==='function')clearDashDateRange();return;}
      f.value=r[2];t.value=r[3];applyDashDateRange();
    });
    const cl=document.getElementById('clearDashRangeBtn');
    if(cl)cl.addEventListener('click',()=>div.querySelectorAll('button').forEach(x=>{const on=x.dataset.k==='today';x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);}));
  }

  /* ── সাম্প্রতিক অর্ডারের বাংলা স্ট্যাটাস ── */
  const ST={Pending:'পেন্ডিং',Confirmed:'কনফার্মড',Processing:'প্রসেসিং',Shipped:'পথে',Delivered:'ডেলিভারড',Cancelled:'বাতিল',Returned:'ফেরত'};
  function bn(){
    if(window.LANG==='en')return;
    document.querySelectorAll('#recentOrdersBody .badge').forEach(b=>{
      if(b.dataset.dhy)return;
      const tx=b.textContent.trim();
      let r=null;
      if(ST[tx])r=ST[tx];
      else if(/\bonline$/.test(tx))r=tx.replace(/online$/,'অনলাইন');
      else if(/\boffline$/.test(tx))r=tx.replace(/offline$/,'দোকান');
      if(r){b.textContent=r;b.dataset.dhy='1';}
    });
  }

  function refresh(){try{draw();chips();bn();}catch(e){console.error(e);}}
  ['loadDash','realtimeUpdate'].forEach(n=>{
    const o=window[n];
    if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);setTimeout(refresh,150);return r;};
  });
  window.dhyRefresh=refresh;window.dhyCalc=calc;
  window.addEventListener('load',()=>setTimeout(refresh,900));
})();
