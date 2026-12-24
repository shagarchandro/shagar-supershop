/* ══ ক্যাশ শিফট + দৈনিক সারসংক্ষেপ প্লাস (v309): বাকি আদায় ও রিফান্ড হিসাবে, হস্তান্তর মিল, সংক্ষেপের অতিরিক্ত অংশ, সাপ্তাহিক/মাসিক বার্তা ══ */
(function(){
  'use strict';
  if(typeof _sftCalc!=='function'||typeof _dsText!=='function'||typeof _dsCalc!=='function')return;
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var money=function(n){return fmt(Math.round(n));};
  var OPT='ss_cdq_opt';
  var isCash=function(x){return /cash|নগদ/i.test(String(x.payment||''));};
  var live=function(x){return x.status!=='Cancelled'&&x.status!=='Returned';};

  /* ── শিফটের অতিরিক্ত নগদ নড়াচড়া ── */
  function extras(s,end){
    var t0=new Date(s.open),t1=end?new Date(end):new Date(),due=0,ref=0,nd=0;
    (DB.sales||[]).forEach(function(x){
      var st=new Date(x.time||x.date);
      if(st<t0){(x.dueHistory||[]).forEach(function(h){var t=new Date(h.time);if(!(+h.amount>0)||t<t0||t>t1||/প্রাথমিক/.test(h.note||''))return;due+=+h.amount;nd++;});}
      if(x.refunded&&x.refundTime&&isCash(x)){var r=new Date(x.refundTime);if(r>=t0&&r<=t1)ref+=+x.refundAmount||0;}
    });
    return {due:due,ref:ref,nd:nd};
  }
  var oc=window._sftCalc;
  window._sftCalc=function(s,end){var r=oc.apply(this,arguments);try{var e=extras(s,end);r.dueCash=e.due;r.refund=e.ref;r.exp+=e.due-e.ref;}catch(x){console.error(x);}return r;};

  var oClose=window.sftClose;
  window.sftClose=function(){
    var cur=_sftList().find(function(x){return !x.close;});var r=oClose.apply(this,arguments);
    try{if(cur){var Ls=_sftList(),s=Ls.find(function(x){return x.id===cur.id;});if(s&&s.close){var e=extras(s,s.close);s.dueCash=e.due;s.refundOut=e.ref;_asSv('ss_shifts',Ls);}}}catch(x){console.error(x);}
    return r;
  };
  var oOpen=window.sftOpen;
  window.sftOpen=function(){
    var Ls0=_sftList(),n0=Ls0.length,prev=Ls0.find(function(x){return x.close&&x.closeCash!=null;});
    var r=oOpen.apply(this,arguments);
    try{var Ls=_sftList();if(Ls.length>n0&&prev){var s=Ls[0],gap=(+s.openCash||0)-(+prev.closeCash||0);if(gap!==0){s.gap=gap;_asSv('ss_shifts',Ls);toast(L('⚠️ শুরুর ক্যাশ আগের শিফটের গোনা ক্যাশের সাথে মেলেনি: ','⚠️ Opening cash differs from last closing count: ')+(gap>0?'+':'')+money(gap),'warn');}}}catch(x){console.error(x);}
    return r;
  };
  window.cdqFill=function(v){var i=$('sfO');if(i){i.value=v;i.focus();}};

  function decShift(box){
    var Ls=_sftList(),cur=Ls.find(function(x){return !x.close;}),h='';
    if(cur){
      var c=_sftCalc(cur),hrs=(Date.now()-new Date(cur.open))/36e5;
      h+='<div class="cdq-ch" data-no-i18n><span>💰 '+L('বাকি আদায় (নগদ) +','Due collected (cash) +')+money(c.dueCash||0)+'</span><span>↩️ '+L('রিফান্ড −','Refunds −')+money(c.refund||0)+'</span></div>';
      if(hrs>14)h+='<div class="cdq-wn">⏳ '+L('এই শিফট '+N(Math.floor(hrs))+' ঘণ্টা ধরে খোলা — দিন শেষে বন্ধ করতে ভুলে যাননি তো?','This shift has been open for '+Math.floor(hrs)+' hours — forgot to close it?')+'</div>';
      var anchor=box.querySelector('.sa-cards');if(anchor)anchor.insertAdjacentHTML('afterend',h);else box.insertAdjacentHTML('afterbegin',h);
    }else{
      var prev=Ls.find(function(x){return x.close&&x.closeCash!=null;});
      if(prev){var f=box.querySelector('.op-form');if(f)f.insertAdjacentHTML('beforebegin','<div class="cdq-ho"><span data-no-i18n>'+L('আগের শিফটে গোনা ক্যাশ ','Last counted cash ')+'<b>'+money(prev.closeCash)+'</b> ('+E(prev.who)+')</span><button type="button" class="btn btn-ghost btn-sm" onclick="cdqFill('+(+prev.closeCash||0)+')">↳ '+L('এটাই বসান','Use it')+'</button></div>');}
    }
    var done=Ls.filter(function(x){return x.close;}).slice(0,40),rows=box.querySelectorAll('table.as-tbl tbody tr');
    rows.forEach(function(tr,i){var s=done[i];if(!s)return;var td=tr.children[0];if(!td||td.dataset.cdq)return;td.dataset.cdq='1';var t='';
      if(s.gap)t+='<small class="cdq-tg bad" data-no-i18n>↳ '+L('শুরুর ক্যাশে গরমিল ','Opening gap ')+(s.gap>0?'+':'')+money(s.gap)+'</small>';
      if(s.dueCash)t+='<small class="cdq-tg" data-no-i18n>💰 '+L('বাকি আদায় ','Due ')+money(s.dueCash)+'</small>';
      if(s.refundOut)t+='<small class="cdq-tg" data-no-i18n>↩️ '+L('রিফান্ড ','Refund ')+money(s.refundOut)+'</small>';
      if(t)td.insertAdjacentHTML('beforeend',t);});
  }
  var ps=_asPages.find(function(x){return x.id==='shifts';});
  if(ps){var o1=ps.render;ps.render=function(box){var r=o1.apply(this,arguments);try{decShift(box);}catch(e){console.error(e);}return r;};}

  /* ── দৈনিক সারসংক্ষেপ: অতিরিক্ত অংশ ── */
  var DEF={due:1,ret:1,shift:1,online:1,disc:0,cash:0};
  var OPTS=[['due','💰 বাকি আদায়','Due collected'],['ret','↩️ রিটার্ন','Returns'],['shift','🕒 শিফট','Shifts'],['online','🛒 অনলাইন অর্ডার','Online orders'],['disc','🏷️ ছাড়','Discounts'],['cash','💵 নগদ হাতে বাড়ল','Net cash in']];
  var opts=function(){var o={};try{o=JSON.parse(localStorage.getItem(OPT))||{};}catch(e){}return Object.assign({},DEF,o);};
  window.cdqOpt=function(k,v){var o=opts();o[k]=v?1:0;try{localStorage.setItem(OPT,JSON.stringify(o));}catch(e){}asRender('dailysum');};
  function extra(d){
    var due=0,nd=0,ret=0,nr=0,disc=0,cashIn=0;
    (DB.sales||[]).forEach(function(x){
      if(live(x)&&localDate(x.time||x.date)===d){disc+=+x.discount||0;if(isCash(x))cashIn+=(+x.total||0)-(+x.dueAmount||0);}
      (x.dueHistory||[]).forEach(function(h){if(+h.amount>0&&h.time&&localDate(h.time)===d&&!/প্রাথমিক/.test(h.note||'')){due+=+h.amount;nd++;}});
      if(x.refunded&&x.refundTime&&localDate(x.refundTime)===d){ret+=+x.refundAmount||0;nr++;if(isCash(x))cashIn-=+x.refundAmount||0;}
    });
    cashIn+=due;
    var exp=(DB.expenses||[]).filter(function(e){return String(e.date).slice(0,10)===d&&!/^রিফান্ড/.test(e.title||'');}).reduce(function(a,e){return a+(+e.amount||0);},0);
    var on=(DB.orders||[]).filter(function(o){return o.status!=='Cancelled'&&localDate(o.time)===d;}),sh=_asLS('ss_shifts',[]).filter(function(s){return s.close&&localDate(s.close)===d;});
    return {due:due,nd:nd,ret:ret,nr:nr,disc:disc,cashNet:cashIn-exp,on:on.length,onT:on.reduce(function(a,o){return a+(+o.total||0);},0),sh:sh};
  }
  var oT=window._dsText;
  window._dsText=function(d){
    var t=oT.apply(this,arguments);
    try{var o=opts(),x=extra(d),n=function(v){return '৳'+Math.round(v).toLocaleString('en-IN');},a=[];
      if(o.due&&x.due>0)a.push('💰 বাকি আদায়: '+n(x.due)+' ('+x.nd+'টি)');
      if(o.ret&&x.nr)a.push('↩️ রিটার্ন/রিফান্ড: '+n(x.ret)+' ('+x.nr+'টি)');
      if(o.disc&&x.disc>0)a.push('🏷️ মোট ছাড়: '+n(x.disc));
      if(o.online&&x.on)a.push('🛒 অনলাইন অর্ডার: '+x.on+'টি — '+n(x.onT));
      if(o.cash)a.push('💵 নগদ হাতে বাড়ল: '+n(x.cashNet)+' (নগদ বিক্রি + বাকি আদায় − খরচ − রিফান্ড)');
      if(o.shift&&x.sh.length)x.sh.forEach(function(s){a.push('🕒 শিফট '+s.who+': '+(s.diff===0?'মিলেছে ✅':'পার্থক্য '+(s.diff>0?'+':'')+n(s.diff)));});
      if(a.length)t+='\n\n'+a.join('\n');}catch(e){console.error(e);}
    return t;
  };

  /* ── সাপ্তাহিক / মাসিক ── */
  function range(a,b){var days=[];for(var d=new Date(a);d<=b;d.setDate(d.getDate()+1))days.push(localDate(d));return days;}
  function agg(days){
    var r={rev:0,bills:0,exp:0,net:0,due:0,best:null,worst:null,top:{}};
    days.forEach(function(d){var c=_dsCalc(d),e=extra(d);r.rev+=c.rev;r.bills+=c.bills;r.exp+=c.exp;r.net+=c.net;r.due+=e.due;
      if(c.bills){if(!r.best||c.rev>r.best.v)r.best={d:d,v:c.rev};if(!r.worst||c.rev<r.worst.v)r.worst={d:d,v:c.rev};}});
    var set={};days.forEach(function(d){set[d]=1;});
    (DB.sales||[]).forEach(function(s){if(!live(s)||!set[localDate(s.time||s.date)])return;(s.items||[]).forEach(function(i){var k=i.name||'?';r.top[k]=(r.top[k]||0)+(+i.qty||0);});});
    r.topL=Object.keys(r.top).map(function(k){return [k,r.top[k]];}).sort(function(a,b){return b[1]-a[1];}).slice(0,3);
    return r;
  }
  function pText(kind){
    var now=new Date(),end=new Date(now.getFullYear(),now.getMonth(),now.getDate()),days,prev,lbl;
    if(kind==='w'){var s=new Date(end);s.setDate(s.getDate()-6);days=range(s,end);var ps=new Date(s);ps.setDate(ps.getDate()-7);var pe=new Date(s);pe.setDate(pe.getDate()-1);prev=range(ps,pe);lbl='গত ৭ দিন';}
    else{var s2=new Date(now.getFullYear(),now.getMonth(),1);days=range(s2,end);var ps2=new Date(now.getFullYear(),now.getMonth()-1,1),pe2=new Date(now.getFullYear(),now.getMonth()-1,Math.min(end.getDate(),new Date(now.getFullYear(),now.getMonth(),0).getDate()));prev=range(ps2,pe2);lbl='এ মাস (আজ পর্যন্ত)';}
    var a=agg(days),p=agg(prev),n=function(v){return '৳'+Math.round(v).toLocaleString('en-IN');};
    var ch=p.rev>0?Math.round((a.rev-p.rev)/p.rev*100):null;
    var dn=function(d){return new Date(d+'T00:00:00').toLocaleDateString('bn-BD',{weekday:'short',day:'numeric',month:'short'});};
    var t=['📊 *'+(DB.settings.name||'SuperShop')+'* — '+lbl,days[0]+' → '+days[days.length-1],'','💰 মোট বিক্রি: *'+n(a.rev)+'* ('+a.bills+'টি বিল)'];
    if(ch!==null)t.push((ch>=0?'📈':'📉')+' আগের সময়ের চেয়ে '+(ch>=0?'+':'')+ch+'%');
    t.push('🧾 দিনে গড়: '+n(a.rev/days.length),'💸 খরচ: '+n(a.exp),'📈 আনুমানিক লাভ: *'+n(a.net)+'*');
    if(a.due>0)t.push('💰 বাকি আদায়: '+n(a.due));
    if(a.best)t.push('🔝 সেরা দিন: '+dn(a.best.d)+' — '+n(a.best.v));
    if(a.worst&&a.worst.d!==(a.best||{}).d)t.push('🔻 কম দিন: '+dn(a.worst.d)+' — '+n(a.worst.v));
    if(a.topL.length){t.push('','🏆 সেরা বিক্রি:');a.topL.forEach(function(x,i){t.push((i+1)+'. '+x[0]+' — '+x[1]+' পিস');});}
    return t.join('\n');
  }
  window.cdqPeriod=function(kind){
    var t=pText(kind);
    openModal('📆 '+(kind==='w'?L('সাপ্তাহিক সারসংক্ষেপ','Weekly summary'):L('মাসিক সারসংক্ষেপ','Monthly summary')),
      '<div class="cdq-pt"><button type="button" class="'+(kind==='w'?'on':'')+'" onclick="cdqPeriod(\'w\')">'+L('৭ দিন','7 days')+'</button><button type="button" class="'+(kind==='m'?'on':'')+'" onclick="cdqPeriod(\'m\')">'+L('এ মাস','This month')+'</button></div><div class="ds-msg" id="cdqMsg" data-no-i18n>'+_asE(t).replace(/\*([^*]+)\*/g,'<b>$1</b>')+'</div><textarea id="cdqRaw" hidden>'+_asE(t)+'</textarea>',
      '<button class="btn btn-ghost" onclick="cdqCopy()">📋 '+L('কপি','Copy')+'</button><button class="btn btn-whatsapp" onclick="cdqWa()">💬 WhatsApp</button><button class="btn btn-primary" onclick="closeModal()">'+L('বন্ধ','Close')+'</button>');
  };
  window.cdqCopy=function(){var v=$('cdqRaw').value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){toast(L('কপি হয়েছে ✅','Copied ✅'),'success');}).catch(function(){var r=$('cdqRaw');r.hidden=false;r.select();try{document.execCommand('copy');toast(L('কপি হয়েছে ✅','Copied ✅'),'success');}catch(e){}r.hidden=true;});};
  window.cdqWa=function(){var ph=localStorage.getItem('ss_sum_phone')||DB.settings.phone||'';if(!ph){toast(L('আগে নিজের WhatsApp নম্বর লিখুন','Enter your WhatsApp number first'),'warn');return;}try{window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent($('cdqRaw').value),'_blank','noopener');}catch(e){}};

  var pd=_asPages.find(function(x){return x.id==='dailysum';});
  if(pd){var o2=pd.render;pd.render=function(box){var r=o2.apply(this,arguments);try{
    var o=opts(),m=box.querySelector('.ds-msg');
    var h='<div class="cdq-op"><div class="cdq-ol">'+OPTS.map(function(x){return '<label><input type="checkbox" '+(o[x[0]]?'checked':'')+' onchange="cdqOpt(\''+x[0]+'\',this.checked)"> '+L(x[1],x[2])+'</label>';}).join('')+'</div><div class="cdq-pb"><button class="btn btn-ghost btn-sm" onclick="cdqPeriod(\'w\')">📆 '+L('সাপ্তাহিক','Weekly')+'</button><button class="btn btn-ghost btn-sm" onclick="cdqPeriod(\'m\')">📆 '+L('মাসিক','Monthly')+'</button></div></div>';
    if(m)m.insertAdjacentHTML('beforebegin',h);}catch(e){console.error(e);}return r;};}
})();
