/* ══ অ্যাডমিন সাইডবার প্লাস (v109): পছন্দের পিন, সাম্প্রতিক, লাইভ ব্যাজ, কীবোর্ড নেভিগেশন, সোয়াইপ ড্রয়ার, ট্যাবলেটে অটো-রেল ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const PN='ss_sb_pins',RC='ss_sb_recent';
  const sb=()=>$('sidebar');
  const pid=b=>{const m=(b.getAttribute('onclick')||'').match(/showPage\('([\w-]+)'/);return m?m[1]:null;};
  const items=()=>[...document.querySelectorAll('#sidebar .sidebar-section:not(.sbp-sec) .sidebar-item')];
  const lbl=b=>b.dataset.label||b.textContent.trim();
  const ico=b=>{const i=b.querySelector('.icon');return i?i.textContent:'•';};
  const pins=()=>_asLS(PN,[]),recent=()=>_asLS(RC,[]);

  // ── পিন বাটন ──
  function decorate(){
    items().forEach(b=>{
      const id=pid(b);if(!id||b.querySelector('.sbp-pin'))return;
      const s=document.createElement('span');s.className='sbp-pin';s.setAttribute('role','button');s.tabIndex=0;s.dataset.id=id;
      s.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();sbPin(id);});
      s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();sbPin(id);}});
      b.appendChild(s);
    });
    syncPins();
  }
  function syncPins(){
    const P=pins();
    document.querySelectorAll('#sidebar .sbp-pin').forEach(s=>{const on=P.includes(s.dataset.id);s.textContent=on?'★':'☆';s.classList.toggle('on',on);s.setAttribute('aria-pressed',on);s.setAttribute('aria-label',(on?L('পিন সরান','Unpin'):L('পিন করুন','Pin'))+' — '+(s.parentElement?lbl(s.parentElement):''));s.title=on?L('পছন্দের থেকে সরান','Unpin'):L('পছন্দের তালিকায় রাখুন','Pin to favourites');});
  }
  window.sbPin=function(id){const P=pins(),i=P.indexOf(id);if(i>=0)P.splice(i,1);else P.unshift(id);_asSv(PN,P.slice(0,8));syncPins();build();};

  // ── পছন্দের ও সাম্প্রতিক সেকশন ──
  function chip(id,b){return `<button class="sidebar-item sbp-c" data-pid="${id}" data-label="${_esc(lbl(b))}" onclick="showPage('${id}',this)"><span class="icon">${_esc(ico(b))}</span> ${_esc(lbl(b))}</button>`;}
  function build(){
    const root=sb();if(!root)return;const map={};items().forEach(b=>{const id=pid(b);if(id&&!map[id])map[id]=b;});
    const P=pins().filter(id=>map[id]),R=recent().filter(id=>map[id]&&!P.includes(id)).slice(0,4);
    let w=$('sbpTop');
    if(!w){w=document.createElement('div');w.id='sbpTop';const anchor=root.querySelector('.adm-side-search');(anchor?anchor.parentElement===root?anchor:anchor.parentElement:root.firstChild).insertAdjacentElement('afterend',w);}
    w.innerHTML=(P.length?`<div class="sidebar-section sbp-sec"><div class="sidebar-label sbp-l">⭐ ${L('পছন্দের','Favourites')}</div>${P.map(id=>chip(id,map[id])).join('')}</div>`:'')+(R.length?`<div class="sidebar-section sbp-sec"><div class="sidebar-label sbp-l">🕘 ${L('সাম্প্রতিক','Recent')}</div>${R.map(id=>chip(id,map[id])).join('')}</div>`:'');
    markActive();
  }
  function markActive(){const a=document.querySelector('.page.active'),id=a?a.id.replace('page-',''):'';document.querySelectorAll('#sidebar .sbp-c').forEach(c=>c.classList.toggle('active',c.dataset.pid===id));}
  function track(id){if(!id||id==='dashboard'&&false)return;const R=recent().filter(x=>x!==id);R.unshift(id);_asSv(RC,R.slice(0,8));}

  // ── লাইভ ব্যাজ ──
  function badge(id,n,cls){
    const b=items().find(x=>pid(x)===id);if(!b)return;let s=b.querySelector('.sbp-bd');
    if(!n){if(s)s.remove();return;}
    if(!s){s=document.createElement('span');s.className='sbp-bd';b.insertBefore(s,b.querySelector('.sbp-pin'));}
    s.textContent=n>99?'99+':n;s.className='sbp-bd '+(cls||'');s.title=n+'';
  }
  function badges(){
    try{
      badge('orders',(DB.orders||[]).filter(o=>o.status==='Pending').length,'warn');
      badge('products',(DB.products||[]).filter(p=>p.active!==false&&typeof isLowOrOutStock==='function'&&isLowOrOutStock(p)).length,'bad');
      document.querySelectorAll('#sidebar .sbp-bd').forEach(s=>s.setAttribute('aria-label',s.textContent));
    }catch(e){}
  }

  // ── সব ভাঁজ / খুলুন ──
  function foldBar(){
    const root=sb();if(!root||$('sbpFold'))return;const s=root.querySelector('.adm-side-search');if(!s)return;
    s.insertAdjacentHTML('afterend',`<div id="sbpFold" class="sbp-fold"><button type="button" onclick="sbFold(false)">⊞ ${L('সব খুলুন','Expand all')}</button><button type="button" onclick="sbFold(true)">⊟ ${L('সব ভাঁজ','Collapse all')}</button></div>`);
  }
  window.sbFold=function(shut){
    const st=_sbState();st.shut=st.shut||{};
    document.querySelectorAll('#sidebar .sidebar-section:not(.sbp-sec)').forEach((sec,i)=>{const lb=sec.querySelector('.sidebar-label');if(!lb)return;sec.classList.toggle('sb-shut',shut);lb.setAttribute('aria-expanded',!shut);st.shut[lb.dataset.k||i]=shut;});
    _sbSave(st);
  };

  // ── কীবোর্ড নেভিগেশন (↑ ↓ Home End) ──
  document.addEventListener('keydown',e=>{
    const root=sb();if(!root||!root.contains(document.activeElement)||!/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key))return;
    if(document.activeElement.id==='sidebarSearch'&&e.key!=='ArrowDown')return;
    const v=[...root.querySelectorAll('.sidebar-item')].filter(b=>b.offsetParent!==null&&b.style.display!=='none');if(!v.length)return;
    const i=v.indexOf(document.activeElement.closest('.sidebar-item')||document.activeElement);let n=i;
    if(e.key==='ArrowDown')n=Math.min(v.length-1,i+1);else if(e.key==='ArrowUp')n=Math.max(0,i-1);else if(e.key==='Home')n=0;else n=v.length-1;
    e.preventDefault();v[n].focus();v[n].scrollIntoView({block:'nearest'});
  });

  // ── মোবাইল: সোয়াইপ, ESC, আইটেমে ট্যাপে বন্ধ ──
  let sx=0,sy=0,tr=false;
  const mob=()=>window.matchMedia('(max-width:768px)').matches,open=()=>sb()&&sb().classList.contains('open');
  document.addEventListener('touchstart',e=>{if(!mob()||!document.body.classList.contains('admin-mode'))return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;tr=(!open()&&sx<=18)||open();},{passive:true});
  document.addEventListener('touchend',e=>{
    if(!tr)return;tr=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=Math.abs(t.clientY-sy);if(dy>60||Math.abs(dx)<70)return;
    if(!open()&&dx>0&&typeof toggleSidebar==='function')toggleSidebar();else if(open()&&dx<0&&typeof closeSidebar==='function')closeSidebar();
  },{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open()&&typeof closeSidebar==='function'){closeSidebar();const m=$('menuToggle');if(m)m.focus();}});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#sidebar .sidebar-item');if(b&&!e.target.closest('.sbp-pin')&&mob()&&open()&&typeof closeSidebar==='function')setTimeout(closeSidebar,60);});
  function a11y(){const r=sb();if(!r)return;r.setAttribute('role','navigation');r.setAttribute('aria-label',L('অ্যাডমিন মেনু','Admin menu'));const m=$('menuToggle');if(m){m.setAttribute('aria-controls','sidebar');m.setAttribute('aria-expanded',open()?'true':'false');}}

  // ── ট্যাবলেটে অটো-রেল (ব্যবহারকারী নিজে বাছাই না করলে) ──
  const mq=window.matchMedia('(min-width:769px) and (max-width:1100px)');
  function autoRail(){const st=_sbState();if(typeof st.rail==='boolean')return;document.body.classList.toggle('side-rail',mq.matches);}
  try{mq.addEventListener('change',autoRail);}catch(e){}

  // ── সক্রিয় আইটেম দৃশ্যমান ──
  function reveal(){
    // সবার আগে মূল সেকশনের সক্রিয় আইটেম (উপরের পিন/সাম্প্রতিক চিপ নয়) — আর দেখা গেলে স্ক্রল নয়
    const sb=$('sidebar');if(!sb)return;const all=[...sb.querySelectorAll('.sidebar-item.active')].filter(x=>x.offsetParent!==null);if(!all.length)return;
    const r=sb.getBoundingClientRect(),vis=x=>{const q=x.getBoundingClientRect();return q.top>=r.top&&q.bottom<=r.bottom;};
    if(all.some(vis))return;
    const a=all.find(x=>!x.closest('#sbpTop,.sbp-top'))||all[0];if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'});
  }

  const of=window.filterSidebar;if(typeof of==='function')window.filterSidebar=function(q){const r=of.apply(this,arguments);try{const t=$('sbpTop');if(t)t.style.display=(q||'').trim()?'none':'';}catch(e){}return r;};

  const os=window.showPage;
  window.showPage=function(id){const r=os.apply(this,arguments);try{if(document.querySelector('.page.active#page-'+id)){track(id);build();badges();reveal();}}catch(e){console.error(e);}return r;};
  const ot=window.toggleSidebar;if(typeof ot==='function')window.toggleSidebar=function(){const r=ot.apply(this,arguments);try{a11y();}catch(e){}return r;};
  const oc=window.closeSidebar;if(typeof oc==='function')window.closeSidebar=function(){const r=oc.apply(this,arguments);try{a11y();}catch(e){}return r;};

  function init(){const r=sb();if(!r)return;foldBar();decorate();build();badges();a11y();autoRail();}
  init();setTimeout(init,600);setTimeout(init,2500);setInterval(badges,20000);
  try{new MutationObserver(()=>{clearTimeout(window._sbpT);window._sbpT=setTimeout(()=>{decorate();},200);}).observe(sb(),{childList:true,subtree:true});}catch(e){}
})();
