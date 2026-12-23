/* v305: coupon centre (min order, bulk), offer subscribers (add/import, opt-out, bulk, coupon message), combos (duplicate, end date, trend) */
(function(){
  'use strict';
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return typeof _asBn==='function'&&!EN()?_asBn(v):String(v);};
  var page=function(id){return (typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id===id;});};
  var wrap=function(id,fn){var p=page(id);if(!p)return;var o=p.render;p.render=function(box){var r=o.apply(this,arguments);try{fn(box);}catch(e){console.error(e);}return r;};};
  var cps=function(){return DB.settings.coupons||(DB.settings.coupons=[]);};

  /* ═════════ COUPONS ═════════ */
  /* min-order field in the coupon form */
  var ocm=window.openCouponModal;
  if(typeof ocm==='function')window.openCouponModal=function(idx){
    var r=ocm.apply(this,arguments);
    try{
      var c=idx!=null?cps()[idx]:{},g=document.getElementById('cp_exp'),host=g&&g.closest('.form-group');
      if(host&&!document.getElementById('cp_min'))host.insertAdjacentHTML('afterend','<div class="form-group"><label for="cp_min">'+Lb('ন্যূনতম অর্ডার ৳ (০ = শর্ত নেই)','Minimum order ৳ (0 = none)')+'</label><input id="cp_min" type="number" min="0" value="'+(+(c&&c.min)||0)+'"></div>');
    }catch(e){console.error(e);}
    return r;
  };
  var scm=window.saveCoupon;
  if(typeof scm==='function')window.saveCoupon=function(){
    var code=((document.getElementById('cp_code')||{}).value||'').trim().toUpperCase(),mn=Math.max(0,Math.floor(+((document.getElementById('cp_min')||{}).value)||0));
    var r=scm.apply(this,arguments);
    try{var c=cps().find(function(x){return x.code===code;});if(c){if(mn>0)c.min=mn;else delete c.min;save(KEYS.settings,DB.settings);}}catch(e){console.error(e);}
    return r;
  };
  /* POS: refuse / drop a coupon when the bill is below its minimum */
  var posSub=function(){try{return posBill.reduce(function(s,i){return s+i.price*i.qty;},0);}catch(e){return 0;}};
  var oac=window.applyCoupon;
  if(typeof oac==='function')window.applyCoupon=function(){
    var code=((document.getElementById('couponInput')||{}).value||'').trim().toUpperCase(),c=cps().find(function(x){return x.code===code;});
    if(c&&c.min>0&&posSub()<c.min){var m=document.getElementById('couponMsg');if(m){m.textContent='❌ '+Lb('কমপক্ষে '+fmt(c.min)+' এর বিল হলে এই কুপন চলবে','Needs a bill of at least '+fmt(c.min)+' for this coupon');m.style.color='var(--danger)';}window._appliedCoupon=null;try{updatePosTotals();}catch(e){}return;}
    return oac.apply(this,arguments);
  };
  var oup=window.updatePosTotals;
  if(typeof oup==='function')window.updatePosTotals=function(){
    var c=window._appliedCoupon;
    if(c&&c.min>0&&posSub()<c.min){window._appliedCoupon=null;var m=document.getElementById('couponMsg');if(m){m.textContent='⚠️ '+Lb('বিল ৳'+c.min+' এর নিচে — কুপন সরানো হয়েছে','Bill is below ৳'+c.min+' — coupon removed');m.style.color='var(--warning)';}}
    return oup.apply(this,arguments);
  };
  /* storefront: _spCalc knows the subtotal */
  var osc=window._spCalc,spSub=null;
  if(typeof osc==='function')window._spCalc=function(sub){spSub=sub;return osc.apply(this,arguments);};
  var ospc=window._spCoupon;
  if(typeof ospc==='function')window._spCoupon=function(){
    var r=ospc.apply(this,arguments);
    try{if(r&&!r.err&&r.min>0&&spSub!=null&&spSub<r.min)return {err:Lb('কমপক্ষে '+fmt(r.min)+' এর কেনাকাটায় এই কুপন চলবে','This coupon needs at least '+fmt(r.min)+' in your cart')};}catch(e){}
    return r;
  };
  /* bulk actions on the coupon list */
  var SC={};
  var cpBar=function(){
    var b=document.getElementById('cpqBar'),n=Object.keys(SC).length;if(!n){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='cpqBar';b.className='ofq-bar';document.body.appendChild(b);}
    b.innerHTML='<b>'+Lb(N(n)+'টি বাছাই',n+' selected')+'</b><button class="btn btn-ghost btn-sm" onclick="cpqDo(\'on\')">▶️ '+Lb('চালু','On')+'</button><button class="btn btn-ghost btn-sm" onclick="cpqDo(\'off\')">⏸️ '+Lb('বন্ধ','Off')+'</button><button class="btn btn-ghost btn-sm" onclick="cpqDo(\'ext\')">📅 +৩০</button><button class="btn btn-ghost btn-sm" onclick="cpqDo(\'copy\')">📋 '+Lb('কোড কপি','Copy codes')+'</button><button class="btn btn-ghost btn-sm" onclick="cpqDo(\'del\')">🗑</button><button class="btn btn-ghost btn-sm" onclick="cpqClear()">✕</button>';
  };
  window.cpqSel=function(code,on){if(on)SC[code]=1;else delete SC[code];cpBar();};
  window.cpqClear=function(){SC={};cpBar();asRender('coupons');};
  window.cpqDo=function(a){
    var codes=Object.keys(SC),L=cps(),sel=L.filter(function(c){return SC[c.code];});if(!sel.length)return;
    if(a==='copy'){var t=sel.map(function(c){return c.code;}).join('\n');try{navigator.clipboard.writeText(t).then(function(){toast(Lb('কোড কপি হয়েছে ✅','Codes copied ✅'),'success');},function(){toast(t,'info');});}catch(e){toast(t,'info');}return;}
    if(a==='del'){confirm2(Lb(N(sel.length)+'টি কুপন মুছবেন?','Delete '+sel.length+' coupons?'),function(){DB.settings.coupons=L.filter(function(c){return !SC[c.code];});save(KEYS.settings,DB.settings);SC={};cpBar();toast(Lb('মুছে ফেলা হয়েছে','Deleted'),'warn');asRender('coupons');},Lb('মুছুন','Delete'),'btn-danger');return;}
    sel.forEach(function(c){
      if(a==='on')delete c.off;else if(a==='off')c.off=true;
      else if(a==='ext'){var b=c.expiry&&new Date(c.expiry)>new Date()?new Date(c.expiry):new Date();b.setDate(b.getDate()+30);c.expiry=localDate(b);}
    });
    save(KEYS.settings,DB.settings);toast(Lb('হয়েছে ✅','Done ✅'),'success');SC={};cpBar();asRender('coupons');
  };
  wrap('coupons',function(box){
    var L=cps();
    box.querySelectorAll('table.as-tbl tbody tr').forEach(function(tr){
      var codeEl=tr.querySelector('.as-code'),code=codeEl&&codeEl.textContent.trim(),c=L.find(function(x){return x.code===code;});if(!c||tr.dataset.cpq)return;tr.dataset.cpq='1';
      codeEl.insertAdjacentHTML('beforebegin','<input type="checkbox" class="ofq-ck" aria-label="'+Lb('বাছাই','Select')+'" '+(SC[code]?'checked ':'')+'onchange="cpqSel(\''+E(code)+'\',this.checked)"> ');
      if(c.min>0)codeEl.parentNode.insertAdjacentHTML('beforeend','<div class="ofq-min" data-no-i18n>🛒 '+Lb('ন্যূনতম ','Min ')+E(fmt(c.min).replace(/\.\d+$/,''))+'</div>');
    });
    cpBar();
  });

  /* ═════════ OFFER SUBSCRIBERS ═════════ */
  var SK='ss_offer_subs',OK='ss_ofq_out';
  var subs=function(){try{return JSON.parse(localStorage.getItem(SK)||'[]')||[];}catch(e){return [];}};
  var setSubs=function(a){try{localStorage.setItem(SK,JSON.stringify(a));}catch(e){}};
  var outs=function(){try{return JSON.parse(localStorage.getItem(OK)||'[]')||[];}catch(e){return [];}};
  var setOuts=function(a){try{localStorage.setItem(OK,JSON.stringify(a));}catch(e){}};
  var normPh=function(s){var m=String(s||'').replace(/\D/g,'').match(/(?:88)?(01[3-9]\d{8})$/);return m?m[1]:null;};
  var SS={};
  /* people who opted out cannot re-subscribe from the footer */
  var fsub=window.ft8Sub;
  if(typeof fsub==='function')window.ft8Sub=function(e){
    try{var m=normPh((document.getElementById('ft8P')||{}).value);if(m&&outs().some(function(x){return x.phone===m;})){e.preventDefault();toast(Lb('এই নম্বরটি আগে সাবস্ক্রিপশন বন্ধ করেছে। দোকানে যোগাযোগ করুন।','This number opted out earlier. Please contact the shop.'),'info');return;}}catch(x){}
    return fsub.apply(this,arguments);
  };
  window.osqAdd=function(){
    openModal('➕ '+Lb('নম্বর যোগ করুন','Add numbers'),'<p style="margin:0 0 8px;color:var(--text2)">'+Lb('এক বা একাধিক নম্বর লিখুন (প্রতি লাইনে বা কমা দিয়ে)। ভুল ও আগে থাকা নম্বর বাদ যাবে।','One or many numbers (one per line or comma-separated). Invalid and existing ones are skipped.')+'</p><textarea id="osqT" rows="6" style="width:100%" placeholder="01XXXXXXXXX"></textarea><div id="osqP" class="ofq-pv"></div>',
      '<button class="btn btn-primary" onclick="osqAddGo()">'+Lb('যোগ করুন','Add')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
    var t=document.getElementById('osqT');if(t)t.addEventListener('input',function(){var r=osqParse(t.value);document.getElementById('osqP').innerHTML='✅ '+N(r.ok.length)+' · 🔁 '+N(r.dup.length)+' · ❌ '+N(r.bad.length)+' <small>('+Lb('নতুন · আগে আছে · ভুল','new · existing · invalid')+')</small>';});
  };
  function osqParse(txt){
    var have={},o=outs().map(function(x){return x.phone;});subs().forEach(function(x){have[x.phone]=1;});
    var seen={},ok=[],dup=[],bad=[];
    String(txt||'').split(/[\n,;\s]+/).filter(Boolean).forEach(function(tok){var p=normPh(tok);if(!p){bad.push(tok);return;}if(have[p]||seen[p]||o.indexOf(p)>=0){dup.push(p);return;}seen[p]=1;ok.push(p);});
    return {ok:ok,dup:dup,bad:bad};
  }
  window.osqAddGo=function(){
    var r=osqParse(document.getElementById('osqT').value);if(!r.ok.length){toast(Lb('যোগ করার মতো নতুন নম্বর নেই','No new valid numbers'),'warn');return;}
    var a=subs(),now=new Date().toISOString();r.ok.forEach(function(p){a.push({phone:p,at:now,src:'manual'});});setSubs(a);closeModal();
    toast(Lb(N(r.ok.length)+'টি নম্বর যোগ হয়েছে ✅',r.ok.length+' numbers added ✅'),'success');asRender('offersubs');
  };
  window.osqSel=function(p,on){if(on)SS[p]=1;else delete SS[p];sBar();};
  window.osqClear=function(){SS={};asRender('offersubs');};
  window.osqAll=function(on){document.querySelectorAll('#as-offersubs .ofy-row').forEach(function(r){if(r.style.display==='none')return;var m=(r.innerText.match(/01[3-9]\d{8}/)||[])[0];if(m){if(on)SS[m]=1;else delete SS[m];var c=r.querySelector('.ofq-ck');if(c)c.checked=!!on;}});sBar();};
  window.osqDo=function(a){
    var ph=Object.keys(SS);if(!ph.length)return;
    if(a==='copy'){var t=ph.join('\n');try{navigator.clipboard.writeText(t).then(function(){toast(Lb('নম্বর কপি হয়েছে ✅','Numbers copied ✅'),'success');},function(){toast(t,'info');});}catch(e){toast(t,'info');}return;}
    if(a==='del'){confirm2(Lb(N(ph.length)+'টি নম্বর মুছবেন?','Delete '+ph.length+' numbers?'),function(){setSubs(subs().filter(function(x){return !SS[x.phone];}));SS={};sBar();asRender('offersubs');},Lb('মুছুন','Delete'),'btn-danger');return;}
    if(a==='out'){confirm2(Lb(N(ph.length)+'টি নম্বর "সাবস্ক্রিপশন বন্ধ" তালিকায় যাবে — আর বার্তা যাবে না, নিজে থেকে আবার যোগও দিতে পারবে না।','Move '+ph.length+' numbers to the opt-out list — no more messages and they cannot re-subscribe.'),function(){
      var o=outs(),now=new Date().toISOString();ph.forEach(function(p){if(!o.some(function(x){return x.phone===p;}))o.push({phone:p,at:now});});setOuts(o);setSubs(subs().filter(function(x){return !SS[x.phone];}));SS={};sBar();asRender('offersubs');
    },Lb('বন্ধ করুন','Opt out'),'btn-primary');return;}
    if(a==='cpn')osqCoupon();
  };
  function sBar(){
    var b=document.getElementById('osqBar'),n=Object.keys(SS).length;if(!n){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='osqBar';b.className='ofq-bar';document.body.appendChild(b);}
    b.innerHTML='<b>'+Lb(N(n)+'টি বাছাই',n+' selected')+'</b><button class="btn btn-primary btn-sm" onclick="osqDo(\'cpn\')">🎟️ '+Lb('কুপনসহ বার্তা','Send coupon')+'</button><button class="btn btn-ghost btn-sm" onclick="osqDo(\'copy\')">📋</button><button class="btn btn-ghost btn-sm" onclick="osqDo(\'out\')">🚫 '+Lb('বন্ধ','Opt out')+'</button><button class="btn btn-ghost btn-sm" onclick="osqDo(\'del\')">🗑</button><button class="btn btn-ghost btn-sm" onclick="osqClear()">✕</button>';
  }
  var Q={list:[],i:0};
  function osqCoupon(){
    var live=cps().filter(function(c){return !c.off&&!(c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())&&!(c.limit>0&&(c.used||0)>=c.limit);});
    if(!live.length){toast(Lb('চালু কোনো কুপন নেই — আগে কুপন কেন্দ্রে বানান','No live coupon — create one in the coupon centre first'),'warn');return;}
    openModal('🎟️ '+Lb('কুপনসহ বার্তা পাঠান','Send a coupon message'),'<div class="form-group"><label for="osqC">'+Lb('কুপন','Coupon')+'</label><select id="osqC">'+live.map(function(c){return '<option value="'+E(c.code)+'">'+E(c.code)+' — '+(c.type==='pct'?c.value+'%':'৳'+c.value)+(c.min>0?' ('+Lb('ন্যূনতম ৳','min ৳')+c.min+')':'')+'</option>';}).join('')+'</select></div><p style="color:var(--text2);font-size:13px">'+Lb(N(Object.keys(SS).length)+' জনকে একে একে WhatsApp-এ পাঠানো হবে',Object.keys(SS).length+' people, one by one on WhatsApp')+'</p>',
      '<button class="btn btn-primary" onclick="osqCStart()">'+Lb('শুরু করুন','Start')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  }
  function cMsg(code){
    var c=cps().find(function(x){return x.code===code;})||{},shop=(DB.settings&&DB.settings.name)||'';
    return '🎁 *'+shop+'*\n'+Lb('আপনার জন্য বিশেষ ছাড়! কুপন কোড: ','A special discount for you! Coupon code: ')+'*'+code+'* — '+(c.type==='pct'?c.value+'%':'৳'+c.value)+Lb(' ছাড়',' off')+(c.min>0?Lb(' (ন্যূনতম ৳'+c.min+' কেনাকাটায়)',' (min ৳'+c.min+')'):'')+(c.expiry?Lb('। মেয়াদ: ','. Valid until ')+c.expiry:'');
  }
  window.osqCStart=function(){Q={list:Object.keys(SS),i:0,code:document.getElementById('osqC').value};osqCStep();};
  function osqCStep(){
    if(Q.i>=Q.list.length){closeModal();SS={};sBar();toast(Lb('সবাইকে পাঠানো হয়েছে ✅','All sent ✅'),'success');asRender('offersubs');return;}
    openModal('🎟️ '+(Q.i+1)+' / '+Q.list.length,'<p style="font-size:18px;margin:0 0 8px" data-no-i18n>'+E(Q.list[Q.i])+'</p><pre class="ofq-pre" data-no-i18n>'+E(cMsg(Q.code))+'</pre>',
      '<button class="btn btn-primary" onclick="osqCSend()">💬 '+Lb('পাঠান','Send')+'</button><button class="btn btn-ghost" onclick="osqCSkip()">'+Lb('বাদ দিন','Skip')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  }
  window.osqCSend=function(){var p=Q.list[Q.i];window.open('https://wa.me/'+waNumber(p)+'?text='+encodeURIComponent(cMsg(Q.code)),'_blank','noopener');try{var S=JSON.parse(localStorage.getItem('ss_offersub_sent')||'{}');S[p]=new Date().toISOString();localStorage.setItem('ss_offersub_sent',JSON.stringify(S));}catch(e){}Q.i++;osqCStep();};
  window.osqCSkip=function(){Q.i++;osqCStep();};
  window.osqOutList=function(){
    var o=outs();
    openModal('🚫 '+Lb('সাবস্ক্রিপশন বন্ধ করা নম্বর','Opted-out numbers'),o.length?o.map(function(x,i){return '<div class="ofq-ol"><span data-no-i18n>'+E(x.phone)+' <small>'+E(String(x.at).slice(0,10))+'</small></span><button class="btn btn-ghost btn-sm" onclick="osqBack('+i+')">↩ '+Lb('ফিরিয়ে আনুন','Restore')+'</button></div>';}).join(''):'<p style="color:var(--text2)">'+Lb('কেউ নেই','Nobody')+'</p>','<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
  window.osqBack=function(i){var o=outs(),x=o.splice(i,1)[0];setOuts(o);if(x){var a=subs();a.push({phone:x.phone,at:new Date().toISOString(),src:'restored'});setSubs(a);}osqOutList();asRender('offersubs');};
  wrap('offersubs',function(box){
    if(!box.querySelector('#osqTools')){
      var o=outs(),tl=document.createElement('div');tl.id='osqTools';tl.className='ofq-tools';
      tl.innerHTML='<button class="btn btn-primary btn-sm" onclick="osqAdd()">➕ '+Lb('নম্বর যোগ','Add numbers')+'</button><button class="btn btn-ghost btn-sm" onclick="osqAll(true)">☑ '+Lb('সব বাছুন','Select all')+'</button>'+(o.length?'<button class="btn btn-ghost btn-sm" onclick="osqOutList()">🚫 '+Lb('বন্ধ করা','Opted out')+' ('+N(o.length)+')</button>':'');
      var an=box.querySelector('.ofy-hero')||box.firstChild;if(an)an.insertAdjacentElement(box.querySelector('.ofy-hero')?'afterend':'beforebegin',tl);
    }
    box.querySelectorAll('.ofy-row').forEach(function(r){
      if(r.dataset.osq)return;r.dataset.osq='1';var m=(r.innerText.match(/01[3-9]\d{8}/)||[])[0];if(!m)return;
      r.insertAdjacentHTML('afterbegin','<input type="checkbox" class="ofq-ck" aria-label="'+Lb('বাছাই','Select')+'" '+(SS[m]?'checked ':'')+'onchange="osqSel(\''+m+'\',this.checked)">');
    });
    sBar();
  });

  /* ═════════ COMBOS ═════════ */
  var bdl=function(){return DB.settings.bundles||(DB.settings.bundles=[]);};
  function expire(){
    var t=localDate(new Date()),ch=false;
    bdl().forEach(function(b){if(b.until&&b.until<t&&b.active!==false){b.active=false;b.autoOff=true;ch=true;}});
    if(ch){save(KEYS.settings,DB.settings);}return ch;
  }
  window.cbqDup=function(i){
    var b=bdl()[i];if(!b)return;
    var c=JSON.parse(JSON.stringify(b));c.name=b.name+Lb(' (কপি)',' (copy)');c.active=false;delete c.until;delete c.autoOff;
    bdl().push(c);save(KEYS.settings,DB.settings);toast(Lb('কপি তৈরি হয়েছে (বন্ধ অবস্থায়)','Copy created (inactive)'),'success');asRender('combos');
  };
  window.cbqUntil=function(i){
    var b=bdl()[i];if(!b)return;
    openModal('🗓️ '+Lb('অফারের শেষ তারিখ','Offer end date'),'<p style="margin:0 0 8px;color:var(--text2)">'+Lb('এই তারিখের পর কম্বোটি নিজে থেকে বন্ধ হয়ে যাবে। ফাঁকা রাখলে চলতেই থাকবে।','The combo switches off by itself after this date. Leave blank to keep it running.')+'</p><input type="date" id="cbqU" value="'+E(b.until||'')+'" min="'+localDate(new Date())+'" style="width:100%">',
      '<button class="btn btn-primary" onclick="cbqUntilGo('+i+')">'+Lb('সেভ','Save')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  };
  window.cbqUntilGo=function(i){
    var v=document.getElementById('cbqU').value,b=bdl()[i];if(!b)return;
    if(v){b.until=v;if(b.autoOff&&v>=localDate(new Date())){b.active=true;delete b.autoOff;}}else{delete b.until;}
    save(KEYS.settings,DB.settings);closeModal();toast(Lb('সেভ হয়েছে ✅','Saved ✅'),'success');asRender('combos');
  };
  function trend(name){
    var d={},now=new Date();now.setHours(0,0,0,0);
    (DB.sales||[]).forEach(function(s){if(s.status==='Cancelled'||s.status==='Returned')return;var t=new Date(s.time||s.date);if(isNaN(t))return;var k=localDate(t);(s.items||[]).forEach(function(it){if((it.name||'')===name+' (বান্ডেল)')d[k]=(d[k]||0)+(+it.qty||0);});});
    var out=[];for(var i=29;i>=0;i--)out.push(d[localDate(new Date(now.getTime()-i*864e5))]||0);return out;
  }
  wrap('combos',function(box){
    if(expire()){return asRender('combos');}
    var cards=box.querySelectorAll('.po-card'),B=bdl();
    cards.forEach(function(c,i){
      var b=B[i];if(!b||c.dataset.cbq)return;c.dataset.cbq='1';
      var t=trend(b.name),tot=t.reduce(function(a,v){return a+v;},0),mx=Math.max(1,Math.max.apply(null,t));
      var hint=b.until?'<span class="cbq-u'+(b.until<localDate(new Date(Date.now()+3*864e5))?' w':'')+'" data-no-i18n>🗓️ '+Lb('শেষ ','Ends ')+E(b.until)+'</span>':(b.autoOff?'<span class="cbq-u w">'+Lb('মেয়াদ শেষে বন্ধ','Switched off (ended)')+'</span>':'');
      var dead=b.active!==false&&tot===0?'<span class="cbq-u w">'+Lb('৩০ দিনে বিক্রি নেই','No sales in 30 days')+'</span>':'';
      var h='<div class="cbq-tr"><div class="cbq-sp" role="img" aria-label="'+Lb('৩০ দিনের বিক্রি','30-day sales')+'">'+t.map(function(v){return '<i style="height:'+(v?Math.max(12,Math.round(v/mx*100)):4)+'%"'+(v?'':' class="z"')+'></i>';}).join('')+'</div><span data-no-i18n>'+N(tot)+Lb(' সেট / ৩০ দিন',' sets / 30 d')+'</span>'+hint+dead+'</div>';
      var act=c.querySelector('.as-act');
      c.insertAdjacentHTML('beforeend',h);
      if(act)act.insertAdjacentHTML('afterbegin','<button class="btn btn-ghost btn-sm" onclick="cbqDup('+i+')">⧉ '+Lb('কপি','Copy')+'</button><button class="btn btn-ghost btn-sm" onclick="cbqUntil('+i+')">🗓️ '+Lb('মেয়াদ','End date')+'</button>');
    });
  });
  try{expire();}catch(e){}
  window.addEventListener('load',function(){setTimeout(function(){try{expire();}catch(e){}},800);});
  var sp=window.showPage;if(typeof sp==='function')window.showPage=function(){['cpqBar','osqBar'].forEach(function(i){var b=document.getElementById(i);if(b)b.remove();});SC={};SS={};return sp.apply(this,arguments);};
})();
