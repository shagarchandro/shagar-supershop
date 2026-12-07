/* ══ স্টাফ বিক্রয় র‍্যাংকিং (v80) ══ */
const _srE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _srBn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
let _srP='month';
function _srPage(){
  if($('page-staffrank'))return;
  const ref=$('page-activity');if(!ref)return;
  ref.insertAdjacentHTML('beforebegin',`<div class="page" id="page-staffrank">
    <div class="page-header"><h2>🏆 স্টাফ বিক্রয় র‍্যাংকিং</h2><p>কে কত বিল করেছেন, কত টাকার বিক্রি ও কত ছাড় দিয়েছেন — সময় বেছে দেখুন</p></div>
    <div class="toolbar"><div class="sr-tabs" id="srTabs" role="tablist"></div><div class="spacer"></div>
      <button class="btn btn-ghost btn-sm" onclick="srExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="srExport('xlsx')">Excel</button></div>
    <div id="srBody"></div></div>`);
}
function _srMenu(){
  if(document.querySelector('[data-label="স্টাফ র‍্যাংকিং"]'))return;
  const ref=document.querySelector('#sidebar [onclick*="\'salestarget\'"]')||document.querySelector('#sidebar [onclick*="\'sales\'"]');if(!ref)return;
  ref.insertAdjacentHTML('afterend','<button class="sidebar-item" onclick="showPage(\'staffrank\',this)" data-label="স্টাফ র‍্যাংকিং"><span class="icon">🏆</span> স্টাফ র‍্যাংকিং</button>');
  try{refreshAdminIcons();}catch(e){}
}
function _srPerm(){try{['cashier','pos'].forEach(r=>{const a=ROLE_PERMISSIONS[r]&&ROLE_PERMISSIONS[r].hideSidebarPages;if(a&&!a.includes('staffrank'))a.push('staffrank');});}catch(e){}}
const _SR_P=[['today','আজ'],['week','৭ দিন'],['month','এই মাস'],['all','সব']];
function _srData(){
  const n=new Date(),start=_srP==='today'?new Date(n.getFullYear(),n.getMonth(),n.getDate()):_srP==='week'?new Date(Date.now()-6*864e5):_srP==='month'?new Date(n.getFullYear(),n.getMonth(),1):null;
  const m={};let tot=0;
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const d=new Date(s.time||s.date);if(start&&(isNaN(d)||d<start))return;
    const k=s.type==='online'||s.payment==='Online'?'🌐 অনলাইন অর্ডার':(s.staffName||'👤 মালিক / অজানা');
    const r=m[k]||(m[k]={name:k,bills:0,sum:0,disc:0,items:0});r.bills++;r.sum+=+s.total||0;r.disc+=+s.discount||0;r.items+=(s.items||[]).reduce((a,i)=>a+(+i.qty||0),0);tot+=+s.total||0;});
  return {rows:Object.values(m).sort((a,b)=>b.sum-a.sum),tot};
}
function srSet(p){_srP=p;srRender();}
function srRender(){
  _srPage();const box=$('srBody');if(!box)return;
  $('srTabs').innerHTML=_SR_P.map(([k,l])=>`<button class="${k===_srP?'on':''}" role="tab" aria-selected="${k===_srP}" onclick="srSet('${k}')">${l}</button>`).join('');
  const {rows,tot}=_srData();
  if(!rows.length){box.innerHTML='<div class="sr-empty">এই সময়ে কোনো বিক্রি নেই। অন্য সময় বেছে দেখুন।</div>';return;}
  const top=rows[0],bills=rows.reduce((a,r)=>a+r.bills,0),medal=['🥇','🥈','🥉'];
  box.innerHTML=`<div class="sa-cards sr-cards"><div class="sa-c"><small>মোট বিক্রি</small><b>${fmt(tot)}</b></div><div class="sa-c"><small>মোট বিল</small><b>${_srBn(bills)}টি</b></div><div class="sa-c"><small>গড় বিল</small><b>${fmt(tot/bills)}</b></div><div class="sa-c"><small>সেরা বিক্রেতা</small><b class="sr-top">${_srE(top.name)}</b></div></div>
  <div class="sr-list">${rows.map((r,i)=>{const sh=tot?r.sum/tot*100:0;return `<div class="sr-row"><div class="sr-rk">${medal[i]||_srBn(i+1)}</div><div class="sr-main"><div class="sr-nm"><b>${_srE(r.name)}</b><strong>${fmt(r.sum)}</strong></div><div class="sr-bar"><i style="width:${sh}%"></i></div><div class="sr-meta"><span>${_srBn(r.bills)}টি বিল</span><span>গড় ${fmt(r.sum/r.bills)}</span><span>${_srBn(r.items)} পিস</span><span>ছাড় ${fmt(r.disc)}</span><span>${_srBn(Math.round(sh))}% অংশ</span></div></div></div>`;}).join('')}</div>`;
}
function srExport(f){
  const {rows}=_srData();const lab=(_SR_P.find(x=>x[0]===_srP)||[])[1];
  const data=[['র‍্যাংক','নাম','বিল','বিক্রি','গড় বিল','পিস','ছাড়']].concat(rows.map((r,i)=>[i+1,r.name,r.bills,Math.round(r.sum),Math.round(r.sum/r.bills),r.items,Math.round(r.disc)]));
  const n=`staff-ranking-${today()}.${f}`;
  if(f==='csv')_exportCsv(data,n);else _saveBlob(_xlsxBlob([{name:'স্টাফ',title:'স্টাফ র‍্যাংকিং — '+lab,rows:data}]),n);
}
(function(){
  const init=()=>{_srPage();_srMenu();_srPerm();};
  window.addEventListener('load',()=>setTimeout(init,300));setTimeout(init,150);
  const o=window.showPage;window.showPage=function(id){_srPage();const r=o.apply(this,arguments);try{if(id==='staffrank')srRender();}catch(e){console.error(e)}return r;};
  const sp=setInterval(()=>{if(document.querySelector('#sidebar'))_srMenu();},1500);setTimeout(()=>clearInterval(sp),20000);
})();
