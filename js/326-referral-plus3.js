/* v303: referral — rules (end date, monthly cap, milestone bonus), full log (search/filter/paging/CSV), reverse points on cancelled orders */
(function(){
  'use strict';
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='referral';});
  if(!pg||typeof pg.render!=='function'||typeof _rfCfg!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return typeof _asBn==='function'&&!EN()?_asBn(v):String(v);};
  var RK='ss_rfq_rules',LK='ss_ref_log',ST={q:'',f:'all',n:15};
  var rules=function(){return Object.assign({end:'',cap:0,ms:0,msPts:0},_spLS(RK,{}));};
  var log=function(){return _spLS(LK,[])||[];};
  var mkey=function(t){return String(t||'').slice(0,7);};
  var ordOf=function(id){return (DB.orders||[]).find(function(o){return o.id===id;});};

  /* ── enforcement: end date + monthly cap per referrer ── */
  var oc=window._spCoupon;
  if(typeof oc==='function')window._spCoupon=function(code){
    var r=oc.apply(this,arguments);
    try{
      if(r&&!r.err&&r._ref){
        var ru=rules(),td=localDate(new Date());
        if(ru.end&&td>ru.end)return {err:Lb('রেফারেল অফারের মেয়াদ শেষ','Referral offer has ended')};
        if(ru.cap>0){var mk=mkey(new Date().toISOString()),n=log().filter(function(x){return x.refPhone===r._ref&&mkey(x.time)===mk&&!x.rev;}).length;
          if(n>=ru.cap)return {err:Lb('এই কোডের এ মাসের রেফারেল সীমা শেষ','This code reached its monthly referral limit')};}
      }
    }catch(e){console.error(e);}
    return r;
  };
  /* ── milestone bonus ── */
  var oo=window._createOnlineOrder;
  if(typeof oo==='function')window._createOnlineOrder=function(){
    var r=oo.apply(this,arguments);
    try{
      var ru=rules();
      if(r&&ru.ms>0&&ru.msPts>0&&/^REF\d{5}$/.test(r.couponCode||'')){
        var L=log(),e=L.find(function(x){return x.order===r.id;});
        if(e&&!e.bonus){
          var cnt=L.filter(function(x){return x.refPhone===e.refPhone&&!x.rev;}).length;
          if(cnt%ru.ms===0){
            DB.loyalty.points[e.refPhone]=(DB.loyalty.points[e.refPhone]||0)+ru.msPts;save(KEYS.loyalty,DB.loyalty);
            e.bonus=ru.msPts;_spSv(LK,L);
            addNotif('🎉 '+Lb('রেফারেল মাইলফলক','Referral milestone'),(e.ref||e.refPhone)+' — '+cnt+Lb('টি রেফার, বোনাস ',' referrals, bonus ')+ru.msPts+Lb(' পয়েন্ট',' pts'),'info');
          }
        }
      }
    }catch(e){console.error(e);}
    return r;
  };

  window.rfqSave=function(){
    var v=function(id){var el=document.getElementById(id);return el?el.value:'';};
    var o={end:v('rfqEnd')||'',cap:Math.max(0,Math.floor(+v('rfqCap')||0)),ms:Math.max(0,Math.floor(+v('rfqMs')||0)),msPts:Math.max(0,Math.floor(+v('rfqMp')||0))};
    if((o.ms>0)!==(o.msPts>0)){toast(Lb('মাইলফলকে সংখ্যা ও বোনাস পয়েন্ট দুটোই দিন','Set both milestone count and bonus points'),'warn');return;}
    _spSv(RK,o);toast(Lb('নিয়ম সেভ হয়েছে ✅','Rules saved ✅'),'success');asRender('referral');
  };
  window.rfqRev=function(oid){
    var L=log(),x=L.find(function(y){return y.order===oid;});if(!x||x.rev)return;
    var pts=(+x.pts||0)+(+x.bonus||0);
    confirm2(Lb('রেফারারের '+pts+' পয়েন্ট ফেরত নেবেন? (অর্ডার '+oid+')','Take back '+pts+' points from the referrer? (order '+oid+')'),function(){
      var cur=DB.loyalty.points[x.refPhone]||0;DB.loyalty.points[x.refPhone]=Math.max(0,cur-pts);save(KEYS.loyalty,DB.loyalty);
      x.rev=true;x.revAt=new Date().toISOString();_spSv(LK,L);
      try{logActivity('↩️',Lb('রেফারেল পয়েন্ট ফেরত','Referral points reversed'),(x.ref||'')+': -'+pts);}catch(e){}
      toast(Lb('পয়েন্ট ফেরত নেওয়া হয়েছে','Points reversed'),'success');asRender('referral');
    },Lb('ফেরত নিন','Reverse'),'btn-danger');
  };
  window.rfqSet=function(k,v){ST[k]=v;if(k!=='n')ST.n=15;draw();};
  window.rfqMore=function(){ST.n+=15;draw();};

  function rows(){
    var q=ST.q.trim().toLowerCase(),mk=mkey(new Date().toISOString());
    return log().map(function(x){var o=ordOf(x.order);return {x:x,o:o,st:o?o.status:'',bad:!!o&&o.status==='Cancelled'};}).filter(function(r){
      if(ST.f==='month'&&mkey(r.x.time)!==mk)return false;
      if(ST.f==='cancel'&&!(r.bad||r.x.rev))return false;
      if(ST.f==='bonus'&&!r.x.bonus)return false;
      if(q){var s=[r.x.ref,r.x.refPhone,r.x.friend,r.x.order].join(' ').toLowerCase();if(s.indexOf(q)<0)return false;}
      return true;});
  }
  function draw(){
    var box=document.getElementById('rfqTbl');if(!box)return;
    var all=rows(),sh=all.slice(0,ST.n);
    var money=function(v){return E(fmt(v).replace(/\.\d+$/,''));};
    box.innerHTML=(all.length?'<div class="table-wrap"><table class="as-tbl rfq-t"><thead><tr><th>'+Lb('সময়','Time')+'</th><th>'+Lb('রেফারার','Referrer')+'</th><th>'+Lb('বন্ধু','Friend')+'</th><th>'+Lb('অর্ডার','Order')+'</th><th>'+Lb('পয়েন্ট','Points')+'</th><th>'+Lb('অবস্থা','Status')+'</th><th></th></tr></thead><tbody>'
      +sh.map(function(r){var x=r.x,pts=(+x.pts||0)+(+x.bonus||0);
        return '<tr class="'+(x.rev?'rfq-rev':'')+'"><td data-l="'+Lb('সময়','Time')+'" data-no-i18n>'+E(typeof _pmDT==='function'?_pmDT(x.time):String(x.time).slice(0,10))+'</td><td data-l="'+Lb('রেফারার','Referrer')+'" data-no-i18n>'+E(x.ref)+'</td><td data-l="'+Lb('বন্ধু','Friend')+'" data-no-i18n>'+E(x.friend)+'</td>'
          +'<td data-l="'+Lb('অর্ডার','Order')+'" data-no-i18n><small>'+E(x.order)+'</small><br><b>'+(r.o?money(+r.o.total||0):'—')+'</b></td>'
          +'<td data-l="'+Lb('পয়েন্ট','Points')+'" data-no-i18n>'+N(pts)+(x.bonus?' <span class="rfq-bn" title="'+Lb('মাইলফলক বোনাস','Milestone bonus')+'">🎉+'+N(x.bonus)+'</span>':'')+'</td>'
          +'<td data-l="'+Lb('অবস্থা','Status')+'">'+(x.rev?'<span class="ro-b na">↩ '+Lb('ফেরত নেওয়া','Reversed')+'</span>':r.bad?'<span class="ro-b bad">'+Lb('অর্ডার বাতিল','Order cancelled')+'</span>':r.st==='Delivered'?'<span class="ro-b ok">'+Lb('ডেলিভারড','Delivered')+'</span>':'<span class="ro-b warn">'+E(r.st||'—')+'</span>')+'</td>'
          +'<td>'+(!x.rev&&r.bad?'<button class="btn btn-ghost btn-sm" onclick="rfqRev(\''+E(x.order)+'\')">↩ '+Lb('পয়েন্ট ফেরত','Reverse')+'</button>':'')+'</td></tr>';}).join('')
      +'</tbody></table></div>'+(all.length>sh.length?'<div class="rfq-mr"><button class="btn btn-ghost btn-sm" onclick="rfqMore()">'+Lb('আরও দেখুন','Show more')+' ('+N(all.length-sh.length)+')</button></div>':'')
      :'<div class="rfq-em">'+Lb('এই ফিল্টারে কোনো রেফারেল নেই','No referrals match this filter')+'</div>');
    var c=document.getElementById('rfqCnt');if(c)c.textContent=N(all.length)+Lb('টি','');
    document.querySelectorAll('#rfqLog .rfq-chip').forEach(function(b){b.classList.toggle('on',b.dataset.f===ST.f);});
  }
  window.rfqCsv=function(){
    var all=rows();if(!all.length){toast(Lb('এক্সপোর্ট করার মতো তথ্য নেই','Nothing to export'),'warn');return;}
    var d=[[Lb('সময়','Time'),Lb('রেফারার','Referrer'),Lb('রেফারার ফোন','Referrer phone'),Lb('বন্ধু','Friend'),Lb('অর্ডার','Order'),Lb('অর্ডার মূল্য','Order total'),Lb('ছাড়','Discount'),Lb('পয়েন্ট','Points'),Lb('বোনাস','Bonus'),Lb('অবস্থা','Status')]]
      .concat(all.map(function(r){var x=r.x;return [String(x.time).slice(0,16).replace('T',' '),x.ref,x.refPhone,x.friend,x.order,r.o?Math.round(+r.o.total||0):'',+x.disc||0,+x.pts||0,+x.bonus||0,x.rev?'Reversed':r.st];}));
    _exportCsv(d,'referrals-'+today()+'.csv');
  };

  function panel(box){
    if(box.querySelector('#rfqRules'))return;
    var ru=rules(),L=log(),mk=mkey(new Date().toISOString());
    var oldWrap=box.querySelector('table.as-tbl');oldWrap=oldWrap&&oldWrap.closest('.table-wrap');if(oldWrap)oldWrap.classList.add('rfq-old');
    var live=ru.end&&localDate(new Date())>ru.end;
    var html='<div class="rfq-card" id="rfqRules"><h4 class="st-h">📐 '+Lb('রেফারেলের নিয়ম','Referral rules')+'</h4>'
      +'<div class="rfq-g"><label>'+Lb('অফার শেষ হবে','Offer ends on')+'<input type="date" id="rfqEnd" value="'+E(ru.end)+'"></label>'
      +'<label>'+Lb('প্রতি রেফারারের মাসিক সীমা','Monthly limit per referrer')+'<input type="number" min="0" id="rfqCap" value="'+(ru.cap||'')+'" placeholder="'+Lb('০ = সীমাহীন','0 = unlimited')+'"></label>'
      +'<label>'+Lb('প্রতি কতটি রেফারে বোনাস','Bonus every N referrals')+'<input type="number" min="0" id="rfqMs" value="'+(ru.ms||'')+'" placeholder="'+Lb('যেমন ৫','e.g. 5')+'"></label>'
      +'<label>'+Lb('বোনাস পয়েন্ট','Bonus points')+'<input type="number" min="0" id="rfqMp" value="'+(ru.msPts||'')+'" placeholder="'+Lb('যেমন ২০০','e.g. 200')+'"></label></div>'
      +'<div class="rfq-nt">'+(live?'⛔ '+Lb('মেয়াদ শেষ — এখন কোড কাজ করবে না','Ended — codes no longer work'):ru.end?'📅 '+Lb('শেষ তারিখ পর্যন্ত চলবে','Runs until the end date'):Lb('শেষ তারিখ না দিলে অফার চলতে থাকবে','No end date: the offer keeps running'))+'</div>'
      +'<button class="btn btn-primary btn-sm" onclick="rfqSave()">'+Lb('নিয়ম সেভ করুন','Save rules')+'</button></div>'
      +'<div class="rfq-card" id="rfqLog"><div class="rfq-hd"><h4 class="st-h">🧾 '+Lb('সব রেফারেল','All referrals')+' <small id="rfqCnt"></small></h4><button class="btn btn-ghost btn-sm" onclick="rfqCsv()">CSV</button></div>'
      +'<div class="rfq-ft"><input type="search" id="rfqQ" placeholder="'+Lb('নাম, ফোন বা অর্ডার খুঁজুন','Search name, phone or order')+'" value="'+E(ST.q)+'" oninput="rfqSet(\'q\',this.value)" aria-label="'+Lb('খুঁজুন','Search')+'">'
      +[['all',Lb('সব','All')],['month',Lb('এ মাস','This month')],['cancel',Lb('বাতিল/ফেরত','Cancelled/reversed')],['bonus',Lb('বোনাস','Bonus')]].map(function(c){return '<button type="button" class="rfq-chip" data-f="'+c[0]+'" onclick="rfqSet(\'f\',\''+c[0]+'\')">'+c[1]+'</button>';}).join('')+'</div>'
      +'<div id="rfqTbl"></div></div>';
    var anchor=box.querySelector('#rf5')||box.querySelector('.op-form')||box.querySelector('.rfy-hero');
    if(anchor)anchor.insertAdjacentHTML('afterend',html);else box.insertAdjacentHTML('beforeend',html);
    draw();
  }
  var o=pg.render;
  pg.render=function(box){var r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};
})();
