/* ══ অ্যাডমিন: ক্রয়দাম পূরণ, রোল অনুমতি, ড্যাশবোর্ড উইজেট, কম্বো ফেরত (v86) ══ */
/* ── ১. কম্বো বিল রিটার্ন করলে উপাদানের স্টক ফেরত ── */
(function(){
  const o=window.processRefund;if(!o)return;
  window.processRefund=function(saleId){
    const s=(DB.sales||[]).find(x=>x.id===saleId),had=!!(s&&s.refunded);
    const r=o.apply(this,arguments);
    if(s&&!had){let n=0;const t=setInterval(()=>{
      if(s.refunded){clearInterval(t);try{let any=false;(s.items||[]).forEach(it=>{const m=/^bundle_(\d+)_/.exec(it.productId||'');if(!m)return;const b=(DB.settings.bundles||[])[+m[1]];if(!b)return;(b.items||[]).forEach(c=>{const p=DB.products.find(x=>x.id===c.id);if(p){const q=c.qty*it.qty;p.stock+=q;any=true;try{logStockMovement(p.id,'in',q,'কম্বো রিটার্ন — '+saleId);}catch(e){}}});});if(any){save(KEYS.products,DB.products);toast('🎁 কম্বোর উপাদানের স্টক ফেরত এসেছে','info');}}catch(e){console.error(e);}}
      else if(++n>240)clearInterval(t);},500);}
    return r;};
})();
/* ── ২. ক্রয়দাম পূরণ পেজ ── */
const _cf={q:''};
function cfxSet(v){_cf.q=v;asRender('costfix');const i=$('cfQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}
function cfLive(id){const p=DB.products.find(x=>x.id===id),i=$('cfc_'+id),m=$('cfm_'+id);if(!p||!i||!m)return;const c=+i.value;m.textContent=c>0?_asBn(Math.round((p.price-c)/p.price*100))+'%':'—';m.className=c>0&&c>=p.price?'st-bad':'';}
function cfFill(){const pc=Math.min(99,Math.max(1,+$('cfPct').value||80));let n=0;DB.products.forEach(p=>{const i=$('cfc_'+p.id);if(i&&!(+i.value>0)&&p.price>0){i.value=Math.round(p.price*pc/100);cfLive(p.id);n++;}});toast(_asBn(n)+'টি ঘর ভরেছে — যাচাই করে "সব সেভ" চাপুন','info');}
function cfSave(){let n=0;DB.products.forEach(p=>{const i=$('cfc_'+p.id);if(i&&+i.value>0&&+i.value!==+p.cost){p.cost=+i.value;n++;}});if(!n){toast('নতুন কোনো ক্রয়দাম লেখা হয়নি','warn');return;}save(KEYS.products,DB.products);try{logActivity('💲','ক্রয়দাম আপডেট',n+'টি পণ্য');if(typeof phSnap==='function')phSnap();}catch(e){}toast(_asBn(n)+'টি পণ্যের ক্রয়দাম সেভ হয়েছে ✅','success');asRender('costfix');}
function _cfRender(box){
  const all=DB.products.filter(p=>p.active!==false),miss=all.filter(p=>!(+p.cost>0)),q=_cf.q.trim().toLowerCase(),rows=miss.filter(p=>!q||p.name.toLowerCase().includes(q)).slice(0,300),cov=all.length?Math.round((all.length-miss.length)/all.length*100):100;
  box.innerHTML=`<div class="toolbar"><input id="cfQ" type="search" placeholder="🔍 পণ্য খুঁজুন…" value="${_asE(_cf.q)}" oninput="cfxSet(this.value)" style="max-width:240px"><div class="spacer"></div><label class="ro-lb">বিক্রয়দামের <input id="cfPct" type="number" value="80" min="1" max="99" style="width:62px;height:34px">% ধরে</label><button class="btn btn-ghost btn-sm" onclick="cfFill()">⚡ খালি ঘর ভরুন</button><button class="btn btn-primary btn-sm" onclick="cfSave()">💾 সব সেভ</button></div>
  ${asCards([['ক্রয়দাম আছে',_asBn(cov)+'% পণ্যে',cov<80?'bad':''],['ক্রয়দাম নেই',_asBn(miss.length)+'টি',miss.length?'bad':''],['মোট চালু পণ্য',_asBn(all.length)+'টি']])}
  <div class="pf-warn">💡 ক্রয়দাম না থাকলে লাভ-ক্ষতি, মার্জিন ও কম্বোর হিসাব ঠিক আসে না। "খালি ঘর ভরুন" শুধু আনুমানিক দাম বসায় — আসল দাম জানলে নিজে লিখুন।</div>
  ${rows.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>বিক্রয়দাম</th><th>ক্রয়দাম (৳)</th><th>মার্জিন</th></tr></thead><tbody>${rows.map(p=>`<tr><td data-l="পণ্য"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b></td><td data-l="বিক্রয়দাম">${fmt(p.price)}</td><td data-l="ক্রয়দাম"><input id="cfc_${_asE(p.id)}" type="number" min="0" step="any" inputmode="decimal" oninput="cfLive('${_asE(p.id)}')" style="width:110px;height:34px;text-align:right"></td><td data-l="মার্জিন"><b id="cfm_${_asE(p.id)}">—</b></td></tr>`).join('')}</tbody></table></div>${miss.length>300?'<p class="pf-n">প্রথম ৩০০টি দেখানো হচ্ছে — সেভ করার পর বাকিগুলো আসবে।</p>':''}`:'<div class="sr-empty">সব পণ্যে ক্রয়দাম আছে 🎉</div>'}`;
}
asReg({id:'costfix',icon:'💲',label:'ক্রয়দাম পূরণ',title:'ক্রয়দাম পূরণ',sub:'যেসব পণ্যে কেনা-দাম নেই সেগুলো একসাথে পূরণ করুন — লাভের হিসাব ঠিক থাকবে',after:'pricehist',render:_cfRender});
/* ── ৩. রোল অনুমতি ম্যাট্রিক্স ── */
const _RM_ROLES=[['manager','ম্যানেজার'],['cashier','ক্যাশিয়ার'],['pos','POS অপারেটর']];
let _rmBase=null;
function _rmPages(){const L=[];document.querySelectorAll('#sidebar .sidebar-item').forEach(b=>{const m=(b.getAttribute('onclick')||'').match(/showPage\('(\w+)'/);if(!m||['rolematrix'].includes(m[1])||L.some(x=>x[0]===m[1]))return;const t=(b.dataset.label||b.textContent||'').replace(/\s+/g,' ').trim();L.push([m[1],t.replace(/^[^\wঀ-৿]+/,'')||m[1]]);});return L;}
function rmApply(){
  try{const ov=_asLS('ss_role_over',{});if(!_rmBase){_rmBase={};_RM_ROLES.forEach(([r])=>{_rmBase[r]=[...(ROLE_PERMISSIONS[r]||{hideSidebarPages:[]}).hideSidebarPages];});}
    _RM_ROLES.forEach(([r])=>{const R=ROLE_PERMISSIONS[r];if(!R)return;let a=new Set(_rmBase[r]);Object.entries(ov[r]||{}).forEach(([pg,v])=>{if(v==='show')a.delete(pg);else if(v==='hide')a.add(pg);});a.add('rolematrix');R.hideSidebarPages=[...a];});
    if(typeof currentStaff!=='undefined'&&currentStaff&&typeof applyStaffPermissions==='function')applyStaffPermissions();}catch(e){console.error(e);}
}
function rmSet(role,pg,show){const ov=_asLS('ss_role_over',{});const base=!(_rmBase[role]||[]).includes(pg)?'show':'hide';const want=show?'show':'hide';(ov[role]=ov[role]||{});if(want===base)delete ov[role][pg];else ov[role][pg]=want;_asSv('ss_role_over',ov);rmApply();try{logActivity('🔐','রোল অনুমতি বদল',role+' → '+pg+': '+want);}catch(e){}asRender('rolematrix');}
function rmReset(){confirm2('সব অনুমতি আগের মতো করবেন?',()=>{_asSv('ss_role_over',{});rmApply();asRender('rolematrix');toast('আগের অবস্থায় ফেরানো হয়েছে','success');});}
function _rmRender(box){
  rmApply();const owner=!(typeof currentStaff!=='undefined'&&currentStaff),ov=_asLS('ss_role_over',{}),P=_rmPages();
  box.innerHTML=`<div class="toolbar"><div class="spacer"></div>${owner?'<button class="btn btn-ghost btn-sm" onclick="rmReset()">↺ আগের মতো করুন</button>':''}</div>
  <div class="pf-warn">🔐 টিক দেওয়া মানে ওই রোলের স্টাফ পেজটি দেখতে পারবে। শুধু মালিক এটি বদলাতে পারেন। ${owner?'':'<b>আপনি শুধু দেখতে পারছেন।</b>'}</div>
  <div class="table-wrap"><table class="as-tbl rm-tbl"><thead><tr><th>পেজ</th>${_RM_ROLES.map(([,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${P.map(([id,l])=>`<tr><td data-l=""><b>${_asE(l)}</b></td>${_RM_ROLES.map(([r,rl])=>{const R=ROLE_PERMISSIONS[r],show=R&&!R.hideSidebarPages.includes(id),ch=(ov[r]||{})[id]?' rm-ch':'';return `<td data-l="${rl}" class="${ch}"><input type="checkbox" ${show?'checked':''} ${owner?'':'disabled'} onchange="rmSet('${r}','${id}',this.checked)" aria-label="${_asE(l)} — ${rl}"></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;
}
asReg({id:'rolematrix',icon:'🔐',label:'রোল অনুমতি',title:'রোল অনুমতি',sub:'কোন স্টাফ রোল কোন পেজ দেখবে তা নিজে ঠিক করুন',after:'activity',render:_rmRender});
setTimeout(()=>{asInit();rmApply();},2600);
/* ── ৪. ড্যাশবোর্ডে নতুন ফিচারের সারসংক্ষেপ ── */
function _dwData(){
  const C=[];const money=n=>fmt(n).replace('.00','');
  try{const m=_stKey(new Date()),tg=+(_stLS()[m]||0),s=_stSales(m).tot;C.push(['🎯','বিক্রয় টার্গেট',tg?_asBn(Math.round(s/tg*100))+'%':'সেট করা নেই',tg?money(s)+' / '+money(tg):'টার্গেট দিন','salestarget',tg&&s<tg*(new Date().getDate()/new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate())*0.8?'bad':'ok']);}catch(e){}
  try{const D=_drData(),late=D.filter(x=>x.st==='late'||x.st==='today').length;C.push(['⏰','বাকি আদায়',money(D.reduce((a,x)=>a+x.due,0)),late?_asBn(late)+' জনের তাগাদা দরকার':_asBn(D.length)+' জন বাকিদার','duereminder',late?'bad':'ok']);}catch(e){}
  try{const S=_scData(),l=S.filter(x=>x.days<0);C.push(['📆','সাপ্লায়ার দেনা',money(S.reduce((a,x)=>a+x.amt,0)),l.length?_asBn(l.length)+'টি দেরি হয়েছে':'দেরি নেই','suppcal',l.length?'bad':'ok']);}catch(e){}
  try{const o=_poGet().filter(x=>['draft','sent','partial'].includes(x.status));C.push(['🛒','চলমান পারচেজ অর্ডার',_asBn(o.length)+'টি',o.length?money(o.reduce((a,x)=>a+_poTot(x),0)):'কোনো অর্ডার নেই','purchase','ok']);}catch(e){}
  try{const d=_bkDays(),late=d===null||d>=_bkInt();C.push(['🛡️','ব্যাকআপ',d===null?'নেওয়া হয়নি':d?_asBn(d)+' দিন আগে':'আজ',late?'ব্যাকআপ নেওয়ার সময় হয়েছে':'সুরক্ষিত','backupcenter',late?'bad':'ok']);}catch(e){}
  return C;
}
function renderDashSuite(){
  const page=$('page-dashboard');if(!page)return;let box=$('dashSuite');
  if(!box){box=document.createElement('div');box.id='dashSuite';box.className='dw-wrap';const ref=$('dashPlus')||$('dashActionCenter');if(!ref)return;ref.parentNode.insertBefore(box,ref);}
  const C=_dwData();box.innerHTML=C.map(([ic,t,v,s,pg,st])=>`<button type="button" class="dw-c ${st}" onclick="admGo('${pg}')"><span class="dw-i">${ic}</span><span class="dw-t">${t}</span><b>${_asE(v)}</b><small>${_asE(s)}</small></button>`).join('');
}
(function(){['renderDashPlus','renderDashboard'].forEach(n=>{const o=window[n];if(!o)return;window[n]=function(){const r=o.apply(this,arguments);try{renderDashSuite();}catch(e){console.error(e);}return r;};});setTimeout(()=>{try{renderDashSuite();}catch(e){}},1800);})();
