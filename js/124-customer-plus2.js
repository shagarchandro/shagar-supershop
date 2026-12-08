/* ══ কাস্টমার লিস্ট প্লাস ২ (v97): নতুন কাস্টমার, সক্রিয়তা ফিল্টার, পেজিনেশন, ডুপ্লিকেট মার্জ ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const st={act:'',lim:100};
  const norm=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('880'))d=d.slice(2);if(d.length===10&&d[0]==='1')d='0'+d;return d;};
  const days=c=>c.last?Math.floor((Date.now()-new Date(c.last).getTime())/864e5):null;

  // ── নতুন কাস্টমার যোগ ──
  window.cp2Add=function(){
    openModal(L('➕ নতুন কাস্টমার','➕ New customer'),`
      <div class="form-group"><label for="cp_n">${L('নাম *','Name *')}</label><input id="cp_n"></div>
      <div class="form-group"><label for="cp_p">${L('ফোন','Phone')}</label><input id="cp_p" type="tel" inputmode="tel" placeholder="01XXXXXXXXX"></div>
      <div class="form-group"><label for="cp_a">${L('ঠিকানা','Address')}</label><input id="cp_a"></div>
      <div class="form-group"><label for="cp_b">${L('🎂 জন্মদিন (ঐচ্ছিক)','🎂 Birthday (optional)')}</label><input id="cp_b" type="date"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="cp2Save()">${L('💾 সেভ করুন','💾 Save')}</button>`);
    setTimeout(()=>{const n=$('cp_n');if(n)n.focus();},80);
  };
  window.cp2Save=function(){
    const name=$('cp_n').value.trim(),phone=$('cp_p').value.trim(),addr=$('cp_a').value.trim(),bd=$('cp_b').value;
    if(!name){toast(L('নাম লিখুন','Enter a name'),'warn');return;}
    if(phone&&!/^[0-9+\-\s]{6,16}$/.test(phone)){toast(L('ফোন নম্বর সঠিক নয়','Invalid phone number'),'warn');return;}
    if(phone&&DB.custUsers.some(u=>norm(u.phone)===norm(phone))){toast(L('এই ফোনে কাস্টমার আগেই আছে','A customer with this phone already exists'),'warn');return;}
    DB.custUsers.push({id:'CU'+Date.now(),name,phone,addr,email:'',pass:'x'+Math.random().toString(36).slice(2)+Date.now(),manual:true,joinDate:new Date().toISOString()});
    try{save(KEYS.custUsers,DB.custUsers);}catch(e){}
    try{if(bd)saveCustBirthday(phone,name,bd);}catch(e){}
    try{logActivity('👤','নতুন কাস্টমার',name);}catch(e){}
    closeModal();renderCustomers();toast(L('কাস্টমার যোগ হয়েছে ✅','Customer added ✅'),'success');
  };

  // ── ডুপ্লিকেট খুঁজে মার্জ ──
  function groups(){
    const m={};(window._custList||[]).forEach(c=>{const k=norm(c.phone);if(k.length>=10)(m[k]=m[k]||[]).push(c);});
    return Object.values(m).filter(a=>a.length>1);
  }
  window.cp2Dups=function(){
    const g=groups();window._cp2g=g;
    openModal(L('🧩 ডুপ্লিকেট কাস্টমার','🧩 Duplicate customers'),g.length?`<p class="pf-n">${L('একই ফোন নম্বরের একাধিক এন্ট্রি (যেমন 01712… ও +88017…)। মার্জ করলে সব অর্ডার/বিক্রি প্রথম নামে জমা হবে।','Multiple entries for the same phone (e.g. 01712… and +88017…). Merging moves all orders/sales to the first name.')}</p>`+g.map((a,i)=>`<div class="cp2-g"><div>${a.map(c=>`<div><b>${_esc(c.name)}</b> <small>${_esc(c.phone)} · ${c.orders}${L('টি অর্ডার','')} · ${fmt(c.spent)}</small></div>`).join('')}</div><button class="btn btn-warn btn-sm" onclick="cp2Merge(${i})">${L('মার্জ করুন','Merge')}</button></div>`).join(''):`<p class="pp3-n">${L('কোনো ডুপ্লিকেট পাওয়া যায়নি ✅','No duplicates found ✅')}</p>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.cp2Merge=function(i){
    const a=(window._cp2g||[])[i];if(!a)return;const main=a[0],rest=a.slice(1);
    confirm2(L(`${rest.length}টি এন্ট্রি "${main.name}"-এর সঙ্গে মার্জ করবেন? (ফেরানো যাবে না)`,`Merge ${rest.length} entries into "${main.name}"? (cannot be undone)`),()=>{
      const keys=new Set(rest.map(c=>norm(c.phone)+'|'+c.name));let n=0;
      [...DB.orders,...DB.sales].forEach(o=>{if(norm(o.custPhone)===norm(main.phone)&&(o.custName!==main.name||o.custPhone!==main.phone)){o.custName=main.name;o.custPhone=main.phone;n++;}});
      const ids=new Set(rest.map(c=>c.userId).filter(Boolean));
      if(ids.size){
        // রেজিস্টার্ড একাউন্ট থাকলে মূল এন্ট্রিতে না থাকা একাউন্ট বাদ দিই (মূল এন্ট্রিটাই থাকে)
        DB.custUsers=DB.custUsers.filter(u=>!ids.has(u.id)||u.id===main.userId);
      }
      try{save(KEYS.orders,DB.orders);save(KEYS.sales,DB.sales);save(KEYS.custUsers,DB.custUsers);}catch(e){}
      try{logActivity('🧩','কাস্টমার মার্জ',main.name+' ← '+rest.length+' এন্ট্রি, '+n+' রেকর্ড');}catch(e){}
      toast(L('মার্জ হয়েছে ✅','Merged ✅'),'success');closeModal();renderCustomers();
    },L('হ্যাঁ, মার্জ করুন','Yes, merge'),'btn-warn');
  };

  // ── ফিল্টার/পেজিনেশন (সারি লুকিয়ে) ──
  window.cp2Act=function(v){st.act=v;st.lim=100;renderCustomers();};
  window.cp2More=function(){st.lim+=100;cp2Rows();};
  function cp2Bar(){
    const page=$('page-customers');if(!page)return;let w=$('cp2Bar');
    if(!w){w=document.createElement('div');w.id='cp2Bar';w.className='cp2-bar';const t=page.querySelector('.toolbar');t.insertAdjacentElement('afterend',w);}
    const Lst=window._custList||[],cnt=f=>Lst.filter(f).length;
    const F=[['',L('সব','All'),Lst.length],['active',L('সক্রিয় (৩০ দিন)','Active (30d)'),cnt(c=>{const d=days(c);return d!==null&&d<=30;})],['sleep',L('ঘুমন্ত (৩১–৯০)','Sleeping (31–90)'),cnt(c=>{const d=days(c);return d!==null&&d>30&&d<=90;})],['lost',L('হারানো (৯০+)','Lost (90+)'),cnt(c=>{const d=days(c);return d!==null&&d>90;})],['never',L('কখনো কেনেননি','Never bought'),cnt(c=>!c.orders)],['due',L('বাকি আছে','Has due'),cnt(c=>(window._cp2due||{})[norm(c.phone)]>0)]];
    w.innerHTML=`<div class="ac-chips" role="group" aria-label="${L('সক্রিয়তা','Activity')}">${F.map(([k,l,n])=>`<button type="button" class="${st.act===k?'on':''}" aria-pressed="${st.act===k}" onclick="cp2Act('${k}')">${l} ${n}</button>`).join('')}</div><div class="cp2-act"><button class="btn btn-primary btn-sm" onclick="cp2Add()">➕ ${L('নতুন কাস্টমার','New customer')}</button><button class="btn btn-ghost btn-sm" onclick="cp2Dups()">🧩 ${L('ডুপ্লিকেট খুঁজুন','Find duplicates')}${groups().length?` (${groups().length})`:''}</button></div>`;
  }
  const match={'':()=>true,active:c=>{const d=days(c);return d!==null&&d<=30;},sleep:c=>{const d=days(c);return d!==null&&d>30&&d<=90;},lost:c=>{const d=days(c);return d!==null&&d>90;},never:c=>!c.orders,due:c=>(window._cp2due||{})[norm(c.phone)]>0};
  function cp2Rows(){
    const body=$('customersBody');if(!body)return;const Lst=window._custList||[];
    const rows=[...body.children].filter(r=>!r.classList.contains('cp2-more'));if(rows.length!==Lst.length)return;
    const f=match[st.act]||match[''];let shown=0,total=0;
    rows.forEach((tr,i)=>{
      const c=Lst[i];
      // শেষ অর্ডারের নিচে কত দিন আগে
      const tdl=tr.querySelector('td.hide-xs');if(tdl&&!tdl.querySelector('.cp2-ago')){const d=days(c);if(d!==null)tdl.insertAdjacentHTML('beforeend',`<div class="cp2-ago ${d>90?'lost':d>30?'sleep':''}">${d===0?L('আজ','Today'):d+L(' দিন আগে',' days ago')}</div>`);}
      if(tr.dataset.cp2x==='1')return; // ট্যাগ ফিল্টার লুকিয়েছে
      const ok=f(c);
      if(!ok){tr.style.display='none';return;}
      total++;if(shown<st.lim){shown++;tr.style.display='';}else tr.style.display='none';
    });
    const old=body.querySelector('.cp2-more');if(old)old.remove();
    if(total>shown)body.insertAdjacentHTML('beforeend',`<tr class="cp2-more"><td colspan="7" style="text-align:center;padding:12px"><button class="btn btn-ghost btn-sm" onclick="cp2More()">${L('আরও দেখুন','Show more')} (${total-shown})</button></td></tr>`);
    const sb=$('custStatsBadge');if(sb&&st.act)sb.insertAdjacentHTML('beforeend',` | 🔎 <b>${total}</b>`);
  }
  const o=window.renderCustomers;
  window.renderCustomers=function(){
    const r=o.apply(this,arguments);
    try{
      const m={};(typeof getDueSales==='function'?getDueSales():[]).forEach(s=>{const k=norm(s.custPhone);if(k)m[k]=(m[k]||0)+(+s.dueAmount||0);});window._cp2due=m;
      [...$('customersBody').children].forEach(tr=>{if(tr.style.display==='none')tr.dataset.cp2x='1';});
      cp2Bar();cp2Rows();
    }catch(e){console.error(e);}
    return r;
  };
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"নতুন কাস্টমার":"New customer","ডুপ্লিকেট খুঁজুন":"Find duplicates","ডুপ্লিকেট কাস্টমার":"Duplicate customers","সক্রিয় (৩০ দিন)":"Active (30d)","ঘুমন্ত (৩১–৯০)":"Sleeping (31–90)","হারানো (৯০+)":"Lost (90+)","কখনো কেনেননি":"Never bought","বাকি আছে":"Has due"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
