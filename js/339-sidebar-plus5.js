// v318 admin sidebar: native tooltips on rail icons, Esc closes mobile drawer
(function(){
  'use strict';
  function tips(){
    var rail=document.body.classList.contains('side-rail');
    document.querySelectorAll('#sidebar .sidebar-item').forEach(function(b){
      if(rail){
        if(!b.dataset.sbqT){var t=b.getAttribute('data-label')||(b.textContent||'').replace(/\s+/g,' ').trim();if(t){b.dataset.sbqT='1';b.title=t;}}
      }else if(b.dataset.sbqT){b.removeAttribute('title');delete b.dataset.sbqT;}
    });
    var a=document.getElementById('sidebarAvatar'),n=document.getElementById('sidebarUserName');
    if(a){if(rail)a.title=(n&&n.textContent)||'';else a.removeAttribute('title');}
  }
  try{new MutationObserver(tips).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var ov=document.getElementById('sidebarOverlay');
    if(ov&&ov.classList.contains('show')&&typeof closeSidebar==='function'){
      var m=document.getElementById('modalOverlay');if(m&&m.classList.contains('show'))return;
      closeSidebar();
    }
  });
  // pinned/recent chips are rebuilt from the item's text, which is empty once the emoji became an SVG -> copy the SVG icon
  var fixT=null;
  function fixChips(){
    document.querySelectorAll('#sidebar .sbp-c .icon:empty').forEach(function(ic){
      var id=ic.parentElement&&ic.parentElement.dataset.pid;if(!id)return;
      var src=Array.prototype.find.call(document.querySelectorAll('#sidebar .sidebar-item:not(.sbp-c)'),function(x){return (x.getAttribute('onclick')||'').indexOf("'"+id+"'")>-1;});
      var si=src&&src.querySelector('.icon');if(si&&si.innerHTML)ic.innerHTML=si.innerHTML;
    });
  }
  try{var sb=document.getElementById('sidebar');if(sb)new MutationObserver(function(){clearTimeout(fixT);fixT=setTimeout(fixChips,60);}).observe(sb,{childList:true,subtree:true});}catch(e){}
  fixChips();
  tips();
  var o=window.showPage;
  if(typeof o==='function')window.showPage=function(){var r=o.apply(this,arguments);try{setTimeout(tips,0);}catch(e){}return r;};
})();
