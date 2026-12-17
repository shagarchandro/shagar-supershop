/* ══ দাম ও মার্জিন নজরদারি প্লাস ২ (v241): হিরো (গড় মার্জিন রিং + ৪ টাইল + টার্গেট/ফিক্স), ট্যাব-ভিত্তিক প্যানেল, পরিবর্তন-পিল, তারিখ "কতদিন আগে", মোবাইল কার্ড ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_asE(String(s==null?'':s));
  const tg=()=>{const v=localStorage.getItem('ss_ph_target');return v===null?20:+v;};
  const mg=p=>(p.price-p.cost)/p.price*100;
  function ago(d){const n=Math.floor((Date.now()-new Date(d))/864e5);if(!isFinite(n))return '';return n<=0?L('আজ','today'):n===1?L('গতকাল','yesterday'):N(n)+' '+L('দিন আগে','days ago');}
  function hero(box){
    const old=box.querySelector('.pm-hero');if(old)old.remove();
    const A=DB.products.filter(p=>p.active!==false&&+p.cost>0&&+p.price>0),t=tg();
    const avg=A.length?A.reduce((s,p)=>s+mg(p),0)/A.length:0;
    const mo=Date.now()-30*864e5,P=DB.products.flatMap(p=>(p.priceHistory||[])).filter(h=>new Date(h.date)>mo).length,C=(_asLS('ss_cost_hist',[])||[]).filter(h=>new Date(h.date)>mo).length;
    const below=A.filter(p=>mg(p)<t).length,low=_phLow().length,nc=DB.products.filter(p=>!(+p.cost>0)).length,loss=A.filter(p=>p.price<p.cost).length;
    const cl=avg>=t?'ok':avg>=t*0.6?'warn':'bad';
    const tile=(i,l,v,s,c)=>`<div class="pm-t ${c||''}"><small>${i} ${l}</small><b>${v}</b><span>${s}</span></div>`;
    const h=document.createElement('div');h.className='pm-hero '+cl;
    h.innerHTML=`<div class="pm-main"><div class="pm-ring" style="--p:${Math.max(0,Math.min(100,avg))}"><b data-no-i18n>${N(Math.round(avg))}%</b><small>${L('গড় মার্জিন','avg margin')}</small></div>
      <div><span class="pm-pill">${avg>=t?L('লক্ষ্যের উপরে ✅','Above target ✅'):L('লক্ষ্যের নিচে','Below target')}</span><div class="pm-sub">${L('লক্ষ্য','Target')}: <b data-no-i18n>${N(t)}%</b> · ${N(below)} ${L('টি পণ্য লক্ষ্যের নিচে','products below')}</div>${loss?`<div class="pm-loss">🔴 ${N(loss)} ${L('টি পণ্য লোকসানে বিক্রি হচ্ছে','products sold at a loss')}</div>`:''}<div class="pm-act"></div></div></div>
    <div class="pm-tiles">${tile('🏷️',L('৩০ দিনে বিক্রয়-দাম বদল','Price changes (30d)'),N(P)+L('টি','') ,L('বিক্রয়-দাম','selling price'))}${tile('🛒',L('৩০ দিনে কেনা-দাম বদল','Cost changes (30d)'),N(C)+L('টি',''),L('কেনা-দাম','purchase cost'),C?'warn':'')}${tile('📉',L('কম মার্জিনের পণ্য','Low-margin'),N(low)+L('টি',''),L('সতর্ক সীমার নিচে','below alert level'),low?'bad':'')}${tile('❓',L('ক্রয়দাম নেই','No cost set'),N(nc)+L('টি',''),L('মার্জিন হিসাব হচ্ছে না','margin unknown'),nc?'warn':'')}</div>`;
    const cards=box.querySelector('.toolbar');cards?cards.insertAdjacentElement('afterend',h):box.prepend(h);
    /* টার্গেট ইনপুট ও বোতাম হিরোতে আনি */
    const top=box.querySelector('.ph5-top'),act=h.querySelector('.pm-act');
    if(top&&act){const lab=top.querySelector('label.ph5-k'),a=top.querySelector('.ph5-a');if(lab)act.appendChild(lab);if(a)act.appendChild(a);}
  }
  function rows(box){
    box.querySelectorAll(':scope>.table-wrap tbody tr').forEach(tr=>{
      tr.classList.add('pm-r');
      const tds=tr.children,last=tds[tds.length-1];
      if(_ph.t!=='margin'&&last&&!last.querySelector('.pm-ago')&&/\d{4}-\d\d-\d\d/.test(last.textContent)){const raw=last.textContent.trim();const dt=new Date(raw);last.insertAdjacentHTML('beforeend',`<small class="pm-ago" data-no-i18n>${ago(dt)}</small>`);}
    });
  }
  const p=_asPages.find(x=>x.id==='pricehist');
  if(p){const o=p.render;p.render=function(box){box.classList.remove('pm-pg','pm-t-price','pm-t-cost','pm-t-margin');const r=o.apply(this,arguments);try{box.classList.add('pm-pg','pm-t-'+_ph.t);hero(box);rows(box);}catch(e){console.error(e);}return r;};}
})();
