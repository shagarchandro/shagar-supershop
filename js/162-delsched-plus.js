/* ══ ডেলিভারি সময়সূচি প্লাস (v135): সারসংক্ষেপ, ১৪ দিনের লোড চার্ট, দিন-ভিত্তিক অর্ডার তালিকা, ছুটির দিন, প্রিন্ট ও রিমাইন্ডার ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const OFF='ss_dls_off';
  const offs=()=>_asLS(OFF,[]).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k));
  const st={sel:null};
  const dk=i=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return localDate(d);};
  const lab=k=>{const d=new Date(k+'T00:00:00');return isNaN(d)?k:d.toLocaleDateString(en()?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});};
  const ordersOn=k=>DB.orders.filter(o=>o.deliveryDate===k&&o.status!=='Cancelled');
  const pend=o=>!['Delivered','Cancelled'].includes(o.status);
  const SL={Pending:L('অপেক্ষমাণ','Pending'),Confirmed:L('কনফার্মড','Confirmed'),Delivered:L('ডেলিভারড','Delivered'),Cancelled:L('বাতিল','Cancelled')};
  /* ছুটির দিনে ক্রেতাকে দিন দেখানো হবে না */
  const od=window.dlsDates;
  if(typeof od==='function')window.dlsDates=function(n){
    const x=offs();if(!x.length)return od.apply(this,arguments);
    const c=_dlsCfg(),want=n||c.horizon,all=od.call(this,90).filter(d=>!x.includes(d.k));return all.slice(0,want);
  };
  window.dx5Sel=function(k){st.sel=st.sel===k?null:k;asRender('delsched');};
  window.dx5Off=function(){
    const v=($('dx5Dt')||{}).value;if(!v){toast(L('তারিখ বাছুন','Pick a date'),'warn');return;}
    const a=offs();if(a.includes(v)){toast(L('আগেই যোগ করা আছে','Already added'),'warn');return;}
    a.push(v);a.sort();_asSv(OFF,a);toast(L('ছুটির দিন যোগ হয়েছে','Closed date added'),'success');asRender('delsched');
  };
  window.dx5OffDel=function(k){_asSv(OFF,offs().filter(x=>x!==k));asRender('delsched');};
  window.dx5Wa=function(id){
    const o=DB.orders.find(x=>x.id===id);if(!o||!o.custPhone){toast(L('নম্বর নেই','No phone'),'warn');return;}
    const t=L(`আসসালামু আলাইকুম ${o.custName||''}, আপনার অর্ডার ${o.id} ${lab(o.deliveryDate)} তারিখে ডেলিভারি হবে। অনুগ্রহ করে ফোন খোলা রাখুন।`,`Hello ${o.custName||''}, your order ${o.id} will be delivered on ${lab(o.deliveryDate)}. Please keep your phone reachable.`);
    window.open('https://wa.me/'+waNumber(o.custPhone)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.dx5Print=function(k){
    const a=ordersOn(k).filter(pend);if(!a.length){toast(L('এই দিনে চলমান ডেলিভারি নেই','No pending deliveries that day'),'warn');return;}
    const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${E(lab(k))}</title><style>body{font-family:sans-serif;padding:18px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}h2{margin:0 0 4px}</style><h2>🚚 ${L('ডেলিভারি তালিকা','Delivery list')} — ${E(lab(k))}</h2><p>${L('মোট','Total')}: ${a.length} · ${L('আদায়যোগ্য','To collect')}: ${E(fmt(a.filter(o=>!o.payMethod||o.payMethod==='COD').reduce((s,o)=>s+(+o.total||0),0)))}</p><table><tr><th>#</th><th>${L('অর্ডার','Order')}</th><th>${L('ক্রেতা','Customer')}</th><th>${L('ঠিকানা','Address')}</th><th>${L('সময়','Slot')}</th><th>${L('বয়','Rider')}</th><th>${L('টাকা','Amount')}</th></tr>${a.map((o,i)=>`<tr><td>${i+1}</td><td>${E(o.id)}</td><td>${E(o.custName)}<br>${E(o.custPhone||'')}</td><td>${E(o.address||o.custAddr||'—')}</td><td>${E(o.slot||'')}</td><td>${E(o.riderName||'—')}</td><td>${E(!o.payMethod||o.payMethod==='COD'?fmt(o.total):'Paid ('+o.payMethod+')')}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#dx5');if(old)old.remove();
    const c=_dlsCfg(),x=offs(),days=[];
    for(let i=0;i<14;i++){const k=dk(i),d=new Date(k+'T00:00:00'),a=ordersOn(k),closed=x.includes(k),on=!!c.days[d.getDay()]&&!closed;days.push({k,n:a.length,p:a.filter(pend).length,on,closed,full:c.max>0&&a.length>=c.max});}
    const mx=Math.max(c.max||0,...days.map(d=>d.n),3),tot=days.reduce((s,d)=>s+d.n,0),late=DB.orders.filter(o=>o.deliveryDate&&o.deliveryDate<dk(0)&&pend(o));
    const sel=st.sel&&days.some(d=>d.k===st.sel)?st.sel:null,list=sel?ordersOn(sel):[];
    const w=document.createElement('div');w.id='dx5';w.className='dx5';
    w.innerHTML=`<div class="dx5-kp"><div><small>${L('আজ','Today')}</small><b>${days[0].n}</b></div><div><small>${L('আগামীকাল','Tomorrow')}</small><b>${days[1].n}</b></div><div><small>${L('আগামী ১৪ দিন','Next 14 days')}</small><b>${tot}</b></div><div class="${days.filter(d=>d.full).length?'w':''}"><small>${L('ভরা দিন','Full days')}</small><b>${days.filter(d=>d.full).length}</b></div></div>
    ${late.length?`<div class="dx5-late">⚠️ ${L(`${late.length}টি অর্ডারের নির্ধারিত তারিখ পেরিয়ে গেছে কিন্তু ডেলিভারি হয়নি`,`${late.length} order(s) past their delivery date and still undelivered`)}: <span data-no-i18n>${late.slice(0,4).map(o=>E(o.id)).join(', ')}</span></div>`:''}
    <h4 class="st-h">📊 ${L('১৪ দিনের ডেলিভারি লোড','14-day delivery load')} <small>${L('(দিনে ক্লিক করুন)','(tap a day)')}</small></h4>
    <div class="dx5-ch" role="list">${days.map(d=>`<button type="button" role="listitem" class="dx5-c ${d.on?'':'off'} ${d.full?'full':''} ${sel===d.k?'sel':''}" onclick="dx5Sel('${d.k}')" aria-pressed="${sel===d.k}" aria-label="${E(lab(d.k))}: ${d.n}"><b>${d.n}</b><i style="height:${Math.max(4,Math.round(d.n/mx*70))}px"></i><span data-no-i18n>${E(lab(d.k).replace(/,?\s*/,'\n').split('\n')[0])}<br>${E(lab(d.k).split(/[\s,]+/).slice(1).join(' '))}</span>${d.closed?'<em>🔒</em>':''}</button>`).join('')}</div>
    ${sel?`<div class="dx5-ls"><div class="dx5-lh"><b data-no-i18n>${E(lab(sel))}</b><span>${list.length} ${L('অর্ডার','orders')}</span><button class="btn btn-ghost btn-sm" onclick="dx5Print('${sel}')">🖨️ ${L('প্রিন্ট','Print')}</button></div>${list.length?list.map(o=>`<div class="dx5-o"><span><b data-no-i18n>${E(o.id)}</b> · <span data-no-i18n>${E(o.custName)}</span><small data-no-i18n>${E(o.address||o.custAddr||'—')} · ${E(fmt(o.total))} · ${E(o.riderName||L('বয় নেই','No rider'))}</small></span><span class="ro-b ${o.status==='Delivered'?'ok':'na'}">${E(SL[o.status]||o.status)}</span>${o.custPhone&&pend(o)?`<button class="btn btn-ghost btn-sm" onclick="dx5Wa('${E(o.id)}')" aria-label="WhatsApp" title="${L('ক্রেতাকে রিমাইন্ডার','Remind customer')}">💬</button>`:''}</div>`).join(''):`<p class="pf-n">${L('এই দিনে কোনো অর্ডার নেই','No orders on this day')}</p>`}</div>`:''}
    <h4 class="st-h">🔒 ${L('ছুটির দিন (ডেলিভারি বন্ধ)','Closed dates (no delivery)')}</h4>
    <div class="dx5-off"><input type="date" id="dx5Dt" min="${dk(0)}" aria-label="${L('তারিখ','Date')}"><button class="btn btn-primary btn-sm" onclick="dx5Off()">＋ ${L('যোগ','Add')}</button><div>${x.filter(k=>k>=dk(0)).map(k=>`<span class="dx5-ch2" data-no-i18n>${E(lab(k))} <button type="button" onclick="dx5OffDel('${k}')" aria-label="${L('মুছুন','Remove')}">✕</button></span>`).join('')||`<small class="pf-n">${L('কোনো ছুটির দিন নেই','No closed dates')}</small>`}</div></div>
    <div class="dx5-act"><button class="btn btn-ghost btn-sm" onclick="dx5Print(dk0())">🖨️ ${L('আজকের তালিকা','Today\'s list')}</button><button class="btn btn-ghost btn-sm" onclick="dx5Print(dk1())">🖨️ ${L('আগামীকালের তালিকা','Tomorrow\'s list')}</button></div>`;
    box.insertBefore(w,box.firstChild?box.firstChild.nextSibling:null);
  }
  window.dk0=()=>dk(0);window.dk1=()=>dk(1);window.dkN=dk;
  const p=_asPages.find(x=>x.id==='delsched');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  if(window.I18N_EN){Object.assign(window.I18N_EN,{});}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
