/* v301: delivery schedule — per-weekday / per-date capacity, 5-week load calendar with day sheet */
(function(){
  'use strict';
  var pg=(typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id==='delsched';});
  if(!pg||typeof pg.render!=='function'||typeof _dlsCfg!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return typeof _asBn==='function'?_asBn(n):String(n);};
  var WK='ss_dsw_wcap',DK='ss_dsw_dcap',OFF='ss_dls_off',NM='ss_dsq_hn';
  var DN_BN=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'],DN_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var dn=function(i){return EN()?DN_EN[i]:DN_BN[i];};
  var wcap=function(){return _asLS(WK,{})||{};};
  var dcap=function(){return _asLS(DK,{})||{};};
  var offs=function(){return (_asLS(OFF,[])||[]).filter(function(k){return /^\d{4}-\d\d-\d\d$/.test(k);});};
  var names=function(){return _asLS(NM,{})||{};};
  var dk=function(i){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return localDate(d);};
  var lab=function(k){var d=new Date(k+'T00:00:00');return isNaN(d)?k:d.toLocaleDateString(EN()?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});};
  var num=function(v){return v===''||v==null||isNaN(+v)?null:Math.max(0,Math.floor(+v));};

  /* effective capacity of a date: date override > weekday override > default (0 = unlimited) */
  window.dswCap=function(k){
    var c=_dlsCfg(),d=dcap(),w=wcap(),dow=new Date(k+'T00:00:00').getDay();
    if(d[k]!=null)return +d[k];
    if(w[dow]!=null)return +w[dow];
    return +c.max||0;
  };
  var baseDates=window.dlsDates;
  window.dlsDates=function(n){
    if(!Object.keys(wcap()).length&&!Object.keys(dcap()).length)return baseDates.apply(this,arguments);
    var c=_dlsCfg(),want=n||c.horizon,x=offs(),used=_dlsUsed(),now=new Date(),out=[];
    var d=new Date(now.getFullYear(),now.getMonth(),now.getDate());d.setDate(d.getDate()+(+c.lead||0));
    if(/^\d\d:\d\d$/.test(c.cutoff||'')){var p=c.cutoff.split(':').map(Number);if(now.getHours()*60+now.getMinutes()>=p[0]*60+p[1])d.setDate(d.getDate()+1);}
    for(var i=0;i<120&&out.length<want;i++){
      var k=localDate(d),cap=window.dswCap(k),left=cap>0?cap-(used[k]||0):null;
      if(c.days[d.getDay()]&&x.indexOf(k)<0&&(left===null||left>0))out.push({k:k,label:_dlsLabel(k),left:left});
      d.setDate(d.getDate()+1);
    }
    return out;
  };

  function cellInfo(k,c,x,used){
    var d=new Date(k+'T00:00:00'),n=used[k]||0,cap=window.dswCap(k),past=k<dk(0);
    var closed=x.indexOf(k)>=0||!c.days[d.getDay()];
    var cls=closed?'off':cap>0?(n>=cap?'full':n/cap>=0.7?'hi':n>0?'mid':'lo'):(n>0?'mid':'lo');
    return {k:k,d:d,n:n,cap:cap,past:past,closed:closed,hol:x.indexOf(k)>=0,cls:cls,sp:dcap()[k]!=null};
  }
  function calendar(){
    var c=_dlsCfg(),x=offs(),used=_dlsUsed(),nm=names();
    var t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()-t.getDay());
    var h='<div class="dsw-dow">'+[0,1,2,3,4,5,6].map(function(i){return '<span>'+dn(i)+'</span>';}).join('')+'</div><div class="dsw-grid">';
    for(var i=0;i<35;i++){
      var d=new Date(t);d.setDate(t.getDate()+i);var k=localDate(d),f=cellInfo(k,c,x,used);
      var first=d.getDate()===1||i===0;
      h+='<button type="button" class="dsw-c '+f.cls+(f.past?' past':'')+(k===dk(0)?' today':'')+'" onclick="dswDay(\''+k+'\')" aria-label="'+E(lab(k))+'" title="'+E(f.hol&&nm[k]?nm[k]:lab(k))+'">'
        +(first?'<small class="dsw-mo" data-no-i18n>'+E(d.toLocaleDateString(EN()?'en-GB':'bn-BD',{month:'short'}))+'</small>':'')
        +'<b data-no-i18n>'+bn(d.getDate())+'</b>'
        +'<span data-no-i18n>'+(f.hol?'🏖️':f.closed?'—':bn(f.n)+(f.cap>0?'/'+bn(f.cap):''))+'</span>'
        +(f.sp&&!f.closed?'<i class="dsw-sp" aria-hidden="true">★</i>':'')+'</button>';
    }
    return h+'</div>';
  }
  function card(){
    var c=_dlsCfg(),w=wcap(),next=null;
    try{next=(window.dlsDates(1)||[])[0];}catch(e){}
    var wi=[0,1,2,3,4,5,6].map(function(i){
      return '<label class="dsw-w'+(c.days[i]?'':' off')+'"><span>'+dn(i)+'</span><input type="number" min="0" inputmode="numeric" id="dswW'+i+'" value="'+(w[i]!=null?w[i]:'')+'" placeholder="'+(+c.max||'∞')+'" aria-label="'+dn(i)+'"></label>';
    }).join('');
    return '<div class="dsw-card"><div class="dsw-hd"><h4 class="st-h">🗓️ '+Lb('৫ সপ্তাহের লোড ক্যালেন্ডার','5-week load calendar')+'</h4>'
      +'<div class="dsw-nx">'+(next?Lb('পরবর্তী ডেলিভারি দিন: ','Next delivery day: ')+'<b data-no-i18n>'+E(lab(next.k))+'</b>'+(next.left!=null?' <small>('+bn(next.left)+Lb(' জায়গা বাকি',' left')+')</small>':''):Lb('এখন কোনো দিন খালি নেই','No open day right now'))+'</div></div>'
      +calendar()
      +'<div class="dsw-lg"><span><i class="lo"></i>'+Lb('ফাঁকা','Light')+'</span><span><i class="mid"></i>'+Lb('কিছু অর্ডার','Some')+'</span><span><i class="hi"></i>'+Lb('প্রায় ভরা','Nearly full')+'</span><span><i class="full"></i>'+Lb('ভরা','Full')+'</span><span><i class="off"></i>'+Lb('বন্ধ/ছুটি','Closed')+'</span><span>★ '+Lb('বিশেষ সীমা','Special limit')+'</span></div>'
      +'<div class="dsw-wk"><b>'+Lb('সপ্তাহের দিনভিত্তিক সীমা','Per-weekday order limit')+'</b><small>'+Lb('ফাঁকা = সাধারণ সীমা ('+(+c.max||'সীমাহীন')+'), ০ = সীমাহীন','Blank = default ('+(+c.max||'unlimited')+'), 0 = unlimited')+'</small>'
      +'<div class="dsw-ws">'+wi+'</div><button type="button" class="btn btn-primary btn-sm" onclick="dswWSave()">'+Lb('সীমা সেভ করুন','Save limits')+'</button></div></div>';
  }
  window.dswWSave=function(){
    var o={};for(var i=0;i<7;i++){var el=document.getElementById('dswW'+i),v=el?num(el.value):null;if(v!=null)o[i]=v;}
    _asSv(WK,o);toast(Lb('সীমা সেভ হয়েছে ✅','Limits saved ✅'),'success');asRender('delsched');
  };
  window.dswDay=function(k){
    var c=_dlsCfg(),x=offs(),used=_dlsUsed(),f=cellInfo(k,c,x,used),nm=names(),dc=dcap();
    var orders=DB.orders.filter(function(o){return o.deliveryDate===k&&o.status!=='Cancelled';});
    var pend=orders.filter(function(o){return o.status!=='Delivered';}).length;
    var body='<div class="dsw-ds"><div class="dsw-k"><div><small>'+Lb('অর্ডার','Orders')+'</small><b>'+bn(f.n)+'</b></div><div><small>'+Lb('বাকি (ডেলিভারি হয়নি)','Pending')+'</small><b>'+bn(pend)+'</b></div><div><small>'+Lb('সীমা','Limit')+'</small><b>'+(f.cap>0?bn(f.cap):'∞')+'</b></div></div>'
      +'<div class="dsw-st">'+(f.hol?'🏖️ '+Lb('ছুটির দিন','Holiday')+(nm[k]?' — <span data-no-i18n>'+E(nm[k])+'</span>':''):f.closed?'⛔ '+Lb('সাপ্তাহিক বন্ধ','Weekly off day'):f.cap>0&&f.n>=f.cap?'🔴 '+Lb('দিন ভরে গেছে','Day is full'):'🟢 '+Lb('খোলা','Open'))+'</div>'
      +'<div class="form-group"><label for="dswDc">'+Lb('শুধু এই দিনের সীমা','Limit for this date only')+'</label><input type="number" min="0" inputmode="numeric" id="dswDc" value="'+(dc[k]!=null?dc[k]:'')+'" placeholder="'+Lb('ফাঁকা = সাধারণ সীমা','Blank = default')+' ('+(f.cap>0?bn(f.cap):'∞')+')"></div></div>';
    var foot='<button class="btn btn-primary" onclick="dswSaveDay(\''+k+'\')">'+Lb('সেভ','Save')+'</button>'
      +(f.past?'':'<button class="btn btn-ghost" onclick="dswToggleOff(\''+k+'\')">'+(f.hol?Lb('ছুটি তুলুন','Remove holiday'):Lb('ছুটি দিন','Mark holiday'))+'</button>')
      +(orders.length?'<button class="btn btn-ghost" onclick="closeModal();dx5Sel(\''+k+'\')">'+Lb('অর্ডার দেখুন','View orders')+'</button>':'');
    openModal('📅 '+lab(k),body,foot);
  };
  window.dswSaveDay=function(k){
    var el=document.getElementById('dswDc'),v=el?num(el.value):null,d=dcap();
    if(v==null)delete d[k];else d[k]=v;
    _asSv(DK,d);closeModal();toast(Lb('সেভ হয়েছে ✅','Saved ✅'),'success');asRender('delsched');
  };
  window.dswToggleOff=function(k){
    var x=offs(),i=x.indexOf(k);
    if(i>=0)x.splice(i,1);else x.push(k);
    _asSv(OFF,x);closeModal();toast(i>=0?Lb('ছুটি তোলা হয়েছে','Holiday removed'):Lb('ছুটি দেওয়া হয়েছে','Holiday added'),'success');asRender('delsched');
  };

  var o=pg.render;
  pg.render=function(box){
    var r=o.apply(this,arguments);
    try{
      if(box&&!box.querySelector('.dsw-card')){
        var tmp=document.createElement('div');tmp.innerHTML=card();var el=tmp.firstChild;
        var hero=box.querySelector('.dlx-hero');
        if(hero&&hero.parentNode)hero.parentNode.insertBefore(el,hero.nextSibling);else box.insertBefore(el,box.firstChild);
      }
    }catch(e){console.error(e);}
    return r;
  };
})();
