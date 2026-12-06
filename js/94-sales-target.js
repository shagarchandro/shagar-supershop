/* ══ বিক্রয় লক্ষ্যমাত্রা (v79) — মাসিক টার্গেট ট্র্যাকার ══ */
const _stE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _stLS=()=>{try{return JSON.parse(localStorage.getItem('ss_targets'))||{}}catch(e){return{}}};
const _stSv=v=>{try{localStorage.setItem('ss_targets',JSON.stringify(v))}catch(e){}};
const _stBn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
let _stMonth=null;
function _stKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}
function _stSales(m){
  const days={};let tot=0,cnt=0;
  (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const d=new Date(s.time||s.date);if(isNaN(d)||_stKey(d)!==m)return;const k=d.getDate();days[k]=(days[k]||0)+(+s.total||0);tot+=+s.total||0;cnt++;});
  return {days,tot,cnt};
}
function _stPage(){
  if($('page-salestarget'))return;
  const ref=$('page-activity');if(!ref)return;
  ref.insertAdjacentHTML('beforebegin',`<div class="page" id="page-salestarget">
    <div class="page-header"><h2>🎯 বিক্রয় লক্ষ্যমাত্রা</h2><p>মাসের টার্গেট ঠিক করুন, কতদূর এগোলেন ও প্রতিদিন কত বিক্রি লাগবে দেখুন</p></div>
    <div class="toolbar"><select id="stMonth" onchange="stSetMonth(this.value)" aria-label="মাস"></select>
      <input id="stInput" type="number" min="0" step="1000" placeholder="টার্গেট (৳)" aria-label="টার্গেট" onkeydown="if(event.key==='Enter')stSave()">
      <button class="btn btn-primary btn-sm" onclick="stSave()">💾 টার্গেট সেট করুন</button>
      <button class="btn btn-ghost btn-sm" onclick="stSave(true)">↺ আগের মাসের সমান</button></div>
    <div id="stBody"></div></div>`);
}
function _stMenu(){
  if(document.querySelector('[data-label="বিক্রয় টার্গেট"]'))return;
  const ref=document.querySelector('#sidebar [onclick*="\'sales\'"]');if(!ref)return;
  ref.insertAdjacentHTML('afterend','<button class="sidebar-item" onclick="showPage(\'salestarget\',this)" data-label="বিক্রয় টার্গেট"><span class="icon">🎯</span> বিক্রয় লক্ষ্যমাত্রা</button>');
  try{refreshAdminIcons();}catch(e){}
}
function _stPerm(){try{['cashier','pos'].forEach(r=>{const a=ROLE_PERMISSIONS[r]&&ROLE_PERMISSIONS[r].hideSidebarPages;if(a&&!a.includes('salestarget'))a.push('salestarget');});}catch(e){}}
function stSetMonth(m){_stMonth=m;stRender();}
function stSave(prev){
  const T=_stLS();let v;
  if(prev){const d=new Date(_stMonth+'-01');d.setMonth(d.getMonth()-1);v=T[_stKey(d)];if(!v){toast('আগের মাসে টার্গেট নেই','error');return;}}
  else v=+$('stInput').value;
  if(!(v>0)){toast('সঠিক টার্গেট লিখুন','error');return;}
  T[_stMonth]=Math.round(v);_stSv(T);toast('টার্গেট সেট হয়েছে ✅','success');
  try{logActivity('🎯','বিক্রয় টার্গেট',_stMonth+' → '+fmt(v));}catch(e){}stRender();
}
function stRender(){
  _stPage();const box=$('stBody');if(!box)return;
  const now=new Date(),cur=_stKey(now);
  const sel=$('stMonth');
  if(!_stMonth)_stMonth=cur;
  if(sel&&!sel.options.length){const o=[];for(let i=0;i<12;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);o.push(`<option value="${_stKey(d)}">${d.toLocaleDateString('bn-BD',{month:'long',year:'numeric'})}</option>`);}sel.innerHTML=o.join('');}
  if(sel)sel.value=_stMonth;
  const [y,mo]=_stMonth.split('-').map(Number),dim=new Date(y,mo,0).getDate();
  const isCur=_stMonth===cur,pass=isCur?now.getDate():dim,left=isCur?dim-pass:0;
  const T=_stLS(),tg=+T[_stMonth]||0,S=_stSales(_stMonth);
  if($('stInput'))$('stInput').value=tg||'';
  const pct=tg?Math.min(100,S.tot/tg*100):0,avg=S.tot/Math.max(1,pass),proj=isCur?avg*dim:S.tot;
  const need=tg&&left?Math.max(0,(tg-S.tot)/left):0,gap=tg-S.tot;
  const st=!tg?['টার্গেট সেট করা নেই','na']:S.tot>=tg?['টার্গেট পূরণ 🎉','ok']:(isCur?(proj>=tg?['ঠিক পথে আছেন','ok']:['পিছিয়ে আছেন','bad']):['পূরণ হয়নি','bad']);
  const max=Math.max(1,...Object.values(S.days)),bars=[];
  for(let d=1;d<=dim;d++){const v=S.days[d]||0;bars.push(`<div class="st-b${isCur&&d===now.getDate()?' now':''}${isCur&&d>pass?' fut':''}" title="${_stBn(d)} তারিখ: ${_stE(fmt(v))}"><i style="height:${Math.max(2,v/max*100)}%"></i><span>${d%5===0||d===1?_stBn(d):''}</span></div>`);}
  const hist=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),k=_stKey(d),s=_stSales(k).tot,t=+T[k]||0;hist.push(`<tr><td>${d.toLocaleDateString('bn-BD',{month:'short',year:'2-digit'})}</td><td>${t?fmt(t):'—'}</td><td>${fmt(s)}</td><td class="${t&&s>=t?'st-ok':t?'st-bad':''}">${t?_stBn(Math.round(s/t*100))+'%':'—'}</td></tr>`);}
  box.innerHTML=`<div class="st-hero ${st[1]}"><div><small>${_stE(st[0])}</small><b>${fmt(S.tot)}</b><em>${tg?'টার্গেট '+fmt(tg):'উপরে টার্গেট লিখে সেট করুন'}</em></div><strong>${tg?_stBn(Math.round(S.tot/tg*100))+'%':'—'}</strong></div>
  <div class="st-track" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
  <div class="sa-cards st-cards">
    <div class="sa-c"><small>${tg&&gap>0?'বাকি আছে':'অতিরিক্ত'}</small><b>${tg?fmt(Math.abs(gap)):'—'}</b></div>
    <div class="sa-c"><small>দৈনিক গড় বিক্রি</small><b>${fmt(avg)}</b></div>
    <div class="sa-c"><small>${isCur?'মাস শেষে সম্ভাব্য':'মাসের মোট'}</small><b>${fmt(proj)}</b></div>
    <div class="sa-c"><small>${isCur?'বাকি দিনে প্রতিদিন লাগবে':'মোট বিল'}</small><b>${isCur?(tg?fmt(need):'—'):_stBn(S.cnt)+'টি'}</b></div></div>
  <h4 class="st-h">দৈনিক বিক্রি</h4><div class="st-chart">${bars.join('')}</div>
  <h4 class="st-h">শেষ ৬ মাস</h4><div class="table-wrap"><table class="st-tbl"><thead><tr><th>মাস</th><th>টার্গেট</th><th>বিক্রি</th><th>অর্জন</th></tr></thead><tbody>${hist.join('')}</tbody></table></div>`;
}
(function(){
  const init=()=>{_stPage();_stMenu();_stPerm();};
  window.addEventListener('load',()=>setTimeout(init,200));setTimeout(init,100);
  const o=window.showPage;window.showPage=function(id){_stPage();const r=o.apply(this,arguments);try{if(id==='salestarget')stRender();}catch(e){console.error(e)}return r;};
  const sp=setInterval(()=>{if(document.querySelector('#sidebar'))_stMenu();},1500);setTimeout(()=>clearInterval(sp),20000);
})();
