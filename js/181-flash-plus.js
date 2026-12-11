/* ══ ফ্ল্যাশ সেল প্লাস (v154): দ্রুত পণ্য বাছাই (ডেড স্টক/বেশি স্টক), ছাড় ও সময়ের দ্রুত বোতাম, মার্জিন সতর্কতাসহ প্রিভিউ, চলাকালীন লাইভ বিক্রি ও সময় বাড়ানো, সেলের ইতিহাস ও ফলাফল ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const HK='ss_fl_hist';
  const D=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
  function soldIn(from,to){const m={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled')return;const t=new Date(s.time||s.date).getTime();if(t<from||t>to)return;(s.items||[]).forEach(i=>{const e=m[i.name]||(m[i.name]={q:0,r:0});e.q+=+i.qty||0;e.r+=(+i.qty||0)*(+i.price||0);});});return m;}
  function sold30(){return soldIn(Date.now()-30*864e5,Date.now());}
  /* ── ইতিহাস রেকর্ড: সেল শেষ হলে ── */
  const oStop=window.flStop;
  window.flStop=function(silent){
    try{const c=_spLS('ss_flash',{on:false}),P=DB.products.filter(p=>p.flashOrig);
      if(c.on&&P.length){const s=soldIn(c.start,Date.now()),rows=P.map(p=>({n:p.name,from:p.flashOrig.price,to:p.price,q:(s[p.name]||{}).q||0,r:(s[p.name]||{}).r||0}));
        const h=_asLS(HK,[]);h.unshift({start:c.start,end:Date.now(),pct:c.pct,n:P.length,q:rows.reduce((a,x)=>a+x.q,0),r:rows.reduce((a,x)=>a+x.r,0),top:rows.sort((a,b)=>b.q-a.q).slice(0,3).filter(x=>x.q>0).map(x=>x.n)});_asSv(HK,h.slice(0,15));}}catch(e){console.error(e);}
    return oStop.apply(this,arguments);
  };
  window.fl5Sel=function(kind){
    const s=sold30();const L0=DB.products.filter(p=>p.active!==false&&p.stock>0&&!p.flashOrig);
    let a=[];
    if(kind==='dead')a=L0.filter(p=>!(s[p.name]&&s[p.name].q>0));
    else if(kind==='over')a=L0.filter(p=>p.stock>=(+(s[p.name]||{}).q||0)*3&&p.stock>=10);
    else if(kind==='safe')a=L0.filter(p=>+p.cost>0&&+p.price>0&&(p.price-p.cost)/p.price>=.25);
    _fl.sel.clear();a.slice(0,60).forEach(p=>_fl.sel.add(p.id));
    toast(a.length?L(a.length+'টি পণ্য বাছা হয়েছে'+(a.length>60?' (প্রথম ৬০টি)':''),a.length+' products selected'+(a.length>60?' (first 60)':'')):L('মেলে এমন পণ্য নেই','No matching products'),a.length?'info':'warn');
    asRender('flashsale');
  };
  window.fl5Set=function(id,v){const i=$(id);if(i){i.value=v;fl5Prev();}};
  window.fl5Extend=function(h){const c=_spLS('ss_flash',{on:false});if(!c.on)return;c.end+=h*3600000;_spSv('ss_flash',c);toast(L(h+' ঘণ্টা বাড়ানো হয়েছে',h+' h added'),'success');asRender('flashsale');};
  const oTog=window.flTog;window.flTog=function(){const r=oTog.apply(this,arguments);try{fl5Prev();}catch(e){}return r;};
  window.fl5Prev=function(){
    const el=$('fl5-prev');if(!el)return;const pct=Math.min(90,Math.max(0,+($('flPct')||{}).value||0)),ids=[..._fl.sel],P=ids.map(id=>DB.products.find(p=>p.id===id)).filter(Boolean);
    if(!P.length){el.innerHTML=`<span class="pa-n">${L('পণ্য বাছুন — এখানে ছাড়ের হিসাব দেখা যাবে','Select products to preview the discount')}</span>`;return;}
    const bad=P.filter(p=>+p.cost>0&&Math.round(p.price*(100-pct)/100)<p.cost),thin=P.filter(p=>+p.cost>0&&!bad.includes(p)&&(Math.round(p.price*(100-pct)/100)-p.cost)/Math.round(p.price*(100-pct)/100)<.05),nc=P.filter(p=>!(+p.cost>0)).length;
    const cut=P.reduce((a,p)=>a+(p.price-Math.round(p.price*(100-pct)/100))*Math.min(p.stock,1),0);
    el.innerHTML=`<b data-no-i18n>${N(P.length)}</b> ${L('পণ্য','products')} · ${L('প্রতি পিসে গড় ছাড়','avg discount / pc')} <b data-no-i18n>${E(fmt(Math.round(cut/P.length)))}</b>${bad.length?` · <span class="fl5-bad">⛔ <span data-no-i18n>${N(bad.length)}</span> ${L('পণ্যে লোকসান হবে','sell below cost')}: <span data-no-i18n>${bad.slice(0,3).map(p=>E(p.name)).join(', ')}</span></span>`:''}${thin.length?` · <span class="fl5-warn">⚠️ <span data-no-i18n>${N(thin.length)}</span> ${L('পণ্যে মার্জিন ৫%-এর কম','under 5% margin')}</span>`:''}${nc?` · <small>${L('ক্রয়দাম নেই','no cost')}: <span data-no-i18n>${N(nc)}</span></small>`:''}`;
  };
  function setupPanel(box){
    const old=box.querySelector('#fl5');if(old)old.remove();
    const w=document.createElement('div');w.id='fl5';w.className='fl5';
    const chip=(l,f)=>`<button class="fl5-ch" onclick="${f}">${l}</button>`;
    w.innerHTML=`<div class="fl5-c"><div class="fl5-row"><span>${L('দ্রুত বাছাই','Quick select')}:</span>${chip('💤 '+L('বিক্রি নেই (৩০ দিন)','No sales (30d)'),"fl5Sel('dead')")}${chip('📦 '+L('বেশি স্টক','Overstock'),"fl5Sel('over')")}${chip('💰 '+L('মার্জিন ২৫%+ (নিরাপদ)','Margin 25%+ (safe)'),"fl5Sel('safe')")}</div>
      <div class="fl5-row"><span>${L('ছাড়','Discount')}:</span>${[5,10,15,20,30].map(v=>chip(v+'%',`fl5Set('flPct',${v})`)).join('')}<span>${L('সময়','Time')}:</span>${[[3,'৩','3'],[6,'৬','6'],[24,'২৪','24'],[48,'৪৮','48']].map(([v,b,e])=>chip((en()?e:b)+L(' ঘণ্টা','h'),`fl5Set('flHrs',${v})`)).join('')}</div>
      <div id="fl5-prev" class="fl5-prev"></div></div>`;
    const f=box.querySelector('.op-form');if(f)f.insertAdjacentElement('afterend',w);else box.insertAdjacentElement('afterbegin',w);
    const pi=$('flPct');if(pi)pi.addEventListener('input',fl5Prev);fl5Prev();
  }
  function runPanel(box){
    const old=box.querySelector('#fl5');if(old)old.remove();
    const c=_spLS('ss_flash',{on:false}),P=DB.products.filter(p=>p.flashOrig);if(!c.on)return;
    const s=soldIn(c.start,Date.now()),rows=P.map(p=>({p,q:(s[p.name]||{}).q||0,r:(s[p.name]||{}).r||0})).sort((a,b)=>b.q-a.q),tq=rows.reduce((a,x)=>a+x.q,0),tr=rows.reduce((a,x)=>a+x.r,0),el=Math.min(1,(Date.now()-c.start)/Math.max(1,c.end-c.start));
    const w=document.createElement('div');w.id='fl5';w.className='fl5';
    w.innerHTML=`<div class="fl5-top"><div class="fl5-k"><small>${L('সেলে বিক্রি (পিস)','Units sold')}</small><b data-no-i18n>${N(tq)}</b></div><div class="fl5-k"><small>${L('সেলের আয়','Sale revenue')}</small><b data-no-i18n>${E(fmt(tr))}</b></div><div class="fl5-a"><button class="btn btn-ghost btn-sm" onclick="fl5Extend(1)">⏱ +${L('১ ঘণ্টা','1h')}</button><button class="btn btn-ghost btn-sm" onclick="fl5Extend(6)">⏱ +${L('৬ ঘণ্টা','6h')}</button></div></div>
    <div class="fl5-c"><div class="fl5-pr"><span>${L('সময় অগ্রগতি','Time elapsed')}</span><div><i style="width:${Math.round(el*100)}%"></i></div><b data-no-i18n>${N(Math.round(el*100))}%</b></div>${tq?`<h4 style="margin-top:12px">🏆 ${L('সেলে সেরা','Top sellers in this sale')}</h4>${rows.filter(x=>x.q>0).slice(0,5).map(x=>`<div class="fl5-r"><span data-no-i18n>${E(x.p.name)}</span><b data-no-i18n>${N(x.q)} ${L('পিস','pcs')} · ${E(fmt(x.r))}</b></div>`).join('')}`:`<small class="pa-n">${L('এখনো সেলের দামে কোনো বিক্রি হয়নি','No sales at the sale price yet')}</small>`}</div>`;
    const f=box.querySelector('.op-form');if(f)f.insertAdjacentElement('afterend',w);else box.insertAdjacentElement('afterbegin',w);
  }
  function histPanel(box){
    const old=box.querySelector('#fl5h');if(old)old.remove();const h=_asLS(HK,[]);if(!h.length)return;
    const w=document.createElement('div');w.id='fl5h';w.className='fl5';
    w.innerHTML=`<div class="fl5-c"><h4>🗂️ ${L('আগের ফ্ল্যাশ সেল','Past flash sales')}</h4><div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('সময়','When')}</th><th>${L('ছাড়','Off')}</th><th>${L('পণ্য','Items')}</th><th>${L('বিক্রি','Sold')}</th><th>${L('আয়','Revenue')}</th></tr></thead><tbody>${h.slice(0,6).map(x=>`<tr><td data-l="${L('সময়','When')}" data-no-i18n>${E(D(x.start))}</td><td data-l="${L('ছাড়','Off')}" data-no-i18n>${N(x.pct)}%</td><td data-l="${L('পণ্য','Items')}" data-no-i18n>${N(x.n)}</td><td data-l="${L('বিক্রি','Sold')}" data-no-i18n>${N(x.q)}</td><td data-l="${L('আয়','Revenue')}" data-no-i18n><b>${E(fmt(x.r))}</b></td></tr>`).join('')}</tbody></table></div></div>`;
    box.insertAdjacentElement('beforeend',w);
  }
  const p=_asPages.find(x=>x.id==='flashsale');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{const c=_spLS('ss_flash',{on:false});c.on?runPanel(box):setupPanel(box);histPanel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
