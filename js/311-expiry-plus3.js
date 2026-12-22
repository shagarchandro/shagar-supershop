/* v288: ব্যাচ ও মেয়াদ — মেয়াদ-শেষ সব বাদ, দ্রুত তারিখ-চিপ, পণ্য খোঁজা, ব্যাচ CSV, "মিলছে না" ভাঁজ (prefix bxz-) */
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var $=function(id){return document.getElementById(id);};
  var FK='ss_bxz_mm';

  function list(){return _bxpList();}
  function prod(id){return DB.products.find(function(p){return p.id===id;});}
  function cost(p){return +p.cost>0?+p.cost:(+p.price||0);}
  function expired(){return list().filter(function(b){return prod(b.pid)&&_opDays(b.exp)<0;});}

  function writeOffAll(){
    var ex=expired();if(!ex.length){toast(L('মেয়াদ-শেষ কোনো ব্যাচ নেই','No expired batches'),'info');return;}
    var val=ex.reduce(function(s,b){return s+b.qty*cost(prod(b.pid));},0);
    confirm2(L(N(ex.length)+'টি মেয়াদ-শেষ ব্যাচ স্টক থেকে বাদ দেবেন? ক্ষতি প্রায় '+fmt(val),'Write off '+ex.length+' expired batch(es)? Loss about '+fmt(val)),function(){
      var ids={};
      ex.forEach(function(b){
        var p=prod(b.pid);if(!p)return;
        p.stock=Math.max(0,(+p.stock||0)-b.qty);ids[b.id]=1;
        try{logStockMovement(p.id,'out',b.qty,'মেয়াদ-উত্তীর্ণ বাদ');}catch(e){}
        try{logActivity('🗑️','মেয়াদ-উত্তীর্ণ বাদ',p.name+' × '+b.qty);}catch(e){}
      });
      save(KEYS.products,DB.products);
      _asSv('ss_batches',list().filter(function(b){return !ids[b.id];}));
      toast(L('বাদ দেওয়া হয়েছে ✅','Written off ✅'),'success');
      asRender('expiry');
    },L('সব বাদ দিন','Write off all'),'btn-danger');
  }
  function csv(){
    var rows=[[L('পণ্য','Product'),L('পরিমাণ','Qty'),L('মেয়াদ','Expiry'),L('বাকি দিন','Days left'),L('নোট','Note'),L('মূল্য (ক্রয়)','Value (cost)')]];
    list().forEach(function(b){var p=prod(b.pid);if(!p)return;rows.push([p.name,b.qty,b.exp,_opDays(b.exp),b.note||'',+(b.qty*cost(p)).toFixed(2)]);});
    if(rows.length<2){toast(L('কোনো ব্যাচ নেই','No batches'),'warn');return;}
    rows.sort(function(a,b){return a===rows[0]?-1:b===rows[0]?1:a[3]-b[3];});
    _exportCsv(rows,'batches-'+today()+'.csv');
  }
  function tools(root){
    var form=root.querySelector('.op-form');if(!form)return;
    var old=$('bxzTools');if(old)old.remove();
    var ex=expired(),val=ex.reduce(function(s,b){return s+b.qty*cost(prod(b.pid));},0);
    var d=document.createElement('div');d.id='bxzTools';d.className='bxz-tools';d.setAttribute('data-no-i18n','');
    d.innerHTML=(ex.length?'<button type="button" class="bxz-bad" data-a="wo">🗑️ '+L('মেয়াদ-শেষ সব বাদ দিন','Write off all expired')+' ('+N(ex.length)+' · '+fmt(val)+')</button>':'<span class="bxz-ok">✅ '+L('মেয়াদ-শেষ কোনো ব্যাচ নেই','No expired batches')+'</span>')
      +'<button type="button" data-a="csv">⬇ CSV</button>';
    d.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.a==='wo')writeOffAll();else csv();};
    form.before(d);
  }
  function quickAdd(root){
    var form=root.querySelector('.op-form');if(!form||$('bxzChips'))return;
    var sel=$('bxP'),dt=$('bxE');if(!sel||!dt)return;
    // পণ্য খোঁজা
    var s=document.createElement('input');s.type='search';s.id='bxzS';s.className='bxz-s';s.placeholder='🔎 '+L('পণ্য খুঁজুন…','Find product…');s.setAttribute('aria-label',L('পণ্য খুঁজুন','Find product'));
    var all=[].slice.call(sel.options).slice(1).map(function(o){return {v:o.value,t:o.textContent};});
    s.oninput=function(){
      var q=s.value.trim().toLowerCase(),cur=sel.value;
      var m=all.filter(function(x){return !q||x.t.toLowerCase().indexOf(q)>-1;});
      sel.innerHTML='<option value="">— '+L('পণ্য','Product')+' —</option>'+m.map(function(x){return '<option value="'+x.v.replace(/"/g,'&quot;')+'">'+x.t.replace(/</g,'&lt;')+'</option>';}).join('');
      if(cur&&m.some(function(x){return x.v===cur;}))sel.value=cur;else if(q&&m.length===1)sel.value=m[0].v;
    };
    sel.before(s);
    // তারিখ-চিপ
    var c=document.createElement('div');c.id='bxzChips';c.className='bxz-chips';c.setAttribute('data-no-i18n','');
    var P=[[7,'d',L('+৭ দিন','+7d')],[30,'d',L('+৩০ দিন','+30d')],[3,'m',L('+৩ মাস','+3m')],[6,'m',L('+৬ মাস','+6m')],[1,'y',L('+১ বছর','+1y')]];
    c.innerHTML='<span>'+L('মেয়াদ দ্রুত:','Quick expiry:')+'</span>'+P.map(function(x,i){return '<button type="button" data-i="'+i+'">'+x[2]+'</button>';}).join('');
    c.onclick=function(e){
      var b=e.target.closest('button');if(!b)return;
      var x=P[+b.dataset.i],t=new Date();
      if(x[1]==='d')t.setDate(t.getDate()+x[0]);else if(x[1]==='m')t.setMonth(t.getMonth()+x[0]);else t.setFullYear(t.getFullYear()+x[0]);
      dt.value=localDate?localDate(t):t.toISOString().slice(0,10);
      dt.dispatchEvent(new Event('input',{bubbles:true}));
      c.querySelectorAll('button').forEach(function(k){k.classList.toggle('on',k===b);});
    };
    dt.addEventListener('input',function(){c.querySelectorAll('button').forEach(function(k){});});
    form.after(c);
  }
  function fold(root){
    var mm=root.querySelector('.bx6-mm');if(!mm||mm.dataset.bxz)return;mm.dataset.bxz='1';
    var rows=mm.querySelectorAll(':scope > div').length;
    var h=mm.querySelector('b');if(!h)return;
    var open;try{open=localStorage.getItem(FK)==='1';}catch(e){open=false;}
    function apply(){
      mm.classList.toggle('bxz-folded',!open);
      h.setAttribute('aria-expanded',String(open));
      var c=h.querySelector('.bxz-n');if(c)c.textContent=open?'▾':'▸ '+N(rows);
    }
    h.classList.add('bxz-h');h.tabIndex=0;h.setAttribute('role','button');
    h.insertAdjacentHTML('beforeend',' <span class="bxz-n" data-no-i18n></span>');
    var tg=function(){open=!open;try{localStorage.setItem(FK,open?'1':'0');}catch(e){}apply();};
    h.onclick=tg;h.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg();}};
    apply();
  }
  function enhance(){
    var root=$('as-expiry');if(!root)return;
    try{tools(root);quickAdd(root);fold(root);}catch(e){console.error(e);}
  }
  var pg=(typeof _asPages!=='undefined'?_asPages:[]).find(function(x){return x.id==='expiry';});
  if(pg&&typeof pg.render==='function'){
    var o=pg.render;
    pg.render=function(){var r=o.apply(this,arguments);enhance();return r;};
  }
})();
