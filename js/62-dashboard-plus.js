// ══════════════════════════════════════
//  📊 ড্যাশবোর্ড প্লাস: শুভেচ্ছা, ঘণ্টাভিত্তিক বিক্রয়, পেমেন্ট মাধ্যম,
//  মাসের পূর্বাভাস, সেরা পণ্য, কম স্টকের তালিকা
// ══════════════════════════════════════
const _dEn=()=>window.LANG==='en';
function _dGreet(){
  const h=new Date().getHours(),en=_dEn();
  return h<5?(en?'Good night':'শুভ রাত্রি'):h<12?(en?'Good morning':'সুপ্রভাত'):h<16?(en?'Good afternoon':'শুভ দুপুর'):h<19?(en?'Good evening':'শুভ বিকেল'):(en?'Good evening':'শুভ সন্ধ্যা');
}
function _dPct(t,p){return p>0?(t-p)/p*100:(t>0?100:0);}
function _dDelta(t,p){const c=_dPct(t,p);if(!p&&!t) return '<em>—</em>';return `<em class="${c>=0?'up':'down'}">${c>=0?'▲':'▼'} ${Math.abs(c).toFixed(0)}%</em>`;}
function _dPayName(p){
  p=String(p||'');const en=_dEn();
  if(/^split/i.test(p)) return en?'Split':'বিভক্ত';
  if(/cash/i.test(p)) return en?'Cash':'নগদ';
  if(/card/i.test(p)) return en?'Card':'কার্ড';
  if(/mobile|bkash|nagad/i.test(p)) return en?'Mobile':'মোবাইল';
  if(/online/i.test(p)) return en?'Online':'অনলাইন';
  return en?'Other':'অন্যান্য';
}
function renderDashPlus(){
  const page=$('page-dashboard');if(!page) return;
  let box=$('dashPlus');
  if(!box){
    box=document.createElement('div');box.id='dashPlus';box.className='dp-wrap';
    const ref=$('dashActionCenter');if(!ref) return;ref.parentNode.insertBefore(box,ref);
  }
  const en=_dEn(),td=today(),yd=localDate(new Date(Date.now()-86400000));
  const sales=DB.sales,tS=sales.filter(s=>localDate(s.time)===td),yS=sales.filter(s=>localDate(s.time)===yd);
  const sum=a=>a.reduce((s,x)=>s+x.total,0),tR=sum(tS),yR=sum(yS);
  // greeting
  const dw=$('dashWelcome');if(dw) dw.textContent=`${_dGreet()}, ${DB.adminUser||'Admin'}! 👋`;
  // hourly
  const hrs=new Array(24).fill(0);tS.forEach(s=>{hrs[new Date(s.time).getHours()]+=s.total;});
  const nowH=new Date().getHours();
  let lo=Math.min(8,nowH),hi=Math.max(21,nowH);hrs.forEach((v,i)=>{if(v>0){lo=Math.min(lo,i);hi=Math.max(hi,i);}});
  const mx=Math.max(...hrs,1),peak=hrs.indexOf(Math.max(...hrs));
  const hl=h=>{const x=h%12||12;return en?`${x}${h<12?'am':'pm'}`:`${x} ${h<12?'সকাল':h<16?'দুপুর':h<19?'বিকাল':'রাত'}`;};
  let bars='';for(let h=lo;h<=hi;h++) bars+=`<div class="dp-h${h===nowH?' now':''}${tR>0&&h===peak?' peak':''}" title="${hl(h)}: ${fmt(hrs[h])}"><i style="height:${Math.max(hrs[h]/mx*100,hrs[h]>0?6:2)}%"></i><small>${(h-lo)%3===0?(h%12||12):''}</small></div>`;
  // payment
  const pay={};tS.forEach(s=>{const k=_dPayName(s.payment);pay[k]=(pay[k]||0)+s.total;});
  const payE=Object.entries(pay).sort((a,b)=>b[1]-a[1]);
  const pc=['var(--accent)','#4c8bf5','var(--warning)','var(--text2)','var(--danger)'];
  // forecast
  const now=new Date(),dom=now.getDate(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  const tm=localMonth(now),pm=localMonth(new Date(now.getFullYear(),now.getMonth()-1,1));
  const mR=sum(sales.filter(s=>localMonth(s.time)===tm)),pR=sum(sales.filter(s=>localMonth(s.time)===pm));
  const proj=mR/dom*dim;
  // best seller today
  const items={};tS.forEach(s=>(s.items||[]).forEach(i=>{items[i.name]=(items[i.name]||0)+(i.qty||1);}));
  const best=Object.entries(items).sort((a,b)=>b[1]-a[1]).slice(0,3);
  // low stock
  const low=DB.products.filter(p=>p.active!==false&&isLowOrOutStock(p)).sort((a,b)=>a.stock-b.stock).slice(0,5);
  const avg=tS.length?tR/tS.length:0,yAvg=yS.length?yR/yS.length:0;
  box.innerHTML=`
  <div class="dp-kpis">
    <div><small>${en?'Sales today':'আজকের বিক্রয়'}</small><b data-no-i18n>${fmt(tR)}</b>${_dDelta(tR,yR)}<span>${en?'vs yesterday':'গতকালের তুলনায়'}</span></div>
    <div><small>${en?'Bills today':'আজকের বিল'}</small><b data-no-i18n>${tS.length}</b>${_dDelta(tS.length,yS.length)}<span>${en?'vs yesterday':'গতকালের তুলনায়'}</span></div>
    <div><small>${en?'Average bill':'গড় বিল'}</small><b data-no-i18n>${fmt(avg)}</b>${_dDelta(avg,yAvg)}<span>${en?'vs yesterday':'গতকালের তুলনায়'}</span></div>
    <div><small>${en?'Month forecast':'মাসের পূর্বাভাস'}</small><b data-no-i18n>${fmt(proj)}</b>${_dDelta(proj,pR)}<span>${en?'vs last month':'গত মাসের তুলনায়'}</span></div>
  </div>
  <div class="dp-grid">
    <section class="dp-card"><h4>⏱️ ${en?'Sales by hour':'আজ ঘণ্টা অনুযায়ী বিক্রয়'}</h4>
      <div class="dp-hours" role="img" aria-label="${en?'Hourly sales today':'আজকের ঘণ্টাভিত্তিক বিক্রয়'}">${bars}</div>
      <p class="dp-note" data-no-i18n>${tR>0?(en?`Busiest hour: ${hl(peak)} (${fmt(hrs[peak])})`:`সবচেয়ে ব্যস্ত সময়: ${hl(peak)} (${fmt(hrs[peak])})`):(en?'No sales yet today':'আজ এখনো বিক্রয় হয়নি')}</p></section>
    <section class="dp-card"><h4>💳 ${en?'Payment methods today':'আজকের পেমেন্ট মাধ্যম'}</h4>
      ${payE.length?`<div class="dp-split">${payE.map(([k,v],i)=>`<i style="flex:${v};background:${pc[i%5]}" title="${k}"></i>`).join('')}</div>
      <ul class="dp-leg" data-no-i18n>${payE.map(([k,v],i)=>`<li><span style="background:${pc[i%5]}"></span>${k}<b>${fmt(v)}</b><small>${(v/tR*100).toFixed(0)}%</small></li>`).join('')}</ul>`:`<p class="dp-note">${en?'No payments yet today':'আজ এখনো কোনো পেমেন্ট নেই'}</p>`}
      ${best.length?`<h5>🏆 ${en?'Best sellers today':'আজকের সেরা পণ্য'}</h5><ul class="dp-best" data-no-i18n>${best.map(([n,q])=>`<li><span>${_esc(n)}</span><b>×${q}</b></li>`).join('')}</ul>`:''}</section>
    <section class="dp-card"><h4>📦 ${en?'Needs restocking':'স্টক শেষের পথে'}</h4>
      ${low.length?`<ul class="dp-low" data-no-i18n>${low.map(p=>`<li class="${p.stock<=0?'out':''}"><span>${_esc(p.name)}</span><b>${p.stock<=0?(en?'Out':'শেষ'):p.stock+' '+_esc(p.unit||'')}</b></li>`).join('')}</ul>
      <div class="dp-acts"><button type="button" class="btn btn-warn btn-sm" onclick="showReorderSuggestions()">${en?'Reorder suggestions':'রিঅর্ডার সাজেশন'}</button><button type="button" class="btn btn-ghost btn-sm" onclick="openGRNModal()">📦 GRN</button></div>`:`<p class="dp-note">✅ ${en?'All products are well stocked':'সব পণ্যের স্টক ঠিক আছে'}</p>`}</section>
  </div>`;
}
(function(){
  const o=window.loadDash;
  window.loadDash=function(){const r=o.apply(this,arguments);try{renderDashPlus();}catch(e){console.error(e);}return r;};
  const rt=window.realtimeUpdate;
  if(rt) window.realtimeUpdate=function(){const r=rt.apply(this,arguments);try{if($('dashPlus')&&$('page-dashboard').classList.contains('active')) renderDashPlus();}catch(e){}return r;};
})();
