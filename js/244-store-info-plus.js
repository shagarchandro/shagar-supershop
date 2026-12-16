/* ══ দোকান ও যোগাযোগ (স্টোর) v220: এখন খোলা/বন্ধ, ঠিকানা কপি, ম্যাপ, সোশ্যাল, শাখা ══ */
(function(){
  'use strict';
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const dg=s=>String(s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
  const TM=/(সকাল|দুপুর|বিকাল|সন্ধ্যা|রাত|ভোর)?\s*([0-9০-৯]{1,2})(?:[:.]([0-9০-৯]{2}))?\s*(?:টা|টায়)?\s*(AM|PM|am|pm)?/g;
  function toMin(m){
    let h=+dg(m[2]),mi=m[3]?+dg(m[3]):0,p=m[1]||'',ap=(m[4]||'').toLowerCase();
    if(h>24||mi>59)return null;
    if(ap==='pm'&&h<12)h+=12;else if(ap==='am'&&h===12)h=0;
    else if(p==='দুপুর'){if(h<11)h+=12;}
    else if(p==='বিকাল'||p==='সন্ধ্যা'){if(h<12)h+=12;}
    else if(p==='রাত'){if(h===12)h=24;else if(h<6)h+=24;else if(h<12)h+=12;}
    else if(p==='সকাল'||p==='ভোর'){if(h===12)h=0;}
    return h*60+mi;
  }
  function status(txt){
    try{
      const ms=[...String(txt||'').matchAll(TM)].map(toMin).filter(x=>x!=null);if(ms.length<2)return null;
      const a=ms[0];let b=ms[1];if(b<=a)b+=1440;
      const d=new Date();let n=d.getHours()*60+d.getMinutes();
      const open=(n>=a&&n<b)||(n+1440>=a&&n+1440<b);
      return {open,mins:open?(n>=a?b-n:b-(n+1440)):null};
    }catch(e){return null;}
  }
  window.ssCopyAddr=function(btn){
    const t=btn.dataset.t||'';const done=()=>{const o=btn.textContent;btn.textContent='✓ '+L('কপি হয়েছে','Copied');btn.classList.add('ok');setTimeout(()=>{btn.textContent=o;btn.classList.remove('ok');},1600);};
    try{if(navigator.clipboard)return navigator.clipboard.writeText(t).then(done,()=>{});}catch(e){}
    try{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();done();}catch(e){}
  };
  window.ssLoadMap=function(btn){
    const w=btn.closest('.sc-map');const q=w.dataset.q;
    w.innerHTML=`<iframe title="${L('দোকানের অবস্থান','Shop location')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed"></iframe>`;
  };
  let SIG='';
  const sch=(u)=>/^https?:\/\//i.test(u)?u:'https://'+u;

  window.renderStoreInfo=function(){
    const s=DB.settings,el=document.getElementById('storeInfo');if(!el)return;
    const addr=(s.addr||'').trim(),phone=(s.phone||'').trim(),hours=(s.hours||'').trim()||'সকাল ৯টা — রাত ১০টা';
    const tel=p=>String(p).replace(/[^0-9+]/g,'');
    const map=q=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    const st=status(hours);
    const sg=JSON.stringify([s.name,addr,phone,hours,s.email,s.whatsapp,s.facebook,s.instagram,s.website,s.branches,window.LANG,st&&st.open,st&&st.open&&st.mins<=90?st.mins:0]);
    if(sg===SIG&&el.querySelector('.sc-card'))return;SIG=sg;
    const badge=st?`<span class="sc-st ${st.open?'on':'off'}"><i aria-hidden="true"></i>${st.open?L('এখন খোলা','Open now'):L('এখন বন্ধ','Closed now')}</span>`:'';
    const row=(ic,l,v,extra)=>v?`<li><span class="sc-ic" aria-hidden="true">${ic}</span><div><small>${l}</small><b data-no-i18n>${v}</b>${extra||''}</div></li>`:'';
    const soc=[[s.facebook,'📘','Facebook'],[s.instagram,'📸','Instagram'],[s.website,'🌐',L('ওয়েবসাইট','Website')]].filter(x=>x[0]&&String(x[0]).trim());
    const branches=(s.branches||[]).filter(b=>b.name);
    el.innerHTML=`<div class="sc-head"><h2 id="storeInfoTitle">${L('দোকান ও যোগাযোগ','Shop & contact')}</h2><p>${L('সরাসরি আসুন, ফোন করুন বা মেসেজ দিন','Visit us, call, or send a message')}</p></div>
      <div class="sc-grid">
        <div class="sc-card">
          <div class="sc-top"><b data-no-i18n>${E(s.name||'SuperShop')}</b>${badge}</div>
          <ul class="sc-rows">
            ${row('📍',L('ঠিকানা','Address'),E(addr||L('ঠিকানা এখনো দেওয়া হয়নি','Address not added yet')),addr?`<button type="button" class="sc-cp" data-t="${E(addr)}" onclick="ssCopyAddr(this)">📋 ${L('ঠিকানা কপি','Copy address')}</button>`:'')}
            ${row('🕐',L('খোলা থাকে','Opening hours'),E(hours),st&&st.open&&st.mins<=90?`<span class="sc-soon">${L(`আর ${st.mins} মিনিটে বন্ধ হবে`,`Closes in ${st.mins} min`)}</span>`:'')}
            ${row('📞',L('ফোন','Phone'),phone?`<a href="tel:${E(tel(phone))}">${E(phone)}</a>`:'')}
            ${row('✉️',L('ইমেইল','Email'),s.email?`<a href="mailto:${E(s.email)}">${E(s.email)}</a>`:'')}
          </ul>
          <div class="sc-act">
            ${addr?`<a class="sc-b p" href="${E(map(addr))}" target="_blank" rel="noopener">🧭 ${L('রাস্তা দেখুন','Get directions')}</a>`:''}
            ${phone?`<a class="sc-b" href="tel:${E(tel(phone))}">📞 ${L('ফোন করুন','Call')}</a>`:''}
            ${s.whatsapp?`<a class="sc-b w" href="https://wa.me/${E(waNumber(s.whatsapp))}" target="_blank" rel="noopener">💬 WhatsApp</a>`:''}
          </div>
          ${soc.length?`<div class="sc-soc"><small>${L('আমাদের ফলো করুন','Follow us')}</small>${soc.map(x=>`<a href="${E(sch(String(x[0]).trim()))}" target="_blank" rel="noopener" title="${E(x[2])}" aria-label="${E(x[2])}">${x[1]}<span>${E(x[2])}</span></a>`).join('')}</div>`:''}
        </div>
        ${addr?`<div class="sc-map" data-q="${E(addr)}"><div class="sc-mp"><span aria-hidden="true">🗺️</span><b>${L('দোকানের অবস্থান','Shop location')}</b><small>${L('ইন্টারনেট ডেটা বাঁচাতে ম্যাপ চাইলে লোড হবে','The map loads only when you ask')}</small><button type="button" class="sc-b p" onclick="ssLoadMap(this)">${L('ম্যাপ দেখুন','Show map')}</button></div></div>`:''}
      </div>
      ${branches.length?`<h3 class="sc-bh">${L('আমাদের শাখা','Our branches')}</h3><div class="sc-br">${branches.map(b=>`<div class="sc-bc"><i aria-hidden="true">🏬</i><div><b data-no-i18n>${E(b.name)}</b>${b.addr?`<small data-no-i18n>${E(b.addr)}</small>`:''}</div>${b.addr?`<a href="${E(map(b.addr))}" target="_blank" rel="noopener" aria-label="${L('ম্যাপে দেখুন','Open in maps')}">🧭</a>`:''}</div>`).join('')}</div>`:''}`;
  };
  try{if(document.getElementById('storeInfo'))renderStoreInfo();}catch(e){console.error(e);}
})();
