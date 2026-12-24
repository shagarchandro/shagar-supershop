/* ══ রিসাইকেল বিন প্লাস ৪ + কার্যক্রম লগ প্লাস ৩ (v314): স্থায়ী সংরক্ষণ 🔒, মোছা মূল্যের কার্ড, ফেরানোর সতর্কতা, মেয়াদের নোটিশ | লগের ধারণক্ষমতা ও আর্কাইভ, দিনের ডাইজেস্ট, প্রিন্ট ══ */
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';},L=function(b,e){return en()?e:b;};
  var N=function(x){return en()?String(x):_asBn(x);};
  var E=function(s){return _esc(String(s==null?'':s));};
  var lsj=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var svj=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var money=function(n){return fmt(Math.round(n));};
  var KEEP='ss_rbq_keep',NOTE='ss_rbq_nt';
  var blobOpen=function(html){try{var u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}};

  /* ═════ রিসাইকেল বিন ═════ */
  var RB=function(){return window._rb;};
  function title(r){var m=r.items[0],c=RB().C[m.c];return (c?c.ic+' ':'')+(c&&c.lab(m.d)||'—');}
  function keptList(){return lsj(KEEP,[]);}
  window.rbqPin=function(id){
    var rb=RB();if(!rb)return;var r=rb.ld().find(function(x){return x.id===id;});if(!r)return;
    var K=keptList();if(K.some(function(x){return x.id===id;}))return;
    r.keptAt=Date.now();K.unshift(r);svj(KEEP,K.slice(0,100));toast(L('🔒 স্থায়ীভাবে রাখা হলো — ৩০ দিন পরেও মুছবে না','🔒 Kept permanently — won\'t expire'),'success');asRender('recyclebin');
  };
  window.rbqUnpin=function(id){svj(KEEP,keptList().filter(function(x){return x.id!==id;}));toast(L('সংরক্ষণ তুলে নেওয়া হলো','Unpinned'));asRender('recyclebin');};
  window.rbqRestoreKept=function(id){
    var rb=RB(),K=keptList(),r=K.find(function(x){return x.id===id;});if(!r)return;
    var all=rb.ld().filter(function(x){return x.id!==id;});var c=Object.assign({},r,{t:Date.now()});delete c.keptAt;all.unshift(c);
    try{Storage.prototype.setItem.call(localStorage,'ss_recycle',JSON.stringify(all));}catch(e){}
    var n=window.rbRestore(id,true);svj(KEEP,K.filter(function(x){return x.id!==id;}));
    toast(n?L('✅ ফিরিয়ে আনা হয়েছে','✅ Restored'):L('ℹ️ এটি আগে থেকেই আছে','ℹ️ It already exists'),n?'success':'warn');asRender('recyclebin');
  };
  window.rbqPurgeKept=function(id){confirm2(L('সংরক্ষিত এই এন্ট্রি চিরতরে মুছবেন?','Delete this kept entry forever?'),function(){svj(KEEP,keptList().filter(function(x){return x.id!==id;}));asRender('recyclebin');},L('মুছুন','Delete'),'btn-danger');};
  function valueCard(all){
    var s=0,sn=0,ex=0,exn=0,ord=0,on=0,by={};
    all.forEach(function(r){var m=r.items[0];if(!m)return;
      if(m.c==='sales'){s+=+m.d.total||0;sn++;}else if(m.c==='expenses'){ex+=+m.d.amount||0;exn++;}else if(m.c==='orders'){ord+=+m.d.total||0;on++;}
      var u=r.by||'—';by[u]=(by[u]||0)+1;});
    var top=Object.keys(by).sort(function(a,b){return by[b]-by[a];})[0];
    if(!sn&&!exn&&!on)return '';
    return '<div class="rbq-v" data-no-i18n><b>💰 '+L('মোছা লেনদেনের মূল্য','Value of deleted records')+'</b><div>'
      +(sn?'<span>🧾 '+L('বিক্রয় ','Sales ')+N(sn)+' · '+money(s)+'</span>':'')+(on?'<span>🛒 '+L('অর্ডার ','Orders ')+N(on)+' · '+money(ord)+'</span>':'')+(exn?'<span>💸 '+L('খরচ ','Expenses ')+N(exn)+' · '+money(ex)+'</span>':'')
      +(top&&top!=='—'?'<span>👤 '+L('বেশি মুছেছেন ','Most by ')+E(top)+' ('+N(by[top])+')</span>':'')+'</div></div>';
  }
  function keptHtml(){
    var K=keptList();if(!K.length)return '';var rb=RB(),nt=lsj(NOTE,{});
    return '<div class="rbq-k"><h4>🔒 '+L('স্থায়ী সংরক্ষণ','Kept permanently')+' <small data-no-i18n>'+N(K.length)+'</small></h4>'
      +K.map(function(r){var d=new Date(r.t).toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
        return '<div class="rbq-i"><span data-no-i18n><b>'+E(title(r))+'</b><small>'+L('মোছা হয়েছে ','Deleted ')+d+(r.by?' · '+E(r.by):'')+'</small></span><span class="rbq-a"><button type="button" class="btn btn-success btn-sm" onclick="rbqRestoreKept(\''+E(r.id)+'\')">♻️ '+L('ফেরান','Restore')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="rbqUnpin(\''+E(r.id)+'\')" title="'+L('সংরক্ষণ তুলুন','Unpin')+'" aria-label="'+L('সংরক্ষণ তুলুন','Unpin')+'">🔓</button><button type="button" class="btn btn-ghost btn-sm" onclick="rbqPurgeKept(\''+E(r.id)+'\')" aria-label="'+L('চিরতরে মুছুন','Delete forever')+'">🗑️</button></span></div>';}).join('')+'</div>';
  }
  function decorate(el){
    var rb=RB();if(!rb)return;var host=el.querySelector('.rb');if(!host)return;
    var all=rb.ld(),K=keptList().map(function(x){return x.id;});
    host.querySelectorAll('.rbq-x').forEach(function(x){x.remove();});host.querySelectorAll('.rbq-pb').forEach(function(x){x.remove();});
    var anchor=host.querySelector('.rb-bar')||host.firstElementChild;
    var h=valueCard(all)+keptHtml();if(h&&anchor)anchor.insertAdjacentHTML('beforebegin','<div class="rbq-x">'+h+'</div>');
    host.querySelectorAll('.rb-r').forEach(function(row){var b=row.querySelector('button[onclick^="rbRestore("]');if(!b)return;var m=/rbRestore\('([^']+)'/.exec(b.getAttribute('onclick'));if(!m)return;
      var pinned=K.indexOf(m[1])>=0;if(pinned)row.classList.add('rbq-p');
      b.insertAdjacentHTML('beforebegin','<button type="button" class="btn btn-ghost btn-sm rbq-pb" '+(pinned?'disabled':'onclick="rbqPin(\''+m[1]+'\')"')+' title="'+(pinned?L('সংরক্ষিত','Kept'):L('স্থায়ী রাখুন','Keep forever'))+'" aria-label="'+(pinned?L('সংরক্ষিত','Kept'):L('স্থায়ী রাখুন','Keep forever'))+'">'+(pinned?'🔒':'📌')+'</button>');});
  }
  var ob=null;
  function watch(){var el=document.getElementById('as-recyclebin');if(!el||(ob&&ob.el===el))return;if(ob)ob.m.disconnect();
    var m=new MutationObserver(function(){var rb=el.querySelector('.rb');if(rb&&!rb.dataset.rbq){rb.dataset.rbq='1';try{decorate(el);}catch(e){console.error(e);}}});m.observe(el,{childList:true});ob={m:m,el:el};
    if(el.querySelector('.rb')&&!el.querySelector('.rb').dataset.rbq){el.querySelector('.rb').dataset.rbq='1';try{decorate(el);}catch(e){console.error(e);}}}
  setInterval(watch,600);
  if(typeof window.rbRestore==='function'){var oR=window.rbRestore;window.rbRestore=function(id,silent){var n=oR.apply(this,arguments);if(!silent&&n===0)toast(L('ℹ️ কিছু ফেরানো হয়নি — এটি আগে থেকেই আছে','ℹ️ Nothing restored — it already exists'),'warn');return n;};}
  setTimeout(function(){try{
    var rb=RB();if(!rb||typeof addNotif!=='function')return;var t=localDate(new Date());if(localStorage.getItem('ss_rbq_nt')===t)return;
    var d=rb.days(),soon=rb.ld().filter(function(r){return r.t+d*864e5-Date.now()<3*864e5&&r.t+d*864e5>Date.now();}).length;if(!soon)return;
    localStorage.setItem('ss_rbq_nt',t);addNotif('♻️ '+L('রিসাইকেল বিন','Recycle bin'),L(N(soon)+'টি এন্ট্রির মেয়াদ ৩ দিনে শেষ — দরকার হলে ফেরান বা 📌 দিয়ে স্থায়ী রাখুন',soon+' entries expire within 3 days — restore or 📌 keep them'));
  }catch(e){}},6000);

  /* ═════ কার্যক্রম লগ ═════ */
  var CAP=1500;
  function capHtml(){
    var n=(DB.actLog||[]).length,p=Math.round(n/CAP*100),cls=p>=90?'bad':p>=75?'warn':'ok';
    return '<div class="lgq" data-no-i18n><div class="lgq-c"><span>🗄️ '+L('লগের জায়গা','Log capacity')+' <b>'+N(n)+'/'+N(CAP)+'</b></span><div class="lgq-b '+cls+'" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.min(100,p)+'%"></i></div>'
      +(p>=75?'<small>'+L('ভরে গেলে সবচেয়ে পুরনো এন্ট্রি নিজে থেকে মুছে যায় — আগে আর্কাইভ করুন','When full, the oldest entries are dropped — archive first')+'</small>':'')+'</div>'
      +'<div class="lgq-a"><button type="button" class="btn btn-ghost btn-sm" onclick="lgqDigest()">📝 '+L('দিনের ডাইজেস্ট','Daily digest')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="lgqPrint()">🖨 '+L('প্রিন্ট','Print')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="lgqArchive()">📦 '+L('পুরনো ৩০০টি আর্কাইভ','Archive oldest 300')+'</button></div></div>';
  }
  var oL=window._lgRender;
  if(typeof oL==='function'){window._lgRender=function(){var r=oL.apply(this,arguments);try{var page=$('page-activity'),old=$('lgqBar');if(old)old.remove();var bar=$('lgBar');
    if(page&&bar){var d=document.createElement('div');d.id='lgqBar';d.innerHTML=capHtml();bar.insertAdjacentElement('afterend',d);}}catch(e){console.error(e);}return r;};}
  window.lgqArchive=function(){
    var A=DB.actLog||[];if(A.length<20){toast(L('আর্কাইভ করার মতো যথেষ্ট এন্ট্রি নেই','Not enough entries to archive'),'warn');return;}
    var n=Math.min(300,A.length-10);
    confirm2(L('সবচেয়ে পুরনো '+N(n)+'টি এন্ট্রি ফাইলে ডাউনলোড হবে, তারপর লগ থেকে সরবে। চালিয়ে যাবেন?','The oldest '+n+' entries will be downloaded as a file, then removed from the log. Continue?'),function(){
      var old=A.slice(-n);try{var u=URL.createObjectURL(new Blob([JSON.stringify({type:'ss_actlog_archive',date:localDate(new Date()),actLog:old},null,1)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='supershop-actlog-archive-'+localDate(new Date())+'.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},2000);}catch(e){toast(L('ডাউনলোড ব্যর্থ — লগ অক্ষত','Download failed — log untouched'),'error');return;}
      DB.actLog=A.slice(0,A.length-n);save(KEYS.actLog,DB.actLog);toast(L('📦 '+N(n)+'টি আর্কাইভ হয়েছে','📦 '+n+' archived'),'success');_lgRender();
    },L('হ্যাঁ, আর্কাইভ করুন','Yes, archive'),'btn-primary');
  };
  var dgDay='today';
  function digestText(day){
    var d=day==='yest'?localDate(new Date(Date.now()-864e5)):localDate(new Date()),A=(DB.actLog||[]).filter(function(l){return localDate(l.time)===d;}),sh=(DB.settings&&DB.settings.name)||'SuperShop';
    var views=typeof _lgIsView==='function'?A.filter(_lgIsView).length:0,B=A.filter(function(l){return typeof _lgIsView!=='function'||!_lgIsView(l);});
    var cat={},by={},imp=[];B.forEach(function(l){var c=typeof _lgCat==='function'?_lgCat(l):'other';cat[c]=(cat[c]||0)+1;by[l.by||'?']=(by[l.by||'?']||0)+1;if(typeof _lgImp==='function'&&_lgImp(l))imp.push(l);});
    var cn={};if(typeof _LG_CATS!=='undefined')_LG_CATS.forEach(function(c){cn[c[0]]=c[1];});
    var t=['📝 *'+sh+'* — '+L('দিনের কার্যক্রম','Activity digest')+' ('+d+')','',L('মোট কাজ: ','Total actions: ')+B.length+(views?L(' (দেখা '+views+'টি বাদে)',' (excl. '+views+' views)'):'')];
    Object.keys(cat).sort(function(a,b){return cat[b]-cat[a];}).slice(0,6).forEach(function(k){t.push('• '+(cn[k]||k)+': '+cat[k]);});
    var u=Object.keys(by).sort(function(a,b){return by[b]-by[a];});if(u.length){t.push('','👤 '+L('কে কত','By user')+': '+u.map(function(x){return x+' '+by[x];}).join(', '));}
    if(imp.length){t.push('','⚠️ '+L('গুরুত্বপূর্ণ ('+imp.length+')','Important ('+imp.length+')')+':');imp.slice(0,6).forEach(function(l){t.push('• '+new Date(l.time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+' '+(l.by||'')+' — '+(l.title||'')+(l.detail?' ('+String(l.detail).slice(0,40)+')':''));});}
    return t.join('\n');
  }
  window.lgqDigest=function(day){
    dgDay=day||dgDay;var t=digestText(dgDay);
    openModal('📝 '+L('দিনের ডাইজেস্ট','Daily digest'),'<div class="cdq-pt lgq-pt"><button type="button" class="'+(dgDay==='today'?'on':'')+'" onclick="lgqDigest(\'today\')">'+L('আজ','Today')+'</button><button type="button" class="'+(dgDay==='yest'?'on':'')+'" onclick="lgqDigest(\'yest\')">'+L('গতকাল','Yesterday')+'</button></div><div class="ds-msg" data-no-i18n>'+E(t).replace(/\*([^*]+)\*/g,'<b>$1</b>')+'</div><textarea id="lgqRaw" hidden>'+E(t)+'</textarea>',
      '<button class="btn btn-ghost" onclick="lgqCopy()">📋 '+L('কপি','Copy')+'</button><button class="btn btn-whatsapp" onclick="lgqWa()">💬 WhatsApp</button><button class="btn btn-primary" onclick="closeModal()">'+L('বন্ধ','Close')+'</button>');
  };
  window.lgqCopy=function(){var v=$('lgqRaw').value;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(function(){toast(L('কপি হয়েছে ✅','Copied ✅'),'success');}).catch(function(){toast(L('কপি করা যায়নি','Copy failed'),'warn');});else toast(L('কপি করা যায়নি','Copy failed'),'warn');};
  window.lgqWa=function(){var ph=localStorage.getItem('ss_sum_phone')||(DB.settings&&DB.settings.phone)||'';if(!ph){toast(L('আগে নিজের WhatsApp নম্বর লিখুন','Enter your WhatsApp number first'),'warn');return;}try{window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent($('lgqRaw').value),'_blank','noopener');}catch(e){}};
  window.lgqPrint=function(){
    var A=(typeof _lgFiltered==='function'?_lgFiltered():(DB.actLog||[])).slice(0,300);if(!A.length){toast(L('কোনো এন্ট্রি নেই','No entries'),'warn');return;}
    var sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop';
    blobOpen('<!doctype html><html><head><meta charset="utf-8"><title>Activity log</title><style>body{font-family:system-ui,"Noto Sans Bengali",sans-serif;margin:20px;color:#111}h1{font-size:17px;margin:0}p{margin:2px 0 10px;color:#555;font-size:12px}table{width:100%;border-collapse:collapse;font-size:11.5px}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}</style></head><body><h1>'+E(sh)+' — '+L('কার্যক্রম লগ','Activity log')+'</h1><p>'+localDate(new Date())+' · '+A.length+(A.length>=300?L(' (সর্বোচ্চ ৩০০)',' (max 300)'):'')+'</p><table><thead><tr><th>'+L('সময়','Time')+'</th><th>'+L('কে','By')+'</th><th>'+L('কার্যক্রম','Action')+'</th><th>'+L('বিবরণ','Details')+'</th></tr></thead><tbody>'
      +A.map(function(l){return '<tr><td>'+E(new Date(l.time).toLocaleString('en-GB'))+'</td><td>'+E(l.by||'')+'</td><td>'+E((l.icon||'')+' '+(l.title||''))+'</td><td>'+E(l.detail||'')+'</td></tr>';}).join('')+'</tbody></table><script>setTimeout(function(){window.print()},400)<\/script></body></html>');
  };
})();
