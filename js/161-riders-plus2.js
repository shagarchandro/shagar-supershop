/* ══ ডেলিভারি বয় প্লাস ২ (v134): লাইভ বয় বোর্ড (চলমান/আজকের/লোড), বিলম্বিত সতর্কতা, মাসের সেরা তালিকা, এক ক্লিকে রান বার্তা ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const f=v=>fmt(v);
  const RD=()=>_asLS('ss_riders',[]);
  const act=r=>r.active!==false;
  const age=o=>(Date.now()-new Date(o.time).getTime())/36e5;
  const MED=['🥇','🥈','🥉'];
  function data(){
    const R=RD().filter(act),t=today(),m=t.slice(0,7);
    const live=DB.orders.filter(o=>o.riderId&&!['Delivered','Cancelled'].includes(o.status));
    const late=live.filter(o=>age(o)>24);
    const rows=R.map(r=>{
      const mine=DB.orders.filter(o=>o.riderId===r.id),run=live.filter(o=>o.riderId===r.id),
        dTod=mine.filter(o=>o.status==='Delivered'&&localDate(o.deliveredAt||o.time)===t).length,
        mA=mine.filter(o=>String(o.time).slice(0,7)===m&&o.status!=='Cancelled'),mD=mA.filter(o=>o.status==='Delivered');
      return {r,run,late:run.filter(o=>age(o)>24).length,dTod,mA:mA.length,mD:mD.length,rate:mA.length?Math.round(mD.length/mA.length*100):null,cod:run.filter(o=>!o.payMethod||o.payMethod==='COD').reduce((s,o)=>s+(+o.total||0),0)};
    });
    return {R,rows,live,late,un:DB.orders.filter(o=>!o.riderId&&!['Delivered','Cancelled'].includes(o.status)).length};
  }
  window.rd4Wa=function(rid){
    const r=RD().find(x=>x.id===rid);if(!r||!r.phone){toast(L('ডেলিভারি বয়ের নম্বর নেই','No phone number for rider'),'warn');return;}
    const run=DB.orders.filter(o=>o.riderId===rid&&!['Delivered','Cancelled'].includes(o.status));
    if(!run.length){toast(L('এই বয়ের চলমান অর্ডার নেই','No active orders for this rider'),'warn');return;}
    const t=`${r.name}, ${L('আজকের ডেলিভারি তালিকা','today\'s delivery list')} (${run.length}):\n\n`+run.map((o,i)=>`${i+1}. ${o.id}\n   ${o.custName} · ${o.custPhone||''}\n   ${o.address||o.custAddr||'—'}\n   ${L('টাকা','Collect')}: ${!o.payMethod||o.payMethod==='COD'?fmt(o.total):L('লাগবে না','none')+' ('+o.payMethod+')'}`).join('\n\n');
    window.open('https://wa.me/'+waNumber(r.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.rd4Late=function(){
    const d=data();if(!d.late.length)return;
    openModal('⚠️ '+L('বিলম্বিত ডেলিভারি','Delayed deliveries'),`<div class="rd4-q">${d.late.sort((a,b)=>age(b)-age(a)).map(o=>`<div class="rd4-qr"><span><b>${E(o.id)}</b> · ${E(o.custName)}<small data-no-i18n>${E(o.riderName||'—')} · ${L(Math.floor(age(o)/24)+' দিন',Math.floor(age(o)/24)+'d')} · ${f(o.total)}</small></span>${o.custPhone?`<a class="btn btn-ghost btn-sm" href="tel:${E(o.custPhone)}" aria-label="${L('কল','Call')}">📞</a>`:''}</div>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  function panel(box){
    if(!box)return;let w=box.querySelector('#rd4');if(w)w.remove();
    const d=data();if(!d.R.length&&!d.live.length)return;
    w=document.createElement('div');w.id='rd4';w.className='rd4';
    const board=d.rows.slice().sort((a,b)=>b.run.length-a.run.length),mx=Math.max(4,...board.map(x=>x.run.length));
    const lead=d.rows.filter(x=>x.mD>0).sort((a,b)=>b.mD-a.mD||b.rate-a.rate).slice(0,3);
    w.innerHTML=`${d.late.length?`<button type="button" class="rd4-late" onclick="rd4Late()">⚠️ ${L(`${_asBn(d.late.length)}টি অর্ডার ২৪ ঘণ্টার বেশি সময় ধরে ডেলিভারি হয়নি`,`${d.late.length} order(s) undelivered for over 24h`)} <u>${L('দেখুন','View')}</u></button>`:''}
    <div class="rd4-kp"><span>🚴 ${L('চলমান','On the road')} <b>${d.live.filter(o=>o.riderId).length}</b></span><span>📭 ${L('অ্যাসাইনহীন','Unassigned')} <b class="${d.un?'bad':''}">${d.un}</b></span><span>👥 ${L('সক্রিয় বয়','Active riders')} <b>${d.R.length}</b></span></div>
    <div class="rd4-g"><div class="rd4-b">${board.map(x=>`<div class="rd4-r"><span class="pg-av" aria-hidden="true" data-no-i18n>${E((x.r.name||'?').charAt(0))}</span><div class="rd4-i"><b>${E(x.r.name)}</b><div class="rd4-ld" role="progressbar" aria-valuenow="${x.run.length}" aria-valuemax="${mx}"><i class="${x.run.length>=mx?'full':''}" style="width:${Math.round(x.run.length/mx*100)}%"></i></div><small data-no-i18n>${L('চলমান','Active')} ${x.run.length}${x.late?` · <em>${x.late} ${L('বিলম্বিত','late')}</em>`:''} · ${L('আজ ডেলিভারি','Delivered today')} ${x.dTod}${x.cod?` · COD ${f(x.cod)}`:''}</small></div><span class="rd4-a">${x.r.phone?`<a class="btn btn-ghost btn-sm" href="tel:${E(x.r.phone)}" aria-label="${L('কল','Call')}">📞</a>`:''}<button class="btn btn-ghost btn-sm" onclick="rd4Wa('${E(x.r.id)}')" title="${L('চলমান তালিকা পাঠান','Send active list')}" aria-label="WhatsApp">💬</button></span></div>`).join('')||`<p class="pf-n">${L('সক্রিয় ডেলিভারি বয় নেই','No active riders')}</p>`}</div>
    <div class="rd4-lb"><h4>🏆 ${L('এই মাসের সেরা','Top riders this month')}</h4>${lead.length?lead.map((x,i)=>`<div><span>${MED[i]}</span><b>${E(x.r.name)}</b><small data-no-i18n>${x.mD} ${L('ডেলিভারি','delivered')} · ${x.rate}%</small></div>`).join(''):`<p class="pf-n">${L('এখনো ডেলিভারি নেই','No deliveries yet')}</p>`}</div></div>`;
    box.insertBefore(w,box.firstChild.nextSibling||null);
  }
  const p=_asPages.find(x=>x.id==='riders');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
