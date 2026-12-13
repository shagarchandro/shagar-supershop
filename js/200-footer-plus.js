// ══════════════════════════════════════
//  🦶 ফুটার v173: প্রতিশ্রুতি স্ট্রিপ, অফারের খবর (সাবস্ক্রাইব), স্টোর শেয়ার + অ্যাডমিন সাবস্ক্রাইবার পেজ
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const K='ss_offer_subs';
  const ls=()=>{try{return JSON.parse(localStorage.getItem(K))||[];}catch(e){return [];}};
  const sv=a=>{try{localStorage.setItem(K,JSON.stringify(a));}catch(e){}};
  const E=s=>_esc(String(s==null?'':s));
  function trust(){
    let ff=0,minC=null;try{ff=sfFreeFrom();const a=sfAreas().map(x=>+x.charge||0);minC=a.length?Math.min(...a):null;}catch(e){}
    const cod=(typeof PAY_METHODS!=='undefined'?PAY_METHODS:[]).some(m=>m.id==='COD');
    const ph=((DB.settings||{}).phone||'').trim();
    return [
      ['🛡️',L('আসল ও তাজা পণ্য','Genuine & fresh'),L('বাছাই করা মানসম্মত পণ্য','Quality-checked products')],
      ['🚚',L('দ্রুত ডেলিভারি','Fast delivery'),ff>0?L(`${fmt(ff)}+ অর্ডারে ফ্রি`,`Free over ${fmt(ff)}`):(minC!=null?L(`${fmt(minC)} থেকে`,`From ${fmt(minC)}`):L('বাসায় পৌঁছে দিই','Home delivery'))],
      ['💵',cod?L('ক্যাশ অন ডেলিভারি','Cash on delivery'):L('সহজ পেমেন্ট','Easy payment'),cod?L('পণ্য হাতে পেয়ে টাকা দিন','Pay when you receive'):L('বিকাশ / নগদ','bKash / Nagad')],
      ['📞',L('সহায়তা','Support'),ph||L('আমাদের সাথে কথা বলুন','Talk to us')]
    ];
  }
  function render(){
    const f=document.getElementById('siteFooter');if(!f) return;
    const main=f.querySelector('.footer-main');if(!main) return;
    let t=document.getElementById('ft8');
    if(!t){t=document.createElement('div');t.id='ft8';t.className='ft8';main.insertAdjacentElement('afterbegin',t);}
    t.innerHTML=`<div class="ft8-in"><div class="ft8-trust">${trust().map(([i,a,b])=>`<div class="ft8-t"><span aria-hidden="true">${i}</span><div><b data-no-i18n>${a}</b><small data-no-i18n>${E(b)}</small></div></div>`).join('')}</div>
    <form class="ft8-sub" onsubmit="ft8Sub(event)"><div><b data-no-i18n>🎁 ${L('অফারের খবর আগে পান','Get offers first')}</b><small data-no-i18n>${L('ফোন নম্বর দিন, নতুন অফার ও ছাড়ের কথা জানাব','Share your number for new offers and discounts')}</small></div>
    <div class="ft8-f"><input id="ft8P" type="tel" inputmode="numeric" maxlength="14" placeholder="01XXXXXXXXX" aria-label="${L('ফোন নম্বর','Phone number')}" required><button type="submit">${L('জানান','Notify me')}</button></div></form></div>`;
    // শেয়ার বাটন
    const soc=document.getElementById('footerSocial');
    if(soc&&!document.getElementById('ft8Sh')){const b=document.createElement('button');b.type='button';b.id='ft8Sh';b.className='ft8-sh';b.onclick=ft8Share;b.innerHTML='🔗 '+L('স্টোর শেয়ার করুন','Share store');soc.insertAdjacentElement('afterend',b);}
  }
  window.ft8Sub=function(e){
    e.preventDefault();
    const raw=(document.getElementById('ft8P').value||'').replace(/\D/g,'');
    const m=raw.match(/(?:88)?(01[3-9]\d{8})$/);
    if(!m){toast(L('সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)','Enter a valid mobile number'),'warn');return;}
    const a=ls();
    if(a.some(x=>x.phone===m[1])){toast(L('এই নম্বর আগেই যুক্ত আছে ✅','This number is already subscribed ✅'),'info');return;}
    a.push({phone:m[1],at:new Date().toISOString()});sv(a);
    document.getElementById('ft8P').value='';
    toast(L('ধন্যবাদ! অফার এলে জানাব 🎁','Thanks! We will tell you about offers 🎁'),'success');
  };
  window.ft8Share=function(){
    const u=location.href.split('#')[0],t=((DB.settings||{}).name||'SuperShop');
    if(navigator.share){navigator.share({title:t,url:u}).catch(()=>{});return;}
    try{navigator.clipboard.writeText(u).then(()=>toast(L('লিংক কপি হয়েছে ✅','Link copied ✅'),'success'),()=>toast(u,'info'));}catch(e){toast(u,'info');}
  };
  // ── অ্যাডমিন পেজ ──
  window.fs8Del=function(p){confirm2(L('এই সাবস্ক্রাইবার মুছবেন?','Remove this subscriber?'),()=>{sv(ls().filter(x=>x.phone!==p));asRender('offersubs');});};
  window.fs8Wa=function(p){
    const msg=`🎁 *${(DB.settings||{}).name||'SuperShop'}*\n${L('আসসালামু আলাইকুম! আমাদের নতুন অফার ও ছাড় চলছে। দোকানে বা অনলাইনে ঘুরে যান।','Hello! New offers and discounts are on. Visit us in store or online.')}`;
    window.open(`https://wa.me/${waNumber(p)}?text=${encodeURIComponent(msg)}`,'_blank');
  };
  window.fs8Exp=function(){const a=ls();if(!a.length){toast(L('কোনো সাবস্ক্রাইবার নেই','No subscribers'),'info');return;}asExport('csv','offer-subscribers','Subscribers',[[L('ফোন','Phone'),L('তারিখ','Date')],...a.map(x=>[x.phone,x.at.slice(0,10)])]);};
  function page(box){
    const a=ls().slice().reverse(),known=new Set((DB.customers||[]).map(c=>String(c.phone||'').replace(/\D/g,'').slice(-11)));
    const nw=a.filter(x=>!known.has(x.phone)).length,w7=a.filter(x=>Date.now()-new Date(x.at).getTime()<7*864e5).length;
    box.innerHTML=asCards([[L('মোট সাবস্ক্রাইবার','Subscribers'),a.length],[L('গত ৭ দিনে','Last 7 days'),w7,w7?'good':''],[L('নতুন (কাস্টমার নন)','Not customers yet'),nw]])+
    `<div class="op-form" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn btn-ghost btn-sm" onclick="fs8Exp()">⬇️ CSV</button><span style="font-size:12px;color:var(--text2)">${L('স্টোরফ্রন্টের ফুটারে "অফারের খবর" বক্স থেকে নম্বর জমা হয়। WhatsApp বার্তা আপনাকে Send চাপতে হবে।','Numbers are collected from the storefront footer. You press Send on each WhatsApp message.')}</span></div>`+
    (a.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('ফোন','Phone')}</th><th>${L('তারিখ','Date')}</th><th>${L('ধরন','Type')}</th><th></th></tr></thead><tbody>${a.map(x=>`<tr><td data-l="${L('ফোন','Phone')}" data-no-i18n>${E(x.phone)}</td><td data-l="${L('তারিখ','Date')}" data-no-i18n>${x.at.slice(0,10)}</td><td data-l="${L('ধরন','Type')}" data-no-i18n>${known.has(x.phone)?L('কাস্টমার','Customer'):L('নতুন','New')}</td><td><button class="btn btn-ghost btn-sm" onclick="fs8Wa('${x.phone}')">💬 ${L('অফার পাঠান','Send offer')}</button> <button class="btn btn-ghost btn-sm" onclick="fs8Del('${x.phone}')" aria-label="${L('মুছুন','Delete')}">🗑️</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="as-empty">${L('এখনও কেউ সাবস্ক্রাইব করেনি। ফুটারের "অফারের খবর" বক্সে ক্রেতারা নম্বর দিলে এখানে আসবে।','No subscribers yet. Numbers entered in the footer offer box will appear here.')}</div>`);
  }
  asReg({id:'offersubs',icon:'🎁',label:'অফার সাবস্ক্রাইবার',title:'অফার সাবস্ক্রাইবার',sub:'ফুটার থেকে নম্বর দেওয়া ক্রেতাদের তালিকা — অফার পাঠান ও এক্সপোর্ট করুন',after:'coupons',render:page});
  const o=window.renderShop;
  if(typeof o==='function') window.renderShop=function(){const r=o.apply(this,arguments);try{render();}catch(e){console.error(e);}return r;};
  setTimeout(render,900);window.addEventListener('load',()=>setTimeout(render,700));
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
