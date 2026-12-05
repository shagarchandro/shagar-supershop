// ══════════════════════════════════════
//  ⭐ রিভিউ প্লাস: ৩০ দিনের ট্রেন্ড, ৬ মাসের বার, জনপ্রিয় শব্দ, সেরা/দুর্বল পণ্য,
//  সময় ফিল্টার, বাল্ক অ্যাকশন, WhatsApp-এ উত্তর, উত্তরের আরও টেমপ্লেট
// ══════════════════════════════════════
const _rxEn=()=>window.LANG==='en';
const _rxf={days:0};
const _rxSel=new Set();
function rxDays(d){_rxf.days=_rxf.days===d?0:d;renderAdminReviews();}
const _RX_STOP=new Set(('এবং ও এর এই সেই একটি একটা না নাই আছে ছিল হয় হয়েছে করে করা করি আমি আমার আপনি তার যে যা কি কী থেকে জন্য সাথে খুব অনেক the a an and is it was this that for with very you your are but not have has had they them his her its our').split(' '));
function _rxWords(list){
  const m={};
  list.forEach(r=>{
    const seen=new Set(((r.comment||'').toLowerCase().match(/[\p{L}\p{M}]{3,}/gu)||[]).filter(w=>!_RX_STOP.has(w)));
    seen.forEach(w=>{const e=m[w]||(m[w]={w,n:0,s:0});e.n++;e.s+=_rvRating(r);});
  });
  return Object.values(m).filter(e=>e.n>=2).sort((a,b)=>b.n-a.n).slice(0,10);
}
function rxWord(w){const s=$('admRvSearch');if(s){s.value=s.value===w?'':w;renderAdminReviews();}}
function rxProdPick(id){rvxProd(_rvx.pid===id?'':id);}
function _rxInsights(){
  const box=$('rxInsights');if(!box) return;const en=_rxEn();
  const vis=_rvAll().filter(r=>!r.hidden),now=Date.now(),D=86400000;
  const inR=(a,b)=>vis.filter(r=>{const t=now-new Date(r.date).getTime();return t>=a*D&&t<b*D;});
  const c30=inR(0,30),p30=inR(30,60),avg=l=>l.length?l.reduce((s,r)=>s+_rvRating(r),0)/l.length:0;
  const a1=avg(c30),a0=avg(p30),diff=c30.length&&p30.length?a1-a0:null;
  const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(localMonth(d));}
  const mAvg=months.map(m=>avg(vis.filter(r=>localMonth(r.date)===m)));
  const mCnt=months.map(m=>vis.filter(r=>localMonth(r.date)===m).length);
  const mn=m=>new Date(m+'-01T00:00:00').toLocaleDateString(en?'en-GB':'bn-BD',{month:'short'});
  // পণ্যভিত্তিক
  const by={};vis.forEach(r=>{(by[r.productId]||(by[r.productId]=[])).push(r);});
  const prods=Object.entries(by).filter(([id,l])=>l.length>=2&&DB.products.some(p=>p.id===id)).map(([id,l])=>({id,p:DB.products.find(p=>p.id===id),n:l.length,avg:avg(l)}));
  const best=prods.slice().sort((a,b)=>b.avg-a.avg||b.n-a.n).slice(0,3),worst=prods.filter(x=>x.avg<4).sort((a,b)=>a.avg-b.avg).slice(0,3);
  const words=_rxWords(vis);
  const row=x=>`<li><button type="button" onclick="rxProdPick('${_esc(x.id)}')"><span data-no-i18n>${_esc(x.p.name)}</span><b data-no-i18n>${x.avg.toFixed(1)} ★ <small>(${x.n})</small></b></button></li>`;
  box.innerHTML=`<div class="rx-grid">
    <section class="rx-card"><h4>📈 ${en?'Rating trend':'রেটিং ট্রেন্ড'}</h4>
      <div class="rx-trend" data-no-i18n><b>${c30.length?a1.toFixed(1):'—'}</b>${diff===null?'':`<em class="${diff>=0?'up':'down'}">${diff>=0?'▲':'▼'} ${Math.abs(diff).toFixed(1)}</em>`}</div>
      <small class="rx-sub">${en?`Last 30 days · ${c30.length} reviews`:`গত ৩০ দিন · ${c30.length}টি রিভিউ`}</small>
      <div class="rx-bars" role="img" aria-label="${en?'Average rating by month':'মাস অনুযায়ী গড় রেটিং'}">${months.map((m,i)=>`<div title="${mn(m)}: ${mCnt[i]?mAvg[i].toFixed(1)+' ★ ('+mCnt[i]+')':'—'}"><i style="height:${mCnt[i]?Math.max(mAvg[i]/5*100,6):2}%"></i><small data-no-i18n>${mn(m)}</small></div>`).join('')}</div></section>
    <section class="rx-card"><h4>🏆 ${en?'Top rated products':'সেরা রেটিংয়ের পণ্য'}</h4>${best.length?`<ul class="rx-list">${best.map(row).join('')}</ul>`:`<p class="rx-none">${en?'Needs 2+ reviews per product':'পণ্যপ্রতি ২+ রিভিউ লাগবে'}</p>`}
      ${worst.length?`<h4 class="rx-h2">⚠️ ${en?'Needs attention':'নজর দরকার'}</h4><ul class="rx-list">${worst.map(row).join('')}</ul>`:''}</section>
    <section class="rx-card"><h4>💬 ${en?'Common words':'জনপ্রিয় শব্দ'}</h4>${words.length?`<div class="rx-words" data-no-i18n>${words.map(e=>`<button type="button" class="${e.s/e.n>=4?'pos':e.s/e.n<=2.5?'neg':''}${($('admRvSearch')||{}).value===e.w?' on':''}" onclick="rxWord('${_esc(e.w).replace(/'/g,'')}')">${_esc(e.w)} <b>${e.n}</b></button>`).join('')}</div>`:`<p class="rx-none">${en?'Not enough comments yet':'এখনো যথেষ্ট মন্তব্য নেই'}</p>`}</section></div>`;
}

