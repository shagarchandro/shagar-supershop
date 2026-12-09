/* ══ অ্যাডমিন সাইডবার প্লাস ৩ (v117): রঙের থিম, আজকের স্ট্রিপ, কীবোর্ড নেভিগেশন, মোবাইল সোয়াইপ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const CK='ss_sb_col';
  const COLS=[['',L('সবুজ','Green'),'#0a7d43'],['#0b2a4a',L('নীল','Ocean'),'#1f6fb5'],['#2a1650',L('বেগুনি','Purple'),'#7b4fd0'],['#3d0f1f',L('মেরুন','Wine'),'#b23a5a'],['#1c2530',L('ধূসর','Slate'),'#5d6f82'],['#000000',L('কালো','Black'),'#222']];
  const sb=()=>$('sidebar');
  const cur=()=>_asLS(CK,'');

  // ── রঙ ──
  function applyCol(){const c=cur();if(c)document.body.style.setProperty('--side',c);else document.body.style.removeProperty('--side');
    document.querySelectorAll('.sbx3-sw').forEach(b=>b.classList.toggle('on',b.dataset.c===c));}
  window.sbxCol=function(c){_asSv(CK,c);applyCol();};
  function colBtn(){
    const f=$('sbpFold');if(!f||$('sbx3Col'))return;
    f.insertAdjacentHTML('beforeend',`<button type="button" id="sbx3Col" class="sbx-den" aria-haspopup="true" aria-expanded="false" onclick="sbxColMenu(this)" title="${L('সাইডবারের রং','Sidebar colour')}" data-no-i18n>🎨</button>`);
  }
  window.sbxColMenu=function(btn){
    let m=$('sbx3Menu');if(m){m.remove();btn.setAttribute('aria-expanded','false');return;}
    m=document.createElement('div');m.id='sbx3Menu';m.className='sbx3-menu';m.setAttribute('role','menu');
    m.innerHTML=COLS.map(([c,n,a])=>`<button type="button" role="menuitem" class="sbx3-sw ${cur()===c?'on':''}" data-c="${c}" onclick="sbxCol('${c}')"><i style="background:${c||'#0b3d27'};box-shadow:inset 0 0 0 3px ${a}"></i><span>${n}</span></button>`).join('');
    sb().appendChild(m);btn.setAttribute('aria-expanded','true');
    const off=e=>{if(!m.contains(e.target)&&e.target!==btn){m.remove();btn.setAttribute('aria-expanded','false');document.removeEventListener('click',off,true);}};
    setTimeout(()=>document.addEventListener('click',off,true),0);
  };

  // ── আজকের স্ট্রিপ ──
  function strip(){
    const r=sb();if(!r)return;let s=$('sbx3Today');
    if(!s){s=document.createElement('div');s.id='sbx3Today';s.className='sbx3-today';const bar=$('sbxBar');bar?r.insertBefore(s,bar):r.appendChild(s);s.setAttribute('role','status');}
    try{
      const t=today(),sales=(DB.sales||[]).filter(x=>localDate(x.time)===t),sum=sales.reduce((a,x)=>a+(+x.total||0),0),pend=(DB.orders||[]).filter(o=>o.status==='Pending').length;
      s.innerHTML=`<div><small>${L('আজকের বিক্রি','Today')}</small><b data-no-i18n>${_money?_money(sum):fmt(sum)}</b></div><div><small>${L('বিল','Bills')}</small><b data-no-i18n>${sales.length}</b></div><div class="${pend?'hot':''}"><small>${L('পেন্ডিং','Pending')}</small><b data-no-i18n>${pend}</b></div>`;
    }catch(e){console.error(e);}
  }

  // ── কীবোর্ড নেভিগেশন (↑ ↓ Home End) ──
  function items(){return [...document.querySelectorAll('#sidebar .sidebar-section:not(.sb-shut) .sidebar-item, #sidebar .sbp-top .sidebar-item')].filter(b=>b.offsetParent!==null&&b.style.display!=='none');}
  function keys(){
    const r=sb();if(!r||r.dataset.kb)return;r.dataset.kb=1;
    r.addEventListener('keydown',e=>{
      const t=e.target;if(!t.classList||!t.classList.contains('sidebar-item'))return;
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
      const a=items(),i=a.indexOf(t);if(i<0)return;e.preventDefault();
      const n=e.key==='ArrowDown'?a[Math.min(a.length-1,i+1)]:e.key==='ArrowUp'?a[Math.max(0,i-1)]:e.key==='Home'?a[0]:a[a.length-1];
      if(n){n.focus();n.scrollIntoView({block:'nearest'});}
    });
    const s=$('sidebarSearch');if(s)s.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){const f=items()[0];if(f){e.preventDefault();f.focus();}}});
  }

  // ── সোয়াইপ: বাম কিনারা থেকে ডানে = খুলুন, ড্রয়ারে বামে = বন্ধ ──
  function swipe(){
    if(document.body.dataset.sbSwipe)return;document.body.dataset.sbSwipe=1;
    let x0=null,y0=0,t0=0,mode='';
    document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();const open=sb()&&sb().classList.contains('open');mode=open?'close':(x0<=18?'open':'');},{passive:true});
    document.addEventListener('touchend',e=>{
      if(x0===null||!mode||!document.body.classList.contains('admin-mode')||!window.matchMedia('(max-width:768px)').matches){x0=null;return;}
      const t=e.changedTouches[0],dx=t.clientX-x0,dy=Math.abs(t.clientY-y0);x0=null;
      if(dy>Math.abs(dx)*0.6||Date.now()-t0>700)return;
      if(mode==='open'&&dx>70&&typeof toggleSidebar==='function'&&!sb().classList.contains('open'))toggleSidebar();
      else if(mode==='close'&&dx<-70&&typeof closeSidebar==='function')closeSidebar();
    },{passive:true});
  }

  const ref=()=>{strip();};
  const os=window.showPage;window.showPage=function(){const r=os.apply(this,arguments);try{setTimeout(ref,50);}catch(e){}return r;};
  function init(){if(!sb())return;applyCol();colBtn();strip();keys();swipe();}
  init();setTimeout(init,900);setTimeout(init,3000);setInterval(()=>{if(document.body.classList.contains('admin-mode'))strip();},60000);
  try{new MutationObserver(()=>{clearTimeout(window._sbx3T);window._sbx3T=setTimeout(()=>{colBtn();if(!$('sbx3Today'))strip();},300);}).observe(sb(),{childList:true});}catch(e){}
})();
