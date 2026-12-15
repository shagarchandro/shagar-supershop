/* ══ ক্যাশবুক প্লাস ৩ (v200): ৭/৩০/৯০ দিনের ট্রেন্ড ও মাসশেষের অনুমান, দৈনিক ব্যয়সীমা, পেমেন্ট মাধ্যম বিভাজন, পুনরাবৃত্ত এন্ট্রি ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const sign=v=>(v>0?'+':'')+money(v);
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const svj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const RK='ss_cb_rng',LK='ss_cb_limit',XK='ss_cb_recur';
  const rng=()=>[7,30,90].includes(+localStorage.getItem(RK))?+localStorage.getItem(RK):30;
  const dAdd=(d,k)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+k);return localDate(x);};
  const selDate=()=>($('cbDate')&&$('cbDate').value)||today();

  // ── দিনের হিসাব (ক্যাশ-ইন POS + এন্ট্রি) ──
  function series(n,end){
    const all=getCashbookEntries(),by={};
    all.forEach(e=>{const r=by[e.date]||(by[e.date]={i:0,o:0});(e.type==='in'?r.i+=+e.amount||0:r.o+=+e.amount||0);});
    (DB.sales||[]).forEach(s=>{const k=localDate(s.time),r=by[k]||(by[k]={i:0,o:0});r.i+=+(s.paidAmount||s.total)||0;});
    const out=[];for(let i=n-1;i>=0;i--){const d=dAdd(end,-i),r=by[d]||{i:0,o:0};out.push({d,i:r.i,o:r.o,n:r.i-r.o});}
    return out;
  }
  window.cb4Rng=function(n){try{localStorage.setItem(RK,String(n));}catch(e){}panel();};

  function trend(){
    const end=selDate(),n=rng(),S=series(n,end),ti=S.reduce((a,x)=>a+x.i,0),to=S.reduce((a,x)=>a+x.o,0),net=ti-to;
    const act=S.filter(x=>x.i||x.o),best=act.slice().sort((a,b)=>b.n-a.n)[0],worst=act.slice().sort((a,b)=>a.n-b.n)[0];
    const mx=Math.max(1,...S.map(x=>Math.abs(x.n)));
    // মাসশেষের অনুমান
    const d0=new Date(end+'T00:00:00'),dim=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(),dn=d0.getDate();
    const mtd=series(dn,end).reduce((a,x)=>a+x.n,0),proj=dn?mtd/dn*dim:0;
    const dl=x=>new Date(x.d+'T00:00:00').toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
    return `<div class="cb4-c"><div class="cb4-h"><h4>📈 ${L('নগদ প্রবাহের ধারা','Cash flow trend')}</h4><div class="cb4-seg" role="group" aria-label="${L('সময়কাল','Range')}">${[7,30,90].map(k=>`<button type="button" class="${k===n?'on':''}" aria-pressed="${k===n}" onclick="cb4Rng(${k})">${N(k)} ${L('দিন','d')}</button>`).join('')}</div></div>
      <div class="cb4-bars" role="img" aria-label="${L('দৈনিক নিট','Daily net')}">${S.map(x=>`<button type="button" class="${x.n>=0?'p':'m'}${x.d===end?' cur':''}" style="height:${x.n?Math.max(5,Math.round(Math.abs(x.n)/mx*100)):2}%" title="${dl(x)}: ${sign(x.n)}" onclick="$('cbDate').value='${x.d}';renderCashbook()" aria-label="${dl(x)} ${sign(x.n)}"></button>`).join('')}</div>
      <div class="cb4-k" data-no-i18n><div><span>${L('মোট আয়','Income')}</span><b>${money(ti)}</b></div><div><span>${L('মোট ব্যয়','Expense')}</span><b>${money(to)}</b></div><div><span>${L('নিট','Net')}</span><b class="${net<0?'neg':''}">${sign(net)}</b></div><div><span>${L('গড় দৈনিক নিট','Avg daily net')}</span><b>${sign(net/n)}</b></div>
      ${best?`<div><span>${L('সেরা দিন','Best day')}</span><b>${dl(best)} · ${sign(best.n)}</b></div>`:''}${worst&&worst!==best?`<div><span>${L('দুর্বল দিন','Weakest day')}</span><b>${dl(worst)} · ${sign(worst.n)}</b></div>`:''}
      <div><span>${L('এই মাসের এ পর্যন্ত','Month to date')}</span><b>${sign(mtd)}</b></div><div><span>${L('মাসশেষে আনুমানিক','Projected month-end')}</span><b>${sign(proj)}</b></div></div></div>`;
  }

  // ── ব্যয়সীমা ──
  window.cb4Limit=function(v){const n=Math.max(0,+v||0);try{localStorage.setItem(LK,String(n));}catch(e){}panel();};
  function limitBox(){
    const lim=+localStorage.getItem(LK)||0,d=selDate(),spent=getCashbookEntries().filter(e=>e.date===d&&e.type==='out').reduce((a,e)=>a+(+e.amount||0),0);
    const p=lim?Math.min(100,spent/lim*100):0,cls=!lim?'':spent>lim?'bad':p>=80?'mid':'ok';
    return `<div class="cb4-c cb4-lm"><h4>🚦 ${L('দৈনিক ব্যয়সীমা','Daily spending limit')}</h4>
      <div class="cb4-lr"><label for="cb4L">${L('সীমা ৳','Limit ৳')}</label><input id="cb4L" type="number" min="0" inputmode="numeric" value="${lim||''}" placeholder="${L('যেমন ৫০০০','e.g. 5000')}" onchange="cb4Limit(this.value)"></div>
      ${lim?`<div class="cb4-pr ${cls}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div><p class="cb4-n ${cls}" data-no-i18n>${spent>lim?'⚠️ '+L('সীমা ছাড়িয়েছে ','Over the limit by ')+money(spent-lim):L(`ব্যয় ${money(spent)} — বাকি ${money(lim-spent)}`,`Spent ${money(spent)} — ${money(lim-spent)} left`)}</p>`:`<p class="pf-n">${L('সীমা দিলে দিনের ব্যয় তার বিপরীতে মেপে দেখাবে।','Set a limit to track the day\'s expense against it.')}</p>`}</div>`;
  }

  // ── মাধ্যম বিভাজন ──
  const MN={cash:['নগদ','Cash'],card:['কার্ড','Card'],bkash:['বিকাশ','bKash'],nagad:['নগদ (Nagad)','Nagad'],bank:['ব্যাংক','Bank'],mobile:['মোবাইল','Mobile'],other:['অন্যান্য','Other']};
  const COL=['#0a7d43','#2b8cff','#e08a00','#8a5cf6','#0aa7a7','#7a8599'];
  function methodBox(){
    const d=selDate(),m={};
    const add=(k,v)=>{k=String(k||'cash').toLowerCase();k=/cash|নগদ/.test(k)&&!/nagad/.test(k)?'cash':MN[k]?k:/bkash|বিকাশ/.test(k)?'bkash':/nagad/.test(k)?'nagad':/card|কার্ড/.test(k)?'card':/mobile/.test(k)?'mobile':/bank/.test(k)?'bank':'other';m[k]=(m[k]||0)+v;};
    (DB.sales||[]).filter(s=>localDate(s.time)===d).forEach(s=>add(s.payment,+(s.paidAmount||s.total)||0));
    getCashbookEntries().filter(e=>e.date===d&&e.type==='in').forEach(e=>add(e.method,+e.amount||0));
    const ent=Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),tot=ent.reduce((a,x)=>a+x[1],0);
    if(!tot)return `<div class="cb4-c"><h4>💳 ${L('আয় — পেমেন্ট মাধ্যম','Income by method')}</h4><p class="pf-n">${L('এই দিনে আয়ের এন্ট্রি নেই','No income on this day')}</p></div>`;
    return `<div class="cb4-c"><h4>💳 ${L('আয় — পেমেন্ট মাধ্যম','Income by method')}</h4><div class="cb4-st" role="img" aria-label="${L('পেমেন্ট মাধ্যম','Methods')}">${ent.map((x,i)=>`<i style="flex:${x[1]};background:${COL[i%COL.length]}"></i>`).join('')}</div>
      <div class="cb4-lg" data-no-i18n>${ent.map((x,i)=>`<span><u style="background:${COL[i%COL.length]}"></u>${MN[x[0]][en()?1:0]} <b>${money(x[1])}</b> <small>${N(Math.round(x[1]/tot*100))}%</small></span>`).join('')}</div></div>`;
  }

  // ── পুনরাবৃত্ত এন্ট্রি ──
  const recs=()=>lsj(XK,[]);
  function due(){
    const t=today(),dn=+t.slice(8),ym=t.slice(0,7);
    return recs().filter(r=>r.day<=dn&&r.last!==ym);
  }
  window.cb4Add=function(id){
    const R=recs(),r=R.find(x=>x.id===id);if(!r)return;
    const L2=getCashbookEntries(),now=new Date().toISOString();
    L2.push({id:'cb'+uid(),type:r.type,amount:+r.amount,desc:r.desc,cat:r.cat||'',method:'cash',time:now,date:localDate(now)});
    saveCashbookEntries(L2);r.last=today().slice(0,7);svj(XK,R);
    try{logActivity('🔁','পুনরাবৃত্ত এন্ট্রি',r.desc+' — '+money(r.amount));}catch(e){}
    toast(L('এন্ট্রি যোগ হয়েছে ✔','Entry added ✔'),'success');renderCashbook();
  };
  window.cb4Skip=function(id){const R=recs(),r=R.find(x=>x.id===id);if(r){r.last=today().slice(0,7);svj(XK,R);}renderCashbook();};
  window.cb4Save=function(){
    const a=+($('cb4Ra')||{}).value,d=(($('cb4Rd')||{}).value||'').trim(),day=Math.min(28,Math.max(1,+($('cb4Rm')||{}).value||1)),type=$('cb4Rt').value;
    if(!(a>0)||!d){toast(L('পরিমাণ ও বিবরণ দিন','Enter amount and description'),'warn');return;}
    const R=recs();R.push({id:'rx'+Date.now().toString(36),type,amount:a,desc:d,day,cat:type==='out'?'Other expense':'Other income'});svj(XK,R);cb4Manage();
  };
  window.cb4Del=function(id){svj(XK,recs().filter(r=>r.id!==id));cb4Manage();renderCashbook();};
  window.cb4Manage=function(){
    const R=recs();
    openModal('🔁 '+L('পুনরাবৃত্ত এন্ট্রি','Recurring entries'),`<p class="pf-n">${L('ভাড়া, বেতন, কিস্তির মতো প্রতি মাসের এন্ট্রি একবার ঠিক করে রাখুন — নির্দিষ্ট তারিখে ক্যাশবুকে মনে করিয়ে দেবে, এক ক্লিকে যোগ হবে।','Set monthly items like rent or salary once — the cashbook reminds you on the day and adds it in one click.')}</p>
      ${R.length?`<div class="cb4-rl">${R.map(r=>`<div><span data-no-i18n>${r.type==='out'?'💸':'💰'} ${E(r.desc)} · ${L('প্রতি মাসের '+N(r.day)+' তারিখ','day '+r.day+' monthly')}</span><b data-no-i18n>${money(r.amount)}</b><button type="button" class="btn btn-ghost btn-sm" onclick="cb4Del('${r.id}')" aria-label="${L('মুছুন','Delete')}">✕</button></div>`).join('')}</div>`:''}
      <div class="cb4-rf"><select id="cb4Rt" aria-label="${L('ধরন','Type')}"><option value="out">${L('ব্যয়','Expense')}</option><option value="in">${L('আয়','Income')}</option></select><input id="cb4Rd" type="text" maxlength="50" placeholder="${L('বিবরণ (যেমন দোকান ভাড়া)','Description (e.g. shop rent)')}" aria-label="${L('বিবরণ','Description')}"><input id="cb4Ra" type="number" min="0" inputmode="decimal" placeholder="${L('পরিমাণ ৳','Amount')}" aria-label="${L('পরিমাণ','Amount')}"><input id="cb4Rm" type="number" min="1" max="28" value="1" aria-label="${L('মাসের তারিখ','Day of month')}"><button type="button" class="btn btn-primary btn-sm" onclick="cb4Save()">＋</button></div>`,
      `<button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  function dueBox(){
    const D=due();
    if(!D.length)return '';
    return `<div class="cb4-due"><b>🔁 ${L('আজকের পুনরাবৃত্ত এন্ট্রি','Recurring today')}</b>${D.map(r=>`<div><span data-no-i18n>${r.type==='out'?'💸':'💰'} ${E(r.desc)} — <b>${money(r.amount)}</b></span><button type="button" class="btn btn-primary btn-sm" onclick="cb4Add('${r.id}')">${L('যোগ করুন','Add')}</button><button type="button" class="btn btn-ghost btn-sm" onclick="cb4Skip('${r.id}')">${L('এ মাসে বাদ','Skip')}</button></div>`).join('')}</div>`;
  }

  function panel(){
    const page=$('page-cashbook');if(!page)return;
    let w=$('cb4');
    if(!w){w=document.createElement('div');w.id='cb4';w.className='cb4';const a=$('cb3')||$('kbBar')||$('cashbookStats');a.insertAdjacentElement('afterend',w);}
    w.innerHTML=dueBox()+trend()+`<div class="cb4-g">${limitBox()}${methodBox()}</div><div class="cb4-ft"><button type="button" class="btn btn-ghost btn-sm" onclick="cb4Manage()">🔁 ${L('পুনরাবৃত্ত এন্ট্রি','Recurring entries')}${recs().length?' ('+N(recs().length)+')':''}</button></div>`;
  }
  const o=window.renderCashbook;
  window.renderCashbook=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"নগদ প্রবাহের ধারা":"Cash flow trend","দৈনিক ব্যয়সীমা":"Daily spending limit","পুনরাবৃত্ত এন্ট্রি":"Recurring entries"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