// ───────────── অ্যালার্ট ও সময় ফিল্টার ─────────────
function _rxBar(){
  const f=$('admRvFilters');if(!f) return;const en=_rxEn();
  let w=$('rxBar');if(!w){w=document.createElement('div');w.id='rxBar';w.className='rx-bar';f.insertAdjacentElement('afterend',w);}
  const low=_rvAll().filter(r=>!r.hidden&&!r.reply&&_rvRating(r)<=2).length;
  w.innerHTML=`${low?`<button type="button" class="rx-alert" onclick="_rvAdminFilter('low')">⚠️ ${en?`${low} low-rated reviews need a reply`:`${low}টি কম রেটিংয়ের রিভিউয়ের উত্তর বাকি`} <u>${en?'View':'দেখুন'}</u></button>`:''}
    <span class="spacer"></span><span class="rx-range" role="group" aria-label="${en?'Time range':'সময়'}">${[[7,en?'7 days':'৭ দিন'],[30,en?'30 days':'৩০ দিন'],[90,en?'90 days':'৯০ দিন']].map(([d,l])=>`<button type="button" class="${_rxf.days===d?'on':''}" aria-pressed="${_rxf.days===d}" onclick="rxDays(${d})">${l}</button>`).join('')}</span>`;
}

// ───────────── কার্ডে সিলেক্ট / WhatsApp / সময় ফিল্টার ─────────────
function _rxWa(r){
  const ph=((DB.custUsers||[]).find(c=>c.id===r.custId)||{}).phone;if(!ph||!r.reply) return '';
  let d=String(ph).replace(/\D/g,'');if(d.startsWith('0')) d='88'+d;
  return `https://wa.me/${d}?text=${encodeURIComponent(r.reply)}`;
}
function rxToggle(id,on){on?_rxSel.add(id):_rxSel.delete(id);_rxBulk();}
function rxAll(){document.querySelectorAll('#admRvList .rx-chk').forEach(c=>{if(c.closest('.adm-rv').style.display!=='none'){c.checked=true;_rxSel.add(c.dataset.id);}});_rxBulk();}
function rxClear(){_rxSel.clear();document.querySelectorAll('#admRvList .rx-chk').forEach(c=>c.checked=false);_rxBulk();}
function _rxDecorate(){
  const list=$('admRvList');if(!list) return;const en=_rxEn(),cut=_rxf.days?Date.now()-_rxf.days*86400000:0;
  let shown=0;
  list.querySelectorAll('.adm-rv').forEach(card=>{
    const b=card.querySelector('footer [data-id]');if(!b) return;const id=b.dataset.id,r=_rvAll().find(x=>x.id===id);if(!r) return;
    const ok=!cut||new Date(r.date).getTime()>=cut;card.style.display=ok?'':'none';if(ok) shown++;
    if(!card.querySelector('.rx-chk')){
      const h=card.querySelector('header');
      if(h) h.insertAdjacentHTML('afterbegin',`<label class="rx-sel"><input type="checkbox" class="rx-chk" data-id="${_esc(id)}" ${_rxSel.has(id)?'checked':''} onchange="rxToggle(this.dataset.id,this.checked)" aria-label="${en?'Select review':'রিভিউ সিলেক্ট'}"></label>`);
      const wa=_rxWa(r),ft=card.querySelector('footer');
      if(wa&&ft) ft.insertAdjacentHTML('afterbegin',`<a class="btn btn-whatsapp btn-sm" href="${wa}" target="_blank" rel="noopener">📱 ${en?'Send on WhatsApp':'WhatsApp-এ পাঠান'}</a>`);
    }
  });
  if(cut&&!shown&&list.querySelector('.adm-rv')&&!list.querySelector('.rx-empty')) list.insertAdjacentHTML('beforeend',`<div class="adm-rv-empty rx-empty">${en?'No reviews in this period.':'এই সময়ে কোনো রিভিউ নেই।'}</div>`);
}

