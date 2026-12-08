/* ══ হাজিরা প্লাস ২ (v99): কিয়স্ক (PIN), স্টাফভিত্তিক শিফট, সরকারি ছুটি, অন্তর্দৃষ্টি ও দেরির সতর্কতা ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const LS=_axLS,SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const hash=(id,pin)=>{let h=5381;const s='ss|'+id+'|'+pin;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return String(h);};
  const hm=ms=>{const m=Math.round(ms/60000);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
  const redraw=()=>{try{renderAttendance();}catch(e){}};

  // ── সরকারি ছুটি ──
  window.ax2Hol=function(){
    const H=LS('ss_att_hol',[]).sort((a,b)=>a.d.localeCompare(b.d));
    openModal(L('🎉 সরকারি/বিশেষ ছুটি','🎉 Public / special holidays'),`<p class="pf-n">${L('এই দিনগুলোতে কেউ অনুপস্থিত গণ্য হবে না।','Nobody is counted absent on these days.')}</p>
    ${own()?`<div class="ax2-f"><input id="ax2hd" type="date" aria-label="${L('তারিখ','Date')}"><input id="ax2hn" placeholder="${L('নাম, যেমন: ঈদুল ফিতর','Name, e.g. Eid')}" aria-label="${L('নাম','Name')}"><button class="btn btn-primary btn-sm" onclick="ax2HolAdd()">＋ ${L('যোগ','Add')}</button></div>`:''}
    <div>${H.length?H.map((h,i)=>`<div class="ax2-r"><span><b>${_esc(h.n||'—')}</b> <small>${h.d}</small></span>${own()?`<button class="btn btn-danger btn-sm" onclick="ax2HolDel('${h.d}')" aria-label="${L('মুছুন','Delete')}">🗑️</button>`:''}</div>`).join(''):`<p class="pp3-n">${L('কোনো ছুটি যোগ করা নেই','No holidays added')}</p>`}</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.ax2HolAdd=function(){const d=$('ax2hd').value,n=$('ax2hn').value.trim();if(!d){toast(L('তারিখ বাছুন','Pick a date'),'warn');return;}const H=LS('ss_att_hol',[]).filter(x=>x.d!==d);H.push({d,n});SV('ss_att_hol',H);try{logActivity('🎉','ছুটি যোগ',d+' '+n);}catch(e){}ax2Hol();redraw();};
  window.ax2HolDel=function(d){SV('ss_att_hol',LS('ss_att_hol',[]).filter(x=>x.d!==d));ax2Hol();redraw();};

  // ── স্টাফভিত্তিক শিফট ──
  window.ax2Shift=function(){
    const S=LS('ss_att_shift',{}),defIn=DB.settings.expectedCheckIn||'09:00';
    openModal(L('🕘 স্টাফভিত্তিক শিফট','🕘 Per-staff shifts'),`<p class="pf-n">${L(`ফাঁকা রাখলে সাধারণ নিয়ম (আসার সময় ${defIn}, ${_ax.hrs} ঘণ্টা) চলবে।`,`Leave blank to use the default (arrival ${defIn}, ${_ax.hrs} h).`)}</p>
    <div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('স্টাফ','Staff')}</th><th>${L('আসার সময়','Arrival')}</th><th>${L('কর্মঘণ্টা','Hours')}</th></tr></thead><tbody>${_axPeople().map(p=>`<tr><td data-l="">${_esc(p.name)}</td><td data-l="${L('আসার সময়','Arrival')}"><input type="time" class="ax2s-in" data-id="${p.id}" value="${(S[p.id]||{}).in||''}" ${own()?'':'disabled'} aria-label="${_esc(p.name)} — ${L('আসার সময়','arrival')}"></td><td data-l="${L('কর্মঘণ্টা','Hours')}"><input type="number" min="1" max="16" step="0.5" class="ax2s-h" data-id="${p.id}" value="${(S[p.id]||{}).hrs||''}" ${own()?'':'disabled'} placeholder="${_ax.hrs}" aria-label="${_esc(p.name)} — ${L('ঘণ্টা','hours')}"></td></tr>`).join('')}</tbody></table></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button>${own()?`<button class="btn btn-primary" onclick="ax2ShiftSave()">${L('💾 সেভ','💾 Save')}</button>`:''}`);
  };
  window.ax2ShiftSave=function(){
    const S={};document.querySelectorAll('.ax2s-in').forEach(i=>{const id=i.dataset.id,h=document.querySelector('.ax2s-h[data-id="'+id+'"]').value;if(i.value||h)S[id]={in:i.value||'',hrs:h?+h:0};});
    SV('ss_att_shift',S);try{logActivity('🕘','শিফট সেট','স্টাফভিত্তিক সময় সেভ');}catch(e){}closeModal();toast(L('সেভ হয়েছে ✅','Saved ✅'),'success');redraw();
  };

  // ── কিয়স্ক ──
  let kp=null,kpin='';
  window.ax2Kiosk=function(){
    kp=null;kpin='';const t=today(),P=LS('ss_att_pins',{});
    openModal(L('🖲️ হাজিরা কিয়স্ক','🖲️ Attendance kiosk'),`<p class="pf-n">${L('নিজের নাম চেপে PIN দিয়ে চেক-ইন/আউট করুন।','Tap your name and enter your PIN to check in/out.')}</p><div class="ax2-k">${_axPeople().map(p=>{const r=_axRec(p.id,t),st=!r?L('আসেননি','Not in'):r.checkOut?L('ছুটি হয়েছে','Left'):L('কাজে আছেন','Working');return `<button type="button" class="ax2-p ${!r?'':r.checkOut?'done':'in'}" onclick="ax2Pick('${p.id}')"><i>${_esc((p.name||'?').trim().charAt(0))}</i><b>${_esc(p.name)}</b><small>${st}${r?' · '+_attFmtTime(r.checkIn):''}${P[p.id]?'':' · '+L('PIN নেই','no PIN')}</small></button>`;}).join('')}</div>`,
    `${own()?`<button class="btn btn-ghost" onclick="ax2Pins()">🔑 ${L('PIN সেট করুন','Set PINs')}</button>`:''}<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.ax2Pick=function(id){
    const p=_axPeople().find(x=>x.id===id);if(!p)return;kp=id;kpin='';
    if(!LS('ss_att_pins',{})[id]){toast(L('এই স্টাফের PIN সেট করা নেই — মালিককে বলুন','No PIN set for this person — ask the owner'),'warn');return;}
    openModal(`🔐 ${_esc(p.name)}`,`<div class="ax2-pad"><div id="ax2dots" class="ax2-dots" aria-live="polite">○ ○ ○ ○</div><div class="ax2-keys">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button type="button" onclick="ax2Key('${k}')" aria-label="${k}">${k}</button>`).join('')}</div></div>`,`<button class="btn btn-ghost" onclick="ax2Kiosk()">← ${L('ফিরুন','Back')}</button>`);
  };
  window.ax2Key=function(k){
    if(k==='⌫')kpin=kpin.slice(0,-1);else if(k==='✓'){ax2Go();return;}else if(kpin.length<4)kpin+=k;
    const d=$('ax2dots');if(d)d.textContent=[0,1,2,3].map(i=>i<kpin.length?'●':'○').join(' ');
    if(kpin.length===4&&k!=='⌫')setTimeout(ax2Go,120);
  };
  window.ax2Go=function(){
    if(!kp)return;const id=kp,P=LS('ss_att_pins',{});
    if(hash(id,kpin)!==P[id]){kpin='';const d=$('ax2dots');if(d)d.textContent='○ ○ ○ ○';toast(L('PIN ভুল','Wrong PIN'),'error');return;}
    const p=_axPeople().find(x=>x.id===id),t=today();if(!DB.attendance)DB.attendance=[];
    const r=_axRec(id,t);let msg;
    if(!r){DB.attendance.push({id:`att${uid()}`,staffId:id,staffName:p.name,date:t,checkIn:new Date().toISOString(),checkOut:null,note:'কিয়স্ক'});msg=L('✅ চেক-ইন সফল','✅ Checked in');
      if(_attIsLate(new Date().toISOString(),id))msg+=' — '+L('দেরি হয়েছে','late');}
    else if(!r.checkOut){r.checkOut=new Date().toISOString();msg=L('👋 চেক-আউট সফল','👋 Checked out')+' ('+_attFmtDur(r.checkIn,r.checkOut)+')';}
    else{toast(L('আজকের হাজিরা সম্পন্ন','Today is already complete'),'info');ax2Kiosk();return;}
    save(KEYS.attendance,DB.attendance);try{logActivity('🕒',L('কিয়স্ক হাজিরা','Kiosk attendance'),p.name+' — '+msg);}catch(e){}
    toast(`${msg} — ${p.name}`,'success');kp=null;kpin='';redraw();ax2Kiosk();
  };
  window.ax2Pins=function(){
    if(!own())return;const P=LS('ss_att_pins',{});
    openModal(L('🔑 কিয়স্ক PIN সেট','🔑 Kiosk PINs'),`<p class="pf-n">${L('প্রতি জনের ৪ সংখ্যার PIN। ফাঁকা রাখলে আগেরটা থাকবে; ✕ চাপলে মুছে যাবে।','A 4-digit PIN per person. Leave blank to keep the old one.')}</p>${_axPeople().map(p=>`<div class="ax2-r"><span>${_esc(p.name)} <small>${P[p.id]?L('✓ সেট আছে','✓ set'):L('সেট নেই','not set')}</small></span><span><input type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" class="ax2-pin" data-id="${p.id}" placeholder="••••" aria-label="${_esc(p.name)} PIN"> ${P[p.id]?`<button class="btn btn-ghost btn-sm" onclick="ax2PinDel('${p.id}')" aria-label="${L('PIN মুছুন','Remove PIN')}">✕</button>`:''}</span></div>`).join('')}`,`<button class="btn btn-ghost" onclick="ax2Kiosk()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="ax2PinSave()">${L('💾 সেভ','💾 Save')}</button>`);
  };
  window.ax2PinSave=function(){const P=LS('ss_att_pins',{});let bad=0,n=0;document.querySelectorAll('.ax2-pin').forEach(i=>{if(!i.value)return;if(!/^\d{4}$/.test(i.value)){bad++;return;}P[i.dataset.id]=hash(i.dataset.id,i.value);n++;});if(bad){toast(L('PIN ঠিক ৪টি সংখ্যা হতে হবে','PIN must be exactly 4 digits'),'warn');return;}SV('ss_att_pins',P);if(n)try{logActivity('🔑','কিয়স্ক PIN',n+' জনের PIN সেট');}catch(e){}toast(L('সেভ হয়েছে ✅','Saved ✅'),'success');ax2Kiosk();};
  window.ax2PinDel=function(id){const P=LS('ss_att_pins',{});delete P[id];SV('ss_att_pins',P);ax2Pins();};

  // ── অন্তর্দৃষ্টি ──
  function insights(m){
    const n=_axDays(m),t=today();
    return _axPeople().map(p=>{
      let sumIn=0,cnt=0,late=0,early=0,streak=0,wd=[0,0,0,0,0,0,0],lastSt=[];
      for(let i=1;i<=n;i++){const d=m+'-'+String(i).padStart(2,'0');if(d>t)break;const s=_axState(p.id,d),r=_axRec(p.id,d);
        if(r&&r.checkIn){const c=new Date(r.checkIn);sumIn+=c.getHours()*60+c.getMinutes();cnt++;if(s==='late')late++;const h=_axHrs(r);if(r.checkOut&&h>0&&h<_axH(p.id)-.5)early++;}
        if(s==='a')wd[new Date(d+'T00:00:00').getDay()]++;
        if(s==='late'||s==='p'||s==='a')lastSt.push(s);}
      for(let i=lastSt.length-1;i>=0&&lastSt[i]==='late';i--)streak++;
      const ma=wd.indexOf(Math.max(...wd));
      return {p,avg:cnt?hm(sumIn/cnt*60000):'—',late,early,streak,absDay:Math.max(...wd)?ma:-1,absN:Math.max(...wd)};
    });
  }
  window.ax2Ins=function(){
    const m=_axMonth(),I=insights(m),D=en()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    openModal(`🔎 ${L('হাজিরা অন্তর্দৃষ্টি','Attendance insights')} — ${m}`,`<div class="ax-rscroll"><table class="ax-rep"><thead><tr><th>${L('স্টাফ','Staff')}</th><th>${L('গড় আসার সময়','Avg arrival')}</th><th>${L('দেরি','Late')}</th><th>${L('টানা দেরি','Late streak')}</th><th>${L('আগে চলে গেছেন','Left early')}</th><th>${L('বেশি অনুপস্থিত','Most absent on')}</th></tr></thead><tbody>${I.map(x=>`<tr><td data-no-i18n>${_esc(x.p.name)}</td><td>${x.avg}</td><td>${x.late}</td><td class="${x.streak>=3?'ax2-bad':''}">${x.streak}</td><td>${x.early}</td><td>${x.absDay>=0?D[x.absDay]+' ('+x.absN+')':'—'}</td></tr>`).join('')}</tbody></table></div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  // দেরির সতর্কতা: গত ৭ দিনে ৩+ দিন দেরি → দিনে একবার নোটিফিকেশন
  function alerts(){
    try{if(!own())return;const t=today(),done=LS('ss_att_alert',{});if(done.d!==t){done.d=t;done.ids=[];}
      const days=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);days.push(localDate(d));}
      _axPeople().forEach(p=>{const late=days.filter(d=>_axState(p.id,d)==='late').length;if(late>=3&&!done.ids.includes(p.id)){done.ids.push(p.id);addNotif(L('বারবার দেরি','Repeated late arrivals'),`${p.name} — ${L('গত ৭ দিনে '+late+' দিন দেরি','late '+late+' days in the last 7')}`);}});
      SV('ss_att_alert',done);}catch(e){console.error(e);}
  }
  setTimeout(alerts,9000);setInterval(alerts,3600000);

  // ── বোতাম বসানো ──
  function bar(){
    const page=$('page-attendance');if(!page)return;const tb=page.querySelector('.toolbar');if(!tb||$('ax2Btns'))return;
    tb.insertAdjacentHTML('beforeend',`<span id="ax2Btns" class="ax2-btns"><button class="btn btn-primary btn-sm" onclick="ax2Kiosk()">🖲️ ${L('কিয়স্ক','Kiosk')}</button><button class="btn btn-ghost btn-sm" onclick="ax2Ins()">🔎 ${L('অন্তর্দৃষ্টি','Insights')}</button><button class="btn btn-ghost btn-sm" onclick="ax2Shift()">🕘 ${L('শিফট','Shifts')}</button><button class="btn btn-ghost btn-sm" onclick="ax2Hol()">🎉 ${L('ছুটি','Holidays')}</button></span>`);
  }
  const o=window.renderAttendance;
  window.renderAttendance=function(){const r=o.apply(this,arguments);try{bar();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"কিয়স্ক":"Kiosk","অন্তর্দৃষ্টি":"Insights","শিফট":"Shifts","ছুটি":"Holidays"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
