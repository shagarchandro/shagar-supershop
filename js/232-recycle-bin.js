/* ══ ♻️ রিসাইকেল বিন (v206): মুছে ফেলা পণ্য, বিক্রয়, অর্ডার, খরচ, স্টাফ ইত্যাদি ৩০ দিন পর্যন্ত জমা থাকে — এক ক্লিকে ফেরত ══ */
(function(){
  'use strict';
  const BK='ss_recycle',CAP=300,GRACE=2500,CTX_MS=120000;
  const dd=()=>{const v=+localStorage.getItem('ss_rb_days');return [7,15,30,60,90].includes(v)?v:30;};
  let DAYS=dd();
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const raw=Storage.prototype.setItem;
  const M=v=>fmt(+v||0);
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);

  /* সংগ্রহ-সংজ্ঞা: key = localStorage কী, path = settings-এর ভেতরের তালিকা, prop = DB প্রপার্টি */
  const C={
    products:{key:'ss_products',prop:'products',ic:'📦',bn:'পণ্য',en:'Product',lab:x=>x.name},
    cats:{key:'ss_cats',prop:'cats',ic:'🗂️',bn:'ক্যাটাগরি',en:'Category',lab:x=>x.name},
    orders:{key:'ss_orders',prop:'orders',ic:'🛒',bn:'অর্ডার',en:'Order',lab:x=>`#${x.id} ${x.custName||''} · ${M(x.total)}`},
    sales:{key:'ss_sales',prop:'sales',ic:'🧾',bn:'বিক্রয়',en:'Sale',lab:x=>`#${x.id} ${x.custName||''} · ${M(x.total)}`},
    expenses:{key:'ss_expenses',prop:'expenses',ic:'💸',bn:'খরচ',en:'Expense',lab:x=>`${x.title||''} · ${M(x.amount)}`},
    staff:{key:'ss_staff',prop:'staff',ic:'👤',bn:'স্টাফ',en:'Staff',lab:x=>x.name},
    custUsers:{key:'ss_custusers',prop:'custUsers',ic:'🙋',bn:'কাস্টমার অ্যাকাউন্ট',en:'Customer account',lab:x=>x.name||x.phone},
    attendance:{key:'ss_attendance',prop:'attendance',ic:'🕒',bn:'হাজিরা',en:'Attendance',lab:x=>`${x.staffName||''} · ${x.date||''}`},
    reviews:{key:'ss_reviews',prop:'reviews',ic:'⭐',bn:'রিভিউ',en:'Review',lab:x=>`${x.custName||x.name||''}: ${String(x.text||x.comment||'').slice(0,40)}`},
    leaves:{key:'ss_leaves',prop:'leaves',ic:'🏖️',bn:'ছুটির আবেদন',en:'Leave request',lab:x=>`${x.staffName||''} · ${x.from||''}`},
    suppliers:{key:'ss_settings',path:'suppliers',ic:'🚚',bn:'সাপ্লায়ার',en:'Supplier',lab:x=>x.name},
    coupons:{key:'ss_settings',path:'coupons',ic:'🎟️',bn:'কুপন',en:'Coupon',lab:x=>x.code},
    bundles:{key:'ss_settings',path:'bundles',ic:'🎁',bn:'বান্ডেল',en:'Bundle',lab:x=>x.name},
    cashbook:{key:'ss_cashbook',raw:true,ic:'📒',bn:'ক্যাশবুক এন্ট্রি',en:'Cashbook entry',lab:x=>`${x.note||x.title||x.cat||''} · ${M(x.amount)}`},
    payroll:{key:'ss_payroll',prop:'payroll',ic:'💼',bn:'বেতন এন্ট্রি',en:'Payroll entry',lab:x=>`${x.staffName||''} · ${x.month||''}`,
      after:x=>{try{const A=DB.settings.advances||[];(x.advAlloc||[]).forEach(y=>{const a=A.find(z=>z.id===y.id);if(a){a.rec=(+a.rec||0)+(+y.amt||0);if(a.rec>=(+a.amount||0)-0.001){a.deducted=true;a.deductedMonth=x.month;}}});save(KEYS.settings,DB.settings);}catch(e){console.error(e);}}},
    advances:{key:'ss_settings',path:'advances',ic:'💳',bn:'অগ্রিম বেতন',en:'Salary advance',lab:x=>`${x.staffName||''} · ${M(x.amount)}`},
    appts:{key:'ss_appointments',raw:true,ic:'📅',bn:'অ্যাপয়েন্টমেন্ট',en:'Appointment',lab:x=>`${x.name||x.custName||''} · ${x.date||''}`}
  };
  /* কোন মোছার ফাংশন কোন সংগ্রহে হাত দেয় */
  const FN={deleteProduct:['products'],deleteCat:['cats'],deleteOrder:['orders'],deleteSale:['sales'],deleteExp:['expenses'],deleteStaff:['staff'],
    deleteCustomer:['custUsers','orders','sales'],deleteAttendance:['attendance'],deleteReview:['reviews'],deleteLeaveRequest:['leaves'],
    deleteSupplier:['suppliers'],deleteCoupon:['coupons'],deleteBundle:['bundles'],deleteCashbookEntry:['cashbook'],deleteAppt:['appts'],deletePayrollEntry:['payroll','expenses'],deleteAdvance:['advances','expenses']};
  const byKey={};Object.keys(C).forEach(n=>(byKey[C[n].key]=byKey[C[n].key]||[]).push(n));

  const ld=()=>{try{const v=JSON.parse(localStorage.getItem(BK));return Array.isArray(v)?v:[];}catch(e){return[];}};
  function sv(a){
    DAYS=dd();const cut=Date.now()-DAYS*864e5;a=a.filter(r=>r.t>cut).slice(0,CAP);
    for(let i=0;i<6;i++){try{raw.call(localStorage,BK,JSON.stringify(a));return a;}catch(e){a=a.slice(0,Math.floor(a.length/2));}}
    return a;
  }
  const idOf=x=>x&&typeof x==='object'&&x.id!=null?'i'+x.id:'j'+JSON.stringify(x);
  const arrOf=(name,obj)=>{const c=C[name];const a=c.path?(obj&&obj[c.path]):obj;return Array.isArray(a)?a:null;};

  let ctx=null,rec=null;
  function capture(k,nv){
    if(!ctx||Date.now()-ctx.t>CTX_MS)return;
    const names=(byKey[k]||[]).filter(n=>ctx.colls.includes(n));if(!names.length)return;
    let ov,nw;try{ov=JSON.parse(localStorage.getItem(k)||'null');nw=JSON.parse(nv);}catch(e){return;}
    names.forEach(n=>{
      const a=arrOf(n,ov),b=arrOf(n,nw);if(!a||!b||b.length>=a.length)return;
      const left=new Map();b.forEach(x=>{const i=idOf(x);left.set(i,(left.get(i)||0)+1);});
      const gone=[];a.forEach((x,idx)=>{const i=idOf(x),c=left.get(i)||0;if(c>0)left.set(i,c-1);else gone.push({c:n,idx,d:x});});
      if(!gone.length||gone.length>25)return; // বড় মাপের মোছা (রিস্টোর/রিসেট) বিনে যায় না
      const now=Date.now();
      if(!(rec&&rec.evt===ctx.evt&&now-rec.last<GRACE)){rec={id:'rb'+now.toString(36)+Math.random().toString(36).slice(2,5),t:now,evt:ctx.evt,fn:ctx.fn,by:(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Admin'),items:[],last:now};const all=ld();all.unshift(rec);sv(all);const nr=rec;setTimeout(()=>{try{if(window._rbNew)window._rbNew(nr);else toast(L('♻️ রিসাইকেল বিনে রাখা হয়েছে — ভুল হলে ফেরানো যাবে','♻️ Moved to Recycle Bin — you can restore it'),'info');}catch(e){}},400);}
      rec.items.push(...gone);rec.last=now;
      const all=ld(),i=all.findIndex(r=>r.id===rec.id);if(i>=0){all[i]=rec;sv(all);}
    });
  }
  Storage.prototype.setItem=function(k,v){
    if(this===localStorage&&ctx&&byKey[k]){try{capture(k,v);}catch(e){console.error(e);}}
    return raw.apply(this,arguments);
  };
  Object.keys(FN).forEach(name=>{const o=window[name];if(typeof o!=='function')return;
    window[name]=function(){ctx={evt:Date.now()+Math.random(),fn:name,colls:FN[name],t:Date.now()};rec=null;return o.apply(this,arguments);};});

  /* ── ফেরানো ── */
  const present=(arr,x)=>arr.some(y=>idOf(y)===idOf(x));
  function putBack(c,item,idx){
    const def=C[c];let obj,arr;
    if(def.raw){try{arr=JSON.parse(localStorage.getItem(def.key)||'[]');}catch(e){arr=[];}}
    else if(def.path){DB.settings[def.path]=DB.settings[def.path]||[];arr=DB.settings[def.path];}
    else{DB[def.prop]=DB[def.prop]||[];arr=DB[def.prop];}
    if(present(arr,item))return false;
    arr.splice(Math.min(idx,arr.length),0,item);
    if(def.after)def.after(item);
    if(def.raw)raw.call(localStorage,def.key,JSON.stringify(arr));
    else if(def.path)save(KEYS.settings,DB.settings);
    else save(def.key,DB[def.prop]);
    return true;
  }
  const RENDER=['renderProducts','renderShop','renderCats','renderOrders','renderSales','renderExp','renderStaffTable','renderAttendance','renderCashbook','renderAppointments','renderSuppliersTable','renderCoupons','renderLeaves','renderPayroll','renderAdvanceTable','renderCustomers','updateDueSidebarBadge'];
  window.rbRestore=function(id,silent){
    if(!own()&&!(typeof canDo==='function'&&canDo('canDelete'))){toast(L('⛔ ফেরানোর অনুমতি নেই','⛔ No permission to restore'),'warn');return;}
    const all=ld(),r=all.find(x=>x.id===id);if(!r)return;let n=0;
    r.items.slice().sort((a,b)=>a.idx-b.idx).forEach(it=>{try{if(putBack(it.c,it.d,it.idx))n++;}catch(e){console.error(e);}});
    sv(all.filter(x=>x.id!==id));
    RENDER.forEach(f=>{try{if(typeof window[f]==='function')window[f]();}catch(e){}});
    try{logActivity('♻️','রিসাইকেল বিন থেকে ফেরত',recTitle(r));}catch(e){}
    if(silent)return n;toast(L(`✅ ফিরিয়ে আনা হয়েছে (${n}টি)`,`✅ Restored (${n})`),'success');asRender('recyclebin');return n;
  };
  window.rbPurge=function(id){
    confirm2(L('এটি চিরতরে মুছে ফেলবেন? আর ফেরানো যাবে না।','Delete it forever? This cannot be undone.'),()=>{sv(ld().filter(x=>x.id!==id));toast(L('চিরতরে মুছে গেছে','Deleted forever'),'warn');asRender('recyclebin');});
  };
  window.rbEmpty=function(){
    const n=ld().length;if(!n)return;
    confirm2(L(`বিনের ${n}টি এন্ট্রিই চিরতরে মুছে ফেলবেন? আর ফেরানো যাবে না।`,`Delete all ${n} bin entries forever? This cannot be undone.`),()=>{sv([]);toast(L('বিন খালি হয়েছে','Bin emptied'),'warn');asRender('recyclebin');});
  };
  window._rbCtx=()=>ctx;
  window._rb={C,ld,sv,days:()=>DAYS,title:r=>recTitle(r),own};
  const S={f:'',q:''};
  window.rbF=function(v){S.f=S.f===v?'':v;asRender('recyclebin');};
  window.rbQ=function(v){S.q=v;asRender('recyclebin');const i=$('rbQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}};

  function recTitle(r){
    const main=r.items[0];if(!main)return'';const c=C[main.c];
    const extra=r.items.length>1?` + ${r.items.length-1}`:'';
    return `${L(c.bn,c.en)}: ${c.lab(main.d)||'—'}${extra}`;
  }
  function render(el){
    let all=ld();const cut=Date.now()-DAYS*864e5;if(all.some(r=>r.t<=cut))all=sv(all);
    const kinds={};all.forEach(r=>{const k=r.items[0]&&r.items[0].c;if(k)kinds[k]=(kinds[k]||0)+1;});
    const q=S.q.trim().toLowerCase();
    const list=all.filter(r=>(!S.f||(r.items[0]&&r.items[0].c===S.f))&&(!q||recTitle(r).toLowerCase().includes(q)));
    const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?L('এইমাত্র','just now'):m<60?L(`${m} মিনিট আগে`,`${m} min ago`):m<1440?L(`${Math.floor(m/60)} ঘণ্টা আগে`,`${Math.floor(m/60)} h ago`):L(`${Math.floor(m/1440)} দিন আগে`,`${Math.floor(m/1440)} d ago`);};
    el.innerHTML=`<div class="rb">
      ${asCards([[L('বিনে আছে','In bin'),all.length,all.length?'warn':''],[L('সবচেয়ে পুরোনো','Oldest'),all.length?ago(all[all.length-1].t):'—',''],[L('স্বয়ংক্রিয় মুছে যায়','Auto-deleted after'),L(`${DAYS} দিন পর`,`${DAYS} days`),'']])}
      <p class="rb-n">${L('ভুলে মুছে ফেললে এখান থেকে ফেরান। মোছা জিনিস ৩০ দিন জমা থাকে; তারপর নিজে থেকে চিরতরে মুছে যায়। পুরো ব্যাকআপ/রিস্টোর বা রিসেট এখানে আসে না।','Accidentally deleted items stay here for 30 days, then are removed automatically. Full backup restore or reset does not use the bin.')}</p>
      <div class="rb-bar"><input id="rbQ" type="search" placeholder="${L('খুঁজুন…','Search…')}" value="${E(S.q)}" oninput="rbQ(this.value)" aria-label="${L('খুঁজুন','Search')}">
        <div class="ac-chips">${Object.keys(kinds).map(k=>`<button type="button" class="${S.f===k?'on':''}" aria-pressed="${S.f===k}" onclick="rbF('${k}')">${C[k].ic} ${L(C[k].bn,C[k].en)} ${kinds[k]}</button>`).join('')}</div>
        ${all.length&&own()?`<button type="button" class="btn btn-danger btn-sm" onclick="rbEmpty()">🗑️ ${L('বিন খালি করুন','Empty bin')}</button>`:''}</div>
      ${list.length?list.map(r=>{const m=r.items[0],c=C[m.c],left=Math.max(0,Math.ceil((r.t+DAYS*864e5-Date.now())/864e5));
        const more=r.items.length>1?r.items.slice(1,4).map(i=>`${C[i.c].ic} ${L(C[i.c].bn,C[i.c].en)}: ${E(C[i.c].lab(i.d)||'—')}`).join(' · ')+(r.items.length>4?` …+${r.items.length-4}`:''):'';
        return `<div class="rb-r"><span class="rb-ic" aria-hidden="true">${c.ic}</span><div class="rb-m"><b data-no-i18n>${E(c.lab(m.d)||'—')}</b><small data-no-i18n>${L(c.bn,c.en)} · ${ago(r.t)} · ${L(`আর ${left} দিন থাকবে`,`${left} d left`)}</small>${more?`<small data-no-i18n>${more}</small>`:''}</div>
        <button type="button" class="btn btn-success btn-sm" onclick="rbRestore('${E(r.id)}')">♻️ ${L('ফেরান','Restore')}</button>${own()?`<button type="button" class="btn btn-ghost btn-sm" onclick="rbPurge('${E(r.id)}')" aria-label="${L('চিরতরে মুছুন','Delete forever')}" title="${L('চিরতরে মুছুন','Delete forever')}">🗑️</button>`:''}</div>`;}).join('')
      :`<div class="rb-e">${all.length?L('কিছু পাওয়া যায়নি','Nothing found'):L('বিন খালি — মুছে ফেলা কিছু নেই ✨','The bin is empty ✨')}</div>`}
    </div>`;
  }
  asReg({id:'recyclebin',icon:'♻️',label:'রিসাইকেল বিন',title:'রিসাইকেল বিন',sub:'ভুলে মুছে ফেলা জিনিস ৩০ দিন পর্যন্ত এখান থেকে ফেরানো যায়',after:'activity',staff:false,render});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"রিসাইকেল বিন":"Recycle Bin"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
