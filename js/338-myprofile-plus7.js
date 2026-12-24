// v315 — Storefront "আমার প্রোফাইল": rewards tab, due card, delivery preferences (autofill at checkout)
(function(){
  'use strict';
  var sp=window.showMyProfile;if(typeof sp!=='function')return;
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var bn=function(n){return en()?String(n):String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var money=function(n){return '৳'+bn(Math.round(n||0).toLocaleString('en-IN'));};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function persist(){
    try{
      if(!currentCust)return;
      var i=DB.custUsers.findIndex(function(u){return u.id===currentCust.id;});
      if(i>=0)DB.custUsers[i]=currentCust;
      save(KEYS.custUsers,DB.custUsers);
    }catch(e){console.error(e);}
  }
  function refCode(){return typeof _rfCode==='function'?_rfCode(currentCust.phone):'';}
  function refCfg(){try{return typeof _rfCfg==='function'?_rfCfg():{on:false,friend:0,referrer:0};}catch(e){return {on:false,friend:0,referrer:0};}}
  function refCount(code){
    try{var lg=JSON.parse(localStorage.getItem('ss_ref_log')||'[]');return lg.filter(function(x){return x.ref===code;}).length;}catch(e){return 0;}
  }
  function bdDays(){
    try{
      var bd=typeof getCustBirthday==='function'?getCustBirthday(currentCust.phone,currentCust.name):currentCust.birthday;
      if(!bd)return null;
      var d=new Date(bd+'T00:00:00');if(isNaN(d))return null;
      var t=new Date();t.setHours(0,0,0,0);
      var n=new Date(t.getFullYear(),d.getMonth(),d.getDate());
      if(n<t)n=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());
      return Math.round((n-t)/864e5);
    }catch(e){return null;}
  }
  function rewardsHtml(){
    var u=currentCust,pts=typeof getLoyaltyPoints==='function'?getLoyaltyPoints(u.phone):0;
    var lo=DB.loyalty||{},min=lo.minRedeem||100,val=lo.redeemValue||1,rate=lo.rate||1;
    var pct=Math.min(100,Math.round(pts/min*100));
    var h='<div class="mwq-card mwq-pts"><div class="mwq-big"><b>'+bn(pts)+'</b><span>'+L('পয়েন্ট','points')+'</span></div>'+
      '<div class="mwq-sub">'+L('মূল্য','Worth')+' <b>'+money(pts*val)+'</b> '+L('ছাড়','off')+'</div>'+
      '<div class="mwq-bar"><i style="width:'+pct+'%"></i></div>'+
      '<small>'+(pts>=min?L('✅ এখনই রিডিম করা যাবে — চেকআউটে পয়েন্ট ব্যবহার করুন','✅ Ready to redeem — use points at checkout'):
        L('রিডিম করতে আরও '+bn(min-pts)+' পয়েন্ট লাগবে','You need '+bn(min-pts)+' more points to redeem'))+
      ' · '+L('প্রতি ৳'+bn(rate)+' কেনায় ১ পয়েন্ট','1 point per ৳'+rate+' spent')+'</small></div>';
    var code=refCode(),cfg=refCfg();
    if(code&&cfg.on!==false){
      var c=refCount(code);
      h+='<div class="mwq-card"><b class="mwq-t">🤝 '+L('বন্ধুকে রেফার করুন','Refer a friend')+'</b>'+
        '<div class="mwq-code" data-no-i18n>'+E(code)+'</div>'+
        '<p class="mwq-p">'+L('বন্ধু প্রথম অর্ডারে পাবে ৳'+bn(cfg.friend||0)+' ছাড়, আপনি পাবেন '+bn(cfg.referrer||0)+' পয়েন্ট।','Your friend gets ৳'+(cfg.friend||0)+' off the first order and you get '+(cfg.referrer||0)+' points.')+'</p>'+
        '<div class="mwq-row"><button type="button" class="mwq-btn" onclick="mwqCopy()">📋 '+L('কোড কপি','Copy code')+'</button>'+
        '<button type="button" class="mwq-btn wa" onclick="mwqShare()">💬 '+L('হোয়াটসঅ্যাপে পাঠান','Share on WhatsApp')+'</button></div>'+
        '<small>'+L('এ পর্যন্ত '+bn(c)+' জন বন্ধু আপনার কোডে অর্ডার করেছে','So far '+c+' friend(s) ordered with your code')+'</small></div>';
    }
    var days=bdDays();
    var since=u.joinDate?Math.max(0,Math.floor((Date.now()-new Date(u.joinDate))/864e5)):null;
    h+='<div class="mwq-card mwq-mini">'+
      '<div><span>🎂</span><b>'+(days===null?'—':(days===0?L('আজ!','Today!'):bn(days)+L(' দিন',' days')))+'</b><small>'+(days===null?L('জন্মদিন যোগ করুন','Add birthday'):L('জন্মদিনের বাকি','To birthday'))+'</small></div>'+
      '<div><span>📅</span><b>'+(since===null?'—':bn(since)+L(' দিন',' days'))+'</b><small>'+L('সদস্য হয়েছেন','Member for')+'</small></div></div>';
    if(days===null)h+='<button type="button" class="mwq-link" onclick="mfyGo(\'info\',\'pp_bd\')">'+L('জন্মদিন দিলে বিশেষ অফার পাবেন →','Add your birthday for special offers')+'</button>';
    return h;
  }
  window.mwqCopy=function(){
    var c=refCode();if(!c)return;
    var ok=function(){toast(L('কোড কপি হয়েছে ✅','Code copied ✅'));};
    try{navigator.clipboard.writeText(c).then(ok,function(){prompt(L('কোড:','Code:'),c);});}catch(e){prompt(L('কোড:','Code:'),c);}
  };
  window.mwqShare=function(){
    var c=refCode(),cfg=refCfg(),shop=(DB.settings&&DB.settings.name)||L('আমাদের দোকান','our shop');
    var t=L(shop+'-এ প্রথম অর্ডারে কোড '+c+' দিলে ৳'+bn(cfg.friend||0)+' ছাড় পাবেন! ','Use code '+c+' on your first order at '+shop+' to get ৳'+(cfg.friend||0)+' off! ')+location.href.split('#')[0];
    window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
  };
  function dueHtml(){
    var u=currentCust,rows=DB.sales.filter(function(s){return s.dueAmount>0&&(s.custPhone===u.phone||(!s.custPhone&&s.custName===u.name));});
    if(!rows.length)return '';
    var tot=rows.reduce(function(a,s){return a+s.dueAmount;},0);
    rows.sort(function(a,b){return new Date(a.time)-new Date(b.time);});
    return '<div class="mwq-due"><div class="mwq-dh"><b>💳 '+L('বাকির হিসাব','Outstanding balance')+'</b><span>'+money(tot)+'</span></div>'+
      rows.slice(0,4).map(function(s){return '<div class="mwq-dr"><span data-no-i18n>'+E(s.id)+' · '+E(new Date(s.time).toLocaleDateString(en()?'en-GB':'bn-BD'))+'</span><b>'+money(s.dueAmount)+'</b></div>';}).join('')+
      (rows.length>4?'<small>+'+bn(rows.length-4)+L(' আরও বিল',' more bills')+'</small>':'')+
      '<small>'+L('দোকানে এসে বা বিকাশ/নগদে পরিশোধ করতে পারেন','Pay at the shop or via bKash/Nagad')+'</small></div>';
  }
  function dlvHtml(){
    var d=currentCust.dlv||{};
    var slots=(typeof DELIVERY_SLOTS!=='undefined'?DELIVERY_SLOTS:[]),pays=(typeof PAY_METHODS!=='undefined'?PAY_METHODS:[]);
    return '<b class="mwq-t">🚚 '+L('ডেলিভারি পছন্দ','Delivery preferences')+'</b>'+
      '<p class="mwq-p">'+L('চেকআউটে নিজে থেকেই বসে যাবে।','Auto-filled at checkout.')+'</p>'+
      '<label class="mwq-f">'+L('পছন্দের সময়','Preferred time')+'<select id="mwqSlot"><option value="">'+L('— কিছু না —','— none —')+'</option>'+slots.map(function(s,i){return '<option value="'+i+'"'+(String(d.slot)===String(i)?' selected':'')+'>'+E(s)+'</option>';}).join('')+'</select></label>'+
      '<label class="mwq-f">'+L('পেমেন্ট','Payment')+'<select id="mwqPay"><option value="">'+L('— কিছু না —','— none —')+'</option>'+pays.map(function(m){return '<option value="'+E(m.id)+'"'+(d.pay===m.id?' selected':'')+'>'+E(m.label)+'</option>';}).join('')+'</select></label>'+
      '<label class="mwq-f">'+L('ডেলিভারি নোট','Delivery note')+'<input id="mwqNote" maxlength="80" value="'+E(d.note||'')+'" placeholder="'+L('যেমন: গেটে কল দিন','e.g. Call at the gate')+'"></label>'+
      '<button type="button" class="mwq-btn" onclick="mwqSaveDlv()">'+L('সংরক্ষণ করুন','Save')+'</button>';
  }
  window.mwqSaveDlv=function(){
    if(!currentCust)return;
    var s=document.getElementById('mwqSlot'),p=document.getElementById('mwqPay'),n=document.getElementById('mwqNote');
    currentCust.dlv={slot:s.value,pay:p.value,note:(n.value||'').trim()};
    persist();toast(L('ডেলিভারি পছন্দ সংরক্ষিত ✅','Delivery preferences saved ✅'));
  };
  function build(){
    var b=document.getElementById('modalBody');
    if(!b||!currentCust||b.querySelector('.mwq-rw')||!b.querySelector('.mfy-tabs'))return;
    var bar=b.querySelector('.mfy-tabs');
    // rewards tab
    var btn=document.createElement('button');btn.type='button';btn.setAttribute('role','tab');btn.dataset.t='rw';btn.setAttribute('aria-selected','false');
    btn.innerHTML='🎁 <span>'+L('রিওয়ার্ড','Rewards')+'</span>';
    var addr=bar.querySelector('[data-t="addr"]');if(addr)addr.after(btn);else bar.appendChild(btn);
    var pane=document.createElement('div');pane.className='mwq-rw';pane.dataset.mfy='rw';pane.innerHTML=rewardsHtml();
    bar.after(pane);
    // due card (overview)
    var dh=dueHtml();
    if(dh){var w=document.createElement('div');w.dataset.mfy='ov';w.innerHTML=dh;var d=w.firstChild;d.dataset.mfy='ov';bar.after(d);}
    // delivery preferences (info tab)
    var card=document.createElement('div');card.className='mwq-card mwq-dlv';card.dataset.mfy='info';card.innerHTML=dlvHtml();
    var anchor=b.querySelector('.pfz-pref')||b.querySelector('label.au-chk');
    if(anchor)anchor.after(card);else b.appendChild(card);
  }
  window.showMyProfile=function(){
    var r=sp.apply(this,arguments);
    try{build();}catch(e){console.error(e);}
    return r;
  };
  // checkout autofill
  var fc=window.fillCheckout;
  if(typeof fc==='function')window.fillCheckout=function(){
    var r=fc.apply(this,arguments);
    try{
      var d=currentCust&&currentCust.dlv;
      if(d){
        var sl=document.getElementById('chkSlot');
        if(sl&&d.slot!==''&&d.slot!=null&&!sl.dataset.mwq){sl.value=String(d.slot);sl.dataset.mwq='1';}
        var nt=document.getElementById('chkNote');
        if(nt&&d.note&&!nt.value&&!nt.dataset.mwq){nt.value=d.note;nt.dataset.mwq='1';}
        if(d.pay){var rd=document.querySelector('input[name="chkPayR"][value="'+d.pay+'"]');var box=document.getElementById('cartCheckout');if(rd&&box&&!box.dataset.mwq){rd.checked=true;rd.dispatchEvent(new Event('change',{bubbles:true}));box.dataset.mwq='1';}}
      }
    }catch(e){console.error(e);}
    return r;
  };
})();
