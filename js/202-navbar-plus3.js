// ══════════════════════════════════════
//  🧭 নেভবার v176: দ্রুত বাটন, পেন্ডিং/কম স্টক চিপ, গতকালের তুলনা, সাম্প্রতিক পেজ মেনু
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const rec=[];let open=false;
  function curId(){const a=document.querySelector('.page.active');return a?a.id.replace(/^page-/,''):null;}
  function nameOf(id){
    const its=[...document.querySelectorAll(`#sidebar .sidebar-item[onclick*="'${id}'"]`)];
    const it=its[its.length-1];let n='';
    if(it){const c=it.cloneNode(true);c.querySelectorAll('.icon,.badge,[class*=badge],button').forEach(x=>x.remove());n=(c.textContent||'').replace(/[☆★⭐📌]/g,'').replace(/\s+/g,' ').replace(/\s*\d+\s*$/,'').trim();}
    if(!n){const h=document.querySelector(`#page-${id} h2`);n=h?h.textContent.replace(/\s+/g,' ').trim():id;}
    return n;
  }
  function stats(){
    let t=0,y=0,tc=0,pend=0,low=0;
    try{
      const td=today(),yd=localDate(new Date(Date.now()-864e5).toISOString());
      (DB.sales||[]).forEach(s=>{const d=localDate(s.time);if(d===td){t+=+s.total||0;tc++;}else if(d===yd)y+=+s.total||0;});
      pend=(DB.orders||[]).filter(o=>o.status==='Pending').length;
      low=(DB.products||[]).filter(p=>p.active!==false&&isLowOrOutStock(p)).length;
    }catch(e){}
    return {t,y,tc,pend,low};
  }
  function ensure(){
    let b=document.getElementById('nb8');
    if(!b){const a=document.getElementById('nb6')||document.querySelector('#topbar .logo');if(!a) return null;
      b=document.createElement('div');b.id='nb8';b.className='nb8';a.insertAdjacentElement('afterend',b);}
    return b;
  }
  function render(){
    const b=ensure();if(!b) return;
    if(!document.body.classList.contains('admin-mode')){b.style.display='none';return;}
    b.style.display='';
    const s=stats();
    let dl='';
    if(s.y>0){const p=Math.round((s.t-s.y)/s.y*100);dl=`<span class="nb8-d ${p>=0?'up':'dn'}" title="${L('গতকালের তুলনায়','vs yesterday')}">${p>=0?'▲':'▼'} ${bn(Math.abs(p))}%</span>`;}
    else if(s.t>0) dl=`<span class="nb8-d up" title="${L('গতকাল বিক্রি ছিল না','No sales yesterday')}">${L('নতুন','new')}</span>`;
    b.innerHTML=`${dl}
    <button type="button" class="nb8-c ${s.pend?'warn':''}" onclick="admGo('orders')" title="${L('পেন্ডিং অনলাইন অর্ডার','Pending online orders')}">📦 <b>${bn(s.pend)}</b></button>
    <button type="button" class="nb8-c ${s.low?'bad':''}" onclick="admGo('products')" title="${L('কম/শেষ স্টক পণ্য','Low / out of stock')}">⚠️ <b>${bn(s.low)}</b></button>
    <div class="nb8-r"><button type="button" class="nb8-c" onclick="nb8Menu(event)" title="${L('সাম্প্রতিক পেজ','Recent pages')}" aria-haspopup="true" aria-expanded="${open}">🕘</button>
      <div class="nb8-m" ${open?'':'hidden'} role="menu">${rec.length?rec.map(r=>`<button type="button" role="menuitem" data-no-i18n onclick="nb8Pick('${r}')">${_esc(nameOf(r))}</button>`).join(''):`<em>${L('এখনও কিছু নেই','Nothing yet')}</em>`}</div></div>
    ${curId()==='pos'?'':`<button type="button" class="nb8-new" onclick="admGo('pos')" title="${L('নতুন বিল (POS)','New bill (POS)')}">＋ <span>${L('নতুন বিল','New bill')}</span></button>`}`;
  }
  window.nb8Menu=function(e){if(e)e.stopPropagation();open=!open;render();};
  window.nb8Pick=function(id){open=false;try{admGo(id);}catch(e){}render();};
  document.addEventListener('click',e=>{if(open&&!e.target.closest('.nb8-r')){open=false;render();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){open=false;render();}});
  function track(){
    const id=curId();
    if(id){const i=rec.indexOf(id);if(i>-1)rec.splice(i,1);rec.unshift(id);if(rec.length>7)rec.pop();}
    render();
  }
  const o=window.showPage;
  window.showPage=function(){const r=o.apply(this,arguments);setTimeout(track,150);return r;};
  window.addEventListener('scroll',()=>{const t=document.getElementById('topbar');if(t)t.classList.toggle('nb8-sh',window.scrollY>4);},{passive:true});
  setTimeout(track,1300);setInterval(()=>{if(!open)render();},15000);
})();
