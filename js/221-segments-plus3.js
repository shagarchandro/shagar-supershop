/* ══ কাস্টমার সেগমেন্ট প্লাস ৩ (v195): তুলনা প্যানেল, "স্লিপ করছে" তালিকা, যোগাযোগ ট্র্যাকার, কাস্টমার প্রোফাইল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const KEY='ss_seg_contact';
  const COL={vip:'#d4a017',reg:'#0a7d43',new:'#2b8cff',risk:'#e08a00',sleep:'#8a94a6'};
  const ICON={vip:'👑',reg:'🔁',new:'🌱',risk:'⏳',sleep:'😴'};
  const NAME={vip:['সেরা','Top'],reg:['নিয়মিত','Regular'],new:['নতুন','New'],risk:['ঝুঁকিতে','At risk'],sleep:['ঘুমন্ত','Dormant']};
  const nm=k=>NAME[k][en()?1:0];
  const ct=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}};
  const setCt=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}};
  const keyOf=x=>(x.phone||x.name).replace(/'/g,'');
  const st={fresh:false};
  const ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?L('আজ','today'):L(N(d)+' দিন আগে',d+'d ago');};

  // ── যোগাযোগ রেকর্ড (WhatsApp বোতাম চাপলে) ──
  const oMsg=window.csMsg;
  if(typeof oMsg==='function')window.csMsg=function(k){const r=oMsg.apply(this,arguments);try{const c=ct();c[k]=Date.now();setCt(c);setTimeout(decorate,150);}catch(e){}return r;};
  window.sg3Done=function(k){const c=ct();c[k]=Date.now();setCt(c);decorate();toast(L('যোগাযোগ হিসেবে চিহ্নিত ✔','Marked as contacted ✔'),'success');};

  // ── প্যানেল ──
  function panel(){
    const A=_csData(),tot=A.reduce((s,x)=>s+x.sp,0),ks=['vip','reg','new','risk','sleep'];
    if(!A.length)return '';
    const g=k=>A.filter(x=>x.seg===k);
    const top=Math.max(1,Math.ceil(A.length*.2)),share=tot?A.slice(0,top).reduce((s,x)=>s+x.sp,0)/tot*100:0;
    const aov=A.reduce((s,x)=>s+x.sp,0)/Math.max(1,A.reduce((s,x)=>s+x.n,0));
    const lost=[...g('risk'),...g('sleep')],win=lost.length*aov;
    const c=ct(),wl=A.filter(x=>(x.seg==='vip'||x.seg==='reg')&&x.age>=20&&x.age<=30).sort((a,b)=>b.sp-a.sp).slice(0,6);
    const rowsT=ks.map(k=>{const G=g(k),sp=G.reduce((s,x)=>s+x.sp,0),n=G.length||1,or=G.reduce((s,x)=>s+x.n,0);
      return `<tr><td data-l="${L('সেগমেন্ট','Segment')}"><span class="sg3-dot" style="background:${COL[k]}"></span>${ICON[k]} ${nm(k)}</td><td data-l="${L('জন','People')}" data-no-i18n>${N(G.length)}</td>
      <td data-l="${L('আয়ের অংশ','Revenue share')}"><div class="sg3-sh"><i style="width:${tot?Math.round(sp/tot*100):0}%;background:${COL[k]}"></i></div><small data-no-i18n>${N(tot?Math.round(sp/tot*100):0)}%</small></td>
      <td data-l="${L('গড় অর্ডার/জন','Avg orders')}" data-no-i18n>${G.length?N((or/n).toFixed(1)):'—'}</td><td data-l="${L('গড় খরচ/জন','Avg spend')}" data-no-i18n>${G.length?money(sp/n):'—'}</td></tr>`;}).join('');
    const wlH=wl.length?wl.map(x=>{const k=keyOf(x),done=c[k]&&Date.now()-c[k]<7*864e5;
      return `<div class="sg3-w"><span class="pg-av" aria-hidden="true" data-no-i18n>${E(x.name.trim().charAt(0))}</span><span class="sg3-wn"><b>${E(x.name)}</b><small data-no-i18n>${L(N(x.age)+' দিন আসেননি',x.age+'d away')} · ${money(x.sp)}</small></span>
        ${x.phone?`<button type="button" class="btn ${done?'btn-ghost':'btn-whatsapp'} btn-sm" onclick="csMsg('${E(k)}','${x.seg}')">${done?'✔':'💬'}</button>`:''}</div>`;}).join(''):`<div class="sr-empty">${L('এখন কেউ স্লিপ করার মুখে নেই 🎉','No one is about to slip 🎉')}</div>`;
    return `<div class="sg3" id="sg3">
      <div class="sg3-k"><div><span>${L('শীর্ষ ২০% কাস্টমারের অংশ','Top 20% share of revenue')}</span><b data-no-i18n>${N(Math.round(share))}%</b></div>
        <div><span>${L('গড় অর্ডার মূল্য','Avg order value')}</span><b data-no-i18n>${money(aov)}</b></div>
        <div><span>${L('ফিরলে সম্ভাব্য আয়','Win-back potential')}</span><b data-no-i18n>${money(win)}</b><small>${L(N(lost.length)+' জন × ১ অর্ডার',lost.length+' people × 1 order')}</small></div></div>
      <div class="sg3-g"><div class="sg3-b"><h4>${L('সেগমেন্ট তুলনা','Segment comparison')}</h4><div class="table-wrap"><table class="as-tbl sg3-t"><thead><tr><th>${L('সেগমেন্ট','Segment')}</th><th>${L('জন','People')}</th><th>${L('আয়ের অংশ','Share')}</th><th>${L('অর্ডার/জন','Orders/p')}</th><th>${L('খরচ/জন','Spend/p')}</th></tr></thead><tbody>${rowsT}</tbody></table></div></div>
      <div class="sg3-b"><h4>⏰ ${L('স্লিপ করার মুখে','About to slip')}</h4><p class="pf-n">${L('সেরা/নিয়মিত যাঁরা ২০–৩০ দিন আসেননি — এখনই যোগাযোগ করুন','Top/regular customers away 20–30 days — reach out now')}</p>${wlH}</div></div></div>`;
  }

  // ── সারিতে ব্যাজ ও ক্লিক ──
  function decorate(){
    const body=document.getElementById('cs2Body');if(!body)return;
    const c=ct(),only=st.fresh;
    body.querySelectorAll('tr').forEach(tr=>{
      const btn=tr.querySelector('button[onclick^="csMsg"]');if(!btn)return;
      const m=/csMsg\('([^']*)'/.exec(btn.getAttribute('onclick'));if(!m)return;
      const k=m[1].replace(/&#39;|&amp;/g,x=>x==='&amp;'?'&':"'"),t=c[k];
      tr.dataset.k=k;const small=tr.querySelector('.cs2-nm span:last-child');
      let b=tr.querySelector('.sg3-ct');
      if(small&&!b){b=document.createElement('em');b.className='sg3-ct';small.appendChild(b);}
      if(b){b.textContent=t?'✔ '+L('যোগাযোগ ','Contacted ')+ago(t):'';b.setAttribute('data-no-i18n','');}
      tr.classList.toggle('sg3-hide',!!(only&&t&&Date.now()-t<7*864e5));
      const nameEl=tr.querySelector('.cs2-nm b');
      if(nameEl&&!nameEl.dataset.sg){nameEl.dataset.sg='1';nameEl.classList.add('sg3-link');nameEl.tabIndex=0;nameEl.setAttribute('role','button');
        nameEl.onclick=()=>window.sg3Open(tr.dataset.k);nameEl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.sg3Open(tr.dataset.k);}};}
    });
  }
  window.sg3Fresh=function(on){st.fresh=!!on;decorate();};

  // ── কাস্টমার প্রোফাইল ──
  window.sg3Open=function(k){
    const x=_csData().find(c=>keyOf(c)===k);if(!x)return;
    const O=[...(DB.orders||[]),...(DB.sales||[])].filter(o=>o.status!=='Cancelled'&&o.custName&&((o.custPhone||o.custName).trim().replace(/'/g,'')===k)).sort((a,b)=>new Date(b.time||b.date)-new Date(a.time||a.date));
    const it={};O.forEach(o=>(o.items||[]).forEach(i=>{const n=i.name||i.n;if(n)it[n]=(it[n]||0)+(+i.qty||+i.q||1);}));
    const fav=Object.entries(it).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const c=ct()[k],span=Math.max(1,Math.round((new Date(x.last)-new Date(x.first))/864e5)),gap=x.n>1?Math.round(span/(x.n-1)):0;
    const d=s=>new Date(s).toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
    openModal(`${ICON[x.seg]} ${E(x.name)}`,`<div class="sg3-p"><div class="sg3-pk"><div><span>${L('মোট খরচ','Total spent')}</span><b data-no-i18n>${money(x.sp)}</b></div><div><span>${L('অর্ডার','Orders')}</span><b data-no-i18n>${N(x.n)}</b></div><div><span>${L('গড় অর্ডার','Avg order')}</span><b data-no-i18n>${money(x.sp/Math.max(1,x.n))}</b></div><div><span>${L('গড় ব্যবধান','Avg gap')}</span><b data-no-i18n>${gap?L(N(gap)+' দিন',gap+'d'):'—'}</b></div></div>
      <p class="pf-n" data-no-i18n>${E(x.phone||L('ফোন নেই','No phone'))} · ${nm(x.seg)} · ${L('শেষ কেনা '+(x.age?N(x.age)+' দিন আগে':'আজ'),'Last '+(x.age?x.age+'d ago':'today'))}${c?' · ✔ '+L('যোগাযোগ ','contacted ')+ago(c):''}</p>
      ${fav.length?`<h4>${L('প্রিয় পণ্য','Favourite items')}</h4><div class="sg3-fav">${fav.map(f=>`<span data-no-i18n>${E(f[0])} <b>×${N(f[1])}</b></span>`).join('')}</div>`:''}
      <h4>${L('সাম্প্রতিক অর্ডার','Recent orders')}</h4><div class="sg3-ol">${O.slice(0,8).map(o=>`<div><span data-no-i18n>${d(o.time||o.date)} · ${E(o.id||'')}</span><b data-no-i18n>${money(+o.total||0)}</b></div>`).join('')||`<div class="sr-empty">—</div>`}</div></div>`,
      `${x.phone?`<a class="btn btn-ghost" href="tel:${E(x.phone)}">📞</a><button class="btn btn-ghost" onclick="sg3Done('${E(k)}');closeModal()">✔ ${L('যোগাযোগ হয়েছে','Mark contacted')}</button><button class="btn btn-whatsapp" onclick="csMsg('${E(k)}','${x.seg}');closeModal()">💬 WhatsApp</button>`:''}<button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };

  // ── পেজে জোড়া ──
  const pg=(window._asPages||(typeof _asPages!=='undefined'?_asPages:[])).find(x=>x.id==='segments');
  if(pg){const o=pg.render;pg.render=function(box){const r=o.apply(this,arguments);
    try{const note=box.querySelector('.cs2-note');if(note)note.insertAdjacentHTML('beforebegin',panel());
      const tb=box.querySelector('.toolbar');if(tb&&!$('sg3Fr'))tb.insertAdjacentHTML('beforeend',`<label class="sg3-fr"><input type="checkbox" id="sg3Fr" ${st.fresh?'checked':''} onchange="sg3Fresh(this.checked)"> ${L('যোগাযোগ হয়নি (৭ দিন)','Not contacted (7d)')}</label>`);
      const body=box.querySelector('#cs2Body');if(body)new MutationObserver(()=>decorate()).observe(body,{childList:true});
      decorate();}catch(e){console.error(e);}return r;};}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"সেগমেন্ট তুলনা":"Segment comparison","স্লিপ করার মুখে":"About to slip"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
