/* ══ ড্যাশবোর্ড প্লাস ৪ (v194): আজকের গতি (পূর্বাভাসসহ) + ড্যাশবোর্ড সাজান (দেখানো/লুকানো ও ক্রম, প্রিসেট) ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const money=n=>fmt(n).replace(/\.00$/,'');
  const E=s=>_esc(String(s==null?'':s));
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const KEY='ss_dash_layout';
  const page=()=>$('page-dashboard');

  // ══ আজকের গতি ══
  function stats(){
    const now=new Date(),sod=new Date(now);sod.setHours(0,0,0,0);
    const off=now-sod,S=DB.sales||[];
    const todayL=S.filter(s=>localDate(s.time)===localDate(now));
    const total=todayL.reduce((a,s)=>a+(+s.total||0),0);
    // একই বারের গত ৪ সপ্তাহ
    const past=[];
    for(let w=1;w<=4;w++){
      const d0=new Date(sod);d0.setDate(d0.getDate()-7*w);const a=d0.getTime(),b=a+864e5,c=a+off;
      let full=0,upto=0;
      S.forEach(s=>{const t=new Date(s.time).getTime();if(t>=a&&t<b){const v=+s.total||0;full+=v;if(t<=c)upto+=v;}});
      past.push({full,upto});
    }
    const have=past.filter(p=>p.full>0);
    const T=have.length?have.reduce((a,p)=>a+p.full,0)/have.length:0;
    const Ex=have.length?have.reduce((a,p)=>a+p.upto,0)/have.length:0;
    const pace=Ex>0?total/Ex*100:null;
    let proj=null;
    if(Ex>0&&T>0){proj=Math.min(Math.max(total,total*T/Ex),Math.max(T*3,total));}
    const hrs=Array(24).fill(0);todayL.forEach(s=>{hrs[new Date(s.time).getHours()]+=(+s.total||0);});
    const bh=hrs.indexOf(Math.max(...hrs));
    const last=todayL.reduce((m,s)=>Math.max(m,new Date(s.time).getTime()),0);
    return {total,bills:todayL.length,avg:todayL.length?total/todayL.length:0,T,Ex,pace,proj,bh:total>0?bh:-1,last,n:have.length,dow:now.toLocaleDateString(en()?'en-GB':'bn-BD',{weekday:'long'})};
  }
  function hr(h){const x=h%12||12;return N(x)+(h<12?L(' সকাল',' AM'):h<17?L(' দুপুর/বিকাল',' PM'):L(' সন্ধ্যা/রাত',' PM'));}
  function renderPulse(){
    const pg=page();if(!pg)return;
    let box=$('dpPulse');
    if(!box){
      box=document.createElement('div');box.id='dpPulse';box.className='dp4';
      const ref=$('stockAlertBar')||pg.children[1];
      if(!ref)return;ref.parentNode.insertBefore(box,ref);
    }
    const s=stats(),has=s.pace!=null;
    const tone=!has?'':s.pace>=100?'up':s.pace>=70?'mid':'low';
    const scale=Math.max(s.T,s.total,s.proj||0,1)*1.06,pc=v=>Math.min(100,v/scale*100).toFixed(1);
    const chip=has?`<span class="dp4-chip ${tone}">${s.pace>=100?'▲':'▼'} ${L('প্রত্যাশার','of expected')} ${N(Math.round(s.pace))}%</span>`:'';
    box.innerHTML=`<div class="dp4-h"><b>⚡ ${L('আজকের গতি','Today\'s pace')}</b><small data-no-i18n>${has?L(`গত ${N(s.n)}টি ${s.dow}-এর সাথে একই সময় পর্যন্ত তুলনা`,`Compared with the last ${s.n} ${s.dow}(s) up to this time`):L('তুলনার জন্য আগের একই বারের বিক্রি নেই','No earlier same-weekday sales to compare')}</small>${chip}</div>
    <div class="dp4-main"><div class="dp4-big"><span>${L('এখন পর্যন্ত','So far')}</span><b data-no-i18n>${money(s.total)}</b></div>
      <div class="dp4-barw"><div class="dp4-bar" role="img" aria-label="${L('আজকের অগ্রগতি','Today progress')}"><i class="${tone}" style="width:${pc(s.total)}%"></i>${has?`<u class="ex" style="left:${pc(s.Ex)}%" title="${L('এখন পর্যন্ত প্রত্যাশা','Expected by now')}"></u>`:''}${s.T>0?`<u class="fd" style="left:${pc(s.T)}%" title="${L('সাধারণ পুরো দিন','Typical full day')}"></u>`:''}</div>
      <div class="dp4-lg">${has?`<span><u class="ex"></u>${L('এখন প্রত্যাশা','Expected now')}: <b data-no-i18n>${money(s.Ex)}</b></span>`:''}${s.T>0?`<span><u class="fd"></u>${L('সাধারণ পুরো দিন','Typical full day')}: <b data-no-i18n>${money(s.T)}</b></span>`:''}</div></div></div>
    <div class="dp4-kp">${s.proj!=null?`<div><span>${L('দিনশেষে আনুমানিক','Projected end of day')}</span><b data-no-i18n>${money(s.proj)}</b></div>`:''}
      <div><span>${L('বিল','Bills')}</span><b data-no-i18n>${N(s.bills)}</b></div><div><span>${L('গড় বিল','Avg bill')}</span><b data-no-i18n>${money(s.avg)}</b></div>
      <div><span>${L('সেরা ঘণ্টা','Best hour')}</span><b data-no-i18n>${s.bh>=0?hr(s.bh):'—'}</b></div>
      <div><span>${L('শেষ বিল','Last bill')}</span><b data-no-i18n>${s.last?E(_alAgo(new Date(s.last).toISOString())):'—'}</b></div></div>`;
  }

  // ══ ড্যাশবোর্ড সাজান ══
  const BLOCKS=[
    ['banner','👋',L('স্বাগত ব্যানার ও দ্রুত বাটন','Welcome banner & quick buttons'),'#page-dashboard > .welcome-banner'],
    ['pulse','⚡',L('আজকের গতি','Today\'s pace'),'#dpPulse'],
    ['stock','⚠️',L('স্টক/মেয়াদ সতর্কতা','Stock / expiry alerts'),'#stockAlertBar,#expiryAlertBar'],
    ['range','📅',L('কাস্টম তারিখ পরিসীমা','Custom date range'),'#page-dashboard > .dash-range'],
    ['stats','💰',L('আজকের মূল সংখ্যা (৪টি কার্ড)','Today\'s key numbers'),'#dashStats'],
    ['stats2','📊',L('মাসিক সংখ্যা (৪টি কার্ড)','Monthly numbers'),'#dashStats2'],
    ['week','📈',L('সাপ্তাহিক তুলনা ও ট্রেন্ড','Weekly comparison & trend'),'#dash5'],
    ['suite','🧭',L('টার্গেট, বাকি, দেনা, ব্যাকআপ কার্ড','Target, dues, payables, backup cards'),'#dashSuite'],
    ['plus','🧮',L('আজ ঘণ্টা-অনুযায়ী, পেমেন্ট, স্টক','Hourly, payments, stock'),'#dashPlus'],
    ['action','🔔',L('আজকের অ্যাকশন সেন্টার','Action center'),'#dashActionCenter'],
    ['target','🎯',L('বিক্রয় টার্গেট','Sales target'),'#targetCard'],
    ['trend','📉',L('বিক্রয় ট্রেন্ড অ্যানালাইসিস','Sales trend analysis'),'#page-dashboard > .chart-box:not([id])'],
    ['charts','🥧',L('গত ৭ দিন ও ক্যাটাগরি চার্ট','7-day & category charts'),'#page-dashboard > .chart-grid'],
    ['revenue','🧾',L('মাসের বিক্রয় বিভাজন','Monthly revenue split'),'#revenueBreakdownWidget'],
    ['bday','🎂',L('জন্মদিন','Birthdays'),'#dashBirthdayWidget'],
    ['bottom','🛒',L('সাম্প্রতিক অর্ডার, টপ পণ্য, খরচ','Recent orders, top products, expenses'),'#dashBottom'],
    ['notes','📝',L('নোট ও রিমাইন্ডার','Notes & reminders'),'#page-dashboard > .section-title,#stickyNotesGrid']
  ];
  const PRESET={full:[],compact:['stats2','suite','plus','charts','revenue','bday','notes']};
  const lay=()=>{const v=lsj(KEY,{});const keys=BLOCKS.map(b=>b[0]);const o=(v.order||[]).filter(k=>keys.includes(k));keys.forEach(k=>{if(!o.includes(k))o.push(k);});return {order:o,hidden:(v.hidden||[]).filter(k=>keys.includes(k)),on:!!(v.order||v.hidden)&&(v.order&&v.order.length||v.hidden&&v.hidden.length)};};
  const saveLay=l=>{try{localStorage.setItem(KEY,JSON.stringify({order:l.order,hidden:l.hidden}));}catch(e){}};
  function apply(){
    const pg=page();if(!pg)return;
    const v=lsj(KEY,null),custom=v&&((v.hidden&&v.hidden.length)||(v.order&&v.order.length));
    pg.classList.toggle('dl4-on',!!custom);
    const l=lay();
    BLOCKS.forEach(([k,,,sel])=>{
      const idx=l.order.indexOf(k),hide=l.hidden.includes(k);
      pg.querySelectorAll(sel).forEach(el=>{
        if(custom)el.style.order=String(idx*10);else el.style.removeProperty('order');
        if(custom&&hide)el.setAttribute('data-dl-hide','1');else el.removeAttribute('data-dl-hide');
      });
    });
    const b=$('dl4Btn');if(b){const n=custom?l.hidden.length:0;b.querySelector('em').textContent=n?N(n):'';}
  }
  function list(){
    const l=lay(),by=Object.fromEntries(BLOCKS.map(b=>[b[0],b]));
    return l.order.map((k,i)=>{const b=by[k],hid=l.hidden.includes(k);
      return `<li class="${hid?'off':''}" data-k="${k}"><span class="dl4-ic" aria-hidden="true">${b[1]}</span><span class="dl4-n">${E(b[2])}</span>
        <button type="button" class="dl4-i" ${i?'':'disabled'} aria-label="${L('উপরে','Up')}" onclick="dl4Move('${k}',-1)">↑</button><button type="button" class="dl4-i" ${i<l.order.length-1?'':'disabled'} aria-label="${L('নিচে','Down')}" onclick="dl4Move('${k}',1)">↓</button>
        <label class="dl4-sw"><input type="checkbox" ${hid?'':'checked'} aria-label="${E(b[2])}" onchange="dl4Tog('${k}',this.checked)"><i></i></label></li>`;}).join('');
  }
  const redraw=()=>{const u=$('dl4List');if(u)u.innerHTML=list();apply();};
  window.dl4Move=function(k,d){const l=lay(),i=l.order.indexOf(k),j=i+d;if(j<0||j>=l.order.length)return;[l.order[i],l.order[j]]=[l.order[j],l.order[i]];saveLay(l);redraw();};
  window.dl4Tog=function(k,show){const l=lay();l.hidden=l.hidden.filter(x=>x!==k);if(!show)l.hidden.push(k);saveLay(l);redraw();};
  window.dl4Preset=function(n){const l=lay();l.hidden=[...(PRESET[n]||[])];saveLay(l);redraw();};
  window.dl4Reset=function(){try{localStorage.removeItem(KEY);}catch(e){}redraw();};
  window.dl4Open=function(){
    openModal('🧩 '+L('ড্যাশবোর্ড সাজান','Customize dashboard'),
      `<p class="pf-n">${L('যা দরকার নেই লুকিয়ে ফেলুন, আর বেশি দরকারি অংশ ↑↓ দিয়ে উপরে আনুন। পরিবর্তন সাথে সাথে প্রযোজ্য ও এই ব্রাউজারে সংরক্ষিত।','Hide what you do not need and move important parts up with ↑↓. Changes apply instantly and are saved in this browser.')}</p>
       <div class="dl4-pre"><button type="button" class="btn btn-ghost btn-sm" onclick="dl4Preset('full')">${L('সম্পূর্ণ','Full')}</button><button type="button" class="btn btn-ghost btn-sm" onclick="dl4Preset('compact')">${L('সংক্ষিপ্ত','Compact')}</button></div>
       <ul id="dl4List" class="dl4-list">${list()}</ul>`,
      `<button class="btn btn-ghost" onclick="dl4Reset()">↺ ${L('আগের মতো','Reset')}</button><button class="btn btn-primary" onclick="closeModal()">${L('হয়ে গেছে','Done')}</button>`);
  };
  function addBtn(){
    if($('dl4Btn'))return;
    const r=page()&&page().querySelector('.dash-range');if(!r)return;
    r.insertAdjacentHTML('beforeend',`<button type="button" id="dl4Btn" class="btn btn-ghost btn-sm dl4-btn" onclick="dl4Open()">🧩 ${L('সাজান','Customize')} <em></em></button>`);
  }

  // ══ জোড়া ══
  function refresh(){try{renderPulse();addBtn();apply();}catch(e){console.error(e);}}
  const oLoad=window.loadDash;
  if(typeof oLoad==='function')window.loadDash=function(){const r=oLoad.apply(this,arguments);setTimeout(refresh,60);return r;};
  const rt=window.realtimeUpdate;
  if(typeof rt==='function')window.realtimeUpdate=function(){const r=rt.apply(this,arguments);setTimeout(refresh,120);return r;};
  setInterval(()=>{const p=page();if(p&&p.classList.contains('active')&&!document.hidden)try{renderPulse();}catch(e){}},60000);
  const pg=page();
  if(pg){let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{try{apply();addBtn();}catch(e){}},120);}).observe(pg,{childList:true});}
  setTimeout(refresh,2500);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"আজকের গতি":"Today's pace","ড্যাশবোর্ড সাজান":"Customize dashboard","সাজান":"Customize"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
