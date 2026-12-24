/* ══ হাজিরা টুলস প্লাস (v312): হাতে-পাবেন বেতন (কমিশন/অগ্রিম/বিনা বেতনে ছুটি), রেজিস্টারে স্টাফ বাছাই ও খালি ফর্ম ও Excel, টিম ক্যালেন্ডার ও ক্যালেন্ডারে এডিট ══ */
(function(){
  'use strict';
  if(typeof _axStats!=='function'||typeof ax3Pay!=='function'||typeof tlyPrGo!=='function'||typeof axxCal!=='function')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var money=function(n){return fmt(Math.round(n));};
  var pad=function(n){return String(n).padStart(2,'0');};
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var staffOf=function(id){return (DB.staff||[]).find(function(s){return s.id===id;})||{};};
  var monthTitle=function(m){var p=m.split('-').map(Number);return new Date(p[0],p[1]-1,1).toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'});};
  var shiftM=function(m,n){var p=m.split('-').map(Number),d=new Date(p[0],p[1]-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1);};

  /* ═════ ১. হাতে-পাবেন বেতন ═════ */
  var pm2='';
  var oShift=window.ax3Shift;
  window.ax3Shift=function(n){pm2=shiftM(pm2||_axMonth(),n);return oShift.apply(this,arguments);};
  var PYK='ss_att_pay',ADV='ss_atq_adv';
  function workDays(m){var n=0;for(var i=1;i<=_axDays(m);i++)if(!_axIsOff(m+'-'+pad(i)))n++;return n;}
  function unpaidDays(id,m){
    var n=_axDays(m),c=0;
    (DB.leaves||[]).forEach(function(l){if(l.staffId!==id||l.status!=='approved'||!/বিনা|unpaid|without/i.test(String(l.type||'')))return;
      for(var i=1;i<=n;i++){var d=m+'-'+pad(i);if(d>=l.from&&d<=l.to&&!_axIsOff(d))c++;}});
    return c;
  }
  function advLeft(id){return (DB.settings.advances||[]).filter(function(a){return a.staffId===id&&!a.deducted;}).reduce(function(t,a){var r=+a.rec||(a.deducted&&a.rec==null?+a.amount:0);return t+Math.max(0,(+a.amount||0)-r);},0);}
  function rows(m){
    var c=Object.assign({lateN:3,otMul:1.5,absent:true},_asLS(PYK,{})),W=Math.max(1,workDays(m)),useAdv=!!lsj(ADV,0);
    return _axStats(m).filter(function(s){return s.id!=='owner'&&(+staffOf(s.id).salary||0)>0;}).map(function(s){
      var st=staffOf(s.id),sal=+st.salary||0,daily=sal/W,hr=daily/(_axH(s.id)||8);
      var adj=s.ot*hr*c.otMul-(c.absent?s.ab*daily:0)-(c.lateN>0?Math.floor(s.late/c.lateN)*daily:0);
      var ud=unpaidDays(s.id,m),udAmt=ud*daily,pct=+st.commissionPct||0;
      var sales=pct>0?(DB.sales||[]).filter(function(x){return (x.staffId||'owner')===s.id&&x.status!=='Cancelled'&&x.status!=='Returned'&&localMonth(x.time||x.date)===m;}).reduce(function(a,x){return a+(+x.total||0);},0):0;
      var com=Math.round(sales*pct/100),adv=advLeft(s.id);
      return {id:s.id,name:s.name,sal:sal,adj:adj,ud:ud,udAmt:udAmt,com:com,adv:adv,nocheck:s.nocheck,take:sal+adj-udAmt+com-(useAdv?adv:0)};
    });
  }
  window.atqAdv=function(v){svj(ADV,v?1:0);window.ax3Pay(true);};
  function payHtml(m){
    var R=rows(m);if(!R.length)return '';var useAdv=!!lsj(ADV,0),tot=R.reduce(function(a,x){return a+x.take;},0);
    return '<div class="atq-p" data-no-i18n><h4>💼 '+L('হাতে পাবেন (আনুমানিক)','Estimated take-home')+'</h4>'
      +'<label class="tly-sw"><input type="checkbox" '+(useAdv?'checked':'')+' onchange="atqAdv(this.checked)"><span>'+L('বাকি অগ্রিম কেটে নিন','Recover outstanding advances')+'</span></label>'
      +'<div class="ax-rscroll"><table class="tly-tb"><thead><tr><th>'+L('স্টাফ','Staff')+'</th><th>'+L('বেতন','Salary')+'</th><th>'+L('হাজিরা সমন্বয়','Attendance adj.')+'</th><th>'+L('বিনা বেতনে ছুটি','Unpaid leave')+'</th><th>'+L('কমিশন','Commission')+'</th><th>'+L('অগ্রিম বাকি','Advance')+'</th><th>'+L('হাতে পাবেন','Take-home')+'</th></tr></thead><tbody>'
      +R.map(function(x){return '<tr><td>'+E(x.name)+(x.nocheck?' <small class="atq-w" title="'+L('চেক-আউট ভোলা দিন','Missing check-outs')+'">⚠️'+N(x.nocheck)+'</small>':'')+'</td><td>'+money(x.sal)+'</td><td class="'+(x.adj<0?'bad':x.adj>0?'ok':'')+'">'+(x.adj>0?'+':'')+money(x.adj)+'</td><td>'+(x.ud?'−'+money(x.udAmt)+' <small>('+N(x.ud)+L('দিন','d')+')</small>':'—')+'</td><td>'+(x.com?'+'+money(x.com):'—')+'</td><td>'+(x.adv?(useAdv?'−':'')+money(x.adv):'—')+'</td><td><b>'+money(x.take)+'</b></td></tr>';}).join('')
      +'</tbody><tfoot><tr><td colspan="6"><b>'+L('মোট','Total')+'</b></td><td><b>'+money(tot)+'</b></td></tr></tfoot></table></div>'
      +'<div class="atq-bt"><button type="button" class="btn btn-ghost btn-sm" onclick="atqPayPrint()">🖨 '+L('সারসংক্ষেপ প্রিন্ট','Print summary')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="atqPayCsv()">📥 CSV</button></div>'
      +'<p class="tly-note">'+L('কমিশন = বিক্রি × কমিশন %। বিনা বেতনে ছুটি = অনুমোদিত ছুটি যার ধরনে "বিনা বেতনে" আছে। এটি হিসাব-সহায়ক; চূড়ান্ত বেতন পেরোল পেজে।','Commission = sales × commission %. Unpaid leave = approved leave whose type says unpaid. This is a guide; final pay is on the Payroll page.')+'</p></div>';
  }
  var oPay=window.ax3Pay;
  window.ax3Pay=function(keep){
    var r=oPay.apply(this,arguments);
    try{var b=document.getElementById('modalBody');if(b&&b.querySelector('.tly-tb')&&!b.querySelector('.atq-p')){var note=b.querySelector('.tly-note');var h=payHtml(pm2||_axMonth());if(h)(note||b.firstElementChild).insertAdjacentHTML(note?'afterend':'beforeend',h);}}catch(e){console.error(e);}
    return r;
  };
  window.atqPayCsv=function(){var m=pm2||_axMonth(),R=rows(m);if(!R.length)return;
    _exportRows([[L('স্টাফ','Staff'),L('বেতন','Salary'),L('হাজিরা সমন্বয়','Attendance adj.'),L('বিনা বেতনে ছুটি','Unpaid leave'),L('কমিশন','Commission'),L('অগ্রিম বাকি','Advance'),L('হাতে পাবেন','Take-home')]].concat(R.map(function(x){return [x.name,Math.round(x.sal),Math.round(x.adj),Math.round(x.udAmt),x.com,Math.round(x.adv),Math.round(x.take)];})),{file:'Pay-summary-'+m,title:L('বেতন সারসংক্ষেপ ','Pay summary ')+m});};
  window.atqPayPrint=function(){
    var m=pm2||_axMonth(),R=rows(m),sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',n=function(v){return Math.round(v).toLocaleString('en-US');},tot=R.reduce(function(a,x){return a+x.take;},0);
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Pay summary</title><style>body{font-family:system-ui,"Noto Sans Bengali",sans-serif;margin:22px;color:#111}h1{font-size:18px;margin:0}p{margin:2px 0 12px;color:#555;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #888;padding:6px;text-align:right}th:first-child,td:first-child{text-align:left}th{background:#eee}.sig{display:flex;gap:30px;margin-top:40px;font-size:11px}.sig div{flex:1;border-top:1px solid #111;padding-top:3px;text-align:center}</style></head><body><h1>'+E(sh)+' — '+L('বেতন সারসংক্ষেপ','Pay summary')+'</h1><p>'+E(monthTitle(m))+'</p><table><thead><tr><th>'+L('স্টাফ','Staff')+'</th><th>'+L('বেতন','Salary')+'</th><th>'+L('হাজিরা সমন্বয়','Adj.')+'</th><th>'+L('বিনা বেতনে','Unpaid')+'</th><th>'+L('কমিশন','Comm.')+'</th><th>'+L('অগ্রিম','Adv.')+'</th><th>'+L('হাতে পাবেন','Take-home')+'</th></tr></thead><tbody>'
      +R.map(function(x){return '<tr><td>'+E(x.name)+'</td><td>'+n(x.sal)+'</td><td>'+n(x.adj)+'</td><td>'+n(-x.udAmt)+'</td><td>'+n(x.com)+'</td><td>'+(lsj(ADV,0)?n(-x.adv):n(x.adv))+'</td><td><b>'+n(x.take)+'</b></td></tr>';}).join('')+'<tr><td colspan="6"><b>'+L('মোট','Total')+'</b></td><td><b>'+n(tot)+'</b></td></tr></tbody></table><div class="sig"><div>'+L('প্রস্তুতকারী','Prepared by')+'</div><div>'+L('অনুমোদনকারী','Approved by')+'</div></div><script>setTimeout(function(){window.print()},400)<\/script></body></html>';
    try{var u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };

  /* ═════ ২. রেজিস্টার প্রিন্ট ═════ */
  var rm2='',PRK='ss_atq_pr';
  var prO=function(){return Object.assign({off:[],blank:0},lsj(PRK,{}));};
  var prOpt=function(){return Object.assign({hrs:true,sig:true,tot:true},_asLS('ss_att_prn',{}));};
  var rmon=function(){return rm2||_axMonth();};
  function proc(host){
    var o=prO(),m=rmon(),ST=_axStats(m),trs=[].slice.call(host.querySelectorAll('.tly-doc tbody tr:not(.tt)'));
    trs.forEach(function(tr,i){var s=ST[i];if(s&&o.off.indexOf(s.id)>=0)tr.remove();});
    if(o.blank){host.querySelectorAll('.tly-doc tbody td.d').forEach(function(td){td.textContent='';td.classList.remove('ab');});host.querySelectorAll('.tly-doc tbody td:not(.d):not(.c):not(.nm)').forEach(function(td){td.textContent='';});host.querySelectorAll('.tly-doc tr.tt').forEach(function(t){t.remove();});}
    return host;
  }
  function prBlock(){
    var o=prO(),P=_axStats(rmon());
    return '<div class="atq-pr" data-no-i18n><div class="atq-chs">'+P.map(function(s){var on=o.off.indexOf(s.id)<0;return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="atqPrTog(\''+E(s.id)+'\')">'+E(s.name)+'</button>';}).join('')+'</div>'
      +'<div class="atq-bt"><label class="tly-sw"><input type="checkbox" '+(o.blank?'checked':'')+' onchange="atqPrBlank(this.checked)"><span>'+L('খালি রেজিস্টার (হাতে ভরার জন্য)','Blank register (to fill by hand)')+'</span></label><button type="button" class="btn btn-ghost btn-sm" onclick="atqPrXlsx()">📥 Excel</button></div></div>';
  }
  function refresh(){
    var b=document.getElementById('modalBody');if(!b||!b.querySelector('.tly-pv'))return;
    if(!b.querySelector('.atq-pr')){var h=b.querySelector('.tly-pvh');if(h)h.insertAdjacentHTML('beforebegin',prBlock());}
    proc(b.querySelector('.tly-pv'));
  }
  window.atqPrTog=function(id){var o=prO(),i=o.off.indexOf(id);if(i>=0)o.off.splice(i,1);else o.off.push(id);svj(PRK,o);rerender();};
  window.atqPrBlank=function(v){var o=prO();o.blank=v?1:0;svj(PRK,o);rerender();};
  function rerender(){var b=document.getElementById('modalBody');if(!b)return;var h=b.querySelector('.atq-pr');if(h)h.remove();var pv=b.querySelector('.tly-pv');
    if(pv){pv.innerHTML=window.tlyDoc(rmon(),prOpt());}refresh();}
  ['ax3Print'].forEach(function(n){var o=window[n];window[n]=function(){rm2='';var r=o.apply(this,arguments);try{refresh();}catch(e){console.error(e);}return r;};});
  var oS=window.tlyPrShift;window.tlyPrShift=function(n){rm2=shiftM(rmon(),n);var r=oS.apply(this,arguments);try{refresh();}catch(e){console.error(e);}return r;};
  var oSet=window.tlyPrSet;window.tlyPrSet=function(){var r=oSet.apply(this,arguments);try{refresh();}catch(e){console.error(e);}return r;};
  window.tlyPrGo=function(){
    var pa=$('printArea');if(!pa)return;var tmp=document.createElement('div');tmp.innerHTML=window.tlyDoc(rmon(),prOpt());proc(tmp);pa.innerHTML=tmp.innerHTML;
    var st=document.createElement('style');st.id='ax3Page';st.textContent='@page{size:A4 landscape;margin:8mm}';document.head.appendChild(st);
    Object.assign(pa.style,{display:'block',position:'fixed',top:'0',left:'0',zIndex:'9999',background:'#fff',color:'#000',width:'100%'});
    var done=false,fin=function(){if(done)return;done=true;pa.style.cssText='display:none';pa.innerHTML='';var s=$('ax3Page');if(s)s.remove();window.removeEventListener('afterprint',fin);};
    window.addEventListener('afterprint',fin);setTimeout(function(){try{window.print();}catch(e){}setTimeout(fin,1500);},150);
  };
  window.atqPrXlsx=function(){
    var m=rmon(),n=_axDays(m),o=prO(),sym={p:'✓',late:'L',a:'✕',l:'Lv',o:'–'},head=[L('স্টাফ','Staff')];
    for(var i=1;i<=n;i++)head.push(i);head.push(L('উপস্থিত','Present'),L('দেরি','Late'),L('অনুপস্থিত','Absent'),L('ছুটি','Leave'));
    var data=_axStats(m).filter(function(s){return o.off.indexOf(s.id)<0;}).map(function(s){var r=[s.name];for(var i=1;i<=n;i++){var d=m+'-'+pad(i),st=_axState(s.id,d);r.push(o.blank?'':(st===''?'':(sym[st]||'')));}return r.concat(o.blank?['','','','']:[s.pr,s.late,s.ab,s.lv]);});
    _exportRows([head].concat(data),{file:'Attendance-register-'+m,title:L('হাজিরা রেজিস্টার ','Attendance register ')+m});
  };

  /* ═════ ৩. ক্যালেন্ডার ═════ */
  function curCal(){var m=document.querySelector('.axx-modal .axx-top select'),c=document.querySelector('.axx-modal .axx-d');return {id:m&&m.value,mon:c?(c.getAttribute('aria-label')||'').slice(0,7):_axMonth()};}
  function calStats(id,m){
    var n=_axDays(m),t=today(),ins=[],late=0,streak=0,best=0,hrs=0;
    for(var i=1;i<=n;i++){var d=m+'-'+pad(i),st=_axState(id,d),r=_axRec(id,d);
      if(st==='p'||st==='late'){streak++;best=Math.max(best,streak);if(r&&r.checkIn){var c=new Date(r.checkIn);ins.push(c.getHours()*60+c.getMinutes());}hrs+=r?_axHrs(r):0;}
      else if(st==='a'){streak=0;}
    }
    var avg=ins.length?Math.round(ins.reduce(function(a,b){return a+b;},0)/ins.length):null;
    return {avg:avg,best:best,hrs:hrs};
  }
  function decCal(){
    var b=document.getElementById('modalBody');if(!b||!b.querySelector('.axx-sum'))return;
    b.querySelectorAll('.atq-cs').forEach(function(x){x.remove();});
    var c=curCal();if(!c.id)return;var S=calStats(c.id,c.mon);
    var tm=S.avg==null?'—':pad(Math.floor(S.avg/60))+':'+pad(S.avg%60);
    b.querySelector('.axx-sum').insertAdjacentHTML('afterend','<div class="atq-cs" data-no-i18n><span>🕘 '+L('গড় আসার সময় ','Avg check-in ')+'<b>'+tm+'</b></span><span>🔥 '+L('টানা উপস্থিতি ','Best streak ')+'<b>'+N(S.best)+L(' দিন',' d')+'</b></span><span>⏱️ '+L('মোট ঘণ্টা ','Hours ')+'<b>'+N(S.hrs.toFixed(1))+'</b></span></div>');
    var top=b.querySelector('.axx-top');if(top&&!top.querySelector('.atq-tb'))top.insertAdjacentHTML('beforeend','<button type="button" class="btn btn-ghost btn-sm atq-tb" onclick="axqTeam(\''+c.mon+'\')">👥 '+L('টিম','Team')+'</button>');
  }
  var oCal=window.axxCal;window.axxCal=function(){var r=oCal.apply(this,arguments);try{decCal();}catch(e){console.error(e);}return r;};
  var oDay=window.axxDay;
  window.axxDay=function(k){var r=oDay.apply(this,arguments);try{var c=curCal(),rec=_axRec(c.id,k),o=$('axxDet');if(o&&!o.querySelector('.atq-ed')&&k<=today())o.insertAdjacentHTML('beforeend',' <button type="button" class="btn btn-ghost btn-sm atq-ed" onclick="axqEdit(\''+E(c.id)+'\',\''+k+'\')">✏️ '+(rec?L('এডিট','Edit'):L('হাজিরা দিন','Add'))+'</button>');}catch(e){console.error(e);}return r;};
  window.axqEdit=function(id,k){var r=_axRec(id,k);if(r){openManualAttendanceModal(r.id);return;}openManualAttendanceModal();setTimeout(function(){try{$('ma_staff').value=id;$('ma_date').value=k;}catch(e){}},50);};

  var tmo='',tsel='';
  window.axqTeam=function(m,keep){
    tmo=m||tmo||_axMonth();var P=_axPeople(),n=_axDays(tmo),p=tmo.split('-').map(Number),first=new Date(p[0],p[1]-1,1).getDay(),t=today(),cells=[],best=null,worst=null,sum=0,cnt=0;
    for(var i=0;i<first;i++)cells.push('<i></i>');
    for(var d=1;d<=n;d++){var k=tmo+'-'+pad(d);
      if(_axIsOff(k)){cells.push('<button type="button" class="atq-d off" onclick="axqDay(\''+k+'\')"><b>'+N(d)+'</b></button>');continue;}
      if(k>t){cells.push('<button type="button" class="atq-d fut" disabled><b>'+N(d)+'</b></button>');continue;}
      var pr=0,ac=0;P.forEach(function(x){var s=_axState(x.id,k);if(s==='l')return;ac++;if(s==='p'||s==='late')pr++;});
      var pc=ac?Math.round(pr/ac*100):0;sum+=pc;cnt++;if(!best||pc>best.v)best={k:k,v:pc};if(!worst||pc<worst.v)worst={k:k,v:pc};
      cells.push('<button type="button" class="atq-d" style="--a:'+(pc/100).toFixed(2)+'" onclick="axqDay(\''+k+'\')" aria-label="'+k+' '+pc+'%"><b>'+N(d)+'</b><small>'+N(pr)+'/'+N(ac)+'</small></button>');
    }
    var html='<div class="atq-tc" data-no-i18n><div class="atq-nv"><button type="button" class="btn btn-ghost btn-sm" onclick="axqTeam(\''+shiftM(tmo,-1)+'\',1)" aria-label="'+L('আগের মাস','Previous month')+'">◀</button><b>'+E(monthTitle(tmo))+'</b><button type="button" class="btn btn-ghost btn-sm" onclick="axqTeam(\''+shiftM(tmo,1)+'\',1)" aria-label="'+L('পরের মাস','Next month')+'">▶</button></div>'
      +'<div class="atq-cs"><span>📊 '+L('গড় উপস্থিতি ','Avg attendance ')+'<b>'+N(cnt?Math.round(sum/cnt):0)+'%</b></span>'+(best?'<span>🔝 '+best.k.slice(8)+' · '+N(best.v)+'%</span>':'')+(worst&&worst.k!==(best||{}).k?'<span>🔻 '+worst.k.slice(8)+' · '+N(worst.v)+'%</span>':'')+'</div>'
      +'<div class="axx-wk" aria-hidden="true">'+(en()?['S','M','T','W','T','F','S']:['র','সো','ম','বু','বৃ','শু','শ']).map(function(x){return '<span>'+x+'</span>';}).join('')+'</div><div class="atq-g">'+cells.join('')+'</div><div id="atqDet" class="axx-det" aria-live="polite">'+L('কোনো দিনে ট্যাপ করুন — কে আসেননি দেখুন','Tap a day to see who was absent')+'</div></div>';
    if(keep&&$('modalBox')&&$('modalBox').classList.contains('atq-modal')){$('modalBody').innerHTML=html;return;}
    openModal('👥 '+L('টিম ক্যালেন্ডার','Team calendar'),html,'<button class="btn btn-primary" onclick="closeModal()">'+L('বন্ধ','Close')+'</button>');$('modalBox').classList.add('atq-modal','axx-modal');
  };
  window.axqDay=function(k){
    var o=$('atqDet');if(!o)return;var P=_axPeople(),g={a:[],late:[],l:[],p:[],o:[]};
    P.forEach(function(x){var s=_axState(x.id,k);if(g[s])g[s].push(x);});
    var L2={a:L('অনুপস্থিত','Absent'),late:L('দেরিতে','Late'),l:L('ছুটিতে','On leave'),p:L('সময়মতো','On time')};
    o.innerHTML='<b>'+k+'</b>'+['a','late','l','p'].filter(function(s){return g[s].length;}).map(function(s){return '<div class="atq-gr"><small>'+L2[s]+' ('+N(g[s].length)+')</small><div>'+g[s].map(function(x){var edit=(s==='a'&&k<=today())?' onclick="axqEdit(\''+E(x.id)+'\',\''+k+'\')" title="'+L('হাজিরা দিন','Add attendance')+'"':'';return '<span class="atq-pn '+s+'"'+edit+'>'+E(x.name)+'</span>';}).join('')+'</div></div>';}).join('')||(' — '+L('সাপ্তাহিক/সরকারি ছুটি','Day off'));
  };
  var oc2=window.closeModal;window.closeModal=function(){var r=oc2.apply(this,arguments);try{$('modalBox').classList.remove('atq-modal');}catch(e){}return r;};
  function pageBtn(){var b=$('ax2Btns');if(!b||b.querySelector('.atq-pb'))return;b.insertAdjacentHTML('beforeend','<button class="btn btn-ghost btn-sm atq-pb" onclick="axqTeam()">👥 '+L('টিম ক্যালেন্ডার','Team calendar')+'</button>');}
  var oR=window.renderAttendance;window.renderAttendance=function(){var r=oR.apply(this,arguments);try{pageBtn();}catch(e){console.error(e);}return r;};
})();
