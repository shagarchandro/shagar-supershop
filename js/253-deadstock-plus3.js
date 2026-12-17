/* ══ ডেড স্টক পলিশ (v229): হিরো (আটকে থাকা মূলধন %), দিনের পিল, বয়স পিল, মূল্য বার, সর্ট, "আরও দেখান", মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const reg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='deadstock');
  if(!reg||typeof reg.render!=='function')return;
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):(typeof _asBn==='function'?_asBn(n):String(n));
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const st={sort:'val',lim:25};
  const val=p=>p.stock*(+p.cost>0?p.cost:p.price);
  function lastSale(){
    const last={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const d=new Date(s.time||s.date).getTime();(s.items||[]).forEach(i=>{const k=i.productId||i.id;if(k&&d>(last[k]||0))last[k]=d;});});return last;
  }
  const tone=a=>a===null?'never':a>=180?'old':a>=90?'mid':'new';
  window.dkxSort=function(k){st.sort=k;st.lim=25;asRender('deadstock');};
  window.dkxMore=function(){st.lim+=25;apply(document.getElementById('as-deadstock'));};
  function apply(box){
    if(!box)return;const tb=box.querySelector('tbody');if(!tb)return;
    const rows=[...tb.querySelectorAll('tr')];
    rows.forEach((tr,i)=>{tr.classList.toggle('dkx-hid',i>=st.lim);});
    const more=box.querySelector('.dkx-more');if(more){const left=rows.length-st.lim;more.hidden=left<=0;const b=more.querySelector('b');if(b)b.textContent=bn(Math.max(0,left));}
  }
  function decorate(box){
    if(!box||box.querySelector('.dkx-hero'))return;
    const tb=box.querySelector('tbody');
    const last=lastSale(),now=Date.now(),days=(window._ddk&&_ddk.days)||60;
    const act=DB.products.filter(p=>p.active!==false&&p.stock>0);
    const all=act.reduce((s,p)=>s+val(p),0)||1;
    const dead=act.map(p=>{const l=last[p.id];return {p,age:l?Math.floor((now-l)/864e5):null};}).filter(r=>r.age===null||r.age>=days);
    const locked=dead.reduce((s,r)=>s+val(r.p),0),never=dead.filter(r=>r.age===null).length;
    const pct=Math.round(locked/all*100),mx=Math.max(1,...dead.map(r=>val(r.p)));
    const hero=document.createElement('div');hero.className='dkx-hero'+(dead.length?'':' ok');
    hero.innerHTML=dead.length?`<div class="dkx-h1"><span class="dkx-ic" aria-hidden="true">🧊</span><div><small>${L('আটকে থাকা মূলধন','Capital locked')}</small><b data-no-i18n>${E(fmt(locked))}</b></div>
      <div class="dkx-ring" style="--p:${pct}"><span data-no-i18n>${bn(pct)}%</span><small>${L('মোট স্টকের','of stock')}</small></div></div>
      <div class="dkx-meta"><span>📦 ${bn(dead.length)}${L('টি পণ্য',' products')}</span><span>🚫 ${bn(never)}${L('টি কখনো বিক্রি হয়নি',' never sold')}</span><span>🔢 ${bn(dead.reduce((s,r)=>s+r.p.stock,0))}${L(' পিস',' units')}</span></div>`
      :`<div class="dkx-h1"><span class="dkx-ic">🎉</span><div><b>${L('কোনো ডেড স্টক নেই','No dead stock')}</b><small>${L('সব পণ্যই চলছে — চমৎকার!','Everything is moving — great!')}</small></div></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');
    if(cards)cards.insertAdjacentElement('beforebegin',hero);else box.insertBefore(hero,box.firstChild);
    /* দিনের সিলেক্টর → পিল */
    const sel=box.querySelector('.toolbar select');
    if(sel&&!box.querySelector('.dkx-seg')){
      const seg=document.createElement('div');seg.className='dkx-seg';seg.setAttribute('role','group');seg.setAttribute('aria-label',L('কতদিন বিক্রি নেই','Not sold for'));
      seg.innerHTML=[30,60,90,180].map(d=>`<button type="button" class="${d===days?'on':''}" aria-pressed="${d===days}" onclick="ddkD(${d})">${bn(d)}${L(' দিন+',' d+')}</button>`).join('');
      const lab=sel.closest('label');if(lab){lab.style.display='none';lab.insertAdjacentElement('afterend',seg);}
    }
    if(!tb)return;
    /* সর্ট */
    const rowsD=[...tb.querySelectorAll('tr')].map(tr=>{
      const m=/ddkOff\('([^']*)'/.exec((tr.querySelector('button[onclick*=ddkOff]')||{}).getAttribute?.('onclick')||'');
      const p=m&&DB.products.find(x=>x.id===m[1].replace(/&#39;/g,"'"));if(!p)return {tr,p:null,age:null,v:0};
      const l=last[p.id];return {tr,p,age:l?Math.floor((now-l)/864e5):null,v:val(p)};
    });
    const key={val:(a,b)=>b.v-a.v,age:(a,b)=>(b.age===null?1e9:b.age)-(a.age===null?1e9:a.age),stock:(a,b)=>(b.p?b.p.stock:0)-(a.p?a.p.stock:0)}[st.sort];
    rowsD.sort(key).forEach(r=>tb.appendChild(r.tr));
    rowsD.forEach(({tr,p,age,v})=>{
      if(!p)return;tr.classList.add('dkx-r');
      const c=tr.children;
      if(c[1])c[1].dataset.u=L(' পিস',' pcs');
      if(c[2])c[2].innerHTML=`<span class="dkx-age ${tone(age)}">${age===null?L('কখনো না','Never'):bn(age)+L(' দিন',' d')}</span>`;
      if(c[3])c[3].innerHTML=`<b data-no-i18n>${E(fmt(v))}</b><span class="dkx-vb"><i style="width:${Math.max(4,Math.round(v/mx*100))}%"></i></span>`;
    });
    const bar=document.createElement('div');bar.className='dkx-sort';
    bar.innerHTML=`<span>${L('সাজান','Sort')}:</span>${[['val',L('মূল্য','Value')],['age',L('সবচেয়ে পুরনো','Oldest')],['stock',L('বেশি স্টক','Most stock')]].map(([k,t])=>`<button type="button" class="${st.sort===k?'on':''}" onclick="dkxSort('${k}')">${t}</button>`).join('')}`;
    const wrap=tb.closest('.table-wrap');
    if(wrap){wrap.insertAdjacentElement('beforebegin',bar);
      wrap.insertAdjacentHTML('afterend',`<div class="dkx-more" hidden><button type="button" class="btn btn-ghost" onclick="dkxMore()">${L('আরও ২৫টি দেখান','Show 25 more')} (<b></b>)</button></div>`);}
    const inp=box.querySelector('.dk5-s input');
    if(inp)inp.addEventListener('input',()=>{box.classList.toggle('dkx-searching',!!inp.value.trim());});
    apply(box);
  }
  const o=reg.render;
  reg.render=function(box){const r=o.apply(this,arguments);try{decorate(box);}catch(e){console.error(e);}return r;};
})();
