/* ══ স্টাফ ব্যবস্থাপনা প্লাস (v278): তালিকা সারাংশ/ফিল্টার/সর্ট/আজকের অবস্থা, ফর্মে পাসওয়ার্ড জেনারেটর+শক্তি, রোল-নোট, প্রোফাইলে ১৪ দিনের হাজিরা স্ট্রিপ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const num=v=>(+v||0);
  const S={st:'',role:'',sort:'name'};
  const month=()=>today().slice(0,7);
  const sid=tr=>{const b=tr.querySelector('button[onclick*="showStaffProfile"]');const m=b&&b.getAttribute('onclick').match(/showStaffProfile\('([^']*)'/);return m?m[1]:null;};
  const mSales=id=>(DB.sales||[]).filter(x=>(x.staffId||'owner')===id&&localMonth(x.time)===month()).reduce((t,x)=>t+num(x.total),0);
  const todayRec=id=>(DB.attendance||[]).find(a=>a.staffId===id&&a.date===today());
  const isLate=r=>{try{return !!(r&&r.checkIn&&_attIsLate(r.checkIn,r.staffId));}catch(e){return false;}};

  /* ── তালিকা ── */
  function bar(){
    let b=document.getElementById('stzBar');const tb=document.getElementById('staffTableBody');if(!tb)return null;
    const wrap=tb.closest('.table-wrap');if(!wrap)return null;
    if(!b){b=document.createElement('div');b.id='stzBar';b.className='stz-bar';wrap.parentNode.insertBefore(b,wrap);}
    return b;
  }
  function drawBar(){
    const b=bar();if(!b)return;const all=DB.staff||[];
    const act=all.filter(s=>s.active!==false).length,roles=[...new Set(all.map(s=>s.role).filter(Boolean))];
    const inN=all.filter(s=>s.active!==false&&todayRec(s.id)).length;
    const top=all.map(s=>({s,v:mSales(s.id)})).sort((a,c)=>c.v-a.v)[0];
    b.innerHTML=all.length?`<div class="stz-st"><div><small>${L('মোট স্টাফ','Total')}</small><b>${N(all.length)}</b></div><div><small>${L('সক্রিয়','Active')}</small><b class="ok">${N(act)}</b></div><div><small>${L('আজ উপস্থিত','In today')}</small><b>${N(inN)}<i>/${N(act)}</i></b></div>${top&&top.v>0?`<div><small>${L('এই মাসের সেরা','Top this month')}</small><b data-no-i18n>${E(top.s.name)}</b><em data-no-i18n>${fmt(top.v)}</em></div>`:''}</div>
      <div class="stz-fl"><button type="button" class="${S.st===''?'on':''}" onclick="stzF('st','')">${L('সবাই','All')}</button><button type="button" class="${S.st==='a'?'on':''}" onclick="stzF('st','a')">✓ ${L('সক্রিয়','Active')}</button><button type="button" class="${S.st==='i'?'on':''}" onclick="stzF('st','i')">✕ ${L('নিষ্ক্রিয়','Inactive')}</button>
      ${roles.length>1?`<select aria-label="${L('রোল','Role')}" onchange="stzF('role',this.value)"><option value="">${L('সব রোল','All roles')}</option>${roles.map(r=>`<option value="${E(r)}" ${S.role===r?'selected':''} data-no-i18n>${E(staffRoleLabel(r))}</option>`).join('')}</select>`:''}
      <select aria-label="${L('সাজান','Sort')}" onchange="stzF('sort',this.value)"><option value="name" ${S.sort==='name'?'selected':''}>${L('নাম (ক-হ)','Name A–Z')}</option><option value="sales" ${S.sort==='sales'?'selected':''}>${L('বিক্রয় বেশি','Top sales')}</option><option value="new" ${S.sort==='new'?'selected':''}>${L('নতুন যোগদান','Newest')}</option></select></div>`:'';
  }
  window.stzF=function(k,v){S[k]=v;if(typeof renderStaffTable==='function')renderStaffTable();};
  function decorate(){
    drawBar();
    const tb=document.getElementById('staffTableBody');if(!tb)return;
    const map={};(DB.staff||[]).forEach(s=>{map[s.id]=s;});
    const rows=[...tb.querySelectorAll('tr')].filter(tr=>sid(tr));
    rows.forEach(tr=>{
      const s=map[sid(tr)];if(!s)return;
      /* আজকের অবস্থা + মাসের বিক্রয় */
      const nm=tr.querySelector('td:first-child>span:last-child');
      if(nm&&!nm.querySelector('.stz-tg')){
        const r=todayRec(s.id),v=mSales(s.id);
        const st=s.active===false?'':r?(r.checkOut?`<span class="stz-tg gray">${L('আজ শেষ','Done today')}</span>`:isLate(r)?`<span class="stz-tg warn">${L('উপস্থিত · দেরি','In · late')}</span>`:`<span class="stz-tg ok">${L('উপস্থিত','In')}</span>`):`<span class="stz-tg gray">${L('আজ আসেনি','Not in')}</span>`;
        nm.insertAdjacentHTML('beforeend',`<span class="stz-tgs"><span class="stz-tg stz-role" data-no-i18n>${E(staffRoleLabel(s.role))}</span>${st}${v>0?`<span class="stz-tg" data-no-i18n>🛒 ${fmt(v)}</span>`:''}</span>`);
      }
      if(s.active===false)tr.classList.add('stz-off');else tr.classList.remove('stz-off');
    });
    /* ফিল্টার + সর্ট */
    const keep=r=>{const s=map[sid(r)];if(!s)return true;if(S.st==='a'&&s.active===false)return false;if(S.st==='i'&&s.active!==false)return false;if(S.role&&s.role!==S.role)return false;return true;};
    rows.forEach(r=>{r.style.display=keep(r)?'':'none';});
    const key=r=>{const s=map[sid(r)]||{};return S.sort==='sales'?-mSales(s.id):S.sort==='new'?-(new Date(s.created||0).getTime()):0;};
    if(S.sort!=='name'){rows.slice().sort((a,c)=>key(a)-key(c)).forEach(r=>tb.appendChild(r));}
    else rows.slice().sort((a,c)=>String((map[sid(a)]||{}).name||'').localeCompare(String((map[sid(c)]||{}).name||''),en()?'en':'bn')).forEach(r=>tb.appendChild(r));
    tb.querySelectorAll('.stz-none').forEach(x=>x.remove());
    if(rows.length&&!rows.some(r=>r.style.display!=='none'))tb.insertAdjacentHTML('beforeend',`<tr class="stz-none"><td colspan="6">🔍 ${L('এই ফিল্টারে কোনো স্টাফ নেই','No staff match this filter')} <button type="button" class="btn btn-ghost btn-sm" onclick="S_reset()">${L('ফিল্টার মুছুন','Clear')}</button></td></tr>`);
  }
  window.S_reset=function(){S.st='';S.role='';S.sort='name';window.stzF('st','');};
  const oR=window.renderStaffTable;
  if(typeof oR==='function')window.renderStaffTable=function(){const r=oR.apply(this,arguments);try{decorate();}catch(e){console.error(e);}return r;};

  /* ── ফর্ম ── */
  const HINT={manager:['ম্যানেজার: সেটিংস ছাড়া প্রায় সবকিছু দেখতে ও করতে পারবে।','Manager: can view and do almost everything except Settings.'],cashier:['ক্যাশিয়ার: POS, অর্ডার ও বিক্রয় দেখতে পারবে।','Cashier: POS, orders and sales.'],pos:['POS অপারেটর: শুধু POS বিলিং করতে পারবে।','POS operator: billing at POS only.']};
  function strength(p){let n=0;if(p.length>=6)n++;if(p.length>=10)n++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))n++;if(/\d/.test(p))n++;if(/[^A-Za-z0-9]/.test(p))n++;return Math.min(4,Math.max(p?1:0,n-(p.length<6?1:0)));}
  window.stzPw=function(){
    const a='abcdefghjkmnpqrstuvwxyz',A='ABCDEFGHJKLMNPQRSTUVWXYZ',d='23456789',all=a+A+d;let p=a[Math.floor(Math.random()*a.length)]+A[Math.floor(Math.random()*A.length)]+d[Math.floor(Math.random()*d.length)];
    const buf=new Uint32Array(7);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*4e9)}).getRandomValues(buf);buf.forEach(n=>{p+=all[n%all.length];});
    const i=document.getElementById('sf_pass');if(!i)return;i.value=p;i.type='text';stzMeter();
    try{navigator.clipboard&&navigator.clipboard.writeText(p).catch(()=>{});}catch(e){}
    toast(L('🔑 পাসওয়ার্ড তৈরি হয়েছে — স্টাফকে জানিয়ে দিন','🔑 Password generated — share it with the staff member'),'success');
  };
  window.stzMeter=function(){
    const i=document.getElementById('sf_pass'),m=document.getElementById('stzMeter');if(!i||!m)return;const v=strength(i.value);
    m.className='stz-meter l'+v;m.querySelector('span').textContent=i.value?[L('খুব দুর্বল','Very weak'),L('দুর্বল','Weak'),L('মোটামুটি','Fair'),L('ভালো','Good'),L('শক্তিশালী','Strong')][v]:'';
  };
  window.stzRole=function(){const s=document.getElementById('sf_role'),h=document.getElementById('stzRole');if(!s||!h)return;const t=HINT[s.value];h.textContent=t?L(t[0],t[1]):'';};
  window.stzPhone=function(){const i=document.getElementById('sf_phone'),h=document.getElementById('stzPh');if(!i||!h)return;const d=i.value.replace(/\D/g,'');h.textContent=!d?'':/^(\+?88)?01[3-9]\d{8}$/.test(i.value.replace(/[\s-]/g,''))?'':L('⚠️ নম্বরটি ১১ অঙ্কের মোবাইল নম্বর মনে হচ্ছে না','⚠️ Doesn’t look like a valid mobile number');};
  const oM=window.openStaffModal;
  if(typeof oM==='function')window.openStaffModal=function(id){
    const r=oM.apply(this,arguments);
    try{
      const pass=document.getElementById('sf_pass'),role=document.getElementById('sf_role'),ph=document.getElementById('sf_phone'),nm=document.getElementById('sf_name'),un=document.getElementById('sf_username');
      if(pass){const w=pass.closest('.pass-wrap');if(w&&!document.getElementById('stzMeter')){w.insertAdjacentHTML('afterend',`<div class="stz-pw"><div id="stzMeter" class="stz-meter l0" aria-live="polite"><i></i><i></i><i></i><i></i><span></span></div><button type="button" class="btn btn-ghost btn-sm" onclick="stzPw()">🔑 ${L('পাসওয়ার্ড তৈরি','Generate')}</button></div>`);}pass.addEventListener('input',stzMeter);}
      if(role){role.insertAdjacentHTML('afterend','<small id="stzRole" class="stz-hint"></small>');role.addEventListener('change',stzRole);stzRole();}
      if(ph){ph.insertAdjacentHTML('afterend','<small id="stzPh" class="stz-hint warn"></small>');ph.addEventListener('input',stzPhone);}
      if(!id&&nm&&un){let touched=false;un.addEventListener('input',()=>{touched=true;});nm.addEventListener('input',()=>{if(touched)return;const lat=/^[\x00-\x7F]+$/.test(nm.value)?nm.value.trim().toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g,''):'';un.value=lat;});}
    }catch(e){console.error(e);}
    return r;
  };

  /* ── প্রোফাইল: ১৪ দিনের হাজিরা স্ট্রিপ ── */
  const oP=window.showStaffProfile;
  if(typeof oP==='function')window.showStaffProfile=function(id){
    const r=oP.apply(this,arguments);
    try{
      const root=document.querySelector('.sty');const s=(DB.staff||[]).find(x=>x.id===id);if(!root||!s||root.querySelector('.stz-sec'))return r;
      const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toLocaleDateString('en-CA'));}
      const cells=days.map(k=>{const rec=(DB.attendance||[]).find(a=>a.staffId===id&&a.date===k);const off=typeof _axIsOff==='function'&&_axIsOff(k);const before=s.created&&k<String(s.created).slice(0,10);
        const c=before?'na':rec?(isLate(rec)?'late':'p'):off?'off':k===today()?'wait':'ab';
        const t={p:L('উপস্থিত','Present'),late:L('দেরি','Late'),ab:L('অনুপস্থিত','Absent'),off:L('ছুটির দিন','Day off'),wait:L('আজ — এখনো আসেনি','Today — not in yet'),na:L('যোগদানের আগে','Before joining')}[c];
        return `<span class="stz-d ${c}" title="${k} · ${t}" aria-label="${k} ${t}">${N(+k.slice(8))}</span>`;}).join('');
      const cnt=c=>days.filter((k,i)=>cells.split('</span>')[i].includes('stz-d '+c+'"')).length;
      const bills=(DB.sales||[]).filter(x=>(x.staffId||'owner')===id&&localMonth(x.time)===month());const avg=bills.length?bills.reduce((t,x)=>t+num(x.total),0)/bills.length:0;
      const sec=`<div class="sty-sec stz-sec"><h4>${L('শেষ ১৪ দিনের হাজিরা','Last 14 days')}</h4><div class="stz-strip" role="img" aria-label="${L('১৪ দিনের হাজিরা','14-day attendance')}">${cells}</div>
        <div class="stz-lg"><span><i class="p"></i>${L('উপস্থিত','Present')} ${N(cnt('p'))}</span><span><i class="late"></i>${L('দেরি','Late')} ${N(cnt('late'))}</span><span><i class="ab"></i>${L('অনুপস্থিত','Absent')} ${N(cnt('ab'))}</span><span><i class="off"></i>${L('ছুটি','Off')} ${N(cnt('off'))}</span></div>
        ${avg>0?`<p class="stz-avg" data-no-i18n>🧾 ${L('গড় বিল (এই মাস)','Avg bill (this month)')}: <b>${fmt(Math.round(avg))}</b></p>`:''}</div>`;
      const anchor=root.querySelectorAll('.sty-sec')[1]||root.querySelector('.sty-sec');
      if(anchor)anchor.insertAdjacentHTML('afterend',sec);else root.insertAdjacentHTML('beforeend',sec);
    }catch(e){console.error(e);}
    return r;
  };
  setTimeout(()=>{try{if(document.getElementById('staffTableBody'))renderStaffTable();}catch(e){}},600);
})();
