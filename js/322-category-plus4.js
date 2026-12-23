/* v299: categories — richer comparison (period, share, subset, export), smart bulk add/import with preview, export & re-import formats */
(function(){
  'use strict';
  if(typeof renderCats!=='function'||typeof _exportRows!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return EN()?String(n):String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var M=function(v){return fmt(v).replace(/\.\d+$/,'');};
  var DAY=864e5,P={days:30,sort:'rev',sel:{}};
  var canEdit=function(){return typeof canDo!=='function'||canDo('canEditProduct');};

  /* ================= COMPARE ================= */
  function calc(){
    var now=Date.now(),pm={},m={},d=P.days;
    (DB.products||[]).forEach(function(p){pm[p.id]=p;});
    var g=function(id){return m[id]||(m[id]={n:0,val:0,rev:0,prev:0,qty:0,profit:0});};
    DB.cats.forEach(function(c){g(c.id);});
    (DB.products||[]).forEach(function(p){if(p.active===false)return;var a=g(p.cat||'');a.n++;a.val+=(+p.stock||0)*(+p.cost||+p.price||0);});
    (DB.sales||[]).forEach(function(s){
      if(s.status==='Cancelled'||s.voided||s.refunded)return;var t=new Date(s.time||0).getTime(),age=(now-t)/DAY;if(!t||age>d*2)return;
      (s.items||[]).forEach(function(i){var p=pm[i.productId];if(!p)return;var a=g(p.cat||''),q=+i.qty||0,rev=q*(+i.price||0);
        if(age<=d){a.rev+=rev;a.qty+=q;var c=+i.cost>0?+i.cost:+p.cost;if(c>0)a.profit+=rev-q*c;}else a.prev+=rev;});
    });
    return DB.cats.map(function(c){var a=m[c.id];a.c=c;a.mg=a.rev>0&&a.profit?a.profit/a.rev*100:null;a.tr=a.prev>0?Math.round((a.rev-a.prev)/a.prev*100):(a.rev>0?null:0);return a;});
  }
  function visible(R){var keys=Object.keys(P.sel);return keys.length?R.filter(function(r){return P.sel[r.c.id];}):R;}
  function cmpHtml(){
    var R=visible(calc()),tot=R.reduce(function(a,r){return a+r.rev;},0),totP=R.reduce(function(a,r){return a+r.profit;},0);
    var key={rev:'rev',profit:'profit',qty:'qty',n:'n',val:'val',mg:'mg'}[P.sort]||'rev';
    R.sort(function(a,b){return (b[key]==null?-1:b[key])-(a[key]==null?-1:a[key]);});
    var mx=Math.max.apply(null,R.map(function(r){return r.rev;}).concat([1]));
    var chips=[7,30,90].map(function(x){return '<button class="ctz-chip'+(P.days===x?' on':'')+'" onclick="ctzPeriod('+x+')">'+bn(x)+Lb(' দিন',' days')+'</button>';}).join('');
    var top=R.filter(function(r){return r.rev>0;}),best=top.slice().sort(function(a,b){return b.rev-a.rev;})[0],
        grow=top.filter(function(r){return r.tr!=null;}).sort(function(a,b){return b.tr-a.tr;})[0],fall=top.filter(function(r){return r.tr!=null&&r.tr<0;}).sort(function(a,b){return a.tr-b.tr;})[0];
    var stack=top.sort(function(a,b){return b.rev-a.rev;}).slice(0,8).map(function(r){return '<span title="'+E(r.c.name)+'" style="width:'+(tot?r.rev/tot*100:0)+'%;background:'+E(r.c.color||'#0f7a43')+'"></span>';}).join('');
    var legend=top.slice(0,5).map(function(r){return '<span data-no-i18n><i style="background:'+E(r.c.color||'#0f7a43')+'"></i>'+E(r.c.icon||'')+' '+E(r.c.name)+' '+bn(Math.round(r.rev/tot*100))+'%</span>';}).join('');
    var sh=function(k,t){return '<th><button type="button" class="ctz-th'+(P.sort===k?' on':'')+'" onclick="ctzSort(\''+k+'\')">'+t+(P.sort===k?' ▾':'')+'</button></th>';};
    var rows=R.map(function(r){
      var tr=r.tr==null?'🆕':r.tr>0?'<b class="up">▲ '+bn(r.tr)+'%</b>':r.tr<0?'<b class="dn">▼ '+bn(Math.abs(r.tr))+'%</b>':'＝';
      return '<tr><td><label class="ctz-l"><input type="checkbox" '+(P.sel[r.c.id]?'checked':'')+' onchange="ctzPick(\''+E(r.c.id)+'\',this.checked)" aria-label="select"> <span data-no-i18n>'+E(r.c.icon||'')+' '+E(r.c.name)+'</span></label></td><td>'+bn(r.n)+'</td>'+
        '<td data-no-i18n><div class="ctz-bar"><span style="width:'+(r.rev/mx*100)+'%;background:'+E(r.c.color||'#0f7a43')+'"></span></div>'+(r.rev?M(r.rev):'—')+'</td><td data-no-i18n>'+(tot&&r.rev?bn(Math.round(r.rev/tot*100))+'%':'—')+'</td><td>'+tr+'</td><td data-no-i18n>'+bn(r.qty)+'</td>'+
        '<td data-no-i18n class="'+(r.profit<0?'dn':'')+'">'+(r.profit?M(r.profit):'—')+'</td><td data-no-i18n>'+(r.mg==null?'—':bn(r.mg.toFixed(1))+'%')+'</td><td data-no-i18n>'+M(r.val)+'</td></tr>';
    }).join('');
    var kp=function(l,v){return v?'<div class="ctz-k"><small>'+l+'</small><b data-no-i18n>'+v+'</b></div>':'';};
    var sel=Object.keys(P.sel).length;
    return '<div class="ctz-top"><div class="ctz-chips">'+chips+'</div>'+(sel?'<button class="ctz-chip" onclick="ctzPickAll()">✕ '+Lb('বাছাই মুছুন ('+bn(sel)+')','Clear selection ('+sel+')')+'</button>':'<small class="ctz-hint">'+Lb('তুলনার জন্য টিক দিয়ে ক্যাটাগরি বাছুন','Tick categories to compare a subset')+'</small>')+'</div>'+
      (tot?'<div class="ctz-stack">'+stack+'</div><div class="ctz-leg">'+legend+'</div>':'')+
      '<div class="ctz-kpi">'+kp(Lb('মোট বিক্রয়','Revenue'),tot?M(tot):'')+kp(Lb('মোট মুনাফা','Profit'),totP?M(totP):'')+kp(Lb('সেরা','Top'),best?E(best.c.name):'')+kp(Lb('দ্রুত বাড়ছে','Fastest growth'),grow&&grow.tr>0?E(grow.c.name)+' ▲'+bn(grow.tr)+'%':'')+kp(Lb('কমছে','Declining'),fall?E(fall.c.name)+' ▼'+bn(Math.abs(fall.tr))+'%':'')+'</div>'+
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>'+Lb('ক্যাটাগরি','Category')+'</th>'+sh('n',Lb('পণ্য','Items'))+sh('rev',Lb('বিক্রয়','Revenue'))+'<th>'+Lb('অংশ','Share')+'</th><th>'+Lb('আগের '+bn(P.days)+' দিনের তুলনায়','vs previous '+P.days+'d')+'</th>'+sh('qty',Lb('পিস','Qty'))+sh('profit',Lb('মুনাফা','Profit'))+sh('mg',Lb('মার্জিন','Margin'))+sh('val',Lb('স্টক মূল্য','Stock value'))+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
  }
  function paint(){var b=$('modalBody');if(b&&$('modalBox').classList.contains('ctz-modal'))b.innerHTML=cmpHtml();}
  window.ctzPeriod=function(d){P.days=d;paint();};
  window.ctzSort=function(k){P.sort=k;paint();};
  window.ctzPick=function(id,on){if(on)P.sel[id]=1;else delete P.sel[id];paint();};
  window.ctzPickAll=function(){P.sel={};paint();};
  window.ctzCmpCsv=function(){
    var R=visible(calc()).sort(function(a,b){return b.rev-a.rev;}),rows=[['ক্যাটাগরি','পণ্য','বিক্রয','আগের সময়','পরিবর্তন %','পিস','মুনাফা','মার্জিন %','স্টক মূল্য']];
    R.forEach(function(r){rows.push([r.c.name,r.n,Math.round(r.rev),Math.round(r.prev),r.tr==null?'নতুন':r.tr,r.qty,Math.round(r.profit),r.mg==null?'':+r.mg.toFixed(1),Math.round(r.val)]);});
    _exportRows(rows,{file:'category-compare-'+P.days+'d',title:Lb('ক্যাটাগরি তুলনা','Category comparison')});
  };
  window.cx2Compare=function(){
    openModal('📈 '+Lb('ক্যাটাগরি তুলনা','Category comparison'),cmpHtml(),'<button class="btn btn-ghost" onclick="ctzCmpCsv()">📥 '+Lb('এক্সপোর্ট','Export')+'</button><button class="btn btn-primary" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
    $('modalBox').classList.add('ctz-modal');
  };
  var oc=window.closeModal;window.closeModal=function(){var r=oc.apply(this,arguments);try{$('modalBox').classList.remove('ctz-modal');}catch(e){}return r;};

  /* ================= BULK ADD / IMPORT ================= */
  var B={rows:[]};
  function csv(t){
    var out=[],row=[],f='',q=false;t=String(t).replace(/^\uFEFF/,'');
    for(var i=0;i<t.length;i++){var ch=t[i];
      if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=ch;}
      else if(ch==='"')q=true;else if(ch===','||ch==='\t'){row.push(f);f='';}
      else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(f);out.push(row);row=[];f='';}
      else f+=ch;}
    if(f!==''||row.length){row.push(f);out.push(row);}
    return out.filter(function(r){return r.some(function(x){return String(x).trim();});});
  }
  var EMO=/^(\p{Extended_Pictographic}[\u200d\ufe0f\p{Extended_Pictographic}]*)\s*(.+)$/u;
  function parse(text,fromFile){
    var items=[];
    if(fromFile||/[\t]/.test(text)||/^\s*(ক্যাটাগরি|name|category)\b.*[,\t]/i.test(text)){
      var T=csv(text);if(T.length){
        var h=T[0].map(function(x){return String(x).trim().toLowerCase();}),ix=function(a){for(var k=0;k<a.length;k++){var j=h.indexOf(a[k]);if(j>=0)return j;}return -1;};
        var ni=ix(['ক্যাটাগরি','name','category','নাম']),hasH=ni>=0,ii=ix(['আইকন','icon']),di=ix(['বিবরণ','desc','description']),ci=ix(['রঙ','color','colour']);
        var body=hasH?T.slice(1):T;if(!hasH)ni=0;
        body.forEach(function(r){var n=String(r[ni]||'').trim();if(!n)return;var ic=ii>=0?String(r[ii]||'').trim():'',m=EMO.exec(n);if(m&&!ic){ic=m[1];n=m[2].trim();}
          items.push({name:n,icon:ic||'🏷️',desc:di>=0?String(r[di]||'').trim():'',color:ci>=0?String(r[ci]||'').trim():''});});
        return items;
      }
    }
    text.split(/\n/).forEach(function(l){l=l.trim();if(!l)return;var parts=l.split('|'),head=parts[0].trim(),desc=(parts[1]||'').trim(),m=EMO.exec(head);
      var n=(m?m[2]:head).trim();if(n)items.push({name:n.slice(0,60),icon:m?m[1]:'🏷️',desc:desc.slice(0,120),color:''});});
    return items;
  }
  function classify(items){
    var seen={},ex={};DB.cats.forEach(function(c){ex[String(c.name).toLowerCase()]=c;});
    return items.map(function(it){var k=it.name.toLowerCase(),st=ex[k]?'exist':seen[k]?'dup':'new';seen[k]=1;it.st=st;return it;});
  }
  function preview(){
    var up=$('ctzUp')&&$('ctzUp').checked,R=classify(B.rows),nn=R.filter(function(r){return r.st==='new';}).length,ne=R.filter(function(r){return r.st==='exist';}).length,nd=R.filter(function(r){return r.st==='dup';}).length;
    var box=$('ctzPrev');if(!box)return;
    box.innerHTML=R.length?'<div class="ctz-sum" data-no-i18n><span class="ok">✅ '+bn(nn)+Lb(' নতুন',' new')+'</span><span>'+(up?'🔄 ':'⏭ ')+bn(ne)+Lb(up?' আপডেট':' আগে থেকে আছে',up?' update':' exist')+'</span>'+(nd?'<span class="bad">⚠️ '+bn(nd)+Lb(' তালিকায় দুইবার',' repeated')+'</span>':'')+'</div>'+
      '<div class="ctz-pl">'+R.slice(0,60).map(function(r){return '<div class="ctz-pi '+r.st+'"><span data-no-i18n>'+E(r.icon)+' <b>'+E(r.name)+'</b>'+(r.desc?' <small>'+E(r.desc)+'</small>':'')+'</span><em>'+(r.st==='new'?Lb('নতুন','New'):r.st==='exist'?(up?Lb('আপডেট','Update'):Lb('আছে','Exists')):Lb('বাদ','Skip'))+'</em></div>';}).join('')+(R.length>60?'<small>+'+bn(R.length-60)+'</small>':'')+'</div>':'<div class="ctz-empty">'+Lb('লাইন লিখুন বা ফাইল বেছে নিন — এখানে প্রিভিউ আসবে','Type lines or choose a file — a preview appears here')+'</div>';
    var go=$('ctzGo');if(go){go.disabled=!(nn||(up&&ne));go.textContent=(nn||(up&&ne))?Lb('যোগ করুন ('+bn(nn+(up?ne:0))+')','Add ('+(nn+(up?ne:0))+')'):Lb('যোগ করুন','Add');}
  }
  window.ctzIn=function(){B.rows=parse($('ctzTx').value,false);preview();};
  window.ctzFile=function(inp){
    var f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>1e6){toast(Lb('ফাইল অনেক বড় (সর্বোচ্চ ১ MB)','File too large (max 1 MB)'),'warn');return;}
    if(!/\.(csv|txt|tsv)$/i.test(f.name)){toast(Lb('শুধু CSV বা TXT ফাইল দিন (Excel হলে CSV হিসেবে সেভ করুন)','Use a CSV or TXT file (save Excel as CSV)'),'warn');inp.value='';return;}
    var r=new FileReader();r.onload=function(){var t=String(r.result);$('ctzTx').value='';B.rows=parse(t,true);$('ctzFn').textContent='📄 '+f.name;preview();if(!B.rows.length)toast(Lb('ফাইলে কোনো ক্যাটাগরি পাওয়া যায়নি','No categories found in the file'),'warn');};
    r.onerror=function(){toast(Lb('ফাইল পড়া যায়নি','Could not read the file'),'warn');};r.readAsText(f,'utf-8');
  };
  window.cx2Bulk=function(){
    B.rows=[];
    openModal('➕ '+Lb('একসাথে ক্যাটাগরি যোগ / আমদানি','Add or import categories'),
      '<p class="pf-n">'+Lb('প্রতি লাইনে একটি। শুরুতে ইমোজি দিতে পারেন, বিবরণ দিতে “|” ব্যবহার করুন: 🥬 শাকসবজি | তাজা সবজি','One per line. Start with an emoji; add a description after “|”: 🥬 Vegetables | Fresh greens')+'</p>'+
      '<textarea id="ctzTx" rows="6" style="width:100%" oninput="ctzIn()" placeholder="🥬 শাকসবজি | তাজা সবজি&#10;🍎 ফল&#10;🥛 দুগ্ধজাত"></textarea>'+
      '<div class="ctz-fr"><label class="btn btn-ghost btn-sm">📂 '+Lb('CSV/TXT ফাইল থেকে আমদানি','Import from CSV/TXT')+'<input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" hidden onchange="ctzFile(this)"></label><span id="ctzFn" class="ctz-fn"></span>'+
      '<label class="ctz-up"><input type="checkbox" id="ctzUp" onchange="ctzIn2()"> '+Lb('আগে থেকে থাকলে আইকন/বিবরণ আপডেট করুন','Update icon/description of existing ones')+'</label></div><div id="ctzPrev"></div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button><button class="btn btn-primary" id="ctzGo" onclick="cx2BulkGo()" disabled>'+Lb('যোগ করুন','Add')+'</button>');
    preview();
  };
  window.ctzIn2=function(){preview();};
  window.cx2BulkGo=function(){
    var up=$('ctzUp')&&$('ctzUp').checked,R=classify(B.rows),n=0,u=0;
    R.forEach(function(r){
      if(r.st==='new'){DB.cats.push({id:'c'+uid(),name:r.name,icon:r.icon,color:r.color||(typeof _tint==='function'?_tint(r.name):'#e94560'),desc:r.desc,hidden:false});n++;}
      else if(r.st==='exist'&&up){var c=DB.cats.find(function(x){return String(x.name).toLowerCase()===r.name.toLowerCase();});if(c){if(r.icon&&r.icon!=='🏷️')c.icon=r.icon;if(r.desc)c.desc=r.desc;if(r.color)c.color=r.color;u++;}}
    });
    if(!n&&!u){toast(Lb('নতুন কিছু যোগ হয়নি','Nothing added'),'warn');return;}
    save(KEYS.cats,DB.cats);closeModal();try{populateCatFilters();}catch(e){}try{logActivity('🏷️',Lb('ক্যাটাগরি আমদানি','Categories imported'),n+' + '+u);}catch(e){}
    renderCats();toast(EN()?n+' added'+(u?', '+u+' updated':''):bn(n)+'টি যোগ'+(u?', '+bn(u)+'টি আপডেট':'')+' হয়েছে','success');
  };

  /* ================= EXPORT ================= */
  var origExport=window.cxExport;
  window.ctzExp=function(k){
    closeModal();
    if(k==='report'&&typeof origExport==='function'){origExport();return;}
    if(k==='list'){
      var rows=[['ক্যাটাগরি','আইকন','বিবরণ','রঙ','দোকানে']].concat(DB.cats.map(function(c){return [c.name,c.icon||'',c.desc||'',c.color||'',c.hidden?'না':'হ্যাঁ'];}));
      _exportRows(rows,{file:'categories-list',title:Lb('ক্যাটাগরি তালিকা','Category list')});return;
    }
    var cm={};DB.cats.forEach(function(c){cm[c.id]=c.name;});
    var r2=[['ক্যাটাগরি','পণ্য','দাম','ক্রয়মূল্য','স্টক']].concat((DB.products||[]).filter(function(p){return p.active!==false;}).sort(function(a,b){return String(cm[a.cat]||'').localeCompare(String(cm[b.cat]||''));}).map(function(p){return [cm[p.cat]||'—',p.name,p.price||0,p.cost||0,p.stock||0];}));
    _exportRows(r2,{file:'products-by-category',title:Lb('ক্যাটাগরি অনুযায়ী পণ্য','Products by category')});
  };
  window.cxExport=function(){
    var o=function(k,i,t,d){return '<button type="button" class="ctz-opt" onclick="ctzExp(\''+k+'\')"><span>'+i+'</span><div><b>'+t+'</b><small>'+d+'</small></div></button>';};
    openModal('📤 '+Lb('ক্যাটাগরি রপ্তানি','Export categories'),
      '<div class="ctz-opts">'+o('report','📊',Lb('রিপোর্ট','Report'),Lb('পণ্য, স্টক মূল্য, বিক্রয়, কম স্টক — বিশ্লেষণের জন্য','Items, stock value, sales, low stock — for analysis'))+
      o('list','📋',Lb('ক্যাটাগরি তালিকা','Category list'),Lb('নাম, আইকন, বিবরণ, রঙ — অন্য দোকানে আবার আমদানি করা যায়','Name, icon, description, colour — can be imported again'))+
      o('prod','📦',Lb('ক্যাটাগরি অনুযায়ী পণ্য','Products by category'),Lb('প্রতিটি পণ্য তার ক্যাটাগরিসহ, দাম ও স্টকসহ','Every product with its category, price and stock'))+'</div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
})();
