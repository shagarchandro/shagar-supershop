// v335 — POS: round-off buttons, per-line notes, "repeat customer's last bill".
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);};
  var L=function(b,e){return window.LANG==='en'?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var NOTES=[['প্যাকেট করুন','Pack it'],['গিফট র‍্যাপ','Gift wrap'],['কেটে দিন','Cut it'],['ফ্রেশ দিন','Fresh one'],['ডেলিভারি হবে','To be delivered']];

  /* ── ১. রাউন্ড-অফ ── */
  function sub(){return posBill.reduce(function(s,i){return s+i.price*i.qty;},0);}
  function totalFor(flat){
    var s=sub(),base=Math.min(flat,s),after=s-base,c=window._appliedCoupon;
    var cd=c?(c.type==='pct'?after*c.value/100:Math.min(c.value,after)):0;
    var ac=after-cd,ld=_posLoyaltyDiscForTotal(ac),disc=base+cd+ld;
    return s-disc+(s-disc)*taxRate()/100;
  }
  window.pvqRound=function(step){
    if(!posBill.length){toast(L('বিলে পণ্য নেই','Bill is empty'),'warn');return;}
    var di=$('discInput'),dt=$('discType');if(!di||!dt)return;
    var s=sub(),dv=parseFloat(di.value)||0,cur=dt.value==='pct'?s*dv/100:Math.min(dv,s);
    var T=totalFor(cur),target=Math.floor(T/step+1e-9)*step;
    if(T-target<0.005){toast(L('মোট আগেই রাউন্ড করা','Total is already round'));return;}
    var lo=cur,hi=s;
    if(totalFor(hi)>target){toast(L('রাউন্ড করা যাচ্ছে না','Cannot round this bill'),'warn');return;}
    for(var k=0;k<50;k++){var m=(lo+hi)/2;if(totalFor(m)>target)lo=m;else hi=m;}
    di.value=(Math.round(hi*100)/100).toString();di.dataset.manual='1';dt.value='flat';
    updatePosTotals();
    toast(L('✅ রাউন্ড-অফ: মোট ৳','✅ Rounded: total ৳')+target);
  };
  function mountRound(){
    if($('pvqRound'))return;var d=$('pxDisc')||($('discInput')&&$('discInput').closest('.pos-row'));if(!d)return;
    d.insertAdjacentHTML('afterend','<div id="pvqRound" class="pvq-round" role="group" aria-label="'+L('রাউন্ড-অফ','Round off')+'"><span>'+L('রাউন্ড','Round')+'</span>'+[1,5,10,50].map(function(n){return '<button type="button" onclick="pvqRound('+n+')">৳'+n+'↓</button>';}).join('')+'</div>');
  }

  /* ── ২. আইটেম নোট ── */
  window.pvqNote=function(pid){
    var it=posBill.find(function(x){return x.productId===pid;});if(!it)return;
    var en=window.LANG==='en';
    openModal('📝 '+L('আইটেম নোট','Item note')+' — '+it.name,
      '<textarea id="pvqNoteTx" maxlength="120" rows="3" style="width:100%" placeholder="'+L('যেমন: প্যাকেট করুন','e.g. Pack it')+'">'+esc(it.note||'')+'</textarea>'+
      '<div class="pvq-chips">'+NOTES.map(function(n,i){return '<button type="button" data-i="'+i+'">'+(en?n[1]:n[0])+'</button>';}).join('')+'</div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('বাতিল','Cancel')+'</button><button class="btn btn-primary" onclick="pvqNoteSave(\''+pid+'\')">'+L('সংরক্ষণ','Save')+'</button>');
    setTimeout(function(){var t=$('pvqNoteTx');if(!t)return;t.focus();
      document.querySelectorAll('.pvq-chips button').forEach(function(b){b.onclick=function(){var n=NOTES[+b.dataset.i][en?1:0];t.value=t.value?t.value+', '+n:n;};});},30);
  };
  window.pvqNoteSave=function(pid){
    var it=posBill.find(function(x){return x.productId===pid;}),t=$('pvqNoteTx');if(!it||!t)return;
    var v=t.value.trim().slice(0,120);if(v)it.note=v;else delete it.note;
    closeModal();updatePosBill();
  };
  function decorate(){
    var box=$('posBillItems');if(!box)return;
    var rows=box.querySelectorAll('.pos-bill-item');
    rows.forEach(function(r,i){
      var it=posBill[i];if(!it||r.querySelector('.pvq-nb'))return;
      var u=r.querySelector('.pi-unit');if(!u)return;
      var b=document.createElement('span');b.className='pvq-nb'+(it.note?' on':'');b.title=L('নোট যোগ করুন','Add note');b.setAttribute('role','button');b.setAttribute('tabindex','0');b.setAttribute('aria-label',L('নোট','Note'));b.textContent='📝';
      b.onclick=function(e){e.stopPropagation();pvqNote(it.productId);};
      b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pvqNote(it.productId);}};
      u.appendChild(b);
      if(it.note){var n=document.createElement('div');n.className='pvq-note';n.setAttribute('data-no-i18n','');n.textContent='📝 '+it.note;r.querySelector('.pi-info').appendChild(n);}
    });
  }
  var bs=window._buildSale;
  if(typeof bs==='function')window._buildSale=function(){
    var r=bs.apply(this,arguments);
    try{if(r&&r.items)r.items.forEach(function(x){var it=posBill.find(function(b){return b.productId===x.productId;});if(it&&it.note)x.note=it.note;});}catch(e){console.error(e);}
    return r;
  };

  /* ── ৩. কাস্টমারের আগের বিল আবার ── */
  function lastSale(){
    var inp=$('posCustPhone');if(!inp)return null;
    var k=(inp.value||'').replace(/\D/g,'').slice(-10);if(k.length<6)return null;
    var best=null;
    DB.sales.forEach(function(s){
      if(!s.custPhone||String(s.custPhone).replace(/\D/g,'').slice(-10)!==k||!s.items||!s.items.length||s.cancelled||s.voided)return;
      if(!best||new Date(s.time)>new Date(best.time))best=s;
    });
    return best;
  }
  function repeatBtn(){
    var host=$('pxCust');if(!host)return;
    var old=$('pvqRepeat'),s=lastSale();
    if(!s){if(old)old.remove();return;}
    var n=s.items.filter(function(i){return DB.products.some(function(p){return p.id===i.productId;});}).length;
    if(!n){if(old)old.remove();return;}
    if(!old){old=document.createElement('button');old.id='pvqRepeat';old.type='button';old.className='pvq-rep';host.insertAdjacentElement('afterend',old);old.onclick=window.pvqRepeat;}
    var html='↻ '+L('আগের কেনা '+n+'টি পণ্য যোগ করুন','Add the '+n+' items bought last time');
    if(old.dataset.h!==html){old.textContent=html;old.dataset.h=html;}
  }
  window.pvqRepeat=function(){
    var s=lastSale();if(!s)return;var added=0,skipped=0;
    s.items.forEach(function(i){
      var p=DB.products.find(function(x){return x.id===i.productId;});
      if(!p||p.stock<1){skipped++;return;}
      var ex=posBill.find(function(x){return x.productId===p.id;});
      var want=Math.min(i.qty,p.stock-(ex?ex.qty:0));if(want<=0){skipped++;return;}
      if(ex)ex.qty+=want;else posBill.push({productId:p.id,name:p.name,price:p.price,qty:want,icon:p.icon||'📦',img:p.img||null,unit:p.unit||'পিস'});
      added++;
    });
    updatePosBill();renderPOS();
    toast('✅ '+added+L('টি পণ্য যোগ হয়েছে','items added')+(skipped?' · '+skipped+L('টি স্টকে নেই/বাদ',' skipped (no stock)'):''),skipped&&!added?'warn':undefined);
  };

  var obs=false;
  function tick(){
    try{mountRound();repeatBtn();
      var h=$('pxCust');if(h&&!obs){obs=true;new MutationObserver(function(){try{repeatBtn();}catch(e){}}).observe(h,{childList:true});}
    }catch(e){console.error(e);}
  }
  var u=window.updatePosBill;
  if(typeof u==='function')window.updatePosBill=function(){var r=u.apply(this,arguments);try{decorate();tick();}catch(e){console.error(e);}return r;};
  var rp=window.renderPOS;
  if(typeof rp==='function')window.renderPOS=function(){var r=rp.apply(this,arguments);setTimeout(tick,120);return r;};
  setTimeout(tick,1500);
})();
