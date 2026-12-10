/* ══ কাস্টমার সেগমেন্ট প্লাস (v123): সেগমেন্ট কার্ড, বিন্যাস বার, সার্চ/সর্ট, কল, বাল্ক বার্তা তালিকা ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const st={q:'',s:'sp'};
  const COL={vip:'#d4a017',reg:'#0a7d43',new:'#2b8cff',risk:'#e08a00',sleep:'#8a94a6'};
  const NM={vip:['👑','সেরা কাস্টমার','Top customers'],reg:['🔁','নিয়মিত','Regular'],new:['🌱','নতুন','New'],risk:['⏳','হারিয়ে যেতে পারেন','At risk'],sleep:['😴','ঘুমন্ত','Dormant']};
  const nm=k=>en()?NM[k][2]:NM[k][1];
  const sent=new Set();
  window.cs2Set=function(k){_cs.f=k;st.q='';asRender('segments');};
  window.cs2Q=function(v){st.q=v;rows();};
  window.cs2Sort=function(v){st.s=v;rows();};
  const days=x=>x.age===0?L('আজ','Today'):L(_asBn(x.age)+' দিন আগে',x.age+'d ago');
  const ageCls=x=>x.age>60?'lost':x.age>30?'sleep':'';
  function list(){
    const q=st.q.trim().toLowerCase();
    let r=_csData().filter(x=>x.seg===_cs.f&&(!q||x.name.toLowerCase().includes(q)||(x.phone||'').includes(q)));
    r.sort(st.s==='age'?(a,b)=>b.age-a.age:st.s==='n'?(a,b)=>b.n-a.n:st.s==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>b.sp-a.sp);
    return r;
  }
  window.cs2Call=k=>{};
  function rowHtml(x,max){
    const key=(x.phone||x.name).replace(/'/g,'');
    return `<tr><td data-l="${L('কাস্টমার','Customer')}"><div class="cs2-nm"><span class="pg-av" aria-hidden="true" data-no-i18n>${E((x.name||'?').trim().charAt(0))}</span><span><b>${E(x.name)}</b><small data-no-i18n>${E(x.phone||L('ফোন নেই','No phone'))}</small></span></div></td><td data-l="${L('কেনাকাটা','Orders')}">${L(_asBn(x.n)+' বার',x.n+'×')}</td><td data-l="${L('মোট খরচ','Spent')}"><b data-no-i18n>${fmt(x.sp)}</b><div class="cs2-sp"><i style="width:${max?Math.max(4,Math.round(x.sp/max*100)):0}%;background:${COL[x.seg]}"></i></div></td><td data-l="${L('শেষ কেনা','Last')}"><span class="cs2-ago ${ageCls(x)}" data-no-i18n>${days(x)}</span></td><td class="as-act">${x.phone?`<a class="btn btn-ghost btn-sm" href="tel:${E(x.phone)}" aria-label="${L('কল','Call')}">📞</a>`:''}<button class="btn btn-ghost btn-sm" ${x.phone?'':'disabled'} onclick="csMsg('${E(key)}','${_cs.f}');cs2Mark('${E(key)}')">💬 WhatsApp</button></td></tr>`;
  }
  window.cs2Mark=k=>{sent.add(k);};
  function rows(){
    const b=document.getElementById('cs2Body');if(!b)return;const r=list(),max=Math.max(0,...r.map(x=>x.sp));
    b.innerHTML=r.length?r.map(x=>rowHtml(x,max)).join(''):`<tr><td colspan="5"><div class="sr-empty">${L('এই সেগমেন্টে এখন কেউ নেই','No one in this segment')}</div></td></tr>`;
    const c=document.getElementById('cs2Cnt');if(c)c.textContent=L(_asBn(r.length)+' জন',r.length+' people');
  }
  window.cs2Bulk=function(){
    const r=list().filter(x=>x.phone);if(!r.length){toast(L('ফোনসহ কেউ নেই','No one with a phone number'),'warn');return;}
    openModal('💬 '+L('বার্তা তালিকা','Message queue')+' — '+nm(_cs.f),`<p class="pf-n">${L('প্রতিজনের পাশের বোতামে চাপলে WhatsApp খুলবে। পাঠানো হলে ✔ চিহ্ন পড়বে।','Tap each button to open WhatsApp. Sent ones get a ✔.')}</p><div class="cs2-q">${r.map(x=>{const k=(x.phone||x.name).replace(/'/g,'');return `<div class="cs2-qr"><span><b>${E(x.name)}</b><small data-no-i18n>${E(x.phone)}</small></span><button class="btn ${sent.has(k)?'btn-ghost':'btn-whatsapp'} btn-sm" onclick="csMsg('${E(k)}','${_cs.f}');cs2Mark('${E(k)}');this.textContent='✔';this.className='btn btn-ghost btn-sm'">${sent.has(k)?'✔':'💬'}</button></div>`;}).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  function render(box){
    const A=_csData(),by=k=>A.filter(x=>x.seg===k),tot=A.length||1,ks=Object.keys(NM);
    const rev=A.reduce((s,x)=>s+x.sp,0),riskRev=[...by('risk'),...by('sleep')].reduce((s,x)=>s+x.sp,0);
    box.innerHTML=`<div class="cs2-seg">${ks.map(k=>{const g=by(k),sp=g.reduce((s,x)=>s+x.sp,0);return `<button type="button" class="cs2-c ${k===_cs.f?'on':''}" style="--c:${COL[k]}" aria-pressed="${k===_cs.f}" onclick="cs2Set('${k}')"><span class="cs2-ic">${NM[k][0]}</span><b>${_asBn(g.length)}</b><span class="cs2-lb">${nm(k)}</span><small data-no-i18n>${Math.round(g.length/tot*100)}% · ${fmt(g.length?sp/g.length:0)}</small></button>`;}).join('')}</div>
    <div class="cs2-bar" role="img" aria-label="${L('সেগমেন্ট বিন্যাস','Segment mix')}">${ks.filter(k=>by(k).length).map(k=>`<i style="flex:${by(k).length};background:${COL[k]}" title="${nm(k)}: ${by(k).length}"></i>`).join('')}</div>
    ${asCards([[L('মোট কাস্টমার','Customers'),L(_asBn(A.length)+' জন',A.length+'')],[L('মোট বিক্রয় (কাস্টমার)','Customer revenue'),fmt(rev)],[L('ঝুঁকিতে থাকা আয়','Revenue at risk'),fmt(riskRev),riskRev?'bad':''],[L('গড় খরচ / কাস্টমার','Avg per customer'),fmt(A.length?rev/A.length:0)]])}
    <div class="cs2-note" style="border-left-color:${COL[_cs.f]}"><b>${NM[_cs.f][0]} ${nm(_cs.f)}</b> — ${en()?'':_CS_SEG[_cs.f][1]}</div>
    <div class="toolbar"><input type="search" id="cs2Search" placeholder="🔍 ${L('নাম বা ফোন...','Name or phone...')}" value="${E(st.q)}" oninput="cs2Q(this.value)" aria-label="${L('খুঁজুন','Search')}"><select onchange="cs2Sort(this.value)" aria-label="${L('সাজান','Sort')}"><option value="sp" ${st.s==='sp'?'selected':''}>${L('খরচ (বেশি→কম)','Spend (high→low)')}</option><option value="age" ${st.s==='age'?'selected':''}>${L('অনুপস্থিত (বেশি→কম)','Days away (high→low)')}</option><option value="n" ${st.s==='n'?'selected':''}>${L('কেনাকাটা বেশি','Most orders')}</option><option value="name" ${st.s==='name'?'selected':''}>${L('নাম (A-Z)','Name (A-Z)')}</option></select><span id="cs2Cnt" class="pf-n"></span><div class="spacer"></div><button class="btn btn-whatsapp btn-sm" onclick="cs2Bulk()">💬 ${L('বার্তা তালিকা','Message queue')}</button><button class="btn btn-ghost btn-sm" onclick="csEdit()">✏️ ${L('টেমপ্লেট','Templates')}</button><button class="btn btn-ghost btn-sm" onclick="csExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="csExport('xlsx')">Excel</button></div>
    <div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('কাস্টমার','Customer')}</th><th>${L('কেনাকাটা','Orders')}</th><th>${L('মোট খরচ','Spent')}</th><th>${L('শেষ কেনা','Last')}</th><th></th></tr></thead><tbody id="cs2Body"></tbody></table></div>`;
    rows();
  }
  const p=(window._asPages||[]).find(x=>x.id==='segments');if(p)p.render=render;else if(typeof _asPages!=='undefined'){const q=_asPages.find(x=>x.id==='segments');if(q)q.render=render;}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"কাস্টমার সেগমেন্ট":"Customer segments"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
