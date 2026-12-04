// ══════════════════════════════════════
//  ⭐ রিভিউ আপডেট: রেটিং বিভাজন (স্টারে চাপলে ফিল্টার), পণ্য ফিল্টার,
//  ✔ যাচাইকৃত ক্রেতা, এক ক্লিকে ধন্যবাদ, উত্তরের টেমপ্লেট, এক্সপোর্ট
// ══════════════════════════════════════
const _rvx={star:0,pid:''};
const _RVX_TPL=()=>window.LANG==='en'
  ?['Thank you for your kind words! We hope to see you again.','Thanks for your feedback. We will keep working to do better.','Sorry for the trouble. Please call us and we will put it right.']
  :['আপনার সুন্দর মন্তব্যের জন্য ধন্যবাদ! আবার আসবেন।','আপনার মতামতের জন্য ধন্যবাদ। আমরা আরও ভালো করার চেষ্টা করব।','অসুবিধার জন্য দুঃখিত। অনুগ্রহ করে আমাদের ফোন করুন, আমরা সমাধান করব।'];
function _rvxAgo(v){
  const d=Math.floor((Date.now()-new Date(v).getTime())/86400000),en=window.LANG==='en';
  if(isNaN(d)) return '';
  if(d<1) return en?'today':'আজ';
  if(d<30) return en?`${d} day${d>1?'s':''} ago`:`${d} দিন আগে`;
  const m=Math.floor(d/30);return en?`${m} mo ago`:`${m} মাস আগে`;
}
function rvxStar(i){_rvx.star=_rvx.star===i?0:i;renderAdminReviews();}
function rvxProd(v){_rvx.pid=v;renderAdminReviews();}
function rvxThanks(id){
  if(!_rvCanManage()) return;
  const r=_rvFresh().find(x=>x.id===id);if(!r||r.reply) return;
  r.reply=_RVX_TPL()[0];r.replyDate=new Date().toISOString();
  _rvSaved();renderAdminReviews();
  logActivity('💬','রিভিউয়ের উত্তর',`${r.custName||''} · ${_rvProduct(r)?.name||''}`);
  toast(window.LANG==='en'?'Reply saved':'উত্তর সেভ হয়েছে','success');
}
function rvxExport(){
  const list=_rvAll();
  if(!list.length){toast('কোনো ডেটা নেই','warn');return;}
  const rows=[['তারিখ','ক্রেতা','পণ্য','রেটিং','মন্তব্য','আপনার উত্তর','অবস্থা']];
  _rvSort(list,'new').forEach(r=>rows.push([localDate(r.date),r.custName||'',_rvProduct(r)?.name||'',_rvRating(r),r.comment||'',r.reply||'',r.hidden?'লুকানো':'দেখানো']));
  _exportRows(rows,{file:`Reviews-${today()}`,title:'রিভিউ তালিকা'});
}
function renderAdminReviews(){
  const box=$('admRvList');if(!box||!_rvCanManage()) return;
  const all=_rvAll(),visible=all.filter(r=>!r.hidden),sum=_rvSummary(visible);
  const tests={all:()=>true,unreplied:r=>!r.reply&&!r.hidden,low:r=>_rvRating(r)<=2,hidden:r=>!!r.hidden,verified:r=>_rvBought(r.custId,r.productId)};
  const unrep=all.filter(tests.unreplied).length,rate=visible.length?Math.round((visible.length-unrep)/visible.length*100):0;
  // বাম: গড়; ডান: স্টার বিভাজন
  let panel=$('rvxPanel');
  if(!panel){panel=document.createElement('div');panel.id='rvxPanel';$('admRvStats').insertAdjacentElement('beforebegin',panel);}
  $('admRvStats').hidden=true;
  const max=Math.max(1,...sum.dist.slice(1));
  panel.innerHTML=`<div class="rvx-avg"><b>${sum.count?sum.avg.toFixed(1):'—'}</b>${sum.count?_starHtml(sum.avg,16):''}<small>${visible.length} রিভিউ</small></div>
    <div class="rvx-dist" role="group" aria-label="স্টার অনুযায়ী ফিল্টার">${[5,4,3,2,1].map(i=>`<button type="button" aria-pressed="${_rvx.star===i}" class="${_rvx.star===i?'on':''}" onclick="rvxStar(${i})"><span>${i} ★</span><i><em style="width:${sum.dist[i]/max*100}%"></em></i><span>${sum.dist[i]}</span></button>`).join('')}</div>
    <div class="rvx-kpi"><div><b>${unrep}</b><small>উত্তর বাকি</small></div><div><b>${rate}%</b><small>উত্তর দেওয়া হয়েছে</small></div><div><b>${all.filter(tests.hidden).length}</b><small>লুকানো</small></div></div>`;
  // ফিল্টার বাটন
  $('admRvFilters').innerHTML=[['all','সব'],['unreplied','উত্তর বাকি'],['low','১–২ স্টার'],['verified','✔ কিনেছেন'],['hidden','লুকানো']].map(([k,t])=>
    `<button type="button" class="btn btn-sm ${_rvAdmin.filter===k?'btn-primary':'btn-ghost'}" aria-pressed="${_rvAdmin.filter===k}" onclick="_rvAdminFilter('${k}')">${t} (${all.filter(tests[k]).length})</button>`).join('');
  // টুলবারে পণ্য ফিল্টার ও এক্সপোর্ট
  const tb=document.querySelector('#page-reviews .toolbar');
  if(!$('rvxProd')){
    tb.insertAdjacentHTML('beforeend','<select id="rvxProd" aria-label="পণ্য অনুযায়ী" onchange="rvxProd(this.value)"></select><button type="button" class="btn btn-success btn-sm" onclick="rvxExport()">📥 এক্সপোর্ট</button>');
  }
  const ids=[...new Set(all.map(r=>r.productId))].filter(id=>DB.products.some(p=>p.id===id));
  $('rvxProd').innerHTML='<option value="">সব পণ্য</option>'+ids.map(id=>{const p=DB.products.find(x=>x.id===id);return`<option value="${_esc(id)}"${_rvx.pid===id?' selected':''}>${_esc(p.name)}</option>`;}).join('');
  if(_rvx.pid&&!ids.includes(_rvx.pid)) _rvx.pid='';
  const q=($('admRvSearch').value||'').trim().toLowerCase();
  const list=_rvSort(all.filter(tests[_rvAdmin.filter]).filter(r=>(!_rvx.star||_rvRating(r)===_rvx.star)&&(!_rvx.pid||r.productId===_rvx.pid)),$('admRvSort').value).filter(r=>!q||
    `${r.custName||''} ${r.comment||''} ${_rvProduct(r)?.name||''}`.toLowerCase().includes(q));
  box.innerHTML=list.map(r=>{
    const p=_rvProduct(r),n=_rvRating(r),id=_esc(r.id),name=r.custName||'ক্রেতা';
    const phone=(DB.custUsers||[]).find(c=>c.id===r.custId)?.phone||'';
    const bought=_rvBought(r.custId,r.productId);
    const chip=r.hidden?'<span class="rvx-chip bad">লুকানো</span>':(!r.reply?'<span class="rvx-chip warn">উত্তর বাকি</span>':'<span class="rvx-chip ok">উত্তর দেওয়া</span>');
    return `<article class="adm-rv${r.hidden?' off':''}${n<=2?' low':''}">
      <header><div class="rvx-who"><span class="rvx-av" aria-hidden="true" data-no-i18n>${_esc([...String(name)][0]||'ক')}</span><div><b data-no-i18n>${_esc(name)}</b><small>${_esc(phone)}${phone?' · ':''}${_rvDate(r.date)} · ${_rvxAgo(r.date)}</small></div></div>
        <div class="adm-rv-rate">${_starHtml(n,15)}</div></header>
      <div class="rvx-meta"><span class="adm-rv-product">${_esc(p?.icon||'📦')} ${p?`<span data-no-i18n>${_esc(p.name)}</span>`:'মুছে ফেলা পণ্য'}</span>${bought?'<span class="rvx-chip ok">✔ কিনেছেন</span>':''}${chip}</div>
      ${r.comment?`<p data-no-i18n>${_esc(r.comment)}</p>`:'<p><i>কোনো মন্তব্য লেখেননি</i></p>'}
      ${r.reply?`<div class="rv-reply"><b>আপনার উত্তর</b><p data-no-i18n>${_esc(r.reply)}</p></div>`:''}
      <footer>
        ${!r.reply&&!r.hidden&&n>=4?`<button type="button" class="btn btn-success btn-sm" data-id="${id}" onclick="rvxThanks(this.dataset.id)">👍 ধন্যবাদ জানান</button>`:''}
        <button type="button" class="btn btn-primary btn-sm" data-id="${id}" onclick="openReviewReply(this.dataset.id)">${r.reply?'উত্তর বদলান':'উত্তর দিন'}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-id="${id}" onclick="toggleReviewHidden(this.dataset.id)">${r.hidden?'👁️ দেখান':'🙈 লুকান'}</button>
        <button type="button" class="btn btn-danger btn-sm" data-id="${id}" onclick="deleteReview(this.dataset.id)">মুছুন</button>
      </footer></article>`;}).join('')
    ||`<div class="adm-rv-empty">${all.length?'এই ফিল্টারে কোনো রিভিউ নেই।':'এখনো কোনো রিভিউ আসেনি।'}</div>`;
  updateReviewBadge();
}
// উত্তরের মডালে টেমপ্লেট চিপ
(function(){
  const orig=window.openReviewReply;
  window.openReviewReply=function(id){
    const r=orig.apply(this,arguments),ta=$('rvReplyText');
    if(ta&&!$('rvxTpl')){
      const row=document.createElement('div');row.id='rvxTpl';row.className='rvx-tpl';
      const L=window.LANG==='en'?['Thanks','Neutral','Apology']:['ধন্যবাদ','সাধারণ','দুঃখপ্রকাশ'];
      row.innerHTML=_RVX_TPL().map((t,i)=>`<button type="button" class="btn btn-ghost btn-sm" data-i="${i}">${L[i]}</button>`).join('');
      row.onclick=e=>{const b=e.target.closest('button');if(b){ta.value=_RVX_TPL()[+b.dataset.i];ta.focus();}};
      ta.insertAdjacentElement('beforebegin',row);
    }
    return r;
  };
})();
