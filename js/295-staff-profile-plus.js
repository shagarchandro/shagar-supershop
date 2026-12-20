/* ══ স্টাফ প্রোফাইল প্লাস (v272): 360° মডাল — হেডার, শর্টকাট, বিক্রয় তুলনা/চার্ট, উপস্থিতি, বেতন-অগ্রিম, সাম্প্রতিক বিল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const num=v=>(+v||0);
  const mKey=(off)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
  const mName=k=>{const [y,m]=k.split('-');return new Date(+y,+m-1,1).toLocaleDateString(en()?'en-GB':'bn-BD',{month:'short'});};
  const short=v=>{v=num(v);if(v>=100000)return N((v/100000).toFixed(1).replace(/\.0$/,''))+(en()?'L':'ল');if(v>=1000)return N((v/1000).toFixed(1).replace(/\.0$/,''))+(en()?'k':'হা');return N(Math.round(v));};
  const dt=v=>new Date(v).toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
  const salesOf=(id,m)=>(DB.sales||[]).filter(x=>(x.staffId||'owner')===id&&localMonth(x.time)===m);
  const sum=a=>a.reduce((t,x)=>t+num(x.total),0);
  const advLeft=a=>Math.max(0,num(a.amount)-(num(a.rec)||(a.deducted&&a.rec==null?num(a.amount):0)));

  function tenure(s){
    if(!s.created)return '—';
    const ms=Date.now()-new Date(s.created).getTime();if(!(ms>0))return '—';
    const d=Math.floor(ms/864e5),mo=Math.floor(d/30.4),y=Math.floor(mo/12);
    if(y>=1)return N(y)+L(' বছর',' yr')+(mo%12?' '+N(mo%12)+L(' মাস',' mo'):'');
    if(mo>=1)return N(mo)+L(' মাস',' mo');
    return N(Math.max(d,0))+L(' দিন',' d');
  }
  function waLink(ph){const d=String(ph||'').replace(/\D/g,'');if(!d)return '';return 'https://wa.me/'+(d.startsWith('0')?'88'+d:d);}
  function tile(ic,lab,val,sub,cls){return `<div class="sty-t ${cls||''}"><span class="sty-ti" aria-hidden="true">${ic}</span><div><small>${lab}</small><b data-no-i18n>${val}</b>${sub?`<em data-no-i18n>${sub}</em>`:''}</div></div>`;}

  function build(s){
    const id=s.id,tm=mKey(0),lm=mKey(-1);
    const ms=salesOf(id,tm),total=sum(ms),lastTotal=sum(salesOf(id,lm));
    const trend=lastTotal>0?Math.round((total-lastTotal)/lastTotal*100):null;
    /* rank among staff this month */
    const board=(DB.staff||[]).filter(x=>x.active!==false).map(x=>({id:x.id,v:sum(salesOf(x.id,tm))})).sort((a,b)=>b.v-a.v);
    const rk=board.findIndex(x=>x.id===id)+1;
    const rankTxt=total>0&&board.length>1&&rk>0?L(`${N(board.length)} জনের মধ্যে ${N(rk)} নম্বর`,`#${rk} of ${board.length}`):'';
    const series=[5,4,3,2,1,0].map(o=>{const k=mKey(-o);return {k,v:sum(salesOf(id,k))};});
    const mx=Math.max(1,...series.map(x=>x.v));
    /* attendance */
    const att=(DB.attendance||[]).filter(a=>a.staffId===id&&String(a.date).slice(0,7)===tm);
    const days=new Set(att.map(a=>a.date)).size;
    const late=att.filter(a=>a.checkIn&&_attIsLate(a.checkIn,id)).length;
    let wd=0;try{const now=new Date(),y=now.getFullYear(),mo=now.getMonth();for(let d=1;d<=now.getDate();d++){const k=y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');if(typeof _axIsOff==='function'&&_axIsOff(k))continue;wd++;}}catch(e){wd=new Date().getDate();}
    wd=Math.max(wd,days);const apc=wd>0?Math.min(100,Math.round(days/wd*100)):0;
    const hrs=att.filter(a=>a.checkIn&&a.checkOut).map(a=>(new Date(a.checkOut)-new Date(a.checkIn))/36e5);
    const avgH=hrs.length?(hrs.reduce((t,x)=>t+x,0)/hrs.length):0;
    /* leave */
    const lv=leaveBalanceThisYear(id);
    const pend=(DB.leaves||[]).filter(l=>l.staffId===id&&l.status==='pending').length;
    /* payroll */
    const pr=(DB.payroll||[]).find(p=>p.staffId===id&&p.month===tm);
    const prPaid=pr?(pr.status==='paid'?num(pr.amount):Math.min(num(pr.amount),num(pr.paidPart))):0;
    const adv=(DB.settings.advances||[]).filter(a=>a.staffId===id&&!a.deducted);
    const advDue=adv.reduce((t,a)=>t+advLeft(a),0);
    const pct=num(s.commissionPct),com=pct>0?Math.round(total*pct/100):0;
    /* shifts */
    const types=DB.settings.shiftTypes||[];
    const shifts=(DB.settings.shiftRoster||[]).filter(r=>r.staffId===id&&new Date(r.date)>=new Date(today())).sort((a,b)=>new Date(a.date)-new Date(b.date)).slice(0,3);
    const recent=(DB.sales||[]).filter(x=>(x.staffId||'owner')===id).sort((a,b)=>new Date(b.time)-new Date(a.time)).slice(0,3);
    const active=s.active!==false;
    const wa=waLink(s.phone);

    const hero=`<div class="sty-hero">
      <span class="sty-av" aria-hidden="true">${E(s.avatar||'👤')}</span>
      <div class="sty-id"><h3 data-no-i18n>${E(s.name)}</h3>
        <div class="sty-chips"><span class="sty-ch r">${E(staffRoleLabel(s.role))}</span><span class="sty-ch ${active?'ok':'off'}">${active?L('সক্রিয়','Active'):L('নিষ্ক্রিয়','Inactive')}</span>${s.empCode?`<span class="sty-ch" data-no-i18n>${E(s.empCode)}</span>`:''}</div>
        <p data-no-i18n>${s.phone?`📞 ${E(s.phone)} · `:''}${L('যোগদান','Joined')}: ${s.created?E(new Date(s.created).toLocaleDateString(en()?'en-GB':'bn-BD')):'—'} (${tenure(s)})${s.lastLogin?` · ${L('শেষ লগইন','Last login')}: ${E(dt(s.lastLogin))}`:''}</p></div>
    </div>
    <div class="sty-act">
      ${s.phone?`<a class="sty-b" href="tel:${E(s.phone)}">📞 ${L('কল','Call')}</a>`:''}
      ${wa?`<a class="sty-b" href="${wa}" target="_blank" rel="noopener">💬 WhatsApp</a>`:''}
      <button type="button" class="sty-b" onclick="closeModal();pwHistory('${id}')">💵 ${L('বেতনের ইতিহাস','Pay history')}</button>
      <button type="button" class="sty-b" onclick="closeModal();admGo('attendance')">🕒 ${L('হাজিরা','Attendance')}</button>
    </div>`;

    const tiles=`<div class="sty-grid">
      ${tile('🛒',L('এই মাসের বিক্রয়','Sales this month'),fmt(total),`${N(ms.length)}${L('টি বিল','bills')}${rankTxt?' · '+rankTxt:''}`)}
      ${tile('📈',L('গত মাসের তুলনায়','vs last month'),trend==null?'—':(trend>=0?'▲ ':'▼ ')+N(Math.abs(trend))+'%',lastTotal>0?L('গত মাস ','Last ')+fmt(lastTotal):L('গত মাসে বিক্রয় নেই','No sales last month'),trend==null?'':trend>=0?'up':'dn')}
      ${tile('🕒',L('উপস্থিতি','Attendance'),`${N(days)}/${N(wd)} ${L('দিন','days')}`,`${N(apc)}%${late?` · ${L('দেরি','late')} ${N(late)}`:''}${avgH?` · ${L('গড়','avg')} ${N(avgH.toFixed(1))}${L('ঘ','h')}`:''}`,apc>=85?'up':apc<60&&wd>3?'dn':'')}
      ${tile('🏖️',L('ছুটি (এ বছর)','Leave (this year)'),`${N(lv)} ${L('দিন','days')}`,pend?`${N(pend)}${L('টি আবেদন অপেক্ষমাণ','pending')}`:'','')}
    </div>`;

    const bars=`<div class="sty-sec"><h4>${L('৬ মাসের বিক্রয়','Sales, last 6 months')}</h4>
      <div class="sty-chart" data-no-i18n role="img" aria-label="${L('৬ মাসের বিক্রয় চার্ট','6-month sales chart')}">${series.map((x,i)=>`<div class="sty-bc ${i===5?'cur':''}"><span>${x.v?short(x.v):''}</span><i style="height:${Math.max(x.v?6:2,Math.round(x.v/mx*72))}px"></i><em>${E(mName(x.k))}</em></div>`).join('')}</div></div>`;

    const money=`<div class="sty-sec"><h4>${L('বেতন ও কমিশন','Pay & commission')}</h4><div class="sty-rows" data-no-i18n>
      <div><span>${L('মাসিক বেতন','Monthly salary')}</span><b>${num(s.salary)>0?fmt(s.salary):'—'}</b></div>
      ${pct>0?`<div><span>${L('কমিশন','Commission')} ${N(pct)}%</span><b>${fmt(com)}</b></div>`:''}
      <div><span>${L('এই মাসের বেতন','This month payroll')}</span><b class="${pr?(pr.status==='paid'?'ok':'warn'):''}">${pr?(pr.status==='paid'?L('পরিশোধিত','Paid')+' · '+fmt(pr.amount):prPaid>0?L('আংশিক','Partial')+' · '+fmt(prPaid)+' / '+fmt(pr.amount):L('বাকি','Due')+' · '+fmt(pr.amount)):L('এন্ট্রি তৈরি হয়নি','Not generated')}</b></div>
      <div><span>${L('অগ্রিম কাটা বাকি','Advance to recover')}</span><b class="${advDue>0?'warn':''}">${advDue>0?fmt(advDue):'—'}</b></div></div></div>`;

    const sh=shifts.length?`<div class="sty-sec"><h4>${L('আসন্ন শিফট','Upcoming shifts')}</h4><div class="sty-sh">${shifts.map(r=>{const t=types.find(x=>x.id===r.shiftTypeId);const c=(t&&t.color)||'#888';return `<span style="background:${c}22;border-color:${c}66;color:${c}" data-no-i18n>${E(dt(r.date))} · ${E(t?t.name:L('শিফট','Shift'))}${t&&t.start?' · '+E(t.start)+(t.end?'–'+E(t.end):''):''}</span>`;}).join('')}</div></div>`:'';

    const rec=recent.length?`<div class="sty-sec"><h4>${L('সাম্প্রতিক বিল','Recent bills')}</h4><div class="sty-rc" data-no-i18n>${recent.map(x=>`<div><span>${E(dt(x.time))}${x.customerName?' · '+E(x.customerName):''}${num(x.dueAmount)>0?` <u>${L('বাকি','due')} ${fmt(x.dueAmount)}</u>`:''}</span><b>${fmt(x.total)}</b></div>`).join('')}</div></div>`:`<div class="sty-sec"><h4>${L('সাম্প্রতিক বিল','Recent bills')}</h4><p class="sty-empty">${L('এই স্টাফের নামে এখনো কোনো বিক্রয় নেই।','No sales recorded for this staff yet.')}</p></div>`;

    return `<div class="sty">${hero}${tiles}${bars}${money}${sh}${rec}</div>`;
  }

  window.showStaffProfile=function(id){
    const s=(DB.staff||[]).find(x=>x.id===id);if(!s)return;
    let body;try{body=build(s);}catch(e){console.error(e);return;}
    openModal(`${L('স্টাফ প্রোফাইল','Staff profile')} — ${E(s.name)}`,body,`<button class="btn btn-ghost cay-close" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-warn" onclick="closeModal();openStaffModal('${id}')">✏️ ${L('সম্পাদনা','Edit')}</button>`);
  };
})();
