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
  // ── helpers ──
  function copy(t,msg){var ok=function(){try{toast('📋 '+msg,'success');}catch(e){}};try{navigator.clipboard.writeText(t).then(ok,function(){try{prompt('Copy',t);}catch(e){}});}catch(e){try{prompt('Copy',t);}catch(e2){}}}
  function lastMap(){try{return JSON.parse(localStorage.getItem('ss_pay_last')||'{}')||{};}catch(e){return {};}}
  function custKey(){return String(S&&S.phone!=null?S.phone:(document.getElementById('posCustPhone')||{value:''}).value).replace(/\D/g,'');}
  function pcfg(){try{return JSON.parse(localStorage.getItem('ss_pay_cfg')||'{}')||{};}catch(e){return {};}}
  function trxUsed(t){try{return DB.sales.some(function(x){return x.payTrx===t;})||DB.orders.some(function(x){return x.payTrx===t;});}catch(e){return false;}}
  function qrUrl(t){try{var q=qrcode(0,'M');q.addData(t);q.make();return q.createDataURL(4,0);}catch(e){return '';}}
  function brandOf(n){n=String(n).replace(/\D/g,'');if(/^4/.test(n))return 'VISA';if(/^(5[1-5]|2(2[2-9][0-9]|[3-6]\d\d|7[01]\d|720))/.test(n))return 'MasterCard';if(/^3[47]/.test(n))return 'Amex';if(/^(65|9792|6[0-9]{3}$)/.test(n))return 'Nexus';return '';}
  function luhn(n){n=String(n).replace(/\D/g,'');if(n.length<13)return false;var s=0,d=false;for(var i=n.length-1;i>=0;i--){var x=+n[i];if(d){x*=2;if(x>9)x-=9;}s+=x;d=!d;}return s%10===0;}
  function stepper(n){
    var st=[L('তথ্য','Details'),L('পিন','PIN'),L('নিশ্চিত','Done')];
    return '<ol class="pyq-st" aria-label="'+L('ধাপ','Steps')+'">'+st.map(function(t,i){return '<li class="'+(i<n?'done':i===n?'now':'')+'"><span>'+(i<n?'✓':i+1)+'</span>'+t+'</li>';}).join('')+'</ol>';
  }
  function stepStart(){
    S.step='start';var m=M[S.method],o=shell(),card=m.kind==='card',man=!card&&S.wmode==='manual',mno=String(pcfg()[S.method]||'').trim();
    function tabs(){return '<div class="pyq-tabs"><button type="button" id="pyqT1" class="'+(man?'':'on')+'">📲 '+L('রিকোয়েস্ট পাঠান','Send request')+'</button><button type="button" id="pyqT2" class="'+(man?'on':'')+'">🏪 '+L('দোকানের নম্বরে পাঠিয়েছে','Sent to shop')+'</button></div>';}
    function manualBody(){var q=mno?qrUrl(mno):'';return mno?'<div class="pyq-mno">'+(q?'<img src="'+q+'" alt="QR" width="104" height="104">':'')+'<div><small>'+L('এই নম্বরে Send Money / Payment','Send Money / Payment to')+'</small><b data-no-i18n>'+esc(mno)+'</b><button type="button" id="pyqCp">📋 '+L('কপি','Copy')+'</button></div></div><p class="pyq-msg">'+L('গ্রাহক পাঠানো শেষে যে TrxID পেয়েছেন তা লিখুন','Enter the TrxID the customer received after sending')+'</p><div class="pyq-row"><label>TrxID<input id="pyqTrx" maxlength="14" placeholder="8N7A5B3C2D" autocomplete="off" style="text-transform:uppercase" data-no-i18n></label></div>':'<p class="pyq-msg">'+L('দোকানের '+m.bn+' নম্বর সেট করা নেই। অ্যাডমিন → অনলাইন পেমেন্ট পেজে নম্বর দিন।','The shop '+m.en+' number is not set. Add it under Admin → Online payments.')+'</p>';}
    var ph=String(S.phone!=null?S.phone:(document.getElementById('posCustPhone')||{value:''}).value).replace(/\D/g,'');
    var body=card?
      '<div class="pyq-scene"><div class="pyq-card"><div class="pyq-chip"></div><div class="pyq-cn" id="pyqCn" data-no-i18n>•••• •••• •••• ••••</div><div class="pyq-cb"><span id="pyqEx" data-no-i18n>MM/YY</span><b id="pyqBrand" data-no-i18n>CARD</b></div></div><div class="pyq-term"><div class="pyq-scr"></div><div class="pyq-waves"><i></i><i></i><i></i></div></div></div>'+
      '<p class="pyq-msg">'+L('কার্ড মেশিনে ট্যাপ/ঢোকান, তারপর কার্ডের তথ্য লিখুন','Tap or insert the card, then enter its details')+'</p>'+
      '<div class="pyq-row"><label>'+L('কার্ড নম্বর','Card number')+'<input id="pyqCard" inputmode="numeric" maxlength="23" placeholder="0000 0000 0000 0000" autocomplete="off" data-no-i18n></label></div>'+
      '<div class="pyq-row"><label>'+L('মেয়াদ (MM/YY)','Expiry (MM/YY)')+'<input id="pyqExp" inputmode="numeric" maxlength="5" placeholder="MM/YY" autocomplete="off" data-no-i18n></label></div>':
      tabs()+(man?manualBody():'<div class="pyq-scene"><div class="pyq-phone"><div class="pyq-pb"><span class="pyq-logo">'+m.ic+'</span><b>'+esc(en()?m.en:m.bn)+'</b></div><div class="pyq-pl"></div><div class="pyq-pl s"></div><div class="pyq-pbtn">'+L('নিশ্চিত','Confirm')+'</div></div><div class="pyq-rip"><i></i><i></i><i></i></div></div>'+
      '<p class="pyq-msg">'+L('গ্রাহকের '+m.bn+' নম্বর দিন। রিকোয়েস্ট ফোনে যাবে।','Enter the customer\'s '+m.en+' number. A request goes to their phone.')+'</p>'+
      '<div class="pyq-row"><label>'+L('মোবাইল নম্বর','Mobile number')+'<input id="pyqPh" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="'+(/^01\d{9}$/.test(lastMap()[ph]||'')?lastMap()[ph]:(/^01\d{9}$/.test(ph)?ph:''))+'" autocomplete="off" data-no-i18n></label></div>');
    o.innerHTML='<div class="pyq-box">'+head()+stepper(0)+body+'<div class="pyq-err" id="pyqErr" role="alert"></div><div class="pyq-ft"><button class="pyq-b2" id="pyqCancel">'+L('বাতিল','Cancel')+'</button><button class="pyq-b1" id="pyqNext">'+(card?L('পিনে যান','Continue to PIN'):man?L('পেমেন্ট যাচাই করুন','Verify payment'):L('রিকোয়েস্ট পাঠান','Send request'))+'</button></div></div>';
    document.getElementById('pyqCancel').onclick=close;
    if(!card){document.getElementById('pyqT1').onclick=function(){S.wmode='';stepStart();};document.getElementById('pyqT2').onclick=function(){S.wmode='manual';stepStart();};var cp=document.getElementById('pyqCp');if(cp)cp.onclick=function(){copy(mno,L('নম্বর কপি হয়েছে','Number copied'));};}
    var err=document.getElementById('pyqErr');
    function go(){
      err.textContent='';
      if(card){
        var n=document.getElementById('pyqCard').value.replace(/\D/g,''),e=document.getElementById('pyqExp').value;
        if(!luhn(n)){err.textContent=L('সঠিক কার্ড নম্বর দিন','Enter a valid card number');return;}
        var mm=/^(\d\d)\/(\d\d)$/.exec(e);
        if(!mm||+mm[1]<1||+mm[1]>12||(2000+ +mm[2])*12+ +mm[1]<new Date().getFullYear()*12+new Date().getMonth()+1){err.textContent=L('মেয়াদ সঠিক নয় বা শেষ হয়ে গেছে','Expiry is invalid or the card has expired');return;}
        S.ref=n.slice(-4);S.brand=brandOf(n)||'Other';n=null;stepPin();
      }else if(man){
        var tx=(document.getElementById('pyqTrx')||{value:''}).value.trim().toUpperCase();
        if(!mno){err.textContent=L('দোকানের নম্বর সেট করা নেই','Shop number is not set');return;}
        if(!/^[A-Z0-9]{8,14}$/.test(tx)){err.textContent=L('সঠিক TrxID দিন (৮–১৪ অক্ষর/সংখ্যা)','Enter a valid TrxID (8–14 letters/digits)');return;}
        if(trxUsed(tx)){err.textContent=L('এই TrxID আগেই ব্যবহার হয়েছে','This TrxID was already used');return;}
        S.ref=mno;S.brand='Manual';S.manualTrx=tx;stepProc();
      }else{
        var p=document.getElementById('pyqPh').value.trim();
        if(!/^01\d{9}$/.test(p)){err.textContent=L('সঠিক ১১ সংখ্যার নম্বর দিন (01XXXXXXXXX)','Enter a valid 11-digit number (01XXXXXXXXX)');return;}
        S.ref=p;stepWait();
      }
    }
    document.getElementById('pyqNext').onclick=go;
    if(card){
      var ci=document.getElementById('pyqCard'),ei=document.getElementById('pyqExp');
      ci.oninput=function(){var d=this.value.replace(/\D/g,'').slice(0,19);this.value=d.replace(/(.{4})/g,'$1 ').trim();
        var pad=(d+'••••••••••••••••').slice(0,16).replace(/(.{4})/g,'$1 ').trim();document.getElementById('pyqCn').textContent=pad;
        var b=brandOf(d);document.getElementById('pyqBrand').textContent=(b||'CARD').toUpperCase();};
      ei.oninput=function(){var d=this.value.replace(/\D/g,'').slice(0,4);this.value=d.length>2?d.slice(0,2)+'/'+d.slice(2):d;document.getElementById('pyqEx').textContent=this.value||'MM/YY';};
      setTimeout(function(){ci.focus();},350);
    }else setTimeout(function(){var i=document.getElementById(man?'pyqTrx':'pyqPh');if(i)i.focus();},350);
    o.onkeydown=function(e){if(e.key==='Enter'&&S&&S.step==='start'){e.preventDefault();go();}};
  }
  // wallet: request sent, wait for the customer to approve on their phone
  function stepWait(){
    S.step='wait';var o=shell(),m=M[S.method],left=Math.min(300,Math.max(30,+pcfg().wait||120)),t;
    o.innerHTML='<div class="pyq-box pyq-center">'+head()+stepper(0)+'<div class="pyq-scene"><div class="pyq-phone"><div class="pyq-pb"><span class="pyq-logo">'+m.ic+'</span><b>'+esc(en()?m.en:m.bn)+'</b></div><div class="pyq-pl"></div><div class="pyq-pl s"></div><div class="pyq-pbtn">'+L('নিশ্চিত','Confirm')+'</div></div><div class="pyq-rip"><i></i><i></i><i></i></div></div><p class="pyq-msg"><b data-no-i18n>'+esc(S.ref)+'</b><br>'+L('নম্বরে পেমেন্ট রিকোয়েস্ট পাঠানো হয়েছে। গ্রাহক ফোনে নিশ্চিত করলে নিচের বাটন চাপুন।','A payment request was sent. Press the button once the customer approves it on their phone.')+'</p><div class="pyq-cd"><span id="pyqCd">'+('0'+Math.floor(left/60)).slice(-2)+':'+('0'+left%60).slice(-2)+'</span></div><div class="pyq-ft"><button class="pyq-b2" id="pyqBack">'+L('নম্বর বদলান','Change number')+'</button><button class="pyq-b1" id="pyqAppr">'+L('গ্রাহক নিশ্চিত করেছেন','Customer approved')+'</button></div></div>';
    tone([[600,.1],[760,.1]]);
    var cdE=document.getElementById('pyqCd');if(cdE)cdE.textContent=('0'+Math.floor(left/60)).slice(-2)+':'+('0'+left%60).slice(-2);
    function tick(){var el=document.getElementById('pyqCd');if(!el||!S||S.step!=='wait'){clearInterval(t);return;}left--;el.textContent=('0'+Math.floor(left/60)).slice(-2)+':'+('0'+left%60).slice(-2);
      if(left<=0){clearInterval(t);stepStart();var er=document.getElementById('pyqErr');if(er)er.textContent=L('সময় শেষ। আবার রিকোয়েস্ট পাঠান।','Request timed out. Send it again.');}}
    t=setInterval(tick,1000);
    document.getElementById('pyqBack').onclick=function(){clearInterval(t);stepStart();};
    document.getElementById('pyqAppr').onclick=function(){clearInterval(t);stepPin();};
  }
  function dots(){var h='';for(var i=0;i<6;i++)h+='<i class="'+(i<S.pin.length?'on':'')+'"></i>';return h;}
  function padKeys(){var k=['1','2','3','4','5','6','7','8','9','0'];if(S.shuffle){for(var i=k.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=k[i];k[i]=k[j];k[j]=x;}}return k.slice(0,9).concat(['C',k[9],'<']);}
  function stepPin(){
    S.step='pin';S.pin='';var o=shell(),m=M[S.method];
    var keys=padKeys();
    o.innerHTML='<div class="pyq-box">'+head()+stepper(1)+'<div class="pyq-who" data-no-i18n>'+(m.kind==='card'?'💳 '+esc(S.brand||'')+' •••• '+esc(S.ref):'📱 '+esc(S.ref))+'</div><p class="pyq-msg">'+L('গ্রাহক এখন তাঁর পিন দিন (৪–৬ সংখ্যা)','Customer: enter your PIN (4–6 digits)')+'</p><div class="pyq-dots" id="pyqDots" data-no-i18n>'+dots()+'</div><div class="pyq-err" id="pyqErr" role="alert"></div><div class="pyq-pad">'+keys.map(function(k){return '<button type="button" data-k="'+k+'" aria-label="'+(k==='<'?'backspace':k==='C'?'clear':k)+'">'+(k==='<'?'⌫':k==='C'?'C':k)+'</button>';}).join('')+'</div><button type="button" class="pyq-shuf'+(S.shuffle?' on':'')+'" id="pyqShuf">🔀 '+L('কীপ্যাড এলোমেলো করুন','Shuffle keypad')+'</button><div class="pyq-ft"><button class="pyq-b2" id="pyqBack">'+L('পেছনে','Back')+'</button><button class="pyq-b1" id="pyqOk" disabled>'+L('পেমেন্ট নিশ্চিত করুন','Confirm payment')+'</button></div><small class="pyq-note">🔒 '+L('পিন সংরক্ষণ বা যাচাই করা হয় না','The PIN is neither saved nor checked here')+'</small></div>';
    o.onkeydown=null;
    o.querySelectorAll('.pyq-pad button').forEach(function(b){b.onclick=function(){pinKey(b.getAttribute('data-k'));};});
    document.getElementById('pyqBack').onclick=stepStart;
    document.getElementById('pyqOk').onclick=pinOk;
    document.getElementById('pyqShuf').onclick=function(){S.shuffle=!S.shuffle;stepPin();};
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
    var ph=[L('ব্যাংকের সাথে সংযোগ','Connecting to the bank'),L('পিন যাচাই','Checking the PIN'),L('টাকা নিশ্চিত করা','Confirming the payment')];
    o.innerHTML='<div class="pyq-box pyq-center">'+head()+stepper(2)+'<div class="pyq-spin"><span>'+m.ic+'</span></div><ul class="pyq-ck">'+ph.map(function(t,i){return '<li id="pyqC'+i+'"><i></i>'+t+'</li>';}).join('')+'</ul><div class="pyq-bar"><i></i></div></div>';
    tone([[520,.1]]);
    [0,1,2].forEach(function(i){setTimeout(function(){var e=document.getElementById('pyqC'+i);if(e)e.className='on';if(i>0){var p=document.getElementById('pyqC'+(i-1));if(p)p.className='done';}},i*600);});
    setTimeout(function(){var e=document.getElementById('pyqC2');if(e)e.className='done';},1750);
    setTimeout(stepOk,1900);
  }
  function stepOk(){
    if(!S)return;
    S.step='ok';var o=shell(),m=M[S.method];
    var trx=(S.method==='Card'?'CD':S.method.slice(0,2).toUpperCase())+Date.now().toString(36).toUpperCase().slice(-7);
    if(S.manualTrx)trx=S.manualTrx;
    S.trx=trx;
    window._pxOK={sig:sig(),method:S.method,ref:S.ref,trx:trx,brand:S.brand||'',manual:!!S.manualTrx};
    var when=new Date().toLocaleString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
    var rows=[[L('পদ্ধতি','Method'),esc(en()?m.en:m.bn)+(S.brand?' · '+esc(S.brand):'')],[m.kind==='card'?L('কার্ড','Card'):L('নম্বর','Number'),(m.kind==='card'?'•••• ':'')+esc(S.ref)],[L('ট্রানজ্যাকশন','Transaction'),esc(trx)],[L('সময়','Time'),esc(when)]];
    o.innerHTML='<div class="pyq-box pyq-center pyq-okbox">'+head()+stepper(3)+'<svg class="pyq-tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg><h3>'+L('পেমেন্ট সফল হয়েছে!','Payment successful!')+'</h3><div class="pyq-rcp" data-no-i18n>'+rows.map(function(r){return '<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';}).join('')+'</div><div class="pyq-acts"><button type="button" id="pyqA1">📋 '+L('কপি','Copy')+'</button><button type="button" id="pyqA2">💬 WhatsApp</button><button type="button" id="pyqA3">🖨️ '+L('স্লিপ','Slip')+'</button></div><div class="pyq-auto"><i></i></div><div class="pyq-ft"><button class="pyq-b1" id="pyqGo">'+L('বিল সম্পন্ন করুন','Finish bill')+'</button></div><div class="pyq-conf"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
    (function(){var el=o.querySelector('.pyq-amt'),a=S.amount,t0=performance.now();if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;function f(t){var k=Math.min(1,(t-t0)/700);el.textContent=money(a*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);}requestAnimationFrame(f);})();
    tone([[660,.14],[880,.14],[1320,.28]]);
    try{if(navigator.vibrate)navigator.vibrate([40,30,80]);}catch(e){}
    try{toast('✅ '+L(m.bn+' পেমেন্ট সফল — ','Payment successful — ')+money(S.amount),'success');}catch(e){}
    try{addNotif('✅ '+L('অনলাইন পেমেন্ট সফল','Online payment successful'),esc(m.bn)+' — '+money(S.amount)+' — '+trx,'sale');}catch(e){}
    try{if(m.kind==='wallet'&&!S.manualTrx){var ck=custKey();if(ck){var lm=lastMap();lm[ck]=S.ref;var ks=Object.keys(lm);if(ks.length>200)delete lm[ks[0]];localStorage.setItem('ss_pay_last',JSON.stringify(lm));}}}catch(e){}
    var cb=S.cb,res={method:S.method,ref:S.ref,trx:trx,brand:S.brand||'',manual:!!S.manualTrx},done=false;
    function fin(){if(done)return;done=true;close();try{cb(res);}catch(e){console.error(e);}}
    document.getElementById('pyqGo').onclick=fin;
    var tm=setTimeout(fin,6000);
    function hold(){clearTimeout(tm);var b=document.querySelector('.pyq-auto');if(b)b.style.visibility='hidden';}
    var info={m:m,trx:trx,when:when,amount:S.amount,ref:S.ref,brand:S.brand,phone:String(S.phone!=null?S.phone:(m.kind==='wallet'?S.ref:'')).replace(/\D/g,'')};
    document.getElementById('pyqA1').onclick=function(){hold();copy(trx,L('TrxID কপি হয়েছে','TrxID copied'));};
    document.getElementById('pyqA2').onclick=function(){hold();var ph=info.phone;if(ph.length===11)ph='88'+ph;var shop=(DB.settings&&DB.settings.name)||'';var t=(en()?'Payment received':'পেমেন্ট গ্রহণ করা হয়েছে')+' ✅\n'+(shop?shop+'\n':'')+money(info.amount)+' · '+(en()?info.m.en:info.m.bn)+'\nTrxID: '+trx+'\n'+when;window.open('https://wa.me/'+(ph.length>=10?ph:'')+'?text='+encodeURIComponent(t),'_blank');};
    document.getElementById('pyqA3').onclick=function(){hold();slip(info);};
  }
  function slip(i){
    var shop=(DB.settings&&DB.settings.name)||'',w=window.open('','_blank','width=380,height=560');if(!w){try{toast(L('পপআপ ব্লক করা আছে','Pop-up blocked'),'warn');}catch(e){}return;}
    var r=function(a,b){return '<p><span>'+a+'</span><b>'+esc(b)+'</b></p>';};
    w.document.write('<!doctype html><meta charset="utf-8"><title>Payment slip</title><style>body{font:13px sans-serif;width:260px;margin:12px auto;color:#000}h3,h2{text-align:center;margin:4px 0}p{display:flex;justify-content:space-between;gap:8px;margin:3px 0}hr{border:0;border-top:1px dashed #000}.c{text-align:center;font-size:11px}</style><h3>'+esc(shop)+'</h3><h2>'+L('পেমেন্ট স্লিপ','PAYMENT SLIP')+'</h2><hr>'+r(L('পদ্ধতি','Method'),(en()?i.m.en:i.m.bn)+(i.brand?' · '+i.brand:''))+r(i.m.kind==='card'?L('কার্ড','Card'):L('নম্বর','Number'),(i.m.kind==='card'?'**** ':'')+i.ref)+r('TrxID',i.trx)+r(L('সময়','Time'),i.when)+'<hr><p><span>'+L('পরিমাণ','Amount')+'</span><b style="font-size:16px">'+esc(money(i.amount))+'</b></p><hr><p class="c">'+L('ধন্যবাদ','Thank you')+'</p><script>onload=function(){print();}<\/script>');
    w.document.close();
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
  // generic entry (also used by the storefront checkout): method must be Card/bKash/Nagad/Rocket
  window.payFlowStart=function(method,amount,cb,phone){
    if(!M[method])return false;
    close();
    S={method:method,amount:amount,cb:cb,step:'start',pin:'',ref:'',brand:'',phone:phone};
    document.addEventListener('keydown',onKey,true);
    stepStart();return true;
  };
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
    try{var k=window._pxOK;if(s&&k&&M[k.method]&&s.payment===k.method){s.payRef=k.ref;s.payTrx=k.trx;if(k.brand)s.payBrand=k.brand;s.payVerified=true;if(k.manual)s.payManual=true;}}catch(e){console.error(e);}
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
