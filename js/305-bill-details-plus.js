/* ══ POS বিলের বিবরণ প্লাস ২ (v282): হেডারে লাইভ মোট, খালি বিলে দ্রুত-শুরু (স্ক্যান/রিপিট/হোল্ড/জনপ্রিয় পণ্য), লাভ-কার্ড ভাঁজ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  let pop=null,popAt=0;
  function popular(){
    if(pop&&Date.now()-popAt<60000)return pop;
    const cut=Date.now()-60*864e5,c={};
    (DB.sales||[]).forEach(s=>{if(new Date(s.time||s.date||0).getTime()<cut)return;(s.items||[]).forEach(i=>{if(i.productId)c[i.productId]=(c[i.productId]||0)+(+i.qty||1);});});
    const pm={};(DB.products||[]).forEach(p=>{pm[p.id]=p;});
    let ids=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(id=>pm[id]&&pm[id].stock>0&&pm[id].active!==false);
    if(ids.length<6)(DB.products||[]).filter(p=>p.stock>0&&p.active!==false&&!ids.includes(p.id)).slice(0,6-ids.length).forEach(p=>ids.push(p.id));
    pop=ids.slice(0,6).map(id=>pm[id]);popAt=Date.now();return pop;
  }
  function heldN(){try{return (JSON.parse(localStorage.getItem('ss_held_bills')||'[]')||[]).length;}catch(e){return 0;}}
  function empty(){
    const box=document.getElementById('posBillItems');if(!box||(typeof posBill!=='undefined'&&posBill.length))return;
    if(box.querySelector('.bdz-e'))return;
    const hn=(()=>{const el=document.getElementById('heldCount');return el?(+el.textContent||0):heldN();})();
    const hasLast=(DB.sales||[]).some(s=>s.type==='offline'&&s.items&&s.items.length);
    const pp=popular();
    box.innerHTML=`<div class="bdz-e"><div class="bdz-eh"><span aria-hidden="true">🛍️</span><div><b>${L('নতুন বিল শুরু করুন','Start a new bill')}</b><small>${L('পণ্য ক্লিক করুন, খুঁজুন বা স্ক্যান করুন','Tap a product, search, or scan')}</small></div></div>
      <div class="bdz-ea"><button type="button" onclick="openScanner()"><span>📷</span>${L('স্ক্যান','Scan')}</button><button type="button" ${hasLast?'':'disabled'} onclick="repeatLastSale()"><span>🔁</span>${L('আগের বিল','Repeat last')}</button><button type="button" onclick="showHeldBills()"><span>⏸️</span>${L('হোল্ড','Held')}${hn?` <i>${N(hn)}</i>`:''}</button></div>
      ${pp.length?`<div class="bdz-ep"><small>${L('জনপ্রিয় পণ্য — এক ট্যাপে যোগ','Popular — tap to add')}</small><div>${pp.map(p=>`<button type="button" onclick="addToPOS('${E(p.id)}')" data-no-i18n><span>${p.icon||'📦'}</span>${E(p.name)}</button>`).join('')}</div></div>`:''}</div>`;
  }
  function head(){
    const h=document.getElementById('blMeta');if(!h)return;
    let t=h.querySelector('.bdz-tot');if(!t){t=document.createElement('b');t.className='bdz-tot';t.setAttribute('data-no-i18n','');t.setAttribute('aria-live','polite');h.appendChild(t);}
    const pt=document.getElementById('posTotal'),has=typeof posBill!=='undefined'&&posBill.length;
    t.textContent=has&&pt?pt.textContent.trim():'';t.style.display=has?'':'none';
  }
  function fold(){
    const b=document.getElementById('pos5');if(!b)return;
    const r=b.querySelector('.pos5-row');if(!r)return;
    r.classList.add('bdz-pr');r.setAttribute('role','button');r.tabIndex=0;r.setAttribute('aria-expanded',b.classList.contains('bdz-open'));
    if(b.dataset.bdz)return;b.dataset.bdz='1';
    const tg=()=>{const o=!b.classList.contains('bdz-open');b.classList.toggle('bdz-open',o);const rr=b.querySelector('.bdz-pr');rr&&rr.setAttribute('aria-expanded',o);try{localStorage.setItem('ss_bdz_p',o?'1':'0');}catch(e){}};
    b.addEventListener('click',e=>{if(e.target.closest('.bdz-pr'))tg();});
    b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.classList.contains('bdz-pr')){e.preventDefault();tg();}});
    if(localStorage.getItem('ss_bdz_p')==='1'){b.classList.add('bdz-open');r.setAttribute('aria-expanded','true');}
  }
  function after(){try{empty();head();}catch(e){console.error(e);}}
  const ub=window.updatePosBill;if(typeof ub==='function')window.updatePosBill=function(){const r=ub.apply(this,arguments);after();try{setTimeout(fold,0);}catch(e){}return r;};
  const ut=window.updatePosTotals;if(typeof ut==='function')window.updatePosTotals=function(){const r=ut.apply(this,arguments);try{head();}catch(e){}return r;};
  setTimeout(()=>{try{if(typeof updatePosBill==='function'&&document.getElementById('posBillItems'))updatePosBill();}catch(e){}},900);
})();
