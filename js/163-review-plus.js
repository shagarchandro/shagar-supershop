/* ══ রিভিউ প্লাস (v136): ৩০ দিনের ট্রেন্ড, সেরা/মনোযোগ-দরকার পণ্য, জরুরি ব্যানার, সব ভালো রিভিউতে ধন্যবাদ, ক্রেতাকে WhatsApp ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  function stats(){
    const all=_rvAll().filter(r=>!r.hidden),now=Date.now(),D=864e5,days=[];
    for(let i=29;i>=0;i--){const k=localDate(new Date(now-i*D));days.push({k,n:0,s:0});}
    all.forEach(r=>{const k=localDate(r.date),d=days.find(x=>x.k===k);if(d){d.n++;d.s+=_rvRating(r);}});
    const by={};all.forEach(r=>{(by[r.productId]=by[r.productId]||[]).push(_rvRating(r));});
    const pr=Object.entries(by).map(([id,a])=>({p:DB.products.find(x=>x.id===id),n:a.length,avg:a.reduce((s,x)=>s+x,0)/a.length})).filter(x=>x.p);
    const hi=pr.slice().sort((a,b)=>b.avg-a.avg||b.n-a.n).filter(x=>x.avg>=4).slice(0,3),lo=pr.slice().sort((a,b)=>a.avg-b.avg||b.n-a.n).filter(x=>x.avg<3.5).slice(0,3);
    const urgent=_rvAll().filter(r=>!r.hidden&&!r.reply&&_rvRating(r)<=2),thanks=_rvAll().filter(r=>!r.hidden&&!r.reply&&_rvRating(r)>=4);
    const m30=days.reduce((s,d)=>s+d.n,0),s30=days.reduce((s,d)=>s+d.s,0);
    return {days,hi,lo,urgent,thanks,m30,avg30:m30?s30/m30:0};
  }
  window.rv5Bulk=function(){
    if(!_rvCanManage())return;const s=stats();if(!s.thanks.length)return;
    confirm2(L(`${s.thanks.length}টি ৪–৫ স্টার রিভিউতে ধন্যবাদ-উত্তর পাঠানো হবে?`,`Send a thank-you reply to ${s.thanks.length} four/five-star review(s)?`),()=>{
      const fresh=_rvFresh();let n=0;fresh.forEach(r=>{if(!r.hidden&&!r.reply&&_rvRating(r)>=4){r.reply=_RVX_TPL()[0];r.replyDate=new Date().toISOString();n++;}});
      _rvSaved();renderAdminReviews();logActivity('💬','রিভিউয়ে ধন্যবাদ',n+'টি');toast(L(n+'টি উত্তর সেভ হয়েছে',n+' replies saved'),'success');});
  };
  window.rv5Urgent=function(){_rvAdmin.filter='low';_rvx.star=0;renderAdminReviews();};
  window.rv5Wa=function(id){
    const r=_rvAll().find(x=>x.id===id),ph=r&&((DB.custUsers||[]).find(c=>c.id===r.custId)||{}).phone;
    if(!ph){toast(L('ক্রেতার নম্বর নেই','No customer phone'),'warn');return;}
    const p=_rvProduct(r),pn=p?p.name:'',low=_rvRating(r)<=2,n=r.custName||'';
    const t=low?L(`${n}, "${pn}" নিয়ে আপনার অভিজ্ঞতার জন্য আমরা দুঃখিত। কী সমস্যা হয়েছে জানালে আমরা ঠিক করে দেব।`,`Hi ${n}, we're sorry about your experience with "${pn}". Tell us what went wrong and we'll put it right.`)
      :L(`${n}, "${pn}" নিয়ে আপনার রিভিউয়ের জন্য ধন্যবাদ! আবার আসবেন।`,`Hi ${n}, thank you for reviewing "${pn}"! See you again.`);
    window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  function panel(){
    const old=$('rv5');if(old)old.remove();
    if(!_rvAll().length)return;
    const s=stats(),mx=Math.max(1,...s.days.map(d=>d.n)),w=document.createElement('div');w.id='rv5';w.className='rv5';
    const row=x=>`<div><span data-no-i18n>${E(x.p.icon||'📦')} ${E(x.p.name)}</span><b>${x.avg.toFixed(1)} ★</b><small>${x.n} ${L('রিভিউ','reviews')}</small></div>`;
    w.innerHTML=`${s.urgent.length?`<button type="button" class="rv5-u" onclick="rv5Urgent()">🚨 ${L(`${s.urgent.length}টি কম রেটিং (১–২ ★) রিভিউয়ের উত্তর বাকি — ক্রেতা হারানোর আগে সাড়া দিন`,`${s.urgent.length} low-rated (1–2★) review(s) unanswered — respond before you lose the customer`)} <u>${L('দেখুন','View')}</u></button>`:''}
    <div class="rv5-g"><div class="rv5-t"><h4>📈 ${L('৩০ দিনের নতুন রিভিউ','New reviews, last 30 days')} <small>${s.m30} · ${s.m30?s.avg30.toFixed(1)+' ★':'—'}</small></h4>
      <div class="rv5-b" role="img" aria-label="${L('৩০ দিনের রিভিউ চার্ট','30-day review chart')}">${s.days.map(d=>`<i title="${E(d.k)}: ${d.n}" style="height:${d.n?Math.max(8,Math.round(d.n/mx*100)):3}%" class="${d.n?'':'z'}"></i>`).join('')}</div></div>
      <div class="rv5-p"><h4>🏆 ${L('সেরা রেটিং পণ্য','Top-rated products')}</h4>${s.hi.map(row).join('')||`<small class="pf-n">${L('এখনো নেই','None yet')}</small>`}</div>
      <div class="rv5-p lo"><h4>🔧 ${L('মনোযোগ দরকার','Needs attention')}</h4>${s.lo.map(row).join('')||`<small class="pf-n">${L('সব পণ্য ভালো চলছে 👍','All products doing well 👍')}</small>`}</div></div>
    ${s.thanks.length?`<button type="button" class="btn btn-success btn-sm" onclick="rv5Bulk()">👍 ${L(`সব ৪–৫ ★ রিভিউতে ধন্যবাদ জানান (${s.thanks.length})`,`Thank all 4–5★ reviews (${s.thanks.length})`)}</button>`:''}`;
    const host=$('rvxPanel');if(host)host.insertAdjacentElement('afterend',w);
  }
  function waBtns(){
    document.querySelectorAll('#admRvList article').forEach(a=>{
      const b=a.querySelector('footer [data-id]');if(!b||a.querySelector('.rv5-wa'))return;const id=b.dataset.id,r=_rvAll().find(x=>x.id===id);
      if(!r||!((DB.custUsers||[]).find(c=>c.id===r.custId)||{}).phone)return;
      const x=document.createElement('button');x.type='button';x.className='btn btn-ghost btn-sm rv5-wa';x.textContent='💬';x.title=L('ক্রেতাকে WhatsApp','WhatsApp customer');x.setAttribute('aria-label','WhatsApp');x.onclick=()=>rv5Wa(id);a.querySelector('footer').appendChild(x);
    });
  }
  const o=window.renderAdminReviews;
  window.renderAdminReviews=function(){const r=o.apply(this,arguments);try{panel();waBtns();}catch(e){console.error(e);}return r;};
})();
