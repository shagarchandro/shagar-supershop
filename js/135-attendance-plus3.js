/* ══ হাজিরা প্লাস ৩ (v108): বেতন হিসাব (কর্তন/ওভারটাইম) ও পেরোলে প্রয়োগ, স্টাফ প্রোফাইল, টিম ড্যাশবোর্ড, প্রিন্ট রেজিস্টার ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const PY='ss_att_pay';
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const cfg=()=>Object.assign({lateN:3,otMul:1.5,absent:true},_asLS(PY,{}));
  const mkey=d=>d.slice(0,7);
  const tm=iso=>iso?new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—';
  const hh=h=>h?(Math.floor(h)+L('ঘ ','h ')+Math.round((h%1)*60)+L('মি','m')):'—';
  const ds=(m,i)=>m+'-'+String(i).padStart(2,'0');
  const workDays=m=>{let n=0;for(let i=1;i<=_axDays(m);i++)if(!_axIsOff(ds(m,i)))n++;return n;};
  const salOf=id=>{const s=(DB.staff||[]).find(x=>x.id===id);return s?+s.salary||0:0;};

  // ── মাসিক হিসাব ──
  function calc(m){
    const c=cfg(),W=Math.max(1,workDays(m)),ST=_axStats(m);
    return ST.filter(s=>s.id!=='owner'&&salOf(s.id)>0).map(s=>{
      const sal=salOf(s.id),daily=sal/W,hr=daily/(_axH(s.id)||8);
      const ad=c.absent?s.ab*daily:0,ld=c.lateN>0?Math.floor(s.late/c.lateN)*daily:0,ot=s.ot*hr*c.otMul;
      return {s,sal,daily,ad,ld,ot,net:ot-ad-ld};
    });
  }
  let pm='';
  const mon=()=>pm||_axMonth();
  window.ax3Pay=function(keep){
    const m=mon(),c=cfg(),R=calc(m),r0=v=>Math.round(v);
    const html=`<div class="ax-nav"><button class="btn btn-ghost btn-sm" onclick="ax3Shift(-1)" aria-label="${L('আগের মাস','Previous month')}">◀</button><b data-no-i18n>${m}</b><button class="btn btn-ghost btn-sm" onclick="ax3Shift(1)" aria-label="${L('পরের মাস','Next month')}">▶</button></div>
      <div class="ax3-set"><label class="rc-tg"><input type="checkbox" ${c.absent?'checked':''} onchange="ax3Set('absent',this.checked)"> ${L('অনুপস্থিত দিনের বেতন কাটুন','Deduct absent days')}</label>
      <label>${L('প্রতি','Every')} <input type="number" min="0" value="${c.lateN}" style="width:56px" onchange="ax3Set('lateN',+this.value)"> ${L('দেরিতে ১ দিনের বেতন কাটুন (০ = বন্ধ)','late arrivals = 1 day deduction (0 = off)')}</label>
      <label>${L('ওভারটাইম হার ×','Overtime rate ×')} <input type="number" min="1" step="0.25" value="${c.otMul}" style="width:60px" onchange="ax3Set('otMul',+this.value)"></label></div>
      ${R.length?`<div class="ax-rscroll"><table class="ax-rep" data-no-i18n><thead><tr><th>${L('স্টাফ','Staff')}</th><th>${L('বেতন','Salary')}</th><th>${L('অনুপঃ','Abs')}</th><th>${L('দেরি','Late')}</th><th>OT ${L('ঘণ্টা','hrs')}</th><th>${L('কর্তন','Deduct')}</th><th>OT ${L('যোগ','Add')}</th><th>${L('নেট','Net')}</th></tr></thead><tbody>${R.map(x=>`<tr><td>${_esc(x.s.name)}</td><td>${fmt(x.sal)}</td><td>${x.s.ab}</td><td>${x.s.late}</td><td>${x.s.ot.toFixed(1)}</td><td class="sa-neg">${x.ad+x.ld?'−'+fmt(r0(x.ad+x.ld)):'—'}</td><td class="sa-pos">${x.ot?'+'+fmt(r0(x.ot)):'—'}</td><td><b class="${x.net<0?'sa-neg':x.net>0?'sa-pos':''}">${x.net>0?'+':''}${fmt(r0(x.net))}</b></td></tr>`).join('')}</tbody></table></div>
      <p class="pf-n">${L('দৈনিক হার = মাসিক বেতন ÷ কর্মদিবস। অনুপস্থিত = ছুটি/বন্ধ ছাড়া যেদিন হাজিরা নেই। এটি হিসাব — "পেরোলে প্রয়োগ" না চাপা পর্যন্ত কিছু বদলায় না।','Daily rate = salary ÷ working days. Absent = no record on a working day without approved leave. This is only a calculation until you press "Apply to payroll".')}</p>`:`<p class="pf-n">${L('বেতন সেট করা কোনো স্টাফ নেই।','No staff with a salary set.')}</p>`}`;
    if(keep===true&&$('modalBox').classList.contains('ax3-modal')){$('modalBody').innerHTML=html;return;}
    openModal('🧮 '+L('হাজিরা অনুযায়ী বেতন হিসাব','Attendance-based pay'),html,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-ghost" onclick="ax3PayExp()">📥 Excel</button>${own()?`<button class="btn btn-primary" onclick="ax3PayApply()">✔ ${L('পেরোলে প্রয়োগ','Apply to payroll')}</button>`:''}`);
    $('modalBox').classList.add('ax3-modal');
  };
  window.ax3Shift=function(n){const [y,mo]=mon().split('-').map(Number),d=new Date(y,mo-1+n,1);pm=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');ax3Pay(true);};
  window.ax3Set=function(k,v){const c=_asLS(PY,{});c[k]=v;_asSv(PY,c);ax3Pay(true);};
  window.ax3PayExp=function(){
    const R=calc(mon());if(!R.length){toast(L('কিছু নেই','Nothing to export'),'warn');return;}
    _exportRows([[L('স্টাফ','Staff'),L('বেতন','Salary'),L('অনুপস্থিত','Absent'),L('দেরি','Late'),L('ওভারটাইম ঘণ্টা','OT hours'),L('কর্তন','Deduction'),L('ওভারটাইম যোগ','OT pay'),L('নেট','Net')],...R.map(x=>[x.s.name,x.sal,x.s.ab,x.s.late,+x.s.ot.toFixed(1),Math.round(x.ad+x.ld),Math.round(x.ot),Math.round(x.net)])],{file:'attendance-pay-'+mon(),title:L('হাজিরা অনুযায়ী বেতন','Attendance-based pay')+' '+mon()});
  };
  window.ax3PayApply=function(){
    const m=mon(),R=calc(m),P=(DB.payroll||[]).filter(p=>p.month===m);
    if(!P.length){toast(L('এই মাসের পেরোল আগে তৈরি করুন (বেতন পেজ)','Generate this month\'s payroll first (Payroll page)'),'warn');return;}
    let n=0,sk=0;
    confirm2(L(`${m} মাসের বাকি (due) পেরোলে কর্তন ও ওভারটাইম বসাবে। আগে প্রয়োগ করা থাকলে নতুন হিসাবে বদলাবে। এগোবেন?`,`Apply deductions and overtime to ${m}'s due payroll rows? A previous application is replaced.`),()=>{
      R.forEach(x=>{const p=P.find(q=>q.staffId===x.s.id);if(!p||p.status!=='due'){sk++;return;}
        if(!p._att)p._att={bonus:+p.bonus||0,deduction:+p.deduction||0};
        p.bonus=p._att.bonus+Math.round(x.ot);p.deduction=p._att.deduction+Math.round(x.ad+x.ld);p.amount=Math.max(0,(+p.baseAmount||0)+p.bonus-p.deduction);p.attNote=`OT ${x.s.ot.toFixed(1)}h, ${L('অনুপঃ','abs')} ${x.s.ab}, ${L('দেরি','late')} ${x.s.late}`;n++;});
      save(KEYS.payroll,DB.payroll);try{logActivity('🧮','হাজিরা বেতনে প্রয়োগ',`${m} — ${n}টি`);}catch(e){}
      try{if(typeof renderPayroll==='function')renderPayroll();}catch(e){}
      toast(L(`${n}টি প্রয়োগ হয়েছে${sk?`, ${sk}টি বাদ (পরিশোধিত/নেই)`:''}`,`${n} applied${sk?`, ${sk} skipped (paid/missing)`:''}`),'success');
    },L('হ্যাঁ, প্রয়োগ করুন','Yes, apply'),'btn-primary');
  };

  // ── স্টাফ প্রোফাইল ──
  window.ax3Prof=function(id){
    const P=_axPeople();id=id||(P[0]&&P[0].id);const p=P.find(x=>x.id===id);if(!p)return;const m=_axMonth(),t=today();
    const rec=(DB.attendance||[]).filter(a=>a.staffId===id&&a.checkIn),ins=rec.map(a=>{const d=new Date(a.checkIn);return d.getHours()*60+d.getMinutes();}),outs=rec.filter(a=>a.checkOut).map(a=>{const d=new Date(a.checkOut);return d.getHours()*60+d.getMinutes();});
    const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null,f=v=>v==null?'—':String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
    // স্ট্রিক: পরপর উপস্থিত কর্মদিবস (আজ থেকে পিছনে)
    let streak=0;for(let i=0;i<120;i++){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d),s=_axState(id,k);if(s==='o'||s==='l'||(i===0&&s===''))continue;if(s==='p'||s==='late')streak++;else break;}
    const mo=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),s=_axStats(k).find(x=>x.id===id);mo.push([k.slice(5),s?s.pct:0,s?s.late:0]);}
    const cur=_axStats(m).find(x=>x.id===id)||{pr:0,late:0,ab:0,lv:0,hrs:0,ot:0,pct:0};
    const n=_axDays(m),first=new Date(m+'-01T00:00:00').getDay(),cells=[];for(let i=0;i<first;i++)cells.push('<i></i>');
    for(let i=1;i<=n;i++){const d=ds(m,i),s=_axState(id,d);cells.push(`<i class="ax3-d ${s}" title="${d}" data-no-i18n>${i}</i>`);}
    openModal('📇 '+p.name,`<select onchange="ax3Prof(this.value)" style="width:100%;margin-bottom:8px" aria-label="${L('স্টাফ','Staff')}">${P.map(x=>`<option value="${_esc(x.id)}" ${x.id===id?'selected':''}>${_esc(x.name)}</option>`).join('')}</select>
      <div class="pp3x-k" data-no-i18n><div class="pp3x-c"><small>${L('এ মাসের উপস্থিতি','This month')}</small><b>${cur.pct}%</b></div><div class="pp3x-c"><small>${L('গড় আসা','Avg in')}</small><b>${f(avg(ins))}</b></div><div class="pp3x-c"><small>${L('গড় যাওয়া','Avg out')}</small><b>${f(avg(outs))}</b></div><div class="pp3x-c"><small>${L('টানা উপস্থিতি','Streak')}</small><b>${streak} ${L('দিন','d')}</b></div><div class="pp3x-c"><small>${L('দেরি / অনুপঃ / ছুটি','Late / Abs / Leave')}</small><b>${cur.late} / ${cur.ab} / ${cur.lv}</b></div><div class="pp3x-c"><small>${L('মোট কাজ / OT','Hours / OT')}</small><b>${cur.hrs.toFixed(0)}h / ${cur.ot.toFixed(1)}h</b></div></div>
      <h4 class="st-h">${m}</h4><div class="ax3-cal">${['র','সো','ম','বু','বৃ','শু','শ'].map(x=>`<b>${en()?'':x}</b>`).join('')}${cells.join('')}</div>
      <h4 class="st-h">${L('গত ৬ মাসের উপস্থিতি %','Attendance % — last 6 months')}</h4><div class="sa2-m" data-no-i18n>${mo.map(([k,v,l])=>`<div title="${k}: ${v}% · ${l} late"><span style="height:${Math.max(4,v*0.6)}px;background:var(--adm,#0a7d43)"></span><small>${k} · ${v}%</small></div>`).join('')}</div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };

  // ── টিম ড্যাশবোর্ড ──
  window.ax3Team=function(){
    const t=today(),P=_axPeople();
    const rows=P.map(p=>{const r=_axRec(p.id,t),s=_axState(p.id,t);return {p,r,s};});
    const tag={p:L('✓ সময়মতো','✓ On time'),late:L('⏰ দেরি','⏰ Late'),a:L('✕ আসেননি','✕ Absent'),l:L('🏖️ ছুটি','🏖️ Leave'),o:L('· বন্ধ','· Off'),'':L('— এখনো না','— Not yet')};
    const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d);if(_axIsOff(k)){days.push([k,null]);continue;}const pr=P.filter(p=>{const s=_axState(p.id,k);return s==='p'||s==='late';}).length;days.push([k,P.length?Math.round(pr/P.length*100):0]);}
    const inNow=rows.filter(x=>x.r&&x.r.checkIn&&!x.r.checkOut).length;
    openModal('📅 '+L('টিম ড্যাশবোর্ড — আজ','Team dashboard — today'),`<div class="sa2-k" data-no-i18n><div><small>${L('উপস্থিত','Present')}</small><b>${rows.filter(x=>x.s==='p'||x.s==='late').length}/${P.length}</b></div><div><small>${L('এখন কাজে','On shift now')}</small><b>${inNow}</b></div><div><small>${L('দেরি','Late')}</small><b>${rows.filter(x=>x.s==='late').length}</b></div></div>
      <div class="tbl-wrap"><table class="tbl" data-no-i18n><thead><tr><th>${L('স্টাফ','Staff')}</th><th>${L('অবস্থা','Status')}</th><th>${L('আসা','In')}</th><th>${L('যাওয়া','Out')}</th></tr></thead><tbody>${rows.map(({p,r,s})=>`<tr><td>${_esc(p.name)}</td><td>${tag[s]||''}</td><td>${r?tm(r.checkIn):'—'}</td><td>${r?tm(r.checkOut):'—'}</td></tr>`).join('')}</tbody></table></div>
      <h4 class="st-h">${L('গত ১৪ দিনে দলের উপস্থিতি %','Team attendance % — last 14 days')}</h4><div class="sa2-m" data-no-i18n>${days.map(([k,v])=>`<div title="${k}${v==null?' (off)':': '+v+'%'}"><span style="height:${v==null?3:Math.max(4,v*0.6)}px;background:${v==null?'var(--border)':'var(--adm,#0a7d43)'}"></span><small>${k.slice(8)}</small></div>`).join('')}</div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };

  // ── প্রিন্ট রেজিস্টার ──
  window.ax3Print=function(){
    const m=_axMonth(),n=_axDays(m),ST=_axStats(m),sh=_esc((DB.settings&&DB.settings.name)||'SuperShop'),ic={p:'✓',late:'⏰',a:'✕',l:'L',o:'·'};
    const hd=Array.from({length:n},(_,i)=>`<th>${i+1}</th>`).join('');
    const html=`<div class="ax3-pr"><h2>${sh} — ${L('হাজিরা রেজিস্টার','Attendance register')} ${m}</h2><table><thead><tr><th>${L('স্টাফ','Staff')}</th>${hd}<th>${L('উপঃ','P')}</th><th>${L('অনুপঃ','A')}</th><th>${L('দেরি','Late')}</th><th>${L('স্বাক্ষর','Signature')}</th></tr></thead><tbody>${ST.map(s=>`<tr><td>${_esc(s.name)}</td>${Array.from({length:n},(_,i)=>`<td>${ic[_axState(s.id,ds(m,i+1))]||''}</td>`).join('')}<td>${s.pr}</td><td>${s.ab}</td><td>${s.late}</td><td></td></tr>`).join('')}</tbody></table><p>✓ ${L('উপস্থিত','Present')} · ⏰ ${L('দেরি','Late')} · ✕ ${L('অনুপস্থিত','Absent')} · L ${L('ছুটি','Leave')} · · ${L('বন্ধ','Off')}</p></div>`;
    const pa=$('printArea');pa.innerHTML=html;const st=document.createElement('style');st.id='ax3Page';st.textContent='@page{size:A4 landscape;margin:8mm}';document.head.appendChild(st);
    Object.assign(pa.style,{display:'block',position:'fixed',top:'0',left:'0',zIndex:'9999',background:'#fff',color:'#000',width:'100%'});
    let done=false;const fin=()=>{if(done)return;done=true;pa.style.cssText='display:none';pa.innerHTML='';const s=$('ax3Page');if(s)s.remove();window.removeEventListener('afterprint',fin);};
    window.addEventListener('afterprint',fin);setTimeout(()=>{try{window.print();}catch(e){}setTimeout(fin,1500);},150);
  };

  // ── বোতাম ──
  function bar(){
    const b=$('ax2Btns');if(!b||b.querySelector('.ax3'))return;
    b.insertAdjacentHTML('beforeend',`<button class="btn btn-ghost btn-sm ax3" onclick="ax3Team()">📅 ${L('টিম আজ','Team today')}</button><button class="btn btn-ghost btn-sm ax3" onclick="ax3Prof()">📇 ${L('স্টাফ প্রোফাইল','Staff profile')}</button>${own()?`<button class="btn btn-ghost btn-sm ax3" onclick="ax3Pay()">🧮 ${L('বেতন হিসাব','Pay calc')}</button>`:''}<button class="btn btn-ghost btn-sm ax3" onclick="ax3Print()">🖨️ ${L('রেজিস্টার প্রিন্ট','Print register')}</button>`);
  }
  const oc=window.closeModal;window.closeModal=function(){const r=oc.apply(this,arguments);try{$('modalBox').classList.remove('ax3-modal');}catch(e){}return r;};
  const o=window.renderAttendance;window.renderAttendance=function(){const r=o.apply(this,arguments);try{bar();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"হাজিরা রেজিস্টার":"Attendance register"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
