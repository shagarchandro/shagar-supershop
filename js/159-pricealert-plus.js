/* ══ দাম কমার তালিকা প্লাস (v132): ফিল্টার ট্যাব ও সার্চ, ড্রপ শতাংশ, বার্তা টেমপ্লেট ও প্রিভিউ, "সবাইকে জানান" কিউ, জানানো হয়েছে চিহ্ন ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const TK='ss_pd_tpl',DEF='আসসালামু আলাইকুম {name}, {product} এর দাম কমে এখন মাত্র ৳{price} (আগে ৳{old})। অর্ডার করতে পারেন।';
  const st={f:'all',q:''};
  const tpl=()=>_asLS(TK,DEF);
  const msg=(x,p,t)=>(t||tpl()).replace(/\{name\}/g,x.name||L('ক্রেতা','')).replace(/\{product\}/g,p.name).replace(/\{price\}/g,Math.round(p.price)).replace(/\{old\}/g,Math.round(x.base||x.price));
  const dropped=(x,p)=>p&&x.base>0&&p.price<x.base;
  const dropPct=(x,p)=>Math.round((x.base-p.price)/x.base*100);
  const sentOf=x=>x.sent&&x.sent.at&&(!x.ev||x.sent.price===Math.round(x.ev.to));

  window.pd3Set=k=>{st.f=k;asRender('pricealert');};
  window.pd3Q=v=>{st.q=v;body();};
  window.pd3Tpl=function(){openModal('✏️ '+L('বার্তার টেমপ্লেট','Message template'),`<p class="pf-n">{name} ${L('ক্রেতা','customer')}, {product} ${L('পণ্য','product')}, {price} ${L('এখনকার দাম','current price')}, {old} ${L('চাওয়ার সময়ের দাম','price when asked')}</p><textarea id="pd3T" rows="4" style="width:100%">${E(tpl())}</textarea>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="_asSv('${TK}',$('pd3T').value||'');closeModal();asRender('pricealert');toast('${L('সেভ হয়েছে ✅','Saved ✅')}','success')">💾 ${L('সেভ','Save')}</button>`);};
  window.pd3Send=function(id,open){
    const A=_pdAll(),x=A.find(y=>y.id===id);if(!x)return;const p=DB.products.find(q=>q.id===x.pid);if(!p)return;
    x.sent={at:new Date().toISOString(),price:Math.round(p.price)};_spSv('ss_pdrop',A);
    if(open!==false)window.open(`https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent(msg(x,p))}`,'_blank','noopener');
  };
  window.pd3One=function(id){pd3Send(id);asRender('pricealert');};
  window.pd3Queue=function(){
    const A=_pdAll().map(x=>({x,p:DB.products.find(q=>q.id===x.pid)})).filter(r=>r.p&&dropped(r.x,r.p)&&r.x.phone);
    if(!A.length){toast(L('এখন কাউকে জানানোর নেই','Nobody to notify right now'),'warn');return;}
    openModal('💬 '+L('সবাইকে জানান','Notify everyone'),`<p class="pf-n">${L('প্রতিজনের পাশের বোতামে চাপলে WhatsApp খুলবে। পাঠানো হলে ✔ পড়ে।','Tap each button to open WhatsApp. Sent ones get a ✔.')}</p><div class="pd3-q">${A.map(({x,p})=>`<div class="pd3-qr"><span><b>${E(x.name||L('ক্রেতা','Customer'))}</b><small data-no-i18n>${E(x.phone)} · ${E(p.name)}</small></span><button class="btn ${sentOf(x)?'btn-ghost':'btn-whatsapp'} btn-sm" onclick="pd3Send('${E(x.id)}');this.textContent='✔';this.className='btn btn-ghost btn-sm'">${sentOf(x)?'✔':'💬'}</button></div>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal();asRender('pricealert')">${L('বন্ধ','Close')}</button>`);
  };
  function groups(){
    const by={};_pdAll().forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
    const q=st.q.trim().toLowerCase();
    return Object.entries(by).map(([pid,a])=>({p:DB.products.find(z=>z.id===pid),a})).filter(r=>r.p).map(r=>{
      const dr=r.a.some(x=>dropped(x,r.p)),pending=r.a.filter(x=>dropped(x,r.p)&&!sentOf(x)).length;
      return {...r,dr,pending,state:dr?(pending?'drop':'sent'):'wait'};
    }).filter(r=>(st.f==='all'||r.state===st.f||(st.f==='drop'&&r.state==='drop'))&&(!q||r.p.name.toLowerCase().includes(q)||r.a.some(x=>(x.name||'').toLowerCase().includes(q)||(x.phone||'').includes(q)))).sort((x,y)=>({drop:0,wait:1,sent:2}[x.state]-{drop:0,wait:1,sent:2}[y.state])||y.a.length-x.a.length);
  }
  function card(r){
    const {p,a,state}=r,best=Math.max(0,...a.map(x=>dropped(x,p)?dropPct(x,p):0));
    return `<div class="po-card pd3-card ${state}"><div class="po-h"><b>${E(p.icon||'📦')} ${E(p.name)}</b><span class="pd3-pr"><span class="ro-b ${state==='drop'?'ok':'na'}" data-no-i18n>${L('এখন','Now')} ${fmt(p.price)}</span>${best?`<span class="pd3-dp" data-no-i18n>▼ ${best}%</span>`:''}</span></div>
    <div class="pd3-sub"><span>👥 ${L(_asBn(a.length)+' জন চান',a.length+' waiting')}</span>${state==='drop'?`<span class="pd3-hot">🔔 ${L(_asBn(r.pending)+' জনকে জানানো বাকি',r.pending+' to notify')}</span>`:state==='sent'?`<span class="pd3-ok">✔ ${L('সবাইকে জানানো হয়েছে','All notified')}</span>`:`<span>⏳ ${L('দাম এখনো কমেনি','Price not dropped yet')}</span>`}</div>
    ${a.map(x=>{const d=dropped(x,p);return `<div class="po-f" style="justify-content:space-between"><span>${E(x.name||L('ক্রেতা','Customer'))} — <span data-no-i18n>${E(x.phone)}</span><br><small data-no-i18n>${L('চাওয়ার সময়','When asked')} ${fmt(x.base)}${d?` · <b class="pd3-g">${fmt(x.base)} → ${fmt(p.price)}</b>`:''}${sentOf(x)?` · ✔ ${L('জানানো হয়েছে','notified')} ${localDate(x.sent.at)}`:''}</small></span><span class="as-act">${d?`<button class="btn ${sentOf(x)?'btn-ghost':'btn-whatsapp'} btn-sm" onclick="pd3One('${E(x.id)}')">💬 ${sentOf(x)?L('আবার','Again'):L('জানান','Notify')}</button>`:''}<button class="btn btn-ghost btn-sm" onclick="pdDone('${E(x.id)}')">✓ ${L('সম্পন্ন','Done')}</button></span></div>`;}).join('')}</div>`;
  }
  function body(){const b=$('pd3Body');if(b){const G=groups();b.innerHTML=G.length?G.map(card).join(''):`<div class="sr-empty">${L('এই তালিকায় কিছু নেই','Nothing here')}</div>`;}}
  function render(box){
    const A=_pdAll(),all=(()=>{const by={};A.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));return Object.entries(by).map(([pid,a])=>({p:DB.products.find(z=>z.id===pid),a})).filter(r=>r.p);})();
    const dr=all.filter(r=>r.a.some(x=>dropped(x,r.p))),toNotify=all.reduce((s,r)=>s+r.a.filter(x=>dropped(x,r.p)&&!sentOf(x)).length,0),pot=dr.reduce((s,r)=>s+r.a.length*r.p.price,0);
    box.innerHTML=`<div class="pd3-hero ${toNotify?'hot':''}"><div><h3>${toNotify?'🔔 '+L(`${_asBn(toNotify)} জনকে এখনই জানান`,`Notify ${toNotify} people now`):'📉 '+L('দাম কমার অপেক্ষা','Waiting for price drops')}</h3><p>${toNotify?L('যেসব পণ্যের দাম কমেছে, ক্রেতারা অপেক্ষা করছেন','Prices dropped on products customers are waiting for'):L('দাম কমলে এখানে সতর্কতা দেখাবে','Alerts show here when a price drops')}</p></div>${toNotify?`<button class="btn btn-whatsapp" onclick="pd3Queue()">💬 ${L('সবাইকে জানান','Notify everyone')}</button>`:''}</div>
    ${asCards([[L('অপেক্ষারত ক্রেতা','Waiting customers'),L(_asBn(A.length)+' জন',A.length+'')],[L('পণ্য','Products'),L(_asBn(all.length)+'টি',all.length+'')],[L('দাম কমেছে','Dropped'),L(_asBn(dr.length)+'টি',dr.length+''),dr.length?'bad':''],[L('সম্ভাব্য বিক্রি (কমা দামে)','Potential sales'),fmt(pot)]])}
    <div class="toolbar">${asTabs([['all',L('সব','All')],['drop',L('জানানো বাকি','To notify')],['wait',L('অপেক্ষায়','Waiting')],['sent',L('জানানো হয়েছে','Notified')]],st.f,'pd3Set')}<input type="search" placeholder="🔍 ${L('পণ্য, নাম বা ফোন...','Product, name or phone...')}" value="${E(st.q)}" oninput="pd3Q(this.value)" aria-label="${L('খুঁজুন','Search')}"><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="pd3Tpl()">✏️ ${L('বার্তা','Text')}</button></div>
    <div id="pd3Body"></div>`;
    body();
  }
  const p=_asPages.find(x=>x.id==='pricealert');if(p)p.render=render;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
