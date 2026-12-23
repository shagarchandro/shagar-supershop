/* v302: staff ranking — last-month & custom range, returns per staff, head-to-head compare, share text, richer export */
(function(){
  'use strict';
  if(typeof srRender!=='function'||typeof _srData!=='function'||typeof _SR_P==='undefined')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return EN()?String(v):String(v).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var D=864e5,RNG='ss_rkz_rng',ST={a:'',b:''};
  var RS=null,CUR='month';
  if(!_SR_P.some(function(x){return x[0]==='last';}))_SR_P.push(['last','গত মাস']);
  if(!_SR_P.some(function(x){return x[0]==='custom';}))_SR_P.push(['custom','কাস্টম']);
  var sod=function(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());};
  var kd=function(d){return localDate(d);};
  var nameOf=function(s){return s.type==='online'||s.payment==='Online'?'🌐 অনলাইন অর্ডার':(s.staffName||'👤 মালিক / অজানা');};
  var isRet=function(s){return s.status==='Returned'||!!s.refunded;};
  var rng=function(){var r=_asLS(RNG,null);if(r&&r.f&&r.t)return r;var t=sod(new Date());return {f:kd(new Date(t-13*D)),t:kd(t)};};

  function getRange(p){
    var n=new Date(),t=sod(n),tm=new Date(t.getTime()+D);
    if(p==='today')return [t,tm];
    if(p==='week')return [new Date(t-6*D),tm];
    if(p==='30')return [new Date(t-29*D),tm];
    if(p==='month')return [new Date(n.getFullYear(),n.getMonth(),1),tm];
    if(p==='last')return [new Date(n.getFullYear(),n.getMonth()-1,1),new Date(n.getFullYear(),n.getMonth(),1)];
    if(p==='custom'){var r=rng(),a=new Date(r.f+'T00:00:00'),b=new Date(r.t+'T00:00:00');if(isNaN(a)||isNaN(b))return [null,null];if(a>b){var x=a;a=b;b=x;}return [a,new Date(b.getTime()+D)];}
    return [null,null];
  }
  function inR(s,r){var d=new Date(s.time||s.date);if(!r[0]&&!r[1])return true;if(isNaN(d))return false;return (!r[0]||d>=r[0])&&(!r[1]||d<r[1]);}
  function label(p){
    if(p==='last'){var d=new Date(new Date().getFullYear(),new Date().getMonth()-1,1);return d.toLocaleDateString(EN()?'en-GB':'bn-BD',{month:'long',year:'numeric'});}
    if(p==='custom'){var r=rng();return r.f+' → '+r.t;}
    var e=_SR_P.find(function(x){return x[0]===p;});return e?e[1]:'';
  }
  function withPeriod(fn,ctx,args){
    var p=_srP,real=DB.sales;RS=real;CUR=p;
    if(p!=='last'&&p!=='custom')return fn.apply(ctx,args);
    var r=getRange(p),ent=_SR_P.find(function(x){return x[0]==='all';}),old=ent&&ent[1];
    DB.sales=real.filter(function(s){return inR(s,r);});_srP='all';if(ent)ent[1]=label(p);
    try{return fn.apply(ctx,args);}finally{_srP=p;DB.sales=real;if(ent)ent[1]=old;}
  }
  function psales(){var r=getRange(CUR);return (RS||DB.sales||[]).filter(function(s){return inR(s,r);});}

  /* wrap the page actions so every period (incl. the new ones) works end-to-end */
  ['sr5View','sr5Print'].forEach(function(n){var f=window[n];if(typeof f==='function')window[n]=function(){return withPeriod(f,this,arguments);};});
  window.srzRange=function(){
    var f=document.getElementById('rkzF'),t=document.getElementById('rkzT');if(!f||!t||!f.value||!t.value)return;
    _asSv(RNG,{f:f.value,t:t.value});srRender();
  };
  window.srzPick=function(k,v){ST[k]=v;srRender();};

  function stats(list,name){
    var m=list.filter(function(s){return nameOf(s)===name;}),ok=m.filter(function(s){return s.status!=='Cancelled'&&!isRet(s);}),rt=m.filter(isRet);
    var days={},hrs=new Array(24).fill(0),sum=0,disc=0,items=0;
    ok.forEach(function(s){sum+=+s.total||0;disc+=+s.discount||0;items+=(s.items||[]).reduce(function(a,i){return a+(+i.qty||0);},0);var d=new Date(s.time||s.date);if(!isNaN(d)){days[kd(d)]=(days[kd(d)]||0)+(+s.total||0);hrs[d.getHours()]+=+s.total||0;}});
    var ad=Object.keys(days).length,mx=Math.max.apply(null,hrs);
    return {name:name,sum:sum,bills:ok.length,avg:ok.length?sum/ok.length:0,items:items,dr:(sum+disc)>0?disc/(sum+disc)*100:0,disc:disc,rn:rt.length,ra:rt.reduce(function(a,s){return a+(+s.total||0);},0),ad:ad,pd:ad?sum/ad:0,pk:mx>0?hrs.indexOf(mx):-1,days:days};
  }
  var hl=function(h){return h<0?'—':(h%12||12)+(h<12?'am':'pm');};

  function bar(){
    var p=CUR,h='<div class="rkz-bar" id="rkzBar"><div class="rkz-l">'+(p==='custom'?'<label>'+Lb('শুরু','From')+' <input type="date" id="rkzF" value="'+rng().f+'" max="'+kd(new Date())+'" onchange="srzRange()"></label><label>'+Lb('শেষ','To')+' <input type="date" id="rkzT" value="'+rng().t+'" max="'+kd(new Date())+'" onchange="srzRange()"></label>':'<span class="rkz-pl" data-no-i18n>📅 '+E(label(p))+'</span>')+'</div>'
      +'<div class="rkz-r"><button class="btn btn-ghost btn-sm" onclick="srzCopy()">📋 '+Lb('তালিকা কপি','Copy list')+'</button><button class="btn btn-ghost btn-sm" onclick="srzWa()">💬 WhatsApp</button></div></div>';
    return h;
  }
  function board(){
    var d=_srData(),rows=d.rows;if(!rows.length)return '';
    var medal=['🥇','🥈','🥉'];
    return '🏆 '+Lb('স্টাফ র‍্যাংকিং','Staff ranking')+' — '+label(CUR)+'\n'+rows.map(function(r,i){return (medal[i]||(i+1)+'.')+' '+r.name+' — '+fmt(r.sum)+' ('+r.bills+' '+Lb('বিল','bills')+')';}).join('\n')+'\n'+Lb('মোট: ','Total: ')+fmt(d.tot);
  }
  window.srzCopy=function(){
    var t=withPeriod(board,this,[]);if(!t){toast(Lb('কপি করার মতো তথ্য নেই','Nothing to copy'),'warn');return;}
    var done=function(){toast(Lb('কপি হয়েছে ✅','Copied ✅'),'success');};
    try{navigator.clipboard.writeText(t).then(done,function(){toast(Lb('কপি করা যায়নি','Copy failed'),'warn');});}catch(e){toast(Lb('কপি করা যায়নি','Copy failed'),'warn');}
  };
  window.srzWa=function(){var t=withPeriod(board,this,[]);if(!t){toast(Lb('পাঠানোর মতো তথ্য নেই','Nothing to send'),'warn');return;}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');};

  function compare(rows){
    if(rows.length<2)return '';
    var names=rows.map(function(r){return r.name;});
    if(names.indexOf(ST.a)<0)ST.a=names[0];
    if(names.indexOf(ST.b)<0||ST.b===ST.a)ST.b=names.filter(function(n){return n!==ST.a;})[0];
    var list=psales(),A=stats(list,ST.a),B=stats(list,ST.b);
    var opt=function(sel,ex){return names.map(function(n){return '<option value="'+E(n)+'"'+(n===sel?' selected':'')+(n===ex?' disabled':'')+' data-no-i18n>'+E(n)+'</option>';}).join('');};
    var M=function(v){return E(fmt(v).replace(/\.\d+$/,''));};
    var row=function(l,x,y,f,low){var wx=low?x<y:x>y,wy=low?y<x:y>x;return '<div class="rkz-cr"><b class="'+(wx?'w':'')+'" data-no-i18n>'+f(x)+'</b><span>'+l+'</span><b class="'+(wy?'w':'')+'" data-no-i18n>'+f(y)+'</b></div>';};
    var t=sod(new Date()),endD=getRange(CUR)[1],last=endD?new Date(Math.min(endD.getTime()-D,t.getTime())):t,ds=[];
    for(var k=13;k>=0;k--)ds.push(kd(new Date(last.getTime()-k*D)));
    var mx=Math.max(1,Math.max.apply(null,ds.map(function(k){return Math.max(A.days[k]||0,B.days[k]||0);})));
    var sp=ds.map(function(k){return '<div title="'+E(k)+'"><i class="a" style="height:'+Math.round((A.days[k]||0)/mx*100)+'%"></i><i class="b" style="height:'+Math.round((B.days[k]||0)/mx*100)+'%"></i></div>';}).join('');
    return '<div class="rkz-cmp" id="rkzCmp"><h4 class="st-h">⚔️ '+Lb('মুখোমুখি তুলনা','Head-to-head')+'</h4>'
      +'<div class="rkz-sel"><select class="rkz-a" aria-label="A" onchange="srzPick(\'a\',this.value)">'+opt(ST.a,ST.b)+'</select><span>vs</span><select class="rkz-bb" aria-label="B" onchange="srzPick(\'b\',this.value)">'+opt(ST.b,ST.a)+'</select></div>'
      +row(Lb('বিক্রি','Sales'),A.sum,B.sum,M)+row(Lb('বিল','Bills'),A.bills,B.bills,N)+row(Lb('গড় বিল','Avg bill'),A.avg,B.avg,M)+row(Lb('পিস','Items'),A.items,B.items,N)
      +row(Lb('সক্রিয় দিন','Active days'),A.ad,B.ad,N)+row(Lb('দিনে গড় বিক্রি','Sales / active day'),A.pd,B.pd,M)
      +row(Lb('ছাড়ের হার','Discount rate'),A.dr,B.dr,function(v){return N(Math.round(v))+'%';},true)+row(Lb('ফেরত বিল','Returned bills'),A.rn,B.rn,N,true)
      +'<div class="rkz-cr"><b data-no-i18n>'+hl(A.pk)+'</b><span>'+Lb('ব্যস্ততম ঘণ্টা','Peak hour')+'</span><b data-no-i18n>'+hl(B.pk)+'</b></div>'
      +'<div class="rkz-sp" role="img" aria-label="'+Lb('শেষ ১৪ দিনের বিক্রি','Last 14 days')+'">'+sp+'</div><div class="rkz-lg"><span><u class="a"></u><span data-no-i18n>'+E(A.name)+'</span></span><span><u class="b"></u><span data-no-i18n>'+E(B.name)+'</span></span><small>'+Lb('শেষ ১৪ দিন','Last 14 days')+'</small></div></div>';
  }
  function decorate(){
    var box=document.getElementById('srBody');if(!box)return;
    var tabs=document.getElementById('srTabs');
    if(tabs)tabs.innerHTML=_SR_P.map(function(x){return '<button class="'+(x[0]===CUR?'on':'')+'" role="tab" aria-selected="'+(x[0]===CUR)+'" onclick="srSet(\''+x[0]+'\')">'+(EN()?({today:'Today',week:'7 days',month:'This month','30':'30 days',all:'All',last:'Last month',custom:'Custom'}[x[0]]||x[1]):x[1])+'</button>';}).join('');
    var old=box.querySelectorAll('#rkzBar,#rkzCmp');old.forEach(function(e){e.remove();});
    var rows=withPeriod(_srData,this,[]).rows;
    box.insertAdjacentHTML('afterbegin',bar());
    if(!rows.length)return;
    /* returns chip per row */
    var list=psales();
    box.querySelectorAll('.sr-row').forEach(function(row){
      var r=row._r;if(!r||row.dataset.rkz)return;row.dataset.rkz='1';
      var rt=list.filter(function(s){return nameOf(s)===r.name&&isRet(s);});if(!rt.length)return;
      var amt=rt.reduce(function(a,s){return a+(+s.total||0);},0),nm=row.querySelector('.sr-nm');
      if(nm){var ch=nm.querySelector('.sr5-ch');if(!ch){nm.insertAdjacentHTML('beforeend','<span class="sr5-ch"></span>');ch=nm.querySelector('.sr5-ch');}
        ch.insertAdjacentHTML('beforeend','<span class="sr5-d dn rkz-ret" data-no-i18n title="'+Lb('ফেরত বিল (র‍্যাংকিংয়ে ধরা হয়নি)','Returned bills (not counted in ranking)')+'">↩ '+N(rt.length)+' · '+E(fmt(amt).replace(/\.\d+$/,''))+'</span>');}
    });
    var c=compare(rows),anchor=box.querySelector('.sx5-sort')||box.querySelector('.sr-list');
    if(c&&anchor)anchor.insertAdjacentHTML('beforebegin',c);
  }
  var o=window.srRender;
  window.srRender=function(){
    var args=arguments,self=this,r=withPeriod(o,self,args);
    try{decorate();}catch(e){console.error(e);}
    return r;
  };

  /* richer export: returns, active days, commission, month target */
  window.srExport=function(f){
    withPeriod(function(){
      var d=_srData(),rows=d.rows,list=psales(),c=+localStorage.getItem('ss_sr_comm')||0,tg={};
      if(CUR==='month'){try{var n=new Date(),k=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');tg=(_asLS('ss_staff_targets',{})||{})[k]||{};}catch(e){}}
      var hasT=Object.keys(tg).length>0;
      var head=['র‍্যাংক','নাম','বিল','বিক্রি','গড় বিল','পিস','ছাড়','ছাড়ের %','ফেরত বিল','ফেরত টাকা','সক্রিয় দিন','দিনে গড়'];if(c)head.push('কমিশন');if(hasT)head.push('টার্গেট','অর্জন %');
      var data=[head].concat(rows.map(function(r,i){var s=stats(list,r.name),line=[i+1,r.name,r.bills,Math.round(r.sum),Math.round(r.sum/Math.max(1,r.bills)),r.items,Math.round(r.disc),Math.round(s.dr),s.rn,Math.round(s.ra),s.ad,Math.round(s.pd)];if(c)line.push(Math.round(r.sum*c/100));if(hasT){var t=+tg[r.name]||0;line.push(t||'',t?Math.round(r.sum/t*100):'');}return line;}));
      var nm='staff-ranking-'+CUR+'-'+today()+'.'+f;
      if(f==='csv')_exportCsv(data,nm);else _saveBlob(_xlsxBlob([{name:'স্টাফ',title:'স্টাফ র‍্যাংকিং — '+label(CUR),rows:data}]),nm);
    },this,[]);
  };
})();