// ───────────── বাল্ক ─────────────
function _rxBulk(){
  let b=$('rxBulk');if(!b){b=document.createElement('div');b.id='rxBulk';b.className='rx-bulk';$('admRvList').insertAdjacentElement('beforebegin',b);}
  const n=_rxSel.size,en=_rxEn();
  if(!n){b.hidden=true;return;}b.hidden=false;
  b.innerHTML=`<b data-no-i18n>${n} ${en?'selected':'টি সিলেক্ট'}</b><button class="btn btn-success btn-sm" onclick="rxBulkThanks()">👍 ${en?'Thank (unreplied)':'ধন্যবাদ জানান'}</button><button class="btn btn-ghost btn-sm" onclick="rxBulkHide(true)">🙈 ${en?'Hide':'লুকান'}</button><button class="btn btn-ghost btn-sm" onclick="rxBulkHide(false)">👁️ ${en?'Show':'দেখান'}</button><button class="btn btn-danger btn-sm" onclick="rxBulkDel()">🗑️ ${en?'Delete':'মুছুন'}</button><button class="btn btn-ghost btn-sm" onclick="rxClear()">✕</button>`;
}
function _rxPick(){return _rvFresh().filter(r=>_rxSel.has(r.id));}
function rxBulkThanks(){
  if(!_rvCanManage()) return;const T=_RVX_TPL(),l=_rxPick().filter(r=>!r.reply);
  if(!l.length){toast(_rxEn()?'All selected already replied':'সিলেক্ট করা সবগুলোর উত্তর দেওয়া আছে','warn');return;}
  confirm2(_rxEn()?`Send an automatic reply to ${l.length} reviews?`:`${l.length}টি রিভিউয়ে স্বয়ংক্রিয় উত্তর দেবেন? (৪–৫ স্টারে ধন্যবাদ, ৩ স্টারে সাধারণ, ১–২ স্টারে দুঃখপ্রকাশ)`,()=>{
    const now=new Date().toISOString();l.forEach(r=>{const n=_rvRating(r);r.reply=T[n>=4?0:n===3?1:2];r.replyDate=now;});
    _rvSaved();logActivity('💬','বাল্ক রিভিউ উত্তর',`${l.length}টি`);rxClear();renderAdminReviews();toast(_rxEn()?'Replies saved':'উত্তর সেভ হয়েছে','success');
  });
}
function rxBulkHide(h){
  if(!_rvCanManage()) return;const l=_rxPick();l.forEach(r=>{r.hidden=h;});
  _rvSaved();logActivity(h?'🙈':'👁️',h?'বাল্ক রিভিউ লুকানো':'বাল্ক রিভিউ দেখানো',`${l.length}টি`);rxClear();renderAdminReviews();toast(_rxEn()?'Updated':'আপডেট হয়েছে','success');
}
function rxBulkDel(){
  if(!_rvCanManage()) return;const ids=new Set(_rxSel);
  confirm2(_rxEn()?`Delete ${ids.size} reviews permanently?`:`${ids.size}টি রিভিউ স্থায়ীভাবে মুছবেন?`,()=>{
    DB.reviews=_rvFresh().filter(r=>!ids.has(r.id));_rvSaved();logActivity('🗑️','বাল্ক রিভিউ মুছে ফেলা',`${ids.size}টি`);rxClear();renderAdminReviews();toast(_rxEn()?'Deleted':'মুছে ফেলা হয়েছে','warn');
  });
}

