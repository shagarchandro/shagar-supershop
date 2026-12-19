/* v263 — Shopper "My profile": tier ring in hero, activity chips, stat icons, tap-to-fill missing fields */
(function(){
  'use strict';
  const sp=window.showMyProfile;if(typeof sp!=='function')return;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=s=>en()?String(s):String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
  const money=n=>'৳'+N(Math.round(n).toLocaleString('en-US'));
  const FIELD={'ইমেইল':'pp_email','ঠিকানা':'pp_addr','জন্মদিন':'pp_bd','ফোন':'pp_phone','নাম':'pp_name'};
  function enhance(){
    const u=currentCust;if(!u)return;
    const b=document.getElementById('modalBody');if(!b)return;
    const hero=b.querySelector('.pfx-hero');if(!hero||hero.dataset.mpy)return;hero.dataset.mpy='1';
    const O=_pxOrders().sort((a,c)=>new Date(c.time)-new Date(a.time)),spent=O.reduce((s,o)=>s+(+o.total||0),0);
    const tier=getCustomerTier(spent),nx=_pxNext(spent);
    const pr=nx?Math.max(0,Math.min(100,(spent-tier.min)/(nx[1]-tier.min)*100)):100;
    // ring
    const ring=document.createElement('div');ring.className='mpy-ring';ring.style.setProperty('--p',Math.round(pr));
    ring.innerHTML='<b data-no-i18n>'+N(Math.round(pr))+'%</b><small>'+(nx?nx[2]+' '+nx[0]:'👑')+'</small>';
    ring.title=nx?L(nx[0]+' স্তরের পথে','Progress to '+nx[0]):L('সর্বোচ্চ স্তর','Top tier');
    hero.appendChild(ring);
    // chips under hero
    const days=u.joinDate?Math.max(0,Math.floor((Date.now()-new Date(u.joinDate))/864e5)):null;
    const last=O[0]?Math.floor((Date.now()-new Date(O[0].time))/864e5):null;
    const ch=[];
    if(days!=null)ch.push('🗓️ '+L('সদস্য '+N(days)+' দিন','Member '+days+' d'));
    if(last!=null)ch.push('🛍️ '+L('শেষ কেনা '+(last===0?'আজ':N(last)+' দিন আগে'),'Last order '+(last===0?'today':last+' d ago')));
    if(O.length)ch.push('🧾 '+L('গড় অর্ডার ','Avg order ')+money(spent/O.length));
    const prog=b.querySelector('.pfx-prog');
    const row=document.createElement('div');row.className='mpy-chips';row.setAttribute('data-no-i18n','');
    row.innerHTML=ch.map(x=>'<span>'+x+'</span>').join('');
    hero.after(row);
    if(prog){const t=prog.querySelector('small');if(t){const nt=document.createElement('p');nt.className='mpy-next';nt.innerHTML=(nx?'<b>'+nx[2]+'</b> ':'')+t.textContent.replace(/^\S+\s/,'');row.after(nt);}prog.style.display='none';}
    // stat icons
    const ic=['🛍️','💰','⭐',''];
    b.querySelectorAll('.pfx-stats>div').forEach((d,i)=>{if(d.querySelector('.mpy-i'))return;const e=document.createElement('i');e.className='mpy-i';e.textContent=d.classList.contains('due')?'📒':(i===3?'❤️':ic[i]);d.insertBefore(e,d.firstChild);});
    // completeness chips
    const cm=b.querySelector('.pfx-comp small');
    if(cm){
      const miss=cm.textContent.replace(/^[^:：]*[:：]\s*/,'').split(/[,،]\s*/).map(x=>x.trim()).filter(Boolean);
      cm.innerHTML=L('যোগ করুন: ','Add: ')+miss.map(m=>FIELD[m]?'<button type="button" class="mpy-miss" data-f="'+FIELD[m]+'">＋ '+m+'</button>':m).join(' ');
      cm.querySelectorAll('.mpy-miss').forEach(x=>x.onclick=()=>{const f=document.getElementById(x.dataset.f);if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>{f.focus();f.classList.add('mpy-flash');setTimeout(()=>f.classList.remove('mpy-flash'),1500);},350);}});
    }
  }
  window.showMyProfile=function(){
    const r=sp.apply(this,arguments);
    try{enhance();}catch(e){console.error(e);}
    return r;
  };
})();
