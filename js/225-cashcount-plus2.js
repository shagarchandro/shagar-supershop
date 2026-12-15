/* ══ ক্যাশ মেলানো প্লাস ২ (v199): থাকার কথার হিসাব-বিভাজন, ব্যাংকে জমার পরামর্শ, পার্থক্যের সম্ভাব্য কারণ, গণনার বিস্তারিত/মুছুন, আজ বাকি ব্যানার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const sign=v=>(v>0?'+':'')+money(v);
  const KEEP='ss_cc_keep';
  const keep=()=>{const r=localStorage.getItem(KEEP),v=+r;return r!==null&&isFinite(v)&&v>=0?v:2000;};
  const cnt=()=>{const c={};_CC_D.forEach(d=>{const n=Math.max(0,Math.floor(+(($('cc_'+d)||{}).value)||0));if(n)c[d]=n;});return c;};
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};

  // থাকার কথা কীভাবে এলো
  function breakdown(){
    let fl=0;try{fl=(_asLS('ss_cash_float',{})[today()]||{}).amount||0;}catch(e){}
    const cash=(DB.sales||[]).filter(s=>localDate(s.time)===today()&&s.status!=='Cancelled'&&s.status!=='Returned'&&/cash|নগদ/i.test(String(s.payment||''))).reduce((a,s)=>a+(+s.total||0)-(+s.dueAmount||0),0);
    let kb=null;try{if(typeof _kbClosing==='function'){const v=_kbClosing(today());if(isFinite(v))kb=Math.round(v);}}catch(e){}
    const other=kb==null?0:kb-Math.round(fl+cash);
    const row=(t,v,c)=>`<div class="cc4-bl"><span>${t}</span><b data-no-i18n class="${c||''}">${v}</b></div>`;
    return `<div class="cc4-bd"><div class="cc4-bh">🧾 ${L('এই অঙ্ক কীভাবে এলো','How this was calculated')}</div>${row(L('সকালের ফ্লোট','Opening float'),money(fl))}${row(L('আজকের নগদ বিক্রি (বাকি বাদে)','Cash sales today (excl. dues)'),'+'+money(cash))}${kb!=null&&Math.abs(other)>=1?row(L('ক্যাশবুকের অন্য এন্ট্রি (খরচ, আদায় ইত্যাদি)','Other cashbook entries (expenses, collections…)'),sign(other),other<0?'neg':''):''}</div>`;
  }

  // ব্যাংকে জমা ও সম্ভাব্য কারণ — লাইভ
  function live(){
    const t=+(($('cc_tot')||{}).dataset||{}).v;const c=cnt();let tot=0;_CC_D.forEach(d=>{tot+=d*(c[d]||0);});
    const dep=$('cc4Dep'),hint=$('cc4Hint');if(!dep||!hint)return;
    const k=+(($('cc4Keep')||{}).value)||0;localStorage.setItem(KEEP,String(Math.max(0,k)));
    if(tot<=0){dep.innerHTML=`<span class="pf-n">${L('নোট গুনলে এখানে জমার পরামর্শ আসবে','Count notes to get a deposit suggestion')}</span>`;}
    else{
      const want=Math.max(0,tot-k);let left=want,out=[];
      _CC_D.forEach(d=>{if(d<50)return;const n=Math.min(c[d]||0,Math.floor(left/d));if(n>0){out.push(`৳${d}×${n}`);left-=n*d;}});
      const got=want-left;
      dep.innerHTML=want>0?`<div class="cc4-dp"><b data-no-i18n>${money(got)}</b><span>${L('ব্যাংকে জমা দিতে পারেন','can be deposited')}</span><small data-no-i18n>${out.join(' · ')||'—'}${left>0?` · ${L('বাকি '+money(left)+' বড় নোটে মেলেনি','still '+money(left)+' short of whole notes')}`:''}</small></div>`:`<span class="pf-n">${L('রাখার পরিমাণের চেয়ে ক্যাশ কম — জমার দরকার নেই','Cash is within the amount to keep — nothing to deposit')}</span>`;
    }
    const ex=+(($('cc_exp')||{}).value)||0,df=tot-ex,h=[];
    if(tot>0&&df!==0){
      const a=Math.abs(df);
      (DB.sales||[]).filter(s=>localDate(s.time)===today()).forEach(s=>{const p=(+s.total||0)-(+s.dueAmount||0);if(Math.round(+s.total)===a||Math.round(p)===a)h.push(L(`আজকের একটি বিলের (${E(s.id||'')}) পরিমাণ ${money(a)} — এটি কি ক্যাশে ওঠেনি / বাতিল হয়নি?`,`A bill today (${E(s.id||'')}) is exactly ${money(a)} — missed or cancelled?`)+(s.status==='Cancelled'?L(' (বাতিল)',' (cancelled)'):''));});
      (DB.expenses||[]).filter(x=>localDate(x.date||x.time)===today()&&Math.round(+x.amount)===a).forEach(x=>h.push(L(`আজকের একটি খরচ ${money(a)} — ক্যাশবুকে ঢোকেনি?`,`An expense today is exactly ${money(a)} — not in the cashbook?`)));
      const dn=[1000,500,200,100,50,20,10,5,2,1].find(d=>d<=a&&a%d===0&&a/d<=3);
      if(dn)h.push(L(`পার্থক্য ৳${dn} নোটের ${N(a/dn)}টির সমান — ওই নোট গোনায় ভুল হতে পারে`,`The gap equals ${a/dn} × ৳${dn} — recount that note`));
      if(a<20)h.push(L('ছোট পার্থক্য — খুচরা ফেরতে ছাড় দেওয়া হয়ে থাকতে পারে','Small gap — maybe rounding on change'));
    }
    hint.innerHTML=h.length?`<div class="cc4-hn"><b>🔎 ${L('সম্ভাব্য কারণ','Possible causes')}</b><ul>${h.slice(0,3).map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
  }
  const oCalc=window.ccCalc;
  if(typeof oCalc==='function')window.ccCalc=function(){const r=oCalc.apply(this,arguments);try{live();}catch(e){}return r;};

  // ── গণনার বিস্তারিত ──
  window.cc4Open=function(i){
    const H=_asLS('ss_cash_counts',[]),x=H[i];if(!x)return;
    const keys=Object.keys(x.cnt||{}).map(Number).sort((a,b)=>b-a),df=+x.diff||0,dc=df===0?'ok':Math.abs(df)<50?'mid':'bad';
    openModal('💵 '+E(x.date),`<div class="cc4-m"><p class="pf-n" data-no-i18n>${new Date(x.time).toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'})} · ${E(x.by||'')}</p>
      <div class="cc4-k"><div><span>${L('থাকার কথা','Expected')}</span><b data-no-i18n>${money(x.expected)}</b></div><div><span>${L('আসলে','Counted')}</span><b data-no-i18n>${money(x.counted)}</b></div></div>
      <div class="sf3-d ${dc}" style="margin:8px 0">${df===0?'✅ '+L('মিলেছে','Matched'):df>0?L('বেশি','Over'):L('কম','Short')} <b data-no-i18n>${sign(df)}</b></div>
      ${keys.length?`<h4>${L('নোট ও কয়েন','Notes & coins')}</h4><div class="cc4-dn">${keys.map(d=>`<span data-no-i18n>৳${d} × ${N(x.cnt[d])} = <b>${money(d*x.cnt[d])}</b></span>`).join('')}</div>`:''}
      ${x.note?`<h4>${L('মন্তব্য','Note')}</h4><p data-no-i18n>${E(x.note)}</p>`:''}</div>`,
      `<button class="btn btn-ghost" style="color:var(--danger,#d92d20)" onclick="cc4Del(${i})">🗑 ${L('মুছুন','Delete')}</button><button class="btn btn-ghost" onclick="cc4Load(${i})">↺ ${L('আবার লোড','Load again')}</button><button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.cc4Load=function(i){const x=_asLS('ss_cash_counts',[])[i];if(!x)return;closeModal();_CC_D.forEach(d=>{const el=$('cc_'+d);if(el)el.value=(x.cnt&&x.cnt[d])||'';});ccCalc();if(window.cc3Sum)cc3Sum();window.scrollTo({top:0,behavior:'smooth'});toast(L('গণনা লোড হয়েছে — বদলে আবার সেভ করতে পারেন','Loaded — edit and save again'),'success');};
  window.cc4Del=function(i){confirm2(L('এই গণনাটি স্থায়ীভাবে মুছবেন?','Delete this count permanently?'),()=>{const H=_asLS('ss_cash_counts',[]);const x=H.splice(i,1)[0];_asSv('ss_cash_counts',H);try{logActivity('🗑️','ক্যাশ গণনা মোছা',(x&&x.date)||'');}catch(e){}closeModal();toast(L('মোছা হয়েছে','Deleted'),'success');asRender('cashcount');},L('মুছুন','Delete'),'btn-danger');};

  function link(box){
    box.querySelectorAll('.table-wrap tbody tr').forEach(tr=>{
      const b=tr.querySelector('[onclick*="cc3Print"]'),m=b&&/cc3Print\((\d+)\)/.exec(b.getAttribute('onclick'));if(!m)return;
      const td=tr.querySelector('td');if(!td||td.dataset.cc4)return;td.dataset.cc4='1';
      td.innerHTML=`<button type="button" class="cc4-lnk" onclick="cc4Open(${m[1]})" aria-label="${L('বিস্তারিত','Details')}">${td.innerHTML}</button>`;
    });
  }

  const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='cashcount');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{
    const H=_asLS('ss_cash_counts',[]);
    // আজ বাকি ব্যানার
    if(!H.some(x=>x.date===today())&&new Date().getHours()>=17)box.insertAdjacentHTML('afterbegin',`<div class="cc4-pend">⏰ ${L('আজ এখনো ক্যাশ গোনা হয়নি — দোকান বন্ধের আগে মিলিয়ে নিন','Cash has not been counted today — reconcile before closing')}</div>`);
    const er=$('cc_exp'),row=er&&er.closest('.cc-r');if(row)row.insertAdjacentHTML('afterend',breakdown());
    const res=box.querySelector('.cc-res');
    if(res)res.insertAdjacentHTML('afterend',`<div class="cc4-keep"><label for="cc4Keep">${L('ড্রয়ারে রাখবেন ৳','Keep in drawer ৳')}</label><input id="cc4Keep" type="number" min="0" inputmode="numeric" value="${keep()}" oninput="ccCalc()"></div><div id="cc4Dep"></div><div id="cc4Hint"></div>`);
    link(box);live();}catch(e){console.error(e);}return r;};}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্যাশ মেলানো":"Cash reconciliation"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
