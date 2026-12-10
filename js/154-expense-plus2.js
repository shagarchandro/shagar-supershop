/* ══ খরচ প্লাস ২ (v127): ক্যাটাগরি বিন্যাস (ক্লিকে ফিল্টার), দ্রুত যোগ চিপ, খরচের বিবরণী প্রিন্ট, মোবাইল কার্ড ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));
  const PAL=['#0a7d43','#2b8cff','#e08a00','#d92d20','#8a5cf6','#0aa7a7','#c2418b','#7a8599'];
  function cur(){
    const q=($('expSearch').value||'').toLowerCase(),c=$('expCatFilter').value,fr=$('expFrom').value,to=$('expTo').value;
    return DB.expenses.filter(e=>(!q||e.title.toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q))&&(!c||e.cat===c)&&(!fr||e.date>=fr)&&(!to||e.date<=to));
  }
  function allCat(){const by={};DB.expenses.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));return Object.keys(by).sort((a,b)=>by[b]-by[a]);}
  const colorOf=c=>PAL[Math.max(0,allCat().indexOf(c))%PAL.length];

  window.ex3Cat=function(c){const s=$('expCatFilter');s.value=s.value===c?'':c;renderExp();};
  window.ex3Quick=function(i){
    const q=(window._ex3Q||[])[i];if(!q)return;openExpModal();
    setTimeout(()=>{if($('ex_title'))$('ex_title').value=q.t;if($('ex_cat')){const s=$('ex_cat');if(![...s.options].some(o=>o.value===q.c||o.text===q.c)){const op=document.createElement('option');op.textContent=q.c;s.appendChild(op);}s.value=q.c;}if($('ex_amt')){$('ex_amt').value=q.a;$('ex_amt').focus();$('ex_amt').select();}},60);
  };
  function quick(){
    const m={};DB.expenses.slice(0,120).forEach(e=>{const k=e.title.trim();const r=m[k]||(m[k]={t:k,c:e.cat,n:0,s:0,last:e.amount});r.n++;r.s+=+e.amount||0;});
    window._ex3Q=Object.values(m).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).slice(0,6).map(x=>({t:x.t,c:x.c,a:Math.round(x.s/x.n),n:x.n}));
    return window._ex3Q;
  }
  function panel(){
    const page=$('page-expenses');if(!page)return;let w=$('ex3');
    if(!w){w=document.createElement('div');w.id='ex3';w.className='ex3';const a=$('exBar')||$('expStats');a.insertAdjacentElement('afterend',w);}
    const list=cur(),tot=list.reduce((s,e)=>s+(+e.amount||0),0),by={};list.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
    const ent=Object.entries(by).sort((a,b)=>b[1]-a[1]),sel=$('expCatFilter').value,Q=quick();
    w.innerHTML=(tot>0?`<div class="ex3-c"><h4>🗂️ ${L('ক্যাটাগরি অনুযায়ী','By category')} <small>${L('ক্লিক করলে ফিল্টার','Click to filter')}</small></h4><div class="ex3-l">${ent.slice(0,8).map(([c,v])=>`<button type="button" class="${sel===c?'on':''}" onclick="ex3Cat('${E(c).replace(/'/g,'')}')" aria-pressed="${sel===c}"><i style="background:${colorOf(c)}"></i><span data-no-i18n>${E(c)}</span><b data-no-i18n>${Math.round(v/tot*100)}%</b><small data-no-i18n>${f(v)}</small></button>`).join('')}</div></div>`:'')+
    (Q.length?`<div class="ex3-c ex3-q"><h4>⚡ ${L('দ্রুত যোগ','Quick add')} <small>${L('বারবার হওয়া খরচ','Frequent expenses')}</small></h4><div class="ex3-chips">${Q.map((x,i)=>`<button type="button" onclick="ex3Quick(${i})"><span data-no-i18n>${E(x.t)}</span><small data-no-i18n>${f(x.a)}</small></button>`).join('')}</div></div>`:'');
    w.style.display=w.innerHTML?'':'none';
    const tb=document.querySelector('#page-expenses .toolbar');if(tb&&!tb.querySelector('.ex3-pr')){const b=[...tb.querySelectorAll('button')].find(x=>(x.getAttribute('onclick')||'').includes('exportExpensesCSV'));const h=`<button class="btn btn-ghost btn-sm ex3-pr" onclick="ex3Print()">🖨️ ${L('বিবরণী','Statement')}</button>`;if(b)b.insertAdjacentHTML('beforebegin',h);else tb.insertAdjacentHTML('beforeend',h);}
  }
  window.ex3Print=function(){
    const list=cur().slice().sort((a,b)=>a.date.localeCompare(b.date));if(!list.length){toast(L('কোনো খরচ নেই','No expenses'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US'),tot=list.reduce((s,e)=>s+(+e.amount||0),0),by={};list.forEach(e=>by[e.cat]=(by[e.cat]||0)+(+e.amount||0));
    const fr=$('expFrom').value||list[0].date,to=$('expTo').value||list[list.length-1].date;
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Expense statement</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;color:#111}h1{margin:0;font-size:20px}h3{margin:18px 0 6px;font-size:14px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #444;padding:6px 8px;text-align:left}th{background:#eee}td.r,th.r{text-align:right}tfoot td{font-weight:700;background:#f6f6f6}@media print{body{margin:10mm}}</style></head><body><h1>${E(sh)} — ${L('খরচের বিবরণী','Expense statement')}</h1><p>${fr} → ${to} · ${list.length} ${L('টি এন্ট্রি','entries')}</p><h3>${L('ক্যাটাগরি অনুযায়ী','By category')}</h3><table><thead><tr><th>${L('ক্যাটাগরি','Category')}</th><th class="r">${L('মোট','Total')}</th><th class="r">%</th></tr></thead><tbody>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<tr><td>${E(c)}</td><td class="r">${n(v)}</td><td class="r">${Math.round(v/tot*100)}%</td></tr>`).join('')}</tbody></table><h3>${L('বিস্তারিত','Details')}</h3><table><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('শিরোনাম','Title')}</th><th>${L('ক্যাটাগরি','Category')}</th><th class="r">${L('পরিমাণ','Amount')}</th></tr></thead><tbody>${list.map(e=>`<tr><td>${e.date}</td><td>${E(e.title)}${e.note?`<br><small>${E(e.note)}</small>`:''}</td><td>${E(e.cat)}</td><td class="r">${n(e.amount)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">${L('সর্বমোট','Grand total')}</td><td class="r">${n(tot)}</td></tr></tfoot></table><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };
  const o=window.renderExp;
  window.renderExp=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বিবরণী":"Statement","দ্রুত যোগ":"Quick add"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
