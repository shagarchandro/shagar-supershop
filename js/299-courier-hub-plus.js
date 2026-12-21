/* ══ কুরিয়ার কেন্দ্র প্লাস (v276): কার কাছে কত বাকি, বয়স অনুযায়ী ভাগ, সার্চ, আরও-দেখান, তুলনায় সর্ট ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const money=n=>(n<0?'-':'')+'৳'+N(Math.abs(Math.round(n)).toLocaleString('en-US'));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const Z={age:'',q:'',lim:30,sort:'rate'};
  const STEP=30;
  const COL=['#0a7d43','#2a6fdb','#c2410c','#7c3aed','#b8860b','#0e7490','#be185d'];
  const col=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%997;return COL[h%COL.length];};
  const isDel=o=>o.courierStatus==='Delivered'||o.status==='Delivered';
  const codOf=o=>o.courierCod!=null?(+o.courierCod||0):((o.payMethod==='COD'||!o.payMethod)?(+o.total||0):0);
  const delDate=o=>{const h=(o.courierHistory||[]).filter(x=>x.status==='Delivered').pop();return new Date(h?h.time:(o.time||o.date||Date.now()));};
  const net=o=>codOf(o)-(+o.courierFee||0);
  const ageOf=o=>Math.floor((Date.now()-delDate(o))/864e5);
  const parcels=()=>DB.orders.filter(o=>o.status!=='Cancelled'&&o.courierService&&isDel(o)&&codOf(o)>0);
  const bucket=a=>a>=14?'c':a>=7?'b':'a';
  const byId=id=>DB.orders.find(o=>o.id===id);

  function strip(box){
    const chips=box.querySelector('.chy-chips');if(!chips)return;
    const pendingView=!!(chips.querySelector('button.on')&&chips.querySelector('button')===chips.querySelector('button.on'));
    const pend=parcels().filter(o=>!o.courierSettled);
    const cur=(chips.querySelector('select')||{}).value||'';
    let h='<div class="khz" data-no-i18n>';
    if(pendingView&&pend.length){
      const bk={a:{n:0,v:0},b:{n:0,v:0},c:{n:0,v:0}};
      pend.forEach(o=>{const k=bucket(ageOf(o));bk[k].n++;bk[k].v+=net(o);});
      const lab={a:L('০–৬ দিন','0–6 days'),b:L('৭–১৩ দিন','7–13 days'),c:L('১৪+ দিন','14+ days')};
      h+='<div class="khz-ages" role="group" aria-label="'+L('বয়স অনুযায়ী বাকি','Pending by age')+'">'+['a','b','c'].map(k=>'<button type="button" class="khz-ag '+k+(Z.age===k?' on':'')+'" aria-pressed="'+(Z.age===k)+'" onclick="khzAge(\''+k+'\')"><small>'+lab[k]+'</small><b>'+money(bk[k].v)+'</b><em>'+N(bk[k].n)+L('টি পার্সেল',' parcels')+'</em></button>').join('')+'</div>';
      const per={};pend.forEach(o=>{const c=o.courierService;(per[c]=per[c]||{v:0,n:0,old:0});per[c].v+=net(o);per[c].n++;per[c].old=Math.max(per[c].old,ageOf(o));});
      const list=Object.entries(per).sort((x,y)=>y[1].v-x[1].v),mx=Math.max(1,...list.map(x=>x[1].v));
      h+='<div class="khz-by"><h4>'+L('কার কাছে কত বাকি','Owed by courier')+'</h4>'+list.map(([c,x])=>'<button type="button" class="khz-cb'+(cur===c?' on':'')+'" onclick="chySet(\'c\',\''+(cur===c?'':E(c).replace(/'/g,"\\'"))+'\')" title="'+L('ফিল্টার করুন','Filter')+'"><span class="khz-n"><i style="background:'+col(c)+'"></i>'+E(c)+'</span><span class="khz-bar"><u style="width:'+Math.max(3,Math.round(x.v/mx*100))+'%;background:'+col(c)+'"></u></span><span class="khz-v">'+money(x.v)+'</span><small class="'+(x.old>=14?'bd':x.old>=7?'wn':'')+'">'+N(x.n)+L('টি · সবচেয়ে পুরনো ',' · oldest ')+N(x.old)+L(' দিন',' d')+'</small></button>').join('')+'</div>';
    }
    h+='<div class="khz-s"><input type="search" id="khzQ" value="'+E(Z.q)+'" placeholder="🔍 '+L('অর্ডার নং, কাস্টমার বা ট্র্যাকিং...','Order no, customer or tracking...')+'" oninput="khzQ(this.value)" aria-label="'+L('সার্চ','Search')+'"></div></div>';
    const old=box.querySelector('.khz');if(old)old.remove();
    chips.insertAdjacentHTML('beforebegin',h);
  }

  function apply(box){
    box=box||document;
    const rows=[...box.querySelectorAll('.chy-row')];if(!rows.length)return;
    const q=Z.q.trim().toLowerCase();let shown=0,match=0;
    rows.forEach(r=>{
      const cb=r.querySelector('input[type=checkbox]'),o=cb&&byId(cb.dataset.id);
      let ok=true;
      if(Z.age&&o)ok=bucket(ageOf(o))===Z.age;
      if(ok&&q){const t=(r.textContent+' '+(o?(o.custPhone||'')+' '+(o.courierTrackingNo||''):'')).toLowerCase();ok=t.includes(q);}
      let vis=ok;if(ok){match++;vis=shown<Z.lim;if(vis)shown++;}
      r.classList.toggle('khz-h',!vis);
      if(!vis&&cb&&cb.checked){cb.checked=false;try{chyTog(cb.dataset.id,false);}catch(e){}}
    });
    let f=document.getElementById('khzMore');
    const list=rows[0].parentElement;
    if(!f){f=document.createElement('div');f.id='khzMore';f.className='khz-more';list.insertAdjacentElement('afterend',f);}
    f.innerHTML=match?'<span data-no-i18n>'+L('দেখাচ্ছে ','Showing ')+N(shown)+' / '+N(match)+'</span>'+(shown<match?'<button type="button" class="btn btn-ghost btn-sm" onclick="khzMore()">'+L('আরও '+N(Math.min(STEP,match-shown))+'টি দেখান','Show '+Math.min(STEP,match-shown)+' more')+'</button>':''):'<span data-no-i18n>'+L('কিছু মেলেনি — সার্চ বা ফিল্টার বদলান','Nothing matches — change the search or filter')+'</span>';
    const all=box.querySelector('.chy-all small');
    if(all){const vis=rows.filter(r=>!r.classList.contains('khz-h'));all.textContent=money(vis.reduce((s,r)=>{const o=byId(r.querySelector('input').dataset.id);return s+(o?net(o):0);},0));}
  }
  window.khzAge=function(k){Z.age=Z.age===k?'':k;Z.lim=STEP;const b=document.getElementById('as-courierhub')||document;b.querySelectorAll('.khz-ag').forEach(x=>{const on=x.classList.contains(Z.age);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});apply(b);};
  window.khzQ=function(v){Z.q=v;Z.lim=STEP;apply(document.getElementById('as-courierhub')||document);};
  window.khzMore=function(){Z.lim+=STEP;apply(document.getElementById('as-courierhub')||document);};
  const oa=window.chyAll;
  window.chyAll=function(on){
    document.querySelectorAll('.chy-row:not(.khz-h) input[type=checkbox]').forEach(c=>{c.checked=on;try{chyTog(c.dataset.id,on);}catch(e){}});
  };
  void oa;

  /* তুলনা ট্যাব: সর্ট + হার রঙ */
  function perf(box){
    const cards=[...box.querySelectorAll('.chy-card')];if(!cards.length)return;
    const st=(typeof _dvStats==='function'?_dvStats():[]);const P=parcels();
    const m={};st.forEach(s=>{m[s.k]={rate:s.n?s.d/s.n:0,n:s.n,issues:(s.fail||0)+(s.ret||0),pend:P.filter(o=>o.courierService===s.k&&!o.courierSettled).reduce((t,o)=>t+net(o),0)};});
    cards.forEach(c=>{const k=(c.querySelector('.chy-ch b')||{}).textContent;const x=m[k];if(!x)return;c.dataset.khzK=k;
      const b=c.querySelectorAll('.chy-g > div')[1];if(b){const bb=b.querySelector('b');if(bb)bb.className=(x.rate>=.85?'khz-g':x.rate<.7?'khz-r':'khz-y');}});
    const key={rate:(a,b)=>b.rate-a.rate,n:(a,b)=>b.n-a.n,pend:(a,b)=>b.pend-a.pend,issues:(a,b)=>b.issues-a.issues}[Z.sort];
    const host=cards[0].parentElement;
    cards.sort((a,b)=>key(m[a.dataset.khzK]||{rate:0,n:0,issues:0,pend:0},m[b.dataset.khzK]||{rate:0,n:0,issues:0,pend:0})).forEach(c=>host.appendChild(c));
    const old=box.querySelector('.khz-sort');if(old)old.remove();
    const lab={rate:L('ডেলিভারি হার','Delivery rate'),n:L('পার্সেল','Parcels'),pend:L('COD বাকি','COD pending'),issues:L('সমস্যা','Issues')};
    host.insertAdjacentHTML('beforebegin','<div class="khz-sort" role="group" aria-label="'+L('সাজান','Sort')+'"><span>'+L('সাজান:','Sort by:')+'</span>'+Object.keys(lab).map(k=>'<button type="button" class="'+(Z.sort===k?'on':'')+'" aria-pressed="'+(Z.sort===k)+'" onclick="khzSort(\''+k+'\')">'+lab[k]+'</button>').join('')+'</div>');
  }
  window.khzSort=function(k){Z.sort=k;perf(document.getElementById('as-courierhub')||document);};

  function enh(box){
    if(box.querySelector('.chy-chips')){strip(box);apply(box);}
    else perf(box);
  }
  function hook(){
    const pg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='courierhub');
    if(!pg||pg.__khz)return;pg.__khz=1;
    const r0=pg.render;
    pg.render=function(box){const r=r0.apply(this,arguments);try{enh(box);}catch(e){console.error(e);}return r;};
  }
  hook();
})();
