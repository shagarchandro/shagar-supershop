/* v261 — Admin delivery dashboard: hero + on-time ring, stage counts, row progress/age, report bars, courier list usage */
(function(){
  'use strict';
  if(typeof dvDash!=='function')return;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const money=n=>'৳'+N(Math.round(n).toLocaleString('en-US'));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const COL=['#0a7d43','#2a6fdb','#c2410c','#7c3aed','#b8860b','#0e7490','#be185d'];
  const col=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%997;return COL[h%COL.length];};
  const stageOf=o=>o.status==='Delivered'||o.courierStatus==='Delivered'?3:({Pending:0,Processing:1,Shipped:2}[o.courierStatus||'Pending']||0);
  function counts(){
    const all=DB.orders.filter(o=>o.status!=='Cancelled'),open=all.filter(_dvOpen);
    return {open:open.length,Pending:open.filter(o=>(o.courierStatus||'Pending')==='Pending').length,Processing:open.filter(o=>o.courierStatus==='Processing').length,Shipped:open.filter(o=>o.courierStatus==='Shipped').length,issue:open.filter(o=>o.courierIssue).length,Delivered:all.filter(o=>o.courierStatus==='Delivered'||o.status==='Delivered').length};
  }
  function hero(m){
    if(m.querySelector('.dby-hero'))return;
    const cards=m.querySelector('.dv-cards');if(!cards)return;
    const v=[...cards.children].map(d=>({n:d.querySelector('b').textContent,l:d.querySelector('small').textContent,c:d.className}));
    const open=DB.orders.filter(o=>o.status!=='Cancelled'&&_dvOpen(o)),late=open.filter(dvOverdue).length;
    const pct=open.length?Math.round((open.length-late)/open.length*100):100;
    const st=!open.length?'idle':late?(late/open.length>=.3?'bad':'warn'):'ok';
    const txt=!open.length?L('চলমান পার্সেল নেই','No parcels in transit'):late?N(late)+L('টি পার্সেল দেরিতে — আগে এগুলো দেখুন',' parcels are late — check these first'):L('সব পার্সেল সময়মতো চলছে','All parcels are on time');
    const h=document.createElement('div');h.className='dby-hero '+st;
    h.innerHTML='<div class="dby-l"><div class="dby-ring" style="--p:'+pct+'"><b data-no-i18n>'+N(pct)+'%</b></div><div><span class="dby-pill">'+L('সময়মতো চলমান','On-time share')+'</span><p>'+txt+'</p></div></div><div class="dby-tiles">'+v.map(x=>'<div class="'+x.c+'"><small>'+E(x.l)+'</small><b data-no-i18n>'+E(x.n)+'</b></div>').join('')+'</div>';
    cards.before(h);cards.style.display='none';
  }
  function chipCounts(m){
    const c=counts();
    m.querySelectorAll('.lg-chips button[onclick^="dvSet(\'stage\'"]').forEach(b=>{
      const k=(b.getAttribute('onclick').match(/'stage','(\w+)'/)||[])[1];if(k==null||b.querySelector('.dby-n'))return;
      const s=document.createElement('span');s.className='dby-n';s.setAttribute('data-no-i18n','');s.textContent=N(c[k]||0);b.appendChild(s);
    });
  }
  function rows(m){
    m.querySelectorAll('.dv-row').forEach(r=>{
      if(r.dataset.dby)return;r.dataset.dby='1';
      const id=((r.innerHTML.match(/openCourierModal\('([^']+)'\)/)||[])[1]);const o=id&&DB.orders.find(x=>x.id===id);if(!o)return;
      const mm=r.querySelector('.dv-m');if(!mm)return;
      const idx=stageOf(o);
      const bar=document.createElement('div');bar.className='dby-pr';
      bar.innerHTML=[0,1,2,3].map(i=>'<i class="'+(i<=idx?'on':'')+(i===idx?' cur':'')+'"></i>').join('');
      mm.appendChild(bar);
      const age=Math.floor((Date.now()-new Date(o.time||o.date||Date.now()))/864e5);
      const tags=[];
      if(idx<3&&age>=1)tags.push('<span class="dby-t'+(age>=4?' w':'')+'">⏱️ '+N(age)+L(' দিনের পুরনো',' d old')+'</span>');
      if(o.courierFee)tags.push('<span class="dby-t">🚛 '+money(o.courierFee)+'</span>');
      if(o.courierRider)tags.push('<span class="dby-t">🏍️ '+E(o.courierRider)+'</span>');
      if(tags.length){const t=document.createElement('div');t.className='dby-tags';t.setAttribute('data-no-i18n','');t.innerHTML=tags.join('');mm.appendChild(t);}
      if(o.courierService){const a=document.createElement('span');a.className='dby-av';a.style.background=col(o.courierService);a.title=o.courierService;a.setAttribute('data-no-i18n','');a.textContent=o.courierService.trim().charAt(0).toUpperCase();r.insertBefore(a,r.firstChild);}
    });
  }
  const od=window.dvDash;
  window.dvDash=function(){
    const r=od.apply(this,arguments);
    try{const m=document.querySelector('.modal');if(m){hero(m);chipCounts(m);rows(m);}}catch(e){console.error(e);}
    return r;
  };
  // report bars
  const orp=window.dvReport;
  if(typeof orp==='function')window.dvReport=function(){
    const r=orp.apply(this,arguments);
    try{
      const S=_dvStats();const tb=document.querySelector('.modal .dv-tbl');if(!tb||!S.length)return r;
      const best=S.filter(s=>s.n>=2).sort((a,b)=>(b.d/b.n)-(a.d/a.n))[0],fast=S.filter(s=>s.avg!=null).sort((a,b)=>a.avg-b.avg)[0];
      const rowsEl=[...tb.children].slice(1);
      rowsEl.forEach((el,i)=>{const s=S[i];if(!s||el.dataset.dby)return;el.dataset.dby='1';
        const p=Math.round(s.d/s.n*100);
        const first=el.firstElementChild;
        if(first){if(best&&s.k===best.k)first.insertAdjacentHTML('beforeend',' <span class="dby-bd" title="'+L('সবচেয়ে বেশি পৌঁছানোর হার','Best delivery rate')+'">🏆</span>');if(fast&&s.k===fast.k)first.insertAdjacentHTML('beforeend',' <span class="dby-bd" title="'+L('সবচেয়ে দ্রুত','Fastest')+'">⚡</span>');}
        el.insertAdjacentHTML('beforeend','<div class="dby-bar" data-no-i18n><span style="width:'+p+'%"></span></div>');
      });
    }catch(e){console.error(e);}
    return r;
  };
  // courier list usage
  const omg=window.dvManage;
  if(typeof omg==='function')window.dvManage=function(){
    const r=omg.apply(this,arguments);
    try{
      const Lst=dvList(),use={};DB.orders.forEach(o=>{if(o.courierService)use[o.courierService]=(use[o.courierService]||0)+1;});
      document.querySelectorAll('.modal .dv-mr').forEach((row,i)=>{const c=Lst[i];if(!c)return;const n=use[c.n]||0;
        row.insertAdjacentHTML('afterbegin','<span class="dby-av" style="background:'+col(c.n)+'" data-no-i18n>'+E(c.n.trim().charAt(0).toUpperCase())+'</span>');
        const u=row.querySelector('[data-k="u"]');if(u&&c.u)u.title=c.u;
        if(n){row.querySelector('[data-k="n"]').title=N(n)+L(' পার্সেল',' parcels');}
      });
    }catch(e){console.error(e);}
    return r;
  };
})();
