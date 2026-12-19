/* v262 — Courier hub (admin): COD settlement with couriers, per-courier performance */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const money=n=>(n<0?'-':'')+'৳'+N(Math.abs(Math.round(n)).toLocaleString('en-US'));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const S={tab:'cod',c:'',view:'pending',sel:{}};
  const COL=['#0a7d43','#2a6fdb','#c2410c','#7c3aed','#b8860b','#0e7490','#be185d'];
  const col=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%997;return COL[h%COL.length];};
  const isDel=o=>o.courierStatus==='Delivered'||o.status==='Delivered';
  const codOf=o=>o.courierCod!=null?(+o.courierCod||0):((o.payMethod==='COD'||!o.payMethod)?(+o.total||0):0);
  const delDate=o=>{const h=(o.courierHistory||[]).filter(x=>x.status==='Delivered').pop();return new Date(h?h.time:(o.time||o.date||Date.now()));};
  const fmtD=d=>d.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'});
  const parcels=()=>DB.orders.filter(o=>o.status!=='Cancelled'&&o.courierService&&isDel(o)&&codOf(o)>0);
  function agg(){
    const all=parcels(),pend=all.filter(o=>!o.courierSettled),done=all.filter(o=>o.courierSettled);
    const sum=(a,f)=>a.reduce((s,o)=>s+f(o),0);
    const transit=DB.orders.filter(o=>o.status!=='Cancelled'&&o.courierService&&!isDel(o)).length;
    const mo=new Date().toISOString().slice(0,7);
    const fee=sum(DB.orders.filter(o=>o.status!=='Cancelled'&&o.courierService&&String(o.time||o.date||'').slice(0,7)===mo),o=>+o.courierFee||0);
    return {all,pend,done,pendAmt:sum(pend,o=>codOf(o)-(+o.courierFee||0)),doneAmt:sum(done,o=>codOf(o)-(+o.courierFee||0)),transit,fee,
      oldest:pend.reduce((m,o)=>Math.min(m,delDate(o).getTime()),Infinity)};
  }
  window.chySet=function(k,v){S[k]=v;S.sel={};asRender('courierhub');};
  window.chyTog=function(id,on){if(on)S.sel[id]=1;else delete S.sel[id];chyBar();};
  window.chyAll=function(on){document.querySelectorAll('.chy-row input[type=checkbox]').forEach(c=>{c.checked=on;const id=c.dataset.id;if(on)S.sel[id]=1;else delete S.sel[id];});chyBar();};
  function chyBar(){
    const b=document.getElementById('chyBar');if(!b)return;
    const ids=Object.keys(S.sel),amt=ids.reduce((s,id)=>{const o=DB.orders.find(x=>x.id===id);return s+(o?codOf(o)-(+o.courierFee||0):0);},0);
    b.hidden=!ids.length;b.querySelector('span').textContent=N(ids.length)+L('টি বাছা — নিট ',' selected — net ')+money(amt);
  }
  window.chySettle=function(undo){
    const ids=Object.keys(S.sel);if(!ids.length)return;
    const go=()=>{
      ids.forEach(id=>{const o=DB.orders.find(x=>x.id===id);if(!o)return;if(undo)delete o.courierSettled;else o.courierSettled=new Date().toISOString();});
      save(KEYS.orders,DB.orders);
      try{logActivity('💰',undo?'কুরিয়ার COD ফেরত চিহ্ন':'কুরিয়ার থেকে COD পেয়েছি',N(ids.length)+L('টি পার্সেল','parcels'));}catch(e){}
      toast(undo?L('পেন্ডিংয়ে ফেরানো হয়েছে','Moved back to pending'):L('✅ COD পাওয়া হিসেবে চিহ্নিত','✅ Marked as received'),'success');
      S.sel={};asRender('courierhub');
    };
    if(undo)go();else confirm2(L(N(ids.length)+'টি পার্সেলের COD পেয়েছেন বলে চিহ্নিত করবেন?','Mark COD of '+ids.length+' parcels as received?'),go);
  };
  window.chyExport=function(f){
    const a=agg(),rows=[[L('অর্ডার','Order'),L('কাস্টমার','Customer'),L('কুরিয়ার','Courier'),L('পৌঁছানো','Delivered'),'COD',L('চার্জ','Fee'),L('নিট','Net'),L('অবস্থা','Status')]];
    a.all.forEach(o=>rows.push([o.id,o.custName,o.courierService,fmtD(delDate(o)),codOf(o),+o.courierFee||0,codOf(o)-(+o.courierFee||0),o.courierSettled?L('পেয়েছি','Received'):L('বাকি','Pending')]));
    if(rows.length<2){toast(L('কোনো ডেটা নেই','No data'),'warn');return;}
    asExport(f,'courier-cod',L('কুরিয়ার COD','Courier COD'),rows);
  };
  function hero(a){
    const tot=a.pendAmt+a.doneAmt,pct=tot>0?Math.round(a.doneAmt/tot*100):100;
    const days=a.oldest<Infinity?Math.floor((Date.now()-a.oldest)/864e5):0;
    const st=!a.pend.length?'ok':days>=14?'bad':days>=7?'warn':'ok';
    const txt=!a.pend.length?L('কুরিয়ারের কাছে কোনো COD বাকি নেই','No COD pending with couriers'):money(a.pendAmt)+L(' এখনো কুরিয়ারের কাছে',' still with couriers')+(days>=7?' — '+N(days)+L(' দিনের পুরনো',' d old'):'');
    return '<div class="chy-hero '+st+'"><div class="chy-l"><div class="chy-ring" style="--p:'+pct+'"><b data-no-i18n>'+N(pct)+'%</b></div><div><span class="chy-pill">'+L('COD আদায়ের হার','COD collected')+'</span><p data-no-i18n>'+txt+'</p><div class="chy-act"><button class="btn btn-ghost btn-sm" onclick="dvDash()">🚚 '+L('ড্যাশবোর্ড','Dashboard')+'</button><button class="btn btn-ghost btn-sm" onclick="dvManifest()">🖨️ '+L('ম্যানিফেস্ট','Manifest')+'</button><button class="btn btn-ghost btn-sm" onclick="dvManage()">🚛 '+L('কুরিয়ার তালিকা','Couriers')+'</button></div></div></div>'+
     '<div class="chy-tiles"><div class="'+(a.pend.length?'w':'')+'"><small>'+L('কুরিয়ারের কাছে (নিট)','With couriers (net)')+'</small><b data-no-i18n>'+money(a.pendAmt)+'</b></div><div><small>'+L('পেন্ডিং পার্সেল','Pending parcels')+'</small><b data-no-i18n>'+N(a.pend.length)+'</b></div><div><small>'+L('পথে আছে','In transit')+'</small><b data-no-i18n>'+N(a.transit)+'</b></div><div><small>'+L('এ মাসের চার্জ','Fees this month')+'</small><b data-no-i18n>'+money(a.fee)+'</b></div></div></div>';
  }
  function codTab(a){
    const names=[...new Set(a.all.map(o=>o.courierService))];
    const list=(S.view==='pending'?a.pend:a.done).filter(o=>!S.c||o.courierService===S.c).sort((x,y)=>delDate(x)-delDate(y));
    const chips='<div class="chy-chips"><button class="'+(S.view==='pending'?'on':'')+'" onclick="chySet(\'view\',\'pending\')">'+L('বাকি','Pending')+'<i data-no-i18n>'+N(a.pend.length)+'</i></button><button class="'+(S.view==='done'?'on':'')+'" onclick="chySet(\'view\',\'done\')">'+L('পেয়েছি','Received')+'<i data-no-i18n>'+N(a.done.length)+'</i></button><span class="chy-sp"></span><select onchange="chySet(\'c\',this.value)" aria-label="'+L('কুরিয়ার','Courier')+'"><option value="">'+L('সব কুরিয়ার','All couriers')+'</option>'+names.map(n=>'<option '+(S.c===n?'selected':'')+' data-no-i18n>'+E(n)+'</option>').join('')+'</select><button class="chy-x" onclick="chyExport(\'xlsx\')">📥 Excel</button></div>';
    const bar='<div class="chy-bar" id="chyBar" hidden><span></span><button class="btn '+(S.view==='pending'?'btn-primary':'btn-ghost')+' btn-sm" onclick="chySettle('+(S.view==='done')+')">'+(S.view==='pending'?'✅ '+L('COD পেয়েছি','Mark received'):'↩️ '+L('পেন্ডিংয়ে ফেরান','Move to pending'))+'</button></div>';
    if(!list.length)return chips+'<div class="chy-empty">'+(S.view==='pending'?'🎉 '+L('কোনো COD বাকি নেই','Nothing pending'):L('এখনো কিছু চিহ্নিত হয়নি','Nothing marked yet'))+'</div>';
    const head='<div class="chy-all"><label><input type="checkbox" onchange="chyAll(this.checked)"> '+L('সব বাছুন','Select all')+'</label><small data-no-i18n>'+money(list.reduce((s,o)=>s+codOf(o)-(+o.courierFee||0),0))+'</small></div>';
    return chips+bar+head+'<div class="chy-list">'+list.map(o=>{
      const d=delDate(o),age=Math.floor((Date.now()-d)/864e5),net=codOf(o)-(+o.courierFee||0);
      return '<label class="chy-row"><input type="checkbox" data-id="'+E(o.id)+'" onchange="chyTog(this.dataset.id,this.checked)"><span class="chy-av" style="background:'+col(o.courierService)+'" data-no-i18n>'+E(o.courierService.trim().charAt(0).toUpperCase())+'</span><div class="chy-m" data-no-i18n><b>'+E(o.id)+' · '+E(o.custName)+'</b><small>'+E(o.courierService)+(o.courierTrackingNo?' · '+E(o.courierTrackingNo):'')+' · '+fmtD(d)+(S.view==='pending'&&age>=7?' · <u class="chy-late">'+N(age)+L(' দিন',' d')+'</u>':'')+'</small></div><div class="chy-amt" data-no-i18n><b>'+money(net)+'</b><small>COD '+money(codOf(o))+' − '+money(+o.courierFee||0)+'</small></div></label>';
    }).join('')+'</div>';
  }
  function perfTab(){
    const st=(typeof _dvStats==='function'?_dvStats():[]);
    if(!st.length)return '<div class="chy-empty">'+L('এখনো কোনো কুরিয়ার দেওয়া অর্ডার নেই','No courier-assigned orders yet')+'</div>';
    const best=st.filter(s=>s.n>=2).sort((a,b)=>(b.d/b.n)-(a.d/a.n))[0];
    return '<div class="chy-cards">'+st.map(s=>{
      const p=Math.round(s.d/s.n*100),pend=parcels().filter(o=>o.courierService===s.k&&!o.courierSettled).reduce((t,o)=>t+codOf(o)-(+o.courierFee||0),0);
      return '<div class="chy-card"><div class="chy-ch"><span class="chy-av" style="background:'+col(s.k)+'" data-no-i18n>'+E(s.k.trim().charAt(0).toUpperCase())+'</span><b data-no-i18n>'+E(s.k)+'</b>'+(best&&best.k===s.k?'<span class="chy-bd">🏆</span>':'')+'</div>'+
        '<div class="chy-pb"><span style="width:'+p+'%"></span></div><div class="chy-g" data-no-i18n><div><small>'+L('পার্সেল','Parcels')+'</small><b>'+N(s.n)+'</b></div><div><small>'+L('পৌঁছেছে','Delivered')+'</small><b>'+N(p)+'%</b></div><div><small>'+L('সমস্যা','Issues')+'</small><b class="'+((s.fail+s.ret)?'w':'')+'">'+N(s.fail+s.ret)+'</b></div><div><small>'+L('গড় দিন','Avg days')+'</small><b>'+(s.avg==null?'—':N(s.avg.toFixed(1)))+'</b></div><div><small>'+L('গড় চার্জ','Avg fee')+'</small><b>'+money(s.fee/s.n)+'</b></div><div><small>'+L('COD বাকি','COD due')+'</small><b class="'+(pend?'w':'')+'">'+money(pend)+'</b></div></div></div>';
    }).join('')+'</div>';
  }
  function render(box){
    const a=agg();
    box.innerHTML=hero(a)+asTabs([['cod',L('💰 COD হিসাব','💰 COD settlement')],['perf',L('📊 কুরিয়ার তুলনা','📊 Compare couriers')]],S.tab,'chyTab')+(S.tab==='cod'?codTab(a):perfTab());
    chyBar();
  }
  window.chyTab=function(t){S.tab=t;S.sel={};asRender('courierhub');};
  asReg({id:'courierhub',icon:'🚛',label:'কুরিয়ার কেন্দ্র',title:'কুরিয়ার কেন্দ্র',sub:'কুরিয়ারের কাছে কত COD বাকি, কোন কুরিয়ার কেমন — এক জায়গায়',after:'riders',render});
})();
