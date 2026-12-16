/* ══ ডেলিভারি বয় পেজ পলিশ (v225): রাইডার কার্ড, সাফল্য রিং, ক্যাশ/ফি হাইলাইট, লোড বার ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='riders');
  if(!reg||typeof reg.render!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const bn=n=>(typeof _asBn==='function'?_asBn(n):String(n));
  const RD=()=>_asLS('ss_riders',[]),PAY=()=>_asLS('ss_rdr_pay',[]);
  const act=r=>r.active!==false;
  const isCod=o=>!o.payMethod||o.payMethod==='COD';
  const openO=o=>!['Delivered','Cancelled'].includes(o.status);
  const COL=['#16a34a','#2563eb','#d97706','#9333ea','#0d9488','#e11d48','#4f46e5','#ca8a04'];
  function stats(r){
    const O=DB.orders.filter(o=>o.riderId===r.id),P=PAY();
    const D=O.filter(o=>o.status==='Delivered'),C=O.filter(o=>o.status==='Cancelled');
    const td=new Date().toISOString().slice(0,10);
    const col=D.filter(isCod).reduce((s,o)=>s+(+o.total||0),0);
    const dep=P.filter(p=>p.rid===r.id&&p.type==='cod').reduce((s,p)=>s+p.amt,0);
    const paid=P.filter(p=>p.rid===r.id&&p.type==='fee').reduce((s,p)=>s+p.amt,0);
    const done=D.length+C.length;
    return {open:O.filter(openO).length,today:D.filter(o=>String(o.time||'').slice(0,10)===td).length,
      rate:done?Math.round(D.length/done*100):null,del:D.length,hold:col-dep,due:D.length*(+r.fee||0)-paid};
  }
  function ring(p,c){
    const v=p==null?0:p,R=19,C=2*Math.PI*R;
    return `<svg class="rdx-ring" viewBox="0 0 48 48" role="img" aria-label="${p==null?'—':p+'%'}"><circle cx="24" cy="24" r="${R}" fill="none" stroke="#e5e7eb" stroke-width="5"/><circle cx="24" cy="24" r="${R}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C*v/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 24 24)"/><text x="24" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${p==null?'—':bn(p)}</text></svg>`;
  }
  function cards(){
    const R=RD();if(!R.length)return '';
    const maxLoad=Math.max(5,...R.map(r=>stats(r).open));
    return `<div class="rdx-grid">${R.map((r,i)=>{
      const s=stats(r),c=COL[i%COL.length],on=act(r),n=String(r.name||'?').trim();
      const ph=String(r.phone||'').replace(/[^0-9+]/g,'');
      return `<div class="rdx-card${on?'':' off'}" style="--rc:${c}">
        <div class="rdx-top"><span class="rdx-av" aria-hidden="true">${E(n.charAt(0).toUpperCase())}</span>
          <div class="rdx-id"><b>${E(n)}</b>${ph?`<a href="tel:${ph}" class="rdx-ph">📞 ${E(r.phone)}</a>`:`<span class="rdx-ph">${L('ফোন নেই','No phone')}</span>`}</div>
          <span class="rdx-st ${on?'on':'off'}">${on?L('সক্রিয়','Active'):L('বিরতি','Paused')}</span></div>
        <div class="rdx-mid">${ring(s.rate,c)}<div class="rdx-nums">
          <span><b>${bn(s.open)}</b>${L('চলমান','Open')}</span><span><b>${bn(s.today)}</b>${L('আজ ডেলিভারি','Today')}</span><span><b>${bn(s.del)}</b>${L('মোট ডেলিভারি','Total')}</span></div></div>
        <div class="rdx-bar" title="${L('বর্তমান লোড','Current load')}"><i style="width:${Math.min(100,Math.round(s.open/maxLoad*100))}%"></i></div>
        <div class="rdx-money"><span class="${s.hold>0?'warn':''}">💵 ${L('ক্যাশ হাতে','Cash held')}<b>${fmt(Math.max(0,s.hold))}</b></span><span class="${s.due>0?'due':''}">💸 ${L('ফি পাওনা','Fee due')}<b>${fmt(Math.max(0,s.due))}</b></span></div>
        <div class="rdx-act">
          <button type="button" class="btn btn-ghost btn-sm" onclick="rp3Sheet('${r.id}')" title="${L('রান শিট','Run sheet')}">🖨️</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="rp3Pay('${r.id}','cod')" title="${L('ক্যাশ জমা','Cash deposit')}">💵</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="rp3Pay('${r.id}','fee')" title="${L('ফি দিন','Pay fee')}">💸</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="rp3Edit('${r.id}')" title="${L('এডিট','Edit')}">✏️</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="rp3Active('${r.id}')" title="${on?L('বিরতি দিন','Pause'):L('সক্রিয় করুন','Activate')}">${on?'⏸️':'▶️'}</button>
        </div></div>`;}).join('')}</div>`;
  }
  const o=reg.render;
  reg.render=function(box){
    o.apply(this,arguments);
    try{
      if(!box||box.querySelector('.rdx-grid'))return;
      const tbl=box.querySelector('.table-wrap');
      const h=cards();if(!h)return;
      const inRiders=!!box.querySelector('select[onchange^="rp3M"]');
      if(inRiders&&tbl){tbl.insertAdjacentHTML('beforebegin',h);}
    }catch(e){console.error(e);}
  };
})();
