/* ══ ♻️ রিসাইকেল বিন (v223): হিরো কার্ড (ভরা বিন), রঙিন ধরন, মেয়াদের পিল, নিচে-লেগে-থাকা বাছাই বার ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const DAY=864e5;
  const KIND={'📦':'#2563eb','🛒':'#ea7a12','💸':'#dc2626','💰':'#dc2626','🙋':'#7c3aed','💼':'#0d9488','💳':'#db2777','🗂️':'#0891b2','🧑‍💼':'#4f46e5'};
  function hero(el){
    const RB=window._rb;if(!RB)return;const all=RB.ld(),days=RB.days(),n=all.length;
    const soon=all.filter(r=>Math.ceil((r.t+days*DAY-Date.now())/DAY)<=3).length;
    const old=all.length?Math.max(...all.map(r=>Date.now()-r.t)):0,od=Math.floor(old/DAY);
    const fill=Math.min(1,n/12),H=46*fill;
    const kinds={};all.forEach(r=>{const c=r.items[0]&&RB.C[r.items[0].c];if(c)kinds[c.ic]=(kinds[c.ic]||0)+1;});
    const svg=`<svg class="rbx-bin" viewBox="0 0 80 92" aria-hidden="true"><defs><clipPath id="rbxc"><path d="M14 30h52l-4 54a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z"/></clipPath><linearGradient id="rbxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>
      <g class="rbx-lid"><rect x="10" y="20" width="60" height="8" rx="4" fill="#0f766e"/><rect x="31" y="13" width="18" height="8" rx="4" fill="#0f766e"/></g>
      <path d="M14 30h52l-4 54a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z" fill="#ecfdf5" stroke="#0f766e" stroke-width="3"/>
      <g clip-path="url(#rbxc)"><rect class="rbx-fl" x="10" y="${89-H}" width="60" height="${H+2}" fill="url(#rbxg)" style="--h:${H}"/></g>
      <text x="40" y="66" text-anchor="middle" font-size="22" font-weight="700" fill="${n?'#fff':'#0f766e'}" style="paint-order:stroke;stroke:${n?'#065f46':'none'};stroke-width:3px">${n?(n>99?'99+':n):'♻'}</text></svg>`;
    const chips=Object.keys(kinds).map(ic=>`<span class="rbx-k" style="--k:${KIND[ic]||'#64748b'}">${ic} ${N(kinds[ic])}</span>`).join('');
    const h=document.createElement('div');h.className='rbx-hero'+(n?'':' empty');
    h.innerHTML=`${svg}<div class="rbx-tx"><h3>${n?L(`বিনে ${N(n)}টি এন্ট্রি আছে`,`${n} entr${n===1?'y':'ies'} in the bin`):L('বিন একদম খালি','The bin is empty')}</h3>
      <p>${n?L(`ভুলে মুছলে ফেরান — প্রতিটি ${N(days)} দিন পর্যন্ত নিরাপদ।`,`Restore anything deleted by mistake — each item is kept for ${days} days.`):L('কিছু মুছে ফেললে এখানে এসে জমা হবে, আর ফেরানো যাবে।','Anything you delete lands here and can be restored.')}</p>
      ${n?`<div class="rbx-st"><span class="${soon?'bad':''}">⏳ ${soon?L(`${N(soon)}টির মেয়াদ ৩ দিনের মধ্যে শেষ`,`${soon} expire within 3 days`):L('কোনোটির মেয়াদ শেষ হচ্ছে না','Nothing expiring soon')}</span><span>🕰️ ${L('সবচেয়ে পুরোনো','Oldest')}: ${od?L(`${N(od)} দিন`,`${od} d`):L('আজকের','today')}</span></div><div class="rbx-ks">${chips}</div>`:''}</div>`;
    el.insertBefore(h,el.firstChild);
  }
  function rows(el){
    el.querySelectorAll('.rb-r').forEach(r=>{
      const ic=(r.querySelector('.rb-ic')||{}).textContent||'';r.style.setProperty('--k',KIND[ic.trim()]||'#64748b');
      const lf=r.querySelector('.rb-left');if(lf&&!lf.dataset.x){lf.dataset.x='1';lf.classList.add('rbx-pill');}
    });
  }
  function decorate(el){if(!el)return;try{el.querySelectorAll('.rbx-hero').forEach(x=>x.remove());const rb=el.querySelector('.rb');if(!rb)return;hero(rb);rows(rb);}catch(e){console.error(e);}}
  function hook(){
    const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='recyclebin');if(!p||!p.render||p.render._x)return !!(p&&p.render&&p.render._x);
    const o=p.render;let ob=null;p.render=function(el){const r=o.apply(this,arguments);decorate(el);if(el&&(!ob||ob.el!==el)){if(ob)ob.m.disconnect();const m=new MutationObserver(()=>{if(el.querySelector('.rb')&&!el.querySelector('.rbx-hero'))decorate(el);});m.observe(el,{childList:true});ob={m,el};}return r;};p.render._x=1;return true;
  }
  let k=0;const t=setInterval(()=>{if(hook()||++k>60)clearInterval(t);},300);
})();
