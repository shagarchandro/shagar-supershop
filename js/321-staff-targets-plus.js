/* v298: per-staff monthly targets (set on target page, progress on both pages) + monthly top-staff history on ranking page */
(function(){
  'use strict';
  if(typeof stRender!=='function'||typeof srRender!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return EN()?String(n):_stBn(n);};
  var money=function(v){return fmt(v).replace(/\.\d+$/,'');};
  var KEY='ss_staff_targets';
  var all=function(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}};
  var put=function(v){try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}};
  var curM=function(){return _stMonth||_stKey(new Date());};
  var prevM=function(m){var p=m.split('-').map(Number),d=new Date(p[0],p[1]-2,1);return _stKey(d);};

  function sold(m){
    var r={};
    (DB.sales||[]).forEach(function(s){
      if(s.status==='Cancelled'||s.status==='Returned'||!s.staffName||s.type==='online')return;
      var d=new Date(s.time||s.date);if(isNaN(d)||_stKey(d)!==m)return;
      r[s.staffName]=(r[s.staffName]||0)+(+s.total||0);
    });
    return r;
  }
  function names(m){
    var set={},S=sold(m),T=all()[m]||{};
    (DB.staff||[]).forEach(function(s){if(s&&s.name&&s.active!==false)set[s.name]=1;});
    Object.keys(S).forEach(function(n){set[n]=1;});Object.keys(T).forEach(function(n){set[n]=1;});
    return Object.keys(set).sort(function(a,b){return (S[b]||0)-(S[a]||0);});
  }

  /* ---- actions ---- */
  window.stgSet=function(n,v){
    var A=all(),m=curM(),x=Math.max(0,Math.round(+v||0));A[m]=A[m]||{};
    if(x)A[m][n]=x;else delete A[m][n];put(A);toast(Lb('স্টাফ টার্গেট সেভ হয়েছে ✅','Staff target saved ✅'),'success');stRender();
  };
  window.stgEqual=function(){
    var m=curM(),tg=+_stLS()[m]||0,N=names(m);
    if(!tg){toast(Lb('আগে দোকানের টার্গেট সেট করুন','Set the shop target first'),'warn');return;}
    if(!N.length){toast(Lb('কোনো স্টাফ নেই','No staff'),'warn');return;}
    var A=all(),per=Math.round(tg/N.length/100)*100;A[m]={};N.forEach(function(n){A[m][n]=per;});put(A);toast(Lb('সমান ভাগ করা হয়েছে','Split equally'),'success');stRender();
  };
  window.stgShare=function(){
    var m=curM(),tg=+_stLS()[m]||0,N=names(m),P=sold(prevM(m)),tot=N.reduce(function(a,n){return a+(P[n]||0);},0);
    if(!tg){toast(Lb('আগে দোকানের টার্গেট সেট করুন','Set the shop target first'),'warn');return;}
    if(!tot){toast(Lb('গত মাসে স্টাফের বিক্রি নেই — সমান ভাগ ব্যবহার করুন','No staff sales last month — use equal split'),'warn');return;}
    var A=all();A[m]={};N.forEach(function(n){var v=Math.round(tg*(P[n]||0)/tot/100)*100;if(v)A[m][n]=v;});put(A);toast(Lb('গত মাসের অনুপাতে ভাগ হয়েছে','Split by last month’s share'),'success');stRender();
  };
  window.stgClear=function(){
    confirm2(Lb('এই মাসের সব স্টাফ টার্গেট মুছবেন?','Delete all staff targets for this month?'),function(){var A=all();delete A[curM()];put(A);stRender();},Lb('মুছুন','Delete'),'btn-danger');
  };

  /* ---- target page panel ---- */
  function panel(){
    var box=$('stBody');if(!box)return;var old=$('stgPanel');if(old)old.remove();
    var m=curM(),N=names(m);if(!N.length)return;
    var S=sold(m),T=all()[m]||{},tg=+_stLS()[m]||0,sum=0;N.forEach(function(n){sum+=+T[n]||0;});
    var rows=N.map(function(n){
      var t=+T[n]||0,v=S[n]||0,p=t?Math.min(100,Math.round(v/t*100)):0,done=t&&v>=t;
      return '<div class="stg-r"><div class="stg-n"><b data-no-i18n>'+E(n)+'</b>'+(done?'<span class="stg-ok">✅ '+Lb('পূর্ণ','Done')+'</span>':'')+'</div>'+
        '<label class="stg-in"><span>'+Lb('টার্গেট ৳','Target ৳')+'</span><input type="number" min="0" step="500" value="'+(t||'')+'" placeholder="0" data-n="'+E(n)+'" onchange="stgSet(this.dataset.n,this.value)" aria-label="'+Lb('টার্গেট','Target')+'"></label>'+
        '<div class="stg-p"><div class="stg-bar"><span style="width:'+p+'%" class="'+(done?'ok':p<40?'low':'')+'"></span></div><small data-no-i18n>'+money(v)+(t?' / '+money(t)+' · '+bn(Math.round(v/t*100))+'%':'')+'</small></div></div>';
    }).join('');
    var warn=tg&&sum>0?'<div class="stg-note'+(sum>tg*1.15?' hot':'')+'" data-no-i18n>'+Lb('স্টাফ টার্গেটের মোট ','Staff targets total ')+money(sum)+' = '+Lb('দোকানের টার্গেটের ','')+bn(Math.round(sum/tg*100))+'%'+(EN()?' of the shop target':'')+'</div>':'';
    var p=document.createElement('div');p.id='stgPanel';p.className='stg';
    p.innerHTML='<div class="stg-h"><h4 class="st-h">👥 '+Lb('স্টাফ টার্গেট','Staff targets')+'</h4><span class="stg-bt"><button class="btn btn-ghost btn-sm" onclick="stgEqual()">'+Lb('সমান ভাগ','Split equally')+'</button><button class="btn btn-ghost btn-sm" onclick="stgShare()">'+Lb('গত মাসের অনুপাতে','By last month')+'</button>'+(sum?'<button class="btn btn-ghost btn-sm" onclick="stgClear()" aria-label="clear">🗑</button>':'')+'</span></div>'+warn+rows;
    var ref=box.querySelector('.st5');if(ref&&ref.nextSibling)box.insertBefore(p,ref.nextSibling);else box.appendChild(p);
  }
  var os=window.stRender;
  window.stRender=function(){var r=os.apply(this,arguments);try{panel();}catch(e){console.error(e);}return r;};

  /* ---- ranking page ---- */
  function winners(){
    var by={};
    (DB.sales||[]).forEach(function(s){
      if(s.status==='Cancelled'||s.status==='Returned'||!s.staffName||s.type==='online')return;
      var d=new Date(s.time||s.date);if(isNaN(d))return;var m=_stKey(d);(by[m]=by[m]||{})[s.staffName]=((by[m]||{})[s.staffName]||0)+(+s.total||0);
    });
    var cur=_stKey(new Date());
    return Object.keys(by).sort().reverse().slice(0,6).map(function(m){
      var n=Object.keys(by[m]).sort(function(a,b){return by[m][b]-by[m][a];}),tot=n.reduce(function(a,k){return a+by[m][k];},0);
      return {m:m,n:n[0],v:by[m][n[0]],share:tot?Math.round(by[m][n[0]]/tot*100):0,cur:m===cur};
    });
  }
  function rank(){
    var box=$('srBody');if(!box)return;
    var old=box.querySelector('.stg-hist');if(old)old.remove();
    var list=box.querySelector('.sr-list');if(!list)return;
    var W=winners();
    if(W.length){
      var h=document.createElement('div');h.className='stg-hist';
      h.innerHTML='<h4 class="st-h">🏅 '+Lb('মাসের সেরা স্টাফ','Top staff by month')+'</h4><div class="stg-hs">'+W.map(function(w){
        var d=new Date(w.m+'-01');
        return '<div class="stg-hc'+(w.cur?' cur':'')+'"><small>'+E(d.toLocaleDateString(EN()?'en-GB':'bn-BD',{month:'short',year:'2-digit'}))+(w.cur?' · '+Lb('চলতি','now'):'')+'</small><b data-no-i18n>👑 '+E(w.n)+'</b><span data-no-i18n>'+money(w.v)+' · '+bn(w.share)+'%</span></div>';}).join('')+'</div>';
      list.parentNode.insertBefore(h,list);
    }
    if(typeof _srP==='undefined'||_srP!=='month')return;
    var m=_stKey(new Date()),T=all()[m]||{},S=sold(m);
    list.querySelectorAll('.sr-row').forEach(function(row){
      if(row.dataset.stg)return;row.dataset.stg='1';
      var nm=((row.querySelector('.sr-nm b')||{}).textContent||'').trim(),t=+T[nm]||0;if(!t)return;
      var v=S[nm]||0,p=Math.min(100,Math.round(v/t*100)),main=row.querySelector('.sr-main');if(!main)return;
      main.insertAdjacentHTML('beforeend','<div class="stg-rt" data-no-i18n><div class="stg-bar"><span style="width:'+p+'%" class="'+(v>=t?'ok':p<40?'low':'')+'"></span></div><small>🎯 '+Lb('টার্গেট','Target')+' '+money(t)+' · '+bn(Math.round(v/t*100))+'%'+(v>=t?' ✅':' · '+Lb('বাকি ','left ')+money(t-v))+'</small></div>');
    });
  }
  var or=window.srRender;
  window.srRender=function(){var r=or.apply(this,arguments);try{rank();}catch(e){console.error(e);}return r;};
})();
