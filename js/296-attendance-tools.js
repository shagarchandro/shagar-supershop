/* ══ হাজিরা টুলস (v273): টিম আজ, বেতন হিসাব, রেজিস্টার প্রিন্ট (প্রিভিউ+অপশন) ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const tm=iso=>iso?new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—';
  const ds=(m,i)=>m+'-'+String(i).padStart(2,'0');
  const loc=()=>en()?'en-GB':'bn-BD';
  const dur=min=>{min=Math.max(0,Math.round(min));const h=Math.floor(min/60),m=min%60;return (h?N(h)+L('ঘ ','h '):'')+N(m)+L('মি','m');};
  const staffOf=id=>(DB.staff||[]).find(s=>s.id===id)||{};
  const av=p=>`<span class="tly-av" aria-hidden="true">${E((p.name||'?').trim().charAt(0).toUpperCase())}</span>`;
  const signed=v=>(v<0?'−':v>0?'+':'')+fmt(Math.abs(v));
  const expMin=id=>{let exp=DB.settings.expectedCheckIn||'09:00';try{const sh=id&&JSON.parse(localStorage.getItem('ss_att_shift')||'{}')[id];if(sh&&sh.in)exp=sh.in;}catch(e){}const [h,m]=exp.split(':').map(Number);return h*60+m;};
  const monthTitle=m=>{const [y,mo]=m.split('-').map(Number);return new Date(y,mo-1,1).toLocaleDateString(loc(),{month:'long',year:'numeric'});};
  const WD=()=>en()?['S','M','T','W','T','F','S']:['র','সো','ম','বু','বৃ','শু','শ'];

  /* ───────────── টিম আজ ───────────── */
  window.ax3Team=function(){
    const t=today(),P=_axPeople(),now=new Date();
    const rows=P.map(p=>{const r=_axRec(p.id,t),s=_axState(p.id,t);
      const working=!!(r&&r.checkIn&&!r.checkOut);
      const order=working?0:(s==='p'||s==='late')?1:s===''?2:s==='a'?3:s==='l'?4:5;
      return {p,r,s,working,order};}).sort((a,b)=>a.order-b.order);
    const cnt=f=>rows.filter(f).length;
    const present=cnt(x=>x.s==='p'||x.s==='late'),working=cnt(x=>x.working),late=cnt(x=>x.s==='late'),leave=cnt(x=>x.s==='l'),notYet=cnt(x=>x.s===''),absent=cnt(x=>x.s==='a'),off=cnt(x=>x.s==='o');
    const active=P.length-off;
    const pc=active>0?Math.round(present/active*100):0;
    const lab={p:L('সময়মতো','On time'),late:L('দেরিতে','Late'),a:L('অনুপস্থিত','Absent'),l:L('ছুটিতে','On leave'),o:L('বন্ধ','Off'),'':L('এখনো আসেননি','Not in yet')};
    const cls={p:'ok',late:'wn',a:'bd',l:'in',o:'mu','':'mu'};
    const line=x=>{
      const {p,r,s,working}=x;let h='';
      if(r&&r.checkIn){
        const ci=new Date(r.checkIn);
        h+=`<span>${L('এসেছেন','In')} <b>${tm(r.checkIn)}</b></span>`;
        if(s==='late'){const mins=ci.getHours()*60+ci.getMinutes()-expMin(p.id);if(mins>0)h+=`<span class="wn">${L('দেরি','Late by')} ${dur(mins)}</span>`;}
        if(r.checkOut)h+=`<span>${L('গেছেন','Out')} <b>${tm(r.checkOut)}</b></span><span>${L('মোট','Total')} ${dur((new Date(r.checkOut)-ci)/60000)}</span>`;
        else h+=`<span class="ok">● ${L('কাজে আছেন','Working')} · ${dur((now-ci)/60000)}</span>`;
      }else if(s==='')h+=`<span>${L('এখনো চেক-ইন নেই','No check-in yet')}</span>`;
      else if(s==='l')h+=`<span>${L('অনুমোদিত ছুটি','Approved leave')}</span>`;
      else if(s==='o')h+=`<span>${L('আজ সাপ্তাহিক/সরকারি ছুটি','Day off today')}</span>`;
      return h;
    };
    const act=x=>{const ph=(staffOf(x.p.id).phone||'').trim();if(!ph||!(x.s===''||x.s==='a'))return '';const d=ph.replace(/\D/g,'');const wa='https://wa.me/'+(d.startsWith('0')?'88'+d:d);return `<span class="tly-ra"><a href="tel:${E(ph)}" aria-label="${L('কল করুন','Call')}">📞</a><a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a></span>`;};
    const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d);if(_axIsOff(k)){days.push({k,v:null,d});continue;}const pr=P.filter(p=>{const s=_axState(p.id,k);return s==='p'||s==='late';}).length;days.push({k,v:P.length?Math.round(pr/P.length*100):0,d});}
    const avg=(()=>{const a=days.filter(x=>x.v!=null);return a.length?Math.round(a.reduce((t,x)=>t+x.v,0)/a.length):0;})();
    const body=`<div class="tly" data-no-i18n>
      <div class="tly-top"><div class="tly-ring" style="--p:${pc}"><b>${N(pc)}%</b><small>${L('উপস্থিত','present')}</small></div>
        <div class="tly-sum"><h3>${N(present)}/${N(active)} ${L('জন এসেছেন','came in')}</h3><p>${working?`${N(working)} ${L('জন এখন কাজে আছেন','working now')}`:L('এখন কেউ কাজে নেই','No one is working now')}${late?` · ${N(late)} ${L('জন দেরিতে','late')}`:''}</p>
          <div class="tly-ch">${notYet?`<span class="mu">${L('এখনো আসেননি','Not in yet')} ${N(notYet)}</span>`:''}${absent?`<span class="bd">${L('অনুপস্থিত','Absent')} ${N(absent)}</span>`:''}${leave?`<span class="in">${L('ছুটিতে','Leave')} ${N(leave)}</span>`:''}${off?`<span class="mu">${L('বন্ধ','Off')} ${N(off)}</span>`:''}</div></div></div>
      <ul class="tly-list">${rows.map(x=>`<li class="${cls[x.s]}${x.working?' live':''}">${av(x.p)}<div class="tly-nm"><b>${E(x.p.name)}</b><div class="tly-ln">${line(x)}</div></div><span class="tly-st ${cls[x.s]}">${x.working&&x.s!=='late'?L('কাজে','Working'):lab[x.s]}</span>${act(x)}</li>`).join('')}</ul>
      <h4 class="tly-h">${L('গত ১৪ দিনে দলের উপস্থিতি','Team attendance, last 14 days')} <small>${L('গড়','avg')} ${N(avg)}%</small></h4>
      <div class="tly-chart" role="img" aria-label="${L('১৪ দিনের উপস্থিতি চার্ট','14-day attendance chart')}">${days.map(x=>`<div class="${x.v==null?'off':''}${x.k===t?' cur':''}" title="${x.k}${x.v==null?'':': '+x.v+'%'}"><span>${x.v==null?'':N(x.v)}</span><i style="height:${x.v==null?3:Math.max(4,Math.round(x.v*0.7))}px"></i><em>${N(x.d.getDate())}</em><small>${WD()[x.d.getDay()]}</small></div>`).join('')}</div></div>`;
    openModal('📅 '+L('টিম আজ','Team today')+' — '+new Date().toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'}),body,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-primary" onclick="closeModal();ax3Team()">🔄 ${L('রিফ্রেশ','Refresh')}</button>`);
    try{$('modalBox').classList.add('tly-modal');}catch(e){}
  };

  /* ───────────── বেতন হিসাব ───────────── */
  const PY='ss_att_pay';
  const cfg=()=>Object.assign({lateN:3,otMul:1.5,absent:true},_asLS(PY,{}));
  const workDays=m=>{let n=0;for(let i=1;i<=_axDays(m);i++)if(!_axIsOff(ds(m,i)))n++;return n;};
  const salOf=id=>{const s=staffOf(id);return +s.salary||0;};
  function calc(m){
    const c=cfg(),W=Math.max(1,workDays(m)),ST=_axStats(m);
    return ST.filter(s=>s.id!=='owner'&&salOf(s.id)>0).map(s=>{
      const sal=salOf(s.id),daily=sal/W,hr=daily/(_axH(s.id)||8);
      const ad=c.absent?s.ab*daily:0,ld=c.lateN>0?Math.floor(s.late/c.lateN)*daily:0,ot=s.ot*hr*c.otMul;
      return {s,sal,daily,ad,ld,ot,net:ot-ad-ld,W};
    });
  }
  let pm='';
  const mon=()=>pm||_axMonth();
  window.ax3Pay=function(keep){
    const m=mon(),c=cfg(),R=calc(m);
    const tSal=R.reduce((t,x)=>t+x.sal,0),tDed=R.reduce((t,x)=>t+x.ad+x.ld,0),tOt=R.reduce((t,x)=>t+x.ot,0),tNet=tOt-tDed;
    const W=Math.max(1,workDays(m));
    const html=`<div class="tly" data-no-i18n>
      <div class="tly-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="ax3Shift(-1)" aria-label="${L('আগের মাস','Previous month')}">◀</button><b>${E(monthTitle(m))}</b><button type="button" class="btn btn-ghost btn-sm" onclick="ax3Shift(1)" aria-label="${L('পরের মাস','Next month')}">▶</button><small>${N(W)} ${L('কর্মদিবস','working days')}</small></div>
      ${R.length?`<div class="tly-kpi"><div><small>${L('মোট বেতন','Total salary')}</small><b>${fmt(tSal)}</b></div><div class="dn"><small>${L('মোট কর্তন','Total deduction')}</small><b>${tDed?'−'+fmt(tDed):'—'}</b></div><div class="up"><small>${L('ওভারটাইম যোগ','Overtime added')}</small><b>${tOt?'+'+fmt(tOt):'—'}</b></div><div class="${tNet<0?'dn':'up'}"><small>${L('নেট পরিবর্তন','Net change')}</small><b>${tNet?signed(tNet):'—'}</b></div></div>`:''}
      <div class="tly-rules"><label class="tly-sw"><input type="checkbox" ${c.absent?'checked':''} onchange="ax3Set('absent',this.checked)"><span>${L('অনুপস্থিত দিনের বেতন কাটুন','Deduct absent days')}</span></label>
        <label>${L('প্রতি','Every')} <input type="number" min="0" value="${c.lateN}" onchange="ax3Set('lateN',+this.value)" aria-label="${L('কয়টি দেরিতে ১ দিন কাটবে','Lates per 1-day deduction')}"> ${L('দেরিতে ১ দিনের বেতন কাটুন (০ = বন্ধ)','lates = 1 day cut (0 = off)')}</label>
        <label>${L('ওভারটাইম হার ×','Overtime rate ×')} <input type="number" min="1" step="0.25" value="${c.otMul}" onchange="ax3Set('otMul',+this.value)"></label></div>
      ${R.length?`<div class="ax-rscroll"><table class="tly-tb"><thead><tr><th>${L('স্টাফ','Staff')}</th><th>${L('অনুপঃ','Abs')}</th><th>${L('দেরি','Late')}</th><th>${L('OT ঘণ্টা','OT hrs')}</th><th>${L('কর্তন','Deduct')}</th><th>${L('ওভারটাইম','Overtime')}</th><th>${L('আনুমানিক বেতন','Est. pay')}</th></tr></thead><tbody>${R.map(x=>`<tr><td><div class="tly-pn">${av(x.s)}<div><b>${E(x.s.name)}</b><small>${fmt(x.sal)} · ${L('দৈনিক','daily')} ${fmt(Math.round(x.daily))}</small></div></div></td><td class="${x.s.ab?'bd':'mu'}">${N(x.s.ab)}</td><td class="${x.s.late?'wn':'mu'}">${N(x.s.late)}</td><td>${N(x.s.ot.toFixed(1))}</td><td class="${x.ad+x.ld?'bd':'mu'}">${x.ad+x.ld?'−'+fmt(x.ad+x.ld):'—'}</td><td class="${x.ot?'ok':'mu'}">${x.ot?'+'+fmt(x.ot):'—'}</td><td class="tly-est"><b>${fmt(Math.max(0,x.sal+x.net))}</b><small class="${x.net<0?'bd':x.net>0?'ok':'mu'}">${x.net?signed(x.net):L('অপরিবর্তিত','no change')}</small></td></tr>`).join('')}</tbody><tfoot><tr><td>${L('মোট','Total')} ${N(R.length)} ${L('জন','people')}</td><td>${N(R.reduce((t,x)=>t+x.s.ab,0))}</td><td>${N(R.reduce((t,x)=>t+x.s.late,0))}</td><td>${N(R.reduce((t,x)=>t+x.s.ot,0).toFixed(1))}</td><td class="bd">${tDed?'−'+fmt(tDed):'—'}</td><td class="ok">${tOt?'+'+fmt(tOt):'—'}</td><td class="tly-est"><b>${fmt(Math.max(0,tSal+tNet))}</b></td></tr></tfoot></table></div>
      <p class="tly-note">${L('দৈনিক হার = মাসিক বেতন ÷ কর্মদিবস। অনুপস্থিত = ছুটি/বন্ধ ছাড়া যেদিন হাজিরা নেই। এটি শুধু হিসাব — "পেরোলে প্রয়োগ" না চাপা পর্যন্ত কিছু বদলায় না।','Daily rate = salary ÷ working days. Absent = no record on a working day without approved leave. This is only a calculation until you press "Apply to payroll".')}</p>`:`<p class="tly-note">${L('বেতন সেট করা কোনো স্টাফ নেই।','No staff with a salary set.')}</p>`}</div>`;
    if(keep===true&&$('modalBox').classList.contains('ax3-modal')){$('modalBody').innerHTML=html;return;}
    openModal('🧮 '+L('বেতন হিসাব','Pay calculation')+' — '+L('হাজিরা অনুযায়ী','from attendance'),html,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-ghost" onclick="ax3PayExp()">📥 Excel</button>${own()?`<button class="btn btn-primary" onclick="ax3PayApply()">✓ ${L('পেরোলে প্রয়োগ','Apply to payroll')}</button>`:''}`);
    $('modalBox').classList.add('ax3-modal','tly-modal');
  };
  window.ax3Shift=function(n){const [y,mo]=mon().split('-').map(Number),d=new Date(y,mo-1+n,1);pm=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');ax3Pay(true);};
  window.ax3PayExp=function(){
    const R=calc(mon());if(!R.length){toast(L('কিছু নেই','Nothing to export'),'warn');return;}
    _exportRows([[L('স্টাফ','Staff'),L('বেতন','Salary'),L('অনুপস্থিত','Absent'),L('দেরি','Late'),L('ওভারটাইম ঘণ্টা','OT hours'),L('কর্তন','Deduction'),L('ওভারটাইম যোগ','OT pay'),L('নেট','Net')],...R.map(x=>[x.s.name,x.sal,x.s.ab,x.s.late,+x.s.ot.toFixed(1),Math.round(x.ad+x.ld),Math.round(x.ot),Math.round(x.net)])],{file:'attendance-pay-'+mon(),title:L('হাজিরা অনুযায়ী বেতন','Attendance-based pay')+' '+mon()});
  };
  window.ax3PayApply=function(){
    const m=mon(),R=calc(m),P=(DB.payroll||[]).filter(p=>p.month===m);
    if(!P.length){toast(L('এই মাসের পেরোল আগে তৈরি করুন (বেতন পেজ)','Generate this month\'s payroll first (Payroll page)'),'warn');return;}
    let n=0,sk=0;
    confirm2(L(`${m} মাসের বাকি (due) পেরোলে কর্তন ও ওভারটাইম বসাবে। আগে প্রয়োগ করা থাকলে নতুন হিসাবে বদলাবে। এগোবেন?`,`Apply deductions and overtime to ${m}'s due payroll rows? Re-applying replaces the earlier attendance adjustment.`),()=>{
      R.forEach(x=>{const p=P.find(q=>q.staffId===x.s.id);if(!p||p.status!=='due'){sk++;return;}
        if(!p._att)p._att={bonus:+p.bonus||0,deduction:+p.deduction||0};
        p.bonus=p._att.bonus+Math.round(x.ot);p.deduction=p._att.deduction+Math.round(x.ad+x.ld);p.amount=Math.max(0,(+p.baseAmount||0)+p.bonus-p.deduction);p.attNote=`OT ${x.s.ot.toFixed(1)}h, ${L('অনুপঃ','abs')} ${x.s.ab}, ${L('দেরি','late')} ${x.s.late}`;n++;});
      save(KEYS.payroll,DB.payroll);try{logActivity('🧮','হাজিরা বেতনে প্রয়োগ',`${m} — ${n}টি`);}catch(e){}
      try{if(typeof renderPayroll==='function')renderPayroll();}catch(e){}
      toast(L(`${n}টি প্রয়োগ হয়েছে${sk?`, ${sk}টি বাদ (পরিশোধিত/নেই)`:''}`,`${n} applied${sk?`, ${sk} skipped (paid/missing)`:''}`),'success');
    },L('হ্যাঁ, প্রয়োগ করুন','Yes, apply'),'btn-primary');
  };

  /* ───────────── রেজিস্টার প্রিন্ট ───────────── */
  const PK='ss_att_prn';
  const prOpt=()=>Object.assign({hrs:true,sig:true,tot:true},_asLS(PK,{}));
  let rm='';
  const rmon=()=>rm||_axMonth();
  function docHtml(m,o){
    const n=_axDays(m),ST=_axStats(m),t=today(),[y,mo]=m.split('-').map(Number);
    const shop=E((DB.settings&&DB.settings.name)||'SuperShop'),sub=[DB.settings&&DB.settings.address,DB.settings&&DB.settings.phone].filter(Boolean).map(E).join(' · ');
    const sym={p:'✓',late:L('দে','Lt'),a:'✕',l:L('ছু','Lv'),o:'–'};
    const cols=Array.from({length:n},(_,i)=>{const k=ds(m,i+1),wd=new Date(y,mo-1,i+1).getDay();return {k,i:i+1,wd,off:_axIsOff(k)};});
    const head=`<tr><th rowspan="2" class="c">${L('ক্রম','#')}</th><th rowspan="2" class="nm">${L('স্টাফের নাম','Staff name')}</th>${cols.map(c=>`<th class="d${c.off?' off':''}">${N(c.i)}</th>`).join('')}<th rowspan="2" class="s">${L('উপঃ','P')}</th><th rowspan="2" class="s">${L('অনুপঃ','A')}</th><th rowspan="2" class="s">${L('দেরি','Late')}</th><th rowspan="2" class="s">${L('ছুটি','Lv')}</th>${o.hrs?`<th rowspan="2" class="s h">${L('ঘণ্টা','Hrs')}</th>`:''}${o.sig?`<th rowspan="2" class="sg">${L('স্বাক্ষর','Signature')}</th>`:''}</tr><tr>${cols.map(c=>`<th class="w${c.off?' off':''}">${WD()[c.wd]}</th>`).join('')}</tr>`;
    const body=ST.map((s,ri)=>`<tr><td class="c">${N(ri+1)}</td><td class="nm">${E(s.name)}</td>${cols.map(c=>{const st=_axState(s.id,c.k);const sh=(st===''&&c.k>=t)?'':(sym[st]||'');return `<td class="d${c.off?' off':''}${st==='a'?' ab':''}">${sh}</td>`;}).join('')}<td class="s">${N(s.pr)}</td><td class="s">${N(s.ab)}</td><td class="s">${N(s.late)}</td><td class="s">${N(s.lv)}</td>${o.hrs?`<td class="s h">${N(s.hrs.toFixed(1))}</td>`:''}${o.sig?'<td class="sg"></td>':''}</tr>`).join('');
    const tot=o.tot?`<tr class="tt"><td colspan="2" class="nm">${L('দিনে মোট উপস্থিত','Present per day')}</td>${cols.map(c=>{const cn=ST.filter(s=>{const st=_axState(s.id,c.k);return st==='p'||st==='late';}).length;return `<td class="d${c.off?' off':''}">${c.k>t?'':(c.off&&!cn?'':N(cn))}</td>`;}).join('')}<td class="s">${N(ST.reduce((a,s)=>a+s.pr,0))}</td><td class="s">${N(ST.reduce((a,s)=>a+s.ab,0))}</td><td class="s">${N(ST.reduce((a,s)=>a+s.late,0))}</td><td class="s">${N(ST.reduce((a,s)=>a+s.lv,0))}</td>${o.hrs?`<td class="s h">${N(ST.reduce((a,s)=>a+s.hrs,0).toFixed(1))}</td>`:''}${o.sig?'<td class="sg"></td>':''}</tr>`:'';
    const avg=ST.length?Math.round(ST.reduce((a,s)=>a+s.pct,0)/ST.length):0;
    return `<div class="tly-doc" data-no-i18n><style>
.tly-doc{font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;color:#111;background:#fff;padding:4px}
.tly-doc .hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:8px}
.tly-doc h1{font-size:18px;margin:0}.tly-doc h2{font-size:14px;margin:2px 0 0;font-weight:600}.tly-doc .sb{font-size:10px;color:#444}
.tly-doc .mt{font-size:10px;text-align:right;color:#333;line-height:1.5}
.tly-doc table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:9px}
.tly-doc th,.tly-doc td{border:1px solid #555;padding:3px 1px;text-align:center;line-height:1.25;overflow:hidden}
.tly-doc th{background:#e9ece9;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tly-doc table tr,.tly-doc table tr>*{box-shadow:none!important;border-left-color:#555!important}.tly-doc table td{background:#fff!important;padding:3px 1px!important;white-space:nowrap}.tly-doc table td.off{background:#d9d9d9!important}.tly-doc table tr.tt td{background:#f3f3f3!important}.tly-doc th.h{width:44px}.tly-doc table td.d{height:21px!important}.tly-doc table td.nm{font-size:10px}.tly-doc .c{width:22px}.tly-doc .nm{width:86px;text-align:left;padding-left:4px;white-space:nowrap;text-overflow:ellipsis}.tly-doc .s{width:26px}.tly-doc .sg{width:70px}
.tly-doc .off{background:#d9d9d9;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tly-doc .w{font-weight:400;font-size:8px}.tly-doc td.d{height:20px;font-size:10px}.tly-doc td.ab{font-weight:700}
.tly-doc tr.tt td{background:#f3f3f3;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tly-doc .lg{margin:7px 0;font-size:9.5px;color:#222}
.tly-doc .sig{display:flex;justify-content:space-between;gap:30px;margin-top:26px;font-size:10px}.tly-doc .sig div{flex:1;border-top:1px solid #111;padding-top:3px;text-align:center}
</style>
<div class="hd"><div><h1>${shop}</h1><h2>${L('মাসিক হাজিরা রেজিস্টার','Monthly attendance register')} — ${E(monthTitle(m))}</h2>${sub?`<div class="sb">${sub}</div>`:''}</div><div class="mt">${L('স্টাফ','Staff')}: ${N(ST.length)} · ${L('গড় উপস্থিতি','Avg attendance')}: ${N(avg)}%<br>${L('তৈরি','Printed')}: ${E(new Date().toLocaleDateString(loc(),{day:'numeric',month:'short',year:'numeric'}))}</div></div>
<table><thead>${head}</thead><tbody>${body}${tot}</tbody></table>
<div class="lg">✓ ${L('উপস্থিত','Present')} · ${sym.late} ${L('দেরিতে উপস্থিত','Late')} · ✕ ${L('অনুপস্থিত','Absent')} · ${sym.l} ${L('ছুটি','Leave')} · ${L('ধূসর/–','Grey/–')} ${L('সাপ্তাহিক বা সরকারি ছুটি','weekly or public off day')}</div>
${o.sig?`<div class="sig"><div>${L('প্রস্তুতকারী','Prepared by')}</div><div>${L('যাচাইকারী','Checked by')}</div><div>${L('অনুমোদনকারী','Approved by')}</div></div>`:''}</div>`;
  }
  window.tlyDoc=docHtml;
  function prBody(){
    const m=rmon(),o=prOpt();
    return `<div class="tly" data-no-i18n>
      <div class="tly-nav"><button type="button" class="btn btn-ghost btn-sm" onclick="tlyPrShift(-1)" aria-label="${L('আগের মাস','Previous month')}">◀</button><b>${E(monthTitle(m))}</b><button type="button" class="btn btn-ghost btn-sm" onclick="tlyPrShift(1)" aria-label="${L('পরের মাস','Next month')}">▶</button></div>
      <div class="tly-rules"><label class="tly-sw"><input type="checkbox" ${o.hrs?'checked':''} onchange="tlyPrSet('hrs',this.checked)"><span>${L('কর্মঘণ্টা কলাম','Hours column')}</span></label><label class="tly-sw"><input type="checkbox" ${o.tot?'checked':''} onchange="tlyPrSet('tot',this.checked)"><span>${L('দিনে মোট উপস্থিত সারি','Daily total row')}</span></label><label class="tly-sw"><input type="checkbox" ${o.sig?'checked':''} onchange="tlyPrSet('sig',this.checked)"><span>${L('স্বাক্ষর ও সই বক্স','Signature boxes')}</span></label></div>
      <div class="tly-pvh">${L('প্রিভিউ — A4 ল্যান্ডস্কেপ','Preview — A4 landscape')}</div><div class="tly-pv">${docHtml(m,o)}</div></div>`;
  }
  window.tlyPrShift=function(n){const [y,mo]=rmon().split('-').map(Number),d=new Date(y,mo-1+n,1);rm=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');$('modalBody').innerHTML=prBody();};
  window.tlyPrSet=function(k,v){const o=_asLS(PK,{});o[k]=v;_asSv(PK,o);$('modalBody').innerHTML=prBody();};
  window.tlyPrGo=function(){
    const pa=$('printArea');if(!pa)return;
    pa.innerHTML=docHtml(rmon(),prOpt());
    const st=document.createElement('style');st.id='ax3Page';st.textContent='@page{size:A4 landscape;margin:8mm}';document.head.appendChild(st);
    Object.assign(pa.style,{display:'block',position:'fixed',top:'0',left:'0',zIndex:'9999',background:'#fff',color:'#000',width:'100%'});
    let done=false;const fin=()=>{if(done)return;done=true;pa.style.cssText='display:none';pa.innerHTML='';const s=$('ax3Page');if(s)s.remove();window.removeEventListener('afterprint',fin);};
    window.addEventListener('afterprint',fin);setTimeout(()=>{try{window.print();}catch(e){}setTimeout(fin,1500);},150);
  };
  window.ax3Print=function(){
    rm='';
    openModal('🖨️ '+L('রেজিস্টার প্রিন্ট','Print register'),prBody(),`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-primary" onclick="tlyPrGo()">🖨️ ${L('প্রিন্ট করুন','Print')}</button>`);
    try{$('modalBox').classList.add('tly-modal','tly-wide');}catch(e){}
  };
  const oc=window.closeModal;
  window.closeModal=function(){const r=oc.apply(this,arguments);try{$('modalBox').classList.remove('tly-modal','tly-wide');}catch(e){}return r;};
  window.addEventListener('beforeunload',()=>{});
})();
