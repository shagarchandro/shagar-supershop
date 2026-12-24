/* ══ কাস্টমার প্রোফাইল প্লাস ৩ (v310): ক্রেডিট সীমা মিটার, পয়েন্ট সমন্বয়, টাইমলাইন, রিপিট পণ্য, অতিরিক্ত তথ্য ══ */
(function(){
  'use strict';
  if(typeof czProfile!=='function'||typeof _czBills!=='function')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var DAY=864e5,INFO='ss_cpq_info',PLOG='ss_cpq_ptlog',idx=-1,tl={lim:8};
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var money=function(n){return fmt(Math.round(n));};
  var dstr=function(d){var x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  var cust=function(){return (window._custList||[])[idx];};
  var keyOf=function(c){return String(_czKey(c)).replace(/'/g,'');};
  var kq=function(k){return String(k).replace(/'/g,'');};

  /* ── ক্রেডিট সীমা ── */
  function creditHtml(c){
    if(!c.phone)return '';
    var lim=+((DB.settings.custCreditLimits||{})[c.phone])||0,due=_cuDue(c),p=lim?Math.round(due/lim*100):0,cls=p>=100?'bad':p>=80?'warn':'ok';
    return '<div class="cz-sec">💳 '+L('বাকির সীমা','Credit limit')+'</div><div class="cpq-cr">'
      +(lim?'<div class="cpq-bar '+cls+'" role="progressbar" aria-valuenow="'+Math.min(100,p)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.min(100,p)+'%"></i></div><div class="cpq-cl" data-no-i18n><span>'+L('বাকি ','Due ')+'<b>'+money(due)+'</b> / '+money(lim)+'</span><span class="'+cls+'">'+N(p)+'%'+(p>=100?' · '+L('সীমা পার','Over limit'):p>=80?' · '+L('প্রায় শেষ','Near limit'):'')+'</span></div>':'<div class="cpq-cl"><span>'+L('কোনো সীমা দেওয়া নেই','No limit set')+'</span></div>')
      +'<div class="cpq-ed"><input id="cpqLim" type="number" min="0" inputmode="numeric" value="'+(lim||'')+'" placeholder="'+L('সীমা ৳ (০ = সীমাহীন)','Limit ৳ (0 = none)')+'" aria-label="'+L('বাকির সীমা','Credit limit')+'"><button type="button" class="btn btn-ghost btn-sm" onclick="cpqLimit()">'+L('সেভ','Save')+'</button></div></div>';
  }
  window.cpqLimit=function(){
    var c=cust();if(!c||!c.phone)return;var v=Math.max(0,+($('cpqLim')||{}).value||0);
    if(!DB.settings.custCreditLimits)DB.settings.custCreditLimits={};
    if(v>0)DB.settings.custCreditLimits[c.phone]=v;else delete DB.settings.custCreditLimits[c.phone];
    save(KEYS.settings,DB.settings);toast(L('সীমা সেভ হয়েছে ✔','Limit saved ✔'),'success');reopen();
  };

  /* ── পয়েন্ট ── */
  function pointsHtml(c){
    if(!c.phone)return '';
    var pts=getLoyaltyPoints(c.phone),val=(DB.loyalty&&DB.loyalty.redeemValue)||1,lg=lsj(PLOG,[]).filter(function(x){return x.k===kq(c.phone);}).slice(0,3);
    return '<div class="cz-sec">⭐ '+L('লয়ালটি পয়েন্ট','Loyalty points')+'</div><div class="cpq-pt"><div class="cpq-pv" data-no-i18n><b>'+N(pts)+'</b><small>= '+money(pts*val)+' '+L('ছাড়','off')+'</small></div>'
      +'<div class="cpq-ed"><input id="cpqPt" type="number" inputmode="numeric" placeholder="'+L('+ বা − পয়েন্ট','+ or − points')+'" aria-label="'+L('পয়েন্ট সমন্বয়','Adjust points')+'"><input id="cpqWhy" type="text" maxlength="40" placeholder="'+L('কারণ','Reason')+'" aria-label="'+L('কারণ','Reason')+'"><button type="button" class="btn btn-ghost btn-sm" onclick="cpqPts()">'+L('সমন্বয়','Adjust')+'</button></div>'
      +(lg.length?'<ul class="cpq-lg" data-no-i18n>'+lg.map(function(x){return '<li><span>'+dstr(x.t)+' · '+E(x.why||'—')+'</span><b class="'+(x.d>0?'ok':'bad')+'">'+(x.d>0?'+':'')+x.d+'</b></li>';}).join('')+'</ul>':'')+'</div>';
  }
  window.cpqPts=function(){
    var c=cust();if(!c||!c.phone)return;var d=Math.trunc(+($('cpqPt')||{}).value||0),why=(($('cpqWhy')||{}).value||'').trim();
    if(!d){toast(L('পয়েন্ট লিখুন (+/−)','Enter points (+/−)'),'warn');return;}
    var cur=DB.loyalty.points[c.phone]||0;if(cur+d<0){toast(L('পয়েন্ট ঋণাত্মক হবে — সর্বোচ্চ কমানো যাবে '+cur,'Cannot go below zero — max deduction '+cur),'warn');return;}
    DB.loyalty.points[c.phone]=cur+d;save(KEYS.loyalty,DB.loyalty);
    var l=lsj(PLOG,[]);l.unshift({k:kq(c.phone),t:new Date().toISOString(),d:d,why:why,by:(typeof currentStaff!=='undefined'&&currentStaff&&currentStaff.name)||DB.adminUser||'Owner'});svj(PLOG,l.slice(0,300));
    try{logActivity('⭐','পয়েন্ট সমন্বয়',c.name+' '+(d>0?'+':'')+d);}catch(e){}
    toast(L('পয়েন্ট আপডেট ✔','Points updated ✔'),'success');reopen();
  };

  /* ── অতিরিক্ত তথ্য ── */
  function infoHtml(c){
    var I=lsj(INFO,{})[keyOf(c)]||{},ch=[];
    if(I.alt)ch.push('📞 '+E(I.alt));if(I.anniv)ch.push('💍 '+dstr(I.anniv));if(I.pref)ch.push('💬 '+E(I.pref));if(I.addr2)ch.push('📍 '+E(I.addr2));
    return '<div class="cz-sec">🗂️ '+L('অতিরিক্ত তথ্য','More details')+'</div><div class="cpq-in" data-no-i18n>'+(ch.length?ch.map(function(x){return '<span>'+x+'</span>';}).join(''):'<small>'+L('কিছু যোগ করা হয়নি','Nothing added')+'</small>')+'<button type="button" class="btn btn-ghost btn-sm" onclick="cpqInfo()">✏️</button></div>';
  }
  window.cpqInfo=function(){
    var c=cust();if(!c)return;var I=lsj(INFO,{})[keyOf(c)]||{};
    openModal('🗂️ '+E(c.name),'<div class="form-group"><label>'+L('দ্বিতীয় ফোন','Alternate phone')+'</label><input id="cpA" type="tel" value="'+E(I.alt||'')+'"></div>'
      +'<div class="form-group"><label>'+L('বিবাহবার্ষিকী / বিশেষ দিন','Anniversary / special day')+'</label><input id="cpB" type="date" value="'+E(I.anniv||'')+'"></div>'
      +'<div class="form-group"><label>'+L('যোগাযোগের পছন্দ (যেমন: সন্ধ্যায় WhatsApp)','Contact preference (e.g. WhatsApp evenings)')+'</label><input id="cpC" type="text" maxlength="60" value="'+E(I.pref||'')+'"></div>'
      +'<div class="form-group"><label>'+L('ডেলিভারির বিকল্প ঠিকানা','Alternate delivery address')+'</label><input id="cpD" type="text" maxlength="120" value="'+E(I.addr2||'')+'"></div>',
      '<button class="btn btn-ghost" onclick="cpqBack()">'+L('বাতিল','Cancel')+'</button><button class="btn btn-primary" onclick="cpqInfoSave()">'+L('সেভ','Save')+'</button>');
  };
  window.cpqBack=function(){closeModal();czProfile(idx);};
  window.cpqInfoSave=function(){
    var c=cust();if(!c)return;var all=lsj(INFO,{}),o={alt:$('cpA').value.trim(),anniv:$('cpB').value,pref:$('cpC').value.trim(),addr2:$('cpD').value.trim()};
    if(o.alt||o.anniv||o.pref||o.addr2)all[keyOf(c)]=o;else delete all[keyOf(c)];svj(INFO,all);toast(L('সেভ হয়েছে ✔','Saved ✔'),'success');cpqBack();
  };

  /* ── টাইমলাইন ── */
  function events(c){
    var ev=[],k=keyOf(c),B=_czBills(c);
    B.forEach(function(o){
      if(o.status==='Cancelled')ev.push({t:o.time,i:'❌',x:L('বাতিল অর্ডার ','Cancelled order ')+o.id,a:+o.total||0});
      else ev.push({t:o.time,i:'🛒',x:L('অর্ডার ','Order ')+o.id+' · '+((o.items||[]).length)+L(' পণ্য',' items'),a:+o.total||0});
      (o.dueHistory||[]).forEach(function(h){if(+h.amount>0&&h.time&&!/প্রাথমিক/.test(h.note||''))ev.push({t:h.time,i:'💰',x:L('বাকি আদায় — ','Due paid — ')+o.id,a:+h.amount,ok:1});});
      if(o.refunded&&o.refundTime)ev.push({t:o.refundTime,i:'↩️',x:L('রিটার্ন — ','Return — ')+o.id,a:+o.refundAmount||0,bad:1});
    });
    [lsj('ss_due_log',{}),lsj('ss_dpq_log',{})].forEach(function(g){Object.keys(g).forEach(function(kk){if(kq(kk)!==k)return;(g[kk]||[]).forEach(function(l){ev.push({t:l.t,i:'📞',x:L('যোগাযোগ','Contact')+(l.n?' — '+l.n:''),a:null});});});});
    var sc=lsj('ss_seg_contact',{}),sv=sc[Object.keys(sc).find(function(x){return kq(x)===k;})];
    if(sv){var t=typeof sv==='object'?(sv.t||sv.d||sv.time):sv;if(t&&!isNaN(new Date(t)))ev.push({t:t,i:'💬',x:L('বার্তা পাঠানো হয়েছে','Message sent'),a:null});}
    lsj(PLOG,[]).forEach(function(x){if(x.k===kq(c.phone||''))ev.push({t:x.t,i:'⭐',x:L('পয়েন্ট ','Points ')+(x.d>0?'+':'')+x.d+(x.why?' — '+x.why:''),a:null});});
    return ev.filter(function(e){return e.t&&!isNaN(new Date(e.t));}).sort(function(a,b){return new Date(b.t)-new Date(a.t);});
  }
  function timelineHtml(c){
    var ev=events(c);if(!ev.length)return '';var show=ev.slice(0,tl.lim);
    return '<div class="cz-sec">🕘 '+L('টাইমলাইন','Timeline')+'</div><ol class="cpq-tl" data-no-i18n>'+show.map(function(e){return '<li><i aria-hidden="true">'+e.i+'</i><span><b>'+E(e.x)+'</b><small>'+dstr(e.t)+'</small></span>'+(e.a!=null?'<em class="'+(e.ok?'ok':e.bad?'bad':'')+'">'+(e.ok?'+':e.bad?'−':'')+money(e.a)+'</em>':'')+'</li>';}).join('')+'</ol>'
      +(ev.length>tl.lim?'<button type="button" class="cvy-all" onclick="cpqMore()">'+L('আরও দেখুন ('+N(ev.length-tl.lim)+')','Show more ('+(ev.length-tl.lim)+')')+'</button>':'');
  }
  window.cpqMore=function(){tl.lim+=10;reopen();};

  /* ── রিপিট পণ্য ── */
  function repeats(c){
    var m={};_czBills(c).forEach(function(o){if(o.status==='Cancelled'||o.refunded)return;var d=localDate(o.time);(o.items||[]).forEach(function(i){var k=i.productId||i.name;if(!k)return;var r=m[k]||(m[k]={n:i.name,dates:{}});r.dates[d]=1;});});
    var out=[];Object.keys(m).forEach(function(k){var ds=Object.keys(m[k].dates).sort();if(ds.length<2)return;
      var t0=new Date(ds[0]),t1=new Date(ds[ds.length-1]),gap=Math.max(1,(t1-t0)/DAY/(ds.length-1)),since=(Date.now()-t1)/DAY;
      out.push({n:m[k].n,times:ds.length,gap:Math.round(gap),since:Math.floor(since),ratio:since/gap});});
    return out.sort(function(a,b){return b.ratio-a.ratio;}).slice(0,5);
  }
  function repeatHtml(c){
    var R=repeats(c);if(!R.length)return '';
    return '<div class="cz-sec">🔁 '+L('রিপিট পণ্য','Repeat purchases')+'</div><div class="cpq-rp" data-no-i18n>'+R.map(function(r){var late=r.ratio>=1;
      return '<div class="'+(late?'late':'')+'"><span><b>'+E(r.n)+'</b><small>'+L('প্রতি ~'+N(r.gap)+' দিনে · '+N(r.times)+' বার','every ~'+r.gap+'d · '+r.times+'×')+'</small></span><em>'+(late?'⏰ ':'')+L(N(r.since)+' দিন আগে',r.since+'d ago')+'</em></div>';}).join('')
      +'</div>'+(c.phone&&R.some(function(r){return r.ratio>=1;})?'<button type="button" class="btn btn-whatsapp btn-sm cpq-wb" onclick="cpqRemind()">💬 '+L('রিপিটের বার্তা পাঠান','Send restock nudge')+'</button>':'');
  }
  window.cpqRemind=function(){
    var c=cust();if(!c||!c.phone)return;var late=repeats(c).filter(function(r){return r.ratio>=1;}).map(function(r){return r.n;});
    var t='প্রিয় '+c.name+', '+((DB.settings&&DB.settings.name)||'SuperShop')+'-এ আপনার নিয়মিত পণ্য ('+late.join(', ')+') আবার আছে। দরকার হলে জানাবেন 🙏';
    try{window.open('https://wa.me/'+waNumber(c.phone)+'?text='+encodeURIComponent(t),'_blank','noopener');}catch(e){}
  };

  function reopen(){var i=idx;closeModal();czProfile(i);}

  function enhance(){
    var body=document.getElementById('modalBody');if(!body||body.querySelector('.cpq-x'))return;
    var c=cust();if(!c)return;
    var tagSec=[].slice.call(body.querySelectorAll('.cz-sec')).find(function(x){return x.nextElementSibling&&x.nextElementSibling.id==='czTags';});
    var h='<div class="cpq-x">'+creditHtml(c)+pointsHtml(c)+repeatHtml(c)+timelineHtml(c)+infoHtml(c)+'</div>';
    if(tagSec)tagSec.insertAdjacentHTML('beforebegin',h);else body.insertAdjacentHTML('beforeend',h);
  }
  var o=window.czProfile;
  window.czProfile=function(i){var n=+i;if(n!==idx)tl.lim=8;idx=n;var r=o.apply(this,arguments);try{enhance();}catch(e){console.error(e);}return r;};
})();
