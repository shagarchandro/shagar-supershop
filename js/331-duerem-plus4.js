/* ══ বাকি রিমাইন্ডার প্লাস ৪ (v308): তাগাদা-কিউ, স্নুজ, কল তালিকা, তাগাদার ফল, দৈনিক নোটিশ ══ */
(function(){
  'use strict';
  if(typeof _drData!=='function'||typeof _asPages==='undefined')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var SNZ='ss_drq_snz',LOGK='ss_due_log',SENT='ss_due_sent',NT='ss_drq_nt';
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var kq=function(k){return String(k).replace(/'/g,'');};
  var keyEq=function(a,b){return kq(a)===kq(b);};
  var money=function(n){return fmt(Math.round(n));};
  var TONES={
    soft:'প্রিয় {name}, আশা করি ভালো আছেন। {shop}-এ আপনার ৳{due} বাকি আছে। সুবিধামতো সময়ে পরিশোধ করলে খুব উপকৃত হব। ধন্যবাদ 🙏',
    firm:'প্রিয় {name}, {shop}-এ আপনার ৳{due} বাকি {days} দিন ধরে অনাদায়ী। অনুগ্রহ করে এই সপ্তাহের মধ্যে পরিশোধ করুন অথবা কবে দেবেন জানান। ধন্যবাদ।'
  };
  var q={list:[],i:0,sent:0,skip:0,tone:'auto'};

  function snz(){var s=lsj(SNZ,{}),t=today(),c=false;Object.keys(s).forEach(function(k){if(s[k]<t){delete s[k];c=true;}});if(c)svj(SNZ,s);return s;}
  function snoozed(r){var s=snz(),k=Object.keys(s).find(function(x){return keyEq(x,r.key);});return k?s[k]:'';}
  function recent(r){return r.sent&&(Date.now()-new Date(r.sent.t))<3*864e5;}
  function toneOf(r){return q.tone!=='auto'?q.tone:(r.old>30?'firm':r.old>10?'std':'soft');}
  function text(r,tone){
    var base=tone==='std'?drTpl():TONES[tone];
    return base.replace('{name}',r.name).replace('{due}',Math.round(r.due).toLocaleString('en-IN')).replace('{days}',r.old)
      .replace('{shop}',(DB.settings&&DB.settings.name)||'SuperShop').replace('{promise}',r.promise||'');
  }
  function queueList(){
    return _drData().filter(function(x){return x.phone&&!recent(x)&&!snoozed(x)&&['late','today','old'].indexOf(x.st)>=0;});
  }

  /* ── স্নুজ ── */
  window.drqSnooze=function(k,n){
    var s=snz(),r=_drData().find(function(x){return keyEq(x.key,k);});if(!r)return;
    var d=new Date();d.setDate(d.getDate()+n);s[r.key]=localDate(d);svj(SNZ,s);
    toast(L('স্নুজ হয়েছে — ','Snoozed — ')+s[r.key],'success');
    if(q.open){q.list.splice(q.i,1);qStep();}else asRender('duereminder');
  };
  window.drqWake=function(k){var s=snz();Object.keys(s).forEach(function(x){if(keyEq(x,k))delete s[x];});svj(SNZ,s);asRender('duereminder');};

  /* ── কিউ ── */
  window.drqStart=function(){
    q.list=queueList();q.i=0;q.sent=0;q.skip=0;q.tone='auto';q.open=true;
    if(!q.list.length){toast(L('এখন কাউকে তাগাদা দেওয়ার নেই 🎉','Nobody needs a reminder right now 🎉'),'success');q.open=false;return;}
    qStep();
  };
  function qDone(){
    q.open=false;
    openModal('✅ '+L('তাগাদা শেষ','Queue finished'),'<div class="drq-done"><b>'+N(q.sent)+'</b><span>'+L('জনকে তাগাদা পাঠানো হয়েছে','reminders sent')+'</span><small>'+L('বাদ/স্নুজ: ','Skipped/snoozed: ')+N(q.skip)+'</small></div>',
      '<button class="btn btn-primary" onclick="closeModal();asRender(\'duereminder\')">'+L('বন্ধ','Close')+'</button>');
  }
  function qStep(){
    if(q.i>=q.list.length){qDone();return;}
    var r=q.list[q.i],cur=_drData().find(function(x){return keyEq(x.key,r.key);});
    if(!cur){q.i++;qStep();return;}
    q.list[q.i]=r=cur;var t=toneOf(r),tot=q.list.length,pct=Math.round(q.i/tot*100);
    var tn=[['soft','🙂 '+L('নরম','Soft')],['std','📝 '+L('আপনার বার্তা','Your text')],['firm','⚠️ '+L('কড়া','Firm')]];
    var lg=(lsj(LOGK,{})[Object.keys(lsj(LOGK,{})).find(function(x){return keyEq(x,r.key);})]||[])[0];
    openModal('▶ '+L('তাগাদা কিউ','Reminder queue')+' '+N(q.i+1)+'/'+N(tot),
      '<div class="drq-q"><div class="drq-bar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div>'
      +'<div class="drq-who" data-no-i18n><b>'+E(r.name)+'</b><span>'+E(r.phone)+'</span></div>'
      +'<div class="drq-mt" data-no-i18n><span>'+money(r.due)+'</span><span>'+L(N(r.old)+' দিন',r.old+'d')+'</span>'+(r.promise?'<span class="bad">🤝 '+E(r.promise)+'</span>':'')+(r.sent?'<span>'+L('আগে ','Sent ')+N(r.sent.n)+'×</span>':'')+(lg?'<span>'+E(lg.n||'')+'</span>':'')+'</div>'
      +'<div class="dr3-tn">'+tn.map(function(x){return '<button type="button" class="'+(x[0]===t?'on':'')+'" onclick="drqTone(\''+x[0]+'\')">'+x[1]+'</button>';}).join('')+'</div>'
      +'<textarea id="drqT" rows="5" class="drq-ta" aria-label="'+L('বার্তা','Message')+'">'+E(text(r,t))+'</textarea>'
      +'<div class="drq-sn"><small>'+L('স্নুজ:','Snooze:')+'</small>'+[3,7,14].map(function(n){return '<button type="button" onclick="drqSnooze(\''+E(kq(r.key))+'\','+n+')">'+N(n)+L(' দিন',' d')+'</button>';}).join('')+'</div></div>',
      '<button class="btn btn-whatsapp" onclick="drqSend()">💬 '+L('পাঠান ও পরেরটি','Send & next')+'</button><button class="btn btn-ghost" onclick="drqSkip()">'+L('বাদ','Skip')+'</button><button class="btn btn-ghost" onclick="q_close()">'+L('থামুন','Stop')+'</button>');
  }
  window.q_close=function(){q.open=false;closeModal();asRender('duereminder');};
  window.drqTone=function(t){q.tone=t;var r=q.list[q.i];if(!r)return;var ta=$('drqT');if(ta)ta.value=text(r,t);
    document.querySelectorAll('.dr3-tn button').forEach(function(b){b.classList.toggle('on',b.getAttribute('onclick').indexOf("'"+t+"'")>=0);});};
  window.drqSkip=function(){q.skip++;q.i++;qStep();};
  window.drqSend=function(){
    var r=q.list[q.i];if(!r)return;var v=($('drqT')||{}).value||'';
    var s=_asLS(SENT,{});s[r.key]={n:((s[r.key]||{}).n||0)+1,t:new Date().toISOString()};_asSv(SENT,s);
    try{window.open('https://wa.me/'+waNumber(r.phone)+'?text='+encodeURIComponent(v),'_blank','noopener');}catch(e){}
    q.sent++;q.i++;qStep();
  };

  /* ── কল তালিকা (প্রিন্ট) ── */
  window.drqCallSheet=function(){
    var A=_drData().filter(function(x){return !snoozed(x);}),sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop';
    var lg=lsj(LOGK,{}),nf=function(v){return Math.round(+v||0).toLocaleString('en-US');};
    var rows=A.map(function(x,i){var kk=Object.keys(lg).find(function(y){return keyEq(y,x.key);}),l=kk&&lg[kk][0];
      return '<tr><td>'+(i+1)+'</td><td><b>'+E(x.name)+'</b><br>'+E(x.phone||'—')+'</td><td class="r">'+nf(x.due)+'</td><td class="r">'+x.old+'d</td><td>'+E(x.promise||'')+'</td><td>'+(l?E(localDate(l.t)+' '+(l.n||'')):'')+'</td><td class="w"></td></tr>';}).join('');
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Call sheet</title><style>body{font-family:system-ui,"Noto Sans Bengali",sans-serif;margin:20px;color:#111}h1{font-size:18px;margin:0}p{margin:2px 0 10px;color:#555;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#eee}.r{text-align:right}.w{width:24%}@media print{button{display:none}}</style></head><body><h1>'+E(sh)+' — '+L('বাকি কল তালিকা','Due call sheet')+'</h1><p>'+localDate(new Date())+' · '+A.length+' · '+nf(A.reduce(function(a,x){return a+x.due;},0))+'</p><table><thead><tr><th>#</th><th>'+L('কাস্টমার','Customer')+'</th><th>'+L('বাকি','Due')+'</th><th>'+L('বয়স','Age')+'</th><th>'+L('কথা','Promise')+'</th><th>'+L('শেষ যোগাযোগ','Last contact')+'</th><th>'+L('ফলাফল','Result')+'</th></tr></thead><tbody>'+rows+'</tbody></table><script>setTimeout(function(){window.print()},400)<\/script></body></html>';
    try{var u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };

  /* ── তাগাদার ফল ── */
  function effect(){
    var sent=lsj(SENT,{}),from=localDate(new Date(Date.now()-30*864e5)),ids={},n=0,paid=0,amt=0;
    Object.keys(sent).forEach(function(k){if(sent[k]&&localDate(sent[k].t)>=from)ids[k]=sent[k].t;});
    var got={};
    (DB.sales||[]).forEach(function(s){var k=(s.custPhone||s.custName||'?').trim();
      var kk=Object.keys(ids).find(function(x){return keyEq(x,k);});if(!kk)return;
      (s.dueHistory||[]).forEach(function(h){if(h.time&&new Date(h.time)>new Date(ids[kk])&&new Date(h.time)-new Date(ids[kk])<=7*864e5){got[kk]=(got[kk]||0)+(+h.amount||0);}});});
    n=Object.keys(ids).length;Object.keys(got).forEach(function(k){if(got[k]>0){paid++;amt+=got[k];}});
    return {n:n,paid:paid,amt:amt};
  }
  function block(){
    var f=effect(),A=_drData(),sn=A.filter(function(x){return snoozed(x);}).length,qn=queueList().length;
    var rate=f.n?Math.round(f.paid/f.n*100):0;
    return '<div class="drq-g"><div class="drq-c"><h4>▶ '+L('তাগাদা কিউ','Reminder queue')+'</h4><p data-no-i18n>'+L(N(qn)+' জন অপেক্ষায়',qn+' waiting')+(sn?' · 😴 '+L(N(sn)+' জন স্নুজ',sn+' snoozed'):'')+'</p>'
      +'<div class="drq-bt"><button class="btn btn-whatsapp btn-sm" onclick="drqStart()" '+(qn?'':'disabled')+'>💬 '+L('একে একে পাঠান','Send one by one')+'</button><button class="btn btn-ghost btn-sm" onclick="drqCallSheet()">🖨 '+L('কল তালিকা','Call sheet')+'</button></div></div>'
      +'<div class="drq-c"><h4>📈 '+L('তাগাদার ফল (৩০ দিন)','Reminder results (30 days)')+'</h4><div class="drq-k" data-no-i18n><div><span>'+L('তাগাদা দেওয়া','Reminded')+'</span><b>'+N(f.n)+'</b></div><div><span>'+L('৭ দিনে দিয়েছে','Paid in 7d')+'</span><b>'+N(f.paid)+'</b></div><div><span>'+L('আদায়','Collected')+'</span><b>'+money(f.amt)+'</b></div><div><span>'+L('সাফল্য','Hit rate')+'</span><b>'+N(rate)+'%</b></div></div></div></div>';
  }

  function decorate(){
    var A=_drData();
    document.querySelectorAll('#dr3Body tr').forEach(function(tr){
      var inp=tr.querySelector('input[type=date]'),m=inp&&/drPromise\('([^']*)'/.exec(inp.getAttribute('onchange')||'');if(!m)return;
      var r=A.find(function(x){return keyEq(x.key,m[1]);});if(!r)return;
      tr.querySelectorAll('.drq-sz,.drq-sb').forEach(function(x){x.remove();});
      var sd=snoozed(r),sp=tr.querySelector('.dr3-nm span:last-child'),act=tr.querySelector('.as-act');
      tr.classList.toggle('drq-dim',!!sd);
      if(sd&&sp)sp.insertAdjacentHTML('beforeend','<small class="drq-sz" data-no-i18n>😴 '+L('স্নুজ — ','Snoozed — ')+E(sd)+' <a href="#" onclick="drqWake(\''+E(kq(r.key))+'\');return false">'+L('জাগান','wake')+'</a></small>');
      if(!sd&&act)act.insertAdjacentHTML('beforeend','<button class="btn btn-ghost btn-sm drq-sb" onclick="drqSnooze(\''+E(kq(r.key))+'\',3)" title="'+L('৩ দিন স্নুজ','Snooze 3 days')+'">😴</button>');
    });
  }
  var p=_asPages.find(function(x){return x.id==='duereminder';});
  if(p){var o=p.render;p.render=function(box){var r=o.apply(this,arguments);try{
    var tb=box.querySelector('.toolbar');if(tb)tb.insertAdjacentHTML('beforebegin',block());
    var body=$('dr3Body');if(body)new MutationObserver(function(){decorate();}).observe(body,{childList:true});
    decorate();}catch(e){console.error(e);}return r;};}

  /* দিনে একবার নোটিশ */
  setTimeout(function(){try{
    if(typeof addNotif!=='function')return;var d=localStorage.getItem(NT);if(d===today())return;
    var hot=_drData().filter(function(x){return (x.st==='late'||x.st==='today')&&!snoozed(x);});
    if(!hot.length)return;localStorage.setItem(NT,today());
    addNotif('⏰ '+L('আজ তাগাদা','Follow-ups today'),L(N(hot.length)+' জন কথা রাখেননি বা আজ দেওয়ার কথা — ৳'+Math.round(hot.reduce(function(a,x){return a+x.due;},0)).toLocaleString('en-IN'),hot.length+' customers broke or are due to keep a promise today'));
  }catch(e){}},5000);
})();
