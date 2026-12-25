// v320 — Storefront profile: "my activity" card (reviews, questions, order requests)
(function(){
  'use strict';
  var sp=window.showMyProfile;if(typeof sp!=='function')return;
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var bn=function(n){return en()?String(n):String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function ls(k){try{return JSON.parse(localStorage.getItem(k)||'[]')||[];}catch(e){return [];}}
  function pname(id){var p=(DB.products||[]).find(function(x){return x.id===id;});return p?p.name:'';}
  function html(){
    var u=currentCust;
    var rv=(DB.reviews||[]).filter(function(r){return r&&r.custId===u.id&&!r.hidden;});
    var qs=ls('ss_qna').filter(function(q){return q.me==='c'+u.id;});
    var rq=ls('ss_order_req').filter(function(r){return r.phone===u.phone;});
    var st={pending:['⏳',L('অপেক্ষায়','Pending')],ok:['✅',L('মঞ্জুর','Approved')],no:['❌',L('নাকচ','Declined')]};
    var h='<div class="mpq-act"><b class="mpq-t">📝 '+L('আমার কার্যক্রম','My activity')+'</b><div class="mpq-chips"><span>⭐ '+bn(rv.length)+' '+L('রিভিউ','reviews')+'</span><span>❓ '+bn(qs.length)+' '+L('প্রশ্ন','questions')+'</span><span>📨 '+bn(rq.length)+' '+L('অনুরোধ','requests')+'</span></div>';
    var rows=[];
    rv.slice(-2).reverse().forEach(function(r){rows.push('<div class="mpq-r"><span>⭐'+bn(r.rating||0)+' <b data-no-i18n>'+E(pname(r.productId)||'—')+'</b></span>'+(r.reply?'<em class="ok">'+L('দোকান উত্তর দিয়েছে','Shop replied')+'</em>':'')+'</div>');});
    qs.slice(0,2).forEach(function(q){rows.push('<div class="mpq-r"><span>❓ <b data-no-i18n>'+E(String(q.q).slice(0,40))+'</b></span><em class="'+(q.a?'ok':'w')+'">'+(q.a?L('উত্তর এসেছে','Answered'):L('অপেক্ষায়','Waiting'))+'</em></div>');});
    rq.slice(0,2).forEach(function(r){var s=st[r.st]||st.pending;rows.push('<div class="mpq-r"><span>📨 '+(r.type==='cancel'?L('বাতিলের অনুরোধ','Cancel request'):L('ঠিকানা বদল','Address change'))+' · <b data-no-i18n>'+E(r.oid)+'</b></span><em class="'+(r.st==='ok'?'ok':(r.st==='no'?'bad':'w'))+'">'+s[0]+' '+s[1]+'</em></div>');});
    h+=rows.length?rows.join(''):'<p class="mpq-p">'+L('এখনো কোনো রিভিউ, প্রশ্ন বা অনুরোধ নেই।','No reviews, questions or requests yet.')+'</p>';
    h+='<button type="button" class="mpq-btn" onclick="closeModal();openReviewPicker()">⭐ '+L('কেনা পণ্যের রিভিউ দিন','Review a product you bought')+'</button></div>';
    return h;
  }
  function build(){
    var b=document.getElementById('modalBody');
    if(!b||!currentCust||b.querySelector('.mpq-act')||!b.querySelector('.mfy-tabs'))return;
    var d=document.createElement('div');d.innerHTML=html();var el=d.firstChild;el.dataset.mfy='ov';
    var anchor=b.querySelector('.mcq-ins')||b.querySelector('.mwq-due')||b.querySelector('.mfy-tabs');
    anchor.after(el);
  }
  window.showMyProfile=function(){
    var r=sp.apply(this,arguments);
    try{build();}catch(e){console.error(e);}
    return r;
  };
})();
