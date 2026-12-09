/* ══ ডেটা ও জায়গা প্লাস (v111): সারসংক্ষেপ ড্যাশবোর্ড, ডোনাট চার্ট, আসল খালি জায়গা, কবে ভরবে, পরামর্শ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const HS='ss_dh_hist',LIM=5000000;
  const COL=['#0a7d43','#2d7ff9','#e8a317','#e5484d','#8b5cf6','#14b8a6','#f97316','#64748b'];
  const kb=n=>n>=1e6?(n/1e6).toFixed(2)+' MB':Math.round(n/1000)+' KB';
  const bn=n=>typeof _asBn==='function'&&!en()?_asBn(n):String(n);
  // কী → (গ্রুপ, বন্ধুত্বপূর্ণ নাম)
  const G=[['pi','🖼️','পণ্যের ছবি','Product images'],['pr','📦','পণ্য ও ক্যাটাগরি','Products & categories'],['sa','🧾','বিক্রি','Sales'],['or','🛒','অনলাইন অর্ডার','Online orders'],['cu','👥','কাস্টমার ও লয়্যালটি','Customers & loyalty'],['lg','🕵️','লগ ও ইতিহাস','Logs & history'],['hr','🧑‍💼','স্টাফ, হাজিরা, বেতন','Staff, attendance, payroll'],['ac','💰','খরচ ও হিসাব','Expenses & accounts'],['ot','⚙️','অন্যান্য','Other']];
  const FR={ss_products:'পণ্য',ss_cats:'ক্যাটাগরি',ss_orders:'অনলাইন অর্ডার',ss_sales:'বিক্রি',ss_expenses:'খরচ',ss_settings:'সেটিংস',ss_custusers:'কাস্টমার',ss_activity_log:'কার্যক্রম লগ',ss_staff:'স্টাফ',ss_loyalty:'লয়্যালটি',ss_attendance:'হাজিরা',ss_reviews:'রিভিউ',ss_payroll:'বেতন',ss_wishlist:'উইশলিস্ট',ss_leaves:'ছুটি',ss_sup_payments:'সরবরাহকারী পেমেন্ট',ss_audits:'স্টক গণনার ইতিহাস',ss_waste:'ক্ষতির রেকর্ড',ss_bc_log:'বারকোড স্ক্যান লগ',ss_price_hist:'দামের ইতিহাস',ss_price_snap:'দামের স্ন্যাপশট',ss_dh_hist:'জায়গার ইতিহাস'};
  const grp=k=>/^ss_(products|cats)$/.test(k)?'pr':/^ss_sales$|ss_inv_seq/.test(k)?'sa':/^ss_orders$/.test(k)?'or':/custusers|loyalty|wishlist|reviews|ss_cust/.test(k)?'cu':/log|audit|hist|waste|snap/.test(k)?'lg':/staff|attend|payroll|leave|ss_att|ss_rdr/.test(k)?'hr':/expense|cashbook|sup_pay|ledger|due/.test(k)?'ac':'ot';
  const fname=k=>en()?k:(FR[k]||k);

  function usage(){
    const u=_dhUsage(),m={};G.forEach(g=>m[g[0]]={n:0,k:[]});let img=0;
    try{(DB.products||[]).forEach(p=>{if(typeof p.img==='string'&&p.img.startsWith('data:'))img+=p.img.length;});}catch(e){}
    u.rows.forEach(([k,n])=>{const g=grp(k);m[g].n+=n;m[g].k.push([k,n]);});
    if(img){m.pr.n=Math.max(0,m.pr.n-img);m.pi.n=img;}
    return {u,m,img};
  }
  // দৈনিক স্ন্যাপশট ও পূর্বাভাস
  function snap(){try{const h=_asLS(HS,{}),t=today(),u=_dhUsage();h[t]=u.tot;const ks=Object.keys(h).sort();ks.slice(0,Math.max(0,ks.length-60)).forEach(k=>delete h[k]);_asSv(HS,h);return h;}catch(e){return {};}}
  function forecast(h,tot){
    const ks=Object.keys(h).sort();if(ks.length<3)return null;const a=ks[0],b=ks[ks.length-1],days=(new Date(b)-new Date(a))/864e5;if(days<2)return null;
    const slope=(h[b]-h[a])/days;if(slope<=200)return {flat:true};return {perDay:slope,days:Math.max(0,Math.round((LIM-tot)/slope))};
  }
  // আসল খালি জায়গা (পরীক্ষা)
  window.dhxProbe=function(){
    const b=$('dhxPb');if(b){b.disabled=true;b.textContent='…';}
    setTimeout(()=>{
      const K='ss__probe';let lo=0,hi=LIM+1000000;
      try{while(hi-lo>2000){const mid=(lo+hi)>>1;try{localStorage.setItem(K,'x'.repeat(mid));lo=mid;}catch(e){hi=mid;}}}finally{try{localStorage.removeItem(K);}catch(e){}}
      window._dhxP={free:lo,t:Date.now()};asRender('datahealth');
    },60);
  };
  window.dhxTrimLog=function(){const n=(DB.actLog||[]).length;if(n<=500){toast(L('লগ আগেই ছোট','Log is already small'),'info');return;}confirm2(L(`অডিট লগের সবচেয়ে পুরনো ${n-500}টি মুছে ৫০০টি রাখবেন?`,`Delete the oldest ${n-500} audit-log entries and keep 500?`),()=>{DB.actLog=DB.actLog.slice(0,500);save(KEYS.actLog,DB.actLog);asRender('datahealth');toast(L('লগ ছোট হয়েছে','Log trimmed'),'success');},L('হ্যাঁ','Yes'),'btn-warn');};
  window.dhxExp=function(){const u=_dhUsage();_exportRows([[L('কী','Key'),L('নাম','Name'),L('আকার (অক্ষর)','Size (chars)'),L('অংশ %','Share %')],...u.rows.map(([k,n])=>[k,fname(k),n,+(n/u.tot*100).toFixed(1)])],{file:'storage-report',title:L('ডেটা ও জায়গার রিপোর্ট','Storage report')});};

  function ring(pct,col){const r=52,c=2*Math.PI*r,d=Math.max(2,Math.min(100,pct))/100*c;return `<svg viewBox="0 0 130 130" width="150" height="150" role="img" aria-label="${pct}%"><circle cx="65" cy="65" r="${r}" fill="none" stroke="var(--border)" stroke-width="13"/><circle cx="65" cy="65" r="${r}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 65 65)"/><text x="65" y="63" text-anchor="middle" font-size="26" font-weight="700" fill="var(--text)">${pct<1?'<1':pct}%</text><text x="65" y="82" text-anchor="middle" font-size="10" fill="var(--text2)">${L('ব্যবহৃত','used')}</text></svg>`;}
  function donut(parts,tot){let off=0;const r=15.9155;const seg=parts.map((p,i)=>{const v=p.n/tot*100,s=`<circle r="${r}" cx="21" cy="21" fill="none" stroke="${COL[i%COL.length]}" stroke-width="7" stroke-dasharray="${v} ${100-v}" stroke-dashoffset="${-off}"><title>${p.name}: ${kb(p.n)}</title></circle>`;off+=v;return s;}).join('');return `<svg viewBox="0 0 42 42" width="170" height="170" role="img" aria-label="${L('জায়গার ভাগ','Storage share')}"><g transform="rotate(-90 21 21)">${seg}</g><text x="21" y="22.5" text-anchor="middle" font-size="5" font-weight="700" fill="var(--text)">${kb(tot)}</text></svg>`;}

  function over(box){
    const h=snap(),{u,m,img}=usage(),col=u.pct>=85?'#e5484d':u.pct>=60?'#e8a317':'#0a7d43';
    const parts=G.map((g,i)=>({k:g[0],ic:g[1],name:L(g[2],g[3]),n:m[g[0]].n})).filter(p=>p.n>0).sort((a,b)=>b.n-a.n);
    const fc=forecast(h,u.tot),pr=window._dhxP,free=Math.max(0,LIM-u.tot);
    const status=u.pct>=85?L('জায়গা প্রায় শেষ — এখনই ব্যবস্থা নিন','Almost full — act now'):u.pct>=60?L('জায়গা কমে আসছে','Getting full'):L('জায়গা যথেষ্ট আছে','Plenty of space');
    // পরামর্শ
    const S=[],old=new Date();old.setMonth(old.getMonth()-12);const oc=localDate(old),os=(DB.sales||[]).filter(s=>localDate(s.time)<oc).length,avg=DB.sales.length?(m.sa.n/DB.sales.length):0;
    const bigImgs=(DB.products||[]).filter(p=>typeof p.img==='string'&&p.img.startsWith('data:image')&&p.img.length>40000);
    if(bigImgs.length)S.push(['🖼️',L(`${bn(bigImgs.length)}টি বড় ছবি`,`${bigImgs.length} large images`),L(`ছোট করলে আনুমানিক ${kb(bigImgs.reduce((s,p)=>s+p.img.length,0)*.7)} বাঁচবে`,`Shrinking may save about ${kb(bigImgs.reduce((s,p)=>s+p.img.length,0)*.7)}`),'dhShrink()',L('ছবি ছোট করুন','Shrink images')]);
    if(os>50)S.push(['🗄️',L(`${bn(os)}টি ১২ মাসের পুরনো বিক্রি`,`${os} sales older than 12 months`),L(`আর্কাইভ করলে আনুমানিক ${kb(os*avg)} বাঁচবে (ফাইলে সংরক্ষিত থাকে)`,`Archiving may save about ${kb(os*avg)} (kept in a file)`),"dhx('archive')",L('আর্কাইভে যান','Go to archive')]);
    if((DB.actLog||[]).length>800)S.push(['🕵️',L(`অডিট লগে ${bn(DB.actLog.length)}টি রেকর্ড`,`${DB.actLog.length} audit-log records`),L('৫০০টিতে ছাঁটলে জায়গা বাঁচবে','Trimming to 500 frees space'),'dhxTrimLog()',L('লগ ছাঁটুন','Trim log')]);
    if(u.pct>=60&&!S.length)S.push(['💾',L('ব্যাকআপ নিন','Take a backup'),L('জায়গা কমে আসছে — আগে ব্যাকআপ রাখুন','Space is getting low — back up first'),"typeof exportAllData==='function'&&exportAllData()",L('ব্যাকআপ','Backup')]);
    box.insertAdjacentHTML('beforeend',`<div class="dhx-hero"><div class="dhx-ring">${ring(u.pct,col)}</div><div class="dhx-info"><h3 style="color:${col}">${status}</h3>
      <div class="dhx-st"><div><small>${L('ব্যবহৃত','Used')}</small><b>${kb(u.tot)}</b></div><div><small>${L('আনুমানিক খালি','Est. free')}</small><b>${kb(free)}</b></div><div><small>${L('আসল খালি (পরীক্ষিত)','Tested free')}</small><b>${pr?kb(pr.free):'—'}</b></div></div>
      <p class="pf-n">${fc?(fc.flat?L('সম্প্রতি ডেটা প্রায় বাড়ছে না।','Data is barely growing lately.'):`📈 ${L('প্রতিদিন গড়ে','Growing about')} ${kb(fc.perDay)} ${L('বাড়ছে — এই হারে প্রায়','— at this rate it fills in about')} <b>${bn(fc.days)}</b> ${L('দিনে ভরবে','days')}`):L('পূর্বাভাসের জন্য কয়েক দিনের তথ্য জমছে (প্রতিদিন নিজে জমা হয়)।','Collecting a few days of data for a forecast (recorded daily).')}</p>
      <div class="rc-btns"><button id="dhxPb" class="btn btn-ghost btn-sm" onclick="dhxProbe()">🧪 ${L('আসল খালি জায়গা মাপুন','Measure real free space')}</button><button class="btn btn-ghost btn-sm" onclick="dhxExp()">📥 Excel</button></div></div></div>
      <div class="dhx-grid"><div class="dhx-card"><h4>${L('কীসে কত জায়গা','What uses the space')}</h4><div class="dhx-dn">${donut(parts,u.tot||1)}<ul class="dhx-lg">${parts.map((p,i)=>`<li><i style="background:${COL[i%COL.length]}"></i><span>${p.ic} ${p.name}</span><b>${kb(p.n)}</b><small>${Math.round(p.n/u.tot*100)}%</small></li>`).join('')}</ul></div></div>
      <div class="dhx-card"><h4>${L('পরামর্শ','Suggestions')}</h4>${S.length?S.map(s=>`<div class="dhx-sg"><span class="dhx-ic">${s[0]}</span><div><b>${s[1]}</b><small>${s[2]}</small></div><button class="btn btn-primary btn-sm" onclick="${s[3]}">${s[4]}</button></div>`).join(''):`<p class="pf-n">✅ ${L('এখন কিছু করার দরকার নেই।','Nothing needs doing right now.')}</p>`}</div></div>
      <div class="dhx-card"><h4>${L('সবচেয়ে বড় ১০টি','Top 10 items')}</h4>${u.rows.slice(0,10).map(([k,n])=>`<div class="sa2-r"><span title="${_esc(k)}" data-no-i18n>${_esc(fname(k))}</span><div class="cx2-bar"><span style="width:${n/u.rows[0][1]*100}%"></span></div><b>${kb(n)}</b></div>`).join('')}</div>`);
  }

  // ── পেজ রেন্ডার ও ট্যাব ──
  let T='over';
  const pg=_asPages.find(x=>x.id==='datahealth'),orig=pg&&pg.render,oTab=window.dhTab;
  window.dhx=function(t){T=t;if(t==='over')asRender('datahealth');else oTab(t);};
  window.dhTab=function(t){T=t;oTab(t);};
  if(pg)pg.render=function(box){
    const tabs=asTabs([['over',L('সারসংক্ষেপ','Overview')],['usage',L('বিস্তারিত','Details')],['archive',L('আর্কাইভ','Archive')],['check',L('সিস্টেম চেক','System check')]],T,'dhx');
    if(T==='over'){box.innerHTML=`<div class="toolbar">${tabs}</div>`;over(box);}
    else{orig(box);const tb=box.querySelector('.toolbar');if(tb)tb.outerHTML=`<div class="toolbar">${tabs}</div>`;}
  };
  setTimeout(snap,3000);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ডেটা ও জায়গা":"Data & storage"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
