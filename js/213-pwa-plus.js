// v188 — PWA polish: install banner, update notice, app shortcuts
(function(){
  'use strict';
  const L=(bn,en)=>window.LANG==='en'?en:bn;
  const KEY='ss_pwa_dismiss';
  const isWeb=location.protocol.startsWith('http');
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  let ev=null;

  function dismissed(){try{const t=+localStorage.getItem(KEY)||0;return Date.now()-t<7*864e5;}catch(e){return false;}}
  function hide(remember){
    const b=document.getElementById('pwaBanner');if(b)b.remove();
    if(remember){try{localStorage.setItem(KEY,String(Date.now()));}catch(e){}}
  }
  function showBanner(){
    if(document.getElementById('pwaBanner')||standalone()||dismissed()||!ev)return;
    const b=document.createElement('div');b.id='pwaBanner';b.setAttribute('role','region');
    b.setAttribute('aria-label',L('অ্যাপ ইনস্টল','Install app'));
    b.innerHTML='<img src="icons/icon-192.png" alt="" width="40" height="40">'+
      '<div class="pb-t"><b data-no-i18n>'+L('SuperShop অ্যাপ ইনস্টল করুন','Install SuperShop app')+'</b>'+
      '<span data-no-i18n>'+L('হোম স্ক্রিন থেকে দ্রুত খুলুন, অফলাইনেও চলবে','Open fast from home screen, works offline')+'</span></div>'+
      '<button type="button" class="pb-go" data-no-i18n>'+L('ইনস্টল','Install')+'</button>'+
      '<button type="button" class="pb-x" aria-label="'+L('বন্ধ করুন','Close')+'">✕</button>';
    b.querySelector('.pb-go').onclick=()=>{
      hide(false);
      if(typeof window._triggerPWAInstall==='function')window._triggerPWAInstall();
    };
    b.querySelector('.pb-x').onclick=()=>hide(true);
    document.body.appendChild(b);
  }
  window.addEventListener('beforeinstallprompt',e=>{ev=e;setTimeout(showBanner,4000);});
  window.addEventListener('appinstalled',()=>hide(false));

  // update notice
  function updateToast(){
    if(document.getElementById('pwaUpd'))return;
    const d=document.createElement('div');d.id='pwaUpd';d.setAttribute('role','status');
    d.innerHTML='<span data-no-i18n>'+L('🔄 নতুন ভার্সন প্রস্তুত','🔄 New version ready')+'</span>'+
      '<button type="button" class="pb-go" data-no-i18n>'+L('রিলোড','Reload')+'</button>'+
      '<button type="button" class="pb-x" aria-label="'+L('বন্ধ করুন','Close')+'">✕</button>';
    d.querySelector('.pb-go').onclick=()=>location.reload();
    d.querySelector('.pb-x').onclick=()=>d.remove();
    document.body.appendChild(d);
  }
  if(isWeb&&'serviceWorker' in navigator){
    const had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)updateToast();});
    navigator.serviceWorker.ready.then(r=>{
      setInterval(()=>{try{r.update();}catch(e){}},60*60*1000);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{r.update();}catch(e){}}});
    }).catch(()=>{});
  }
  window._pwaShowUpdate=updateToast;

  // shortcuts: ?go=track|cart|pos
  function go(){
    let g='';try{g=new URLSearchParams(location.search).get('go')||'';}catch(e){}
    if(!g)return;
    try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}
    setTimeout(()=>{try{
      if(g==='track'&&typeof openTrackOrder==='function')openTrackOrder();
      else if(g==='cart'&&typeof toggleCart==='function')toggleCart();
      else if(g==='pos'&&typeof isAdmin!=='undefined'&&isAdmin&&typeof admGo==='function')admGo('pos');
      else if(g==='pos'&&typeof showAdminLogin==='function')showAdminLogin();
    }catch(e){console.error(e);}},900);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
