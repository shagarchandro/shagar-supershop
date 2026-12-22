/* v287: স্টক গণনা ও ক্ষতি + রিঅর্ডার পরিকল্পনা — স্টিকি অগ্রগতি বার, Enter-নেভিগেশন, "মিলেছে" বাটন, সব-বাছাই ও নির্বাচিত খরচ (prefix srz-) */
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var N=function(n){return typeof _asBn==='function'&&!en()?_asBn(n):String(n);};
  var $=function(id){return document.getElementById(id);};

  /* ═══ স্টক গণনা ═══ */
  function auditBar(){
    var pg=$('page-stockaudit');if(!pg||typeof _sa==='undefined')return;
    var bar=$('srzBar');
    if(!bar){
      bar=document.createElement('div');bar.id='srzBar';bar.className='srz-bar';bar.setAttribute('data-no-i18n','');
      bar.innerHTML='<div class="srz-prog"><b id="srzTxt"></b><i><u id="srzFill"></u></i></div><span id="srzNet" class="srz-net"></span>'
        +'<button type="button" class="srz-nx" id="srzNext"></button><button type="button" class="srz-ap" id="srzApply"></button>';
      pg.appendChild(bar);
      $('srzNext').onclick=function(){
        var ins=[].slice.call(document.querySelectorAll('#saBody .sa-in'));
        var t=ins.filter(function(i){return i.value==='';})[0];
        if(!t){toast(L('সব পণ্য গণনা হয়ে গেছে 🎉','Everything is counted 🎉'),'success');return;}
        t.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){t.focus();},250);
      };
      $('srzApply').onclick=function(){var a=$('saApply');if(a&&!a.disabled)a.click();else toast(L('প্রয়োগ করার মতো পার্থক্য নেই','No differences to apply'),'info');};
    }
    var counted=0,bad=0,loss=0,gain=0,t=DB.products.length;
    DB.products.forEach(function(p){
      var d=_saDiff(p);if(d===null)return;counted++;
      if(d!==0){bad++;var v=Math.abs(d)*_saCost(p);if(d<0)loss+=v;else gain+=v;}
    });
    var pc=t?Math.round(counted/t*100):0;
    $('srzTxt').textContent=L('গণনা ','Counted ')+N(counted)+'/'+N(t)+' · '+N(pc)+'%';
    $('srzFill').style.width=pc+'%';
    var net=gain-loss;
    $('srzNet').textContent=bad?(L('মেলেনি ','Mismatch ')+N(bad)+' · '+(net<0?'−':'+')+fmt(Math.abs(net))):L('এখনো কোনো পার্থক্য নেই','No differences yet');
    $('srzNet').className='srz-net'+(bad?(net<0?' neg':' pos'):'');
    $('srzNext').textContent='⏭ '+L('পরের অগণিত','Next uncounted');
    $('srzApply').textContent='✅ '+L('প্রয়োগ','Apply');
    $('srzApply').disabled=!bad;
    bar.hidden=!t;
  }
  function decorateRows(){
    var body=$('saBody');if(!body)return;
    body.querySelectorAll('tr[data-id]').forEach(function(tr){
      if(tr.querySelector('.srz-ok'))return;
      var inp=tr.querySelector('.sa-in');if(!inp)return;
      var b=document.createElement('button');b.type='button';b.className='srz-ok';b.textContent='✓';
      b.title=L('সিস্টেম স্টকের সমান','Same as system stock');b.setAttribute('aria-label',b.title);
      inp.after(b);
    });
  }
  function afterAudit(){try{decorateRows();auditBar();}catch(e){console.error(e);}}

  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.srz-ok');if(!b)return;
    var tr=b.closest('tr[data-id]');if(!tr)return;
    var p=DB.products.find(function(x){return x.id===tr.dataset.id;});if(!p)return;
    var inp=tr.querySelector('.sa-in');inp.value=+p.stock||0;
    inp.dispatchEvent(new Event('input',{bubbles:true}));
    var ins=[].slice.call(document.querySelectorAll('#saBody .sa-in')),i=ins.indexOf(inp);
    if(ins[i+1])ins[i+1].focus();
  });
  document.addEventListener('keydown',function(e){
    var t=e.target;if(!t||!t.classList||!t.classList.contains('sa-in'))return;
    var k=e.key;if(k!=='Enter'&&k!=='ArrowDown'&&k!=='ArrowUp')return;
    var ins=[].slice.call(document.querySelectorAll('#saBody .sa-in')),i=ins.indexOf(t);
    var n=ins[k==='ArrowUp'?i-1:i+1];
    e.preventDefault();
    if(n){n.focus();try{n.select();}catch(x){}n.scrollIntoView({block:'center',behavior:'smooth'});}
  });
  ['saRender','saSummary'].forEach(function(nm){
    var o=window[nm];if(typeof o!=='function')return;
    window[nm]=function(){var r=o.apply(this,arguments);afterAudit();return r;};
  });
  /* saCount ইনপুটের oninput থেকে সরাসরি global saCount কল করে → wrap যথেষ্ট */
  var oc=window.saCount;
  if(typeof oc==='function')window.saCount=function(){var r=oc.apply(this,arguments);try{auditBar();}catch(e){}return r;};

  /* ═══ রিঅর্ডার পরিকল্পনা ═══ */
  function selBar(){
    var pg=$('page-reorderplan');if(!pg||typeof _ro==='undefined')return;
    var bar=$('srzSel');
    if(!bar){
      bar=document.createElement('div');bar.id='srzSel';bar.className='srz-sel';bar.setAttribute('data-no-i18n','');
      bar.innerHTML='<b id="srzSelTx"></b><button type="button" id="srzSelClr"></button>';
      pg.appendChild(bar);
      $('srzSelClr').onclick=function(){_ro.sel={};roRender();};
    }
    var map={};_roData().forEach(function(x){map[x.p.id]=x;});
    var ids=Object.keys(_ro.sel||{}).filter(function(k){return map[k];});
    var buy=0,cost=0;ids.forEach(function(k){buy+=map[k].buy;cost+=map[k].buy*map[k].cost;});
    bar.hidden=!ids.length;
    $('srzSelTx').textContent='☑ '+N(ids.length)+L('টি বেছেছেন · কিনতে ',' selected · buy ')+N(buy)+L(' ইউনিট · আনুমানিক ',' units · est. ')+fmt(cost);
    $('srzSelClr').textContent=L('বাছাই মুছুন','Clear');
    var sa=$('srzSelAll');if(sa)sa.textContent=ids.length?'☐ '+L('বাছাই মুছুন','Deselect'):'☑ '+L('সব বাছুন','Select all');
    var all=$('srzAll');
    if(all){var cbs=[].slice.call(document.querySelectorAll('#roBody tbody input[type=checkbox]'));
      all.checked=cbs.length>0&&cbs.every(function(c){return c.checked;});
      all.indeterminate=!all.checked&&cbs.some(function(c){return c.checked;});}
  }
  function selectAll(on){_ro.sel={};if(on)_roRows().forEach(function(x){if(x.buy>0)_ro.sel[x.p.id]=1;});roRender();}
  function decorateReorder(){
    var tbar=document.querySelector('#page-reorderplan .toolbar');
    if(tbar&&!$('srzSelAll')){
      var sp=tbar.querySelector('.spacer'),bt=document.createElement('button');
      bt.type='button';bt.id='srzSelAll';bt.className='btn btn-ghost btn-sm';bt.setAttribute('data-no-i18n','');
      bt.onclick=function(){var any=Object.keys(_ro.sel||{}).length>0;selectAll(!any);};
      if(sp)tbar.insertBefore(bt,sp);else tbar.appendChild(bt);
    }
    var sa=$('srzSelAll');if(sa)sa.textContent=Object.keys(_ro.sel||{}).length?'☐ '+L('বাছাই মুছুন','Deselect'):'☑ '+L('সব বাছুন','Select all');
    var tb=document.querySelector('#roBody table.ro-tbl');if(!tb)return;
    var th=tb.querySelector('thead th');
    if(th&&!$('srzAll')){
      th.innerHTML='<input type="checkbox" id="srzAll" aria-label="'+L('সব বেছে নিন','Select all')+'">';
      $('srzAll').onchange=function(){
        selectAll(this.checked);
      };
    }
    // চলবে: প্রগতি বার
    tb.querySelectorAll('tbody tr').forEach(function(tr){
      if(tr.querySelector('.srz-dl'))return;
      var cb=tr.querySelector('input[type=checkbox]');if(!cb)return;
      var m=/roTog\('([^']*)'/.exec(cb.getAttribute('onchange')||'');if(!m)return;
      var id=m[1].replace(/&#39;|&quot;|&amp;/g,'');
      var x=_roData().filter(function(r){return r.p.id===m[1];})[0];if(!x||x.days===Infinity)return;
      var td=tr.children[4];if(!td)return;
      var pc=Math.max(4,Math.min(100,Math.round(x.days/Math.max(1,_ro.cover)*100)));
      var cl=x.days<7?'bad':x.days<_ro.cover?'warn':'ok';
      td.insertAdjacentHTML('beforeend','<i class="srz-dl '+cl+'"><u style="width:'+pc+'%"></u></i>');
    });
  }
  function afterReorder(){try{decorateReorder();selBar();}catch(e){console.error(e);}}
  var orr=window.roRender;
  if(typeof orr==='function')window.roRender=function(){var r=orr.apply(this,arguments);afterReorder();return r;};
  var ot=window.roTog;
  if(typeof ot==='function')window.roTog=function(){var r=ot.apply(this,arguments);try{selBar();}catch(e){}return r;};
})();
