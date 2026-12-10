/* ══ হাজিরা প্লাস ৪ (v120): লাইভ কাজের ঘড়ি, স্টাফভিত্তিক হিট-ক্যালেন্ডার, টুলবার সাজ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const tm=iso=>iso?new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—';
  const hh=h=>h>0?(Math.floor(h)+L('ঘ ','h ')+Math.round((h%1)*60)+L('মি','m')):'—';
  const pad=n=>String(n).padStart(2,'0');

  // ── লাইভ কাজের ঘড়ি ──
  function me(){try{return _attWhoAmI();}catch(e){return null;}}
  function live(){
    const box=$('attendanceCheckBox');if(!box)return;const who=me();if(!who)return;
    let el=$('axxLive');
    const rec=(DB.attendance||[]).find(a=>a.staffId===who.id&&a.date===today());
    if(!rec||!rec.checkIn){if(el)el.remove();return;}
    const goal=(typeof _axH==='function'?_axH(who.id):8)||8;
    const end=rec.checkOut?new Date(rec.checkOut):new Date(),h=Math.max(0,(end-new Date(rec.checkIn))/3600000),p=Math.min(100,Math.round(h/goal*100));
    if(!el){el=document.createElement('div');el.id='axxLive';el.className='axx-live';el.setAttribute('role','timer');box.insertBefore(el,box.firstElementChild.nextSibling);}
    const r=26,c=2*Math.PI*r;
    el.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${p>=100?'#7CFFB2':'#fff'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">${p}%</text></svg><div><b data-no-i18n>${hh(h)}</b><small>${rec.checkOut?L('আজকের কাজ সম্পন্ন','Day complete'):L('চলছে','Running')} · ${L('লক্ষ্য','Goal')} ${goal}${L('ঘ','h')} · ${L('ইন','In')} ${tm(rec.checkIn)}</small></div>`;
  }
  setInterval(()=>{if(document.getElementById('page-attendance')&&document.getElementById('page-attendance').classList.contains('active'))live();},30000);

  // ── হিট-ক্যালেন্ডার ──
  let cs=null,cm='';
  const SC={p:['#0a7d43','#fff'],late:['#e08a00','#fff'],a:['#d92d20','#fff'],l:['#2f6fed','#fff'],o:['var(--card2)','var(--text2)'],'':['transparent','var(--text2)']};
  const LB=()=>({p:L('উপস্থিত','Present'),late:L('দেরি','Late'),a:L('অনুপস্থিত','Absent'),l:L('ছুটি','Leave'),o:L('বন্ধ','Off')});
  window.axxCal=function(id,m,keep){
    const P=_axPeople();cs=id||cs||(P[0]&&P[0].id);cm=m||cm||_axMonth();
    const html=calHtml(P);
    if(keep&&$('modalBox')&&$('modalBox').classList.contains('axx-modal')){$('modalBody').innerHTML=html;return;}
    openModal('🗓️ '+L('হাজিরা ক্যালেন্ডার','Attendance calendar'),html,`<button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);$('modalBox').classList.add('axx-modal');
  };
  function calHtml(P){
    const [y,mo]=cm.split('-').map(Number),n=_axDays(cm),first=new Date(y,mo-1,1).getDay(),t=today();
    const cells=[];for(let i=0;i<first;i++)cells.push('<i></i>');
    const cnt={p:0,late:0,a:0,l:0,o:0};let hrs=0,wd=0;
    for(let d=1;d<=n;d++){
      const k=`${cm}-${pad(d)}`,st=_axState(cs,k),rec=_axRec(cs,k),h=rec?_axHrs(rec):0;
      if(st&&cnt[st]!==undefined)cnt[st]++;hrs+=h;if(st==='p'||st==='late'||st==='a')wd++;
      const [bg,fg]=SC[st]||SC[''];
      cells.push(`<button type="button" class="axx-d ${k===t?'today':''}" style="background:${bg};color:${fg}" onclick="axxDay('${k}')" aria-label="${k} ${st?LB()[st]:''}"><b>${d}</b>${h?`<small>${h.toFixed(1)}</small>`:''}</button>`);
    }
    const pres=cnt.p+cnt.late,score=wd?Math.round(100*cnt.p/wd):0;
    const nm=cm.slice(0,4)==='0000'?cm:new Date(y,mo-1,1).toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'});
    return `<div class="axx-top"><select onchange="axxCal(this.value,null,true)" aria-label="${L('স্টাফ','Staff')}">${P.map(p=>`<option value="${p.id}" ${p.id===cs?'selected':''}>${E(p.name)}</option>`).join('')}</select><div class="ax-nav"><button class="btn btn-ghost btn-sm" onclick="axxShift(-1)" aria-label="${L('আগের মাস','Previous')}">◀</button><b>${nm}</b><button class="btn btn-ghost btn-sm" onclick="axxShift(1)" aria-label="${L('পরের মাস','Next')}">▶</button></div></div>
      <div class="axx-sum"><div><b>${pres}</b><small>${L('উপস্থিত','Present')}</small></div><div><b>${cnt.late}</b><small>${L('দেরি','Late')}</small></div><div><b>${cnt.a}</b><small>${L('অনুপস্থিত','Absent')}</small></div><div><b>${cnt.l}</b><small>${L('ছুটি','Leave')}</small></div><div><b>${score}%</b><small>${L('সময়ানুবর্তিতা','On-time')}</small></div><div><b data-no-i18n>${hh(hrs)}</b><small>${L('মোট কাজ','Total hours')}</small></div></div>
      <div class="axx-wk" aria-hidden="true">${(en()?['S','M','T','W','T','F','S']:['র','সো','ম','বু','বৃ','শু','শ']).map(x=>`<span>${x}</span>`).join('')}</div><div class="axx-g">${cells.join('')}</div>
      <div class="axx-lg">${Object.entries(LB()).map(([k,v])=>`<span><i style="background:${SC[k][0]}"></i>${v}</span>`).join('')}</div><div id="axxDet" class="axx-det" aria-live="polite">${L('কোনো দিনে ট্যাপ করুন','Tap a day for details')}</div>`;
  }
  window.axxShift=function(d){const [y,m]=cm.split('-').map(Number),x=new Date(y,m-1+d,1);cm=x.getFullYear()+'-'+pad(x.getMonth()+1);axxCal(cs,cm,true);};
  window.axxDay=function(k){
    const r=_axRec(cs,k),st=_axState(cs,k),o=$('axxDet');if(!o)return;
    o.innerHTML=`<b data-no-i18n>${k}</b> — ${st?LB()[st]:L('ভবিষ্যৎ','Upcoming')}${r?` · ${L('ইন','In')} ${tm(r.checkIn)} · ${L('আউট','Out')} ${tm(r.checkOut)} · ${hh(_axHrs(r))}${r.note?` · <i data-no-i18n>${E(r.note)}</i>`:''}`:''}`;
  };

  // ── বোতাম ──
  function btn(){const b=$('ax2Btns');if(!b||b.querySelector('.axx'))return;b.insertAdjacentHTML('beforeend',`<button class="btn btn-ghost btn-sm axx" onclick="axxCal()">🗓️ ${L('ক্যালেন্ডার','Calendar')}</button>`);}
  const o=window.renderAttendance;window.renderAttendance=function(){const r=o.apply(this,arguments);try{btn();live();}catch(e){console.error(e);}return r;};
  const oc=window.closeModal;window.closeModal=function(){const r=oc.apply(this,arguments);try{$('modalBox').classList.remove('axx-modal');}catch(e){}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ক্যালেন্ডার":"Calendar"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
