/* ══ অফার সাবস্ক্রাইবার প্লাস ২ (v250): হিরো (কাস্টমারে রূপান্তরের রিং), টাইল, ৬ মাসের বৃদ্ধি, বার্তার টেমপ্লেট ও প্রিভিউ, ফিল্টার ও সার্চ, কার্ড-সারি (অ্যাভাটার, নাম, অর্ডার সংখ্যা, শেষ পাঠানো), একে একে পাঠান ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const SK='ss_offer_subs',TK='ss_offersub_tpl',XK='ss_offersub_sent';
  const subs=()=>{try{return JSON.parse(localStorage.getItem(SK))||[];}catch(e){return [];}};
  const sent=()=>{try{return JSON.parse(localStorage.getItem(XK))||{};}catch(e){return {};}};
  const key=p=>String(p||'').replace(/\D/g,'').slice(-11);
  const shop=()=>(DB.settings&&DB.settings.name)||'SuperShop';
  const defTpl=()=>L('আসসালামু আলাইকুম! {shop}-এ নতুন অফার ও ছাড় চলছে। দোকানে বা অনলাইনে ঘুরে যান।','Hello! New offers and discounts are on at {shop}. Visit us in store or online.');
  const tpl=()=>{let t='';try{t=localStorage.getItem(TK)||'';}catch(e){}return t||defTpl();};
  const msg=()=>'🎁 *'+shop()+'*\n'+tpl().replace(/\{shop\}/g,shop());
  const ago=t=>{const d=Math.floor((Date.now()-new Date(t))/864e5);return d<=0?L('আজ','today'):N(d)+L(' দিন আগে',' d ago');};
  const tile=(c,l,v,s)=>`<div class="ofy-t ${c||''}"><small>${l}</small><b data-no-i18n>${v}</b><span data-no-i18n>${s||'&nbsp;'}</span></div>`;
  const st={f:'all',q:''};
  function data(){
    const a=subs().slice().reverse(),S=sent(),C={};
    (DB.customers||[]).forEach(c=>{const k=key(c.phone);if(k)C[k]=c;});
    const oc={};(DB.orders||[]).forEach(o=>{const k=key(o.custPhone||o.phone);if(k)oc[k]=(oc[k]||0)+1;});
    const rows=a.map(x=>({x,k:key(x.phone),c:C[key(x.phone)],n:oc[key(x.phone)]||0,s:S[x.phone]}));
    const cust=rows.filter(r=>r.c||r.n).length,now=Date.now();
    const w7=rows.filter(r=>now-new Date(r.x.at)<7*864e5).length,p7=rows.filter(r=>{const d=now-new Date(r.x.at);return d>=7*864e5&&d<14*864e5;}).length;
    const mo=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const k=d.toISOString().slice(0,7);mo.push({k,l:d.toLocaleDateString(en()?'en-GB':'bn-BD',{month:'short'}),n:rows.filter(r=>String(r.x.at).slice(0,7)===k).length});}
    return {rows,cust,fresh:rows.length-cust,w7,p7,mo,unsent:rows.filter(r=>!r.s).length,ring:rows.length?Math.round(cust/rows.length*100):0};
  }
  window.ofyF=function(f){st.f=f;asRender('offersubs');};
  window.ofyQ=function(v){st.q=String(v||'').toLowerCase();document.querySelectorAll('#as-offersubs .ofy-row').forEach(r=>{r.style.display=!st.q||r.innerText.toLowerCase().includes(st.q)?'':'none';});};
  window.ofySend=function(p){const S=sent();S[p]=new Date().toISOString();try{localStorage.setItem(XK,JSON.stringify(S));}catch(e){}window.open('https://wa.me/'+waNumber(p)+'?text='+encodeURIComponent(msg()),'_blank');asRender('offersubs');};
  window.ofyCopy=function(){const t=subs().map(x=>x.phone).join('\n');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(L('নম্বর কপি হয়েছে ✅','Numbers copied ✅'),'success')).catch(()=>openModal(L('নম্বর','Numbers'),'<textarea readonly style="width:100%;height:160px">'+E(t)+'</textarea>',''));};
  window.ofyTpl=function(){
    openModal(L('অফারের বার্তা','Offer message'),`<div class="form-group"><label>${L('বার্তা ({shop} = দোকানের নাম)','Message ({shop} = shop name)')}</label><textarea id="ofyT" style="width:100%;height:120px">${E(tpl())}</textarea></div><div class="ofy-bub" id="ofyTP"></div>`,
      `<button class="btn btn-ghost" onclick="ofyTplReset()">${L('আগের মতো','Reset')}</button><button class="btn btn-primary" onclick="ofyTplSave()">${L('সেভ করুন','Save')}</button>`);
    const t=$('ofyT'),pv=()=>{$('ofyTP').textContent=('🎁 '+shop()+'\n'+t.value.replace(/\{shop\}/g,shop()));};t.addEventListener('input',pv);pv();
  };
  window.ofyTplSave=function(){const v=($('ofyT').value||'').trim();try{localStorage.setItem(TK,v);}catch(e){}closeModal();toast(L('বার্তা সেভ হয়েছে ✅','Message saved ✅'),'success');asRender('offersubs');};
  window.ofyTplReset=function(){try{localStorage.removeItem(TK);}catch(e){}closeModal();asRender('offersubs');};
  window.ofyQueue=function(){
    const D=data(),q=D.rows.filter(r=>!r.s);if(!q.length){toast(L('সবাইকে পাঠানো হয়েছে','Everyone already got it'),'info');return;}
    let i=0;const go=()=>{const r=q[i];openModal(L('একে একে পাঠান','Send one by one'),`<p style="margin:0 0 8px"><b data-no-i18n>${N(i+1)}/${N(q.length)}</b> · <span data-no-i18n>${E(r.x.phone)}</span></p><div class="ofy-bub" data-no-i18n>${E(msg())}</div>`,`<button class="btn btn-ghost" onclick="closeModal();asRender('offersubs')">${L('বন্ধ','Close')}</button><button class="btn btn-ghost" onclick="ofyNext()">${L('বাদ দিন','Skip')}</button><button class="btn btn-primary" onclick="ofyDo()">💬 ${L('পাঠান','Send')}</button>`);};
    window.ofyNext=()=>{i++;if(i>=q.length){closeModal();asRender('offersubs');return;}go();};
    window.ofyDo=()=>{const S=sent();S[q[i].x.phone]=new Date().toISOString();try{localStorage.setItem(XK,JSON.stringify(S));}catch(e){}window.open('https://wa.me/'+waNumber(q[i].x.phone)+'?text='+encodeURIComponent(msg()),'_blank');window.ofyNext();};
    go();
  };
  function page(box){
    const D=data(),pill='🎁 '+L(N(D.rows.length)+' জন সাবস্ক্রাইবার',D.rows.length+' subscribers');
    const cls=D.rows.length?(D.unsent?'warn':'ok'):'idle';
    const big=!D.rows.length?L('ফুটারের "অফারের খবর" বক্সে ক্রেতারা নম্বর দিলে এখানে আসবে।','Numbers entered in the footer offer box appear here.'):D.fresh?L(N(D.fresh)+' জন এখনো কাস্টমার নন — অফার পাঠিয়ে প্রথম অর্ডারে আনুন।',D.fresh+' are not customers yet — send an offer to bring them in.'):L('সবাই আপনার কাস্টমার 🎉','Everyone is already a customer 🎉');
    const f=st.f,list=D.rows.filter(r=>f==='all'||(f==='new'?!(r.c||r.n):f==='cust'?(r.c||r.n):!r.s));
    const mx=Math.max(1,...D.mo.map(m=>m.n));
    const tab=(k,l,n)=>`<button class="${f===k?'on':''}" onclick="ofyF('${k}')">${l} <b class="ofy-n" data-no-i18n>${N(n)}</b></button>`;
    box.classList.add('ofy-pg');
    box.innerHTML=`<div class="ofy-hero ${cls}"><div class="ofy-main"><div class="ofy-ring" style="--p:${D.ring}"><span>🎁</span></div><div class="ofy-tx"><span class="ofy-pill">${pill}</span><div class="ofy-big">${big}</div>
      <div class="ofy-act"><button class="btn btn-primary btn-sm" onclick="ofyQueue()" ${D.unsent?'':'disabled'}>💬 ${L('সবাইকে একে একে পাঠান','Send to all')} (${N(D.unsent)})</button><button class="btn btn-ghost btn-sm" onclick="ofyTpl()">✏️ ${L('বার্তা বদলান','Edit message')}</button><button class="btn btn-ghost btn-sm" onclick="ofyCopy()">📋 ${L('নম্বর কপি','Copy numbers')}</button><button class="btn btn-ghost btn-sm" onclick="fs8Exp()">⬇️ CSV</button></div></div></div>
      <div class="ofy-tiles">${tile('',L('মোট সাবস্ক্রাইবার','Subscribers'),N(D.rows.length),L('কাস্টমার ','customers ')+N(D.cust))
        +tile(D.w7?'':'na',L('গত ৭ দিনে নতুন','New, last 7 days'),N(D.w7),D.p7?L('আগের ৭ দিনে ','prev 7 days ')+N(D.p7):L('আগের সপ্তাহে কেউ নয়','none the week before'))
        +tile(D.fresh?'warn':'na',L('কাস্টমার নন','Not customers yet'),N(D.fresh),L('অফারে আনার সুযোগ','chance to convert'))
        +tile(D.unsent?'warn':'na',L('অফার পাঠানো হয়নি','Not sent yet'),N(D.unsent),L('পাঠানো হয়েছে ','sent ')+N(D.rows.length-D.unsent))}</div></div>
    <div class="ofy-two"><div class="ofy-card"><h4>📈 ${L('৬ মাসের সাবস্ক্রাইবার বৃদ্ধি','Subscribers per month')}</h4><div class="ofy-tr">${D.mo.map(m=>`<div title="${m.k}: ${m.n}"><b data-no-i18n>${m.n?N(m.n):''}</b><i style="height:${m.n?Math.max(8,Math.round(m.n/mx*100)):2}%"></i><small>${E(m.l)}</small></div>`).join('')}</div></div>
      <div class="ofy-card"><h4>💬 ${L('ক্রেতা যে বার্তা পাবেন','Message customers get')}</h4><div class="ofy-bub" data-no-i18n>${E(msg())}</div><small class="ofy-hint">${L('স্টোরফ্রন্টের ফুটার থেকে নম্বর জমা হয়। WhatsApp-এ Send আপনাকেই চাপতে হবে।','Numbers come from the storefront footer. You press Send in WhatsApp.')}</small></div></div>
    ${D.rows.length?`<div class="ofy-bar"><div class="sr-tabs">${tab('all',L('সব','All'),D.rows.length)}${tab('new',L('কাস্টমার নন','Not customers'),D.fresh)}${tab('cust',L('কাস্টমার','Customers'),D.cust)}${tab('unsent',L('পাঠানো হয়নি','Not sent'),D.unsent)}</div><input type="search" placeholder="${L('নম্বর বা নাম খুঁজুন…','Search number or name…')}" oninput="ofyQ(this.value)"></div>
    <div class="ofy-list">${list.length?list.map(r=>{const nm=r.c&&r.c.name?r.c.name:'';return `<div class="ofy-row ${r.c||r.n?'c':'n'}"><span class="ofy-av" aria-hidden="true">${nm?E(nm.trim().charAt(0).toUpperCase()):'📱'}</span><div class="ofy-w"><b data-no-i18n>${nm?E(nm):E(r.x.phone)}</b><a href="tel:${E(r.x.phone)}" data-no-i18n>${nm?E(r.x.phone):L('নাম জানা নেই','Name unknown')}</a></div>
      <div class="ofy-chips" data-no-i18n><i class="ofy-c ${r.c||r.n?'ok':'new'}">${r.c||r.n?L('কাস্টমার','Customer')+(r.n?' · '+N(r.n)+L(' অর্ডার',' orders'):''):L('নতুন','New')}</i><i class="ofy-c">📅 ${E(String(r.x.at).slice(0,10))} · ${ago(r.x.at)}</i>${r.s?`<i class="ofy-c ok">✔ ${L('পাঠানো ','sent ')}${ago(r.s)}</i>`:''}</div>
      <div class="ofy-btns"><button class="btn btn-ghost btn-sm" onclick="ofySend('${E(r.x.phone)}')">💬 ${L('অফার পাঠান','Send offer')}</button><button class="btn btn-ghost btn-sm" onclick="fs8Del('${E(r.x.phone)}')" aria-label="${L('মুছুন','Delete')}">🗑️</button></div></div>`;}).join(''):`<div class="sr-empty">${L('এই ফিল্টারে কেউ নেই।','No one in this filter.')}</div>`}</div>`:`<div class="as-empty">${L('এখনও কেউ সাবস্ক্রাইব করেনি। ফুটারের "অফারের খবর" বক্সে ক্রেতারা নম্বর দিলে এখানে আসবে।','No subscribers yet. Numbers entered in the footer offer box will appear here.')}</div>`}`;
  }
  const p=_asPages.find(x=>x.id==='offersubs');if(p)p.render=page;
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
