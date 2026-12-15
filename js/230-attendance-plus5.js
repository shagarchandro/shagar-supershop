/* ══ হাজিরা প্লাস ৫ (v204): আজকের বোর্ড — কে আছেন/আসেননি/ছুটিতে, চেক-আউট বাকির সতর্কতা ও এক ক্লিকে ঠিক করা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const tm=iso=>iso?new Date(iso).toLocaleTimeString(en()?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit'}):'—';
  const day=()=>_attTodayKey();

  function state(){
    const t=day(),A=DB.attendance||[],P=_axPeople(),off=_axIsOff(t);
    const rows=P.map(p=>{
      const r=A.find(a=>a.staffId===p.id&&a.date===t),stale=A.find(a=>a.staffId===p.id&&a.date<t&&!a.checkOut&&a.checkIn);
      const lv=_axLeave(p.id,t);
      let s='absent';if(r&&r.checkIn)s=r.checkOut?'done':'in';else if(lv)s='leave';else if(off)s='off';
      return {p,r,stale,s,late:!!(r&&r.checkIn&&_attIsLate(r.checkIn,p.id))};
    });
    return {rows,t,off};
  }
  window.ax5Fix=function(id){openManualAttendanceModal(id);};
  window.ax5Close=function(id){
    const a=(DB.attendance||[]).find(x=>x.id===id);if(!a)return;
    const sh=(()=>{try{return JSON.parse(localStorage.getItem('ss_att_shift')||'{}')[a.staffId];}catch(e){return null;}})();
    const hrs=(sh&&+sh.hrs)||_ax.hrs||8,out=new Date(new Date(a.checkIn).getTime()+hrs*3600000);
    confirm2(L(`${a.staffName} — ${a.date} তারিখের চেক-আউট ${tm(out.toISOString())} (${N(hrs)} ঘণ্টা পর) ধরে বন্ধ করবেন?`,`Close ${a.staffName}'s ${a.date} record with checkout at ${tm(out.toISOString())} (${hrs}h after check-in)?`),()=>{
      a.checkOut=out.toISOString();a.note=((a.note||'')+' · '+L('চেক-আউট ভুলে যাওয়ায় শিফট শেষে ধরা','auto-closed at end of shift')).replace(/^ · /,'');
      save(KEYS.attendance,DB.attendance);try{logActivity('🕒','চেক-আউট ঠিক করা',a.staffName+' — '+a.date);}catch(e){}
      toast(L('ঠিক করা হয়েছে ✔','Fixed ✔'),'success');renderAttendance();
    },L('বন্ধ করুন','Close it'));
  };
  window.ax5Mark=function(sid){
    openManualAttendanceModal();
    setTimeout(()=>{try{$('ma_staff').value=sid;}catch(e){}},40);
  };
  window.ax5Out=function(sid){
    const A=DB.attendance,r=A.find(a=>a.staffId===sid&&a.date===day());if(!r||r.checkOut)return;
    r.checkOut=new Date().toISOString();save(KEYS.attendance,A);toast(L('চেক-আউট হয়েছে ✔','Checked out ✔'),'success');renderAttendance();
  };

  function board(){
    const {rows,off}=state(),n=k=>rows.filter(r=>r.s===k).length,total=rows.filter(r=>r.s!=='off').length;
    const stale=rows.filter(r=>r.stale);
    const chip=r=>{
      const m={in:['🟢',L('আছেন','In')],done:['✅',L('শেষ','Done')],absent:['🔴',L('আসেননি','Absent')],leave:['🔵',L('ছুটিতে','On leave')],off:['⚪',L('ছুটির দিন','Day off')]}[r.s];
      return `<div class="ax5-p ${r.s}"><span class="pg-av" aria-hidden="true" data-no-i18n>${E(r.p.name.trim().charAt(0))}</span><span class="ax5-n"><b data-no-i18n>${E(r.p.name)}</b><small data-no-i18n>${m[0]} ${m[1]}${r.r&&r.r.checkIn?` · ${tm(r.r.checkIn)}${r.r.checkOut?' → '+tm(r.r.checkOut):''}`:''}${r.late?` · <u>${L('দেরি','late')}</u>`:''}</small></span>
        ${r.s==='absent'?`<button type="button" class="btn btn-ghost btn-sm" onclick="ax5Mark('${E(r.p.id)}')">${L('হাজিরা দিন','Mark')}</button>`:r.s==='in'?`<button type="button" class="btn btn-ghost btn-sm" onclick="ax5Out('${E(r.p.id)}')">${L('চেক-আউট','Out')}</button>`:''}</div>`;};
    return `<div class="ax5" id="ax5"><div class="ax5-h"><h4>👥 ${L('আজকের বোর্ড','Today\'s board')}</h4><span class="ax5-s" data-no-i18n>🟢 ${N(n('in'))} · ✅ ${N(n('done'))} · 🔴 ${N(n('absent'))}${n('leave')?' · 🔵 '+N(n('leave')):''} <small>/ ${N(total)}</small></span></div>
      ${off?`<p class="pf-n">${L('আজ সাপ্তাহিক/সরকারি ছুটির দিন — অনুপস্থিত গণনা হচ্ছে না।','Today is a day off — absences are not counted.')}</p>`:''}
      <div class="ax5-g">${rows.map(chip).join('')}</div>
      ${stale.length?`<div class="ax5-w"><b>⚠️ ${L('চেক-আউট বাকি','Missing check-out')}</b>${stale.map(r=>`<div><span data-no-i18n>${E(r.p.name)} · ${E(r.stale.date)} · ${L('চেক-ইন','in')} ${tm(r.stale.checkIn)}</span><button type="button" class="btn btn-primary btn-sm" onclick="ax5Close('${E(r.stale.id)}')">${L('শিফট শেষে ধরুন','Auto-close')}</button><button type="button" class="btn btn-ghost btn-sm" onclick="ax5Fix('${E(r.stale.id)}')">✏️</button></div>`).join('')}</div>`:''}</div>`;
  }
  const o=window.renderAttendance;
  window.renderAttendance=function(){const r=o.apply(this,arguments);try{
    const box=$('attStats');if(!box)return r;let w=$('ax5');
    const html=board();if(w)w.outerHTML=html;else box.insertAdjacentHTML('beforebegin',html);
  }catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"আজকের বোর্ড":"Today's board","চেক-আউট বাকি":"Missing check-out"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
