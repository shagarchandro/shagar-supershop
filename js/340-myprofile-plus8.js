// v319 — Storefront profile: member card (QR), shopping insights, tier ladder
(function(){
  'use strict';
  var sp=window.showMyProfile;if(typeof sp!=='function')return;
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var bn=function(n){return en()?String(n):String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var money=function(n){return '৳'+bn(Math.round(n||0).toLocaleString('en-IN'));};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function orders(){try{return typeof _pxOrders==='function'?_pxOrders():[];}catch(e){return [];}}
  function memberId(){return 'SS'+String(currentCust.phone||'').replace(/\D/g,'').slice(-8);}
  function qr(text,cell){try{var q=qrcode(0,'M');q.addData(text);q.make();return q.createDataURL(cell||4,0);}catch(e){return '';}}
  function tiers(){
    var T=(DB.loyalty&&DB.loyalty.tiers)||{silver:5000,gold:15000,platinum:40000};
    return [['🥉',L('ব্রোঞ্জ','Bronze'),0,'#e8a87c'],['🥈',L('সিলভার','Silver'),T.silver,'#c9d3e0'],['🥇',L('গোল্ড','Gold'),T.gold,'#ffd166'],['💎',L('প্লাটিনাম','Platinum'),T.platinum,'#8ec9ff']];
  }
  function spent(){return orders().reduce(function(s,o){return s+(+o.total||0);},0);}
  function cardHtml(big){
    var u=currentCust,sp0=spent(),tr=getCustomerTier(sp0),img=qr('SSMEMBER:'+u.phone,big?8:3);
    return '<div class="mcq-card'+(big?' big':'')+'" style="--tc:'+tr.color+'"><div class="mcq-top"><span class="mcq-shop" data-no-i18n>'+E((DB.settings&&DB.settings.name)||'SuperShop')+'</span><em>'+tr.icon+' '+L(tr.name+' সদস্য',tr.name+' member')+'</em></div>'+
      '<div class="mcq-mid"><div><b class="mcq-nm" data-no-i18n>'+E(u.name)+'</b><span class="mcq-id" data-no-i18n>'+E(memberId())+'</span><small data-no-i18n>'+E(u.phone)+'</small></div>'+
      (img?'<img class="mcq-qr" alt="QR" src="'+img+'">':'')+'</div>'+
      '<div class="mcq-bot"><span>'+L('পয়েন্ট','Points')+' <b>'+bn(getLoyaltyPoints(u.phone))+'</b></span><span>'+L('সদস্য','Since')+' <b data-no-i18n>'+E(u.joinDate?new Date(u.joinDate).toLocaleDateString(en()?'en-GB':'bn-BD',{month:'short',year:'numeric'}):'—')+'</b></span></div></div>';
  }
  window.mcqCard=function(){
    if(!currentCust)return;
    openModal('💳 '+L('মেম্বার কার্ড','Member card'),cardHtml(true)+'<p class="mcq-hint">'+L('দোকানে বিলের সময় এই QR দেখান — দ্রুত আপনাকে চেনা যাবে ও পয়েন্ট যোগ হবে।','Show this QR at the counter so we can find you quickly and add your points.')+'</p>','<button class="btn btn-secondary" onclick="closeModal()">'+L('বন্ধ করুন','Close')+'</button>');
  };
  function insights(){
    var O=orders();if(!O.length)return '';
    var tot=spent(),avg=tot/O.length,saved=0,cat={},item={},wd=[0,0,0,0,0,0,0],yr=new Date().getFullYear(),thisYr=0;
    var days=[L('রবি','Sun'),L('সোম','Mon'),L('মঙ্গল','Tue'),L('বুধ','Wed'),L('বৃহ.','Thu'),L('শুক্র','Fri'),L('শনি','Sat')];
    O.forEach(function(o){
      saved+=(+o.onlineDisc||0)+(+o.discount||0);
      var d=new Date(o.time);if(!isNaN(d)){wd[d.getDay()]++;if(d.getFullYear()===yr)thisYr++;}
      (o.items||[]).forEach(function(i){
        var id=i.productId||i.id,p=(DB.products||[]).find(function(x){return x.id===id;});
        var c=(p&&p.category)||i.category;if(c)cat[c]=(cat[c]||0)+(+i.qty||1);
        if(i.name)item[i.name]=(item[i.name]||0)+(+i.qty||1);
      });
    });
    var top=function(m){var k=Object.keys(m).sort(function(a,b){return m[b]-m[a];})[0];return k?[k,m[k]]:null;};
    var tc=top(cat),ti=top(item),bd=wd.indexOf(Math.max.apply(null,wd));
    var tile=function(ic,v,l){return '<div><span>'+ic+'</span><b>'+v+'</b><small>'+l+'</small></div>';};
    return '<div class="mcq-ins"><b class="mcq-t">✨ '+L('আপনার কেনাকাটার ধরন','Your shopping at a glance')+'</b><div class="mcq-grid">'+
      tile('🧾',money(avg),L('গড় অর্ডার','Avg order'))+
      tile('📅',bn(thisYr),L(yr+' সালের অর্ডার','Orders in '+yr))+
      tile('🎁',money(saved),L('মোট ছাড় পেয়েছেন','Total saved'))+
      tile('🗓️',O.length>2?days[bd]:'—',L('প্রিয় বার','Favourite day'))+'</div>'+
      (tc?'<p class="mcq-p">🏷️ '+L('প্রিয় ক্যাটাগরি','Top category')+': <b data-no-i18n>'+E(tc[0])+'</b> ('+bn(tc[1])+L('টি পণ্য',' items')+')</p>':'')+
      (ti?'<p class="mcq-p">⭐ '+L('সবচেয়ে বেশি কিনেছেন','Most bought')+': <b data-no-i18n>'+E(ti[0])+'</b> ×'+bn(ti[1])+'</p>':'')+'</div>';
  }
  function ladder(){
    var s=spent(),T=tiers(),cur=0;T.forEach(function(t,i){if(s>=t[2])cur=i;});
    return '<div class="mcq-lad"><b class="mcq-t">🏆 '+L('মেম্বারশিপ ধাপ','Membership levels')+'</b>'+T.map(function(t,i){
      var st=i<cur?'done':(i===cur?'cur':'lock');
      var note=i<=cur?(i===cur?L('আপনি এখানে','You are here'):'✓'):L(money(t[2]-s)+' বাকি',money(t[2]-s)+' to go');
      return '<div class="mcq-lv '+st+'" style="--tc:'+t[3]+'"><i>'+t[0]+'</i><span><b>'+t[1]+'</b><small>'+(i?L(money(t[2])+'+ কেনাকাটা',money(t[2])+'+ spend'):L('শুরুর ধাপ','Starting level'))+'</small></span><em>'+note+'</em></div>';
    }).join('')+'</div>';
  }
  function build(){
    var b=document.getElementById('modalBody');
    if(!b||!currentCust||b.querySelector('.mcq-ins,.mcq-card')||!b.querySelector('.mwq-rw'))return;
    var rw=b.querySelector('.mwq-rw');
    // member card on top of rewards tab
    var w=document.createElement('div');w.className='mcq-wrap';w.dataset.mfy='rw';
    w.innerHTML=cardHtml(false)+'<button type="button" class="mcq-btn" onclick="mcqCard()">⛶ '+L('বড় করে দেখান','Show full size')+'</button>';
    rw.prepend(w);
    rw.insertAdjacentHTML('beforeend',ladder());
    // insights in overview (after the due card if present, else after tabs)
    var ins=insights();
    if(ins){
      var d=document.createElement('div');d.innerHTML=ins;var el=d.firstChild;el.dataset.mfy='ov';
      var anchor=b.querySelector('.mwq-due')||b.querySelector('.mfy-tabs');
      if(anchor)anchor.after(el);
    }
  }
  window.showMyProfile=function(){
    var r=sp.apply(this,arguments);
    try{build();}catch(e){console.error(e);}
    return r;
  };
})();
