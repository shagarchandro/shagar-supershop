/* v307: due — installment plans (কিস্তি) with progress/late tracking, contact log per customer */
(function(){
  'use strict';
  if(typeof renderDuePage!=='function'||typeof _dxGroups!=='function'||typeof _dx==='undefined')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return typeof _asBn==='function'&&!EN()?_asBn(v):String(v);};
  var ls=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  var sv=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  var PK='ss_dpq_plan',LK='ss_dpq_log',RK='ss_dpq_rem';
  var money=function(v){return E(fmt(v).replace(/\.\d+$/,''));};
  var plans=function(){return ls(PK,{});};
  var logs=function(){return ls(LK,{});};
  var grp=function(k){return _dxGroups().find(function(g){return g.k===k;});};
  var fd=function(d){var x=new Date(d+'T00:00:00');return isNaN(x)?d:x.toLocaleDateString(EN()?'en-GB':'bn-BD',{day:'numeric',month:'short'});};
  var addDays=function(d,n){var x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return localDate(x);};
  var unesc=function(s){return String(s).replace(/\\'/g,"'");};

  /* progress of a plan: instalments are "paid" once the due has dropped by their cumulative amount */
  function state(k,g){
    var p=plans()[k];if(!p||!g)return null;
    var paid=Math.max(0,p.total-g.due),cum=0,t=today(),done=0,next=null,late=0;
    p.items.forEach(function(it,i){cum+=it.amt;it.ok=paid+0.5>=cum;if(it.ok)done++;else{if(!next)next=it;if(it.d<t)late++;}});
    return {p:p,paid:paid,done:done,next:next,late:late,items:p.items};
  }
  function build(total,n,gap,start){
    var base=Math.floor(total/n),items=[],i;
    for(i=0;i<n;i++)items.push({d:addDays(start,i*gap),amt:i===n-1?total-base*(n-1):base});
    return items;
  }
  var cfg={n:3,gap:15,start:''};
  window.dpqPlan=function(k){
    var g=grp(k);if(!g){toast(Lb('এই কাস্টমারের বাকি নেই','No due for this customer'),'warn');return;}
    var st=state(k,g);
    if(st){showPlan(k,g,st);return;}
    cfg.start=cfg.start||addDays(today(),7);
    openModal('📅 '+Lb('কিস্তির পরিকল্পনা','Installment plan'),'<p style="margin:0 0 8px"><b data-no-i18n>'+E(g.name)+'</b> — '+Lb('মোট বাকি ','Total due ')+'<b data-no-i18n>'+money(g.due)+'</b></p>'
      +'<div class="dpq-g"><label>'+Lb('কয় কিস্তি','Installments')+'<select id="dpqN" onchange="dpqPrev(\''+E(k).replace(/'/g,"\\'")+'\')">'+[2,3,4,5,6,8,10,12].map(function(n){return '<option value="'+n+'"'+(n===cfg.n?' selected':'')+'>'+N(n)+'</option>';}).join('')+'</select></label>'
      +'<label>'+Lb('ব্যবধান','Every')+'<select id="dpqG" onchange="dpqPrev(\''+E(k).replace(/'/g,"\\'")+'\')">'+[[7,Lb('সাপ্তাহিক','Weekly')],[15,Lb('১৫ দিন','15 days')],[30,Lb('মাসিক','Monthly')]].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===cfg.gap?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'
      +'<label>'+Lb('প্রথম কিস্তি','First on')+'<input type="date" id="dpqS" min="'+today()+'" value="'+cfg.start+'" onchange="dpqPrev(\''+E(k).replace(/'/g,"\\'")+'\')"></label></div><div id="dpqPv"></div>',
      '<button class="btn btn-success" onclick="dpqSave(\''+E(k).replace(/'/g,"\\'")+'\')">'+Lb('পরিকল্পনা সেভ','Save plan')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
    dpqPrev(k);
  };
  window.dpqPrev=function(k){
    var g=grp(k);if(!g)return;
    cfg.n=+document.getElementById('dpqN').value;cfg.gap=+document.getElementById('dpqG').value;cfg.start=document.getElementById('dpqS').value||addDays(today(),7);
    var it=build(Math.round(g.due),cfg.n,cfg.gap,cfg.start);
    document.getElementById('dpqPv').innerHTML='<div class="dpq-pv">'+it.map(function(x,i){return '<div><span>'+N(i+1)+'. <b data-no-i18n>'+E(fd(x.d))+'</b></span><b data-no-i18n>'+money(x.amt)+'</b></div>';}).join('')+'</div>';
  };
  window.dpqSave=function(k){
    var g=grp(k);if(!g)return;dpqPrev(k);
    var P=plans();P[k]={total:Math.round(g.due),created:today(),items:build(Math.round(g.due),cfg.n,cfg.gap,cfg.start)};sv(PK,P);
    try{_dx.promise[k]={d:P[k].items[0].d,n:Lb('কিস্তি ১','Installment 1')};_dxSaveP();}catch(e){}
    closeModal();toast(Lb('কিস্তির পরিকল্পনা সেভ হয়েছে ✅','Plan saved ✅'),'success');renderDuePage();
  };
  function msg(k,g,st){
    var shop=(DB.settings&&DB.settings.name)||'';
    return Lb('আসসালামু আলাইকুম '+g.name+', আপনার বাকি '+fmt(st.p.total)+' এর কিস্তির তালিকা:\n','Hello '+g.name+', your installment schedule for '+fmt(st.p.total)+':\n')
      +st.items.map(function(x,i){return (i+1)+'. '+x.d+' — '+fmt(x.amt)+(x.ok?' ✅':'');}).join('\n')+'\n'+shop;
  }
  function showPlan(k,g,st){
    var q=k.replace(/'/g,"\\'");
    openModal('📅 '+Lb('কিস্তির অবস্থা','Installment status'),'<p style="margin:0 0 8px"><b data-no-i18n>'+E(g.name)+'</b> — '+Lb('বাকি এখন ','Due now ')+'<b data-no-i18n>'+money(g.due)+'</b> <small>('+Lb('পরিকল্পনার সময় ','at plan time ')+money(st.p.total)+')</small></p>'
      +'<div class="dpq-pv">'+st.items.map(function(x,i){var late=!x.ok&&x.d<today();return '<div class="'+(x.ok?'ok':late?'late':'')+'"><span>'+N(i+1)+'. <b data-no-i18n>'+E(fd(x.d))+'</b> '+(x.ok?'✅':late?'⚠️ '+Lb('দেরি','late'):'')+'</span><b data-no-i18n>'+money(x.amt)+'</b></div>';}).join('')+'</div>',
      '<button class="btn btn-ghost" onclick="dpqCopy(\''+E(q)+'\')">📋 '+Lb('কপি','Copy')+'</button>'+(g.phone?'<button class="btn btn-whatsapp" onclick="dpqWa(\''+E(q)+'\')">💬 WhatsApp</button>':'')+'<button class="btn btn-danger" onclick="dpqDel(\''+E(q)+'\')">'+Lb('পরিকল্পনা মুছুন','Delete plan')+'</button>');
  }
  window.dpqCopy=function(k){var g=grp(k),st=state(k,g);if(!st)return;var t=msg(k,g,st);try{navigator.clipboard.writeText(t).then(function(){toast(Lb('কপি হয়েছে ✅','Copied ✅'),'success');},function(){toast(t,'info');});}catch(e){toast(t,'info');}};
  window.dpqWa=function(k){var g=grp(k),st=state(k,g);if(!st||!g.phone)return;window.open('https://wa.me/'+waNumber(g.phone)+'?text='+encodeURIComponent(msg(k,g,st)),'_blank','noopener');};
  window.dpqDel=function(k){confirm2(Lb('কিস্তির পরিকল্পনা মুছবেন?','Delete this plan?'),function(){var P=plans();delete P[k];sv(PK,P);closeModal();renderDuePage();},Lb('মুছুন','Delete'),'btn-danger');};

  /* contact log */
  var TY={call:['📞',Lb('কল হয়েছে','Spoke on phone')],nr:['📵',Lb('ফোন ধরেনি','No answer')],wa:['💬','WhatsApp'],visit:['🏠',Lb('দেখা করেছি','Met in person')],later:['🙏',Lb('পরে দেবে বলেছে','Promised later')]};
  var ty=function(){return {call:['📞',Lb('কল হয়েছে','Spoke on phone')],nr:['📵',Lb('ফোন ধরেনি','No answer')],wa:['💬','WhatsApp'],visit:['🏠',Lb('দেখা করেছি','Met in person')],later:['🙏',Lb('পরে দেবে বলেছে','Promised later')]};};
  var ago=function(t){var d=Math.floor((Date.now()-new Date(t))/864e5);return d<=0?Lb('আজ','today'):N(d)+Lb(' দিন আগে',' d ago');};
  window.dpqLog=function(k){
    var q=k.replace(/'/g,"\\'"),L=logs()[k]||[],T=ty();
    openModal('📞 '+Lb('যোগাযোগের খাতা','Contact log'),'<p style="margin:0 0 8px"><b data-no-i18n>'+E(k)+'</b></p><div class="dpq-ty">'+Object.keys(T).map(function(x){return '<button type="button" class="dpq-chip" data-t="'+x+'" onclick="dpqPick(this)">'+T[x][0]+' '+T[x][1]+'</button>';}).join('')+'</div><input id="dpqNt" maxlength="120" placeholder="'+Lb('নোট (ঐচ্ছিক)','Note (optional)')+'" style="width:100%;margin-top:8px"><div style="margin-top:10px">'
      +(L.length?L.slice(0,8).map(function(x,i){return '<div class="dpq-li"><span data-no-i18n>'+T[x.ty][0]+' '+E(x.n||T[x.ty][1])+' <small>'+ago(x.t)+'</small></span><button class="btn btn-ghost btn-sm" onclick="dpqLogDel(\''+E(q)+'\','+i+')" aria-label="'+Lb('মুছুন','Delete')+'">🗑</button></div>';}).join(''):'<small style="color:var(--text2)">'+Lb('এখনো কোনো যোগাযোগ লেখা নেই','No contact recorded yet')+'</small>')+'</div>',
      '<button class="btn btn-primary" onclick="dpqLogSave(\''+E(q)+'\')">'+Lb('লিখে রাখুন','Save')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
  var pickT='';
  window.dpqPick=function(b){pickT=b.dataset.t;document.querySelectorAll('.dpq-chip').forEach(function(c){c.classList.toggle('on',c===b);});};
  window.dpqLogSave=function(k){
    if(!pickT){toast(Lb('কী হয়েছে বাছুন','Pick what happened'),'warn');return;}
    var A=logs();(A[k]=A[k]||[]).unshift({t:new Date().toISOString(),ty:pickT,n:(document.getElementById('dpqNt').value||'').trim()});A[k]=A[k].slice(0,30);sv(LK,A);pickT='';closeModal();toast(Lb('লেখা হয়েছে ✅','Saved ✅'),'success');renderDuePage();
  };
  window.dpqLogDel=function(k,i){var A=logs();if(A[k]){A[k].splice(i,1);sv(LK,A);}dpqLog(k);renderDuePage();};

  function decorate(){
    var P=plans(),A=logs(),G=_dxGroups(),keys={};G.forEach(function(g){keys[g.k]=g;});
    var ch=false;Object.keys(P).forEach(function(k){if(!keys[k]){delete P[k];ch=true;}});if(ch)sv(PK,P);
    document.querySelectorAll('#page-due .dx-card').forEach(function(c){
      if(c.dataset.dpq)return;var m=/dxCollectAll\('((?:[^'\\]|\\.)*)'\)/.exec(c.innerHTML);if(!m)return;
      var k=unesc(m[1]),g=keys[k];if(!g)return;c.dataset.dpq='1';
      var st=state(k,g),l=(A[k]||[])[0],T=ty(),h='';
      if(st)h+='<div class="dpq-pl'+(st.late?' late':'')+'" data-no-i18n>📅 '+Lb('কিস্তি ','Installments ')+N(st.done)+'/'+N(st.items.length)+(st.next?' · '+Lb('পরেরটি ','next ')+money(st.next.amt)+' ('+E(fd(st.next.d))+')':'')+(st.late?' · ⚠️ '+N(st.late)+Lb(' দেরি',' late'):'')+'</div>';
      if(l)h+='<div class="dpq-ct" data-no-i18n>'+T[l.ty][0]+' '+Lb('শেষ যোগাযোগ: ','Last contact: ')+ago(l.t)+(l.n?' — '+E(l.n):'')+'</div>';
      else if(g.age>7)h+='<div class="dpq-ct warn">'+Lb('৭ দিনের বেশি পুরনো বাকি — যোগাযোগ লেখা নেই','Over 7 days old — no contact recorded')+'</div>';
      var b=c.querySelector('.dx-b'),q=E(k.replace(/'/g,"\\'"));
      if(h)(b||c).insertAdjacentHTML(b?'beforebegin':'beforeend',h);
      if(b)b.insertAdjacentHTML('beforeend','<button class="btn btn-ghost btn-sm" onclick="dpqPlan(\''+q+'\')">📅 '+Lb('কিস্তি','Installments')+'</button><button class="btn btn-ghost btn-sm" onclick="dpqLog(\''+q+'\')">📞 '+Lb('যোগাযোগ','Contact')+'</button>');
    });
    /* bill-table rows: extra menu entries */
    document.querySelectorAll('#dueTableBody tr[data-dm]').forEach(function(tr){
      if(tr.dataset.dpq)return;var mm=tr.innerHTML.match(/(?:viewDueHistory|openCollectDueModal)\('([^']+)'/);if(!mm)return;
      var s=DB.sales.find(function(x){return x.id===mm[1];}),menu=tr.querySelector('.pm-menu');if(!s||!(s.dueAmount>0)||!menu)return;tr.dataset.dpq='1';
      var k=_dxKey(s).replace(/'/g,"\\'"),q=E(k);
      menu.insertAdjacentHTML('afterbegin','<button class="btn" role="menuitem" onclick="dpqPlan(\''+q+'\')">📅 '+Lb('কিস্তির পরিকল্পনা','Installment plan')+'</button><button class="btn" role="menuitem" onclick="dpqLog(\''+q+'\')">📞 '+Lb('যোগাযোগের খাতা','Contact log')+'</button>');
    });
  }
  var o=window.renderDuePage;
  window.renderDuePage=function(){var r=o.apply(this,arguments);try{decorate();}catch(e){console.error(e);}return r;};

  /* daily notice about late installments */
  function remind(){
    try{
      var t=today();if(ls(RK,'')===t)return;var P=plans(),G=_dxGroups(),late=0;
      G.forEach(function(g){var st=state(g.k,g);if(st&&st.late)late++;});
      sv(RK,t);if(late&&typeof addNotif==='function')addNotif('📅 '+Lb('কিস্তি দেরি','Late installments'),Lb(N(late)+' জনের কিস্তির তারিখ পেরিয়ে গেছে',late+' customers have missed an installment date'),'warn');
    }catch(e){}
  }
  setTimeout(remind,4000);
})();
