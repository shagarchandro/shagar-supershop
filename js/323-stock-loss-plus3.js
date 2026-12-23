/* v300: stock count & loss — multi-item write-off with date + cancel, history (details/undo any audit/write-offs), safer "mark rest matched" with undo, report delta */
(function(){
  'use strict';
  if(typeof saRender!=='function'||typeof _saLS!=='function')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return EN()?String(n):String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
  var M=function(v){return fmt(v).replace(/\.\d+$/,'');};
  var W='ss_waste',AU='ss_audits';
  var REAS=['ক্ষতিগ্রস্ত/ভাঙা','মেয়াদোত্তীর্ণ','চুরি / হারানো','নমুনা / নিজে ব্যবহার','নষ্ট / পচে গেছে','অন্যান্য'];
  var RE={'ক্ষতিগ্রস্ত/ভাঙা':'Damaged/broken','মেয়াদোত্তীর্ণ':'Expired','চুরি / হারানো':'Theft / lost','নমুনা / নিজে ব্যবহার':'Sample / own use','নষ্ট / পচে গেছে':'Spoiled / rotten','অন্যান্য':'Other','গণনায় ভুল ছিল':'Counting error','ক্ষতিগ্রস্ত':'Damaged'};
  var rl=function(r){return EN()?(RE[r]||r):r;};
  var cost=function(p){return (+p.cost>0?+p.cost:+p.price)||0;};
  var by=function(){return (typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner');};
  var dtf=function(iso){return new Date(iso).toLocaleDateString(EN()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  var tmf=function(iso){return new Date(iso).toLocaleString(EN()?'en-GB':'bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};

  /* ================= multi-item write-off ================= */
  var WR=[];
  function prodOpts(sel){return DB.products.filter(function(p){return p.active!==false;}).map(function(p){return '<option value="'+E(p.id)+'"'+(p.id===sel?' selected':'')+'>'+E(p.name)+' ('+(+p.stock||0)+')</option>';}).join('');}
  function wrBody(){
    var tot=0,warn=false,use={};WR.forEach(function(r){use[r.pid]=(use[r.pid]||0)+(+r.q||0);});
    var rows=WR.map(function(r,i){
      var p=DB.products.find(function(x){return x.id===r.pid;}),v=p?(+r.q||0)*cost(p):0;tot+=v;var over=p&&use[r.pid]>(+p.stock||0);if(over)warn=true;
      return '<div class="slz-wr"><select onchange="slzWP('+i+',this.value)" aria-label="'+Lb('পণ্য','Product')+'">'+prodOpts(r.pid)+'</select>'+
        '<input type="number" min="0.01" step="any" value="'+(r.q||'')+'" oninput="slzWQ('+i+',this.value)" aria-label="'+Lb('পরিমাণ','Qty')+'" class="'+(over?'bad':'')+'">'+
        '<span class="slz-v" data-no-i18n>'+(v?M(v):'')+'</span>'+(WR.length>1?'<button type="button" class="slz-x" onclick="slzWDel('+i+')" aria-label="remove">✕</button>':'<span></span>')+'</div>'+(over?'<small class="slz-warn">⚠️ '+Lb('স্টকের বেশি','Exceeds stock')+'</small>':'');
    }).join('');
    return rows+'<div class="slz-tot" data-no-i18n>'+Lb('মোট মূল্য (ক্রয়দামে)','Total (at cost)')+': <b>'+M(tot)+'</b></div>';
  }
  function recent(){
    var L=_asLS(W,[]).slice(0,5);if(!L.length)return '';
    return '<h4 class="slz-h">'+Lb('সাম্প্রতিক ক্ষতি','Recent write-offs')+'</h4>'+L.map(function(w){return '<div class="slz-rc"><span data-no-i18n>'+E(w.name)+' ×'+w.qty+' <small>'+E(rl(w.reason))+' · '+dtf(w.t)+'</small></span><button class="btn btn-ghost btn-sm" onclick="slzWCancel(\''+E(w.id)+'\')">↩ '+Lb('বাতিল','Cancel')+'</button></div>';}).join('');
  }
  function paint(){var b=document.getElementById('slzWrap');if(b)b.innerHTML=wrBody();}
  window.slzWP=function(i,v){WR[i].pid=v;paint();};
  window.slzWQ=function(i,v){WR[i].q=+v||0;var t=document.querySelectorAll('.slz-wr .slz-v');
    var p=DB.products.find(function(x){return x.id===WR[i].pid;});if(t[i])t[i].textContent=p&&WR[i].q?M(WR[i].q*cost(p)):'';
    var tot=WR.reduce(function(a,r){var q=DB.products.find(function(x){return x.id===r.pid;});return a+(q?(+r.q||0)*cost(q):0);},0);var el=document.querySelector('.slz-tot b');if(el)el.textContent=M(tot);};
  window.slzWDel=function(i){WR.splice(i,1);paint();};
  window.slzWAdd=function(){var used={};WR.forEach(function(r){used[r.pid]=1;});var p=DB.products.find(function(x){return x.active!==false&&!used[x.id];})||DB.products[0];WR.push({pid:p.id,q:1});paint();};
  window.sa2Waste=function(pid){
    var first=DB.products.find(function(x){return x.id===pid;})||DB.products.find(function(x){return x.active!==false;});if(!first)return;
    WR=[{pid:first.id,q:1}];
    openModal('🗑️ '+Lb('ক্ষতি নথিভুক্ত করুন','Record a write-off'),
      '<div id="slzWrap">'+wrBody()+'</div><button type="button" class="btn btn-ghost btn-sm" onclick="slzWAdd()">＋ '+Lb('আরেকটি পণ্য','Add another product')+'</button>'+
      '<div class="slz-two"><div class="form-group"><label>'+Lb('কারণ','Reason')+'</label><select id="slzR">'+REAS.map(function(r){return '<option value="'+r+'">'+E(rl(r))+'</option>';}).join('')+'</select></div>'+
      '<div class="form-group"><label>'+Lb('তারিখ','Date')+'</label><input type="date" id="slzD" value="'+today()+'" max="'+today()+'"></div></div>'+
      '<div class="form-group"><label>'+Lb('নোট (ঐচ্ছিক)','Note (optional)')+'</label><input id="slzN" maxlength="120"></div>'+recent(),
      '<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button><button class="btn btn-danger" onclick="slzWGo()">'+Lb('নথিভুক্ত করুন','Record')+'</button>');
  };
  window.slzWGo=function(){
    var use={},ok=true;WR.forEach(function(r){use[r.pid]=(use[r.pid]||0)+(+r.q||0);});
    WR.forEach(function(r){var p=DB.products.find(function(x){return x.id===r.pid;});if(!p||!(+r.q>0)||use[r.pid]>(+p.stock||0))ok=false;});
    if(!ok){toast(Lb('পণ্য, পরিমাণ ও স্টক ঠিক আছে কি দেখুন','Check product, quantity and stock'),'warn');return;}
    var r=$('slzR').value,n=$('slzN').value.trim(),d=$('slzD').value||today(),now=new Date(),t=new Date(d+'T'+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':00');
    if(isNaN(t)||t>now)t=now;var L=_asLS(W,[]),g='g'+Date.now().toString(36),tot=0;
    WR.forEach(function(x,i){var p=DB.products.find(function(y){return y.id===x.pid;}),q=+x.q;
      p.stock=+(((+p.stock||0)-q).toFixed(3));try{logStockMovement(p.id,'out',q,'ক্ষতি: '+r+(n?' — '+n:''));}catch(e){}
      L.unshift({id:'w'+Date.now().toString(36)+i,t:t.toISOString(),pid:p.id,name:p.name,qty:q,cost:cost(p),reason:r,note:n,by:by(),grp:g});tot+=q*cost(p);});
    _asSv(W,L.slice(0,1000));save(KEYS.products,DB.products);
    try{logActivity('🗑️','ক্ষতি নথিভুক্ত',WR.length+' · '+M(tot)+' — '+r);}catch(e){}
    closeModal();saRender();toast(Lb(bn(WR.length)+'টি ক্ষতি নথিভুক্ত হয়েছে','Recorded '+WR.length+' write-off(s)'),'success');
  };
  window.slzWCancel=function(id){
    var L=_asLS(W,[]),w=L.find(function(x){return x.id===id;});if(!w)return;
    confirm2(Lb(w.name+' ×'+w.qty+' — ক্ষতির এন্ট্রি বাতিল করে স্টকে ফেরত যোগ করবেন?',w.name+' ×'+w.qty+' — cancel this write-off and add the stock back?'),function(){
      var p=DB.products.find(function(x){return x.id===w.pid;});
      if(p){p.stock=+(((+p.stock||0)+(+w.qty||0)).toFixed(3));try{logStockMovement(p.id,'in',w.qty,'ক্ষতি বাতিল');}catch(e){}save(KEYS.products,DB.products);}
      _asSv(W,L.filter(function(x){return x.id!==id;}));try{logActivity('↩️','ক্ষতি এন্ট্রি বাতিল',w.name+' ×'+w.qty);}catch(e){}
      saRender();toast(Lb('বাতিল হয়েছে, স্টক ফিরেছে ✅','Cancelled, stock restored ✅'),'success');
      if(document.getElementById('slzHist'))saHistory('waste');
    },Lb('হ্যাঁ, বাতিল','Yes, cancel'),'btn-warn');
  };

  /* ================= history ================= */
  var HT='audit';
  function plan(a){var res=0,sk=0,list=[];(a.rows||[]).forEach(function(r){var p=DB.products.find(function(x){return x.id===r.pid;});
    if(p&&(+p.stock||0)===+r.cnt){res++;list.push(r.name+': '+r.cnt+' → '+r.sys);}else sk++;});return {res:res,sk:sk,list:list};}
  window.slzUndo=function(id){
    var H=_saLS(AU,[]),a=H.find(function(x){return x.id===id;});if(!a||a.undone)return;var pl=plan(a);
    if(!pl.res){toast(Lb('এই সংশোধনের পণ্যগুলোর স্টক এর মধ্যে বদলে গেছে — ফেরানো যাবে না','Stock changed since — nothing can be restored'),'warn');return;}
    confirm2(Lb(tmf(a.time)+'-এর সংশোধন ফেরাবেন?\n'+bn(pl.res)+'টি পণ্য আগের স্টকে ফিরবে'+(pl.sk?', '+bn(pl.sk)+'টি বাদ (স্টক বদলেছে)':'')+'।\n'+pl.list.slice(0,6).join('\n')+(pl.list.length>6?'\n…':''),
      'Undo the '+tmf(a.time)+' correction?\n'+pl.res+' product(s) go back'+(pl.sk?', '+pl.sk+' skipped (stock changed)':'')+'.\n'+pl.list.slice(0,6).join('\n')+(pl.list.length>6?'\n…':'')),function(){
      a.rows.forEach(function(r){var p=DB.products.find(function(x){return x.id===r.pid;});if(p&&(+p.stock||0)===+r.cnt)p.stock=r.sys;});
      a.undone=true;a.undoneAt=new Date().toISOString();_saSv(AU,H);save(KEYS.products,DB.products);
      try{logActivity('↩️','স্টক গণনা সংশোধন ফেরানো',pl.res+' / '+pl.sk);}catch(e){}
      saRender();toast(Lb(bn(pl.res)+'টি ফেরানো হয়েছে','Restored '+pl.res),'success');saHistory('audit');
    },Lb('হ্যাঁ, ফেরান','Yes, undo'),'btn-warn');
  };
  window.sa2Undo=function(){var a=_saLS(AU,[]).find(function(x){return !x.undone;});if(!a){toast(Lb('ফেরানোর মতো সংশোধন নেই','Nothing to undo'),'info');return;}slzUndo(a.id);};
  window.slzDet=function(id){var el=document.getElementById('slzD_'+id);if(el)el.style.display=el.style.display==='none'?'':'none';};
  window.slzHT=function(t){saHistory(t);};
  window.saHistory=function(tab){
    if(typeof tab==='string')HT=tab;
    var H=_saLS(AU,[]),Wl=_asLS(W,[]),live=H.filter(function(a){return !a.undone;});
    var tl=live.reduce(function(s,a){return s+(+a.loss||0);},0),tg=live.reduce(function(s,a){return s+(+a.gain||0);},0),wv=Wl.reduce(function(s,w){return s+w.qty*w.cost;},0);
    var kp=function(l,v,c){return '<div class="slz-k"><small>'+l+'</small><b data-no-i18n'+(c?' style="color:'+c+'"':'')+'>'+v+'</b></div>';};
    var head='<div class="slz-kpi">'+kp(Lb('গণনা','Audits'),bn(live.length))+kp(Lb('গণনায় ঘাটতি','Audit shortfall'),M(tl),tl?'var(--danger)':'')+kp(Lb('উদ্বৃত্ত','Surplus'),M(tg),tg?'var(--success)':'')+kp(Lb('সরাসরি ক্ষতি','Direct write-offs'),M(wv),wv?'var(--danger)':'')+'</div>'+
      '<div class="slz-tabs"><button class="slz-tab'+(HT==='audit'?' on':'')+'" onclick="slzHT(\'audit\')">📋 '+Lb('গণনা','Counts')+' ('+bn(H.length)+')</button><button class="slz-tab'+(HT==='waste'?' on':'')+'" onclick="slzHT(\'waste\')">🗑️ '+Lb('ক্ষতি নথি','Write-offs')+' ('+bn(Wl.length)+')</button></div>';
    var body='';
    if(HT==='audit'){
      var reasons={};live.forEach(function(a){(a.rows||[]).forEach(function(r){if(r.diff<0)reasons[r.reason]=(reasons[r.reason]||0)+(-r.diff*r.cost);});});
      var rs=Object.keys(reasons).sort(function(a,b){return reasons[b]-reasons[a];});
      body=(rs.length?'<div class="sa-rsum"><b>'+Lb('ক্ষতির কারণ (সব মিলিয়ে)','Loss reasons (all)')+'</b>'+rs.map(function(k){return '<span>'+E(rl(k))+' <em>'+M(reasons[k])+'</em></span>';}).join('')+'</div>':'')+
      (H.length?H.map(function(a){
        var rows=(a.rows||[]).map(function(r){return '<tr><td>'+E(r.name)+'</td><td>'+r.sys+' → '+r.cnt+'</td><td class="'+(r.diff<0?'sa-neg':'sa-pos')+'">'+(r.diff>0?'+':'')+(+r.diff).toFixed(2)+'</td><td>'+M(Math.abs(r.diff)*r.cost)+'</td><td>'+E(rl(r.reason))+'</td></tr>';}).join('');
        return '<div class="slz-a'+(a.undone?' undone':'')+'"><div class="slz-ah"><div><b data-no-i18n>'+tmf(a.time)+'</b>'+(a.undone?' <span class="slz-bd">↩ '+Lb('ফেরানো হয়েছে','Undone')+'</span>':'')+'<small data-no-i18n>'+E(a.by)+' · '+bn((a.rows||[]).length)+Lb('টি সংশোধন',' fixes')+' · '+Lb('ঘাটতি ','short ')+M(a.loss)+' · '+Lb('উদ্বৃত্ত ','surplus ')+M(a.gain)+'</small></div>'+
          '<div class="slz-ab"><button class="btn btn-ghost btn-sm" onclick="slzDet(\''+a.id+'\')">👁 '+Lb('বিস্তারিত','Details')+'</button><button class="btn btn-ghost btn-sm" onclick="saHistCsv(\''+a.id+'\')">CSV</button>'+(a.undone?'':'<button class="btn btn-ghost btn-sm" onclick="slzUndo(\''+a.id+'\')">↩ '+Lb('ফেরান','Undo')+'</button>')+'</div></div>'+
          '<div id="slzD_'+a.id+'" style="display:none" class="tbl-wrap"><table class="tbl" data-no-i18n><thead><tr><th>'+Lb('পণ্য','Product')+'</th><th>'+Lb('সিস্টেম → গণনা','System → count')+'</th><th>'+Lb('পার্থক্য','Diff')+'</th><th>'+Lb('মূল্য','Value')+'</th><th>'+Lb('কারণ','Reason')+'</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';}).join(''):'<div class="slz-empty">'+Lb('এখনো কোনো গণনা প্রয়োগ করা হয়নি। গণনা শেষে “সংশোধন প্রয়োগ করুন” চাপুন।','No count applied yet. Press “Apply corrections” after counting.')+'</div>');
    }else{
      body=Wl.length?Wl.slice(0,100).map(function(w){return '<div class="slz-rc"><span data-no-i18n><b>'+E(w.name)+'</b> ×'+w.qty+' · '+M(w.qty*w.cost)+'<small>'+E(rl(w.reason))+' · '+tmf(w.t)+(w.by?' · '+E(w.by):'')+(w.note?' · “'+E(w.note)+'”':'')+'</small></span><button class="btn btn-ghost btn-sm" onclick="slzWCancel(\''+E(w.id)+'\')">↩ '+Lb('বাতিল','Cancel')+'</button></div>';}).join(''):'<div class="slz-empty">'+Lb('এখনো কোনো সরাসরি ক্ষতি নথিভুক্ত নেই।','No direct write-offs recorded yet.')+'</div>';
    }
    openModal('🕘 '+Lb('স্টক গণনার ইতিহাস','Stock count history'),'<div id="slzHist">'+head+body+'</div>','<button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };

  /* ================= mark the rest as matched (confirm + undo) ================= */
  var lastFill=null;
  window.saFill=function(){
    var R=_saRows().filter(function(p){return _sa.draft.c[p.id]===undefined;});
    if(!R.length){toast(Lb('সব পণ্য ইতিমধ্যে গণনা করা','Everything is already counted'),'info');return;}
    var scope=(_sa.cat||_sa.q||_sa.diffOnly)?Lb('বর্তমান ফিল্টারের','in the current filter'):Lb('সব','all');
    confirm2(Lb(bn(R.length)+'টি পণ্যের গণনা সিস্টেম স্টকের সমান ধরা হবে ('+scope+' গণনা-না-হওয়া পণ্য)। এতে স্টক বদলাবে না; পরে ফেরানো যাবে।',R.length+' uncounted products ('+scope+') will be marked as matching system stock. Stock itself does not change; you can undo this.'),function(){
      lastFill=R.map(function(p){return p.id;});R.forEach(function(p){_sa.draft.c[p.id]=+p.stock||0;});_saSv('ss_audit_draft',_sa.draft);saRender();
      toast(Lb(bn(R.length)+'টি পণ্যে বসানো হয়েছে ✅ (টুলবারে “ফেরান” বাটন)',R.length+' marked ✅ (use “Undo” on the toolbar)'),'success');
    },Lb('হ্যাঁ, মিলেছে ধরুন','Yes, mark matched'),'btn-primary');
  };
  window.slzUnfill=function(){
    if(!lastFill)return;var n=0;lastFill.forEach(function(id){var p=DB.products.find(function(x){return x.id===id;});if(p&&_sa.draft.c[id]===(+p.stock||0)){delete _sa.draft.c[id];n++;}});
    lastFill=null;_saSv('ss_audit_draft',_sa.draft);saRender();toast(Lb(bn(n)+'টি গণনা সরানো হয়েছে','Removed '+n+' counts'),'success');
  };
  function deco(){
    var pg=document.getElementById('page-stockaudit'),btn=pg&&pg.querySelector('button[onclick="saFill()"]');if(!btn)return;
    var u=pg.querySelector('.slz-un');
    if(lastFill&&!u)btn.insertAdjacentHTML('afterend','<button class="btn btn-ghost btn-sm slz-un" onclick="slzUnfill()">↩ '+Lb('“মিলেছে” ফেরান','Undo “matched”')+' ('+bn(lastFill.length)+')</button>');
    else if(!lastFill&&u)u.remove();
  }

  /* ================= report: delta vs previous period ================= */
  function total(from,to){
    var s=0;_asLS(W,[]).forEach(function(w){var t=new Date(w.t).getTime();if(t>=from&&t<to)s+=w.qty*w.cost;});
    _saLS(AU,[]).forEach(function(a){if(a.undone)return;var t=new Date(a.time).getTime();if(t>=from&&t<to)(a.rows||[]).forEach(function(r){if(r.diff<0)s+=-r.diff*r.cost;});});return s;
  }
  var orp=window.sa2Report;
  window.sa2Report=function(keep){
    var r=orp.apply(this,arguments);
    try{
      var on=document.querySelector('.sa2-modal .dc-rg button.on'),m=on&&/sa2Per\('(\w+)'\)/.exec(on.getAttribute('onclick')||''),k=document.querySelector('.sa2-modal .sa2-k>div b'),d=new Date();
      if(m&&k&&m[1]!=='all'&&!k.parentNode.querySelector('.slz-dl')){
        var cs,ce=Date.now(),ps;
        if(m[1]==='month'){cs=new Date(d.getFullYear(),d.getMonth(),1).getTime();ps=new Date(d.getFullYear(),d.getMonth()-1,1).getTime();}else{cs=ce-30*864e5;ps=cs-30*864e5;}
        var cur=total(cs,ce+1),prev=total(ps,cs);
        if(prev>0||cur>0){var ch=prev>0?Math.round((cur-prev)/prev*100):null;
          k.insertAdjacentHTML('afterend','<small class="slz-dl '+(ch==null||ch>0?'up':'dn')+'" data-no-i18n>'+(ch==null?Lb('আগের সময়ে ক্ষতি ছিল না','No loss in the previous period'):(ch>0?'▲ ':'▼ ')+bn(Math.abs(ch))+'% '+Lb('আগের সময়ের তুলনায়','vs previous period')+' ('+M(prev)+')')+'</small>');}
      }
    }catch(e){console.error(e);}
    return r;
  };

  var o=window.saRender;
  window.saRender=function(){var r=o.apply(this,arguments);try{deco();}catch(e){console.error(e);}return r;};
})();
