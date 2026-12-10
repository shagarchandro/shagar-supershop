/* ══ ক্যাশবুক প্লাস ২ (v128): ঘণ্টাভিত্তিক প্রবাহ, দিনের হাইলাইট, আগের দিনের তুলনা, দিনের ক্যাশ স্টেটমেন্ট প্রিন্ট, মোবাইল কার্ড ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));
  const hh=h=>String(h).padStart(2,'0');
  function items(date){
    const r=[];
    getCashbookEntries().filter(e=>e.date===date).forEach(e=>{const d=new Date(e.time);r.push({h:isNaN(d)?null:d.getHours(),t:e.type,a:+e.amount||0,d:e.desc||'',ms:isNaN(d)?0:+d});});
    DB.sales.filter(s=>localDate(s.time)===date).forEach(s=>{const d=new Date(s.time);r.push({h:d.getHours(),t:'in',a:+(s.paidAmount||s.total)||0,d:L('POS বিক্রয়','POS sale')+' — '+(s.invoice||s.id||''),ms:+d,pos:1});});
    return r.sort((a,b)=>a.ms-b.ms);
  }
  const prev=d=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()-1);return localDate(x);};
  function panel(){
    const page=$('page-cashbook');if(!page)return;let w=$('cb3');
    if(!w){w=document.createElement('div');w.id='cb3';w.className='cb3';const a=$('kbBar')||$('cbxBar')||$('cashbookStats');a.insertAdjacentElement('afterend',w);}
    const date=($('cbDate')&&$('cbDate').value)||today(),it=items(date),I=it.filter(x=>x.t==='in'),O=it.filter(x=>x.t==='out');
    const ti=I.reduce((s,x)=>s+x.a,0),to=O.reduce((s,x)=>s+x.a,0),net=ti-to;
    const py=items(prev(date)),pnet=py.filter(x=>x.t==='in').reduce((s,x)=>s+x.a,0)-py.filter(x=>x.t==='out').reduce((s,x)=>s+x.a,0);
    if(!it.length){w.style.display='none';w.innerHTML='';return;}w.style.display='';
    const hrs=[];for(let h=7;h<=23;h++)hrs.push({h,i:0,o:0});it.forEach(x=>{if(x.h==null)return;const k=Math.min(23,Math.max(7,x.h));const s=hrs[k-7];x.t==='in'?s.i+=x.a:s.o+=x.a;});
    const mx=Math.max(1,...hrs.map(x=>Math.max(x.i,x.o))),busy=hrs.slice().sort((a,b)=>(b.i+b.o)-(a.i+a.o))[0];
    const bi=I.slice().sort((a,b)=>b.a-a.a)[0],bo=O.slice().sort((a,b)=>b.a-a.a)[0];
    const dl=pnet?Math.round((net-pnet)/Math.abs(pnet)*100):null;
    w.innerHTML=`<div class="cb3-c cb3-h"><h4>🕒 ${L('ঘণ্টা অনুযায়ী আয়-ব্যয়','Flow by hour')}</h4><div class="cb3-bars" role="img" aria-label="${L('ঘণ্টাভিত্তিক চার্ট','Hourly chart')}">${hrs.map(x=>`<div title="${hh(x.h)}:00 — ${L('আয়','In')} ${Math.round(x.i)} / ${L('ব্যয়','Out')} ${Math.round(x.o)}"><span><i class="in" style="height:${x.i?Math.max(4,Math.round(x.i/mx*100)):0}%"></i><i class="out" style="height:${x.o?Math.max(4,Math.round(x.o/mx*100)):0}%"></i></span><small data-no-i18n>${hh(x.h)}</small></div>`).join('')}</div><div class="cb3-lg"><i class="in"></i>${L('আয়','In')} <i class="out"></i>${L('ব্যয়','Out')}</div></div>
    <div class="cb3-c cb3-k"><h4>✨ ${L('দিনের হাইলাইট','Day highlights')}</h4>
      <div><small>${L('আগের দিনের তুলনায় নিট','Net vs previous day')}</small><b class="${dl==null?'':dl>=0?'up':'dn'}" data-no-i18n>${dl==null?'—':(dl>=0?'▲ ':'▼ ')+Math.abs(dl)+'%'}</b></div>
      <div><small>${L('ব্যস্ততম সময়','Busiest hour')}</small><b data-no-i18n>${busy.i+busy.o?hh(busy.h)+':00–'+hh(busy.h+1)+':00':'—'}</b></div>
      <div><small>${L('সবচেয়ে বড় আয়','Biggest income')}</small><b data-no-i18n>${bi?f(bi.a):'—'}</b></div>
      <div><small>${L('সবচেয়ে বড় ব্যয়','Biggest expense')}</small><b data-no-i18n>${bo?f(bo.a):'—'}</b></div>
      <div><small>${L('মোট এন্ট্রি','Entries')}</small><b>${it.length}</b></div>
      <div><small>${L('ব্যয় / আয়','Expense ratio')}</small><b data-no-i18n>${ti?Math.round(to/ti*100)+'%':'—'}</b></div>
    </div>`;
    const tb=document.querySelector('#page-cashbook .toolbar');if(tb&&!tb.querySelector('.cb3-pr')){const b=[...tb.querySelectorAll('button')].find(x=>(x.getAttribute('onclick')||'').includes('exportCashbookCSV'));const h=`<button class="btn btn-ghost btn-sm cb3-pr" onclick="cb3Print()">🖨️ ${L('ক্যাশ স্টেটমেন্ট','Statement')}</button>`;if(b)b.insertAdjacentHTML('beforebegin',h);else tb.insertAdjacentHTML('beforeend',h);}
  }
  window.cb3Print=function(){
    const date=($('cbDate')&&$('cbDate').value)||today(),it=items(date);if(!it.length){toast(L('এই দিনে কোনো এন্ট্রি নেই','No entries on this day'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US');
    let op=0;try{op=typeof _kbOpening==='function'?_kbOpening(date):0;}catch(e){}
    let bal=op,ti=0,to=0;
    const rows=it.map(x=>{x.t==='in'?(ti+=x.a,bal+=x.a):(to+=x.a,bal-=x.a);const tm=x.ms?new Date(x.ms).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';return `<tr><td>${tm}</td><td>${E(x.d)}</td><td class="r">${x.t==='in'?n(x.a):''}</td><td class="r">${x.t==='out'?n(x.a):''}</td><td class="r">${n(bal)}</td></tr>`;}).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Cash statement ${date}</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #444;padding:6px 8px;text-align:left}th{background:#eee}td.r,th.r{text-align:right}tfoot td{font-weight:700;background:#f6f6f6}.f{display:flex;justify-content:space-between;margin-top:46px;font-size:12px}.f div{border-top:1px solid #333;padding-top:4px;min-width:150px;text-align:center}@media print{body{margin:10mm}}</style></head><body><h1>${E(sh)} — ${L('দৈনিক ক্যাশ স্টেটমেন্ট','Daily cash statement')}</h1><p>${date} · ${L('শুরুর ব্যালেন্স','Opening')}: <b>${n(op)}</b></p><table><thead><tr><th>${L('সময়','Time')}</th><th>${L('বিবরণ','Description')}</th><th class="r">${L('আয়','In')}</th><th class="r">${L('ব্যয়','Out')}</th><th class="r">${L('ব্যালেন্স','Balance')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="2">${L('মোট','Total')}</td><td class="r">${n(ti)}</td><td class="r">${n(to)}</td><td class="r">${n(op+ti-to)}</td></tr></tfoot></table><div class="f"><div>${L('ক্যাশিয়ার','Cashier')}</div><div>${L('মালিক','Owner')}</div></div><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  const o=window.renderCashbook;
  window.renderCashbook=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্যাশ স্টেটমেন্ট":"Statement","দিনের হাইলাইট":"Day highlights"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
