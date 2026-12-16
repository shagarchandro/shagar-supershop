/* ══ ডেলিভারি তথ্য (স্টোর) v218: এলাকা কার্ড, ফ্রি ডেলিভারির লাইভ প্রগ্রেস, সময়স্লট, পরের ডেলিভারি দিন, পেমেন্ট ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const bn=n=>window.LANG==='en'?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const E=s=>_esc(String(s==null?'':s));
  const slots=()=>{try{return DELIVERY_SLOTS.slice();}catch(e){return [];}};
  const cartSub=()=>{try{return cart.reduce((s,i)=>s+i.price*i.qty,0);}catch(e){return 0;}};
  const AREA_IC=['🏙️','🏘️','🌾','🛵','🏞️'];

  function meter(ff){
    if(!ff)return '';
    const sub=cartSub(),left=Math.max(0,ff-sub),pc=Math.min(100,Math.round(sub/ff*100));
    const msg=!sub?L(`${_money(ff)} বা তার বেশি কিনলেই ডেলিভারি ফ্রি`,`Free delivery on orders of ${_money(ff)} or more`)
      :left>0?L(`আর ${_money(left)} এর পণ্য যোগ করলেই ডেলিভারি ফ্রি!`,`Add ${_money(left)} more for free delivery!`)
      :L('🎉 অভিনন্দন! আপনার অর্ডারে ডেলিভারি ফ্রি','🎉 Your order qualifies for free delivery');
    return `<div class="dvi-meter${left<=0&&sub?' done':''}" role="group" aria-label="${L('ফ্রি ডেলিভারির অগ্রগতি','Free delivery progress')}">
      <div class="dvi-mt"><span class="dvi-mi" aria-hidden="true">🎁</span><b data-no-i18n>${msg}</b></div>
      <div class="dvi-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><u style="--w:${pc}%"><i aria-hidden="true">🚚</i></u></div>
      <div class="dvi-ms"><span data-no-i18n>${_money(sub)}</span><span data-no-i18n>${_money(ff)}</span></div></div>`;
  }
  function nextDay(){
    try{if(typeof _dlsCfg==='function'&&_dlsCfg().on&&typeof dlsDates==='function'){const d=dlsDates(1)[0];if(d)return d.label;}}catch(e){}
    return '';
  }

  window.renderDeliveryInfo=function(){
    const el=$('deliveryInfo');if(!el)return;
    const ff=sfFreeFrom(),areas=sfAreas().slice();
    const nd=nextDay(),sl=slots();
    const minC=Math.min(...areas.map(a=>Number(a.charge)||0));
    const cards=areas.map((a,i)=>{const c=Number(a.charge)||0;
      return `<div class="dvi-area${c===0?' free':''}${c===minC&&areas.length>1&&c>0?' low':''}"><i class="dvi-ai" aria-hidden="true">${c===0?'🎁':AREA_IC[i%AREA_IC.length]}</i><div><b data-no-i18n>${E(a.name)}</b><small>${L('ডেলিভারি চার্জ','Delivery charge')}</small></div><em class="dvi-pr" data-no-i18n>${c?_money(c):L('ফ্রি','Free')}</em></div>`;}).join('');
    el.innerHTML=`<div class="dvi-head"><h2 id="deliveryTitle">${L('ডেলিভারি তথ্য','Delivery info')}</h2><p>${L('কত লাগবে, কখন পাবেন — এক নজরে','What it costs and when you get it — at a glance')}</p></div>
      ${meter(ff)}
      <div class="dvi-grid">
        <div class="dvi-col"><h3>${L('এলাকাভেদে চার্জ','Charge by area')}</h3><div class="dvi-areas">${cards}</div></div>
        <div class="dvi-col"><h3>${L('কখন পাবেন','When you get it')}</h3>
          ${nd?`<div class="dvi-next"><i aria-hidden="true">📅</i><div><small>${L('পরবর্তী ডেলিভারি দিন','Next delivery day')}</small><b data-no-i18n>${E(nd)}</b></div></div>`:''}
          ${sl.length?`<div class="dvi-slots">${sl.map(x=>`<span data-no-i18n>🕐 ${E(x)}</span>`).join('')}</div>`:''}
          <p class="dvi-note">${L('চেকআউটে আপনার পছন্দের সময় বেছে নিতে পারবেন।','You can pick your preferred time at checkout.')}</p></div>
      </div>
      <div class="dvi-pay"><span>💵 ${L('পণ্য হাতে পেয়ে টাকা দিন','Pay when you receive')}</span><span>📱 ${L('ক্যাশ, বিকাশ বা নগদ','Cash, bKash or Nagad')}</span><span>🔄 ${L('সহজ রিটার্ন','Easy returns')}</span></div>`;
    // প্রগ্রেস বারের অ্যানিমেশন
    requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=el.querySelector('.dvi-bar');if(b)b.classList.add('go');}));
  };
  try{if($('deliveryInfo'))renderDeliveryInfo();}catch(e){console.error(e);}
})();
