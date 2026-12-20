/* ══ অ্যাকশন বাটন (v269): সারির আইকন বাটনের টুলটিপ, ⋯ মেনুর কীবোর্ড, ড্যাশবোর্ড ব্যাজ, মডাল ফুটার ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const N=v=>String(v).replace(/\d/g,d=>window.LANG==='en'?d:'০১২৩৪৫৬৭৮৯'[d]);

  /* ১. তাৎক্ষণিক টুলটিপ (শুধু মাউসে; টাচে দরকার নেই) */
  const TIP_SEL='td .btn.ui-ic, td .pm-more, td .pp3x-b, .cay-tipme';
  const canHover=window.matchMedia&&matchMedia('(hover:hover)').matches;
  let tip=null,cur=null;
  function tipEl(){
    if(!tip){tip=document.createElement('div');tip.id='cayTip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);}
    return tip;
  }
  function hideTip(){
    if(tip)tip.classList.remove('on');
    if(cur){const t=cur.getAttribute('data-cay-t');if(t!=null){cur.setAttribute('title',t);cur.removeAttribute('data-cay-t');}cur=null;}
  }
  function showTip(b){
    if(cur===b)return;hideTip();
    const t=b.getAttribute('aria-label')||b.getAttribute('title')||b.getAttribute('data-cay-t');
    if(!t||!t.trim())return;
    cur=b;
    if(b.hasAttribute('title')){b.setAttribute('data-cay-t',b.getAttribute('title'));b.removeAttribute('title');}
    const el=tipEl();el.textContent=t;el.classList.remove('on','below');
    const r=b.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
    let top=r.top-h-8,below=false;if(top<6){top=r.bottom+8;below=true;}
    el.style.top=top+'px';el.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';
    el.classList.toggle('below',below);
    requestAnimationFrame(()=>el.classList.add('on'));
  }
  if(canHover){
    document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest(TIP_SEL);if(b)showTip(b);});
    document.addEventListener('pointerout',e=>{const b=e.target.closest&&e.target.closest(TIP_SEL);if(b&&!b.contains(e.relatedTarget))hideTip();});
  }
  document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest(TIP_SEL);if(b&&e.target.matches(':focus-visible'))showTip(b);});
  document.addEventListener('focusout',hideTip);
  document.addEventListener('pointerdown',hideTip,true);
  window.addEventListener('scroll',hideTip,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();});

  /* ২. ⋯ মেনু: aria + কীবোর্ড (↑ ↓ Home End Esc) */
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('.pm-more');if(!b)return;
    b.setAttribute('aria-haspopup','menu');
    setTimeout(()=>{
      const m=b.nextElementSibling,open=!!(m&&m.classList.contains('show'));
      b.setAttribute('aria-expanded',open);
      if(open){m.setAttribute('role','menu');m.querySelectorAll('.btn').forEach(x=>x.setAttribute('role','menuitem'));
        if(e.detail===0){const f=m.querySelector('.btn');if(f)f.focus();}}
    },0);
  });
  document.addEventListener('click',()=>setTimeout(()=>{
    document.querySelectorAll('.pm-more[aria-expanded="true"]').forEach(b=>{const m=b.nextElementSibling;if(!m||!m.classList.contains('show'))b.setAttribute('aria-expanded','false');});
  },0));
  document.addEventListener('keydown',e=>{
    const m=document.querySelector('.pm-menu.show');if(!m)return;
    const items=[...m.querySelectorAll('.btn')].filter(x=>!x.disabled),i=items.indexOf(document.activeElement);
    const trig=m.previousElementSibling;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End'){
      if(!items.length)return;e.preventDefault();
      const n=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?(i+1)%items.length:(i<=0?items.length-1:i-1);
      items[n].focus();
    }else if(e.key==='Escape'){m.classList.remove('show');if(trig&&trig.focus){trig.setAttribute('aria-expanded','false');trig.focus();}}
    else if(e.key==='Tab'){m.classList.remove('show');}
  });
  document.addEventListener('keydown',e=>{
    if((e.key==='ArrowDown')&&document.activeElement&&document.activeElement.classList&&document.activeElement.classList.contains('pm-more')&&!document.querySelector('.pm-menu.show')){e.preventDefault();document.activeElement.click();}
  });

  /* ৩. ড্যাশবোর্ডের দ্রুত বাটনে সংখ্যা-ব্যাজ */
  function badges(){
    const bar=document.querySelector('#page-dashboard .adm-actions');if(!bar||typeof DB==='undefined')return;
    bar.querySelectorAll('.cay-n').forEach(x=>x.remove());
    const put=(k,txt,cls)=>{const b=bar.querySelector(`[data-adm="${k}"]`);if(!b||!txt)return;b.insertAdjacentHTML('beforeend',`<b class="cay-n ${cls||''}" data-no-i18n>${txt}</b>`);};
    const pend=(DB.orders||[]).filter(o=>o.status==='Pending').length;
    put('orders',pend?N(pend):'','warn');
    const due=typeof getDueSales==='function'?getDueSales().reduce((s,x)=>s+(x.dueAmount||0),0):0;
    put('due',due>0?(typeof _money==='function'?_money(due):Math.round(due)):'','warn');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('#page-dashboard .adm-actions button:not([data-adm])');if(!b)return;
    b.classList.add('cay-spin');setTimeout(()=>b.classList.remove('cay-spin'),800);
  });
  ['loadDash','realtimeUpdate'].forEach(n=>{
    const o=window[n];if(typeof o!=='function')return;
    window[n]=function(){const r=o.apply(this,arguments);setTimeout(()=>{try{badges();}catch(e){console.error(e);}},200);return r;};
  });

  /* ৪. মডাল ফুটার: "বন্ধ" বামে, মূল কাজ ডানে */
  function footer(){
    const f=document.getElementById('modalFooter');if(!f)return;
    const bs=[...f.children].filter(x=>x.tagName==='BUTTON');
    f.classList.remove('cay-f');bs.forEach(b=>b.classList.remove('cay-close'));
    if(bs.length<2)return;
    const c=bs.find(b=>/^\s*(closeModal|window\.closeModal)\s*\(\s*\)\s*;?\s*$/.test(b.getAttribute('onclick')||''));
    if(c&&bs.indexOf(c)===0){c.classList.add('cay-close');f.classList.add('cay-f');}
  }
  const om=window.openModal;
  if(typeof om==='function')window.openModal=function(){const r=om.apply(this,arguments);try{footer();}catch(e){console.error(e);}return r;};

  window.addEventListener('load',()=>setTimeout(()=>{try{badges();}catch(e){}},1000));
})();
