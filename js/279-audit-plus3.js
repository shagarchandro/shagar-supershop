/* v255 — Audit log: hero summary, date quick-ranges, avatars and relative time on rows */
(function(){
  'use strict';
  const pg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='auditlog');if(!pg)return;
  const prev=pg.render;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=n=>en()?String(n):_asBn(n);
  const RISK=/মুছ|ডিলিট|ভয়েড|বাতিল|রিফান্ড|ক্ষতি|ব্যর্থ|রিসেট|পাসওয়ার্ড|পুনরুদ্ধার|রিস্টোর|বাল্ক/;
  const isRisk=l=>{const h=new Date(l.time).getHours();return RISK.test((l.title||'')+' '+(l.detail||''))||h<5||h>=23;};
  function rel(t){
    const s=Math.max(0,(Date.now()-new Date(t))/1000);
    if(s<60)return L('এইমাত্র','just now');
    if(s<3600)return N(Math.floor(s/60))+L(' মিনিট আগে',' min ago');
    if(s<86400)return N(Math.floor(s/3600))+L(' ঘণ্টা আগে',' h ago');
    if(s<604800)return N(Math.floor(s/86400))+L(' দিন আগে',' d ago');
    return '';
  }
  function hero(box){
    if(box.querySelector('.aly-hero'))return;
    const all=DB.actLog||[],now=Date.now(),td=today();
    const d7=all.filter(l=>now-new Date(l.time)<=7*864e5),rk=d7.filter(isRisk).length;
    const pct=d7.length?Math.round(rk/d7.length*100):0;
    const st=pct>=25?'bad':pct>=10?'warn':'ok';
    const fail=all.filter(l=>now-new Date(l.time)<=864e5&&/লগইন ব্যর্থ/.test(l.title||'')).length;
    const today_=all.filter(l=>localDate(l.time)===td).length;
    const users=new Set(d7.map(l=>l.by||'—')).size;
    const last=all[0];
    const txt=!d7.length?L('গত ৭ দিনে কোনো কাজ নেই','No activity in the last 7 days'):st==='bad'?L('ঝুঁকিপূর্ণ কাজ বেশি — দেখে নিন','Many risky actions — review them'):st==='warn'?L('কিছু ঝুঁকিপূর্ণ কাজ হয়েছে','Some risky actions happened'):L('সবকিছু স্বাভাবিক','All looks normal');
    const h=document.createElement('div');h.className='aly-hero '+(d7.length?st:'idle');
    h.innerHTML='<div class="aly-l"><div class="aly-ring" style="--p:'+pct+'"><b data-no-i18n>'+N(pct)+'%</b></div><div><span class="aly-pill">'+L('গত ৭ দিনের ঝুঁকি','7-day risk')+'</span><p>'+txt+'</p><small data-no-i18n>'+(last?L('সর্বশেষ: ','Latest: ')+(typeof _asE==='function'?_asE(last.title||''):'')+' · '+rel(last.time):'')+'</small></div></div>'+
     '<div class="aly-tiles"><div><small>'+L('আজকের কাজ','Today')+'</small><b data-no-i18n>'+N(today_)+'</b></div><div><small>'+L('৭ দিনে সক্রিয়','Active users (7d)')+'</small><b data-no-i18n>'+N(users)+'</b></div><div class="'+(rk?'w':'')+'"><small>'+L('ঝুঁকিপূর্ণ (৭ দিন)','Risky (7d)')+'</small><b data-no-i18n>'+N(rk)+'</b></div><div class="'+(fail?'w':'')+'"><small>'+L('ব্যর্থ লগইন (২৪ঘ)','Failed logins (24h)')+'</small><b data-no-i18n>'+N(fail)+'</b></div></div>';
    box.insertBefore(h,box.firstChild);
  }
  const RANGES=()=>[['t',L('আজ','Today'),0],['w',L('৭ দিন','7 days'),6],['m',L('৩০ দিন','30 days'),29],['a',L('সব','All'),-1]];
  function ds(back){const d=new Date();d.setDate(d.getDate()-back);return localDate(d.toISOString());}
  window.alySet=function(k){
    const r=RANGES().find(x=>x[0]===k);if(!r)return;
    if(r[2]<0){_adl.from='';_adl.to='';}else{_adl.from=ds(r[2]);_adl.to=ds(0);}
    _adl.pg=1;asRender('auditlog');
  };
  function chips(box){
    if(box.querySelector('.aly-rg'))return;
    const anchor=box.querySelector('.adx-chips')||box.querySelector('.al-bar');if(!anchor)return;
    let cur='a';
    if(_adl.from&&_adl.to){const f=RANGES().find(r=>r[2]>=0&&_adl.from===ds(r[2])&&_adl.to===ds(0));cur=f?f[0]:'';}
    const d=document.createElement('div');d.className='aly-rg';
    d.innerHTML='<span>'+L('সময়:','Period:')+'</span>'+RANGES().map(r=>'<button type="button" class="'+(cur===r[0]?'on':'')+'" onclick="alySet(\''+r[0]+'\')">'+r[1]+'</button>').join('');
    anchor.after(d);
  }
  const COL=['#0a7d43','#2a6fdb','#c2410c','#7c3aed','#b8860b','#0e7490','#be185d'];
  function rows(box){
    const R=(window._alRows?window._alRows():[]).slice((_adl.pg-1)*_AL_N,_adl.pg*_AL_N);
    box.querySelectorAll('.al-row').forEach((row,i)=>{
      const l=R[i];if(!l||row.dataset.aly)return;row.dataset.aly='1';
      const by=l.by||'';
      if(by){let hsh=0;for(const c of by)hsh=(hsh*31+c.charCodeAt(0))%997;
        const a=document.createElement('span');a.className='aly-av';a.style.background=COL[hsh%COL.length];a.setAttribute('data-no-i18n','');a.textContent=by.trim().charAt(0).toUpperCase();a.title=by;
        const ic=row.querySelector('.al-i');if(ic)ic.after(a);}
      const t=row.querySelector('time'),r=rel(l.time);
      if(t&&r){t.title=new Date(l.time).toLocaleString(en()?'en-GB':'bn-BD');const s=document.createElement('small');s.className='aly-rel';s.setAttribute('data-no-i18n','');s.textContent=r;t.appendChild(s);}
    });
  }
  pg.render=function(box){
    const r=prev.apply(this,arguments);
    try{box.classList.add('aly-pg');hero(box);if(box.querySelector('.al-bar')){chips(box);rows(box);}}catch(e){console.error(e);}
    return r;
  };
})();
