/* v293: courier report (period/KPI/totals/issues) + customer requests (filters/age/contact/history) */
(function(){
  var rqzF='all',rpzP=0;
  var E=function(s){return typeof _otE==='function'?_otE(s):String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var EN=function(){return window.LANG==='en';};
  var Lb=function(bn,en){return EN()?en:bn;};
  var bn=function(n){return typeof _asBn==='function'?_asBn(n):String(n);};
  function oTime(o){
    var t=o.date||o.time||o.createdAt||o.ts;var d=t?new Date(t):null;
    if(!d||isNaN(d)){var m=/(\d{12,})/.exec(String(o.id||''));d=m?new Date(+m[1]):null;}
    return d&&!isNaN(d)?d:null;
  }
  function ago(iso){
    var d=new Date(iso);if(isNaN(d))return {t:'',h:0};
    var h=(Date.now()-d)/3600e3;
    var t=h<1?Lb('এইমাত্র','just now'):h<24?bn(Math.floor(h))+Lb(' ঘণ্টা আগে','h ago'):bn(Math.floor(h/24))+Lb(' দিন আগে','d ago');
    return {t:t,h:h};
  }
  function wa(p){p=String(p||'').replace(/\D/g,'');if(!p)return '';if(p.indexOf('880')===0)return p;if(p.charAt(0)==='0')return '88'+p;return '880'+p;}

  /* ---------- courier report ---------- */
  function stats(days){
    var from=days?Date.now()-days*864e5:0,M={},iss={};
    DB.orders.forEach(function(o){
      if(!o.courierService||o.status==='Cancelled')return;
      var t=oTime(o);if(from&&t&&t.getTime()<from)return;
      var m=M[o.courierService]=M[o.courierService]||{k:o.courierService,n:0,d:0,fail:0,ret:0,fee:0,cod:0,days:[]};
      m.n++;m.fee+=+o.courierFee||0;
      if(o.courierIssue){if(o.courierIssue==='returned')m.ret++;else m.fail++;iss[o.courierIssue]=(iss[o.courierIssue]||0)+1;}
      if(o.courierStatus==='Delivered'||o.status==='Delivered'){
        m.d++;m.cod+=o.courierCod!=null?+o.courierCod||0:0;
        var s=typeof _dvShipDate==='function'?_dvShipDate(o):null,h=(o.courierHistory||[]).filter(function(x){return x.status==='Delivered';}).pop();
        if(s&&h)m.days.push((new Date(h.time)-s)/864e5);
      }
    });
    var L=Object.keys(M).map(function(k){var m=M[k];m.avg=m.days.length?m.days.reduce(function(a,b){return a+b;},0)/m.days.length:null;return m;}).sort(function(a,b){return b.n-a.n;});
    return {L:L,iss:iss};
  }
  function repHtml(){
    var R=stats(rpzP),L=R.L;
    var chips=[[0,Lb('সব','All')],[7,Lb('৭ দিন','7 days')],[30,Lb('৩০ দিন','30 days')],[90,Lb('৯০ দিন','90 days')]].map(function(c){
      return '<button class="rpz-chip'+(rpzP===c[0]?' on':'')+'" onclick="rpzPeriod('+c[0]+')">'+c[1]+'</button>';}).join('');
    if(!L.length)return '<div class="rpz-chips">'+chips+'</div><div class="rpz-empty">'+Lb('এই সময়ে কুরিয়ার দেওয়া কোনো অর্ডার নেই। অন্য সময় বেছে নিন।','No courier orders in this period. Try another range.')+'</div>';
    var T=L.reduce(function(a,s){a.n+=s.n;a.d+=s.d;a.bad+=s.fail+s.ret;a.fee+=s.fee;a.cod+=s.cod;return a;},{n:0,d:0,bad:0,fee:0,cod:0});
    var allDays=[];L.forEach(function(s){allDays=allDays.concat(s.days);});
    var avg=allDays.length?allDays.reduce(function(a,b){return a+b;},0)/allDays.length:null;
    var best=L.filter(function(s){return s.n>=2;}).sort(function(a,b){return b.d/b.n-a.d/a.n;})[0];
    var fast=L.filter(function(s){return s.avg!=null;}).sort(function(a,b){return a.avg-b.avg;})[0];
    var kp=function(v,l,c){return '<div class="rpz-k"><b'+(c?' style="color:'+c+'"':'')+' data-no-i18n>'+v+'</b><small>'+l+'</small></div>';};
    var kpis='<div class="rpz-kpi">'+kp(bn(T.n),Lb('মোট পার্সেল','Parcels'))+kp(bn(Math.round(T.d/T.n*100))+'%',Lb('পৌঁছানোর হার','Delivered'),'var(--success)')+kp(bn(T.bad),Lb('সমস্যা/ফেরত','Issues'),T.bad?'var(--danger)':'')+kp('৳'+bn(Math.round(T.fee)),Lb('মোট চার্জ','Courier fees'))+'</div>';
    var rows=L.map(function(s){
      var p=Math.round(s.d/s.n*100),bad=s.fail+s.ret;
      var badge=(best&&s.k===best.k?' <span title="'+Lb('সেরা হার','Best rate')+'">🏆</span>':'')+(fast&&s.k===fast.k?' <span title="'+Lb('সবচেয়ে দ্রুত','Fastest')+'">⚡</span>':'');
      var col=p>=90?'var(--success)':p>=70?'var(--warning)':'var(--danger)';
      return '<div class="rpz-r"><div class="rpz-n"><b data-no-i18n>'+E(s.k)+'</b>'+badge+'<span class="rpz-pct" style="color:'+col+'" data-no-i18n>'+bn(p)+'%</span></div>'+
        '<div class="rpz-bar"><span style="width:'+p+'%;background:'+col+'"></span></div>'+
        '<div class="rpz-m" data-no-i18n><span>📦 '+bn(s.n)+'</span><span>✅ '+bn(s.d)+'</span><span'+(bad?' class="bad"':'')+'>⚠️ '+bn(bad)+'</span><span>⏱ '+(s.avg==null?'—':bn(s.avg.toFixed(1))+Lb(' দিন','d'))+'</span><span>৳'+bn(Math.round(s.fee))+'</span></div></div>';
    }).join('');
    var tot='<div class="rpz-tot" data-no-i18n><b>'+Lb('মোট','Total')+'</b><span>📦 '+bn(T.n)+'</span><span>✅ '+bn(T.d)+'</span><span>⚠️ '+bn(T.bad)+'</span><span>⏱ '+(avg==null?'—':bn(avg.toFixed(1))+Lb(' দিন','d'))+'</span><span>৳'+bn(Math.round(T.fee))+'</span><span>COD ৳'+bn(Math.round(T.cod))+'</span></div>';
    var ik=Object.keys(R.iss).sort(function(a,b){return R.iss[b]-R.iss[a];});
    var ib=ik.length?'<div class="rpz-iss"><h4>'+Lb('সমস্যার কারণ','Issue reasons')+'</h4>'+ik.map(function(k){var lbl=(typeof _DV_ISS!=='undefined'&&_DV_ISS[k])||k;return '<div><span data-no-i18n>'+E(lbl)+'</span><b data-no-i18n>'+bn(R.iss[k])+'</b></div>';}).join('')+'</div>':'<div class="rpz-ok">🎉 '+Lb('এই সময়ে কোনো ডেলিভারি সমস্যা নেই','No delivery issues in this period')+'</div>';
    return '<div class="rpz-chips">'+chips+'</div>'+kpis+'<div class="rpz-list">'+rows+'</div>'+tot+ib;
  }
  window.dvReport=function(){
    openModal('📊 '+Lb('কুরিয়ার রিপোর্ট','Courier report'),'<div class="rpz" id="rpzBody">'+repHtml()+'</div>',
      '<button class="btn btn-ghost" onclick="rpzExport()">📥 '+Lb('এক্সপোর্ট','Export')+'</button><button class="btn btn-primary" onclick="dvDash()">← '+Lb('ফিরে যান','Back')+'</button>');
  };
  window.rpzPeriod=function(d){rpzP=d;var b=document.getElementById('rpzBody');if(b)b.innerHTML=repHtml();};
  window.rpzExport=function(){
    var R=stats(rpzP);if(!R.L.length){toast(Lb('কোনো ডেটা নেই','No data'),'warn');return;}
    var rows=[['কুরিয়ার','পার্সেল','পৌঁছেছে','পৌঁছানোর %','সমস্যা','ফেরত','গড় দিন','চার্জ','COD']];
    R.L.forEach(function(s){rows.push([s.k,s.n,s.d,Math.round(s.d/s.n*100),s.fail,s.ret,s.avg==null?'':s.avg.toFixed(1),Math.round(s.fee),Math.round(s.cod)]);});
    if(typeof _exportRows==='function')_exportRows(rows,{file:'Courier-Report-'+today(),title:'কুরিয়ার রিপোর্ট'});
    else if(typeof _exportCsv==='function')_exportCsv(rows,'Courier-Report-'+today());
  };

  /* ---------- customer requests ---------- */
  function items(){
    var L=[];
    DB.orders.forEach(function(o){
      var c=o.cancelRequest;
      if(c&&c.status)L.push({o:o,k:'c',x:c,open:c.status==='pending',time:c.time});
      (o.issues||[]).forEach(function(x){L.push({o:o,k:'i',x:x,open:x.status==='open',time:x.time});});
    });
    return L;
  }
  function card(it){
    var o=it.o,x=it.x,id=E(o.id),a=ago(it.time),old=it.open&&a.h>=48;
    var what=it.k==='c'?'❌ '+Lb('বাতিলের অনুরোধ','Cancel request')+': '+E(_otCR[x.reason]||''):E(_otIS[x.type]||'');
    var note=x.note?'<div class="rqz-note" data-no-i18n>“'+E(x.note)+'”</div>':'';
    var st=it.open?'':'<span class="rqz-st '+(x.status==='approved'||x.status==='resolved'?'ok':'no')+'">'+(x.status==='approved'?Lb('গৃহীত','Approved'):x.status==='rejected'?Lb('নাকচ','Rejected'):Lb('সমাধান হয়েছে','Resolved'))+'</span>';
    var reply=!it.open&&x.reply?'<div class="rqz-note" data-no-i18n>💬 '+E(x.reply)+'</div>':'';
    var ph=String(o.custPhone||'').replace(/[^\d+]/g,'');
    var contact=ph?'<a class="btn btn-ghost btn-sm" href="tel:'+E(ph)+'" aria-label="Call">📞</a><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/'+wa(ph)+'" aria-label="WhatsApp">💬</a>':'';
    var acts=it.open?(it.k==='c'?'<button class="btn btn-danger btn-sm" onclick="otDecide(\''+id+'\',\'approve\')">✔ '+Lb('বাতিল করুন','Cancel order')+'</button><button class="btn btn-ghost btn-sm" onclick="otDecide(\''+id+'\',\'reject\')">✖ '+Lb('না','Reject')+'</button>':'<button class="btn btn-success btn-sm" onclick="otResolve(\''+id+'\',\''+E(x.id)+'\')">✔ '+Lb('সমাধান','Resolve')+'</button>'):'';
    return '<div class="rqz-c'+(old?' old':'')+'"><div class="rqz-h"><b data-no-i18n>'+id+'</b><span class="rqz-age'+(old?' hot':'')+'" data-no-i18n>'+(old?'🔥 ':'')+a.t+'</span>'+st+'</div>'+
      '<div class="rqz-who" data-no-i18n>'+E(o.custName||'')+(o.custPhone?' · '+E(o.custPhone):'')+' · ৳'+bn(Math.round(o.total||0))+'</div>'+
      '<div class="rqz-what">'+what+'</div>'+note+reply+
      '<div class="dv-a rqz-a">'+acts+contact+'<button class="btn btn-ghost btn-sm" onclick="closeModal();viewOrder(\''+id+'\')" aria-label="View">👁️</button></div></div>';
  }
  window.otAdmin=function(){
    var all=items(),open=all.filter(function(i){return i.open;}),hist=all.filter(function(i){return !i.open;});
    var nc=open.filter(function(i){return i.k==='c';}).length,ni=open.length-nc;
    var show=rqzF==='hist'?hist.sort(function(a,b){return new Date(b.time)-new Date(a.time);}):open.filter(function(i){return rqzF==='all'||(rqzF==='c'?i.k==='c':i.k==='i');}).sort(function(a,b){return new Date(a.time)-new Date(b.time);});
    var tab=function(k,l,n){return '<button class="rpz-chip'+(rqzF===k?' on':'')+'" onclick="rqzF(\''+k+'\')">'+l+' <span class="rqz-n">'+bn(n)+'</span></button>';};
    var chips='<div class="rpz-chips">'+tab('all',Lb('সব','All'),open.length)+tab('c',Lb('বাতিল','Cancel'),nc)+tab('i',Lb('সমস্যা','Issues'),ni)+tab('hist',Lb('ইতিহাস','History'),hist.length)+'</div>';
    var body=show.length?show.map(card).join(''):'<div class="rpz-empty">'+(rqzF==='hist'?Lb('এখনো কোনো নিষ্পত্তি হওয়া অনুরোধ নেই','No handled requests yet'):'🎉 '+Lb('কোনো অপেক্ষমাণ অনুরোধ নেই','No pending requests'))+'</div>';
    openModal('🙋 '+Lb('গ্রাহকের অনুরোধ','Customer requests')+' ('+bn(open.length)+')','<div class="rqz">'+chips+body+'</div>','<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
  window.rqzF=function(k){rqzF=k;window.otAdmin();};
})();
