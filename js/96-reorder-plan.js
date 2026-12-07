/* ══ স্টক পূর্বাভাস ও রিঅর্ডার তালিকা (v81) ══ */
const _roE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _roBn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const _ro={cover:15,f:'need',sel:{}};
function _roPage(){
  if($('page-reorderplan'))return;
  const ref=$('page-activity');if(!ref)return;
  ref.insertAdjacentHTML('beforebegin',`<div class="page" id="page-reorderplan">
    <div class="page-header"><h2>📦 রিঅর্ডার পরিকল্পনা</h2><p>গত ৩০ দিনের বিক্রি দেখে বলে দেয় কোন মাল কয়দিন চলবে ও কত কিনতে হবে</p></div>
    <div class="toolbar"><label class="ro-lb">কত দিনের মাল কিনবেন
      <select id="roCover" onchange="roSet('cover',+this.value)"><option value="7">৭ দিন</option><option value="15" selected>১৫ দিন</option><option value="30">৩০ দিন</option></select></label>
      <div class="sr-tabs" id="roTabs"></div><div class="spacer"></div>
      <button class="btn btn-ghost btn-sm" onclick="roCopy()">📋 কপি</button>
      <button class="btn btn-ghost btn-sm" onclick="roExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="roExport('xlsx')">Excel</button></div>
    <div class="sa-cards" id="roCards"></div><div id="roBody"></div></div>`);
}
function _roMenu(){
  if(document.querySelector('[data-label="রিঅর্ডার"]'))return;
  const ref=document.querySelector('#sidebar [onclick*="\'stockaudit\'"]')||document.querySelector('#sidebar [onclick*="\'categories\'"]');if(!ref)return;
  ref.insertAdjacentHTML('afterend','<button class="sidebar-item" onclick="showPage(\'reorderplan\',this)" data-label="রিঅর্ডার"><span class="icon">📦</span> রিঅর্ডার পরিকল্পনা</button>');
  try{refreshAdminIcons();}catch(e){}
}
function _roPerm(){try{['cashier','pos'].forEach(r=>{const a=ROLE_PERMISSIONS[r]&&ROLE_PERMISSIONS[r].hideSidebarPages;if(a&&!a.includes('reorderplan'))a.push('reorderplan');});}catch(e){}}
function _roData(){
  const since=Date.now()-30*864e5,sold={};
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const t=new Date(s.time||s.date).getTime();if(isNaN(t)||t<since)return;(s.items||[]).forEach(i=>{const k=i.productId||i.id;sold[k]=(sold[k]||0)+(+i.qty||0);});});
  return DB.products.filter(p=>p.active!==false).map(p=>{
    const stock=+p.stock||0,q30=sold[p.id]||0,rate=q30/30,days=rate>0?stock/rate:Infinity;
    const want=Math.ceil(rate*_ro.cover),buy=Math.max(0,want-stock);
    const st=rate===0?(stock>0?'slow':'none'):days<7?'urgent':days<_ro.cover?'soon':'ok';
    return {p,stock,q30,rate,days,buy,st,cost:+p.cost||+p.price||0,sup:p.supplierId||''};
  });
}
const _RO_L={urgent:['জরুরি','bad'],soon:['শিগগির','warn'],ok:['ঠিক আছে','ok'],slow:['বিক্রি নেই','na'],none:['—','na']};
function _roRows(){
  let r=_roData();
  if(_ro.f==='need')r=r.filter(x=>x.buy>0);else if(_ro.f==='slow')r=r.filter(x=>x.st==='slow');
  return r.sort((a,b)=>_ro.f==='slow'?b.stock*b.cost-a.stock*a.cost:a.days-b.days);
}
function roSet(k,v){_ro[k]=v;if(k==='cover'||k==='f')_ro.sel={};roRender();}
function roTog(id,on){if(on)_ro.sel[id]=1;else delete _ro.sel[id];}
function roRender(){
  _roPage();const box=$('roBody');if(!box)return;
  $('roCover').value=_ro.cover;
  const all=_roData(),rows=_roRows();
  $('roTabs').innerHTML=[['need','কিনতে হবে'],['slow','ধীর মাল'],['all','সব']].map(([k,l])=>`<button class="${k===_ro.f?'on':''}" onclick="roSet('f','${k}')">${l}</button>`).join('');
  const urg=all.filter(x=>x.st==='urgent').length,need=all.filter(x=>x.buy>0),cost=need.reduce((a,x)=>a+x.buy*x.cost,0),dead=all.filter(x=>x.st==='slow').reduce((a,x)=>a+x.stock*x.cost,0);
  $('roCards').innerHTML=`<div class="sa-c ${urg?'bad':''}"><small>জরুরি (৭ দিনের কম)</small><b>${_roBn(urg)}টি</b></div><div class="sa-c"><small>কিনতে হবে</small><b>${_roBn(need.length)}টি পণ্য</b></div><div class="sa-c"><small>আনুমানিক খরচ</small><b>${fmt(cost)}</b></div><div class="sa-c"><small>ধীর মালে আটকে টাকা</small><b>${fmt(dead)}</b></div>`;
  box.innerHTML=rows.length?`<div class="table-wrap"><table class="ro-tbl"><thead><tr><th></th><th>পণ্য</th><th>স্টক</th><th>৩০ দিনে বিক্রি</th><th>চলবে</th><th>কিনুন</th><th>অবস্থা</th></tr></thead><tbody>${rows.map(x=>{const l=_RO_L[x.st],d=x.days===Infinity?'—':_roBn(Math.floor(x.days))+' দিন';
    return `<tr><td data-l=""><input type="checkbox" aria-label="বেছে নিন" ${_ro.sel[x.p.id]?'checked':''} onchange="roTog('${_roE(x.p.id)}',this.checked)"></td><td data-l="পণ্য"><b>${_roE(x.p.icon||'📦')} ${_roE(x.p.name)}</b>${x.sup?`<small>🏭 ${_roE(x.sup)}</small>`:''}</td><td data-l="স্টক">${_roBn(x.stock)}</td><td data-l="৩০ দিনে বিক্রি">${_roBn(x.q30)}</td><td data-l="চলবে">${d}</td><td data-l="কিনুন"><b>${x.buy?_roBn(x.buy):'—'}</b></td><td data-l="অবস্থা"><span class="ro-b ${l[1]}">${l[0]}</span></td></tr>`;}).join('')}</tbody></table></div>`
  :'<div class="sr-empty">এই তালিকায় কিছু নেই 🎉</div>';
}
function _roPick(){const r=_roRows().filter(x=>x.buy>0),s=r.filter(x=>_ro.sel[x.p.id]);return s.length?s:r;}
function roCopy(){
  const r=_roPick();if(!r.length){toast('কেনার মতো কিছু নেই','info');return;}
  const g={};r.forEach(x=>(g[x.sup||'সাপ্লায়ার ঠিক নেই']=g[x.sup||'সাপ্লায়ার ঠিক নেই']||[]).push(x));
  const t=`🛒 ক্রয় তালিকা — ${today()}\n`+Object.keys(g).map(k=>`\n🏭 ${k}\n`+g[k].map(x=>`• ${x.p.name} — ${x.buy}`).join('\n')).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('তালিকা কপি হয়েছে ✅','success')).catch(()=>{openModal('ক্রয় তালিকা','<textarea readonly style="width:100%;height:220px">'+_roE(t)+'</textarea>','');});
}
function roExport(f){
  const rows=[['পণ্য','সাপ্লায়ার','স্টক','৩০ দিনে বিক্রি','কয় দিন চলবে','কিনুন','আনুমানিক খরচ']].concat(_roRows().map(x=>[x.p.name,x.sup,x.stock,x.q30,x.days===Infinity?'':Math.floor(x.days),x.buy,Math.round(x.buy*x.cost)]));
  const n=`reorder-plan-${today()}.${f}`;
  if(f==='csv')_exportCsv(rows,n);else _saveBlob(_xlsxBlob([{name:'রিঅর্ডার',title:'রিঅর্ডার পরিকল্পনা',rows}]),n);
}
(function(){
  const init=()=>{_roPage();_roMenu();_roPerm();};
  window.addEventListener('load',()=>setTimeout(init,350));setTimeout(init,200);
  const o=window.showPage;window.showPage=function(id){_roPage();const r=o.apply(this,arguments);try{if(id==='reorderplan')roRender();}catch(e){console.error(e)}return r;};
  const sp=setInterval(()=>{if(document.querySelector('#sidebar'))_roMenu();},1500);setTimeout(()=>clearInterval(sp),20000);
})();
