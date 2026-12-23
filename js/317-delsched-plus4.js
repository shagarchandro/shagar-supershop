/* v294: delivery schedule — problem-order resolver (late / closed day / over capacity), holiday range + names + quick picks */
(function(){
  'use strict';
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='delsched';});
  if(!pg||typeof pg.render!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return typeof _asBn==='function'?_asBn(n):String(n);};
  var OFF='ss_dls_off',NM='ss_dsq_hn';
  var offs=function(){return (_asLS(OFF,[])||[]).filter(function(k){return /^\d{4}-\d\d-\d\d$/.test(k);});};
  var names=function(){return _asLS(NM,{})||{};};
  var pend=function(o){return o.status!=='Delivered'&&o.status!=='Cancelled';};
  var dk=function(i){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return localDate(d);};
  var lab=function(k){var d=new Date(k+'T00:00:00');return isNaN(d)?k:d.toLocaleDateString(EN()?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});};

  function problems(){
    var c=_dlsCfg(),x=offs(),t=dk(0),out=[],by={};
    DB.orders.forEach(function(o){if(o.deliveryDate&&pend(o)){(by[o.deliveryDate]=by[o.deliveryDate]||[]).push(o);}});
    Object.keys(by).sort().forEach(function(k){
      var a=by[k];
      if(k<t){a.forEach(function(o){out.push({o:o,why:'late'});});return;}
      var d=new Date(k+'T00:00:00');
      if(x.indexOf(k)>=0||!c.days[d.getDay()]){a.forEach(function(o){out.push({o:o,why:'closed'});});return;}
      var cp=(window.dswCap?window.dswCap(k):c.max);if(cp>0&&a.length>cp){a.slice(cp).forEach(function(o){out.push({o:o,why:'over'});});}
    });
    return out;
  }
  var WHY=function(w){return w==='late'?Lb('বিলম্বিত','Overdue'):w==='closed'?Lb('ছুটির দিন','Closed day'):Lb('দিন ভরে গেছে','Day full');};
  function openDates(){try{return dlsDates(40)||[];}catch(e){return [];}}
  function move(o,k){
    var old=o.deliveryDate;o.deliveryDate=k;
    if(o.slot&&String(o.slot).indexOf(' — ')>=0)o.slot=String(o.slot).replace(/ — [^—]*$/,'')+' — '+(typeof _dlsLabel==='function'?_dlsLabel(k):lab(k));
    if(typeof logActivity==='function')logActivity('📅',Lb('ডেলিভারি তারিখ পরিবর্তন','Delivery date changed'),o.id+': '+old+' → '+k);
  }
  window.dsqMove=function(id){
    var o=DB.orders.find(function(x){return x.id===id;}),s=document.querySelector('.dsq-sel[data-id="'+id+'"]');
    if(!o||!s||!s.value){toast(Lb('কোনো খালি দিন নেই','No open day available'),'warn');return;}
    move(o,s.value);save(KEYS.orders,DB.orders);toast(Lb('তারিখ বদলানো হয়েছে ✅','Date changed ✅'),'success');asRender('delsched');
  };
  window.dsqAll=function(){
    var P=problems(),D=openDates();if(!P.length)return;if(!D.length){toast(Lb('কোনো খালি দিন নেই','No open day available'),'warn');return;}
    var left=D.map(function(d){return d.left==null?1e9:d.left;}),n=0;
    P.forEach(function(p){for(var i=0;i<D.length;i++){if(left[i]>0){move(p.o,D[i].k);left[i]--;n++;break;}}});
    save(KEYS.orders,DB.orders);toast(EN()?n+' order(s) rescheduled':bn(n)+'টি অর্ডারের তারিখ বদলানো হয়েছে','success');asRender('delsched');
  };
  function resolver(){
    var P=problems(),w=document.createElement('div');w.className='dsq-box'+(P.length?'':' ok');w.id='dsqBox';
    if(!P.length){w.innerHTML='<div class="dsq-h">✅ '+Lb('সব নির্ধারিত অর্ডার সময়সূচি অনুযায়ী ঠিক আছে','All scheduled orders fit the current schedule')+'</div>';return w;}
    var D=openDates(),opts=D.map(function(d){return '<option value="'+d.k+'">'+E(lab(d.k))+(d.left!=null?' ('+d.left+')':'')+'</option>';}).join('');
    w.innerHTML='<div class="dsq-h">⚠️ '+bn(P.length)+Lb('টি অর্ডারের তারিখ ঠিক করা দরকার','')+(EN()?P.length+' order(s) need a new date':'')+'<button class="btn btn-primary btn-sm" onclick="dsqAll()">'+Lb('সব পরের খালি দিনে সরান','Move all to next open days')+'</button></div>'+
      P.slice(0,12).map(function(p){var o=p.o;return '<div class="dsq-r"><div class="dsq-i"><b data-no-i18n>'+E(o.id)+'</b><span data-no-i18n>'+E(o.custName||'')+'</span><small data-no-i18n>'+E(lab(o.deliveryDate))+'</small><span class="dsq-t '+p.why+'">'+WHY(p.why)+'</span></div>'+
        '<div class="dsq-a"><select class="dsq-sel" data-id="'+E(o.id)+'" aria-label="'+Lb('নতুন দিন','New day')+'">'+opts+'</select><button class="btn btn-ghost btn-sm" onclick="dsqMove(\''+E(o.id)+'\')">'+Lb('সরান','Move')+'</button></div></div>';}).join('')+
      (P.length>12?'<div class="dsq-more">+'+bn(P.length-12)+' '+Lb('আরও — “সব সরান” চাপলে সবগুলো বদলাবে','more — “Move all” covers every one')+'</div>':'');
    return w;
  }

  /* holidays */
  window.dsqRange=function(){
    var a=(document.getElementById('dx5Dt')||{}).value,b=(document.getElementById('dsqTo')||{}).value||a,nm=((document.getElementById('dsqNm')||{}).value||'').trim().slice(0,30);
    if(!a){toast(Lb('শুরুর তারিখ বাছুন','Pick a start date'),'warn');return;}
    if(b<a){toast(Lb('শেষ তারিখ শুরুর আগে হতে পারে না','End date is before start'),'warn');return;}
    var s=new Date(a+'T00:00:00'),e=new Date(b+'T00:00:00');
    if((e-s)/864e5>60){toast(Lb('সর্বোচ্চ ৬০ দিন','Maximum 60 days'),'warn');return;}
    var L=offs(),N=names(),add=0;
    for(var d=new Date(s);d<=e;d.setDate(d.getDate()+1)){var k=localDate(d);if(L.indexOf(k)<0){L.push(k);add++;}if(nm)N[k]=nm;}
    L.sort();_asSv(OFF,L);_asSv(NM,N);
    toast(add?(EN()?add+' day(s) added':bn(add)+'টি ছুটির দিন যোগ হয়েছে'):Lb('সবগুলো আগেই যোগ করা ছিল','Already added'),add?'success':'warn');asRender('delsched');
  };
  window.dsqQuick=function(w){
    var t=new Date();t.setHours(0,0,0,0);var a,b;
    if(w==='fri'){var n=(5-t.getDay()+7)%7||7;a=new Date(t);a.setDate(t.getDate()+n);b=a;}
    else{var n2=(5-t.getDay()+7)%7;a=new Date(t);a.setDate(t.getDate()+n2);b=new Date(a);b.setDate(a.getDate()+1);}
    var f=document.getElementById('dx5Dt'),g=document.getElementById('dsqTo');if(f)f.value=localDate(a);if(g)g.value=localDate(b);
  };
  window.dsqClearPast=function(){var t=dk(0);_asSv(OFF,offs().filter(function(k){return k>=t;}));asRender('delsched');};
  function holidays(box){
    var row=box.querySelector('.dx5-off');if(!row||row.querySelector('.dsq-x'))return;
    var N=names();
    row.querySelectorAll('.dx5-ch2').forEach(function(c){
      var b=c.querySelector('button'),m=b&&/'(\d{4}-\d\d-\d\d)'/.exec(b.getAttribute('onclick')||'');
      if(m&&N[m[1]]){c.insertAdjacentHTML('afterbegin','<em class="dsq-nm" data-no-i18n>'+E(N[m[1]])+'</em> ');}
    });
    var add=row.querySelector('button.btn-primary');
    var x=document.createElement('div');x.className='dsq-x';
    x.innerHTML='<label>'+Lb('শেষ তারিখ','To')+' <input type="date" id="dsqTo" min="'+dk(0)+'"></label><label>'+Lb('নাম (ঐচ্ছিক)','Name (optional)')+' <input type="text" id="dsqNm" maxlength="30" placeholder="'+Lb('যেমন: ঈদ','e.g. Eid')+'"></label>'+
      '<button class="btn btn-primary btn-sm" onclick="dsqRange()">＋ '+Lb('সময়সীমা যোগ','Add range')+'</button>'+
      '<span class="dsq-q"><button type="button" class="dsq-chip" onclick="dsqQuick(\'fri\')">'+Lb('পরের শুক্রবার','Next Friday')+'</button><button type="button" class="dsq-chip" onclick="dsqQuick(\'we\')">'+Lb('শুক্র-শনি','Fri–Sat')+'</button></span>'+
      '<small>'+Lb('বাঁদিকের তারিখটি “শুরু”, ডানের টি “শেষ”। শুধু একদিন হলে শেষ ফাঁকা রাখুন।','Left date is the start, right is the end. Leave end empty for one day.')+'</small>';
    row.appendChild(x);
    if(offs().some(function(k){return k<dk(0);}))x.insertAdjacentHTML('beforeend','<button type="button" class="dsq-chip" onclick="dsqClearPast()">🧹 '+Lb('পুরোনো ছুটি মুছুন','Clear past dates')+'</button>');
  }

  var o=pg.render;
  pg.render=function(box){
    var r=o.apply(this,arguments);
    try{
      var old=box.querySelector('#dsqBox');if(old)old.remove();
      var late=box.querySelector('.dx5-late');if(late)late.remove();
      var host=box.querySelector('.dx5-kp'),w=resolver();
      if(host&&host.parentNode)host.parentNode.insertBefore(w,host.nextSibling);else box.insertBefore(w,box.firstChild);
      holidays(box);
    }catch(e){console.error(e);}
    return r;
  };
})();
