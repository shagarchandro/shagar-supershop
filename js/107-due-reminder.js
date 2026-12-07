/* ══ বাকি আদায় রিমাইন্ডার (v84) ══ */
const _drTplDef='প্রিয় {name}, {shop}-এ আপনার ৳{due} বাকি আছে ({days} দিন ধরে)। সুবিধামতো পরিশোধ করার অনুরোধ রইল। ধন্যবাদ 🙏';
const _dr={f:'all'};
function _drData(){
  const g={},pr=_asLS('ss_due_promise',{}),sent=_asLS('ss_due_sent',{}),td=today();
  getDueSales().forEach(s=>{const k=(s.custPhone||s.custName||'?').trim(),r=g[k]||(g[k]={key:k,name:s.custName||'?',phone:s.custPhone||'',due:0,old:Infinity,sale:null,n:0});r.due+=s.dueAmount;r.n++;const a=Math.floor((Date.now()-new Date(s.time))/864e5);if(a<r.old||r.sale===null){}if(r.sale===null||new Date(s.time)<new Date(r.sale.time))r.sale=s;r.old=Math.max(r.old===Infinity?0:r.old,a);});
  return Object.values(g).map(r=>{const p=pr[r.key]||'',st=p?(p<td?'late':p===td?'today':'set'):(r.old>30?'old':'new'),se=sent[r.key];return {...r,promise:p,st,sent:se};})
    .sort((a,b)=>({late:0,today:1,old:2,set:3,new:4}[a.st]-{late:0,today:1,old:2,set:3,new:4}[b.st])||b.due-a.due);
}
const _DR_ST={late:['কথা রাখেনি','bad'],today:['আজ দেওয়ার কথা','warn'],old:['৩০ দিনের বেশি','bad'],set:['তারিখ দেওয়া','ok'],new:['নতুন বাকি','na']};
function drSet(f){_dr.f=f;asRender('duereminder');}
function drPromise(k,v){const p=_asLS('ss_due_promise',{});if(v)p[k]=v;else delete p[k];_asSv('ss_due_promise',p);asRender('duereminder');}
function drTpl(){return _asLS('ss_due_tpl',_drTplDef);}
function drEditTpl(){openModal('তাগাদার বার্তা',`<p class="pf-n">{name} নাম, {due} বাকি টাকা, {days} কত দিন, {shop} দোকানের নাম</p><textarea id="drT" rows="4" style="width:100%">${_asE(drTpl())}</textarea>`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="_asSv('ss_due_tpl',$('drT').value||_drTplDef);closeModal();toast('সেভ হয়েছে ✅','success')">💾 সেভ</button>`);}
function drWa(k){
  const r=_drData().find(x=>x.key===k);if(!r)return;if(!r.phone){toast('এই কাস্টমারের ফোন নম্বর নেই','warn');return;}
  const t=drTpl().replace('{name}',r.name).replace('{due}',Math.round(r.due).toLocaleString('en-IN')).replace('{days}',r.old).replace('{shop}',DB.settings.name||'SuperShop');
  const s=_asLS('ss_due_sent',{});s[k]={n:((s[k]||{}).n||0)+1,t:new Date().toISOString()};_asSv('ss_due_sent',s);
  window.open(`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(t)}`,'_blank');setTimeout(()=>asRender('duereminder'),300);
}
function drExport(f){asExport(f,'due-reminder','বাকি তালিকা',[['কাস্টমার','ফোন','মোট বাকি','কত দিনের','প্রতিশ্রুতির তারিখ','তাগাদা (বার)']].concat(_drData().map(x=>[x.name,x.phone,Math.round(x.due),x.old,x.promise,(x.sent||{}).n||0])));}
function _drRender(box){
  const A=_drData(),R=A.filter(x=>_dr.f==='all'||(_dr.f==='act'?['late','today','old'].includes(x.st):x.st==='set')),td=today();
  box.innerHTML=`<div class="toolbar">${asTabs([['all','সবাই'],['act','এখনই তাগাদা'],['set','তারিখ দেওয়া']],_dr.f,'drSet')}<div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="drEditTpl()">✏️ বার্তা</button><button class="btn btn-ghost btn-sm" onclick="drExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="drExport('xlsx')">Excel</button></div>
  ${asCards([['মোট বাকি',fmt(A.reduce((a,x)=>a+x.due,0)),A.length?'bad':''],['বাকিদার',_asBn(A.length)+' জন'],['কথা রাখেনি / আজ',_asBn(A.filter(x=>x.st==='late'||x.st==='today').length)+' জন',A.some(x=>x.st==='late')?'bad':''],['৩০ দিনের বেশি পুরোনো',fmt(A.filter(x=>x.old>30).reduce((a,x)=>a+x.due,0))]])}
  ${R.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>কাস্টমার</th><th>বাকি</th><th>কত দিনের</th><th>কবে দেবে</th><th>অবস্থা</th><th></th></tr></thead><tbody>${R.map(x=>{const s=_DR_ST[x.st],k=_asE(x.key.replace(/'/g,''));return `<tr><td data-l="কাস্টমার"><b>${_asE(x.name)}</b><small>${_asE(x.phone||'ফোন নেই')}${x.sent?` · তাগাদা ${_asBn(x.sent.n)} বার`:''}</small></td><td data-l="বাকি"><b>${fmt(x.due)}</b></td><td data-l="কত দিনের">${_asBn(x.old)} দিন</td><td data-l="কবে দেবে"><input type="date" value="${x.promise}" min="${td}" onchange="drPromise('${k}',this.value)" aria-label="প্রতিশ্রুতির তারিখ"></td><td data-l="অবস্থা"><span class="ro-b ${s[1]}">${s[0]}</span></td><td class="as-act"><button class="btn btn-ghost btn-sm" ${x.phone?'':'disabled'} onclick="drWa('${k}')">💬 তাগাদা</button><button class="btn btn-success btn-sm" onclick="openCollectDueModal('${_asE(x.sale.id)}')">💰 আদায়</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="sr-empty">এই তালিকায় কেউ নেই 🎉</div>'}`;
}
(function(){['collectDuePayment'].forEach(n=>{const o=window[n];if(!o)return;window[n]=function(){const r=o.apply(this,arguments);setTimeout(()=>{const p=$('page-duereminder');if(p&&p.classList.contains('active'))asRender('duereminder');},80);return r;};});})();
asReg({id:'duereminder',icon:'⏰',label:'বাকি রিমাইন্ডার',title:'বাকি আদায় রিমাইন্ডার',sub:'কার কত বাকি, কথা রেখেছে কি না — এক ক্লিকে তাগাদা পাঠান',after:'due',staff:true,render:_drRender});
