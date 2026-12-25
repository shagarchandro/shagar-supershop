// v322 — Data integrity check (negative stock, duplicate barcodes/IDs/phones, sales pointing to deleted products), daily alert
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function dups(list,key){var m={};list.forEach(function(x){var k=key(x);if(k)(m[k]=m[k]||[]).push(x);});return Object.keys(m).filter(function(k){return m[k].length>1;}).map(function(k){return {k:k,n:m[k].length};});}
  window.dicRun=function(){
    var P=DB.products||[],out=[];
    var neg=P.filter(function(p){return +p.stock<0;});
    if(neg.length)out.push({id:'neg',ic:'📉',t:L('নেগেটিভ স্টক','Negative stock'),n:neg.length,items:neg.slice(0,8).map(function(p){return p.name+' ('+p.stock+')';}),fix:'dicFixNeg'});
    var db=dups(P,function(p){return p.barcode&&String(p.barcode).trim();});
    if(db.length)out.push({id:'bc',ic:'🏷️',t:L('একই বারকোডে একাধিক পণ্য','Same barcode on several products'),n:db.length,items:db.slice(0,8).map(function(d){return d.k+' ×'+d.n;})});
    var ids=P.map(function(p){return p.id;}),pid=new Set(ids);
    var di=dups(P,function(p){return p.id;});
    if(di.length)out.push({id:'pid',ic:'🆔',t:L('ডুপ্লিকেট পণ্য আইডি','Duplicate product IDs'),n:di.length,items:di.slice(0,8).map(function(d){return d.k+' ×'+d.n;})});
    var ds=dups(DB.sales||[],function(s){return s.id;});
    if(ds.length)out.push({id:'sid',ic:'🧾',t:L('ডুপ্লিকেট বিল নম্বর','Duplicate bill numbers'),n:ds.length,items:ds.slice(0,8).map(function(d){return d.k+' ×'+d.n;})});
    var dp=dups(DB.custUsers||[],function(u){return u.phone&&String(u.phone).replace(/\D/g,'');});
    if(dp.length)out.push({id:'cph',ic:'📞',t:L('একই ফোনে একাধিক কাস্টমার অ্যাকাউন্ট','Several customer accounts on one phone'),n:dp.length,items:dp.slice(0,8).map(function(d){return d.k+' ×'+d.n;})});
    var miss={};(DB.sales||[]).forEach(function(s){(s.items||[]).forEach(function(i){var id=i.productId||i.id;if(id&&!i.custom&&!pid.has(id)&&String(id).indexOf('custom')!==0)miss[i.name||id]=1;});});
    var mk=Object.keys(miss);
    if(mk.length)out.push({id:'orph',ic:'🗑️',t:L('বিক্রির তালিকায় মুছে ফেলা পণ্য','Sold items whose product was deleted'),n:mk.length,items:mk.slice(0,8),info:true});
    var np=P.filter(function(p){return !(+p.price>=0)||p.price===''||p.price==null;});
    if(np.length)out.push({id:'prc',ic:'💲',t:L('দাম নেই এমন পণ্য','Products without a price'),n:np.length,items:np.slice(0,8).map(function(p){return p.name;})});
    return out;
  };
  window.dicFixNeg=function(){
    var n=0;(DB.products||[]).forEach(function(p){if(+p.stock<0){p.stock=0;n++;}});
    save(KEYS.products,DB.products);try{logActivity('🩺',L('নেগেটিভ স্টক ঠিক','Negative stock fixed'),n+' '+L('টি পণ্য ০ করা হয়েছে','products set to 0'));}catch(e){}
    toast(L(n+'টি পণ্যের স্টক ০ করা হয়েছে','Set '+n+' product(s) to 0'),'success');
    try{asRender('datahealth');}catch(e){}
  };
  window.dicFixNegAsk=function(){confirm2(L('নেগেটিভ স্টকের সব পণ্য ০ করবেন? (কতটা বেশি বিক্রি হয়েছে সেই তথ্য হারাবে)','Set all negative stock to 0? (the oversold amount will be lost)'),window.dicFixNeg,L('হ্যাঁ, ০ করুন','Yes, set to 0'),'btn-danger');};
  function card(){
    var r=window.dicRun();
    var h='<div class="dic-card" data-no-i18n-wrap><div class="dic-h"><b>🩺 '+L('ডেটা যাচাই','Data integrity check')+'</b><span class="dic-s '+(r.length?'bad':'ok')+'">'+(r.length?L(r.length+'টি বিষয়',r.length+' issue(s)'):L('সব ঠিক আছে ✅','All good ✅'))+'</span></div>';
    r.forEach(function(x){
      h+='<div class="dic-r"><div class="dic-rt"><span>'+x.ic+' '+E(x.t)+' <em>'+x.n+'</em></span>'+(x.fix?'<button type="button" class="dic-b" onclick="'+x.fix+'Ask()">'+L('ঠিক করুন','Fix')+'</button>':'')+'</div><small data-no-i18n>'+x.items.map(E).join(' · ')+'</small></div>';
    });
    if(!r.length)h+='<small>'+L('স্টক, বারকোড, বিল নম্বর ও কাস্টমার ফোনে কোনো গরমিল পাওয়া যায়নি।','No problems found in stock, barcodes, bill numbers or customer phones.')+'</small>';
    return h+'<button type="button" class="dic-b" onclick="asRender(\'datahealth\')">🔄 '+L('আবার যাচাই','Re-check')+'</button></div>';
  }
  // inject into the data-health page
  try{
    var pg=(typeof _asPages!=='undefined'?_asPages:[]).find(function(x){return x.id==='datahealth';});
    if(pg&&typeof pg.render==='function'){
      var o=pg.render;
      pg.render=function(box){var r=o.apply(this,arguments);try{var b=box||document.getElementById('as_datahealth');if(b&&!b.querySelector('.dic-card'))b.insertAdjacentHTML('afterbegin',card());}catch(e){console.error(e);}return r;};
    }
  }catch(e){console.error(e);}
  // daily alert (owner session only, once per day)
  function daily(){
    try{
      if(typeof currentStaff!=='undefined'&&currentStaff)return;
      if(!sessionStorage.getItem('ss_admin_session'))return;
      var t=(typeof today==='function')?today():new Date().toISOString().slice(0,10);
      if(localStorage.getItem('ss_dic_day')===t)return;
      localStorage.setItem('ss_dic_day',t);
      var r=window.dicRun();
      if(r.length&&typeof addNotif==='function')addNotif('🩺 '+L('ডেটায় '+r.length+'টি গরমিল','Data check: '+r.length+' issue(s)'),r.map(function(x){return x.t;}).slice(0,3).join(', '),'warn','datahealth');
    }catch(e){console.error(e);}
  }
  setTimeout(daily,6000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(daily,1500);});
})();
