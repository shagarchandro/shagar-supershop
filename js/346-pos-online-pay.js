// v325 — POS online payment flow: method animation, card/wallet step, PIN pad, processing, success alert.
// Counter-side confirmation only (no real gateway): the PIN is never stored or checked, only a reference is saved on the sale.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var M={
    Card:{ic:'💳',c:'#2563eb',bn:'কার্ড',en:'Card',kind:'card'},
    bKash:{ic:'📱',c:'#e2136e',bn:'bKash',en:'bKash',kind:'wallet'},
    Nagad:{ic:'🟠',c:'#f6921e',bn:'Nagad',en:'Nagad',kind:'wallet'},
    Rocket:{ic:'🟣',c:'#8c3494',bn:'Rocket',en:'Rocket',kind:'wallet'}
  };
  var LSK='ss_pay_flow';
  function enabled(){try{return localStorage.getItem(LSK)!=='0';}catch(e){return true;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function total(){var t=document.getElementById('posTotal');return t?(parseFloat(String(t.textContent).replace(/[^\d.]/g,''))||0):0;}
  function money(n){try{return fmt(n);}catch(e){return '৳'+(+n).toFixed(2);}}
  var ac=null;
  function tone(seq){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var t=ac.currentTime;seq.forEach(function(s,i){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=s[0];g.gain.setValueAtTime(.001,t+i*.12);g.gain.exponentialRampToValueAtTime(.12,t+i*.12+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+s[1]);o.connect(g);g.connect(ac.destination);o.start(t+i*.12);o.stop(t+i*.12+s[1]+.02);});}catch(e){}}

  // ── inline animated hint under the payment buttons ──
  function hint(method){
    var h=document.getElementById('pyqHint'),box=document.getElementById('posPayment');
    if(!box)return;
    if(!h){h=document.createElement('div');h.id='pyqHint';var anchor=box;anchor.parentNode.insertBefore(h,anchor.nextSibling);}
    var m=M[method];
    if(!m||!enabled()){h.style.display='none';h.innerHTML='';return;}
    h.style.display='flex';h.style.setProperty('--pc',m.c);
    h.innerHTML='<div class="pyq-ico '+(m.kind==='card'?'card':'wal')+'"><span>'+m.ic+'</span><i></i><i></i></div><div class="pyq-txt"><b>'+esc(en()?m.en:m.bn)+' '+L('পেমেন্ট','payment')+'</b><small>'+(m.kind==='card'?L('বিল করার সময় কার্ড ও পিন নিশ্চিত করা হবে','Card and PIN will be confirmed at billing'):L('বিল করার সময় নম্বর ও পিন নিশ্চিত করা হবে','Number and PIN will be confirmed at billing'))+'</small></div>';
  }
  var os=window.selectPayment;
  if(typeof os==='function')window.selectPayment=function(method,btn){
    var r=os.apply(this,arguments);
    try{
      hint(method);
      if(M[method]&&btn&&enabled()){btn.classList.remove('pyq-pop');void btn.offsetWidth;btn.classList.add('pyq-pop');}
      window._pxOK=null;
    }catch(e){console.error(e);}
    return r;
  };

  // ── modal flow ──
  var S=null;
  function close(){var o=document.getElementById('pyqOv');if(o)o.remove();document.removeEventListener('keydown',onKey,true);S=null;}
  function onKey(e){
    if(!S)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.step!=='proc'&&S.step!=='ok')close();return;}
    if(S.step!=='pin')return;
    var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
    if(/^\d$/.test(e.key)){e.preventDefault();pinKey(e.key);}
    else if(e.key==='Backspace'){e.preventDefault();pinKey('<');}
    else if(e.key==='Enter'){e.preventDefault();pinOk();}
  }
  function shell(){
    var m=M[S.method];
    var o=document.getElementById('pyqOv');
    if(!o){o=document.createElement('div');o.id='pyqOv';o.className='pyq-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);
      o.addEventListener('click',function(e){if(e.target===o&&S&&S.step!=='proc'&&S.step!=='ok')close();});}
    o.style.setProperty('--pc',m.c);
    return o;
  }
  function head(){
    var m=M[S.method];
    return '<div class="pyq-hd"><div class="pyq-badge">'+m.ic+' '+esc(en()?m.en:m.bn)+'</div><div class="pyq-amt" data-no-i18n>'+money(S.amount)+'</div><small>'+L('পরিশোধযোগ্য মোট','Amount to pay')+'</small></div>';
  }
  function stepStart(){
    S.step='start';var m=M[S.method],o=shell(),card=m.kind==='card';
    var ph=(document.getElementById('posCustPhone')||{value:''}).value.replace(/\D/g,'');
    var body=card?
      '<div class="pyq-scene"><div class="pyq-card"><div class="pyq-chip"></div><div class="pyq-cn">•••• •••• •••• <span id="pyqL4v">0000</span></div><div class="pyq-cb"><span>'+L('কার্ডধারী','CARD HOLDER')+'</span><b id="pyqBrand">VISA</b></div></div><div class="pyq-term"><div class="pyq-scr"></div><div class="pyq-waves"><i></i><i></i><i></i></div></div></div>'+
      '<p class="pyq-msg">'+L('কার্ড মেশিনে ট্যাপ করুন বা ঢোকান, তারপর কার্ডের শেষ ৪ সংখ্যা লিখুন','Tap or insert the card, then enter its last 4 digits')+'</p>'+
      '<div class="pyq-row"><label>'+L('কার্ডের শেষ ৪ সংখ্যা','Last 4 digits')+'<input id="pyqL4" inputmode="numeric" maxlength="4" placeholder="1234" autocomplete="off" data-no-i18n></label><label>'+L('কার্ড ধরন','Card type')+'<select id="pyqBr"><option>VISA</option><option>MasterCard</option><option>Nexus</option><option>Amex</option><option>Other</option></select></label></div>':
      '<div class="pyq-scene"><div class="pyq-phone"><div class="pyq-pb"><span class="pyq-logo">'+m.ic+'</span><b>'+esc(en()?m.en:m.bn)+'</b></div><div class="pyq-pl"></div><div class="pyq-pl s"></div><div class="pyq-pbtn">'+L('নিশ্চিত','Confirm')+'</div></div><div class="pyq-rip"><i></i><i></i><i></i></div></div>'+
      '<p class="pyq-msg">'+L('গ্রাহকের '+m.bn+' নম্বর দিন। রিকোয়েস্ট ফোনে যাবে।','Enter the customer\'s '+m.en+' number. A request goes to their phone.')+'</p>'+
      '<div class="pyq-row"><label>'+L('মোবাইল নম্বর','Mobile number')+'<input id="pyqPh" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="'+(/^01\d{9}$/.test(ph)?ph:'')+'" autocomplete="off" data-no-i18n></label></div>';
    o.innerHTML='<div class="pyq-box">'+head()+body+'<div class="pyq-err" id="pyqErr"></div><div class="pyq-ft"><button class="pyq-b2" id="pyqCancel">'+L('বাতিল','Cancel')+'</button><button class="pyq-b1" id="pyqNext">'+L('পিনে যান','Continue to PIN')+'</button></div></div>';
    document.getElementById('pyqCancel').onclick=close;
    document.getElementById('pyqNext').onclick=function(){
      var er=document.getElementById('pyqErr');
      if(card){var v=document.getElementById('pyqL4').value.trim();if(!/^\d{4}$/.test(v)){er.textContent=L('কার্ডের শেষ ৪ সংখ্যা দিন','Enter the last 4 digits of the card');return;}S.ref=v;S.brand=document.getElementById('pyqBr').value;}
      else{var p=document.getElementById('pyqPh').value.trim();if(!/^01\d{9}$/.test(p)){er.textContent=L('সঠিক ১১ সংখ্যার নম্বর দিন (01XXXXXXXXX)','Enter a valid 11-digit number (01XXXXXXXXX)');return;}S.ref=p;}
      stepPin();
    };
    if(card){var i=document.getElementById('pyqL4');i.oninput=function(){this.value=this.value.replace(/\D/g,'').slice(0,4);var s=document.getElementById('pyqL4v');if(s)s.textContent=(this.value+'0000').slice(0,4);};
      document.getElementById('pyqBr').onchange=function(){var b=document.getElementById('pyqBrand');if(b)b.textContent=this.value.toUpperCase();};setTimeout(function(){i.focus();},350);}
    else setTimeout(function(){var i=document.getElementById('pyqPh');if(i)i.focus();},350);
  }
  function dots(){var h='';for(var i=0;i<6;i++)h+='<i class="'+(i<S.pin.length?'on':'')+'"></i>';return h;}
  function stepPin(){
    S.step='pin';S.pin='';S.tries=S.tries||0;var o=shell(),m=M[S.method];
    var keys=['1','2','3','4','5','6','7','8','9','C','0','<'];
    o.innerHTML='<div class="pyq-box">'+head()+'<div class="pyq-who">'+(m.kind==='card'?'💳 •••• '+esc(S.ref):'📱 '+esc(S.ref))+'</div><p class="pyq-msg">'+L('গ্রাহক এখন তাঁর পিন দিন (৪–৬ সংখ্যা)','Customer: enter your PIN (4–6 digits)')+'</p><div class="pyq-dots" id="pyqDots">'+dots()+'</div><div class="pyq-err" id="pyqErr"></div><div class="pyq-pad">'+keys.map(function(k){return '<button type="button" data-k="'+k+'" aria-label="'+(k==='<'?'backspace':k==='C'?'clear':k)+'">'+(k==='<'?'⌫':k==='C'?'C':k)+'</button>';}).join('')+'</div><div class="pyq-ft"><button class="pyq-b2" id="pyqBack">'+L('পেছনে','Back')+'</button><button class="pyq-b1" id="pyqOk" disabled>'+L('পেমেন্ট নিশ্চিত করুন','Confirm payment')+'</button></div><small class="pyq-note">🔒 '+L('পিন সংরক্ষণ বা যাচাই করা হয় না','The PIN is neither saved nor checked here')+'</small></div>';
    o.querySelectorAll('.pyq-pad button').forEach(function(b){b.onclick=function(){pinKey(b.getAttribute('data-k'));};});
    document.getElementById('pyqBack').onclick=stepStart;
    document.getElementById('pyqOk').onclick=pinOk;
  }
  function pinKey(k){
    if(!S||S.step!=='pin')return;
    if(k==='<')S.pin=S.pin.slice(0,-1);else if(k==='C')S.pin='';else if(S.pin.length<6)S.pin+=k;
    var d=document.getElementById('pyqDots');if(d)d.innerHTML=dots();
    var b=document.getElementById('pyqOk');if(b)b.disabled=S.pin.length<4;
    var er=document.getElementById('pyqErr');if(er)er.textContent='';
  }
  function pinOk(){
    if(!S||S.step!=='pin')return;
    if(S.pin.length<4){var er=document.getElementById('pyqErr');if(er)er.textContent=L('পিন কমপক্ষে ৪ সংখ্যার হতে হবে','PIN must be at least 4 digits');return;}
    S.pin='';stepProc();
  }
  function stepProc(){
    S.step='proc';var o=shell(),m=M[S.method];
    o.innerHTML='<div class="pyq-box pyq-center">'+head()+'<div class="pyq-spin"><span>'+m.ic+'</span></div><p class="pyq-msg">'+L('পেমেন্ট যাচাই হচ্ছে…','Verifying payment…')+'</p><div class="pyq-bar"><i></i></div></div>';
    tone([[520,.1]]);
    setTimeout(stepOk,1700);
  }
  function stepOk(){
    if(!S)return;
    S.step='ok';var o=shell(),m=M[S.method];
    var trx=(S.method==='Card'?'CD':S.method.slice(0,2).toUpperCase())+Date.now().toString(36).toUpperCase().slice(-7);
    S.trx=trx;
    window._pxOK={sig:sig(),method:S.method,ref:S.ref,trx:trx,brand:S.brand||''};
    o.innerHTML='<div class="pyq-box pyq-center pyq-okbox">'+head()+'<svg class="pyq-tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg><h3>'+L('পেমেন্ট সফল হয়েছে!','Payment successful!')+'</h3><p class="pyq-msg">'+esc(en()?m.en:m.bn)+' · <span data-no-i18n>'+esc(trx)+'</span></p><div class="pyq-conf"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
    tone([[660,.14],[880,.14],[1320,.28]]);
    try{if(navigator.vibrate)navigator.vibrate([40,30,80]);}catch(e){}
    try{toast('✅ '+L(m.bn+' পেমেন্ট সফল — ','Payment successful — ')+money(S.amount),'success');}catch(e){}
    try{addNotif('✅ '+L('অনলাইন পেমেন্ট সফল','Online payment successful'),esc(m.bn)+' — '+money(S.amount)+' — '+trx,'sale');}catch(e){}
    var cb=S.cb;
    setTimeout(function(){close();try{cb();}catch(e){console.error(e);}},1500);
  }
  function sig(){var b=(typeof posBill!=='undefined'&&posBill)?posBill:[];return (typeof _posPayment!=='undefined'?_posPayment:'')+'|'+total().toFixed(2)+'|'+b.length+'|'+b.reduce(function(s,i){return s+(+i.qty||0);},0);}
  function needs(){
    if(!enabled())return false;
    var meth=typeof _posPayment!=='undefined'?_posPayment:'';
    if(!M[meth])return false;
    if(typeof _splitMode!=='undefined'&&_splitMode)return false;
    if(typeof posBill==='undefined'||!posBill||!posBill.length)return false;
    var ok=window._pxOK;if(ok&&ok.sig===sig())return false;
    return true;
  }
  window.posOnlinePay=function(cb){
    close();
    S={method:_posPayment,amount:total(),cb:cb,step:'start',pin:'',ref:'',brand:''};
    document.addEventListener('keydown',onKey,true);
    stepStart();
  };
  // gate every "make the bill" button
  ['generateBill','generateBillNoPrint','generateBillPDF','generateBillA4','generateBillWhatsApp','generateBillThermal58','generateBillThermal80'].forEach(function(n){
    var o=window[n];if(typeof o!=='function')return;
    window[n]=function(){
      var self=this,a=arguments;
      if(needs()){window.posOnlinePay(function(){o.apply(self,a);});return;}
      return o.apply(self,a);
    };
  });
  // save the reference on the sale, then reset
  var ob=window._buildSale;
  if(typeof ob==='function')window._buildSale=function(){
    var s=ob.apply(this,arguments);
    try{var k=window._pxOK;if(s&&k&&M[k.method]&&s.payment===k.method){s.payRef=k.ref;s.payTrx=k.trx;if(k.brand)s.payBrand=k.brand;s.payVerified=true;}}catch(e){console.error(e);}
    return s;
  };
  var oc=window._commitSale;
  if(typeof oc==='function')window._commitSale=function(sale){var r=oc.apply(this,arguments);window._pxOK=null;return r;};

  // on/off switch next to the payment label
  function sw(){
    var lab=document.querySelector('.pos-pay-label');if(!lab)return false;if(document.getElementById('pyqSw'))return true;
    var l=document.createElement('label');l.id='pyqSw';l.className='pyq-sw';l.title=L('অনলাইন পেমেন্টে কার্ড/পিন ধাপ চালু বা বন্ধ','Turn the card/PIN step on or off');
    l.innerHTML='<input type="checkbox" '+(enabled()?'checked':'')+'><span>'+L('পিন ধাপ','PIN step')+'</span>';
    l.querySelector('input').onchange=function(){try{localStorage.setItem(LSK,this.checked?'1':'0');}catch(e){}hint(typeof _posPayment!=='undefined'?_posPayment:'');try{toast(this.checked?L('অনলাইন পেমেন্ট ধাপ চালু','Online payment step on'):L('অনলাইন পেমেন্ট ধাপ বন্ধ','Online payment step off'),'info');}catch(e){}};
    lab.appendChild(l);return true;
  }
  sw();
  var mo=new MutationObserver(function(){if(sw())mo.disconnect();});
  try{mo.observe(document.body,{childList:true,subtree:true});}catch(e){}
  window.addEventListener('load',function(){sw();});
})();
