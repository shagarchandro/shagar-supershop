/* ══ হাজিরা প্লাস ৬ (v270): ট্যাব (হাজিরা/ছুটি/শিফট), আজকের লাইভ সারাংশ কার্ড, টেবিল সারির পলিশ ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=v=>String(v).replace(/\d/g,d=>window.LANG==='en'?d:'০১২৩৪৫৬৭৮৯'[d]);
  const pad=n=>String(n).padStart(2,'0');
  const DAY=864e5;
  let tab='att';
  try{tab=sessionStorage.getItem('aty_tab')||'att';}catch(e){}

  /* ── ১. ট্যাব: পেজের অংশগুলোকে তিন গ্রুপে ভাগ ── */
  function tagSections(pg){
    let g='att';
    [...pg.children].forEach(el=>{
      if(el.classList.contains('page-header')||el.classList.contains('aty-tabs'))return;
      if(el.classList.contains('section-title')){
        const t=el.textContent;
        if(/ছুটি|Leave/i.test(t))g='leave';else if(/শিফট|Shift/i.test(t))g='shift';
      }
      el.dataset.aty=g;
    });
  }
  function pendingLeaves(){return (DB.leaves||[]).filter(l=>l.status==='pending').length;}
  function tabs(pg){
    let bar=pg.querySelector('.aty-tabs');
    const pend=pendingLeaves();
    const defs=[['att','🕒',L('হাজিরা','Attendance'),0],['leave','🏖️',L('ছুটি','Leave'),pend],['shift','🗓️',L('শিফট','Shifts'),0]];
    const html=defs.map(d=>`<button type="button" role="tab" id="atyT-${d[0]}" data-t="${d[0]}" aria-selected="${tab===d[0]}" tabindex="${tab===d[0]?0:-1}"><span aria-hidden="true">${d[1]}</span> ${d[2]}${d[3]?`<b class="aty-n" data-no-i18n>${N(d[3])}</b>`:''}</button>`).join('');
    if(!bar){
      bar=document.createElement('div');bar.className='aty-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label',L('হাজিরার অংশ','Attendance sections'));
      const h=pg.querySelector('.page-header');if(!h)return;h.insertAdjacentElement('afterend',bar);
      bar.addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)setTab(b.dataset.t,true);});
      bar.addEventListener('keydown',e=>{
        const k=['att','leave','shift'],i=k.indexOf(tab);
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setTab(k[(i+(e.key==='ArrowRight'?1:2))%3],true);}
      });
    }
    bar.innerHTML=html;
    pg.dataset.at=tab;
  }
  function setTab(t,focus){
    tab=t;try{sessionStorage.setItem('aty_tab',t);}catch(e){}
    const pg=document.getElementById('page-attendance');if(!pg)return;
    pg.dataset.at=t;
    pg.querySelectorAll('.aty-tabs button').forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
  }

  /* ── ২. আজকের লাইভ সারাংশ ── */
  function snap(){
    const t=_attTodayKey(),A=DB.attendance||[],P=_axPeople(),off=_axIsOff(t);
    const rows=P.map(p=>{
      const r=A.find(a=>a.staffId===p.id&&a.date===t),lv=_axLeave(p.id,t);
      let s='absent';if(r&&r.checkIn)s=r.checkOut?'done':'in';else if(lv)s='leave';else if(off)s='off';
      return {p,r,s,late:!!(r&&r.checkIn&&_attIsLate(r.checkIn,p.id))};
    });
    const c=k=>rows.filter(r=>r.s===k).length,total=rows.filter(r=>r.s!=='off').length;
    const here=c('in')+c('done');
    const ins=rows.filter(r=>r.r&&r.r.checkIn).map(r=>{const d=new Date(r.r.checkIn);return d.getHours()*60+d.getMinutes();});
    const avg=ins.length?Math.round(ins.reduce((a,b)=>a+b,0)/ins.length):null;
    const running=rows.filter(r=>r.s==='in').reduce((s,r)=>s+(Date.now()-new Date(r.r.checkIn)),0);
    /* গত ৭ দিন */
    const days=[];
    for(let i=6;i>=0;i--){
      const d=new Date(Date.now()-i*DAY),k=d.toLocaleDateString('en-CA');
      const ppl=P.length,pr=new Set(A.filter(a=>a.date===k&&a.checkIn).map(a=>a.staffId)).size;
      days.push({k,pct:ppl&&!_axIsOff(k)?Math.round(pr/ppl*100):null,wd:d.getDay()});
    }
    return {rows,total,here,inN:c('in'),done:c('done'),absent:c('absent'),leave:c('leave'),late:rows.filter(r=>r.late).length,off,avg,running,days,pct:total?Math.round(here/total*100):0};
  }
  const WD=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'],WE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const hm=m=>{const h=Math.floor(m/60),mi=m%60,ap=h>=12?L('অপরাহ্ণ','PM'):L('পূর্বাহ্ণ','AM'),h12=h%12||12;return `${N(pad(h12))}:${N(pad(mi))} ${ap}`;};
  const dur=ms=>{const m=Math.floor(ms/60000),h=Math.floor(m/60);return h?L(`${N(h)} ঘ ${N(m%60)} মি`,`${h}h ${m%60}m`):L(`${N(m)} মি`,`${m}m`);};

  function hero(pg){
    let box=document.getElementById('atyHero');
    if(!box){
      box=document.createElement('section');box.id='atyHero';box.className='aty-hero';box.dataset.aty='att';
      const ref=pg.querySelector('#attendanceCheckBox');if(!ref)return;ref.insertAdjacentElement('afterend',box);
    }
    const s=snap(),tone=!s.total?'idle':s.pct>=90&&!s.late?'ok':s.pct>=60?'warn':'bad';
    const word=!s.total?(s.off?L('আজ ছুটির দিন','Day off'):L('স্টাফ নেই','No staff')):tone==='ok'?L('সবাই ঠিকঠাক','All good'):tone==='warn'?L('কয়েকজন অনুপস্থিত','Some missing'):L('অনেকে আসেননি','Many absent');
    const mx=Math.max(1,...s.days.map(d=>d.pct||0));
    box.className='aty-hero '+tone;
    box.innerHTML=`<div class="aty-l"><div class="aty-ring" style="--p:${s.pct}" role="img" aria-label="${L('উপস্থিতি','Attendance')} ${s.pct}%"><b data-no-i18n>${N(s.pct)}%</b><small>${L('উপস্থিত','present')}</small></div>
      <div class="aty-t"><h3>📋 ${L('আজকের উপস্থিতি','Today\'s attendance')}</h3><span class="aty-pill">${word}</span>
      <p data-no-i18n>${L(`${N(s.here)}/${N(s.total)} জন এসেছেন`,`${s.here}/${s.total} checked in`)}${s.avg!=null?` · ${L('গড় আগমন','avg arrival')} ${hm(s.avg)}`:''}</p>
      ${s.inN?`<p class="aty-live" data-no-i18n>🟢 ${L(`এখন ${N(s.inN)} জন কর্মরত, মোট চলমান`,`${s.inN} working now, total running`)} ${dur(s.running)}</p>`:''}</div></div>
      <div class="aty-c">
        <div class="ok"><b data-no-i18n>${N(s.inN)}</b><span>${L('আছেন','In')}</span></div>
        <div class="done"><b data-no-i18n>${N(s.done)}</b><span>${L('শেষ','Done')}</span></div>
        <div class="late"><b data-no-i18n>${N(s.late)}</b><span>${L('দেরি','Late')}</span></div>
        <div class="abs"><b data-no-i18n>${N(s.absent)}</b><span>${L('আসেননি','Absent')}</span></div>
        <div class="lv"><b data-no-i18n>${N(s.leave)}</b><span>${L('ছুটিতে','Leave')}</span></div></div>
      <div class="aty-w" role="img" aria-label="${L('গত ৭ দিনের উপস্থিতি','Attendance, last 7 days')}"><span class="aty-wh">${L('গত ৭ দিন','Last 7 days')}</span>
        <div>${s.days.map((d,i)=>`<i title="${d.k}: ${d.pct==null?L('ছুটি','off'):d.pct+'%'}" class="${d.pct==null?'off':d.pct>=90?'ok':d.pct>=60?'warn':'bad'}${i===6?' now':''}"><u style="height:${d.pct==null?8:Math.max(8,Math.round(d.pct/mx*100))}%"></u><em>${(window.LANG==='en'?WE:WD)[d.wd]}</em></i>`).join('')}</div></div>`;
  }

  /* ── ৩. টেবিল সারির পলিশ ── */
  function expMin(a){
    let exp=(DB.settings&&DB.settings.expectedCheckIn)||'09:00';
    try{const sh=JSON.parse(localStorage.getItem('ss_att_shift')||'{}')[a.staffId];if(sh&&sh.in)exp=sh.in;}catch(e){}
    const p=exp.split(':').map(Number);return p[0]*60+(p[1]||0);
  }
  const rel=k=>{
    const t=_attTodayKey();if(k===t)return L('আজ','Today');
    const y=new Date(Date.now()-DAY).toLocaleDateString('en-CA');return k===y?L('গতকাল','Yesterday'):'';
  };
  function rows(){
    const tb=document.getElementById('attendanceBody');if(!tb)return;
    const target=((DB.settings&&+DB.settings.workHours)||8)*3600000;
    [...tb.rows].forEach(tr=>{
      if(tr.dataset.aty||tr.cells.length<6)return;
      const btn=tr.querySelector('button[onclick*="openManualAttendanceModal"]');if(!btn)return;
      const m=/'([^']+)'/.exec(btn.getAttribute('onclick')||'');const a=m&&(DB.attendance||[]).find(x=>x.id===m[1]);if(!a)return;
      tr.dataset.aty='1';
      /* স্টাফ: অবতার */
      const c0=tr.cells[0];c0.innerHTML=`<span class="aty-who"><span class="aty-av" aria-hidden="true" data-no-i18n>${E(String(a.staffName||'?').trim().charAt(0))}</span><b data-no-i18n>${E(a.staffName)}</b></span>`;
      /* তারিখ: আজ/গতকাল + বার */
      const d=new Date(a.date+'T00:00:00'),wd=isNaN(d)?'':(window.LANG==='en'?WE:WD)[d.getDay()],r=rel(a.date);
      tr.cells[1].innerHTML=`<span class="aty-d" data-no-i18n>${E(a.date)}<small>${r?`<em>${r}</em> · `:''}${wd}</small></span>`;
      /* চেক-ইন: সময়মতো / দেরি মিনিট */
      if(a.checkIn){
        const ci=new Date(a.checkIn),late=_attIsLate(a.checkIn,a.staffId),lm=ci.getHours()*60+ci.getMinutes()-expMin(a);
        const chip=late?`<em class="aty-ch w">${L(`দেরি ${N(Math.max(lm,1))} মি`,`${Math.max(lm,1)}m late`)}</em>`:`<em class="aty-ch ok">${L('সময়মতো','On time')}</em>`;
        tr.cells[2].innerHTML=`<span class="aty-tm" data-no-i18n>${tr.cells[2].textContent.replace(/দেরি|Late/,'').trim()}${chip}</span>`;
      }
      /* মোট সময়: লক্ষ্যের তুলনায় বার */
      if(a.checkIn){
        const end=a.checkOut?new Date(a.checkOut):new Date(),ms=Math.max(0,end-new Date(a.checkIn)),pc=Math.min(100,Math.round(ms/target*100));
        const cls=!a.checkOut?'run':ms>=target?'ok':ms>=target*.75?'warn':'bad';
        const diff=ms-target,dm=Math.round(Math.abs(diff)/60000);
        const note=!a.checkOut?L('চলছে','running'):diff>=0?(dm>=15?`+${dur(Math.abs(diff))}`:''):`−${dur(Math.abs(diff))}`;
        const _cl=tr.cells[4].cloneNode(true);_cl.querySelectorAll('.ax-tag,small').forEach(e=>e.remove());const durTxt=_cl.textContent.trim();
      tr.cells[4].innerHTML=`<div class="aty-dur ${cls}" data-no-i18n><span>${durTxt}</span><i><u style="width:${pc}%"></u></i>${note?`<small>${note}</small>`:''}</div>`;
      }
      /* অ্যাকশন বাটনে লেবেল */
      tr.querySelectorAll('button').forEach(b=>{
        const oc=b.getAttribute('onclick')||'';
        if(!b.getAttribute('aria-label')){const t=/openManual/.test(oc)?L('সম্পাদনা','Edit'):/delete/i.test(oc)?L('মুছুন','Delete'):'';if(t){b.setAttribute('aria-label',t);b.setAttribute('title',t);}}
      });
    });
  }

  function refresh(){
    const pg=document.getElementById('page-attendance');if(!pg||typeof DB==='undefined')return;
    try{tagSections(pg);tabs(pg);hero(pg);tagSections(pg);rows();}catch(e){console.error(e);}
  }
  const o=window.renderAttendance;
  if(typeof o==='function')window.renderAttendance=function(){const r=o.apply(this,arguments);setTimeout(refresh,0);setTimeout(refresh,500);return r;};
  setInterval(()=>{const pg=document.getElementById('page-attendance');if(pg&&pg.classList.contains('active')&&!document.hidden){try{hero(pg);}catch(e){}}},60000);
  window.atyRefresh=refresh;window.atyTab=setTab;
})();
