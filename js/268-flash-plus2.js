/* ══ ফ্ল্যাশ সেল প্লাস ২ (v244): হিরো (সময়ের রিং, কাউন্টডাউন), টাইল, লাইভ সেল-দাম ও মার্জিন প্রিভিউ, সারি ক্লিকে বাছাই, সব বাছুন/মুছুন, চলাকালীন প্রতি পণ্যের বিক্রি ও স্টক, মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const M=v=>E(fmt(Math.round(v)).replace(/\.\d+$/,''));
  const CK='ss_flash',HK='ss_fl_hist';
  const pctNow=()=>Math.min(90,Math.max(0,+(($('flPct')||{}).value)||0));
  const after=(p,pct)=>Math.max(1,Math.round(p.price*(100-pct)/100));
  function sold(from){const m={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled')return;const t=new Date(s.time||s.date).getTime();if(t<from)return;(s.items||[]).forEach(i=>{const e=m[i.name]||(m[i.name]={q:0,r:0,d:0});const q=+i.qty||0;e.q+=q;e.r+=q*(+i.price||0);});});return m;}
  const tile=(cls,l,v,s)=>`<div class="fly-t ${cls||''}"><small>${l}</small><b data-no-i18n>${v}</b><span>${s||'&nbsp;'}</span></div>`;
  function hero(box,o){
    const old=box.querySelector('.fly-hero');if(old)old.remove();
    const h=document.createElement('div');h.className='fly-hero '+o.cls;
    h.innerHTML=`<div class="fly-main"><div class="fly-ring" style="--p:${o.ring}"><span>${o.icon}</span></div><div class="fly-tx"><span class="fly-pill">${o.pill}</span><div class="fly-big">${o.big}</div><div class="fly-act" id="fly-act"></div></div></div><div class="fly-tiles" id="fly-tiles">${o.tiles}</div>`;
    box.insertAdjacentElement('afterbegin',h);return h;
  }
  /* ── সেটআপ মোড ── */
  function setupStats(){
    const pct=pctNow(),sel=[..._fl.sel].map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);
    const avail=DB.products.filter(p=>p.active!==false&&p.stock>0&&!p.flashOrig).length;
    const stockVal=sel.reduce((a,p)=>a+p.price*p.stock,0),cut=sel.reduce((a,p)=>a+(p.price-after(p,pct))*p.stock,0);
    const hs=_asLS(HK,[]),best=hs.slice().sort((a,b)=>b.r-a.r)[0];
    return {pct,sel,avail,stockVal,cut,best,hs};
  }
  function setupTiles(S){
    return tile('',L('সেলে দেওয়া যায় এমন পণ্য','Available products'),N(S.avail),L('স্টকে আছে','in stock'))
     +tile(S.sel.length?'':'na',L('বাছা পণ্য','Selected'),N(S.sel.length),L('স্টক মূল্য ','stock value ')+M(S.stockVal))
     +tile(S.sel.length&&S.cut>0?'warn':'na',L('পুরো স্টক বিক্রি হলে ছাড়','Discount if all sold'),M(S.cut),N(S.pct)+'% '+L('হিসাবে','at'))
     +tile(S.best?'':'na',L('সেরা আগের সেল','Best past sale'),S.best?M(S.best.r):'—',S.best?N(S.best.q)+L(' পিস · ',' pcs · ')+N(S.best.pct)+'%':L('এখনো সেল হয়নি','no sale yet'));
  }
  function refreshSetup(){
    const box=$('as-flashsale');if(!box||!box.querySelector('.fly-hero.idle'))return;
    const S=setupStats(),t=$('fly-tiles');if(t)t.innerHTML=setupTiles(S);
    const b=box.querySelector('.fly-big');if(b)b.innerHTML=bigIdle(S);
    const pct=S.pct;
    box.querySelectorAll('tbody tr[data-fid]').forEach(tr=>{
      const p=DB.products.find(x=>x.id===tr.dataset.fid);if(!p)return;const np=after(p,pct),c=+p.cost||0;
      let m='';if(c>0){const mg=(np-c)/np*100;m=mg<0?`<i class="fly-m bad">⛔ ${L('লোকসান','loss')}</i>`:mg<5?`<i class="fly-m warn">⚠ ${N(Math.round(mg))}%</i>`:`<i class="fly-m ok">${N(Math.round(mg))}%</i>`;}
      const td=tr.querySelector('.fly-np');if(td)td.innerHTML=`<b data-no-i18n>${M(np)}</b> ${m}`;
      tr.classList.toggle('fly-on',_fl.sel.has(p.id));
    });
  }
  const bigIdle=S=>S.sel.length?`<b data-no-i18n>${N(S.sel.length)}</b> ${L('টি পণ্য বাছা হয়েছে — ছাড় ও সময় ঠিক করে শুরু করুন','products selected — set discount and time, then start')}`:L('কোনো সেল চলছে না। নিচ থেকে পণ্য বাছুন বা দ্রুত বাছাই চাপুন।','No sale running. Pick products below or use quick select.');
  function setupMode(box){
    const S=setupStats();
    hero(box,{cls:'idle',icon:'⚡',ring:S.sel.length&&S.avail?Math.round(S.sel.length/S.avail*100):0,pill:L('সেল বন্ধ','No sale'),big:bigIdle(S),tiles:setupTiles(S)});
    const act=$('fly-act');
    if(act)act.innerHTML=`<button class="btn btn-ghost btn-sm" onclick="flyAll()">☑ ${L('দেখানো সব বাছুন','Select shown')}</button><button class="btn btn-ghost btn-sm" onclick="flyClr()">✕ ${L('বাছাই মুছুন','Clear')}</button>`;
    const tb=box.querySelector('table.as-tbl');if(!tb)return;
    const hr=tb.querySelector('thead tr');if(hr){const th=document.createElement('th');th.textContent=L('সেল দাম ও মার্জিন','Sale price & margin');hr.appendChild(th);}
    const rows=[...tb.querySelectorAll('tbody tr')];
    rows.forEach(tr=>{
      const cb=tr.querySelector('input[type=checkbox]');if(!cb)return;
      const m=(cb.getAttribute('onchange')||'').match(/flTog\('([^']*)'/);if(!m)return;
      const p=DB.products.find(x=>E(x.id)===m[1]||x.id===m[1]);if(!p)return;tr.dataset.fid=p.id;tr.classList.add('fly-row');
      const td=document.createElement('td');td.className='fly-np';td.setAttribute('data-l',L('সেল দাম','Sale price'));tr.appendChild(td);
      tr.addEventListener('click',e=>{if(e.target.closest('input,button,a'))return;cb.checked=!cb.checked;cb.dispatchEvent(new Event('change',{bubbles:true}));});
    });
    refreshSetup();
    const pi=$('flPct');if(pi)pi.addEventListener('input',refreshSetup);
  }
  window.flyAll=function(){document.querySelectorAll('#as-flashsale tbody tr[data-fid]').forEach(tr=>{_fl.sel.add(tr.dataset.fid);const c=tr.querySelector('input[type=checkbox]');if(c)c.checked=true;});const c=$('flCnt');if(c)c.textContent=N(_fl.sel.size)+L('টি বাছা হয়েছে',' selected');try{fl5Prev();}catch(e){}refreshSetup();};
  window.flyClr=function(){_fl.sel.clear();document.querySelectorAll('#as-flashsale tbody input[type=checkbox]').forEach(c=>c.checked=false);const c=$('flCnt');if(c)c.textContent=N(0)+L('টি বাছা হয়েছে',' selected');try{fl5Prev();}catch(e){}refreshSetup();};
  const oTog=window.flTog;window.flTog=function(){const r=oTog.apply(this,arguments);try{refreshSetup();}catch(e){}return r;};
  /* ── চলমান মোড ── */
  function runMode(box){
    const c=_spLS(CK,{on:false});if(!c.on)return;
    const P=DB.products.filter(p=>p.flashOrig),s=sold(c.start);
    const rows=P.map(p=>({p,q:(s[p.name]||{}).q||0,r:(s[p.name]||{}).r||0}));
    const tq=rows.reduce((a,x)=>a+x.q,0),tr=rows.reduce((a,x)=>a+x.r,0),given=rows.reduce((a,x)=>a+x.q*Math.max(0,x.p.flashOrig.price-x.p.price),0);
    const el=Math.min(1,(Date.now()-c.start)/Math.max(1,c.end-c.start)),left=Math.max(0,c.end-Date.now()),low=left<36e5;
    const stockLeft=P.reduce((a,p)=>a+(+p.stock||0),0),outN=P.filter(p=>!(p.stock>0)).length;
    const old=box.querySelector('.pf-hero');if(old)old.remove();
    hero(box,{cls:low?'warn':'live',icon:'⚡',ring:Math.round(el*100),pill:'⚡ '+L('সেল চলছে — ','Live — ')+N(c.pct)+'% '+L('ছাড়','off'),
      big:`${L('বাকি','Left')} <b id="flLeft" data-no-i18n>${typeof _flFmt==='function'?_flFmt(left):''}</b> <small>· ${N(Math.round(el*100))}% ${L('সময় গেছে','elapsed')}</small>`,
      tiles:tile('',L('সেলের পণ্য','Sale products'),N(P.length),L('স্টক বাকি ','stock left ')+N(stockLeft))
        +tile(tq?'':'na',L('বিক্রি (পিস)','Units sold'),N(tq),tq?L('সেল শুরু থেকে','since start'):L('এখনো বিক্রি নেই','none yet'))
        +tile(tr?'':'na',L('সেলের আয়','Sale revenue'),M(tr),L('ছাড় দেওয়া ','discount given ')+M(given))
        +tile(outN?'bad':'na',L('স্টক শেষ','Sold out'),N(outN),outN?L('পণ্যের স্টক শেষ','products out of stock'):L('সব স্টকে আছে','all in stock'))});
    const act=$('fly-act');
    box.querySelectorAll('.fl5-a>button').forEach(b=>act.appendChild(b));
    box.querySelectorAll('.op-form>button').forEach(b=>act.appendChild(b));
    box.querySelectorAll('.op-form').forEach(f=>{if(!f.children.length)f.remove();});
    const tb=box.querySelector('table.as-tbl');if(!tb)return;tb.classList.add('fly-run');
    const hr=tb.querySelector('thead tr');if(hr)[L('ছাড়','Off'),L('বিক্রি','Sold'),L('স্টক','Stock')].forEach(t=>{const th=document.createElement('th');th.textContent=t;hr.appendChild(th);});
    [...tb.querySelectorAll('tbody tr')].forEach((tr,i)=>{
      const x=rows[i];if(!x)return;const p=x.p,off=p.flashOrig.price?Math.round((1-p.price/p.flashOrig.price)*100):0;
      tr.classList.add('fly-row');if(!(p.stock>0))tr.classList.add('fly-out');else if(p.stock<=3)tr.classList.add('fly-low');
      const add=(l,h)=>{const td=document.createElement('td');td.setAttribute('data-l',l);td.innerHTML=h;tr.appendChild(td);};
      add(L('ছাড়','Off'),`<i class="fly-m ok" data-no-i18n>−${N(off)}%</i>`);
      add(L('বিক্রি','Sold'),x.q?`<b data-no-i18n>${N(x.q)}</b> <small>${M(x.r)}</small>`:'<small>—</small>');
      add(L('স্টক','Stock'),p.stock>0?`<span data-no-i18n>${N(p.stock)}</span>${p.stock<=3?` <i class="fly-m warn">${L('কম','low')}</i>`:''}`:`<i class="fly-m bad">${L('শেষ','out')}</i>`);
    });
  }
  /* ── ইতিহাস ── */
  function hist(box){
    const h=box.querySelector('#fl5h');if(!h)return;h.classList.add('fly-h');
    const hs=_asLS(HK,[]),mx=Math.max(1,...hs.slice(0,6).map(x=>x.r)),best=hs.slice(0,6).reduce((a,x)=>x.r>a?x.r:a,0);
    h.querySelectorAll('tbody tr').forEach((tr,i)=>{const x=hs[i];if(!x)return;const td=tr.querySelector('td:last-child');if(!td)return;
      td.insertAdjacentHTML('beforeend',`<span class="fly-bar"><i style="width:${Math.round(x.r/mx*100)}%"></i></span>${x.r===best&&x.r>0?`<span class="fly-best">🏆 ${L('সেরা','best')}</span>`:''}`);});
  }
  const p=_asPages.find(x=>x.id==='flashsale');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('fly-pg');const r=o.apply(this,arguments);
    try{box.classList.add('fly-pg');const c=_spLS(CK,{on:false});c.on?runMode(box):setupMode(box);hist(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},900);
})();
