// ══════════════════════════════════════
//  🧭 অ্যাডমিন সাইডবার: ভাঁজ করা সেকশন, আইকন-রেল মোড, আজকের বিক্রি, কিবোর্ড শর্টকাট
// ══════════════════════════════════════
const SB_KEY='ss_sb_state';
function _sbState(){try{return JSON.parse(localStorage.getItem(SB_KEY)||'{}')||{};}catch(e){return {};}}
function _sbSave(s){try{localStorage.setItem(SB_KEY,JSON.stringify(s));}catch(e){}}
function toggleSideRail(force){
  const st=_sbState();st.rail=typeof force==='boolean'?force:!document.body.classList.contains('side-rail');
  document.body.classList.toggle('side-rail',st.rail);_sbSave(st);
  const b=$('sideRailBtn');if(b){b.setAttribute('aria-pressed',st.rail);b.title=st.rail?'মেনু বড় করুন':'মেনু ছোট করুন';}
}
function toggleSideSection(label){
  const sec=label.closest('.sidebar-section'),st=_sbState();st.shut=st.shut||{};
  const shut=!sec.classList.contains('sb-shut');
  sec.classList.toggle('sb-shut',shut);label.setAttribute('aria-expanded',!shut);
  st.shut[label.dataset.k]=shut;_sbSave(st);
}
function sideTodayCard(){
  const el=$('sideToday');if(!el) return;
  const t=(typeof localDate==='function')?localDate(new Date().toISOString()):new Date().toISOString().slice(0,10);
  const list=(DB.sales||[]).filter(s=>localDate(s.time)===t);
  const sum=list.reduce((s,x)=>s+(x.total||0),0);
  el.innerHTML=`<span class="sb-t-ic" aria-hidden="true">💰</span><div><small>আজকের বিক্রি</small><b>${_money(sum)}</b><em>${list.length}টি বিল</em></div>`;
}
function buildAdminSidebar(){
  const sb=$('sidebar');if(!sb||$('sideToday')) return;
  const st=_sbState();
  // সেকশন ভাঁজ
  sb.querySelectorAll('.sidebar-section').forEach((sec,i)=>{
    const lb=sec.querySelector('.sidebar-label');if(!lb) return;
    lb.dataset.k=String(i);lb.setAttribute('role','button');lb.tabIndex=0;
    const shut=!!(st.shut&&st.shut[i]);
    lb.setAttribute('aria-expanded',!shut);sec.classList.toggle('sb-shut',shut);
    lb.addEventListener('click',()=>toggleSideSection(lb));
    lb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleSideSection(lb);}});
    const open=sec.querySelector('.sidebar-item');
  });
  // রেলে টুলটিপ
  sb.querySelectorAll('.sidebar-item').forEach(b=>{if(b.dataset.label) b.title=b.dataset.label;});
  // রেল বাটন
  const prof=$('sidebarProfile');
  if(prof){
    const btn=document.createElement('button');btn.type='button';btn.id='sideRailBtn';btn.setAttribute('aria-label','মেনু ছোট বা বড় করুন');
    btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    btn.onclick=()=>toggleSideRail();prof.appendChild(btn);
  }
  // আজকের বিক্রি
  const card=document.createElement('button');card.type='button';card.id='sideToday';card.title='ড্যাশবোর্ডে যান';
  card.onclick=()=>{const b=sb.querySelector('.sidebar-item');if(b) showPage('dashboard',sb.querySelector("[onclick*=\"'dashboard'\"]"));};
  sb.appendChild(card);
  // সার্চ: খালি ফলাফল ও Enter
  const inp=$('sidebarSearch');
  if(inp){
    const empty=document.createElement('p');empty.id='sideEmpty';empty.hidden=true;empty.textContent='কোনো মেনু পাওয়া যায়নি';
    inp.parentElement.insertAdjacentElement('afterend',empty);
    inp.addEventListener('input',()=>{
      const any=[...sb.querySelectorAll('.sidebar-item')].some(b=>b.style.display!=='none');
      empty.hidden=any||!inp.value.trim();
      if(inp.value.trim()) sb.querySelectorAll('.sidebar-section').forEach(s=>s.classList.remove('sb-shut'));
      else sb.querySelectorAll('.sidebar-section').forEach((s,i)=>s.classList.toggle('sb-shut',!!(_sbState().shut||{})[i]));
    });
    inp.addEventListener('keydown',e=>{
      if(e.key==='Enter'){const f=[...sb.querySelectorAll('.sidebar-item')].find(b=>b.style.display!=='none');if(f){f.click();inp.value='';filterSidebar('');inp.blur();}}
      if(e.key==='Escape'){inp.value='';filterSidebar('');inp.blur();}
    });
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&document.body.classList.contains('admin-mode')&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){
      const i=$('sidebarSearch');if(i){e.preventDefault();toggleSideRail(false);i.focus();}
    }
  });
  if(st.rail) document.body.classList.add('side-rail');
  sideTodayCard();setInterval(sideTodayCard,30000);
}
(function(){
  ['showPage','saveSale','completeSale','checkout'].forEach(n=>{
    const o=window[n];if(typeof o!=='function') return;
    window[n]=function(){const r=o.apply(this,arguments);try{sideTodayCard();}catch(e){}return r;};
  });
  buildAdminSidebar();
})();
