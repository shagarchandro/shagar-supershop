/* ══ পণ্য ব্যবস্থাপনা ও ক্যাটাগরি প্লাস (v284): স্মার্ট-ফিল্টার ভাঁজ, কম্প্যাক্ট সারি, ক্যাটাগরির চার্ট ভাঁজ ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}};
  const set=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
  const txt=el=>(el&&el.textContent||'').replace(/\s+/g,' ').trim();

  /* ── পণ্য পেজ ── */
  function activeFilter(pg){
    return !!(pg.querySelector('#ppFlags [aria-pressed="true"],#ppFlags .on,#ppFlags .active')||pg.querySelector('#pm5>:nth-child(2) .on,#pm5>:nth-child(2) .active,#pm5>:nth-child(2) [aria-pressed="true"]'));
  }
  function summary(pg){
    const bs=[...pg.querySelectorAll('#ppFlags button')].slice(0,4).map(b=>{const n=txt(b.querySelector('b'));const l=txt(b).replace(n,'').trim().replace(/^\S*[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/u,'').trim();return n?`${l} ${n}`:'';}).filter(Boolean);
    return bs.join(' · ');
  }
  function products(){
    const pg=document.getElementById('page-products');if(!pg||!document.getElementById('ppFlags'))return;
    let bar=document.getElementById('pczBar');
    if(!bar){
      bar=document.createElement('div');bar.id='pczBar';bar.className='pcz-bar';
      pg.querySelector('#ppFlags').insertAdjacentElement('beforebegin',bar);
      bar.innerHTML=`<button type="button" class="pcz-tg" id="pczTg" aria-expanded="false" aria-controls="ppFlags"><span aria-hidden="true">🔎</span><b>${L('স্মার্ট ফিল্টার','Smart filters')}</b><em id="pczSum" data-no-i18n></em><i aria-hidden="true">▾</i></button>
        <button type="button" class="pcz-sw" id="pczCmp" role="switch" aria-checked="false" title="${L('সারির উচ্চতা কমান','Tighter rows')}"><span aria-hidden="true">☰</span>${L('কম্প্যাক্ট','Compact')}<u aria-hidden="true"></u></button>`;
      document.getElementById('pczTg').addEventListener('click',()=>{const f=pg.classList.contains('pcz-fold');pg.classList.toggle('pcz-fold',!f);set('ss_pcz_fold',f?'0':'1');sync();});
      document.getElementById('pczCmp').addEventListener('click',()=>{const o=!pg.classList.contains('pcz-cmp');pg.classList.toggle('pcz-cmp',o);set('ss_pcz_cmp',o?'1':'0');sync();});
      pg.classList.toggle('pcz-fold',get('ss_pcz_fold','1')==='1');pg.classList.toggle('pcz-cmp',get('ss_pcz_cmp','0')==='1');
      ['ppFlags','pm5','pp3s'].forEach(id=>{const el=document.getElementById(id);if(el)new MutationObserver(()=>{clearTimeout(products.t);products.t=setTimeout(sync,120);}).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});});
    }
    sync();
  }
  function sync(){
    const pg=document.getElementById('page-products'),tg=document.getElementById('pczTg');if(!pg||!tg)return;
    const act=activeFilter(pg);let folded=pg.classList.contains('pcz-fold');
    if(act&&folded){pg.classList.remove('pcz-fold');folded=false;}
    tg.setAttribute('aria-expanded',String(!folded));
    const sm=document.getElementById('pczSum');if(sm){const s=folded?summary(pg):'';if(sm.textContent!==s)sm.textContent=s;}
    tg.classList.toggle('on',act);
    const cm=document.getElementById('pczCmp');if(cm){const o=pg.classList.contains('pcz-cmp');cm.setAttribute('aria-checked',String(o));}
  }
  /* ── ক্যাটাগরি পেজ ── */
  function cats(){
    const pg=document.getElementById('page-categories'),ct=document.getElementById('ct5');if(!pg||!ct)return;
    let bar=document.getElementById('pczCt');
    if(!bar){
      bar=document.createElement('div');bar.id='pczCt';bar.className='pcz-bar pcz-ctb';
      ct.insertAdjacentElement('beforebegin',bar);
      bar.innerHTML=`<button type="button" class="pcz-tg" id="pczCtTg" aria-expanded="false" aria-controls="ct5"><span aria-hidden="true">⚖️</span><b>${L('স্টক বনাম বিক্রয়ের ভারসাম্য','Stock vs sales balance')}</b><em id="pczCtSum" data-no-i18n></em><i aria-hidden="true">▾</i></button>`;
      document.getElementById('pczCtTg').addEventListener('click',()=>{const f=pg.classList.contains('pcz-ctfold');pg.classList.toggle('pcz-ctfold',!f);set('ss_pcz_ct',f?'0':'1');csync();});
      pg.classList.toggle('pcz-ctfold',get('ss_pcz_ct','1')==='1');
      new MutationObserver(()=>{clearTimeout(cats.t);cats.t=setTimeout(csync,150);}).observe(ct,{childList:true,subtree:true});
    }
    csync();
  }
  function csync(){
    const pg=document.getElementById('page-categories'),ct=document.getElementById('ct5'),tg=document.getElementById('pczCtTg');if(!pg||!ct||!tg)return;
    const folded=pg.classList.contains('pcz-ctfold');tg.setAttribute('aria-expanded',String(!folded));
    const sm=document.getElementById('pczCtSum');if(sm){let s='';
      const last=[...ct.querySelectorAll('div,p,span')].reverse().find(e=>/৳|\d/.test(e.textContent)&&e.children.length<3&&/আটক|stuck|locked/i.test(e.textContent));
      if(last)s=txt(last).replace(/^\S*[\u{1F300}-\u{1FAFF}]\uFE0F?\s*/u,'');
      if(sm.textContent!==s)sm.textContent=s;}
    pg.querySelector('#pczCt').style.display=ct.children.length?'':'none';
  }
  function run(){try{products();cats();}catch(e){console.error(e);}}
  const o=window.admGo;if(typeof o==='function')window.admGo=function(id){const r=o.apply(this,arguments);setTimeout(run,350);setTimeout(run,1200);return r;};
  setInterval(()=>{if(document.getElementById('page-products')&&!document.getElementById('pczBar')||document.getElementById('ct5')&&!document.getElementById('pczCt'))run();},1500);
  setTimeout(run,900);
})();
