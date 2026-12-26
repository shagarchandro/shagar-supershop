// v339 — categories: bulk price adjust (preview + undo), bulk reorder level, custom colour per category.
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);};
  var L=function(b,e){return window.LANG==='en'?e:b;};
  var esc=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var COLORS=['#0f7a43','#2563eb','#7c3aed','#db2777','#ea580c','#ca8a04','#0891b2','#475569'];
  var UK='ss_cq_undo';
  function cat(id){return DB.cats.find(function(c){return c.id===id;});}
  function prods(id){return DB.products.filter(function(p){return p.cat===id&&p.active!==false;});}
  function refresh(){try{save(KEYS.products,DB.products);}catch(e){}try{renderCats();}catch(e){}try{renderProducts();}catch(e){}try{renderShop();}catch(e){}try{realtimeUpdate();}catch(e){}}
  function rnd(v,step){return step>1?Math.round(v/step)*step:Math.round(v*100)/100;}
  function newPrice(p,mode,val,step){
    var v=mode==='pct'?p.price*(1+val/100):p.price+val;
    return Math.max(0,rnd(v,step));
  }
  window.cqTools=function(id){
    var c=cat(id);if(!c)return;
    var n=prods(id).length,und=null;try{und=JSON.parse(localStorage.getItem(UK)||'null');}catch(e){}
    if(und&&und.cat!==id)und=null;
    openModal((c.icon||'🏷️')+' '+c.name+' — '+L('টুলস','Tools'),
      '<div class="cq-sec"><h4>💲 '+L('সব পণ্যের দাম বদলান','Adjust all prices')+' <small>('+n+L('টি সক্রিয় পণ্য',' active')+')</small></h4>'+
      '<div class="cq-row"><select id="cqMode"><option value="pct">%</option><option value="flat">৳</option></select><input id="cqVal" type="number" step="0.5" inputmode="decimal" placeholder="'+L('যেমন 5 বা -10','e.g. 5 or -10')+'"><select id="cqRound"><option value="0">'+L('রাউন্ড নয়','No rounding')+'</option><option value="1">৳1</option><option value="5">৳5</option><option value="10">৳10</option></select></div>'+
      '<div id="cqPrev" class="cq-prev"></div><div class="cq-btns"><button class="btn btn-primary btn-sm" id="cqApply" onclick="cqApplyPrice(\''+id+'\')" disabled>'+L('প্রয়োগ করুন','Apply')+'</button>'+(und?'<button class="btn btn-warn btn-sm" onclick="cqUndoPrice(\''+id+'\')">↩️ '+L('শেষ পরিবর্তন ফিরিয়ে নিন','Undo last change')+' ('+und.items.length+')</button>':'')+'</div></div>'+
      '<div class="cq-sec"><h4>📦 '+L('রিঅর্ডার লেভেল (সব পণ্যে)','Reorder level (all products)')+'</h4><div class="cq-row"><input id="cqRo" type="number" min="0" inputmode="numeric" placeholder="'+L('যেমন 10','e.g. 10')+'"><label class="cq-ck"><input type="checkbox" id="cqRoE" checked> '+L('শুধু যেগুলোতে নেই','Only where unset')+'</label><button class="btn btn-ghost btn-sm" onclick="cqApplyReorder(\''+id+'\')">'+L('সেট করুন','Set')+'</button></div></div>'+
      '<div class="cq-sec"><h4>🎨 '+L('ক্যাটাগরির রং','Category colour')+'</h4><div class="cq-sw">'+COLORS.map(function(x){return '<button type="button" style="background:'+x+'" class="'+(c.color===x?'on':'')+'" aria-label="'+x+'" onclick="cqColor(\''+id+'\',\''+x+'\')"></button>';}).join('')+'<button type="button" class="rs" onclick="cqColor(\''+id+'\',\'\')">'+L('অটো','Auto')+'</button></div></div>',
      '<button class="btn btn-ghost" onclick="closeModal()">'+L('বন্ধ','Close')+'</button>');
    setTimeout(function(){['cqMode','cqVal','cqRound'].forEach(function(i){var e=$(i);if(e)e.addEventListener('input',function(){prev(id);});});},30);
  };
  function prev(id){
    var mode=$('cqMode').value,val=parseFloat($('cqVal').value),step=+$('cqRound').value,box=$('cqPrev'),btn=$('cqApply');
    if(isNaN(val)||val===0){box.innerHTML='';btn.disabled=true;return;}
    var list=prods(id),below=0,rows=list.map(function(p){var np=newPrice(p,mode,val,step);if(p.cost>0&&np<p.cost)below++;return {p:p,np:np};});
    var changed=rows.filter(function(r){return r.np!==r.p.price;});
    box.innerHTML=(changed.length?changed.slice(0,5).map(function(r){return '<div><span data-no-i18n>'+esc(r.p.name)+'</span><b data-no-i18n>'+fmt(r.p.price)+' → '+fmt(r.np)+'</b></div>';}).join('')+(changed.length>5?'<small>+'+(changed.length-5)+L('টি আরও',' more')+'</small>':''):'<small>'+L('কোনো দাম বদলাবে না','No price would change')+'</small>')+
      (below?'<p class="cq-w">⚠️ '+below+L('টি পণ্যের নতুন দাম ক্রয়মূল্যের নিচে যাবে',' products would drop below cost')+'</p>':'');
    btn.disabled=!changed.length;
  }
  window.cqApplyPrice=function(id){
    var mode=$('cqMode').value,val=parseFloat($('cqVal').value),step=+$('cqRound').value;if(isNaN(val)||val===0)return;
    var items=[],now=new Date().toISOString();
    prods(id).forEach(function(p){
      var np=newPrice(p,mode,val,step);if(np===p.price)return;
      items.push({id:p.id,old:p.price});
      (p.priceHistory=p.priceHistory||[]).unshift({oldPrice:p.price,newPrice:np,date:now});if(p.priceHistory.length>30)p.priceHistory.length=30;
      p.price=np;
    });
    if(!items.length)return;
    try{localStorage.setItem(UK,JSON.stringify({cat:id,items:items,at:now}));}catch(e){}
    try{logActivity('💲',L('ক্যাটাগরির দাম বদল','Category price change'),cat(id).name+' — '+items.length);}catch(e){}
    closeModal();refresh();toast('✅ '+items.length+L('টি পণ্যের দাম বদলেছে','prices updated'),'success');
  };
  window.cqUndoPrice=function(id){
    var u=null;try{u=JSON.parse(localStorage.getItem(UK)||'null');}catch(e){}
    if(!u||u.cat!==id)return;var now=new Date().toISOString(),n=0;
    u.items.forEach(function(it){var p=DB.products.find(function(x){return x.id===it.id;});if(!p)return;(p.priceHistory=p.priceHistory||[]).unshift({oldPrice:p.price,newPrice:it.old,date:now});p.price=it.old;n++;});
    try{localStorage.removeItem(UK);}catch(e){}
    closeModal();refresh();toast('↩️ '+n+L('টি পণ্যের দাম ফিরেছে','prices restored'));
  };
  window.cqApplyReorder=function(id){
    var v=parseInt($('cqRo').value,10),only=$('cqRoE').checked;if(isNaN(v)||v<0){toast(L('সংখ্যা দিন','Enter a number'),'warn');return;}
    var n=0;prods(id).forEach(function(p){if(only&&+p.reorderLevel>0)return;p.reorderLevel=v;n++;});
    closeModal();refresh();toast('✅ '+n+L('টি পণ্যে রিঅর্ডার লেভেল সেট হয়েছে','products updated'),'success');
  };
  window.cqColor=function(id,x){
    var c=cat(id);if(!c)return;if(x)c.color=x;else delete c.color;
    save(KEYS.cats,DB.cats);closeModal();try{renderCats();}catch(e){}
  };
  var tt=window._tint;
  if(typeof tt==='function')window._tint=function(id){var c=cat(id);return (c&&c.color)||tt.apply(this,arguments);};
  function decorate(){
    document.querySelectorAll('#catsBody .cat-card').forEach(function(card){
      var eb=card.querySelector('.cc-actions button[onclick^="openCatModal"]');if(!eb)return;
      var id=eb.dataset.id,c=cat(id);if(!c)return;
      if(c.color)card.style.setProperty('--tint',c.color);
      if(!card.querySelector('.cq-tb')){
        var b=document.createElement('button');b.type='button';b.className='btn btn-ghost btn-sm cq-tb';b.textContent='🛠️';b.title=L('দাম, রিঅর্ডার ও রং','Prices, reorder & colour');b.setAttribute('aria-label',b.title+' — '+c.name);
        b.onclick=function(){cqTools(id);};eb.parentNode.insertBefore(b,eb);
      }
    });
  }
  var rc=window.renderCats;
  if(typeof rc==='function')window.renderCats=function(){var r=rc.apply(this,arguments);try{decorate();setTimeout(decorate,80);}catch(e){console.error(e);}return r;};
})();
