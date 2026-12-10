/* ══ বেতন প্লাস ৩ (v121): বেতন-দিবস রিমাইন্ডার, প্রিন্টযোগ্য বেতন শিট, WhatsApp পেস্লিপ, বেতন বৃদ্ধি ও ইতিহাস, মোবাইল কার্ড ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const SK='ss_py_day',HK='ss_sal_hist';
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const month=()=>($('payrollMonth')&&$('payrollMonth').value)||_payrollCurMonth();
  const staffOf=id=>(DB.staff||[]).find(s=>s.id===id);
  const paidOf=p=>typeof _pwPaid==='function'?_pwPaid(p):(p.status==='paid'?p.amount:0);

  // ── বেতন-দিবস রিমাইন্ডার ──
  const payDay=()=>Math.min(28,Math.max(1,+ld(SK,5)||5));
  window.pyxDay=function(v){sv(SK,Math.min(28,Math.max(1,parseInt(v)||5)));banner();};
  function banner(){
    const page=$('page-payroll');if(!page)return;let b=$('pyxBan');
    const m=month(),list=(DB.payroll||[]).filter(p=>p.month===m),due=list.filter(p=>p.status!=='paid'),rem=due.reduce((s,p)=>s+Math.max(0,p.amount-paidOf(p)),0);
    if(!b){b=document.createElement('div');b.id='pyxBan';const st=$('payrollStats');if(!st)return;st.insertAdjacentElement('beforebegin',b);}
    const now=new Date(),[y,mo]=m.split('-').map(Number);
    // বেতন-দিবস = পরের মাসের ডে (বেতন চলতি মাসের জন্য, দেওয়া হয় পরের মাসে) — কিন্তু চলতি মাসের ১-ডে হলে সেটিই
    const target=new Date(y,mo,payDay());const days=Math.ceil((target-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
    let cls='ok',msg;
    if(!list.length){cls='mid';msg=L('এই মাসের বেতন এখনো তৈরি হয়নি','This month\'s payroll is not generated yet');}
    else if(!due.length){cls='ok';msg=L('✅ এই মাসের সব বেতন পরিশোধিত','✅ All salaries for this month are paid');}
    else if(days<0){cls='bad';msg=L(`⚠️ বেতন-দিবস ${-days} দিন আগে পার হয়েছে — ${due.length} জনের ${_money?_money(rem):fmt(rem)} বাকি`,`⚠️ Payday was ${-days} day(s) ago — ${_money?_money(rem):fmt(rem)} due for ${due.length}`);}
    else if(days===0){cls='mid';msg=L(`📅 আজ বেতন-দিবস — ${due.length} জনের ${_money?_money(rem):fmt(rem)} দিতে হবে`,`📅 Payday today — ${_money?_money(rem):fmt(rem)} to pay ${due.length} staff`);}
    else{cls=days<=3?'mid':'ok';msg=L(`📅 বেতন-দিবসের ${days} দিন বাকি — ${due.length} জনের ${_money?_money(rem):fmt(rem)} লাগবে`,`📅 ${days} day(s) to payday — ${_money?_money(rem):fmt(rem)} needed for ${due.length} staff`);}
    b.className='pyx-ban '+cls;
    b.innerHTML=`<span data-no-i18n>${msg}</span><label>${L('বেতন-দিবস','Payday')}: <select onchange="pyxDay(this.value)" aria-label="${L('বেতন-দিবস','Payday')}">${Array.from({length:28},(_,i)=>`<option ${i+1===payDay()?'selected':''}>${i+1}</option>`).join('')}</select> ${L('তারিখ','th')}</label>`;
  }

  // ── প্রিন্টযোগ্য বেতন শিট (সইয়ের ঘরসহ) ──
  window.pyxSheet=function(){
    const m=month(),list=(DB.payroll||[]).filter(p=>p.month===m).sort((a,b)=>(a.staffName||'').localeCompare(b.staffName||''));
    if(!list.length){toast(L('এই মাসের বেতন এন্ট্রি নেই','No payroll entries this month'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=v=>Math.round(+v||0).toLocaleString('en-US');
    let tb=0,tbo=0,td=0,tn=0;
    const rows=list.map((p,i)=>{const base=p.baseAmount!=null?p.baseAmount:p.amount-(p.bonus||0)+(p.deduction||0);tb+=base;tbo+=+p.bonus||0;td+=+p.deduction||0;tn+=+p.amount||0;return `<tr><td>${i+1}</td><td class="l">${E(p.staffName)}</td><td>${n(base)}</td><td>${n(p.bonus)}</td><td>${n(p.deduction)}</td><td><b>${n(p.amount)}</b></td><td>${p.status==='paid'?'✔':(paidOf(p)>0?n(paidOf(p)):'')}</td><td class="sg"></td></tr>`;}).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Salary sheet ${m}</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #444;padding:7px 8px;text-align:right}th{background:#eee}td.l,th.l{text-align:left}td.sg{width:130px}tfoot td{font-weight:700;background:#f6f6f6}.f{display:flex;justify-content:space-between;margin-top:46px;font-size:12px}.f div{border-top:1px solid #333;padding-top:4px;min-width:160px;text-align:center}@media print{body{margin:10mm}}</style></head><body><h1>${E(sh)} — ${L('বেতন শিট','Salary sheet')}</h1><p>${L('মাস','Month')}: ${m} · ${L('তৈরি','Printed')}: ${new Date().toLocaleDateString('en-GB')}</p><table><thead><tr><th>#</th><th class="l">${L('স্টাফ','Staff')}</th><th>${L('মূল বেতন','Base')}</th><th>${L('বোনাস/OT','Bonus/OT')}</th><th>${L('কর্তন','Deduction')}</th><th>${L('নিট','Net')}</th><th>${L('পরিশোধ','Paid')}</th><th>${L('সই','Signature')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="2" style="text-align:left">${L('মোট','Total')}</td><td>${n(tb)}</td><td>${n(tbo)}</td><td>${n(td)}</td><td>${n(tn)}</td><td></td><td></td></tr></tfoot></table><div class="f"><div>${L('প্রস্তুতকারী','Prepared by')}</div><div>${L('হিসাবরক্ষক','Accountant')}</div><div>${L('মালিক','Owner')}</div></div><script>window.addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };

  // ── WhatsApp পেস্লিপ ──
  window.pyxWA=function(id){
    const p=(DB.payroll||[]).find(x=>x.id===id);if(!p)return;const s=staffOf(p.staffId),ph=s&&s.phone;
    if(!ph){toast(L('এই স্টাফের ফোন নম্বর নেই','No phone number for this staff'),'warn');return;}
    const base=p.baseAmount!=null?p.baseAmount:p.amount-(p.bonus||0)+(p.deduction||0),sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',f=v=>(_money?_money(v):fmt(v));
    const t=`*${sh}* — ${L('বেতনের হিসাব','Salary slip')}\n${p.staffName} · ${p.month}\n\n${L('মূল বেতন','Base')}: ${f(base)}${p.bonus?`\n${L('বোনাস/OT','Bonus/OT')}: +${f(p.bonus)}`:''}${p.deduction?`\n${L('কর্তন','Deduction')}: -${f(p.deduction)}`:''}\n*${L('নিট বেতন','Net')}: ${f(p.amount)}*\n${p.status==='paid'?L('✅ পরিশোধিত','✅ Paid'):L('⏳ এখনো বাকি','⏳ Pending')}`;
    window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  function rowBtns(){
    document.querySelectorAll('#payrollBody tr').forEach(tr=>{
      if(tr.querySelector('.pyx-wa'))return;const m=tr.innerHTML.match(/printPayslip\('([^']+)'/);if(!m)return;
      const cell=tr.lastElementChild;if(!cell)return;
      cell.insertAdjacentHTML('afterbegin',`<button type="button" class="btn btn-ghost btn-sm pyx-wa" onclick="pyxWA('${m[1]}')" title="${L('WhatsApp-এ পেস্লিপ','Send slip on WhatsApp')}" aria-label="WhatsApp">💬</button>`);
    });
  }

  // ── বেতন বৃদ্ধি ও ইতিহাস ──
  window.pyxRaise=function(){
    if(!own()){toast(L('শুধু মালিক বেতন বদলাতে পারেন','Only the owner can change salaries'),'warn');return;}
    const S=(DB.staff||[]).filter(s=>s.active!==false);if(!S.length){toast(L('কোনো স্টাফ নেই','No staff'),'warn');return;}
    const hist=ld(HK,[]).slice(0,12);
    openModal('📈 '+L('বেতন বৃদ্ধি / পরিবর্তন','Salary change'),`<div class="form-group"><label>${L('স্টাফ','Staff')}</label><select id="pyxS" onchange="pyxRaiseUp()">${S.map(s=>`<option value="${s.id}">${E(s.name)} — ${fmt(+s.salary||0)}</option>`).join('')}</select></div><div class="two-col"><div class="form-group"><label>${L('নতুন বেতন (৳)','New salary (৳)')}</label><input id="pyxN" type="number" min="0" oninput="pyxRaiseUp()"></div><div class="form-group"><label>${L('শতাংশ (%)','Percent (%)')}</label><input id="pyxP" type="number" step="0.5" oninput="pyxFromPct()"></div></div><div class="form-group"><label>${L('কারণ (ঐচ্ছিক)','Reason (optional)')}</label><input id="pyxR" placeholder="${L('যেমন: বার্ষিক ইনক্রিমেন্ট','e.g. annual increment')}"></div><div id="pyxV" class="pf-n"></div><p class="pf-n">${L('নতুন বেতন পরবর্তী "বেতন তৈরি" থেকে কার্যকর হবে — তৈরি হয়ে যাওয়া মাস বদলায় না।','The new salary applies from the next "generate payroll" — already generated months are not changed.')}</p>${hist.length?`<h4 class="st-h">${L('ইতিহাস','History')}</h4><div class="tbl-wrap"><table class="tbl"><tbody>${hist.map(h=>`<tr><td>${new Date(h.t).toLocaleDateString('en-GB')}</td><td>${E(h.n)}</td><td data-no-i18n>${fmt(h.o)} → <b>${fmt(h.v)}</b></td><td>${E(h.r||'')}</td></tr>`).join('')}</tbody></table></div>`:''}`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="pyxRaiseSave()">💾 ${L('সেভ','Save')}</button>`);
    pyxRaiseUp(true);
  };
  const cur=()=>staffOf(($('pyxS')||{}).value)||{};
  window.pyxRaiseUp=function(init){const s=cur(),o=+s.salary||0;if(init===true)$('pyxN').value=o;const n=+$('pyxN').value||0;$('pyxP').value=o?(((n-o)/o)*100).toFixed(1):'';$('pyxV').textContent=n!==o?`${fmt(o)} → ${fmt(n)} (${n>o?'+':''}${fmt(n-o)})`:'';};
  window.pyxFromPct=function(){const o=+cur().salary||0,p=+$('pyxP').value||0;$('pyxN').value=Math.round(o*(1+p/100));$('pyxV').textContent=`${fmt(o)} → ${fmt(+$('pyxN').value)}`;};
  window.pyxRaiseSave=function(){
    const s=cur(),n=Math.round(+$('pyxN').value||0),o=+s.salary||0;if(!s.id||n<=0||n===o){toast(L('নতুন বেতন দিন','Enter a new salary'),'warn');return;}
    const h=ld(HK,[]);h.unshift({t:Date.now(),id:s.id,n:s.name,o,v:n,r:($('pyxR').value||'').trim()});sv(HK,h.slice(0,100));
    s.salary=n;save(KEYS.staff,DB.staff);try{logActivity('📈','বেতন পরিবর্তন',`${s.name}: ${o} → ${n}`);}catch(e){}
    closeModal();toast(L('বেতন আপডেট হয়েছে','Salary updated'),'success');
  };

  // ── টুলবার ও রেন্ডার ──
  function tools(){
    const tb=document.querySelector('#page-payroll .toolbar');if(!tb||tb.querySelector('.pyx'))return;
    const sp=tb.querySelector('.spacer');const h=`<button class="btn btn-ghost btn-sm pyx" onclick="pyxSheet()">🖨️ ${L('বেতন শিট','Salary sheet')}</button>${own()?`<button class="btn btn-ghost btn-sm pyx" onclick="pyxRaise()">📈 ${L('বেতন বৃদ্ধি','Raise')}</button>`:''}`;
    if(sp)sp.insertAdjacentHTML('beforebegin',h);else tb.insertAdjacentHTML('beforeend',h);
  }
  const o=window.renderPayroll;window.renderPayroll=function(){const r=o.apply(this,arguments);try{tools();banner();rowBtns();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"বেতন শিট":"Salary sheet","বেতন বৃদ্ধি":"Raise"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