// ───────────── উত্তরের মডালে আরও টেমপ্লেট ─────────────
(function(){
  const base=window.openReviewReply;
  window.openReviewReply=function(id){
    const r=base.apply(this,arguments),ta=$('rvReplyText'),rv=_rvAll().find(x=>x.id===id);
    if(ta&&rv&&!$('rxTpl2')){
      const en=_rxEn(),name=rv.custName||(en?'Customer':'ক্রেতা');
      const extra=en?[['Exchange offer',`Dear ${name}, we are sorry about this. Please bring the product and we will gladly exchange it.`],['Ask details',`Dear ${name}, could you share more details so we can help? Please call or message us.`]]
        :[['বদলে দেওয়ার প্রস্তাব',`প্রিয় ${name}, অসুবিধার জন্য দুঃখিত। পণ্যটি নিয়ে এলে আমরা সানন্দে বদলে দেব।`],['বিস্তারিত জানতে চান',`প্রিয় ${name}, সমস্যাটি আরও জেনে সাহায্য করতে চাই। দয়া করে কল বা মেসেজ করুন।`]];
      const row=document.createElement('div');row.id='rxTpl2';row.className='rvx-tpl';
      row.innerHTML=extra.map(([l,t],i)=>`<button type="button" class="btn btn-ghost btn-sm" data-t="${_esc(t)}">${l}</button>`).join('')+`<button type="button" class="btn btn-ghost btn-sm" data-name="1">👤 ${en?'Add name':'নাম যোগ'}</button><span class="rx-count" id="rxCount" aria-live="polite"></span>`;
      row.onclick=e=>{const b=e.target.closest('button');if(!b) return;if(b.dataset.name){ta.value=(en?'Dear ':'প্রিয় ')+name+(en?', ':', ')+ta.value;}else if(b.dataset.t) ta.value=b.dataset.t;ta.focus();ta.dispatchEvent(new Event('input'));};
      ta.insertAdjacentElement('beforebegin',row);
      ta.addEventListener('input',()=>{$('rxCount').textContent=`${ta.value.length}/500`;});ta.dispatchEvent(new Event('input'));
    }
    return r;
  };
  const o=window.renderAdminReviews;
  window.renderAdminReviews=function(){
    const r=o.apply(this,arguments);
    try{
      if(!_rvCanManage()) return r;
      let ins=$('rxInsights');if(!ins){ins=document.createElement('div');ins.id='rxInsights';const p=$('rvxPanel');(p||$('admRvStats')).insertAdjacentElement('afterend',ins);}
      _rxInsights();_rxBar();_rxDecorate();_rxBulk();
      const sa=$('rxSelAll');
    }catch(e){console.error(e);}
    return r;
  };
})();
