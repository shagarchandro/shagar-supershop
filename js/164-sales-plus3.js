/* ══ বিক্রয় ইতিহাস প্লাস ৩ (v137): পণ্য দিয়ে খোঁজা, দৈনিক ট্রেন্ড চার্ট (সেরা/দুর্বল দিন), সেরা ক্রেতা, বিল WhatsApp, সারসংক্ষেপ প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const S3={prod:''};
  /* পণ্যের নামে ফিল্টার — আগের ফিল্টারের সাথে যুক্ত */
  const op=window._sxPass;
  if(typeof op==='function')window._sxPass=function(s){
    if(!op.apply(this,arguments))return false;
    if(S3.prod){const q=S3.prod.toLowerCase();if(!(s.items||[]).some(i=>String(i.name||'').toLowerCase().includes(q)))return false;}
    return true;
  };
  window.sx3Prod=function(v){S3.prod=(v||'').trim();salePage=1;clearTimeout(window.__sx3t);window.__sx3t=setTimeout(()=>{renderSales();const i=$('sx3Prod');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);};
  window.sx3Cust=function(ph){const q=$('salesSearch');if(q){q.value=ph;salePage=1;renderSales();}};
  function build(){
    const list=_smFiltered().filter(s=>!s.refunded);
    const from=$('salesFrom').value,to=$('salesTo').value,m={};
    let a,b;
    if(from&&to){a=new Date(from+'T00:00:00');b=new Date(to+'T00:00:00');if((b-a)/864e5>59)a=new Date(b.getTime()-59*864e5);}
    else{b=new Date();b.setHours(0,0,0,0);a=new Date(b.getTime()-29*864e5);}
    const days=[];for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1))days.push({k:localDate(d),v:0,n:0});
    const ix={};days.forEach(d=>ix[d.k]=d);
    list.forEach(s=>{const d=ix[localDate(s.time)];if(d){d.v+=s.total;d.n++;}});
    const cu={};list.forEach(s=>{const ph=String(s.custPhone||'').replace(/\D/g,'').slice(-11);if(!ph)return;const e=cu[ph]||(cu[ph]={ph,n:s.custName||ph,b:0,v:0});e.b++;e.v+=s.total;});
    return {days,list,top:Object.values(cu).sort((x,y)=>y.v-x.v).slice(0,5)};
  }
  const lab=k=>{const d=new Date(k+'T00:00:00');return d.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});};
  function panel(){
    const host=$('sxInsights')||$('sxFilters');if(!host)return;
    let w=$('sx3');if(!w){w=document.createElement('div');w.id='sx3';w.className='sx3';host.insertAdjacentElement('afterend',w);}
    const act=document.activeElement;if(act&&act.id==='sx3Prod'&&false)return;
    const d=build(),act2=d.days.filter(x=>x.n>0),mx=Math.max(1,...d.days.map(x=>x.v)),tot=d.days.reduce((s,x)=>s+x.v,0);
    const best=act2.slice().sort((x,y)=>y.v-x.v)[0],worst=act2.length>1?act2.slice().sort((x,y)=>x.v-y.v)[0]:null,avg=d.days.length?tot/d.days.length:0;
    w.innerHTML=`<div class="sx3-s"><label><span aria-hidden="true">🔎</span><input type="search" id="sx3Prod" placeholder="${L('পণ্যের নাম দিয়ে বিল খুঁজুন…','Find bills by product name…')}" value="${E(S3.prod)}" oninput="sx3Prod(this.value)" aria-label="${L('পণ্য দিয়ে খুঁজুন','Search by product')}"></label>
      <button class="btn btn-ghost btn-sm" onclick="sx3Print()">🖨️ ${L('সারসংক্ষেপ প্রিন্ট','Print summary')}</button></div>
    ${act2.length?`<div class="sx3-g"><div class="sx3-c"><h4>📈 ${L('দৈনিক বিক্রয়','Daily sales')} <small>${E(lab(d.days[0].k))} – ${E(lab(d.days[d.days.length-1].k))}</small></h4>
      <div class="sx3-b" role="group" aria-label="${L('দৈনিক বিক্রয় চার্ট','Daily sales chart')}">${d.days.map(x=>`<button type="button" class="${best&&x.k===best.k?'best':''} ${worst&&x.k===worst.k?'worst':''}" title="${E(lab(x.k))}: ${E(fmt(x.v))} · ${x.n}" aria-label="${E(lab(x.k))}: ${E(fmt(x.v))}" onclick="sxDay('${x.k}')"><i style="height:${x.v?Math.max(6,Math.round(x.v/mx*100)):2}%"></i></button>`).join('')}</div>
      <div class="sx3-n" data-no-i18n><span>${L('গড়/দিন','Avg/day')} <b>${E(fmt(avg))}</b></span>${best?`<span>🔝 ${E(lab(best.k))} <b>${E(fmt(best.v))}</b></span>`:''}${worst?`<span>🔻 ${E(lab(worst.k))} <b>${E(fmt(worst.v))}</b></span>`:''}</div></div>
      <div class="sx3-c"><h4>👑 ${L('সেরা ক্রেতা','Top customers')}</h4>${d.top.map((t,i)=>`<button type="button" class="sx3-cu" onclick="sx3Cust('${E(t.ph)}')" title="${L('এই ক্রেতার বিল দেখুন','Show this customer\'s bills')}"><span>${i+1}</span><b data-no-i18n>${E(t.n)}</b><small data-no-i18n>${t.b} ${L('বিল','bills')}</small><em data-no-i18n>${E(fmt(t.v))}</em></button>`).join('')||`<small class="pf-n">${L('ফোন নম্বরসহ বিক্রয় নেই','No sales with phone numbers')}</small>`}</div></div>`:''}`;
  }
  window.sx3Print=function(){
    const d=build();if(!d.list.length){toast(L('প্রিন্ট করার মতো বিক্রয় নেই','Nothing to print'),'warn');return;}
    const rev=d.list.reduce((s,x)=>s+x.total,0),due=d.list.reduce((s,x)=>s+(+x.dueAmount||0),0),by={};d.list.forEach(s=>{by[s.payment||'Other']=(by[s.payment||'Other']||0)+s.total;});
    const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Sales</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%;margin-top:10px}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>💰 ${L('বিক্রয় সারসংক্ষেপ','Sales summary')}</h2><p>${E($('salesFrom').value||'—')} → ${E($('salesTo').value||'—')}${S3.prod?' · '+E(S3.prod):''}</p><p>${L('বিল','Bills')}: <b>${d.list.length}</b> · ${L('মোট','Total')}: <b>${E(fmt(rev))}</b> · ${L('গড় বিল','Avg bill')}: <b>${E(fmt(rev/d.list.length))}</b> · ${L('বাকি','Due')}: <b>${E(fmt(due))}</b></p><table><tr><th>${L('পেমেন্ট','Payment')}</th><th>${L('টাকা','Amount')}</th></tr>${Object.entries(by).map(([k,v])=>`<tr><td>${E(k)}</td><td>${E(fmt(v))}</td></tr>`).join('')}</table><table><tr><th>${L('তারিখ','Date')}</th><th>${L('বিল','Bills')}</th><th>${L('বিক্রয়','Sales')}</th></tr>${d.days.filter(x=>x.n).reverse().map(x=>`<tr><td>${E(x.k)}</td><td>${x.n}</td><td>${E(fmt(x.v))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  window.sx3Wa=function(id){
    const s=DB.sales.find(x=>x.id===id);if(!s||!s.custPhone){toast(L('ক্রেতার নম্বর নেই','No customer phone'),'warn');return;}
    const it=(s.items||[]).map(i=>`• ${i.name} ×${i.qty} = ${fmt((+i.price||0)*(+i.qty||0))}`).join('\n');
    const t=L(`${s.custName||'প্রিয় ক্রেতা'}, আপনার বিল ${s.id}\n${it}\nমোট: ${fmt(s.total)}${s.dueAmount>0?'\nবাকি: '+fmt(s.dueAmount):''}\nধন্যবাদ, আবার আসবেন!`,`Hi ${s.custName||''}, your bill ${s.id}\n${it}\nTotal: ${fmt(s.total)}${s.dueAmount>0?'\nDue: '+fmt(s.dueAmount):''}\nThank you, see you again!`);
    window.open('https://wa.me/'+waNumber(s.custPhone)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  const ov=window.sxView;
  if(typeof ov==='function')window.sxView=function(id){
    const r=ov.apply(this,arguments);
    try{const s=DB.sales.find(x=>x.id===id),f=document.querySelector('#modalBox .modal-footer,#modalFooter');
      if(s&&s.custPhone&&f&&!f.querySelector('.sx3-wa'))f.insertAdjacentHTML('beforeend',`<button class="btn btn-success btn-sm sx3-wa" onclick="sx3Wa('${E(id)}')">💬 ${L('বিল পাঠান','Send bill')}</button>`);}catch(e){console.error(e);}
    return r;
  };
  const o=window.renderSales;
  window.renderSales=function(){const r=o.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};
})();
