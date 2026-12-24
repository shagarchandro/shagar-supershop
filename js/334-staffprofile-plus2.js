/* ══ স্টাফ প্রোফাইল প্লাস ২ (v311): টার্গেট গতি, কাজের মান, ক্যাশ শিফট, ছুটি-দেরি, মূল্যায়ন, ব্যক্তিগত তথ্য, সাম্প্রতিক কাজ ══ */
(function(){
  'use strict';
  if(typeof showStaffProfile!=='function')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var money=function(n){return fmt(Math.round(n));};
  var INFO='ss_spq_info',REV='ss_spq_rev',cur=null;
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var dt=function(d){var x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});};
  var mine=function(s){return function(x){return (x.staffId||'owner')===s.id||(!x.staffId&&x.staffName===s.name);};};
  var okSale=function(x){return x.status!=='Cancelled'&&x.status!=='Returned';};
  var mkey=function(off){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};

  function perf(s,m){
    var A=(DB.sales||[]).filter(function(x){return mine(s)(x)&&localMonth(x.time||x.date)===m;}),V=A.filter(okSale);
    var tot=V.reduce(function(a,x){return a+(+x.total||0);},0),items=V.reduce(function(a,x){return a+(x.items||[]).reduce(function(b,i){return b+(+i.qty||0);},0);},0);
    var disc=V.reduce(function(a,x){return a+(+x.discount||0);},0),R=V.filter(function(x){return x.refunded;});
    return {n:V.length,tot:tot,avg:V.length?tot/V.length:0,ipb:V.length?items/V.length:0,disc:disc,dp:tot+disc>0?disc/(tot+disc)*100:0,rn:R.length,rv:R.reduce(function(a,x){return a+(+x.refundAmount||0);},0),cn:A.filter(function(x){return x.status==='Cancelled';}).length};
  }
  function pattern(s){
    var from=new Date(Date.now()-90*864e5),wd=Array(7).fill(0),hr=Array(24).fill(0),n=0;
    (DB.sales||[]).forEach(function(x){if(!mine(s)(x)||!okSale(x))return;var d=new Date(x.time||x.date);if(isNaN(d)||d<from)return;wd[d.getDay()]+=+x.total||0;hr[d.getHours()]++;n++;});
    if(n<5)return null;var di=wd.indexOf(Math.max.apply(null,wd)),hi=hr.indexOf(Math.max.apply(null,hr));
    var DN=en()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহস্পতি','শুক্র','শনি'];
    return {day:DN[di],hr:hr[hi],n:n};
  }
  function chip(l,v,c){return '<div class="spq-k '+(c||'')+'"><small>'+l+'</small><b data-no-i18n>'+v+'</b></div>';}
  function arrow(a,b,inv){if(!(b>0))return '';var p=Math.round((a-b)/b*100);if(!p)return '';var good=inv?p<0:p>0;return ' <i class="'+(good?'ok':'bad')+'">'+(p>0?'▲':'▼')+N(Math.abs(p))+'%</i>';}

  function targetHtml(s){
    var m=mkey(0),T=(lsj('ss_staff_targets',{})[m]||{})[s.name]||0;if(!T)return '';
    var sold=0;(DB.sales||[]).forEach(function(x){if(okSale(x)&&x.type!=='online'&&x.staffName===s.name&&localMonth(x.time||x.date)===m)sold+=+x.total||0;});
    var now=new Date(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),dd=now.getDate(),left=dim-dd,pace=sold/dd*dim,pct=Math.round(sold/T*100),need=left>0?Math.max(0,(T-sold)/left):0;
    return '<div class="spq-s"><h4>🎯 '+L('এ মাসের টার্গেট','Target this month')+'</h4><div class="spq-bar '+(pct>=100?'ok':pct>=(dd/dim*100)?'':'warn')+'"><i style="width:'+Math.min(100,pct)+'%"></i></div>'
      +'<div class="spq-r" data-no-i18n><span>'+money(sold)+' / '+money(T)+'</span><b>'+N(pct)+'%</b></div><div class="spq-g">'
      +chip(L('এই গতিতে মাস শেষে','Projected'),money(pace),pace>=T?'ok':'warn')+(left>0&&sold<T?chip(L('দৈনিক দরকার','Needed / day'),money(need)):chip(L('অবস্থা','Status'),sold>=T?'✅ '+L('পূর্ণ','Met'):L('শেষ','Ended')))+'</div></div>';
  }
  function perfHtml(s){
    var c=perf(s,mkey(0)),p=perf(s,mkey(-1)),pt=pattern(s);
    return '<div class="spq-s"><h4>📊 '+L('কাজের মান (এ মাস)','Work quality (this month)')+'</h4><div class="spq-g">'
      +chip(L('গড় বিল','Avg bill'),money(c.avg)+arrow(c.avg,p.avg))+chip(L('বিলে পণ্য','Items / bill'),N(c.ipb.toFixed(1))+arrow(c.ipb,p.ipb))
      +chip(L('দেওয়া ছাড়','Discounts given'),money(c.disc)+(c.dp>0?' <small>('+N(c.dp.toFixed(1))+'%)</small>':''),c.dp>8?'warn':'')
      +chip(L('রিটার্ন','Returns'),c.rn?N(c.rn)+' · '+money(c.rv):'—',c.rn>2?'warn':'')+chip(L('বাতিল বিল','Cancelled'),c.cn?N(c.cn):'—',c.cn>2?'warn':'')+'</div>'
      +(pt?'<p class="spq-pt" data-no-i18n>🕒 '+L('সবচেয়ে বেশি বিক্রি: '+pt.day+'বার, বেশিরভাগ বিল '+N(pt.hr)+' টার দিকে (৯০ দিন)','Best day: '+pt.day+', busiest around '+pt.hr+':00 (90 days)')+'</p>':'')+'</div>';
  }
  function shiftHtml(s){
    var from=Date.now()-90*864e5,A=lsj('ss_shifts',[]).filter(function(x){return x.close&&x.who===s.name&&new Date(x.close)>=from;});if(!A.length)return '';
    var net=A.reduce(function(a,x){return a+(+x.diff||0);},0),sh=A.filter(function(x){return (+x.diff||0)<0;}).length;
    return '<div class="spq-s"><h4>🕒 '+L('ক্যাশ শিফট (৯০ দিন)','Cash shifts (90 days)')+'</h4><div class="spq-g">'+chip(L('শিফট','Shifts'),N(A.length))+chip(L('মোট পার্থক্য','Net difference'),(net>0?'+':'')+money(net),net<0?'bad':'')+chip(L('কম পড়েছে','Short'),N(sh)+L(' বার',' times'),sh>2?'warn':'')+'</div></div>';
  }
  function leaveHtml(s){
    var lv=(DB.leaves||[]).filter(function(l){return l.staffId===s.id;}).slice(0,4),tm=mkey(0),late=(DB.attendance||[]).filter(function(a){return a.staffId===s.id&&String(a.date).slice(0,7)===tm&&a.checkIn&&_attIsLate(a.checkIn,s.id);});
    if(!lv.length&&!late.length)return '';var SL={pending:[L('অপেক্ষায়','Pending'),'warn'],approved:[L('অনুমোদিত','Approved'),'ok'],rejected:[L('বাতিল','Rejected'),'bad']};
    return '<div class="spq-s"><h4>🏖️ '+L('ছুটি ও দেরি','Leave & late days')+'</h4>'+(lv.length?'<div class="spq-ls" data-no-i18n>'+lv.map(function(l){var st=SL[l.status]||[l.status,''];return '<div><span>'+dt(l.from)+(l.to&&l.to!==l.from?' – '+dt(l.to):'')+' · '+N(l.days||1)+L(' দিন',' d')+(l.type?' · '+E(l.type):'')+'</span><em class="'+st[1]+'">'+st[0]+'</em></div>';}).join('')+'</div>':'')
      +(late.length?'<p class="spq-pt" data-no-i18n>⏰ '+L('এ মাসে দেরি: ','Late this month: ')+late.map(function(a){return dt(a.date);}).join(', ')+'</p>':'')+'</div>';
  }
  function revHtml(s){
    var R=lsj(REV,[]).filter(function(x){return x.id===s.id;}),avg=R.length?R.reduce(function(a,x){return a+x.r;},0)/R.length:0;
    return '<div class="spq-s"><h4>⭐ '+L('মূল্যায়ন','Review')+(R.length?' <small data-no-i18n>'+N(avg.toFixed(1))+'/৫ · '+N(R.length)+L(' বার',' reviews')+'</small>':'')+'</h4>'
      +'<div class="spq-st" id="spqSt" role="radiogroup" aria-label="'+L('রেটিং','Rating')+'">'+[1,2,3,4,5].map(function(i){return '<button type="button" role="radio" aria-checked="false" data-r="'+i+'" onclick="spqRate('+i+')">★</button>';}).join('')+'</div>'
      +'<div class="spq-ed"><input id="spqN" type="text" maxlength="100" placeholder="'+L('মন্তব্য (ঐচ্ছিক)','Comment (optional)')+'"><button type="button" class="btn btn-ghost btn-sm" onclick="spqRevSave()">'+L('সেভ','Save')+'</button></div>'
      +(R.length?'<ul class="spq-lg" data-no-i18n>'+R.slice(0,3).map(function(x){return '<li><span>'+dt(x.t)+(x.n?' · '+E(x.n):'')+'</span><b>'+'★'.repeat(x.r)+'</b></li>';}).join('')+'</ul>':'')+'</div>';
  }
  var rate=0;
  window.spqRate=function(i){rate=i;document.querySelectorAll('#spqSt button').forEach(function(b){var on=+b.dataset.r<=i;b.classList.toggle('on',on);b.setAttribute('aria-checked',+b.dataset.r===i);});};
  window.spqRevSave=function(){
    if(!cur)return;if(!rate){toast(L('তারা বেছে নিন','Pick a rating'),'warn');return;}
    var R=lsj(REV,[]);R.unshift({id:cur.id,t:new Date().toISOString(),r:rate,n:(($('spqN')||{}).value||'').trim()});svj(REV,R.slice(0,300));rate=0;
    toast(L('মূল্যায়ন সেভ হয়েছে ✔','Review saved ✔'),'success');reopen();
  };
  function infoHtml(s){
    var I=lsj(INFO,{})[s.id]||{},ch=[];
    if(I.emg)ch.push('🚨 '+E(I.emg)+(I.emgPh?' · '+E(I.emgPh):''));if(I.pay)ch.push('💵 '+E(I.pay));if(I.addr)ch.push('📍 '+E(I.addr));
    if(I.bd){var d=new Date(I.bd+'T00:00:00'),n=new Date(),nx=new Date(n.getFullYear(),d.getMonth(),d.getDate());if(nx<new Date(n.getFullYear(),n.getMonth(),n.getDate()))nx.setFullYear(n.getFullYear()+1);var dl=Math.round((nx-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);ch.push('🎂 '+dt(I.bd)+(dl<=14?' · '+(dl===0?L('আজ!','Today!'):L(N(dl)+' দিন পরে','in '+dl+'d')):''));}
    var h='<div class="spq-s"><h4>🗂️ '+L('ব্যক্তিগত তথ্য','Personal details')+'</h4><div class="spq-in" data-no-i18n>'+(ch.length?ch.map(function(x){return '<span>'+x+'</span>';}).join(''):'<small>'+L('কিছু যোগ করা হয়নি','Nothing added')+'</small>')+'<button type="button" class="btn btn-ghost btn-sm" onclick="spqInfo()">✏️</button></div>';
    if(I.note)h+='<p class="spq-nt" data-no-i18n>🔒 '+E(I.note)+'</p>';return h+'</div>';
  }
  window.spqInfo=function(){
    if(!cur)return;var I=lsj(INFO,{})[cur.id]||{};
    openModal('🗂️ '+E(cur.name),'<div class="form-group"><label>'+L('জরুরি যোগাযোগ (নাম)','Emergency contact (name)')+'</label><input id="spA" value="'+E(I.emg||'')+'"></div><div class="form-group"><label>'+L('জরুরি ফোন','Emergency phone')+'</label><input id="spB" type="tel" value="'+E(I.emgPh||'')+'"></div>'
      +'<div class="form-group"><label>'+L('বেতনের নম্বর (বিকাশ/নগদ)','Pay number (bKash/Nagad)')+'</label><input id="spC" value="'+E(I.pay||'')+'"></div><div class="form-group"><label>'+L('ঠিকানা','Address')+'</label><input id="spD" value="'+E(I.addr||'')+'"></div>'
      +'<div class="form-group"><label>'+L('জন্মদিন','Birthday')+'</label><input id="spE" type="date" value="'+E(I.bd||'')+'"></div><div class="form-group"><label>'+L('ব্যক্তিগত নোট (শুধু মালিকের জন্য)','Private note (owner only)')+'</label><input id="spF" maxlength="160" value="'+E(I.note||'')+'"></div>',
      '<button class="btn btn-ghost" onclick="spqBack()">'+L('বাতিল','Cancel')+'</button><button class="btn btn-primary" onclick="spqInfoSave()">'+L('সেভ','Save')+'</button>');
  };
  window.spqBack=function(){closeModal();if(cur)showStaffProfile(cur.id);};
  window.spqInfoSave=function(){
    var all=lsj(INFO,{}),o={emg:$('spA').value.trim(),emgPh:$('spB').value.trim(),pay:$('spC').value.trim(),addr:$('spD').value.trim(),bd:$('spE').value,note:$('spF').value.trim()};
    if(Object.keys(o).some(function(k){return o[k];}))all[cur.id]=o;else delete all[cur.id];svj(INFO,all);toast(L('সেভ হয়েছে ✔','Saved ✔'),'success');spqBack();
  };
  function actHtml(s){
    var A=(DB.actLog||[]).filter(function(l){return l.by===s.name;}).slice(0,5);if(!A.length)return '';
    return '<div class="spq-s"><h4>🧾 '+L('সাম্প্রতিক কাজ','Recent activity')+'</h4><ul class="spq-lg" data-no-i18n>'+A.map(function(l){return '<li><span>'+E(l.icon||'•')+' '+E(l.title||'')+(l.detail?' — '+E(String(l.detail).slice(0,40)):'')+'</span><small>'+dt(l.time)+'</small></li>';}).join('')+'</ul></div>';
  }
  function reopen(){var id=cur&&cur.id;closeModal();if(id)showStaffProfile(id);}
  function enhance(){
    var body=document.getElementById('modalBody');if(!body||body.querySelector('.spq-x')||!cur)return;
    var h='<div class="spq-x">'+targetHtml(cur)+perfHtml(cur)+shiftHtml(cur)+leaveHtml(cur)+revHtml(cur)+infoHtml(cur)+actHtml(cur)+'</div>',sty=body.querySelector('.sty');
    if(sty)sty.insertAdjacentHTML('beforeend',h);else body.insertAdjacentHTML('beforeend',h);
  }
  var o=window.showStaffProfile;
  window.showStaffProfile=function(id){cur=(DB.staff||[]).find(function(x){return x.id===id;})||null;rate=0;var r=o.apply(this,arguments);try{enhance();}catch(e){console.error(e);}return r;};
})();
