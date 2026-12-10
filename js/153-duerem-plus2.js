/* ══ বাকি রিমাইন্ডার প্লাস ২ (v126): আজকের কাজ, বার্তার সুর, প্রিভিউ ও কপি, প্রতিশ্রুতি শর্টকাট, সার্চ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const st={f:'all',q:'',tone:'auto'};
  const SENT='ss_due_sent';
  const TONES={
    soft:'প্রিয় {name}, আশা করি ভালো আছেন। {shop}-এ আপনার ৳{due} বাকি আছে। সুবিধামতো সময়ে পরিশোধ করলে খুব উপকৃত হব। ধন্যবাদ 🙏',
    std:null,
    firm:'প্রিয় {name}, {shop}-এ আপনার ৳{due} বাকি {days} দিন ধরে অনাদায়ী। অনুগ্রহ করে এই সপ্তাহের মধ্যে পরিশোধ করুন অথবা কবে দেবেন জানান। ধন্যবাদ।'
  };
  const toneOf=r=>st.tone!=='auto'?st.tone:(r.old>30?'firm':r.old>10?'std':'soft');
  const txt=(r,tone)=>(tone==='std'?drTpl():TONES[tone]).replace('{name}',r.name).replace('{due}',Math.round(r.due).toLocaleString('en-IN')).replace('{days}',r.old).replace('{shop}',(DB.settings&&DB.settings.name)||'SuperShop');
  const recent=r=>r.sent&&(Date.now()-new Date(r.sent.t))<3*864e5;
  const sentToday=r=>r.sent&&localDate(r.sent.t)===today();

  window.dr3Set=k=>{st.f=k;asRender('duereminder');};
  window.dr3Tone=k=>{st.tone=k;asRender('duereminder');};
  window.dr3Q=v=>{st.q=v;body();};
  window.dr3Days=function(k,n){const d=new Date();d.setDate(d.getDate()+n);drPromise(k,localDate(d));};

  window.drWa=function(k){
    const r=_drData().find(x=>x.key===k);if(!r)return;if(!r.phone){toast(L('এই কাস্টমারের ফোন নম্বর নেই','No phone number for this customer'),'warn');return;}
    const t=toneOf(r);
    openModal('💬 '+E(r.name),`<div class="dr3-tn">${[['soft','🙂 '+L('নরম','Soft')],['std','📝 '+L('আপনার বার্তা','Your text')],['firm','⚠️ '+L('কড়া','Firm')]].map(x=>`<button type="button" class="${x[0]===t?'on':''}" onclick="dr3Pre('${E(k)}','${x[0]}')">${x[1]}</button>`).join('')}</div><textarea id="dr3T" rows="6" style="width:100%">${E(txt(r,t))}</textarea><p class="pf-n">${L('পাঠানোর আগে বার্তা বদলানো যাবে।','You can edit the text before sending.')}</p>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-ghost" onclick="dr3Copy()">📋 ${L('কপি','Copy')}</button><button class="btn btn-whatsapp" onclick="dr3Send('${E(k)}')">💬 ${L('WhatsApp খুলুন','Open WhatsApp')}</button>`);
  };
  window.dr3Pre=function(k,t){const r=_drData().find(x=>x.key===k);if(!r)return;$('dr3T').value=txt(r,t);document.querySelectorAll('.dr3-tn button').forEach(b=>b.classList.toggle('on',b.getAttribute('onclick').includes("'"+t+"'")));};
  window.dr3Copy=function(){const v=$('dr3T').value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast(L('কপি হয়েছে ✅','Copied ✅'),'success')).catch(()=>{$('dr3T').select();try{document.execCommand('copy');toast(L('কপি হয়েছে ✅','Copied ✅'),'success');}catch(e){}});};
  window.dr3Send=function(k){
    const r=_drData().find(x=>x.key===k);if(!r)return;const v=$('dr3T').value;
    const s=_asLS(SENT,{});s[k]={n:((s[k]||{}).n||0)+1,t:new Date().toISOString()};_asSv(SENT,s);
    window.open(`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(v)}`,'_blank','noopener');closeModal();setTimeout(()=>asRender('duereminder'),200);
  };

  function filt(A){
    const q=st.q.trim().toLowerCase();
    return A.filter(x=>(st.f==='all'||(st.f==='act'?['late','today','old'].includes(x.st):st.f==='set'?x.st==='set':st.f==='todo'?(!recent(x)&&x.phone):true))&&(!q||x.name.toLowerCase().includes(q)||(x.phone||'').includes(q)));
  }
  function rowH(x,mx){
    const s=_DR_ST[x.st],k=E(x.key.replace(/'/g,'')),td=today();
    return `<tr><td data-l="${L('কাস্টমার','Customer')}"><div class="dr3-nm"><span class="pg-av" aria-hidden="true" data-no-i18n>${E((x.name||'?').trim().charAt(0))}</span><span><b>${E(x.name)}</b><small data-no-i18n>${E(x.phone||L('ফোন নেই','No phone'))}</small>${x.sent?`<small class="${recent(x)?'dr3-rc':''}">${L('তাগাদা','Reminded')} ${_asBn(x.sent.n)} ${L('বার','×')} · ${L('শেষ','last')} ${localDate(x.sent.t)}</small>`:''}</span></div></td><td data-l="${L('বাকি','Due')}"><b data-no-i18n>${fmt(x.due)}</b><div class="dr3-sp"><i style="width:${Math.max(4,Math.round(x.due/mx*100))}%"></i></div></td><td data-l="${L('কত দিনের','Age')}"><span class="${x.old>30?'dr3-old':''}" data-no-i18n>${L(_asBn(x.old)+' দিন',x.old+'d')}</span></td><td data-l="${L('কবে দেবে','Promise')}"><input type="date" value="${x.promise}" min="${td}" onchange="drPromise('${k}',this.value)" aria-label="${L('প্রতিশ্রুতির তারিখ','Promise date')}"><div class="dr3-q">${[[3,L('৩ দিন','3d')],[7,L('৭ দিন','7d')],[15,L('১৫ দিন','15d')]].map(a=>`<button type="button" onclick="dr3Days('${k}',${a[0]})">+${a[1]}</button>`).join('')}</div></td><td data-l="${L('অবস্থা','Status')}"><span class="ro-b ${s[1]}">${s[0]}</span></td><td class="as-act"><button class="btn ${recent(x)?'btn-ghost':'btn-whatsapp'} btn-sm" ${x.phone?'':'disabled'} onclick="drWa('${k}')">💬 ${L('তাগাদা','Remind')}</button><button class="btn btn-success btn-sm" onclick="openCollectDueModal('${E(x.sale.id)}')">💰 ${L('আদায়','Collect')}</button></td></tr>`;
  }
  function body(){
    const b=$('dr3Body');if(!b)return;const R=filt(_drData()),mx=Math.max(1,...R.map(x=>x.due));
    b.innerHTML=R.length?R.map(x=>rowH(x,mx)).join(''):`<tr><td colspan="6"><div class="sr-empty">${L('এই তালিকায় কেউ নেই 🎉','No one on this list 🎉')}</div></td></tr>`;
  }
  function render(box){
    const A=_drData(),need=A.filter(x=>['late','today','old'].includes(x.st)&&x.phone),done=need.filter(sentToday).length,pct=need.length?Math.round(done/need.length*100):100;
    const tot=A.reduce((a,x)=>a+x.due,0),hot=A.filter(x=>x.st==='late'||x.st==='today').reduce((a,x)=>a+x.due,0);
    box.innerHTML=`<div class="dr3-hero"><div><h3>⏰ ${L('আজকের তাগাদা','Today\'s follow-ups')}</h3><p>${need.length?L(`${_asBn(need.length)} জনকে এখনই তাগাদা দেওয়া দরকার — আজ ${_asBn(done)} জনকে দেওয়া হয়েছে`,`${need.length} need a reminder now — ${done} sent today`):L('এখন জরুরি তাগাদা নেই 🎉','Nothing urgent right now 🎉')}</p><div class="dr3-pg" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div><div class="dr3-tn dr3-tone"><small>${L('বার্তার সুর','Tone')}:</small>${[['auto','✨ '+L('স্বয়ংক্রিয়','Auto')],['soft','🙂'],['std','📝'],['firm','⚠️']].map(x=>`<button type="button" class="${st.tone===x[0]?'on':''}" onclick="dr3Tone('${x[0]}')" aria-pressed="${st.tone===x[0]}">${x[1]}</button>`).join('')}</div></div>
    <div class="toolbar">${asTabs([['all',L('সবাই','All')],['act',L('এখনই তাগাদা','Act now')],['todo',L('তাগাদা বাকি','Not reminded')],['set',L('তারিখ দেওয়া','Promised')]],st.f,'dr3Set')}<input type="search" id="dr3S" placeholder="🔍 ${L('নাম বা ফোন...','Name or phone...')}" value="${E(st.q)}" oninput="dr3Q(this.value)" aria-label="${L('খুঁজুন','Search')}"><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="drEditTpl()">✏️ ${L('বার্তা','Text')}</button><button class="btn btn-ghost btn-sm" onclick="drExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="drExport('xlsx')">Excel</button></div>
    ${asCards([[L('মোট বাকি','Total due'),fmt(tot),A.length?'bad':''],[L('বাকিদার','Debtors'),_asBn(A.length)+L(' জন','')],[L('কথা রাখেনি / আজ','Broken / today'),fmt(hot),hot?'bad':''],[L('৩০ দিনের বেশি পুরোনো','Over 30 days'),fmt(A.filter(x=>x.old>30).reduce((a,x)=>a+x.due,0))]])}
    <div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('কাস্টমার','Customer')}</th><th>${L('বাকি','Due')}</th><th>${L('কত দিনের','Age')}</th><th>${L('কবে দেবে','Promise')}</th><th>${L('অবস্থা','Status')}</th><th></th></tr></thead><tbody id="dr3Body"></tbody></table></div>`;
    body();
  }
  const p=_asPages.find(x=>x.id==='duereminder');if(p)p.render=render;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
