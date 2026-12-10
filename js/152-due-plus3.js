/* ══ বাকি প্লাস ৩ (v125): আদায় হার, ১৪ দিনের আদায় চার্ট, সবচেয়ে পুরনো বাকি, বাকি রেজিস্টার প্রিন্ট, মোবাইল কার্ড ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));
  const age=s=>Math.max(0,Math.floor((Date.now()-new Date(s.time).getTime())/864e5));

  function data(){
    const due=getDueSales(),open=due.reduce((s,x)=>s+x.dueAmount,0);
    let coll=0;const byDay={};
    DB.sales.forEach(s=>(s.dueHistory||[]).forEach(h=>{const a=+h.amount||0;if(a>0){coll+=a;const d=localDate(h.time);byDay[d]=(byDay[d]||0)+a;}}));
    const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d);days.push({k,v:byDay[k]||0});}
    const total=open+coll,rate=total?Math.round(coll/total*100):0;
    const oldest=due.slice().sort((a,b)=>age(b)-age(a))[0];
    const avg=due.length?Math.round(due.reduce((s,x)=>s+age(x),0)/due.length):0;
    return {due,open,coll,days,rate,oldest,avg,week:days.slice(-7).reduce((s,x)=>s+x.v,0)};
  }
  function panel(){
    const page=$('page-due');if(!page)return;let w=$('dx3');
    if(!w){w=document.createElement('div');w.id='dx3';w.className='dx3';const a=$('dxBar')||$('dueAgingSummary');if(!a)return;a.insertAdjacentElement('afterend',w);}
    const d=data(),mx=Math.max(1,...d.days.map(x=>x.v));
    const C=2*Math.PI*30,off=C*(1-d.rate/100);
    w.innerHTML=`<div class="dx3-c dx3-r"><svg viewBox="0 0 76 76" width="84" height="84" role="img" aria-label="${L('আদায় হার','Recovery rate')} ${d.rate}%"><circle cx="38" cy="38" r="30" fill="none" stroke="var(--card2)" stroke-width="9"/><circle cx="38" cy="38" r="30" fill="none" stroke="var(--adm,#0a7d43)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)" data-no-i18n>${d.rate}%</text></svg><div><h4>${L('আদায় হার','Recovery rate')}</h4><small>${L('এ পর্যন্ত আদায়','Collected so far')}: <b data-no-i18n>${f(d.coll)}</b></small><small>${L('এখনো বাকি','Still due')}: <b data-no-i18n>${f(d.open)}</b></small></div></div>
    <div class="dx3-c dx3-t"><h4>📈 ${L('গত ১৪ দিনের আদায়','Collections, last 14 days')} <span data-no-i18n>· ${L('৭ দিনে','7d')} ${f(d.week)}</span></h4><div class="dx3-bars" role="img" aria-label="${L('১৪ দিনের আদায় চার্ট','14-day collections chart')}">${d.days.map(x=>`<i style="height:${Math.max(3,Math.round(x.v/mx*100))}%" class="${x.v?'on':''}" title="${x.k}: ${Math.round(x.v)}"></i>`).join('')}</div></div>
    <div class="dx3-c dx3-o"><h4>⏳ ${L('সবচেয়ে পুরনো বাকি','Oldest due')}</h4>${d.oldest?`<b>${E(d.oldest.custName||'—')}</b><small data-no-i18n>${f(d.oldest.dueAmount)} · ${L(age(d.oldest)+' দিন',age(d.oldest)+' days')}</small><small>${L('গড় বাকির বয়স','Avg age')}: <b data-no-i18n>${L(d.avg+' দিন',d.avg+'d')}</b></small>`:`<small>${L('কোনো বাকি নেই 🎉','Nothing due 🎉')}</small>`}</div>`;
  }

  window.dx3Print=function(){
    const rows=getDueSales().slice().sort((a,b)=>(a.custName||'').localeCompare(b.custName||'')||age(b)-age(a));
    if(!rows.length){toast(L('কোনো বাকি নেই','Nothing due'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US');
    let tt=0,td=0;
    const body=rows.map((s,i)=>{tt+=s.total;td+=s.dueAmount;const a=age(s);return `<tr class="${a>30?'o':''}"><td>${i+1}</td><td>${E(s.invoice||s.id)}</td><td class="l">${E(s.custName||'—')}<br><small>${E(s.custPhone||'')}</small></td><td>${new Date(s.time).toLocaleDateString('en-GB')}</td><td>${a}</td><td>${n(s.total)}</td><td>${n(s.total-s.dueAmount)}</td><td><b>${n(s.dueAmount)}</b></td><td class="sg"></td></tr>`;}).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Due register</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #444;padding:6px 7px;text-align:right}th{background:#eee}td.l,th.l{text-align:left}td.sg{width:90px}tr.o td{background:#fff1f0}tfoot td{font-weight:700;background:#f6f6f6}small{color:#666}@media print{body{margin:10mm}}</style></head><body><h1>${E(sh)} — ${L('বাকি রেজিস্টার','Due register')}</h1><p>${L('তারিখ','Date')}: ${new Date().toLocaleDateString('en-GB')} · ${rows.length} ${L('টি বিল','bills')} · ${L('৩০ দিনের বেশি পুরনো লাল','Over 30 days highlighted')}</p><table><thead><tr><th>#</th><th>${L('বিল','Bill')}</th><th class="l">${L('কাস্টমার','Customer')}</th><th>${L('তারিখ','Date')}</th><th>${L('দিন','Days')}</th><th>${L('মোট','Total')}</th><th>${L('জমা','Paid')}</th><th>${L('বাকি','Due')}</th><th>${L('সই','Sign')}</th></tr></thead><tbody>${body}</tbody><tfoot><tr><td colspan="5" style="text-align:left">${L('মোট','Total')}</td><td>${n(tt)}</td><td>${n(tt-td)}</td><td>${n(td)}</td><td></td></tr></tfoot></table><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  function tools(){const tb=document.querySelector('#page-due .toolbar');if(!tb||tb.querySelector('.dx3-pr'))return;const ex=[...tb.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').includes('exportDueCSV'));const h=`<button class="btn btn-ghost btn-sm dx3-pr" onclick="dx3Print()">🖨️ ${L('বাকি রেজিস্টার','Due register')}</button>`;if(ex)ex.insertAdjacentHTML('beforebegin',h);else tb.insertAdjacentHTML('beforeend',h);}

  const o=window.renderDuePage;
  window.renderDuePage=function(){const r=o.apply(this,arguments);try{panel();tools();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বাকি রেজিস্টার":"Due register","আদায় হার":"Recovery rate"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
