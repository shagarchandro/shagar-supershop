// ══════════════════════════════════════
//  🧭 নেভবার v166: পেজ পথ (breadcrumb), ফিরে যান/এগিয়ে যান, লাইভ ঘড়ি ও আজকের বিক্রি
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const hist=[];let pos=-1,nav=false;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  function curId(){const a=document.querySelector('.page.active');return a?a.id.replace(/^page-/,''):null;}
  function label(id){
    const its=[...document.querySelectorAll(`#sidebar .sidebar-item[onclick*="'${id}'"]`)];
    const it=its.find(x=>{const s=x.closest('.sidebar-section');return s&&!/sbx|sbp|recent|pin/i.test(s.id+' '+s.className);})||its[its.length-1];
    let sec='',name='';
    if(it){const c=it.cloneNode(true);c.querySelectorAll('.icon,.badge,[class*=badge],.sbx-pin,button').forEach(n=>n.remove());name=(c.textContent||it.dataset.label||'').replace(/[☆★⭐📌]/g,'').replace(/\s+/g,' ').replace(/\s*\d+\s*$/,'').trim();if(!name||/^\d+$/.test(name)) name=(it.dataset.label||'').trim();const s=it.closest('.sidebar-section');const lb=s&&s.querySelector('.sidebar-label');sec=(lb&&!/sbx|sbp/.test(s.className))?lb.textContent.replace(/[\d\s]+$/,'').trim():'';}
    if(!name){const h=document.querySelector(`#page-${id} h2`);name=h?h.textContent.replace(/\s+/g,' ').trim():id;}
    return {sec,name};
  }
  function ensure(){
    let b=document.getElementById('nb6');
    if(!b){const lg=document.querySelector('#topbar .logo');if(!lg) return null;
      b=document.createElement('div');b.id='nb6';b.className='nb6';lg.insertAdjacentElement('afterend',b);}
    return b;
  }
  function render(){
    const b=ensure();if(!b) return;
    if(!document.body.classList.contains('admin-mode')){b.style.display='none';return;}
    b.style.display='';
    const id=curId();if(!id) return;
    const lb=label(id),d=new Date();
    const mn=d.toLocaleDateString(window.LANG==='en'?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});
    const tm=d.toLocaleTimeString(window.LANG==='en'?'en-GB':'bn-BD',{hour:'2-digit',minute:'2-digit',hour12:true});
    let ts=0,tc=0;try{const td=today();DB.sales.forEach(s=>{if(localDate(s.time)===td){ts+=+s.total||0;tc++;}});}catch(e){}
    b.innerHTML=`<button type="button" class="nb6-a" onclick="nb6Go(-1)" ${pos>0?'':'disabled'} title="${L('আগের পেজ','Back')}" aria-label="${L('আগের পেজ','Back')}">‹</button><button type="button" class="nb6-a" onclick="nb6Go(1)" ${pos<hist.length-1?'':'disabled'} title="${L('পরের পেজ','Forward')}" aria-label="${L('পরের পেজ','Forward')}">›</button>
    <div class="nb6-p" data-no-i18n>${lb.sec?`<span>${_esc(lb.sec)}</span><i>›</i>`:''}<b>${_esc(lb.name)}</b></div>
    <div class="nb6-c" data-no-i18n title="${L('আজকের বিক্রি','Today\'s sales')}"><span>${mn} · ${tm}</span><b>${fmt(ts)}</b><em>${bn(tc)} ${L('বিল','bills')}</em></div>`;
  }
  window.nb6Go=function(d){const n=pos+d;if(n<0||n>=hist.length) return;pos=n;nav=true;try{admGo(hist[pos]);}finally{nav=false;}setTimeout(render,200);};
  function track(){
    const id=curId();if(!id) return;
    if(!nav&&hist[pos]!==id){hist.splice(pos+1);hist.push(id);if(hist.length>30)hist.shift();pos=hist.length-1;}
    render();
  }
  const o=window.showPage;
  window.showPage=function(){const r=o.apply(this,arguments);setTimeout(track,120);return r;};
  document.addEventListener('keydown',e=>{if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&document.body.classList.contains('admin-mode')){e.preventDefault();nb6Go(e.key==='ArrowLeft'?-1:1);}});
  setTimeout(track,1200);setInterval(render,30000);
})();
