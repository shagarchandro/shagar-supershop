/* v306: dead stock (keep list, bulk write-off, CSV), taka words (words → number), purchase receive (update cost), supplier quotes, warranty serial registry */
(function(){
  'use strict';
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return typeof _asBn==='function'&&!EN()?_asBn(v):String(v);};
  var ls=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var sv=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var page=function(id){return (typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id===id;});};
  var wrap=function(id,fn){var p=page(id);if(!p)return;var o=p.render;p.render=function(box){var r=o.apply(this,arguments);try{fn(box);}catch(e){console.error(e);}return r;};};
  var who=function(){try{return typeof _pmWho==='function'?_pmWho():'';}catch(e){return '';}};
  var money=function(v){return E(fmt(v).replace(/\.\d+$/,''));};

  /* ═════════ 1. DEAD STOCK ═════════ */
  var KK='ss_dkq_keep',SD={};
  var keep=function(){var k=ls(KK,{}),t=localDate(new Date()),ch=false;Object.keys(k).forEach(function(p){if(k[p].until&&k[p].until<t){delete k[p];ch=true;}});if(ch)sv(KK,k);return k;};
  function withoutKept(fn,ctx,args){
    var k=keep(),real=DB.products;
    if(!Object.keys(k).length)return fn.apply(ctx,args);
    DB.products=real.filter(function(p){return !k[p.id];});
    try{return fn.apply(ctx,args);}finally{DB.products=real;}
  }
  ['dk5Plan','dk5Apply','dk5Print'].forEach(function(n){var f=window[n];if(typeof f==='function')window[n]=function(){return withoutKept(f,this,arguments);};});
  var dp=page('deadstock');
  if(dp){var od=dp.render;dp.render=function(box){var r=withoutKept(od,this,arguments);try{dkDecorate(box);}catch(e){console.error(e);}return r;};}
  function deadRows(){
    var k=keep(),last={},days=(typeof _ddk!=='undefined'&&_ddk.days)||60;
    (DB.sales||[]).forEach(function(s){if(s.status==='Cancelled'||s.status==='Returned')return;var d=new Date(s.time||s.date).getTime();(s.items||[]).forEach(function(i){var id=i.productId||i.id;if(id&&d>(last[id]||0))last[id]=d;});});
    var now=Date.now();
    return DB.products.filter(function(p){return p.active!==false&&p.stock>0&&!k[p.id];}).map(function(p){var l=last[p.id],age=l?Math.floor((now-l)/864e5):null;return {p:p,age:age,v:p.stock*(+p.cost>0?p.cost:p.price)};}).filter(function(r){return r.age===null||r.age>=days;}).sort(function(a,b){return b.v-a.v;});
  }
  function dkDecorate(box){
    var k=keep(),ids=Object.keys(k);
    box.querySelectorAll('table.as-tbl tbody tr').forEach(function(tr){
      if(tr.dataset.dkq)return;tr.dataset.dkq='1';
      var m=/ddkOff\('([^']+)'/.exec(tr.innerHTML);if(!m)return;var id=m[1],td=tr.querySelector('td');
      if(td)td.insertAdjacentHTML('afterbegin','<input type="checkbox" class="vq6-ck" aria-label="'+Lb('বাছাই','Select')+'" '+(SD[id]?'checked ':'')+'onchange="dkqSel(\''+E(id)+'\',this.checked)"> ');
      var last=tr.querySelector('td:last-child');
      if(last)last.insertAdjacentHTML('beforeend',' <button class="btn btn-ghost btn-sm" title="'+Lb('৯০ দিন তালিকা থেকে সরান (মৌসুমী/ইচ্ছাকৃত)','Hide for 90 days (seasonal / intentional)')+'" onclick="dkqKeep(\''+E(id)+'\')">📌 '+Lb('রাখব','Keep')+'</button>');
    });
    if(!box.querySelector('#dkqTools')){
      var tl=document.createElement('div');tl.id='dkqTools';tl.className='vq6-tools';
      tl.innerHTML='<button class="btn btn-ghost btn-sm" onclick="dkqAll()">☑ '+Lb('সব বাছুন','Select all')+'</button><button class="btn btn-ghost btn-sm" onclick="dkqCsv()">CSV</button>'+(ids.length?'<button class="btn btn-ghost btn-sm" onclick="dkqKept()">📌 '+Lb('রাখা পণ্য','Kept items')+' ('+N(ids.length)+')</button>':'');
      box.insertBefore(tl,box.firstChild);
    }
    dkBar();
  }
  function dkBar(){
    var b=document.getElementById('dkqBar'),n=Object.keys(SD).length;if(!n){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='dkqBar';b.className='vq6-bar';document.body.appendChild(b);}
    b.innerHTML='<b>'+Lb(N(n)+'টি বাছাই',n+' selected')+'</b><button class="btn btn-warn btn-sm" onclick="dkqWo()">🗑️ '+Lb('ক্ষতি নথিভুক্ত','Write off')+'</button><button class="btn btn-ghost btn-sm" onclick="dkqKeepSel()">📌 '+Lb('রাখব','Keep')+'</button><button class="btn btn-ghost btn-sm" onclick="dkqClear()">✕</button>';
  }
  window.dkqSel=function(id,on){if(on)SD[id]=1;else delete SD[id];dkBar();};
  window.dkqClear=function(){SD={};asRender('deadstock');};
  window.dkqAll=function(){deadRows().slice(0,200).forEach(function(r){SD[r.p.id]=1;});asRender('deadstock');};
  window.dkqKeep=function(id){var k=keep(),d=new Date();d.setDate(d.getDate()+90);k[id]={until:localDate(d)};sv(KK,k);toast(Lb('৯০ দিন তালিকা থেকে সরানো হয়েছে','Hidden for 90 days'),'success');asRender('deadstock');};
  window.dkqKeepSel=function(){var k=keep(),d=new Date();d.setDate(d.getDate()+90);Object.keys(SD).forEach(function(id){k[id]={until:localDate(d)};});sv(KK,k);SD={};toast(Lb('৯০ দিন তালিকা থেকে সরানো হয়েছে','Hidden for 90 days'),'success');asRender('deadstock');};
  window.dkqKept=function(){
    var k=keep(),ids=Object.keys(k);
    openModal('📌 '+Lb('রাখা পণ্য','Kept items'),ids.length?ids.map(function(id){var p=DB.products.find(function(x){return x.id===id;});return '<div class="vq6-ol"><span data-no-i18n>'+E(p?p.name:id)+' <small>'+Lb('পর্যন্ত ','until ')+E(k[id].until||'')+'</small></span><button class="btn btn-ghost btn-sm" onclick="dkqBack(\''+E(id)+'\')">↩ '+Lb('ফিরিয়ে আনুন','Restore')+'</button></div>';}).join(''):'<p style="color:var(--text2)">'+Lb('কিছু নেই','Nothing')+'</p>','<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
  window.dkqBack=function(id){var k=keep();delete k[id];sv(KK,k);closeModal();asRender('deadstock');};
  window.dkqWo=function(){
    var ids=Object.keys(SD),ps=ids.map(function(id){return DB.products.find(function(p){return p.id===id;});}).filter(function(p){return p&&p.stock>0;});if(!ps.length)return;
    var val=ps.reduce(function(s,p){return s+p.stock*(+p.cost>0?p.cost:p.price);},0);
    openModal('🗑️ '+Lb('ডেড স্টক ক্ষতি নথিভুক্ত','Write off dead stock'),'<p style="margin:0 0 8px">'+Lb(N(ps.length)+'টি পণ্যের পুরো স্টক শূন্য হবে — মোট মূল্য ','All stock of '+ps.length+' products will be zeroed — total value ')+'<b>'+money(val)+'</b></p><div class="form-group"><label for="dkqR">'+Lb('কারণ','Reason')+'</label><select id="dkqR"><option>'+Lb('অচল স্টক','Dead stock')+'</option><option>'+Lb('নষ্ট / ক্ষতিগ্রস্ত','Damaged')+'</option><option>'+Lb('মেয়াদোত্তীর্ণ','Expired')+'</option><option>'+Lb('অন্যান্য','Other')+'</option></select></div><div class="form-group"><label for="dkqN">'+Lb('নোট','Note')+'</label><input id="dkqN" maxlength="120"></div>',
      '<button class="btn btn-danger" onclick="dkqWoGo()">'+Lb('নথিভুক্ত করুন','Record loss')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  };
  window.dkqWoGo=function(){
    var reason=document.getElementById('dkqR').value,note=(document.getElementById('dkqN').value||'').trim(),W=ls('ss_waste',[]),grp='G'+Date.now(),now=new Date().toISOString(),n=0;
    Object.keys(SD).forEach(function(id){
      var p=DB.products.find(function(x){return x.id===id;});if(!p||!(p.stock>0))return;var q=p.stock;p.stock=0;
      W.unshift({id:'W'+Date.now()+Math.floor(Math.random()*1e4),t:now,pid:p.id,name:p.name,qty:q,cost:+p.cost>0?+p.cost:+p.price||0,reason:reason,note:note,by:who(),grp:grp});
      try{logStockMovement(p.id,'out',q,'ক্ষতি: '+reason);}catch(e){}n++;
    });
    sv('ss_waste',W.slice(0,2000));save(KEYS.products,DB.products);try{logActivity('🗑️',Lb('ডেড স্টক ক্ষতি','Dead stock write-off'),n+' items');}catch(e){}
    closeModal();SD={};toast(Lb(N(n)+'টি পণ্যের ক্ষতি নথিভুক্ত হয়েছে',n+' products written off'),'success');asRender('deadstock');
  };
  window.dkqCsv=function(){
    var R=deadRows();if(!R.length){toast(Lb('তথ্য নেই','No data'),'warn');return;}
    _exportCsv([[Lb('পণ্য','Product'),Lb('স্টক','Stock'),Lb('কত দিন বিক্রি নেই','Days unsold'),Lb('মূল্য','Value')]].concat(R.map(function(r){return [r.p.name,r.p.stock,r.age==null?Lb('কখনো বিক্রি হয়নি','Never sold'):r.age,Math.round(r.v)];})),'dead-stock-'+today()+'.csv');
  };

  /* ═════════ 2. TAKA WORDS: words → number ═════════ */
  var UN={'কোটি':1e7,'লক্ষ':1e5,'লাখ':1e5,'হাজার':1e3};
  function bnMap(){
    var m={};if(typeof _TW==='undefined')return m;
    for(var i=0;i<_TW.length&&i<100;i++){m[_TW[i]]=i;m[_TW[i].replace(/ো$/,'')]=i;}
    var alt={'উনত্রিশ':29,'ঊনত্রিশ':29,'উনচল্লিশ':39,'ঊনচল্লিশ':39,'উনপঞ্চাশ':49,'ঊনপঞ্চাশ':49,'উনষাট':59,'ঊনষাট':59,'উনসত্তর':69,'ঊনসত্তর':69,'উনআশি':79,'ঊনআশি':79,'উননব্বই':89,'ঊননব্বই':89,'উনিশ':19};
    Object.keys(alt).forEach(function(k){m[k]=alt[k];});return m;
  }
  function parseBn(txt){
    var m=bnMap(),t=String(txt).replace(/[।,.]/g,' ').split(/\s+/).filter(Boolean),tot=0,cur=0,ps=0,inP=false,bad=[];
    t.forEach(function(w){
      if(w==='টাকা'){tot+=cur;cur=0;return;}
      if(w==='পয়সা'){ps=cur;cur=0;inP=true;return;}
      if(w==='মাত্র'||w==='ঋণাত্মক')return;
      if(UN[w]){tot+=(cur||1)*UN[w];cur=0;return;}
      if(w==='শত'||w==='শ'){cur=(cur||1)*100;return;}
      var h=/^(.+?)(শত|শ)$/.exec(w);
      if(h&&m[h[1]]!=null&&m[h[1]]>0&&m[h[1]]<10){cur+=m[h[1]]*100;return;}
      if(m[w]!=null){cur+=m[w];return;}
      bad.push(w);
    });
    if(!inP)tot+=cur;else tot+=0;
    return {n:tot+ps/100,bad:bad};
  }
  function parseEn(txt){
    var S={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
    var U={crore:1e7,lakh:1e5,lac:1e5,thousand:1e3,hundred:100};
    var t=String(txt).toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(Boolean),tot=0,cur=0,ps=0,inP=false,bad=[];
    t.forEach(function(w){
      if(w==='taka'){tot+=cur;cur=0;return;}if(w==='paisa'){ps=cur;cur=0;inP=true;return;}
      if(w==='and'||w==='only'||w==='minus')return;
      if(w==='hundred'){cur=(cur||1)*100;return;}
      if(U[w]){tot+=(cur||1)*U[w];cur=0;return;}
      if(S[w]!=null){cur+=S[w];return;}bad.push(w);
    });
    if(!inP)tot+=cur;return {n:tot+ps/100,bad:bad};
  }
  window.twqRev=function(){
    var v=(document.getElementById('twqIn')||{}).value||'',out=document.getElementById('twqOut');if(!out)return;
    if(!v.trim()){out.innerHTML='';return;}
    var r=/[a-zA-Z]/.test(v)?parseEn(v):parseBn(v),chk=document.getElementById('twqChk'),cv=chk&&chk.value.trim();
    if(r.bad.length){out.innerHTML='<div class="vq6-w">⚠️ '+Lb('বোঝা যায়নি: ','Not understood: ')+'<span data-no-i18n>'+E(r.bad.join(', '))+'</span></div>';return;}
    var h='<div class="vq6-big" data-no-i18n>'+E(fmt(r.n))+'</div><small data-no-i18n>= '+E(typeof takaWords==='function'?takaWords(r.n):'')+'</small>';
    if(cv){var a=parseFloat(String(cv).replace(/[,\s৳]/g,'').replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d);}));
      h+=isNaN(a)?'':(Math.abs(a-r.n)<0.005?'<div class="vq6-ok">✅ '+Lb('অঙ্কের সাথে মিলেছে','Matches the figure')+'</div>':'<div class="vq6-w">❌ '+Lb('অঙ্ক মেলেনি — কথায় ','Mismatch — words say ')+money(r.n)+Lb(', অঙ্কে ',', figure ')+money(a)+'</div>');}
    out.innerHTML=h;
  };
  wrap('takawords',function(box){
    if(box.querySelector('#twqCard'))return;
    box.insertAdjacentHTML('beforeend','<div class="vq6-card" id="twqCard"><h4 class="st-h">🔁 '+Lb('কথা থেকে অঙ্ক (চেক যাচাই)','Words → number (cheque check)')+'</h4><textarea id="twqIn" rows="2" oninput="twqRev()" placeholder="'+Lb('যেমন: এক লক্ষ পঁচিশ হাজার টাকা মাত্র','e.g. One Lakh Twenty Five Thousand Taka Only')+'" style="width:100%"></textarea><input id="twqChk" oninput="twqRev()" inputmode="decimal" placeholder="'+Lb('চেকের অঙ্ক (ঐচ্ছিক — মিলিয়ে দেখতে)','Figure on the cheque (optional — to compare)')+'" style="width:100%;margin-top:6px"><div id="twqOut" class="vq6-out"></div></div>');
  });

  /* ═════════ 3. PURCHASE ORDER: update cost on receive ═════════ */
  var oprv=window.poRecv;
  if(typeof oprv==='function')window.poRecv=function(id){
    var r=oprv.apply(this,arguments);
    try{
      var o=_poGet().find(function(x){return x.id===id;});if(!o||document.getElementById('poqUp'))return r;
      var diff=0;
      o.items.forEach(function(it,k){var el=document.getElementById('pr_'+k),p=DB.products.find(function(x){return x.id===it.pid;});if(!el||!p||!(it.cost>0)||!(+p.cost>0)||Math.abs(it.cost-p.cost)<0.005)return;diff++;
        var pc=(it.cost-p.cost)/p.cost*100;el.parentNode.insertAdjacentHTML('beforeend','<div class="vq6-pc '+(pc>0?'up':'dn')+'" data-no-i18n>'+Lb('বর্তমান কেনা দাম ','Current cost ')+money(p.cost)+' → '+money(it.cost)+' ('+(pc>0?'+':'')+N(Math.round(pc))+'%)</div>');});
      var f0=document.getElementById('pr_0'),tb=f0&&(f0.closest('.pox-rv')||f0.closest('table'));
      if(tb)tb.insertAdjacentHTML('afterend','<label class="vq6-up"><input type="checkbox" id="poqUp" '+(diff?'checked':'')+'> '+Lb('পণ্যের কেনা দাম এই অর্ডারের দামে আপডেট করুন','Update product cost to this order\'s cost')+(diff?' ('+N(diff)+Lb('টির দাম আলাদা',' differ')+')':'')+'</label>');
    }catch(e){console.error(e);}
    return r;
  };
  var oprs=window.poRecvSave;
  if(typeof oprs==='function')window.poRecvSave=function(id){
    var up=document.getElementById('poqUp'),want=up&&up.checked,plan=[];
    try{if(want){var o=_poGet().find(function(x){return x.id===id;});(o?o.items:[]).forEach(function(it,k){var el=document.getElementById('pr_'+k);if(el&&(+el.value||0)>0&&it.cost>0)plan.push([it.pid,it.cost]);});}}catch(e){}
    var r=oprs.apply(this,arguments);
    try{if(plan.length){var n=0;plan.forEach(function(x){var p=DB.products.find(function(y){return y.id===x[0];});if(p&&+p.cost!==+x[1]){p.cost=+x[1];n++;}});if(n){save(KEYS.products,DB.products);toast(Lb(N(n)+'টি পণ্যের কেনা দাম আপডেট হয়েছে',n+' product costs updated'),'info');}}}catch(e){console.error(e);}
    return r;
  };

  /* ═════════ 4. SUPPLIER QUOTES ═════════ */
  var QK='ss_spq_quotes';
  var quotes=function(){return ls(QK,[]);};
  window.spqAdd=function(){
    var sups=Array.from(new Set((DB.settings.grns||[]).map(function(g){return g.supplier;}).concat((DB.settings.suppliers||[]).map(function(s){return s.name;})).filter(Boolean)));
    openModal('📨 '+Lb('নতুন কোটেশন','New quote'),'<div class="form-group"><label for="spqP">'+Lb('পণ্য','Product')+'</label><input id="spqP" list="spqPl" autocomplete="off"><datalist id="spqPl">'+DB.products.slice(0,500).map(function(p){return '<option value="'+E(p.name)+'">';}).join('')+'</datalist></div>'
      +'<div class="form-group"><label for="spqS">'+Lb('সাপ্লায়ার','Supplier')+'</label><input id="spqS" list="spqSl" autocomplete="off"><datalist id="spqSl">'+sups.map(function(s){return '<option value="'+E(s)+'">';}).join('')+'</datalist></div>'
      +'<div class="vq6-two"><div class="form-group"><label for="spqC">'+Lb('দাম ৳ (প্রতি পিস)','Price ৳ (per unit)')+'</label><input id="spqC" type="number" min="0" step="0.01"></div><div class="form-group"><label for="spqU">'+Lb('কোটেশন বৈধ (তারিখ)','Valid until')+'</label><input id="spqU" type="date" min="'+localDate(new Date())+'"></div></div>'
      +'<div class="form-group"><label for="spqN">'+Lb('নোট','Note')+'</label><input id="spqN" maxlength="100"></div>',
      '<button class="btn btn-primary" onclick="spqSave()">'+Lb('সেভ','Save')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  };
  window.spqSave=function(){
    var pn=(document.getElementById('spqP').value||'').trim(),sup=(document.getElementById('spqS').value||'').trim(),c=+document.getElementById('spqC').value;
    var p=DB.products.find(function(x){return x.name===pn;});
    if(!p){toast(Lb('তালিকা থেকে সঠিক পণ্য বাছুন','Pick a product from the list'),'warn');return;}
    if(!sup||!(c>0)){toast(Lb('সাপ্লায়ার ও দাম দিন','Enter supplier and price'),'warn');return;}
    var Q=quotes();Q.unshift({id:'Q'+Date.now(),pid:p.id,name:p.name,sup:sup,price:c,date:localDate(new Date()),until:document.getElementById('spqU').value||'',note:(document.getElementById('spqN').value||'').trim()});
    sv(QK,Q.slice(0,300));closeModal();toast(Lb('কোটেশন সেভ হয়েছে ✅','Quote saved ✅'),'success');asRender('suppprice');
  };
  window.spqDel=function(id){sv(QK,quotes().filter(function(q){return q.id!==id;}));asRender('suppprice');};
  wrap('suppprice',function(box){
    var Q=quotes(),t=localDate(new Date()),live=Q.filter(function(q){return !q.until||q.until>=t;}),old=Q.length-live.length;
    var best={};try{_sppData().forEach(function(P){if(P.best)best[P.name]=P.best.last;});}catch(e){}
    if(!box.querySelector('#spqCard')){
      var h='<div class="vq6-card" id="spqCard"><div class="vq6-hd"><h4 class="st-h">📨 '+Lb('ফোন/মেসেজে পাওয়া কোটেশন','Quotes received by phone / chat')+'</h4><button class="btn btn-primary btn-sm" onclick="spqAdd()">＋ '+Lb('কোটেশন','Quote')+'</button></div>'
        +(live.length?live.slice(0,8).map(function(q){var b=best[q.name],cmp=b>0?((q.price-b)/b*100):null;
          return '<div class="vq6-q"><div><b data-no-i18n>'+E(q.name)+'</b><br><small data-no-i18n>'+E(q.sup)+' · '+E(q.date)+(q.until?' · '+Lb('বৈধ ','valid ')+E(q.until):'')+(q.note?' · '+E(q.note):'')+'</small></div><div class="vq6-r"><b data-no-i18n>'+money(q.price)+'</b>'+(cmp!=null?'<small class="'+(cmp<0?'ok':'bad')+'" data-no-i18n>'+(cmp<0?Lb('সর্বশেষ সেরা কেনা দামের চেয়ে ','vs best bought: '):Lb('সর্বশেষ সেরা কেনা দামের চেয়ে ','vs best bought: '))+(cmp>0?'+':'')+N(Math.round(cmp))+'%</small>':'')+'</div><button class="btn btn-ghost btn-sm" onclick="spqDel(\''+E(q.id)+'\')" aria-label="'+Lb('মুছুন','Delete')+'">🗑</button></div>';}).join(''):'<p style="color:var(--text2);margin:6px 0">'+Lb('কোনো চালু কোটেশন নেই — সাপ্লায়ার ফোনে দাম বললে এখানে লিখে রাখুন, কেনা-দামের সাথে তুলনা হবে।','No live quotes — note prices suppliers tell you by phone to compare them with purchase history.')+'</p>')
        +(old?'<small style="color:var(--text2)">'+Lb(N(old)+'টি মেয়াদোত্তীর্ণ কোটেশন লুকানো',old+' expired quotes hidden')+'</small>':'')+'</div>';
      var an=box.querySelector('.toolbar');if(an)an.insertAdjacentHTML('afterend',h);else box.insertAdjacentHTML('afterbegin',h);
    }
    box.querySelectorAll('.po-card').forEach(function(c){
      if(c.dataset.spq)return;c.dataset.spq='1';var b=c.querySelector('.po-h b'),nm=b&&b.textContent.trim();if(!nm)return;
      var qs=live.filter(function(q){return q.name===nm;});if(!qs.length)return;
      var bp=best[nm];
      c.insertAdjacentHTML('beforeend','<div class="vq6-qc" data-no-i18n>'+qs.map(function(q){var low=bp>0&&q.price<bp;return '<span class="vq6-chip'+(low?' low':'')+'">📨 '+E(q.sup)+' '+money(q.price)+(low?' ✓ '+Lb('সস্তা','cheaper'):'')+'</span>';}).join('')+'</div>');
    });
  });

  /* ═════════ 5. WARRANTY: serial / IMEI registry ═════════ */
  var SNK='ss_wrz_sn';
  var snMap=function(){return ls(SNK,{});};
  var sk=function(sid,name){return sid+'|'+name;};
  window.wrzSn=function(sid,name){
    var m=snMap();openModal('🔢 '+Lb('সিরিয়াল / IMEI','Serial / IMEI'),'<p style="margin:0 0 8px;color:var(--text2)" data-no-i18n>'+E(name)+' · '+E(sid)+'</p><input id="wrzI" value="'+E(m[sk(sid,name)]||'')+'" maxlength="40" style="width:100%" autocomplete="off">',
      '<button class="btn btn-primary" id="wrzOk">'+Lb('সেভ','Save')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
    var b=document.getElementById('wrzOk');if(b)b.onclick=function(){
      var v=(document.getElementById('wrzI').value||'').trim().toUpperCase(),m2=snMap(),k=sk(sid,name);
      if(v&&Object.keys(m2).some(function(x){return x!==k&&m2[x]===v;})){toast(Lb('এই সিরিয়াল আগে অন্য পণ্যে আছে','This serial is already registered'),'warn');return;}
      if(v)m2[k]=v;else delete m2[k];sv(SNK,m2);closeModal();toast(Lb('সেভ হয়েছে ✅','Saved ✅'),'success');asRender('warranty');
    };
  };
  window.wrzFind=function(){
    var q=((document.getElementById('wrzQ')||{}).value||'').trim().toUpperCase(),out=document.getElementById('wrzOut');if(!out)return;
    if(q.length<3){out.innerHTML='';return;}
    var m=snMap(),hits=Object.keys(m).filter(function(k){return m[k].indexOf(q)>=0;}),S=[];try{S=_wrSold();}catch(e){}
    out.innerHTML=hits.length?hits.slice(0,5).map(function(k){var p=k.split('|'),r=S.find(function(x){return x.sid===p[0]&&x.name===p.slice(1).join('|');});
      return '<div class="vq6-q"><div><b data-no-i18n>'+E(m[k])+'</b> — '+E(p.slice(1).join('|'))+'<br><small data-no-i18n>'+(r?E(r.cust||'—')+' · '+E(r.phone)+' · ':'')+E(p[0])+'</small></div>'+(r?'<span class="ro-b '+(r.left>0?'ok':'bad')+'">'+(r.left>0?Lb(N(r.left)+' দিন বাকি',r.left+' days left'):Lb('মেয়াদ শেষ','Expired'))+'</span>':'')+'</div>';}).join(''):'<p style="color:var(--text2)">'+Lb('এই সিরিয়াল পাওয়া যায়নি','Serial not found')+'</p>';
  };
  wrap('warranty',function(box){
    var look=box.querySelector('#wrQ');if(!look)return;
    var m=snMap();
    if(!box.querySelector('#wrzBox'))look.closest('.toolbar').insertAdjacentHTML('afterend','<div class="vq6-card" id="wrzBox"><input id="wrzQ" type="search" oninput="wrzFind()" placeholder="🔎 '+Lb('সিরিয়াল / IMEI দিয়ে খুঁজুন','Find by serial / IMEI')+'" style="width:100%"><div id="wrzOut"></div></div>');
    box.querySelectorAll('table.as-tbl tbody tr').forEach(function(tr){
      if(tr.dataset.wrz)return;tr.dataset.wrz='1';var c=tr.querySelectorAll('td');if(c.length<2)return;
      var sm=c[0].querySelector('small'),sid=sm?sm.textContent.split('·').pop().trim():'',nm=c[1].childNodes[0]?c[1].textContent.replace(/\s*×\s*[\d০-৯]+.*$/,'').trim():'';
      if(!sid||!nm)return;var s=m[sk(sid,nm)];
      c[1].insertAdjacentHTML('beforeend','<div class="vq6-sn" data-no-i18n>'+(s?'S/N: <b>'+E(s)+'</b> ':'')+'<button class="btn btn-ghost btn-sm" data-sid="'+E(sid)+'" data-nm="'+E(nm)+'" onclick="wrzSn(this.dataset.sid,this.dataset.nm)">🔢 '+(s?Lb('বদলান','Edit'):Lb('সিরিয়াল','Serial'))+'</button></div>');
    });
  });
  var sp=window.showPage;if(typeof sp==='function')window.showPage=function(){var b=document.getElementById('dkqBar');if(b)b.remove();SD={};return sp.apply(this,arguments);};
})();
