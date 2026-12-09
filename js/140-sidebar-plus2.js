/* ══ অ্যাডমিন সাইডবার প্লাস ২ (v113): নতুন সার্চ, সেকশন সংখ্যা ও সক্রিয় চিহ্ন, ঘনত্ব, মোবাইল ড্রয়ার হেডার/ফুটার ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const DK='ss_sb_den';const sb=()=>$('sidebar');
  const secs=()=>[...document.querySelectorAll('#sidebar .sidebar-section:not(.sbp-sec)')];

  // ── সার্চ: ক্লিয়ার বাটন, Enter = প্রথম ফলাফল, / চাপলে ফোকাস ──
  function search(){
    const i=$('sidebarSearch');if(!i||i.dataset.sbx)return;i.dataset.sbx=1;
    i.placeholder=L('মেনু খুঁজুন…','Search menu…');
    const w=i.parentElement;w.classList.add('sbx-s');
    w.insertAdjacentHTML('beforeend',`<button type="button" class="sbx-x" hidden aria-label="${L('মুছুন','Clear')}">✕</button><kbd class="sbx-k" aria-hidden="true">/</kbd>`);
    const x=w.querySelector('.sbx-x');
    const sync=()=>{x.hidden=!i.value;w.querySelector('.sbx-k').hidden=!!i.value;};
    i.addEventListener('input',sync);
    x.addEventListener('click',()=>{i.value='';i.dispatchEvent(new Event('input'));i.focus();});
    i.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.stopImmediatePropagation();e.preventDefault();const f=[...document.querySelectorAll('#sidebar .sidebar-section:not(.sbp-sec) .sidebar-item')].find(b=>b.offsetParent!==null&&b.style.display!=='none');if(f){f.click();i.value='';i.dispatchEvent(new Event('input'));i.blur();}}
      else if(e.key==='Escape'&&i.value){e.stopImmediatePropagation();x.click();}
    },true);
  }

  // ── সেকশনে আইটেম সংখ্যা ও সক্রিয় সেকশনের চিহ্ন ──
  function counts(){
    secs().forEach(s=>{
      const lb=s.querySelector('.sidebar-label');if(!lb)return;
      const n=s.querySelectorAll('.sidebar-item').length;let c=lb.querySelector('.sbx-n');
      if(!c){c=document.createElement('em');c.className='sbx-n';lb.insertBefore(c,lb.querySelector('.sbx-d'));}
      c.textContent=n;
    });
    mark();
  }
  function mark(){
    secs().forEach(s=>{const has=!!s.querySelector('.sidebar-item.active');s.classList.toggle('sbx-cur',has);const lb=s.querySelector('.sidebar-label');if(!lb)return;let d=lb.querySelector('.sbx-d');if(has&&!d){d=document.createElement('i');d.className='sbx-d';d.title=L('এখন এখানে','You are here');lb.insertBefore(d,lb.querySelector('.sbx-n'));}else if(!has&&d)d.remove();});
  }
  function openActive(){const s=document.querySelector('#sidebar .sidebar-section.sbx-cur.sb-shut');if(s&&!document.body.classList.contains('side-rail')){const lb=s.querySelector('.sidebar-label');if(lb)lb.click();}}

  // ── ঘনত্ব ──
  const den=()=>_asLS(DK,'cozy');
  function applyDen(){document.body.classList.toggle('sb-dense',den()==='dense');const b=$('sbxDen');if(b){b.textContent=den()==='dense'?'☰':'≡';b.title=den()==='dense'?L('আরামদায়ক ঘনত্ব','Comfortable spacing'):L('কম্প্যাক্ট ঘনত্ব','Compact spacing');b.setAttribute('aria-pressed',den()==='dense');}}
  window.sbDensity=function(){_asSv(DK,den()==='dense'?'cozy':'dense');applyDen();};
  function denBtn(){const f=$('sbpFold');if(!f||$('sbxDen'))return;f.insertAdjacentHTML('beforeend','<button type="button" id="sbxDen" class="sbx-den" onclick="sbDensity()" data-no-i18n></button>');applyDen();}

  // ── মোবাইল ড্রয়ার: ক্লোজ বাটন + নিচের দ্রুত বার ──
  function drawer(){
    const r=sb();if(!r)return;
    const p=$('sidebarProfile');
    if(p&&!$('sbxClose')){p.insertAdjacentHTML('afterbegin',`<button type="button" id="sbxClose" class="sbx-close" aria-label="${L('মেনু বন্ধ করুন','Close menu')}" onclick="closeSidebar()">✕</button>`);}
    if(!$('sbxBar')){
      const bar=document.createElement('div');bar.id='sbxBar';bar.className='sbx-bar';
      bar.innerHTML=`<button type="button" onclick="toggleTheme()" aria-label="${L('থিম বদলান','Toggle theme')}">🌓<span>${L('থিম','Theme')}</span></button><button type="button" onclick="toggleLang()" data-no-i18n aria-label="Language">🌐<span>${en()?'বাংলা':'English'}</span></button><button type="button" onclick="logoutAdmin()" aria-label="${L('লগআউট','Logout')}">⎋<span>${L('লগআউট','Logout')}</span></button>`;
      r.appendChild(bar);
    }
  }
  function watchOpen(){const r=sb();if(!r)return;const f=()=>document.body.classList.toggle('sb-open',r.classList.contains('open'));f();try{new MutationObserver(f).observe(r,{attributes:true,attributeFilter:['class']});}catch(e){}}

  // ── রেল মোডে টুলটিপ ──
  function titles(){document.querySelectorAll('#sidebar .sidebar-item').forEach(b=>{if(!b.title){const t=b.dataset.label||(b.textContent||'').replace(/[☆★]/g,'').trim().replace(/\s+\d+\+?$/,'');if(t)b.title=t;}});}

  // ইংরেজি মোডে ইংরেজি নামেও সার্চ
  const of=window.filterSidebar;
  if(typeof of==='function')window.filterSidebar=function(q){
    const bs=[...document.querySelectorAll('#sidebar .sidebar-item')],old=bs.map(b=>b.dataset.label);
    try{bs.forEach(b=>{b.dataset.label=(b.dataset.label||'')+' '+(b.textContent||'').replace(/[☆★]/g,'');});}catch(e){}
    try{return of.apply(this,arguments);}finally{bs.forEach((b,i)=>{if(old[i]===undefined)delete b.dataset.label;else b.dataset.label=old[i];});}
  };
  const os=window.showPage;
  window.showPage=function(id){const r=os.apply(this,arguments);try{mark();openActive();}catch(e){console.error(e);}return r;};
  function init(){if(!sb())return;search();counts();denBtn();drawer();titles();applyDen();}
  init();setTimeout(init,700);setTimeout(init,2800);watchOpen();
  try{new MutationObserver(()=>{clearTimeout(window._sbxT);window._sbxT=setTimeout(()=>{denBtn();titles();mark();},250);}).observe(sb(),{childList:true,subtree:true});}catch(e){}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"মেনু খুঁজুন…":"Search menu…"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
