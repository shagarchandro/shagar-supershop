/* ══ ডেলিভারি বয় প্লাস (v100): এডিট/সক্রিয়, অটো ভাগ, রান শিট, ক্যাশ জমা ও ফি পরিশোধ, গড় সময় ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const RD=()=>_asLS('ss_riders',[]),PAY=()=>_asLS('ss_rdr_pay',[]);
  const act=r=>r.active!==false;
  const isCod=o=>!o.payMethod||o.payMethod==='COD';
  const who=()=>(typeof _opWho==='function'?_opWho():'admin');
  let st={tab:'assign',m:asMonths(1)[0][0],q:''};
  window.rp3Tab=k=>{st.tab=k;asRender('riders');};
  window.rp3M=v=>{st.m=v;asRender('riders');};
  window.rp3Q=v=>{st.q=v.toLowerCase();asRender('riders');setTimeout(()=>{const i=$('rp3q');if(i){i.focus();i.setSelectionRange(v.length,v.length);}},0);};
  const open_=o=>!['Delivered','Cancelled'].includes(o.status);
  const load=id=>DB.orders.filter(o=>o.riderId===id&&open_(o)).length;
  function mins(o){
    const h=o.courierHistory||[];const a=h.find(x=>/ডেলিভারি বয়/.test(x.note||'')),d=[...h].reverse().find(x=>x.status==='Delivered');
    if(!a||!d)return null;const m=(new Date(d.time)-new Date(a.time))/60000;return m>=0&&m<2880?m:null;
  }
  const dur=m=>m==null?'—':m<60?Math.round(m)+L(' মিনিট',' min'):(m/60).toFixed(1)+L(' ঘণ্টা',' h');

  // ── অ্যাসাইন (কুরিয়ার নামও সিঙ্ক করে, যাতে ক্রেতার ট্র্যাকিংয়ে দেখায়) ──
  const oa=window.rdrAssign;
  window.rdrAssign=function(oid,rid){
    oa.apply(this,arguments);
    try{const o=DB.orders.find(x=>x.id===oid),r=RD().find(x=>x.id===rid);if(o){o.courierRider=r?(r.name+(r.phone?' — '+r.phone:'')):'';save(KEYS.orders,DB.orders);}}catch(e){console.error(e);}
  };
  window.rp3Auto=function(){
    const R=RD().filter(act),O=DB.orders.filter(o=>open_(o)&&!o.riderId);
    if(!R.length){toast(L('সক্রিয় ডেলিভারি বয় নেই','No active riders'),'warn');return;}
    if(!O.length){toast(L('অ্যাসাইনহীন অর্ডার নেই','No unassigned orders'),'info');return;}
    confirm2(L(`${O.length}টি অ্যাসাইনহীন অর্ডার ${R.length} জন বয়ের মধ্যে সমানভাবে ভাগ করবেন?`,`Split ${O.length} unassigned orders evenly among ${R.length} riders?`),()=>{
      const cnt={};R.forEach(r=>cnt[r.id]=load(r.id));
      O.slice().sort((a,b)=>new Date(a.time)-new Date(b.time)).forEach(o=>{const r=R.reduce((m,x)=>cnt[x.id]<cnt[m.id]?x:m,R[0]);cnt[r.id]++;rdrAssign(o.id,r.id);});
      toast(L('ভাগ হয়েছে ✅','Assigned ✅'),'success');asRender('riders');
    },L('হ্যাঁ, ভাগ করুন','Yes, assign'),'btn-primary');
  };

  // ── রান শিট (প্রিন্ট) ──
  window.rp3Sheet=function(rid){
    const r=RD().find(x=>x.id===rid);if(!r)return;const O=DB.orders.filter(o=>o.riderId===rid&&open_(o));
    if(!O.length){toast(L('এই বয়ের চলমান অর্ডার নেই','No open orders for this rider'),'info');return;}
    const w=window.open('','_blank');if(!w){toast(L('পপআপ অনুমতি দিন','Allow popups'),'warn');return;}
    const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const cod=O.filter(isCod).reduce((s,o)=>s+(+o.total||0),0);
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Run sheet</title><style>body{font-family:"Nirmala UI","Noto Sans Bengali",sans-serif;margin:18px;color:#111}h2{margin:0}table{border-collapse:collapse;width:100%;margin-top:12px}th,td{border:1px solid #999;padding:6px 8px;text-align:left;font-size:13px;vertical-align:top}th{background:#eee}.r{text-align:right}@media print{button{display:none}}</style>
    <h2>${E((DB.settings&&DB.settings.name)||'SuperShop')} — ${L('ডেলিভারি রান শিট','Delivery run sheet')}</h2><p>${L('বয়','Rider')}: <b>${E(r.name)}</b> ${E(r.phone||'')} &nbsp;|&nbsp; ${L('তারিখ','Date')}: ${today()} &nbsp;|&nbsp; ${L('অর্ডার','Orders')}: ${O.length} &nbsp;|&nbsp; ${L('আদায় করতে হবে','To collect')}: <b>${E(fmt(cod))}</b></p>
    <table><thead><tr><th>#</th><th>${L('অর্ডার','Order')}</th><th>${L('ক্রেতা','Customer')}</th><th>${L('ঠিকানা','Address')}</th><th class="r">${L('টাকা নিন','Collect')}</th><th>${L('সই','Sign')}</th></tr></thead><tbody>${O.map((o,i)=>`<tr><td>${i+1}</td><td>${E(o.id)}</td><td>${E(o.custName)}<br>${E(o.custPhone)}</td><td>${E(o.address||o.custAddr||'')}</td><td class="r">${isCod(o)?E(fmt(o.total)):L('নেওয়া লাগবে না','Prepaid')}</td><td></td></tr>`).join('')}</tbody></table><p><button onclick="print()">🖨️ Print</button></p>`);
    w.document.close();
  };

  // ── বয় যোগ/এডিট ──
  window.rp3Edit=function(id){
    const r=id?RD().find(x=>x.id===id):null;
    openModal(r?L('✏️ ডেলিভারি বয় সম্পাদনা','✏️ Edit rider'):L('➕ নতুন ডেলিভারি বয়','➕ New rider'),`
      <div class="form-group"><label for="rp3n">${L('নাম *','Name *')}</label><input id="rp3n" value="${r?_asE(r.name):''}"></div>
      <div class="form-group"><label for="rp3p">${L('মোবাইল','Mobile')}</label><input id="rp3p" type="tel" inputmode="tel" value="${r?_asE(r.phone||''):''}"></div>
      <div class="form-group"><label for="rp3f">${L('প্রতি ডেলিভারি ফি ৳','Fee per delivery ৳')}</label><input id="rp3f" type="number" min="0" value="${r?(+r.fee||0):''}"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="rp3Save('${id||''}')">${L('💾 সেভ','💾 Save')}</button>`);
    setTimeout(()=>{const n=$('rp3n');if(n)n.focus();},80);
  };
  window.rp3Save=function(id){
    const n=$('rp3n').value.trim(),p=$('rp3p').value.trim(),f=Math.max(0,+$('rp3f').value||0);
    if(!n){toast(L('নাম দিন','Enter a name'),'warn');return;}
    if(p&&!/^[0-9+\-\s]{6,16}$/.test(p)){toast(L('মোবাইল নম্বর সঠিক নয়','Invalid mobile number'),'warn');return;}
    const A=RD();
    if(id){const r=A.find(x=>x.id===id);if(r){r.name=n;r.phone=p;r.fee=f;
      DB.orders.forEach(o=>{if(o.riderId===id&&open_(o)){o.riderName=n;o.courierRider=n+(p?' — '+p:'');}});try{save(KEYS.orders,DB.orders);}catch(e){}}}
    else A.push({id:'rd'+Date.now().toString(36),name:n,phone:p,fee:f});
    _asSv('ss_riders',A);closeModal();toast(L('সেভ হয়েছে ✅','Saved ✅'),'success');asRender('riders');
  };
  window.rp3Active=function(id){const A=RD(),r=A.find(x=>x.id===id);if(!r)return;r.active=!act(r);_asSv('ss_riders',A);asRender('riders');};

  // ── জমা ও পাওনা ──
  function settle(){
    const D=DB.orders.filter(o=>o.riderId&&o.status==='Delivered'),P=PAY();
    return RD().map(r=>{
      const d=D.filter(o=>o.riderId===r.id),col=d.filter(isCod).reduce((s,o)=>s+(+o.total||0),0),dep=P.filter(p=>p.rid===r.id&&p.type==='cod').reduce((s,p)=>s+p.amt,0);
      const earn=d.length*(+r.fee||0),paid=P.filter(p=>p.rid===r.id&&p.type==='fee').reduce((s,p)=>s+p.amt,0);
      return {r,col,dep,hold:col-dep,earn,paid,due:earn-paid,n:d.length};
    });
  }
  window.rp3Pay=function(rid,type){
    const S=settle().find(x=>x.r.id===rid);if(!S)return;const def=Math.max(0,type==='cod'?S.hold:S.due);
    openModal(type==='cod'?L('💵 ক্যাশ জমা নিন','💵 Receive cash'):L('💸 ফি পরিশোধ','💸 Pay fee'),`<p class="pf-n"><b>${_asE(S.r.name)}</b> — ${type==='cod'?L('বয়ের কাছে আছে','Rider holds'):L('পাওনা','Due')}: <b>${fmt(def)}</b></p>
      <div class="form-group"><label for="rp3a">${L('টাকার পরিমাণ ৳','Amount ৳')}</label><input id="rp3a" type="number" min="1" step="1" value="${def||''}"></div>
      <div class="form-group"><label for="rp3t">${L('নোট (ঐচ্ছিক)','Note (optional)')}</label><input id="rp3t"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="rp3PayDo('${rid}','${type}')">${L('✅ নিশ্চিত','✅ Confirm')}</button>`);
    setTimeout(()=>{const a=$('rp3a');if(a)a.select();},80);
  };
  window.rp3PayDo=function(rid,type){
    const amt=Math.round(+$('rp3a').value||0);if(amt<=0){toast(L('সঠিক পরিমাণ দিন','Enter a valid amount'),'warn');return;}
    const P=PAY();P.unshift({id:'rp'+Date.now().toString(36),rid,type,amt,date:today(),time:new Date().toISOString(),note:$('rp3t').value.trim(),by:who()});_asSv('ss_rdr_pay',P);
    try{const r=RD().find(x=>x.id===rid);logActivity(type==='cod'?'💵':'💸',type==='cod'?'বয়ের ক্যাশ জমা':'বয়ের ফি পরিশোধ',(r?r.name:'')+' — '+fmt(amt));}catch(e){}
    closeModal();toast(L('রেকর্ড হয়েছে ✅','Recorded ✅'),'success');asRender('riders');
  };
  window.rp3PayDel=function(id){confirm2(L('এই রেকর্ডটি মুছবেন?','Delete this record?'),()=>{_asSv('ss_rdr_pay',PAY().filter(p=>p.id!==id));asRender('riders');});};

  function render(box){
    const R=RD(),A=R.filter(act);
    let h=`<div class="toolbar">${asTabs([['assign',L('অ্যাসাইন','Assign')],['riders',L('ডেলিভারি বয় ও হিসাব','Riders & stats')],['settle',L('জমা ও পাওনা','Cash & dues')]],st.tab,'rp3Tab')}<div class="spacer"></div>${st.tab==='assign'?`<button class="btn btn-primary btn-sm" onclick="rp3Auto()">⚡ ${L('অটো ভাগ','Auto-assign')}</button>`:''}<button class="btn btn-ghost btn-sm" onclick="rp3Edit()">➕ ${L('নতুন বয়','New rider')}</button></div>`;
    if(st.tab==='assign'){
      const O=DB.orders.filter(o=>open_(o)&&(!st.q||String(o.id).toLowerCase().includes(st.q)||String(o.custName||'').toLowerCase().includes(st.q)||String(o.custPhone||'').includes(st.q)||String(o.address||'').toLowerCase().includes(st.q))).sort((a,b)=>new Date(b.time)-new Date(a.time));
      const un=DB.orders.filter(o=>open_(o)&&!o.riderId).length;
      h+=!R.length?`<div class="pf-warn">${L('আগে "নতুন বয়" বোতামে ডেলিভারি বয় যোগ করুন।','Add a rider first with the "New rider" button.')}</div>`:'';
      h+=`<div class="rp3-load">${A.map(r=>`<span class="rp3-chip"><b>${_asE(r.name)}</b> ${_asBn(load(r.id))}${L('টি','')}<button type="button" class="btn btn-ghost btn-sm" onclick="rp3Sheet('${r.id}')" title="${L('রান শিট প্রিন্ট','Print run sheet')}" aria-label="${L('রান শিট','Run sheet')} ${_asE(r.name)}">🖨️</button></span>`).join('')}${un?`<span class="rp3-chip warn">${L('অ্যাসাইনহীন','Unassigned')} ${_asBn(un)}</span>`:''}</div>
      <input id="rp3q" type="search" class="rp3-q" placeholder="${L('🔍 অর্ডার, নাম, ফোন বা ঠিকানা','🔍 Order, name, phone or address')}" aria-label="${L('অর্ডার খুঁজুন','Search orders')}" value="${_asE(st.q)}" oninput="rp3Q(this.value)">`;
      h+=O.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('অর্ডার','Order')}</th><th>${L('ক্রেতা ও ঠিকানা','Customer & address')}</th><th>${L('টাকা','Amount')}</th><th>${L('ডেলিভারি বয়','Rider')}</th></tr></thead><tbody>${O.slice(0,200).map(o=>`<tr><td data-l="${L('অর্ডার','Order')}"><b>${_asE(o.id)}</b><br><small>${_opDT(o.time)}</small></td><td data-l="${L('ক্রেতা','Customer')}">${_asE(o.custName)}<br><small>${_asE(o.address||o.custAddr||'—')}</small></td><td data-l="${L('টাকা','Amount')}">${fmt(o.total)}<br><small>${_asE(o.payMethod||'COD')}</small></td><td data-l="${L('বয়','Rider')}"><div class="as-act"><select onchange="rdrAssign('${_asE(o.id)}',this.value);asRender('riders')" aria-label="${L('ডেলিভারি বয়','Rider')}"><option value="">${L('— বাছুন —','— pick —')}</option>${R.filter(r=>act(r)||o.riderId===r.id).map(r=>`<option value="${r.id}" ${o.riderId===r.id?'selected':''}>${_asE(r.name)} (${_asBn(load(r.id))})</option>`).join('')}</select>${o.riderId?`<button class="btn btn-ghost btn-sm" onclick="rdrWa('${_asE(o.id)}')" title="WhatsApp">💬</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('অ্যাসাইন করার মতো চলমান অর্ডার নেই','No open orders to assign')}</div>`;
    }else if(st.tab==='riders'){
      const mo=asMonths(6),Aord=DB.orders.filter(o=>o.riderId&&String(o.time).slice(0,7)===st.m);
      const S=R.map(r=>{const a=Aord.filter(o=>o.riderId===r.id),d=a.filter(o=>o.status==='Delivered'),ms=d.map(mins).filter(x=>x!=null);return {r,n:a.length,d:d.length,fail:a.filter(o=>o.status==='Cancelled').length,avg:ms.length?ms.reduce((s,x)=>s+x,0)/ms.length:null,cod:d.filter(isCod).reduce((s,o)=>s+(+o.total||0),0),fee:d.length*(+r.fee||0)};});
      h+=`<div class="toolbar"><select onchange="rp3M(this.value)" aria-label="${L('মাস','Month')}">${mo.map(([k,l])=>`<option value="${k}" ${k===st.m?'selected':''}>${l}</option>`).join('')}</select></div>
      ${asCards([[L('অ্যাসাইন','Assigned'),_asBn(S.reduce((s,x)=>s+x.n,0))],[L('ডেলিভারি হয়েছে','Delivered'),_asBn(S.reduce((s,x)=>s+x.d,0))],[L('বাতিল','Cancelled'),_asBn(S.reduce((s,x)=>s+x.fail,0))],[L('ফি বাবদ','Fees'),fmt(S.reduce((s,x)=>s+x.fee,0))]])}
      ${S.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('নাম','Name')}</th><th>${L('অ্যাসাইন','Assigned')}</th><th>${L('ডেলিভারি','Delivered')}</th><th>${L('গড় সময়','Avg time')}</th><th>COD</th><th>${L('ফি','Fee')}</th><th></th></tr></thead><tbody>${S.map(x=>`<tr class="${act(x.r)?'':'rp3-off'}"><td data-l="${L('নাম','Name')}"><b>${_asE(x.r.name)}</b> ${act(x.r)?'':`<small>(${L('ছুটিতে','off')})</small>`}<br><small>${_asE(x.r.phone||'')} · ৳${_asBn(+x.r.fee||0)}</small></td><td data-l="${L('অ্যাসাইন','Assigned')}">${_asBn(x.n)}</td><td data-l="${L('ডেলিভারি','Delivered')}">${_asBn(x.d)}</td><td data-l="${L('গড় সময়','Avg time')}">${dur(x.avg)}</td><td data-l="COD">${fmt(x.cod)}</td><td data-l="${L('ফি','Fee')}">${fmt(x.fee)}</td><td data-l=""><div class="as-act"><button class="btn btn-ghost btn-sm" onclick="rp3Edit('${x.r.id}')" aria-label="${L('এডিট','Edit')}">✏️</button><button class="btn btn-ghost btn-sm" onclick="rp3Active('${x.r.id}')" title="${act(x.r)?L('ছুটিতে দিন','Mark off'):L('সক্রিয় করুন','Activate')}">${act(x.r)?'⏸️':'▶️'}</button><button class="btn btn-danger btn-sm" onclick="rdrDel('${x.r.id}')" aria-label="${L('মুছুন','Delete')}">🗑️</button></div></td></tr>`).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('এখনো কোনো ডেলিভারি বয় নেই','No riders yet')}</div>`}`;
    }else{
      const S=settle(),P=PAY().slice(0,30);
      h+=`${asCards([[L('বয়দের কাছে ক্যাশ','Cash with riders'),fmt(S.reduce((s,x)=>s+x.hold,0)),S.some(x=>x.hold>0)?'warn':''],[L('বয়দের ফি পাওনা','Fees owed'),fmt(S.reduce((s,x)=>s+x.due,0))],[L('মোট জমা পেয়েছি','Total received'),fmt(S.reduce((s,x)=>s+x.dep,0))]])}
      ${S.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('বয়','Rider')}</th><th>${L('COD আদায়','COD collected')}</th><th>${L('জমা দিয়েছে','Deposited')}</th><th>${L('হাতে আছে','Holding')}</th><th>${L('ফি পাওনা','Fee due')}</th><th></th></tr></thead><tbody>${S.map(x=>`<tr><td data-l="${L('বয়','Rider')}"><b>${_asE(x.r.name)}</b><br><small>${_asBn(x.n)} ${L('ডেলিভারি','deliveries')}</small></td><td data-l="${L('COD আদায়','COD collected')}">${fmt(x.col)}</td><td data-l="${L('জমা','Deposited')}">${fmt(x.dep)}</td><td data-l="${L('হাতে','Holding')}" class="${x.hold>0?'rp3-bad':''}"><b>${fmt(x.hold)}</b></td><td data-l="${L('ফি','Fee')}">${fmt(x.due)}</td><td data-l=""><div class="as-act"><button class="btn btn-primary btn-sm" onclick="rp3Pay('${x.r.id}','cod')" ${x.hold>0?'':'disabled'}>💵 ${L('জমা নিন','Receive')}</button><button class="btn btn-ghost btn-sm" onclick="rp3Pay('${x.r.id}','fee')" ${x.due>0?'':'disabled'}>💸 ${L('ফি দিন','Pay fee')}</button></div></td></tr>`).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('এখনো কোনো ডেলিভারি বয় নেই','No riders yet')}</div>`}
      <h4 class="st-h">${L('সাম্প্রতিক লেনদেন','Recent transactions')}</h4>${P.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('বয়','Rider')}</th><th>${L('ধরন','Type')}</th><th>${L('টাকা','Amount')}</th><th>${L('নোট','Note')}</th><th></th></tr></thead><tbody>${P.map(p=>{const r=R.find(x=>x.id===p.rid);return `<tr><td data-l="${L('তারিখ','Date')}">${p.date}</td><td data-l="${L('বয়','Rider')}">${_asE(r?r.name:'—')}</td><td data-l="${L('ধরন','Type')}">${p.type==='cod'?L('ক্যাশ জমা','Cash in'):L('ফি পরিশোধ','Fee paid')}</td><td data-l="${L('টাকা','Amount')}">${fmt(p.amt)}</td><td data-l="${L('নোট','Note')}">${_asE(p.note||'')}</td><td data-l=""><button class="btn btn-ghost btn-sm" onclick="rp3PayDel('${p.id}')" aria-label="${L('মুছুন','Delete')}">🗑️</button></td></tr>`;}).join('')}</tbody></table></div>`:`<div class="sr-empty">${L('এখনো কোনো লেনদেন নেই','No transactions yet')}</div>`}
      <p class="pf-n">${L('হিসাব ডেলিভারি হওয়া সব অর্ডারের ভিত্তিতে (সব সময়)। ফি বর্তমান রেট অনুযায়ী ধরা হয়।','Based on all delivered orders (all time). Fees use each rider\'s current rate.')}</p>`;
    }
    box.innerHTML=h;
  }
  const reg=(typeof _asPages!=='undefined'&&_asPages.find(x=>x.id==='riders'));if(reg)reg.render=render;
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"অটো ভাগ":"Auto-assign","নতুন বয়":"New rider","জমা ও পাওনা":"Cash & dues","বয়দের কাছে ক্যাশ":"Cash with riders","বয়দের ফি পাওনা":"Fees owed"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
