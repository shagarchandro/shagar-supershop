/* ══ ওয়ারেন্টি ও সাপ্লায়ার দাম তুলনা (v90) ══ */
const _wpD=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString('bn-BD',{day:'numeric',month:'short',year:'numeric'});};
/* ── ১. সাপ্লায়ার দাম তুলনা ── */
let _sp2={q:'',multi:true};
function sppQ(v){_sp2.q=v;asRender('suppprice');const i=$('sppQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}
function sppM(on){_sp2.multi=!!on;asRender('suppprice');}
function _sppData(){
  const m={};(DB.settings.grns||[]).forEach(g=>(g.items||[]).forEach(i=>{if(!(+i.cost>0)||!i.pid)return;const P=m[i.pid]=m[i.pid]||{pid:i.pid,name:i.name,s:{}};const sup=g.supplier||'অজানা',S=P.s[sup]=P.s[sup]||{sup,last:0,date:'',qty:0,tot:0,n:0};
    S.qty+=+i.qty||0;S.tot+=(+i.qty||0)*i.cost;S.n++;if(!S.date||g.date>=S.date){S.date=g.date;S.last=+i.cost;}}));
  return Object.values(m).map(P=>{const L=Object.values(P.s).sort((a,b)=>a.last-b.last),best=L[0],worst=L[L.length-1];return {...P,L,best,worst,save:L.length>1?(worst.last-best.last):0};});
}
function sppExport(f){const rows=[['পণ্য','সাপ্লায়ার','সর্বশেষ দাম','গড় দাম','মোট পরিমাণ','সর্বশেষ তারিখ']];_sppData().forEach(P=>P.L.forEach(S=>rows.push([P.name,S.sup,S.last,S.qty?Math.round(S.tot/S.qty*100)/100:0,S.qty,S.date])));asExport(f,'supplier-price-compare','সাপ্লায়ার দাম তুলনা',rows);}
function _sppRender(box){
  let D=_sppData();const q=_sp2.q.trim().toLowerCase(),multiN=D.filter(P=>P.L.length>1).length;
  if(_sp2.multi)D=D.filter(P=>P.L.length>1);if(q)D=D.filter(P=>(P.name||'').toLowerCase().includes(q));
  D.sort((a,b)=>b.save-a.save);
  const pot=D.reduce((s,P)=>s+(P.L.length>1?P.save*(P.best?Math.max(1,P.worst.qty?Math.round(P.worst.qty/Math.max(1,P.worst.n)):1):1):0),0);
  box.innerHTML=`<div class="toolbar"><input id="sppQ" type="search" placeholder="🔍 পণ্য খুঁজুন…" value="${_asE(_sp2.q)}" oninput="sppQ(this.value)" style="max-width:240px"><label class="ro-lb"><input type="checkbox" ${_sp2.multi?'checked':''} onchange="sppM(this.checked)"> শুধু একাধিক সাপ্লায়ারের পণ্য</label><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="sppExport('xlsx')">📥 Excel</button></div>
  ${asCards([['তুলনার পণ্য',_asBn(D.length)+'টি'],['একাধিক সাপ্লায়ার',_asBn(multiN)+'টি'],['সাপ্লায়ার',_asBn(new Set((DB.settings.grns||[]).map(g=>g.supplier)).size)+' জন']])}
  ${D.length?D.slice(0,120).map(P=>`<div class="po-card"><div class="po-h"><b>${_asE(P.name)}</b>${P.L.length>1?`<span class="ro-b ok">সস্তা ও দামি দামের ফারাক ${fmt(P.save)}</span>`:'<span class="ro-b na">একজন সাপ্লায়ার</span>'}</div>
  <div class="table-wrap"><table class="as-tbl"><thead><tr><th>সাপ্লায়ার</th><th>সর্বশেষ দাম</th><th>গড় দাম</th><th>মোট কেনা</th><th>সর্বশেষ</th></tr></thead><tbody>${P.L.map((S,i)=>`<tr><td data-l="সাপ্লায়ার"><b>${_asE(S.sup)}</b> ${i===0&&P.L.length>1?'<span class="ro-b ok">সবচেয়ে সস্তা</span>':''}</td><td data-l="সর্বশেষ দাম">${fmt(S.last)}</td><td data-l="গড় দাম">${fmt(S.qty?S.tot/S.qty:0)}</td><td data-l="মোট কেনা">${_asBn(S.qty)}</td><td data-l="সর্বশেষ">${_wpD(S.date)}</td></tr>`).join('')}</tbody></table></div></div>`).join(''):'<div class="sr-empty">তুলনা করার মতো তথ্য নেই — কমপক্ষে দুজন সাপ্লায়ারের কাছ থেকে একই পণ্য কেনা থাকতে হবে</div>'}`;
}
asReg({id:'suppprice',icon:'⚖️',label:'সাপ্লায়ার দাম',title:'সাপ্লায়ার দাম তুলনা',sub:'একই পণ্য কার কাছে কত দামে কেনা — কে সবচেয়ে সস্তা',after:'purchase',render:_sppRender});
/* ── ২. ওয়ারেন্টি ── */
const _wrMap=()=>_asLS('ss_warranty',{});
const wrMonths=pid=>+_wrMap()[pid]||0;
const wrExp=(date,m)=>{const d=new Date(date);d.setMonth(d.getMonth()+m);return d;};
let _wr={tab:'look',q:'',pq:''};
function wrTab(k){_wr.tab=k;asRender('warranty');}
function wrQ(v){_wr.q=v;asRender('warranty');const i=$('wrQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}
function wrPQ(v){_wr.pq=v;asRender('warranty');const i=$('wrPQ');if(i){i.focus();i.setSelectionRange(v.length,v.length);}}
function wrSet(pid,v){const m=_wrMap(),n=Math.max(0,Math.min(120,Math.floor(+v||0)));if(n)m[pid]=n;else delete m[pid];_asSv('ss_warranty',m);toast(n?'ওয়ারেন্টি '+_asBn(n)+' মাস সেট হয়েছে':'ওয়ারেন্টি সরানো হয়েছে','success');}
function wrBulk(){const c=$('wrBC').value,n=Math.max(0,Math.min(120,Math.floor(+$('wrBM').value||0)));if(!c){toast('ক্যাটাগরি বাছুন','warn');return;}const L=DB.products.filter(p=>p.cat===c);confirm2(_asBn(L.length)+'টি পণ্যে '+(n?_asBn(n)+' মাস ওয়ারেন্টি দেবেন?':'ওয়ারেন্টি সরাবেন?'),()=>{const m=_wrMap();L.forEach(p=>{if(n)m[p.id]=n;else delete m[p.id];});_asSv('ss_warranty',m);toast('সেভ হয়েছে ✅','success');asRender('warranty');});}
function _wrSold(){
  const seen=new Set(),out=[],M=_wrMap();
  [...(DB.sales||[]),...(DB.orders||[]).filter(o=>o.status==='Delivered')].forEach(s=>{if(!s.id||seen.has(s.id)||s.status==='Cancelled'||s.refunded)return;seen.add(s.id);
    (s.items||[]).forEach(i=>{const m=+M[i.productId]||0;if(!m)return;const d=s.time||s.date,e=wrExp(d,m),left=Math.ceil((e-Date.now())/864e5);out.push({sid:s.id,cust:s.custName||'',phone:s.custPhone||'',name:i.name,qty:i.qty,date:d,m,exp:e,left});});});
  return out.sort((a,b)=>new Date(b.date)-new Date(a.date));
}
function _wrRender(box){
  let h=`<div class="toolbar">${asTabs([['look','ক্রেতার ওয়ারেন্টি খুঁজুন'],['set','পণ্যের ওয়ারেন্টি সেট']],_wr.tab,'wrTab')}</div>`;
  if(_wr.tab==='look'){
    const all=_wrSold(),q=_wr.q.trim().toLowerCase(),L=(q?all.filter(r=>(r.sid+r.cust+r.phone+r.name).toLowerCase().includes(q)):all).slice(0,100);
    h+=`${asCards([['ওয়ারেন্টিযুক্ত বিক্রি',_asBn(all.length)+'টি'],['চালু আছে',_asBn(all.filter(r=>r.left>0).length)+'টি','ok'],['৩০ দিনে শেষ হবে',_asBn(all.filter(r=>r.left>0&&r.left<=30).length)+'টি',all.some(r=>r.left>0&&r.left<=30)?'bad':'']])}
    <div class="toolbar"><input id="wrQ" type="search" placeholder="🔍 মোবাইল, বিল নম্বর, নাম বা পণ্য…" value="${_asE(_wr.q)}" oninput="wrQ(this.value)" style="max-width:320px"></div>
    ${L.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>ক্রেতা</th><th>পণ্য</th><th>কেনা</th><th>ওয়ারেন্টি শেষ</th><th>অবস্থা</th></tr></thead><tbody>${L.map(r=>`<tr><td data-l="ক্রেতা"><b>${_asE(r.cust||'—')}</b><br><small>${_asE(r.phone)} · ${_asE(r.sid)}</small></td><td data-l="পণ্য">${_asE(r.name)} ×${_asBn(r.qty)}<br><small>${_asBn(r.m)} মাস</small></td><td data-l="কেনা">${_wpD(r.date)}</td><td data-l="শেষ">${_wpD(r.exp)}</td><td data-l="অবস্থা"><span class="ro-b ${r.left<=0?'bad':r.left<=30?'warn':'ok'}">${r.left<=0?'শেষ':r.left<=30?_asBn(r.left)+' দিন বাকি':_asBn(r.left)+' দিন বাকি'}</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো ওয়ারেন্টিযুক্ত বিক্রি পাওয়া যায়নি — আগে "পণ্যের ওয়ারেন্টি সেট" ট্যাবে মাস দিন</div>'}`;
  }else{
    const q=_wr.pq.trim().toLowerCase(),M=_wrMap(),L=DB.products.filter(p=>p.active!==false&&(!q||p.name.toLowerCase().includes(q))).slice(0,200);
    h+=`<div class="op-form"><select id="wrBC" aria-label="ক্যাটাগরি"><option value="">— ক্যাটাগরি —</option>${DB.cats.map(c=>`<option value="${_asE(c.id)}">${_asE(c.name)}</option>`).join('')}</select><input id="wrBM" type="number" min="0" max="120" placeholder="মাস (0 = সরান)"><button class="btn btn-primary btn-sm" onclick="wrBulk()">একসাথে প্রয়োগ</button></div>
    <div class="toolbar"><input id="wrPQ" type="search" placeholder="🔍 পণ্য খুঁজুন…" value="${_asE(_wr.pq)}" oninput="wrPQ(this.value)" style="max-width:260px"></div>
    <div class="table-wrap"><table class="as-tbl"><thead><tr><th>পণ্য</th><th>ওয়ারেন্টি (মাস)</th></tr></thead><tbody>${L.map(p=>`<tr><td data-l="পণ্য"><b>${_asE(p.icon||'📦')} ${_asE(p.name)}</b></td><td data-l="মাস"><input type="number" min="0" max="120" value="${M[p.id]||''}" placeholder="নেই" onchange="wrSet('${_asE(p.id)}',this.value)" style="width:90px;height:34px"></td></tr>`).join('')}</tbody></table></div>`;
  }
  box.innerHTML=h;
}
asReg({id:'warranty',icon:'🛡️',label:'ওয়ারেন্টি',title:'ওয়ারেন্টি',sub:'পণ্যে ওয়ারেন্টির মাস দিন, ক্রেতার ওয়ারেন্টি চালু আছে কিনা খুঁজে দেখুন',after:'suppprice',render:_wrRender});
/* ক্রেতার দিকে: পণ্যের বিস্তারিত ও আমার অর্ডারে ওয়ারেন্টি */
(function(){
  const q=window.openProductQuickView;if(q)window.openProductQuickView=function(pid){const r=q.apply(this,arguments);
    try{const m=wrMonths(pid),st=document.querySelector('#modalBox .pv-stock');if(m&&st&&!$('wrBadge'))st.insertAdjacentHTML('afterend',`<div class="wr-badge" id="wrBadge">🛡️ ${_esc(String(m))} মাসের ওয়ারেন্টি</div>`);}catch(e){console.error(e);}return r;};
  const o=window.showMyOrders;if(o)window.showMyOrders=function(){const r=o.apply(this,arguments);
    try{document.querySelectorAll('.order-history-item').forEach(el=>{const id=(el.querySelector('.oh-id')||{}).textContent,od=DB.orders.find(x=>x.id===id);if(!od||el.querySelector('.wr-line')||od.status!=='Delivered')return;
      const L=(od.items||[]).map(i=>({n:i.name,m:wrMonths(i.productId)})).filter(x=>x.m);if(!L.length)return;
      el.insertAdjacentHTML('beforeend','<div class="wr-line">'+L.map(x=>{const e=wrExp(od.time,x.m),left=Math.ceil((e-Date.now())/864e5);return `🛡️ ${_esc(x.n)}: ${left>0?_wpD(e)+' পর্যন্ত ওয়ারেন্টি':'ওয়ারেন্টি শেষ'}`;}).join('<br>')+'</div>');});}catch(e){console.error(e);}return r;};
})();
setTimeout(()=>{try{asInit();}catch(e){}},3300);
