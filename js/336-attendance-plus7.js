/* ══ হাজিরা প্লাস ৭ (v313): মাসিক রিপোর্ট (মাস বদল, তুলনা, গড় আসা, দেরির মিনিট, প্রিন্ট/কপি), একসাথে হাজিরা (তারিখ সীমা, প্রিভিউ, ফেরান), ছুটি-ঘণ্টা নিয়মে গ্রেস/সময়/প্রিভিউ ══ */
(function(){
  'use strict';
  if(typeof axReport!=='function'||typeof axBulk!=='function'||typeof axRules!=='function')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var pad=function(n){return String(n).padStart(2,'0');};
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var shiftM=function(m,n){var p=m.split('-').map(Number),d=new Date(p[0],p[1]-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1);};
  var monthTitle=function(m){var p=m.split('-').map(Number);return new Date(p[0],p[1]-1,1).toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'});};
  var hm=function(mins){return mins==null?'—':pad(Math.floor(mins/60))+':'+pad(mins%60);};

  /* ═════ ১. মাসিক রিপোর্ট ═════ */
  function expMin(id){var e=DB.settings.expectedCheckIn||'09:00';try{var sh=lsj('ss_att_shift',{})[id];if(sh&&sh.in)e=sh.in;}catch(x){}var p=e.split(':').map(Number);return p[0]*60+p[1];}
  function extra(id,m){
    var n=_axDays(m),ins=[],lm=0;
    for(var i=1;i<=n;i++){var d=m+'-'+pad(i),r=_axRec(id,d);if(!r||!r.checkIn)continue;var c=new Date(r.checkIn),mm=c.getHours()*60+c.getMinutes();ins.push(mm);
      if(_axState(id,d)==='late')lm+=Math.max(0,mm-expMin(id));}
    return {avg:ins.length?Math.round(ins.reduce(function(a,b){return a+b;},0)/ins.length):null,lm:lm};
  }
  function data(m){
    var cur=_axStats(m),prev={};_axStats(shiftM(m,-1)).forEach(function(s){prev[s.id]=s;});
    return cur.map(function(s){var x=extra(s.id,m),p=prev[s.id];return Object.assign({},s,x,{dp:p&&p.work?s.pct-p.pct:null});}).sort(function(a,b){return b.pct-a.pct||a.late-b.late;});
  }
  function totals(R){var w=R.filter(function(s){return s.work;});return {pct:w.length?Math.round(w.reduce(function(a,s){return a+s.pct;},0)/w.length):0,late:R.reduce(function(a,s){return a+s.late;},0),ab:R.reduce(function(a,s){return a+s.ab;},0),ot:R.reduce(function(a,s){return a+s.ot;},0),hrs:R.reduce(function(a,s){return a+s.hrs;},0)};}
  function repBody(m){
    var R=data(m),T=totals(R),medal=['🥇','🥈','🥉'];
    return '<div class="atr" data-no-i18n><div class="atr-nv"><button type="button" class="btn btn-ghost btn-sm" onclick="atrGo(-1)" aria-label="'+L('আগের মাস','Previous month')+'">◀</button><b>'+E(monthTitle(m))+'</b><button type="button" class="btn btn-ghost btn-sm" onclick="atrGo(1)" aria-label="'+L('পরের মাস','Next month')+'">▶</button></div>'
      +'<div class="atr-k"><div><small>'+L('গড় উপস্থিতি','Avg attendance')+'</small><b>'+N(T.pct)+'%</b></div><div><small>'+L('মোট দেরি','Total late')+'</small><b>'+N(T.late)+'</b></div><div><small>'+L('মোট অনুপস্থিত','Total absent')+'</small><b>'+N(T.ab)+'</b></div><div><small>'+L('ওভারটাইম ঘণ্টা','OT hours')+'</small><b>'+N(T.ot.toFixed(1))+'</b></div></div>'
      +'<div class="ax-rscroll"><table class="ax-rep"><thead><tr><th>'+L('স্টাফ','Staff')+'</th><th>'+L('উপস্থিত','Present')+'</th><th>'+L('দেরি','Late')+'</th><th>'+L('অনুপঃ','Abs')+'</th><th>'+L('ছুটি','Leave')+'</th><th>'+L('ঘণ্টা','Hours')+'</th><th>'+L('গড় ইন','Avg in')+'</th><th>'+L('দেরির মিনিট','Late min')+'</th><th>%</th><th>'+L('গত মাসের চেয়ে','vs last')+'</th></tr></thead><tbody>'
      +R.map(function(s,i){var d=s.dp;return '<tr><td>'+(s.work&&i<3&&s.pct>0?medal[i]+' ':'')+E(s.name)+'</td><td>'+N(s.pr)+'</td><td class="'+(s.late?'w':'')+'">'+N(s.late)+'</td><td class="'+(s.ab?'b':'')+'">'+N(s.ab)+'</td><td>'+N(s.lv)+'</td><td>'+N(s.hrs.toFixed(1))+'</td><td>'+hm(s.avg)+'</td><td>'+(s.lm?N(s.lm):'—')+'</td><td><b>'+N(s.pct)+'%</b></td><td class="'+(d==null?'':d>0?'g':d<0?'b':'')+'">'+(d==null||d===0?'—':(d>0?'▲':'▼')+N(Math.abs(d))+'%')+'</td></tr>';}).join('')
      +'</tbody><tfoot><tr><td><b>'+L('মোট','Total')+'</b></td><td>'+N(R.reduce(function(a,s){return a+s.pr;},0))+'</td><td>'+N(T.late)+'</td><td>'+N(T.ab)+'</td><td>'+N(R.reduce(function(a,s){return a+s.lv;},0))+'</td><td>'+N(T.hrs.toFixed(1))+'</td><td></td><td>'+N(R.reduce(function(a,s){return a+s.lm;},0))+'</td><td><b>'+N(T.pct)+'%</b></td><td></td></tr></tfoot></table></div></div>';
  }
  var rmon='';
  function foot(){return '<button class="btn btn-ghost" onclick="closeModal()">'+L('বন্ধ','Close')+'</button><button class="btn btn-ghost" onclick="atrCopy()">📋 '+L('কপি','Copy')+'</button><button class="btn btn-ghost" onclick="atrPrint()">🖨 '+L('প্রিন্ট','Print')+'</button><button class="btn btn-success" onclick="atrCsv()">📥 '+L('এক্সপোর্ট','Export')+'</button>';}
  window.axReport=function(){rmon=_axMonth();openModal('📊 '+L('মাসিক রিপোর্ট','Monthly report'),repBody(rmon),foot());try{$('modalBox').classList.add('tly-modal');}catch(e){}};
  window.atrGo=function(n){rmon=shiftM(rmon||_axMonth(),n);$('modalBody').innerHTML=repBody(rmon);};
  window.atrCsv=function(){var m=rmon||_axMonth();_exportRows([[L('স্টাফ','Staff'),L('উপস্থিত','Present'),L('দেরি','Late'),L('অনুপস্থিত','Absent'),L('ছুটি','Leave'),L('মোট ঘণ্টা','Hours'),L('ওভারটাইম','OT'),L('গড় ইন','Avg in'),L('দেরির মিনিট','Late min'),L('উপস্থিতি %','Attendance %')]].concat(data(m).map(function(s){return [s.name,s.pr,s.late,s.ab,s.lv,s.hrs.toFixed(1),s.ot.toFixed(1),hm(s.avg),s.lm,s.pct+'%'];})),{file:'Attendance-'+m,title:L('হাজিরা রিপোর্ট — ','Attendance report — ')+m});};
  window.atrCopy=function(){
    var m=rmon||_axMonth(),R=data(m),T=totals(R),sh=(DB.settings&&DB.settings.name)||'SuperShop';
    var t=['📊 *'+sh+'* — '+L('হাজিরা রিপোর্ট','Attendance report')+' ('+monthTitle(m)+')','',L('গড় উপস্থিতি: ','Avg attendance: ')+T.pct+'%'].concat(R.map(function(s,i){return (i+1)+'. '+s.name+' — '+s.pct+'% ('+L('দেরি ','late ')+s.late+L(', অনুপঃ ',', abs ')+s.ab+')';})).join('\n');
    var done=function(){toast(L('কপি হয়েছে ✅','Copied ✅'),'success');};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done).catch(function(){toast(L('কপি করা যায়নি','Copy failed'),'warn');});else toast(L('কপি করা যায়নি','Copy failed'),'warn');
  };
  window.atrPrint=function(){
    var m=rmon||_axMonth(),R=data(m),T=totals(R),sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop';
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Attendance report</title><style>body{font-family:system-ui,"Noto Sans Bengali",sans-serif;margin:22px;color:#111}h1{font-size:18px;margin:0}p{margin:2px 0 12px;color:#555;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #888;padding:5px 6px;text-align:center}th:first-child,td:first-child{text-align:left}th{background:#eee}tfoot td{font-weight:700;background:#f3f3f3}.sig{display:flex;gap:30px;margin-top:40px;font-size:11px}.sig div{flex:1;border-top:1px solid #111;padding-top:3px;text-align:center}</style></head><body><h1>'+E(sh)+' — '+L('মাসিক হাজিরা রিপোর্ট','Monthly attendance report')+'</h1><p>'+E(monthTitle(m))+' · '+L('গড় উপস্থিতি ','avg ')+T.pct+'%</p><table><thead><tr><th>'+L('স্টাফ','Staff')+'</th><th>'+L('উপস্থিত','Present')+'</th><th>'+L('দেরি','Late')+'</th><th>'+L('অনুপঃ','Abs')+'</th><th>'+L('ছুটি','Leave')+'</th><th>'+L('ঘণ্টা','Hours')+'</th><th>'+L('গড় ইন','Avg in')+'</th><th>%</th></tr></thead><tbody>'
      +R.map(function(s){return '<tr><td>'+E(s.name)+'</td><td>'+s.pr+'</td><td>'+s.late+'</td><td>'+s.ab+'</td><td>'+s.lv+'</td><td>'+s.hrs.toFixed(1)+'</td><td>'+hm(s.avg)+'</td><td>'+s.pct+'%</td></tr>';}).join('')
      +'</tbody></table><div class="sig"><div>'+L('প্রস্তুতকারী','Prepared by')+'</div><div>'+L('অনুমোদনকারী','Approved by')+'</div></div><script>setTimeout(function(){window.print()},400)<\/script></body></html>';
    try{var u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };

  /* ═════ ২. একসাথে হাজিরা ═════ */
  var BK='ss_atq_bulk';
  window.axBulk=function(){
    var ex=DB.settings.expectedCheckIn||'09:00',lb=lsj(BK,null);
    openModal('👥 '+L('একসাথে হাজিরা দিন','Bulk attendance'),
      '<div class="two-col"><div class="form-group"><label>'+L('শুরুর তারিখ','From')+'</label><input id="axbD" type="date" value="'+today()+'" max="'+today()+'" onchange="atrPrev()"></div><div class="form-group"><label>'+L('শেষ তারিখ','To')+'</label><input id="axbD2" type="date" value="'+today()+'" max="'+today()+'" onchange="atrPrev()"></div></div>'
      +'<div class="two-col"><div class="form-group"><label>'+L('ইন সময়','In time')+'</label><input id="axbI" type="time" value="'+ex+'"></div><div class="form-group"><label>'+L('আউট সময় (ঐচ্ছিক)','Out time (optional)')+'</label><input id="axbO" type="time"></div></div>'
      +'<div class="atr-op"><label><input type="checkbox" id="axbOff" checked onchange="atrPrev()"> '+L('সাপ্তাহিক/সরকারি ছুটির দিন বাদ','Skip days off')+'</label><label><input type="checkbox" id="axbLv" checked onchange="atrPrev()"> '+L('অনুমোদিত ছুটির দিন বাদ','Skip approved leave')+'</label></div>'
      +'<div class="atr-sel"><button type="button" class="btn btn-ghost btn-sm" onclick="atrAll(1)">'+L('সবাই','All')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="atrAll(0)">'+L('কেউ না','None')+'</button></div>'
      +'<div class="ax-pick">'+_axPeople().map(function(p){return '<label><input type="checkbox" class="axb" value="'+p.id+'" checked onchange="atrPrev()"> <span data-no-i18n>'+E(p.name)+'</span></label>';}).join('')+'</div>'
      +'<div id="atrPv" class="atr-pv" aria-live="polite"></div>'
      +(lb&&lb.ids&&lb.ids.length?'<div class="atr-ul" data-no-i18n><span>↩️ '+L('শেষ একসাথে এন্ট্রি: ','Last bulk entry: ')+N(lb.ids.length)+L('টি ('+new Date(lb.at).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+')','  ('+new Date(lb.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+')')+'</span><button type="button" class="btn btn-ghost btn-sm" onclick="atrUndo()">'+L('ফেরান','Undo')+'</button></div>':''),
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('বাতিল','Cancel')+'</button><button class="btn btn-success" onclick="axBulkDo()">✅ '+L('হাজিরা দিন','Add attendance')+'</button>');
    atrPrev();
  };
  window.atrAll=function(v){document.querySelectorAll('#modalBody .axb').forEach(function(c){c.checked=!!v;});atrPrev();};
  function plan(){
    var d1=($('axbD')||{}).value,d2=($('axbD2')||{}).value||d1;if(!d1)return {ok:[],ex:0,lv:0,off:0,bad:L('তারিখ দিন','Pick a date')};
    if(d2<d1)return {ok:[],ex:0,lv:0,off:0,bad:L('শেষ তারিখ শুরুর আগে','End is before start')};
    var days=[],t=new Date(d1+'T00:00:00'),e=new Date(d2+'T00:00:00');while(t<=e&&days.length<=31){days.push(localDate(t));t.setDate(t.getDate()+1);}
    if(days.length>31)return {ok:[],ex:0,lv:0,off:0,bad:L('সর্বোচ্চ ৩১ দিন','Max 31 days')};
    var skO=$('axbOff').checked,skL=$('axbLv').checked,ok=[],ex=0,lv=0,off=0;
    document.querySelectorAll('#modalBody .axb:checked').forEach(function(c){var p=_axPeople().find(function(x){return x.id===c.value;});if(!p)return;
      days.forEach(function(d){if(skO&&_axIsOff(d)){off++;return;}if(_axRec(p.id,d)){ex++;return;}if(skL&&_axLeave(p.id,d)){lv++;return;}ok.push({p:p,d:d});});});
    return {ok:ok,ex:ex,lv:lv,off:off,days:days.length};
  }
  window.atrPrev=function(){var o=$('atrPv');if(!o)return;var p=plan();
    o.className='atr-pv'+(p.bad||!p.ok.length?' warn':'');o.innerHTML=p.bad?'⚠️ '+p.bad:'<b>'+N(p.ok.length)+'</b> '+L('টি এন্ট্রি হবে','entries will be added')+(p.ex||p.lv||p.off?' <small>('+L('বাদ: আগে থেকে আছে ','skipped: existing ')+N(p.ex)+L(', ছুটি ',', leave ')+N(p.lv)+L(', বন্ধের দিন ',', days off ')+N(p.off)+')</small>':'');};
  window.axBulkDo=function(){
    var i=$('axbI').value,o=$('axbO').value;if(!i){toast(L('ইন সময় দিন','Enter in-time'),'warn');return;}
    var p=plan();if(p.bad||!p.ok.length){toast(p.bad||L('নতুন এন্ট্রি হবে না','Nothing to add'),'warn');return;}
    var ids=[];p.ok.forEach(function(x){var id='att'+uid();ids.push(id);DB.attendance.push({id:id,staffId:x.p.id,staffName:x.p.name,date:x.d,checkIn:new Date(x.d+'T'+i+':00').toISOString(),checkOut:o?new Date(x.d+'T'+o+':00').toISOString():null,note:'একসাথে এন্ট্রি'});});
    save(KEYS.attendance,DB.attendance);svj(BK,{ids:ids,at:new Date().toISOString()});
    try{logActivity('👥','একসাথে হাজিরা',ids.length+'টি');}catch(e){}
    closeModal();renderAttendance();toast(L('✅ '+N(ids.length)+'টি হাজিরা যোগ হয়েছে (ফেরানো যাবে)','✅ '+ids.length+' entries added (can be undone)'),'success');
  };
  window.atrUndo=function(){
    var lb=lsj(BK,null);if(!lb||!lb.ids)return;
    confirm2(L(N(lb.ids.length)+'টি এন্ট্রি মুছে ফেলবেন?','Remove '+lb.ids.length+' entries?'),function(){
      var set={};lb.ids.forEach(function(x){set[x]=1;});var n0=DB.attendance.length;DB.attendance=DB.attendance.filter(function(a){return !set[a.id];});
      save(KEYS.attendance,DB.attendance);localStorage.removeItem(BK);closeModal();renderAttendance();toast(L('↩️ '+N(n0-DB.attendance.length)+'টি ফেরানো হয়েছে','↩️ '+(n0-DB.attendance.length)+' removed'),'success');
    },L('হ্যাঁ, ফেরান','Yes, undo'),'btn-danger');
  };

  /* ═════ ৩. সাপ্তাহিক ছুটি / ঘণ্টা ═════ */
  function monthPreview(){
    var m=_axMonth(),n=_axDays(m),w=0,off=0,hol=0,H=lsj('ss_att_hol',[]);
    for(var i=1;i<=n;i++){var d=m+'-'+pad(i);if(_axIsOff(d)){off++;if(H.some(function(h){return h.d===d;}))hol++;}else w++;}
    return {m:m,w:w,off:off,hol:hol};
  }
  var oR=window.axRules;
  window.axRules=function(){
    var r=oR.apply(this,arguments);
    try{
      var b=document.getElementById('modalBody');if(!b||b.querySelector('.atr-ru'))return r;
      var g=DB.settings.lateGraceMinutes!=null?DB.settings.lateGraceMinutes:15,ex=DB.settings.expectedCheckIn||'09:00',P=monthPreview();
      b.insertAdjacentHTML('beforeend','<div class="atr-ru" data-no-i18n><div class="two-col"><div class="form-group"><label>'+L('সাধারণ আসার সময়','Standard check-in')+'</label><input id="atrE" type="time" value="'+E(ex)+'" oninput="atrRuPv()"></div><div class="form-group"><label>'+L('দেরির ছাড় (মিনিট)','Grace (minutes)')+'</label><input id="atrG" type="number" min="0" max="120" value="'+g+'" oninput="atrRuPv()"></div></div>'
        +'<div class="atr-pv" id="atrRp"></div><div class="atr-chs"><button type="button" class="btn btn-ghost btn-sm" onclick="ax2Hol()">🏖️ '+L('সরকারি ছুটির তালিকা','Holiday list')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="ax2Shift()">🕘 '+L('স্টাফভিত্তিক শিফট','Per-staff shifts')+'</button></div>'
        +'<p class="tly-note">'+L('এই মাসে কর্মদিন ','This month: ')+'<b>'+N(P.w)+'</b>'+L(' · বন্ধ ',' working · ')+'<b>'+N(P.off)+'</b>'+(P.hol?L(' (সরকারি ছুটি '+N(P.hol)+')',' ('+P.hol+' holidays)'):'')+L(' — সেভ করলে এটি নতুন করে গোনা হবে।',' off — recalculated on save.')+'</p></div>');
      atrRuPv();
    }catch(e){console.error(e);}
    return r;
  };
  window.atrRuPv=function(){
    var o=$('atrRp');if(!o)return;var e=($('atrE')||{}).value||'09:00',g=+($('atrG')||{}).value||0,p=e.split(':').map(Number),lim=p[0]*60+p[1]+g;
    o.innerHTML='⏰ '+L(hm(lim)+'-এর পরে এলে "দেরি" ধরা হবে','Check-in after '+hm(lim)+' counts as late');
  };
  var oS=window.axRulesSave;
  window.axRulesSave=function(){
    try{var e=$('atrE'),g=$('atrG');if(e&&g){if(e.value)DB.settings.expectedCheckIn=e.value;DB.settings.lateGraceMinutes=Math.max(0,parseInt(g.value)||0);save(KEYS.settings,DB.settings);}}catch(x){console.error(x);}
    return oS.apply(this,arguments);
  };
})();
