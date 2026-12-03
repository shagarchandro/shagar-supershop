// ══════════════════════════════════════
//  🛡️ হোমের ট্রাস্ট কার্ড: ক্যাশ অন ডেলিভারি · সহজ রিটার্ন · নিরাপদ পেমেন্ট ·
//  দ্রুত ডেলিভারি · সরাসরি সাপোর্ট · ১০০% অরিজিনাল — চাপলে বিস্তারিত দেখায়
// ══════════════════════════════════════
function trustItems(){
  const s=DB.settings||{},phone=(s.phone||'').trim(),ff=sfFreeFrom(),areas=sfAreas();
  const min=Math.min(...areas.map(a=>Number(a.charge)||0));
  return [
    {k:'cod',ic:'💵',c:'#16a34a',t:'ক্যাশ অন ডেলিভারি',d:'পণ্য হাতে পেয়ে টাকা দিন',
      pts:['অর্ডারের সময় কোনো টাকা দিতে হয় না','পণ্য হাতে পেয়ে ক্যাশ, বিকাশ বা নগদে দিন','দেখে বুঝে নিয়ে তারপর পেমেন্ট']},
    {k:'ret',ic:'🔄',c:'#0284c7',t:'সহজ রিটার্ন',d:'সমস্যা হলে জানান, সমাধান করব',
      pts:['ডেলিভারির সময়ই পণ্য দেখে নিন','ভুল বা নষ্ট পণ্য এলে সাথে সাথে ফোনে জানান','ফোন করলে দোকান থেকে পরিবর্তন বা সমাধানের ব্যবস্থা হবে']},
    {k:'pay',ic:'🔒',c:'#dc2626',t:'নিরাপদ পেমেন্ট',d:'আগাম কোনো টাকা লাগে না',
      pts:['কার্ড বা ব্যাংকের তথ্য দিতে হয় না','পণ্য হাতে পেলেই শুধু পেমেন্ট','ক্যাশ, বিকাশ ও নগদ — যেটা সুবিধা']},
    {k:'del',ic:'🚚',c:'#d97706',t:'দ্রুত ডেলিভারি',d:window.LANG==='en'?(ff?`Free over ${_money(ff)}`:(min?`Delivery from ${_money(min)}`:'Free delivery')):(ff?`${_money(ff)}+ কিনলে ফ্রি`:(min?`চার্জ মাত্র ${_money(min)} থেকে`:'ফ্রি ডেলিভারি')),
      pts:[...areas.map(a=>`${a.name}: ${Number(a.charge)?_money(Number(a.charge)):'ফ্রি'}`),...(ff?[`${_money(ff)} এর বেশি কিনলে ডেলিভারি চার্জ ফ্রি`]:[]),'চেকআউটে সুবিধামতো ডেলিভারির সময় বাছুন']},
    {k:'sup',ic:'📞',c:'#7c3aed',t:'সরাসরি সাপোর্ট',d:phone||'ফোনে সরাসরি কথা বলুন',
      pts:[`খোলা থাকে: ${s.hours||'সকাল ৯টা — রাত ১০টা'}`,'অর্ডার, ডেলিভারি বা পণ্য নিয়ে যেকোনো প্রশ্ন করুন','অর্ডারের অবস্থা দেখতে অর্ডার ট্র্যাক করুন বাটন ব্যবহার করুন']},
    {k:'org',ic:'✅',c:'#0d9488',t:'১০০% অরিজিনাল পণ্য',d:'যাচাই করা পণ্য, নির্ভয়ে কিনুন',
      pts:['দোকানে বিক্রির মতোই যাচাই করা পণ্য','মেয়াদ ও মান দেখে তবেই তোলা হয়','কোনো পণ্যে সন্দেহ হলে ফেরত দিতে ফোন করুন']}
  ];
}
function renderTrustCards(){
  const bar=document.querySelector('.trust-badges-bar');if(!bar) return;
  bar.classList.add('tc-bar');
  bar.innerHTML=`<div class="tc-grid" role="list">${trustItems().map(x=>`<button type="button" role="listitem" class="tc" style="--tc:${x.c}" data-k="${x.k}" onclick="openTrustInfo(this.dataset.k)"><span class="tc-ic" aria-hidden="true">${x.ic}</span><span class="tc-tx"><b>${_esc(x.t)}</b><small>${_esc(x.d)}</small></span></button>`).join('')}</div>`;
}
function openTrustInfo(k){
  const x=trustItems().find(i=>i.k===k);if(!x) return;
  const s=DB.settings||{},phone=(s.phone||'').trim().replace(/[^0-9+]/g,'');
  let act='';
  if(k==='sup'&&phone){
    act=`<a class="btn btn-primary" href="tel:${_esc(phone)}">📞 ফোন করুন</a>${s.whatsapp&&window.waNumber?`<a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/${waNumber(s.whatsapp)}">WhatsApp</a>`:''}`;
  }else if(k==='del'||k==='cod'||k==='pay'){
    act=`<button class="btn btn-primary" onclick="closeModal();goStoreHome()">কেনাকাটা শুরু করুন</button>`;
  }else if(k==='ret'){
    act=phone?`<a class="btn btn-primary" href="tel:${_esc(phone)}">📞 সমস্যা জানান</a>`:'';
  }
  openModal(_esc(x.t),`<div class="tc-modal" style="--tc:${x.c}"><div class="tc-big" aria-hidden="true">${x.ic}</div><p class="tc-lead">${_esc(x.d)}</p><ul>${x.pts.map(p=>`<li>${_esc(p)}</li>`).join('')}</ul></div>`,`<button class="btn btn-ghost" onclick="closeModal()">বন্ধ করুন</button>${act}`);
}
(function(){
  const orig=window.renderShop;
  window.renderShop=function(){const r=orig.apply(this,arguments);try{renderTrustCards();}catch(e){console.error(e);}return r;};
  try{renderTrustCards();}catch(e){}
})();
