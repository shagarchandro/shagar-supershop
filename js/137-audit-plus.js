/* ══ অডিট লগ প্লাস (v110): বিভাগ ও ঝুঁকি চিহ্ন, দাম বদল সংযুক্তি, বিশ্লেষণ, ধরে রাখার সীমা, সুরক্ষা-শৃঙ্খল যাচাই ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const CAP='ss_log_cap',PH='ss_price_hist';
  const cap=()=>{const v=+_asLS(CAP,1500);return v>=500?v:1500;};
  const fnv=s=>{let h=0x811c9dc5;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');};
  const hf=(prev,l)=>fnv((prev||'')+'|'+l.time+'|'+l.title+'|'+(l.detail||'')+'|'+(l.by||''));

  // ── লগ লেখা: বড় সীমা + সুরক্ষা-শৃঙ্খল ──
  window.logActivity=function(icon,title,detail){
    detail=detail||'';const by=(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner');
    const e={icon,title,detail,time:new Date().toISOString(),by};e.h=hf(DB.actLog[0]&&DB.actLog[0].h,e);
    DB.actLog.unshift(e);if(DB.actLog.length>cap())DB.actLog=DB.actLog.slice(0,cap());
    try{save(KEYS.actLog,DB.actLog);}catch(x){console.error(x);}
  };

  // ── বিভাগ ও ঝুঁকি ──
  const CATS=[['sec','🔐','নিরাপত্তা','Security',/লগইন|লগআউট|পাসওয়ার্ড|পিন|PIN|রোল|অনুমতি|কিয়স্ক/i],['money','💰','টাকা-পয়সা','Money',/বিক্রয়|বিল|রিফান্ড|ফেরত|ডিসকাউন্ট|ছাড়|খরচ|ক্যাশ|বাকি|পেমেন্ট|বেতন|কুপন|ইনভয়েস/],['stock','📦','পণ্য ও স্টক','Stock',/স্টক|পণ্য|GRN|ক্ষতি|দাম|ক্যাটাগরি|বারকোড|গণনা|ক্রয়/],['people','👥','মানুষ','People',/স্টাফ|কাস্টমার|হাজিরা|ছুটি|রাইডার|ডেলিভারি|সরবরাহকারী/]];
  const catOf=l=>{const t=(l.title||'')+' '+(l.detail||'')+' '+(l.icon||'');const c=CATS.find(x=>x[4].test(t));return c?c[0]:'sys';};
  const RISK=/মুছ|ডিলিট|ভয়েড|বাতিল|রিফান্ড|ক্ষতি|ব্যর্থ|রিসেট|পাসওয়ার্ড|পুনরুদ্ধার|রিস্টোর|ফেরানো|আর্কাইভ|বাল্ক|দাম বদল/;
  const odd=l=>{const h=new Date(l.time).getHours();return h<5||h>=23;};
  const risky=l=>RISK.test((l.title||'')+' '+(l.detail||''))||odd(l);

  // ── দাম বদল (ভার্চুয়াল রেকর্ড) ──
  function priceRows(){
    const h=_asLS(PH,{}),out=[];
    Object.keys(h).forEach(id=>{const p=(DB.products||[]).find(x=>x.id===id),nm=p?p.name:id;h[id].forEach(x=>out.push({icon:'💲',title:'দাম বদল',detail:`${nm}: ${x.op} → ${x.p}${x.oc!==x.c?` (ক্রয় ${x.oc} → ${x.c})`:''}`,time:new Date(x.t).toISOString(),by:'',virtual:1}));});
    return out;
  }
  const merged=()=>(DB.actLog||[]).concat(priceRows()).sort((a,b)=>new Date(b.time)-new Date(a.time));

  // ── ফিল্টার (আগেরটার সাথে নতুন বিভাগ/ঝুঁকি) ──
  const X={cat:'',risk:false,tab:'log'};
  window._alRows=function(){
    const q=_adl.q.trim().toLowerCase();
    return merged().filter(l=>{const d=localDate(l.time);
      return(!_adl.icon||l.icon===_adl.icon)&&(!_adl.by||(l.by||'—')===_adl.by)&&(!_adl.from||d>=_adl.from)&&(!_adl.to||d<=_adl.to)&&(!X.cat||catOf(l)===X.cat)&&(!X.risk||risky(l))&&(!q||((l.title||'')+' '+(l.detail||'')+' '+(l.by||'')).toLowerCase().includes(q));});
  };
  window.adxSet=function(k,v){X[k]=v;_adl.pg=1;asRender('auditlog');};
  window.adxTab=function(t){X.tab=t;asRender('auditlog');};

  // ── বিশ্লেষণ ──
  const bars=(rows,max)=>rows.map(([k,v])=>`<div class="sa2-r"><span data-no-i18n>${_esc(k)}</span><div class="cx2-bar"><span style="width:${v/max*100}%"></span></div><b>${v}</b></div>`).join('');
  function analysis(box){
    const all=DB.actLog||[],now=Date.now(),d7=all.filter(l=>now-new Date(l.time)<=7*864e5),d30=all.filter(l=>now-new Date(l.time)<=30*864e5),d1=all.filter(l=>now-new Date(l.time)<=864e5);
    const fail=d1.filter(l=>/লগইন ব্যর্থ/.test(l.title)).length,rk=d7.filter(risky).length,od=d7.filter(odd).length;
    const cnt=(arr,f)=>{const m={};arr.forEach(l=>{const k=f(l);m[k]=(m[k]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1]);};
    const byU=cnt(d30,l=>l.by||'—').slice(0,6),byC=cnt(d30,l=>{const c=CATS.find(x=>x[0]===catOf(l));return c?c[1]+' '+L(c[2],c[3]):'⚙️ '+L('সিস্টেম','System');}),top=cnt(d30,l=>l.title).slice(0,6);
    const hrs=Array(24).fill(0);d30.forEach(l=>hrs[new Date(l.time).getHours()]++);const hm=Math.max(1,...hrs);
    const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d.toISOString());days.push([k,all.filter(l=>localDate(l.time)===k).length]);}const dm=Math.max(1,...days.map(x=>x[1]));
    box.insertAdjacentHTML('beforeend',`${asCards([[L('গত ২৪ ঘণ্টায় ব্যর্থ লগইন','Failed logins (24h)'),fail,fail>=3?'r':''],[L('৭ দিনে ঝুঁকিপূর্ণ কাজ','Risky actions (7d)'),rk,rk?'r':''],[L('অসময়ের কাজ (রাত ১১–ভোর ৫)','Off-hours actions'),od,od?'r':'']])}
      <h4 class="st-h">${L('কে কত কাজ করেছেন (৩০ দিন)','Actions by user (30 days)')}</h4>${byU.length?bars(byU,byU[0][1]):''}
      <h4 class="st-h">${L('বিভাগ অনুযায়ী','By category')}</h4>${byC.length?bars(byC,byC[0][1]):''}
      <h4 class="st-h">${L('সবচেয়ে বেশি হওয়া কাজ','Most frequent actions')}</h4>${top.length?bars(top,top[0][1]):''}
      <h4 class="st-h">${L('দিনের কোন ঘণ্টায় (৩০ দিন)','By hour of day (30 days)')}</h4><div class="sa2-m ax3h" data-no-i18n>${hrs.map((v,h)=>`<div title="${h}:00 — ${v}"><span style="height:${Math.max(2,v/hm*60)}px;background:${h<5||h>=23?'var(--danger)':'var(--adm,#0a7d43)'}"></span><small>${h%3===0?h:''}</small></div>`).join('')}</div>
      <h4 class="st-h">${L('গত ১৪ দিন','Last 14 days')}</h4><div class="sa2-m" data-no-i18n>${days.map(([k,v])=>`<div title="${k}: ${v}"><span style="height:${Math.max(2,v/dm*60)}px;background:var(--adm,#0a7d43)"></span><small>${k.slice(8)}</small></div>`).join('')}</div>`);
  }

  // ── সেটিং ও যাচাই ──
  window.adxCap=v=>{_asSv(CAP,+v);toast(L('সীমা সেভ হয়েছে','Limit saved'),'success');asRender('auditlog');};
  window.adxTrim=function(){const n=cap(),extra=(DB.actLog||[]).length-n;if(extra<=0){toast(L('ছাঁটার মতো কিছু নেই','Nothing to trim'),'info');return;}confirm2(L(`${extra}টি পুরনো রেকর্ড মুছে যাবে। এগোবেন?`,`${extra} oldest records will be deleted. Continue?`),()=>{DB.actLog=DB.actLog.slice(0,n);save(KEYS.actLog,DB.actLog);asRender('auditlog');},L('হ্যাঁ, মুছুন','Yes, delete'),'btn-danger');};
  window.adxVerify=function(){
    const a=DB.actLog||[];let ok=0,bad=0,none=0;
    for(let i=0;i<a.length;i++){const l=a[i];if(!l.h){none++;continue;}const older=a[i+1];if(!older){ok++;continue;}hf(older.h,l)===l.h?ok++:bad++;}
    window._adxV={ok,bad,none,t:Date.now()};asRender('auditlog');
  };
  window.adxExpJson=function(){_saveBlob(new Blob([JSON.stringify(DB.actLog||[],null,1)],{type:'application/json'}),`audit-log-${today()}.json`);};
  function settings(box){
    const a=DB.actLog||[],kb=Math.round(JSON.stringify(a).length/1024),v=window._adxV,prot=a.filter(l=>l.h).length;
    box.insertAdjacentHTML('beforeend',`${asCards([[L('মোট রেকর্ড','Records'),a.length,''],[L('আনুমানিক আকার','Approx. size'),kb+' KB',''],[L('সুরক্ষা-চিহ্নিত','Chain-protected'),prot,'']])}
      <h4 class="st-h">${L('কতগুলো রেকর্ড রাখবে','How many records to keep')}</h4><div class="ax3-set"><select onchange="adxCap(this.value)" aria-label="${L('সীমা','Limit')}">${[500,1500,3000,5000].map(n=>`<option value="${n}" ${cap()===n?'selected':''}>${n}</option>`).join('')}</select><button class="btn btn-ghost btn-sm" onclick="adxTrim()">✂️ ${L('সীমার বাইরের পুরনো মুছুন','Trim oldest beyond limit')}</button></div>
      <p class="pf-n">${L('সীমা পেরোলে সবচেয়ে পুরনো রেকর্ড আপনাআপনি বাদ যায়। বেশি রাখলে ব্রাউজারের ৫ MB জায়গা বেশি লাগে — "ডেটা স্বাস্থ্য" পেজে দেখুন।','Oldest records are dropped beyond the limit. Keeping more uses more of the browser\'s ~5 MB — see the Data health page.')}</p>
      <h4 class="st-h">${L('অখণ্ডতা যাচাই','Integrity check')}</h4><div class="rc-btns"><button class="btn btn-primary btn-sm" onclick="adxVerify()">🔎 ${L('যাচাই করুন','Verify')}</button><button class="btn btn-ghost btn-sm" onclick="adxExpJson()">📥 JSON ${L('ব্যাকআপ','backup')}</button></div>
      ${v?`<p class="${v.bad?'sa-neg':'bc-ok'}" role="status">${v.bad?`⚠️ ${v.bad} ${L('টি রেকর্ডে গরমিল পাওয়া গেছে — মাঝের কোনো রেকর্ড বদলানো বা মুছে ফেলা হয়েছে হতে পারে।','records do not match — an entry may have been edited or removed.')}`:`✅ ${L('গরমিল নেই','No mismatches')}`} · ${v.ok} ${L('ঠিক','ok')}${v.none?` · ${v.none} ${L('টি পুরনো (চিহ্ন ছাড়া)','legacy (unprotected)')}`:''}</p>`:''}
      <p class="pf-n">${L('এটি সাধারণ বদল ধরার জন্য — ব্রাউজারের ডেটা যার হাতে আছে সে চাইলে পুরো শৃঙ্খল নতুন করে বানাতে পারে, তাই এটি আইনি প্রমাণ নয়। সবচেয়ে নতুন রেকর্ড মুছলে ধরা পড়ে না।','This catches casual changes only — anyone with access to the browser data can rebuild the whole chain, so it is not legal-grade proof. Deleting the newest records is not detected.')}</p>`);
  }

  // ── পেজ রেন্ডার ──
  const orig=window._adlRender;
  function render(box){
    const tabs=asTabs([['log',L('লগ','Log')],['ana',L('বিশ্লেষণ','Analysis')],['set',L('সেটিং ও যাচাই','Settings & check')]],X.tab,'adxTab');
    if(X.tab==='log'){
      orig(box);
      const bar=`<div class="adx-chips" role="group" aria-label="${L('বিভাগ','Category')}"><button type="button" class="${X.cat?'':'on'}" onclick="adxSet('cat','')">${L('সব','All')}</button>${CATS.map(c=>`<button type="button" class="${X.cat===c[0]?'on':''}" onclick="adxSet('cat','${c[0]}')">${c[1]} ${L(c[2],c[3])}</button>`).join('')}<button type="button" class="${X.cat==='sys'?'on':''}" onclick="adxSet('cat','sys')">⚙️ ${L('সিস্টেম','System')}</button><label class="adx-rk"><input type="checkbox" ${X.risk?'checked':''} onchange="adxSet('risk',this.checked)"> 🚩 ${L('শুধু ঝুঁকিপূর্ণ','Risky only')}</label></div>`;
      box.insertAdjacentHTML('afterbegin',tabs+bar);
      // সারিতে চিহ্ন
      const R=_alRows().slice((_adl.pg-1)*_AL_N,_adl.pg*_AL_N);
      box.querySelectorAll('.al-row').forEach((row,i)=>{const l=R[i];if(!l)return;const c=CATS.find(x=>x[0]===catOf(l));
        if(risky(l)){row.classList.add('al-risk');const b=row.querySelector('b');if(b)b.insertAdjacentHTML('beforebegin','<span class="adx-flag" title="'+L(odd(l)?'অসময়ের কাজ':'ঝুঁকিপূর্ণ','Risky')+'">🚩</span> ');}
        if(l.virtual){const t=row.querySelector('time');if(t)t.insertAdjacentHTML('afterend',`<span class="adx-v" title="${L('দাম ইতিহাস থেকে','From price history')}">↺</span>`);}
        if(c){const b=row.querySelector('b');if(b)b.insertAdjacentHTML('afterend',`<small class="adx-c">${c[1]}</small>`);}});
    }else{box.innerHTML=tabs;if(X.tab==='ana')analysis(box);else settings(box);}
  }
  const pg=_asPages.find(x=>x.id==='auditlog');if(pg)pg.render=render;
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"অডিট লগ":"Audit log"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
