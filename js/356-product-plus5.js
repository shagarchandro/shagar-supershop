// v338 — product management: quick add, online-shop visibility (per product + bulk), data completeness center.
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);};
  var L=function(b,e){return window.LANG==='en'?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function after(){try{save(KEYS.products,DB.products);}catch(e){}try{renderProducts();}catch(e){}try{renderShop();}catch(e){}try{realtimeUpdate();}catch(e){}}

  /* ── অনলাইন শপে দেখানো/লুকানো ── */
  var sv=window.shopVisible;
  if(typeof sv==='function')window.shopVisible=function(p){return sv.apply(this,arguments)&&!(p&&p.hideOnline);};
  window.pqToggleOnline=function(id){
    var p=DB.products.find(function(x){return x.id===id;});if(!p)return;
    if(p.hideOnline)delete p.hideOnline;else p.hideOnline=true;
    toast(p.hideOnline?'🙈 '+L('অনলাইন শপে লুকানো হয়েছে (POS-এ থাকবে)','Hidden from online shop (still in POS)'):'🌐 '+L('অনলাইন শপে দেখানো হবে','Visible in online shop'));
    after();
  };
  window.pqBulkOnline=function(hide){
    var ids=Array.from(_prodSelected);if(!ids.length)return;
    DB.products.forEach(function(p){if(ids.indexOf(p.id)>-1){if(hide)p.hideOnline=true;else delete p.hideOnline;}});
    toast((hide?'🙈 ':'🌐 ')+ids.length+L('টি পণ্য আপডেট হয়েছে','products updated'));
    after();
  };

  /* ── তথ্যের সম্পূর্ণতা ── */
  var CHK=[
    ['img',L('ছবি','Photo'),function(p){return !!(p.img||(p.gallery&&p.gallery.length));}],
    ['barcode',L('বারকোড','Barcode'),function(p){return !!p.barcode;}],
    ['cost',L('ক্রয়মূল্য','Cost price'),function(p){return +p.cost>0;}],
    ['desc',L('বিবরণ','Description'),function(p){return String(p.desc||'').trim().length>=10;}],
    ['reorder',L('রিঅর্ডার লেভেল','Reorder level'),function(p){return +p.reorderLevel>0;}],
    ['brand',L('ব্র্যান্ড/ট্যাগ','Brand/tags'),function(p){return !!(p.brand||(p.tags&&p.tags.length));}],
    ['supplier',L('সাপ্লায়ার','Supplier'),function(p){return !!p.supplierId;}]
  ];
  function score(p){var miss=CHK.filter(function(c){return !c[2](p);});return {pct:Math.round((CHK.length-miss.length)/CHK.length*100),miss:miss};}
  function overall(){
    var a=DB.products.filter(function(p){return p.active!==false;});if(!a.length)return {pct:100,n:0,list:[]};
    var rows=a.map(function(p){return {p:p,s:score(p)};});
    return {pct:Math.round(rows.reduce(function(s,r){return s+r.s.pct;},0)/rows.length),n:a.length,list:rows.sort(function(x,y){return x.s.pct-y.s.pct;})};
  }
  window.pqCenter=function(){
    var o=overall(),en=window.LANG==='en';
    var cnt=CHK.map(function(c){return {c:c,n:o.list.filter(function(r){return r.s.miss.indexOf(c)>-1;}).length};});
    openModal('📋 '+L('পণ্যের তথ্য সম্পূর্ণতা','Product data completeness'),
      '<div class="pq-ring" style="--v:'+o.pct+'"><b>'+o.pct+'%</b><small>'+L('গড় সম্পূর্ণতা · '+o.n+'টি সক্রিয় পণ্য','average · '+o.n+' active products')+'</small></div>'+
      '<div class="pq-miss">'+cnt.map(function(x){return '<span class="'+(x.n?'bad':'ok')+'">'+x.c[1]+': '+(x.n?x.n+L('টিতে নেই',' missing'):'✓')+'</span>';}).join('')+'</div>'+
      '<h4 class="pq-h4">'+L('সবচেয়ে অসম্পূর্ণ ১০টি','10 least complete')+'</h4>'+
      o.list.slice(0,10).map(function(r){return '<div class="pq-it"><div class="pq-bar"><i style="width:'+r.s.pct+'%"></i></div><div class="pq-t"><b data-no-i18n>'+esc(r.p.name)+'</b><small>'+r.s.miss.map(function(m){return m[1];}).join(' · ')+'</small></div><button class="btn btn-warn btn-sm" onclick="closeModal();openProductModal(\''+r.p.id+'\')" aria-label="'+L('সম্পাদনা','Edit')+'">✏️</button></div>';}).join(''),
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('বন্ধ','Close')+'</button>');
  };

  /* ── দ্রুত যোগ ── */
  var lastCat='',lastUnit='পিস';
  window.pqQuick=function(){
    var cats=DB.cats||[],en=window.LANG==='en';
    openModal('⚡ '+L('দ্রুত পণ্য যোগ','Quick add product'),
      '<div class="pq-qa"><label>'+L('নাম *','Name *')+'<input id="pqN" maxlength="80" autocomplete="off"></label>'+
      '<label>'+L('বিক্রয়মূল্য ৳ *','Price ৳ *')+'<input id="pqP" type="number" min="0" step="0.01" inputmode="decimal"></label>'+
      '<label>'+L('ক্রয়মূল্য ৳','Cost ৳')+'<input id="pqC" type="number" min="0" step="0.01" inputmode="decimal"></label>'+
      '<label>'+L('স্টক *','Stock *')+'<input id="pqS" type="number" min="0" inputmode="numeric"></label>'+
      '<label>'+L('ক্যাটাগরি','Category')+'<select id="pqK">'+cats.map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===lastCat?' selected':'')+'>'+esc((c.icon||'')+' '+c.name)+'</option>';}).join('')+'</select></label>'+
      '<label>'+L('একক','Unit')+'<select id="pqU">'+['পিস','কেজি','লিটার','প্যাকেট','ডজন','গ্রাম'].map(function(u){return '<option'+(u===lastUnit?' selected':'')+'>'+u+'</option>';}).join('')+'</select></label></div>'+
      '<p class="pq-n" id="pqM"></p><div id="pqDone" class="pq-done"></div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('শেষ','Done')+'</button><button class="btn btn-primary" onclick="pqQuickSave()">➕ '+L('সংরক্ষণ ও পরেরটি','Save & next')+'</button>');
    setTimeout(function(){
      var n=$('pqN');if(n)n.focus();
      ['pqN','pqP','pqC','pqS'].forEach(function(id,i,a){var e=$(id);if(e)e.addEventListener('keydown',function(ev){if(ev.key!=='Enter')return;ev.preventDefault();if(i<a.length-1)$(a[i+1]).focus();else pqQuickSave();});});
      var up=function(){var p=parseFloat($('pqP').value),c=parseFloat($('pqC').value),m=$('pqM');if(p>0&&c>0)m.textContent=L('মার্জিন: ','Margin: ')+Math.round((p-c)/p*100)+'%'+(c>p?' ⚠️':'');else m.textContent='';};
      ['pqP','pqC'].forEach(function(id){var e=$(id);if(e)e.addEventListener('input',up);});
    },40);
  };
  window.pqQuickSave=function(){
    var name=$('pqN').value.trim(),price=parseFloat($('pqP').value),stock=parseInt($('pqS').value,10),cost=parseFloat($('pqC').value)||0;
    if(!name||isNaN(price)||price<0||isNaN(stock)||stock<0){toast(L('নাম, দাম ও স্টক দিন','Enter name, price and stock'),'warn');return;}
    if(DB.products.some(function(p){return p.name.trim().toLowerCase()===name.toLowerCase();})&&!confirm(L('এই নামে পণ্য আগেই আছে। তবুও যোগ করবেন?','A product with this name exists. Add anyway?')))return;
    var cat=$('pqK').value,unit=$('pqU').value;lastCat=cat;lastUnit=unit;
    DB.products.push({id:'p'+uid(),name:name,cat:cat,price:price,cost:cost,unit:unit,stock:stock,desc:'',icon:'📦',img:null,barcode:'',expiryDate:'',reorderLevel:0,tags:[],featured:false,supplierId:'',mrp:0,brand:'',gallery:[],variants:[]});
    after();
    var d=$('pqDone');if(d){d.insertAdjacentHTML('afterbegin','<div>✅ <span data-no-i18n>'+esc(name)+'</span> — '+fmt(price)+' · '+stock+'</div>');}
    ['pqN','pqP','pqC','pqS'].forEach(function(id){$(id).value='';});$('pqM').textContent='';$('pqN').focus();
  };

  /* ── পেজ সাজানো ── */
  function mount(){
    var pg=$('page-products');if(!pg)return;
    var o=overall(),hid=DB.products.filter(function(p){return p.hideOnline;}).length;
    var bar=$('pqBar');
    if(!bar){var tw=pg.querySelector('.table-wrap');if(!tw)return;bar=document.createElement('div');bar.id='pqBar';bar.className='pq-bar-top';tw.parentNode.insertBefore(bar,tw);}
    var h='<button type="button" class="pq-chip" onclick="pqCenter()"><span class="pq-mini" style="--v:'+o.pct+'"></span>'+L('তথ্য সম্পূর্ণতা ','Data completeness ')+'<b>'+o.pct+'%</b></button>'+
      (hid?'<span class="pq-chip static">🙈 '+hid+L('টি অনলাইনে লুকানো',' hidden online')+'</span>':'')+
      '<button type="button" class="pq-chip pri" onclick="pqQuick()">⚡ '+L('দ্রুত যোগ','Quick add')+'</button>';
    if(bar.dataset.h!==h){bar.innerHTML=h;bar.dataset.h=h;}
    var bb=$('prodBulkBar');
    if(bb&&!$('pqBulk')){bb.insertAdjacentHTML('afterbegin','<span id="pqBulk" class="pq-bulk"><button class="btn btn-ghost btn-sm" onclick="pqBulkOnline(false)">🌐 '+L('অনলাইনে দেখান','Show online')+'</button><button class="btn btn-ghost btn-sm" onclick="pqBulkOnline(true)">🙈 '+L('অনলাইনে লুকান','Hide online')+'</button></span>');}
    document.querySelectorAll('#productsBody tr').forEach(function(tr){
      var chk=tr.querySelector('.prod-chk');if(!chk||tr.querySelector('.pq-ob'))return;
      var p=DB.products.find(function(x){return x.id===chk.value;});if(!p)return;
      var td=tr.children[2];if(!td)return;
      var b=document.createElement('button');b.type='button';b.className='pq-ob'+(p.hideOnline?' off':'');b.textContent=p.hideOnline?'🙈':'🌐';
      b.title=p.hideOnline?L('অনলাইন শপে লুকানো — দেখাতে ক্লিক করুন','Hidden online — click to show'):L('অনলাইন শপে দেখা যাচ্ছে — লুকাতে ক্লিক করুন','Visible online — click to hide');
      b.setAttribute('aria-label',b.title);b.onclick=function(e){e.stopPropagation();pqToggleOnline(p.id);};
      td.appendChild(b);
    });
  }
  var rp=window.renderProducts;
  if(typeof rp==='function')window.renderProducts=function(){var r=rp.apply(this,arguments);setTimeout(function(){try{mount();}catch(e){console.error(e);}},60);return r;};
})();
