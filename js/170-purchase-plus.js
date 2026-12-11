/* ══ পারচেজ অর্ডার প্লাস (v143): KPI, দেরির সতর্কতা, সাপ্লায়ার/খোঁজা ফিল্টার, সাপ্লায়ার-ভিত্তিক খরচ, অর্ডার প্রিন্ট, আবার অর্ডার, তারিখ বদল, গড় সময় ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const st={q:'',sup:'',late:false};
  const live=o=>['draft','sent','partial'].includes(o.status);
  const isLate=o=>live(o)&&o.expected&&o.expected<today();
  const pend=o=>o.items.reduce((a,i)=>a+Math.max(0,i.qty-(i.got||0))*i.cost,0);
  /* গ্রহণের তারিখ সংরক্ষণ (গড় সময়ের জন্য) */
  const rs=window.poRecvSave;
  if(typeof rs==='function')window.poRecvSave=function(id){
    const r=rs.apply(this,arguments);
    try{const Ls=_poGet(),o=Ls.find(x=>x.id===id);if(o&&o.status==='received'&&!o.recvDate){o.recvDate=today();_poPut(Ls);}}catch(e){console.error(e);}
    return r;
  };
  window.po5Late=function(){st.late=!st.late;_po.f='open';asRender('purchase');};
  window.po5Q=function(v){st.q=(v||'').trim().toLowerCase();filt();};
  window.po5Sup=function(v){st.sup=v;filt();};
  function filt(){
    const all=_poGet();
    document.querySelectorAll('#as-purchase .po-card,#page-purchase .po-card').forEach(c=>{
      const id=(c.querySelector('.po-h b')||{}).textContent,o=all.find(x=>x.id===id);if(!o)return;
      const ok=(!st.q||c.textContent.toLowerCase().includes(st.q))&&(!st.sup||o.supplier===st.sup)&&(!st.late||isLate(o));
      c.style.display=ok?'':'none';
    });
  }
  window.po5Again=function(id){
    const o=_poGet().find(x=>x.id===id);if(!o)return;
    poNew(o.items.map(i=>({pid:i.pid,name:i.name,qty:i.qty,cost:i.cost,got:0})));
    const s=$('po_sup');if(s)s.value=o.supplier||'';
  };
  window.po5Exp=function(id){
    const o=_poGet().find(x=>x.id===id);if(!o)return;
    openModal('📅 '+L('প্রত্যাশিত তারিখ বদলান','Change expected date')+' — '+E(o.id),`<div class="form-group"><input id="po5D" type="date" value="${E(o.expected||'')}"></div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="po5ExpSave('${E(id)}')">💾 ${L('সেভ','Save')}</button>`);
  };
  window.po5ExpSave=function(id){const Ls=_poGet(),o=Ls.find(x=>x.id===id);if(!o)return;o.expected=($('po5D')||{}).value||'';_poPut(Ls);closeModal();toast(L('তারিখ সেভ হয়েছে ✅','Date saved ✅'),'success');asRender('purchase');};
  window.po5Print=function(id){
    const o=_poGet().find(x=>x.id===id);if(!o)return;const sup=(DB.settings.suppliers||[]).find(s=>s.name===o.supplier)||{},w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${E(o.id)}</title><style>body{font-family:sans-serif;padding:24px;max-width:780px;margin:auto}table{border-collapse:collapse;width:100%;margin-top:14px}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}.r{text-align:right}.h{display:flex;justify-content:space-between}</style><div class="h"><div><h2 style="margin:0">${E((DB.settings&&(DB.settings.name||DB.settings.shopName))||'')}</h2><b>${L('ক্রয় অর্ডার','Purchase order')}</b></div><div style="text-align:right"><b>${E(o.id)}</b><br>${L('তারিখ','Date')}: ${E(o.date)}${o.expected?`<br>${L('প্রত্যাশিত','Expected')}: ${E(o.expected)}`:''}</div></div><p>${L('সাপ্লায়ার','Supplier')}: <b>${E(o.supplier||'—')}</b>${sup.phone?' · '+E(sup.phone):''}</p><table><tr><th>#</th><th>${L('পণ্য','Item')}</th><th class="r">${L('পরিমাণ','Qty')}</th><th class="r">${L('দর','Rate')}</th><th class="r">${L('মোট','Amount')}</th></tr>${o.items.map((i,k)=>`<tr><td>${k+1}</td><td>${E(i.name)}</td><td class="r">${i.qty}</td><td class="r">${E(fmt(i.cost))}</td><td class="r">${E(fmt(i.qty*i.cost))}</td></tr>`).join('')}<tr><th colspan="4" class="r">${L('সর্বমোট','Total')}</th><th class="r">${E(fmt(_poTot(o)))}</th></tr></table>${o.note?`<p>${L('নোট','Note')}: ${E(o.note)}</p>`:''}<p style="margin-top:50px;border-top:1px solid #333;display:inline-block;padding-top:4px">${L('অনুমোদনকারী','Authorised by')}</p><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#po5');if(old)old.remove();
    const all=_poGet();if(!all.length)return;
    const open=all.filter(live),late=open.filter(isLate),m=today().slice(0,7);
    const spendM=all.filter(o=>o.status!=='cancelled'&&String(o.date).slice(0,7)===m).reduce((a,o)=>a+_poTot(o),0);
    const lt=all.filter(o=>o.status==='received'&&o.recvDate&&o.date).map(o=>(new Date(o.recvDate)-new Date(o.date))/864e5).filter(x=>x>=0);
    const avgLt=lt.length?lt.reduce((a,x)=>a+x,0)/lt.length:null;
    const cut=new Date(Date.now()-90*864e5).toISOString().slice(0,10),by={};
    all.filter(o=>o.status!=='cancelled'&&o.date>=cut).forEach(o=>{const k=o.supplier||L('ঠিক করা নেই','Unspecified');by[k]=(by[k]||0)+_poTot(o);});
    const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top.length?top[0][1]:1;
    const sups=[...new Set(all.map(o=>o.supplier).filter(Boolean))];
    const w=document.createElement('div');w.id='po5';w.className='po5';
    w.innerHTML=`${late.length?`<button type="button" class="po5-late ${st.late?'on':''}" onclick="po5Late()" aria-pressed="${st.late}">⏰ ${L(`${N(late.length)}টি অর্ডারের মাল আসার তারিখ পেরিয়ে গেছে`,`${late.length} order(s) are past the expected date`)} <u>${st.late?L('সব দেখান','Show all'):L('শুধু এগুলো দেখুন','Show only these')}</u></button>`:''}
    <div class="po5-kp"><div><small>${L('আসতে বাকি মালের মূল্য','Value still to arrive')}</small><b data-no-i18n>${E(fmt(open.reduce((a,o)=>a+pend(o),0)))}</b></div><div><small>${L('এই মাসের অর্ডার','Ordered this month')}</small><b data-no-i18n>${E(fmt(spendM))}</b></div><div><small>${L('গড় আসার সময়','Avg lead time')}</small><b data-no-i18n>${avgLt==null?'—':N(Math.round(avgLt))+' '+L('দিন','d')}</b></div></div>
    <div class="po5-g"><div class="po5-c"><h4>🏭 ${L('সাপ্লায়ার অনুযায়ী অর্ডার (৯০ দিন)','Orders by supplier (90 days)')}</h4>${top.map(([k,v])=>`<div class="po5-r"><span data-no-i18n>${E(k)}</span><div><i style="width:${Math.round(v/mx*100)}%"></i></div><b data-no-i18n>${E(fmt(v))}</b></div>`).join('')||`<small class="pf-n">—</small>`}</div>
    <div class="po5-c po5-f"><h4>🔎 ${L('খুঁজুন','Filter')}</h4><input type="search" placeholder="${L('অর্ডার নম্বর, সাপ্লায়ার বা পণ্য…','Order no., supplier or item…')}" value="${E(st.q)}" oninput="po5Q(this.value)" aria-label="${L('অর্ডার খুঁজুন','Search orders')}"><select onchange="po5Sup(this.value)" aria-label="${L('সাপ্লায়ার','Supplier')}"><option value="">${L('সব সাপ্লায়ার','All suppliers')}</option>${sups.map(s=>`<option value="${E(s)}" ${s===st.sup?'selected':''}>${E(s)}</option>`).join('')}</select></div></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
    /* কার্ডে নতুন বোতাম */
    box.querySelectorAll('.po-card').forEach(c=>{
      const id=((c.querySelector('.po-h b')||{}).textContent||'').trim(),o=all.find(x=>x.id===id),act=c.querySelector('.as-act');if(!o||!act)return;
      act.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm" onclick="po5Print('${E(id)}')" title="${L('প্রিন্ট','Print')}" aria-label="${L('প্রিন্ট','Print')}">🖨️</button><button class="btn btn-ghost btn-sm" onclick="po5Again('${E(id)}')" title="${L('আবার অর্ডার','Order again')}" aria-label="${L('আবার অর্ডার','Order again')}">🔁</button>${live(o)?`<button class="btn btn-ghost btn-sm" onclick="po5Exp('${E(id)}')" title="${L('তারিখ বদলান','Change date')}" aria-label="${L('তারিখ বদলান','Change date')}">📅</button>`:''}`);
    });
    filt();
  }
  const p=_asPages.find(x=>x.id==='purchase');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
