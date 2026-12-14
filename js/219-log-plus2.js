/* ══ কার্যক্রম লগ প্লাস ২ (v193): কার্যক্রম ক্যালেন্ডার, অস্বাভাবিক কার্যক্রম শনাক্ত, স্টাফ-ভিত্তিক সারাংশ, বিস্তারিত দেখা, রঙিন টাইমলাইন ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_lgEsc(s);
  if(typeof _lgRender!=='function'||typeof _lgFiltered!=='function')return;
  const DK='ss_log_daily';
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const COL={sale:'#3b82f6',stock:'#f59e0b',money:'#10b981',staff:'#8b5cf6',sys:'#64748b',other:'#94a3b8'};
  const X={night:false,open:null};
  const catName=k=>{const c=_LG_CATS.find(x=>x[0]===k);return c?c[1]:L('📝 অন্যান্য','📝 Other');};
  const N=x=>en()?String(x):_asBn(x);

  // ── দৈনিক গণনা (লগ ১৫০০-এর বেশি হলেও ক্যালেন্ডার ১২০ দিন মনে রাখে) ──
  function daily(){return lsj(DK,{});}
  function saveDaily(o){
    const keys=Object.keys(o).sort();
    if(keys.length>130)keys.slice(0,keys.length-130).forEach(k=>delete o[k]);
    try{localStorage.setItem(DK,JSON.stringify(o));}catch(e){}
  }
  function backfill(){
    const o=daily(),calc={};
    (DB.actLog||[]).forEach(l=>{const d=localDate(l.time),c=calc[d]||(calc[d]=[0,0]);c[0]++;if(_lgImp(l))c[1]++;});
    let ch=false;
    Object.keys(calc).forEach(d=>{const cur=o[d]||[0,0];if(calc[d][0]>cur[0]||calc[d][1]>cur[1]){o[d]=[Math.max(cur[0],calc[d][0]),Math.max(cur[1],calc[d][1])];ch=true;}});
    if(ch)saveDaily(o);
    return o;
  }
  const oLog=window.logActivity;
  if(typeof oLog==='function')window.logActivity=function(icon,title){
    const r=oLog.apply(this,arguments);
    try{const o=daily(),d=localDate(),c=o[d]||(o[d]=[0,0]);c[0]++;if(_lgImp({title,icon}))c[1]++;saveDaily(o);}catch(e){}
    return r;
  };

  // ── অতিরিক্ত ফিল্টার (রাত ১২–৫টা) ──
  const oF=window._lgFiltered;
  window._lgFiltered=function(){
    let r=oF.apply(this,arguments);
    if(X.night)r=r.filter(l=>new Date(l.time).getHours()<5);
    return r;
  };
  const oReset=window.lgReset;
  if(typeof oReset==='function')window.lgReset=function(){X.night=false;return oReset.apply(this,arguments);};
  window.lg2Night=function(){X.night=!X.night;_lg.limit=60;_lgRender();};

  // ── অস্বাভাবিক কার্যক্রম ──
  function anomalies(){
    const cut=Date.now()-7*864e5,A=[],all=(DB.actLog||[]).filter(l=>new Date(l.time).getTime()>=cut&&!_lgIsView(l));
    const byU={};all.forEach(l=>{(byU[l.by||'?']=byU[l.by||'?']||[]).push(l);});
    Object.entries(byU).forEach(([u,ls])=>{
      // ১৫ মিনিটে ৩+ মুছে ফেলা
      const del=ls.filter(l=>/মুছ|ডিলিট|delete/i.test(l.title||'')).map(l=>new Date(l.time).getTime()).sort((a,b)=>a-b);
      let best=0;for(let i=0,j=0;i<del.length;i++){while(del[i]-del[j]>15*60e3)j++;best=Math.max(best,i-j+1);}
      if(best>=3)A.push({sev:2,ic:'🗑️',t:L(`${u}: ১৫ মিনিটে ${N(best)}টি মুছে ফেলা`,`${u}: ${best} deletions within 15 min`),go:['del',u]});
      // রাতের কাজ
      const nt=ls.filter(l=>new Date(l.time).getHours()<5).length;
      if(nt>=3)A.push({sev:1,ic:'🌙',t:L(`${u}: রাত ১২–৫টায় ${N(nt)}টি কার্যক্রম (৭ দিনে)`,`${u}: ${nt} actions between 12–5 AM (7 days)`),go:['night',u]});
      // একদিনে ৩+ রিটার্ন/রিফান্ড
      const rd={};ls.filter(l=>/রিটার্ন|রিফান্ড|refund|return/i.test(l.title||'')).forEach(l=>{const d=localDate(l.time);rd[d]=(rd[d]||0)+1;});
      const mx=Math.max(0,...Object.values(rd));
      if(mx>=3)A.push({sev:1,ic:'↩️',t:L(`${u}: একদিনে ${N(mx)}টি রিটার্ন/রিফান্ড`,`${u}: ${mx} returns/refunds in one day`),go:['ref',u]});
    });
    const fails=all.filter(l=>/ব্যর্থ|failed/i.test(l.title||'')).length;
    if(fails>=3)A.push({sev:2,ic:'🔐',t:L(`${N(fails)}টি ব্যর্থ ঘটনা (লগইন/অন্যান্য) গত ৭ দিনে`,`${fails} failed events in the last 7 days`),go:['fail','']});
    return A.sort((a,b)=>b.sev-a.sev).slice(0,6);
  }
  window.lg2Go=function(type,u){
    lgReset();X.night=false;
    _lg.range='7';
    if(type==='del'){_lg.by=u;_lg.imp=true;}
    else if(type==='night'){_lg.by=u;X.night=true;}
    else if(type==='ref'){_lg.by=u;_lg.q='রিটার্ন';}
    else if(type==='fail'){_lg.q='ব্যর্থ';}
    _lgRender();
    const el=$('actLogBody');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
  };
  window.lg2User=function(u){lgReset();_lg.by=u;_lg.range='today';_lgRender();};
  window.lg2Day=function(d){lgReset();_lg.range='custom';_lg.from=_lg.to=d;_lgRender();const el=$('actLogBody');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};

  // ── ক্যালেন্ডার ──
  function heat(o){
    const W=12,t=new Date();t.setHours(12,0,0,0);
    const dow=(t.getDay()+1)%7; // শনিবার=0
    const start=new Date(t);start.setDate(t.getDate()-dow-(W-1)*7);
    let mx=1;for(let i=0;i<W*7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const v=(o[localDate(d)]||[0])[0];if(v>mx)mx=v;}
    const today=localDate(),fm=new Intl.DateTimeFormat(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
    let cols='';
    for(let w=0;w<W;w++){
      let c='';
      for(let r=0;r<7;r++){
        const d=new Date(start);d.setDate(start.getDate()+w*7+r);const k=localDate(d);
        if(d>t){c+='<i class="f"></i>';continue;}
        const v=(o[k]||[0,0]),n=v[0],lv=!n?0:n/mx<=.25?1:n/mx<=.5?2:n/mx<=.75?3:4;
        c+=`<button type="button" class="l${lv}${v[1]?' rk':''}${k===today?' td':''}" title="${E(fm.format(d))} — ${n}${v[1]?' · ⚠️'+v[1]:''}" aria-label="${E(fm.format(d))}: ${n}" onclick="lg2Day('${k}')"></button>`;
      }
      cols+=`<div>${c}</div>`;
    }
    return `<div class="lg2-cal" role="group" aria-label="${L('১২ সপ্তাহের কার্যক্রম','12-week activity')}">${cols}</div><div class="lg2-lg"><span>${L('কম','Less')}</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>${L('বেশি','More')}</span><span class="lg2-rkl">▪ ${L('লাল কোণা = ঝুঁকিপূর্ণ ঘটনা','red corner = risky events')}</span></div>`;
  }

  // ── প্যানেল ──
  function users(){
    const day=localDate(),m={};
    (DB.actLog||[]).filter(l=>localDate(l.time)===day&&!_lgIsView(l)).forEach(l=>{const u=l.by||'?',o=m[u]||(m[u]={n:0,r:0,t:l.time});o.n++;if(_lgImp(l))o.r++;});
    return Object.entries(m).sort((a,b)=>b[1].n-a[1].n).slice(0,6);
  }
  function panel(){
    const o=backfill(),A=anomalies(),U=users();
    const open=X.open===null?innerWidth>700:X.open;
    const tm=t=>new Date(t).toLocaleTimeString(en()?'en-US':'bn-BD',{hour:'numeric',minute:'2-digit'});
    return `<details class="lg2" ${open?'open':''} ontoggle="lg2Tg(this.open)"><summary>📊 ${L('কার্যক্রম বিশ্লেষণ','Activity insights')}${A.length?` <em class="lg2-badge">⚠️ ${A.length}</em>`:''}</summary>
      <div class="lg2-grid"><section><h5>${L('গত ১২ সপ্তাহ','Last 12 weeks')}</h5>${heat(o)}</section>
      <section><h5>${L('অস্বাভাবিক কার্যক্রম (৭ দিন)','Unusual activity (7 days)')}</h5>${A.length?`<ul class="lg2-an">${A.map(a=>`<li class="s${a.sev}"><span aria-hidden="true">${a.ic}</span><span class="t" data-no-i18n>${E(a.t)}</span><button type="button" class="btn btn-ghost btn-sm" onclick="lg2Go('${a.go[0]}',decodeURIComponent('${encodeURIComponent(a.go[1])}'))">${L('দেখুন','View')}</button></li>`).join('')}</ul>`:`<p class="lg2-ok">✅ ${L('অস্বাভাবিক কিছু পাওয়া যায়নি','Nothing unusual found')}</p>`}</section></div>
      ${U.length?`<div class="lg2-us"><span>${L('আজ কে কী করেছে','Today by person')}:</span>${U.map(([u,x])=>`<button type="button" onclick="lg2User(decodeURIComponent('${encodeURIComponent(u)}'))"><b data-no-i18n>${E(u)}</b> ${x.n}${x.r?` <i class="rk">⚠️${x.r}</i>`:''} <small>${tm(x.t)}</small></button>`).join('')}</div>`:''}</details>`;
  }
  window.lg2Tg=function(v){X.open=!!v;};

  // ── বিস্তারিত ──
  function entryAt(i){return _lgFiltered()[i];}
  function idxOf(item){const b=item.querySelector('.lg-act button[onclick^="lgPin"]'),m=b&&(b.getAttribute('onclick')||'').match(/lgPin\((\d+)\)/);return m?+m[1]:-1;}
  window.lg2Open=function(i){
    const l=entryAt(i);if(!l)return;
    const cat=_lgCat(l),imp=_lgImp(l),pinned=_lg.pins.includes(_lgKey(l)),tm=new Date(l.time);
    openModal(`${E(l.icon||'📝')} ${L('কার্যক্রমের বিস্তারিত','Activity details')}`,
      `<div class="lg2-d"><h4 data-no-i18n>${E(l.title||'')}</h4>${l.detail?`<p class="lg2-dd" data-no-i18n>${E(l.detail)}</p>`:`<p class="pf-n">${L('অতিরিক্ত বিবরণ নেই','No extra details')}</p>`}
      <dl><div><dt>${L('কে','By')}</dt><dd data-no-i18n>${E(l.by||'—')}</dd></div><div><dt>${L('সময়','When')}</dt><dd data-no-i18n>${E(tm.toLocaleString(en()?'en-GB':'bn-BD'))}<small> · ${E(_alAgo(l.time))}</small></dd></div>
      <div><dt>${L('ধরন','Type')}</dt><dd><span class="lg2-pill" style="--c:${COL[cat]||COL.other}">${E(catName(cat))}</span></dd></div>
      <div><dt>${L('ঝুঁকি','Risk')}</dt><dd>${imp?'⚠️ '+L('গুরুত্বপূর্ণ/ঝুঁকিপূর্ণ','Important / risky'):'—'}</dd></div></dl></div>`,
      `<button class="btn btn-ghost" onclick="lgCopy(${i});">📋 ${L('কপি','Copy')}</button>${l.by?`<button class="btn btn-ghost" onclick="closeModal();lg2UserAll(decodeURIComponent('${encodeURIComponent(l.by)}'))">👤 ${L('এই ব্যবহারকারীর সব','All by this user')}</button>`:''}<button class="btn btn-ghost" onclick="lgPin(${i});closeModal()">${pinned?'📌 '+L('আনপিন','Unpin'):'📍 '+L('পিন','Pin')}</button><button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.lg2UserAll=function(u){lgReset();_lg.by=u;_lgRender();};
  document.addEventListener('click',e=>{
    const it=e.target.closest&&e.target.closest('#actLogBody .al-item');
    if(!it||e.target.closest('.lg-act'))return;
    const i=idxOf(it);if(i>=0)lg2Open(i);
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;const it=e.target.classList&&e.target.classList.contains('al-item')?e.target:null;if(!it)return;
    e.preventDefault();const i=idxOf(it);if(i>=0)lg2Open(i);
  });

  // ── রেন্ডার পরের সাজসজ্জা ──
  const oR=window._lgRender;
  window._lgRender=function(){
    const r=oR.apply(this,arguments);
    try{
      const bar=$('lgBar');
      if(bar){
        const old=bar.querySelector('.lg2');if(old)old.remove();
        const cards=bar.querySelector('.lg-cards');if(cards)cards.insertAdjacentHTML('afterend',panel());
        const rows=bar.querySelectorAll('.lg-chips'),last=rows[rows.length-1];
        if(last&&!last.querySelector('.lg2-night'))last.insertAdjacentHTML('beforeend',`<button type="button" class="lg2-night ${X.night?'on':''}" aria-pressed="${X.night}" onclick="lg2Night()">🌙 ${L('রাতের (১২–৫টা)','Night (12–5 AM)')}</button>`);
      }
      const list=_lgFiltered();
      document.querySelectorAll('#actLogBody .al-item').forEach(it=>{
        const i=idxOf(it),l=i>=0&&list[i];if(!l)return;
        const c=_lgCat(l);it.dataset.cat=c;it.style.setProperty('--c',COL[c]||COL.other);it.tabIndex=0;it.setAttribute('role','button');it.setAttribute('aria-label',L('বিস্তারিত দেখুন','View details')+': '+(l.title||''));
        const ti=it.querySelector('.al-title');
        if(ti&&!ti.querySelector('.lg2-pill'))ti.insertAdjacentHTML('beforeend',` <span class="lg2-pill" style="--c:${COL[c]||COL.other}">${E(catName(c).replace(/^\S+\s/,''))}</span>`);
      });
    }catch(e){console.error(e);}
    return r;
  };
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"কার্যক্রম বিশ্লেষণ":"Activity insights"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
