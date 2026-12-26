// v333 — storefront navbar polish: shop name on phones, cart bump, search clear button + "/" shortcut,
// compact-on-scroll header (phones), elevation on scroll, accessible labels.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var $=function(i){return document.getElementById(i);};
  var bar=$('topbar');if(!bar)return;
  // labels
  function labels(){
    var set=function(id,t){var e=$(id);if(e){e.setAttribute('aria-label',t);if(!e.getAttribute('title')||e.dataset.nvq)e.setAttribute('title',t);e.dataset.nvq='1';}};
    set('cartBtn',L('কার্ট','Cart'));set('wishlistBtn',L('পছন্দের তালিকা','Wishlist'));set('custLoginBtn',L('লগইন','Login'));
    set('themeBtn',L('থিম পরিবর্তন','Change theme'));set('notifBtn',L('নোটিফিকেশন','Notifications'));set('searchBtn',L('দ্রুত খুঁজুন (Ctrl+K)','Quick search (Ctrl+K)'));
    var cb=document.querySelector('#cartBtn .nl');if(cb)cb.textContent=L('কার্ট','Cart');
    var nb=document.querySelector('#navShop .nl');if(nb)nb.textContent=L('দোকান','Shop');
  }
  var olang=window.toggleLang;
  if(typeof olang==='function')window.toggleLang=function(){var r=olang.apply(this,arguments);setTimeout(labels,60);return r;};
  // bump when the count changes
  var cc=$('cartCount'),last=cc?cc.textContent:'';
  if(cc)try{new MutationObserver(function(){if(cc.textContent!==last){last=cc.textContent;var b=$('cartBtn');if(b){b.classList.remove('nvq-bump');void b.offsetWidth;b.classList.add('nvq-bump');}}}).observe(cc,{childList:true,characterData:true,subtree:true});}catch(e){}
  // search: clear button, "/" focus, Esc
  var si=$('shopSearch'),wrap=document.querySelector('#topbar .store-search');
  if(si&&wrap&&!wrap.querySelector('.nvq-clr')){
    var x=document.createElement('button');x.type='button';x.className='nvq-clr';x.hidden=true;x.setAttribute('aria-label',L('মুছুন','Clear'));x.textContent='✕';
    wrap.insertBefore(x,wrap.querySelector('button:not(.nvq-clr)'));
    var upd=function(){x.hidden=!si.value;};
    si.addEventListener('input',upd);
    x.addEventListener('click',function(){si.value='';upd();try{onStoreSearch();}catch(e){}si.focus();});
    si.addEventListener('keydown',function(e){if(e.key==='Escape'){if(si.value){si.value='';upd();try{onStoreSearch();}catch(x2){}}else si.blur();}});
    document.addEventListener('keydown',function(e){
      if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;
      var t=e.target;if(t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t.isContentEditable))return;
      if(document.body.classList.contains('admin-mode'))return;
      e.preventDefault();bar.classList.remove('nvq-compact');si.focus();si.select();
    });
    if(!si.placeholder.match(/\//))si.setAttribute('aria-keyshortcuts','/');
  }
  // scroll behaviour
  var lastY=window.scrollY||0,tick=false;
  function onScroll(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){
      tick=false;var y=window.scrollY||document.documentElement.scrollTop||0;
      bar.classList.toggle('nvq-solid',y>6);
      var phone=window.innerWidth<=768&&!document.body.classList.contains('admin-mode');
      var focused=document.activeElement===si;
      if(phone&&!focused){
        if(y>90&&y>lastY+4)bar.classList.add('nvq-compact');
        else if(y<lastY-4||y<=40)bar.classList.remove('nvq-compact');
      }else bar.classList.remove('nvq-compact');
      lastY=y;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  if(si)si.addEventListener('focus',function(){bar.classList.remove('nvq-compact');});
  window.addEventListener('resize',onScroll);
  labels();onScroll();
  // re-apply labels if other scripts rewrite the buttons later
  setTimeout(labels,1500);
})();
