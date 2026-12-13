// ══════════════════════════════════════
//  ✏️ কাস্টমার সম্পাদনা v177: গোছানো ফর্ম, ফোন যাচাই/ডুপ্লিকেট চেক, ট্যাগ, নোট, সীমার শর্টকাট,
//     ফোন বদলালে নোট/পয়েন্ট/ট্যাগ/জন্মদিন স্থানান্তর, পরিবর্তনের সারাংশ
// ══════════════════════════════════════
(function(){
  const L=(b,e)=>window.LANG==='en'?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const LS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
  const SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const TAGS=['পাইকারি','ক্রেডিট','সতর্ক','বন্ধু/পরিচিত','ডেলিভারি'];
  const TAGS_EN={'পাইকারি':'Wholesale','ক্রেডিট':'Credit','সতর্ক':'Careful','বন্ধু/পরিচিত':'Friend','ডেলিভারি':'Delivery'};
  const normPh=p=>String(p||'').replace(/[\s\-+()]/g,'').replace(/^88(?=01)/,'');
  const phOK=p=>!p||/^01[3-9]\d{8}$/.test(normPh(p));
  let st={idx:-1,tags:new Set(),orig:null};
  function noteOf(c){try{return getCustNote(c.phone,c.name)||'';}catch(e){return '';}}
  function tagKey(c){return c.key||c.phone||c.name;}
  function readTags(c){try{const t=(typeof _cz!=='undefined'&&_cz.tags)?_cz.tags:LS('ss_cust_tags',{});const v=t[tagKey(c)];return new Set(Array.isArray(v)?v:(v?[v]:[]));}catch(e){return new Set();}}
  const g=id=>{const x=document.getElementById(id);return x?x.value:'';};

  window.editCustomer=function(idx){
    const c=(window._custList||[])[idx];
    if(!c){toast(L('তথ্য পাওয়া যায়নি','Not found'),'danger');return;}
    const bday=(()=>{try{return getCustBirthday(c.phone,c.name)||'';}catch(e){return '';}})();
    const lim=(DB.settings.custCreditLimits||{})[c.phone]||0;
    st={idx,tags:readTags(c),orig:{name:c.name,phone:c.phone||'',email:c.email||'',addr:c.addr||'',bday,lim:lim||'',note:noteOf(c),tags:[...readTags(c)].sort().join('|')}};
    const last=c.last?String(c.last).slice(0,10):'—';
    openModal(L('✏️ কাস্টমার সম্পাদনা','✏️ Edit customer'),`
    <div class="ce7">
      <div class="ce7-h"><span class="ce7-av" aria-hidden="true" data-no-i18n>${E((c.name||'?').trim().charAt(0).toUpperCase())}</span>
        <div class="ce7-hi"><b data-no-i18n>${E(c.name)}</b><small data-no-i18n>${E(c.phone||L('ফোন নেই','No phone'))}${c.userId?' · '+L('রেজিস্টার্ড','Registered'):''}</small></div>
        <div class="ce7-st"><div><b>${c.orders}</b><small>${L('অর্ডার','Orders')}</small></div><div><b data-no-i18n>${fmt(c.spent)}</b><small>${L('মোট খরচ','Spent')}</small></div><div><b data-no-i18n>${E(last)}</b><small>${L('শেষ অর্ডার','Last')}</small></div></div>
      </div>
      <fieldset class="ce7-f"><legend>${L('মূল তথ্য','Basics')}</legend>
        <div class="ce7-g">
          <div class="form-group"><label for="ec_name">${L('নাম *','Name *')}</label><input id="ec_name" value="${E(c.name)}" oninput="ce7Chk()" autocomplete="off"></div>
          <div class="form-group"><label for="ec_phone">${L('ফোন','Phone')}</label><input id="ec_phone" type="tel" inputmode="tel" value="${E(c.phone||'')}" oninput="ce7Chk()" placeholder="01XXXXXXXXX" autocomplete="off"><small id="ce7_ph" class="ce7-hint"></small></div>
          <div class="form-group"><label for="ec_email">${L('ইমেইল','Email')}</label><input id="ec_email" type="email" value="${E(c.email||'')}" oninput="ce7Chk()" autocomplete="off"><small id="ce7_em" class="ce7-hint"></small></div>
          <div class="form-group"><label for="ec_bday">${L('🎂 জন্মদিন','🎂 Birthday')}</label><input id="ec_bday" type="date" value="${E(bday)}" oninput="ce7Chk()"></div>
        </div>
        <div class="form-group"><label for="ec_addr">${L('ঠিকানা','Address')}</label><input id="ec_addr" value="${E(c.addr||'')}" oninput="ce7Chk()" autocomplete="off"></div>
      </fieldset>
      <fieldset class="ce7-f"><legend>${L('বাকি ও ট্যাগ','Credit & tags')}</legend>
        <div class="form-group"><label for="ec_credit">${L('💳 বাকি রাখার সীমা (৳) — ০ মানে সীমাহীন','💳 Credit limit (৳) — 0 = unlimited')}</label>
          <input id="ec_credit" type="number" min="0" inputmode="numeric" value="${lim||''}" placeholder="5000" oninput="ce7Chk()">
          <div class="ce7-q">${[0,2000,5000,10000,20000].map(v=>`<button type="button" onclick="ce7Lim(${v})">${v?'৳'+v:L('সীমাহীন','No limit')}</button>`).join('')}</div></div>
        <div class="form-group"><label>${L('🏷️ ট্যাগ','🏷️ Tags')}</label>
          <div class="ce7-tags" id="ce7_tags">${TAGS.map(t=>`<button type="button" class="${st.tags.has(t)?'on':''}" data-t="${E(t)}" aria-pressed="${st.tags.has(t)}" onclick="ce7Tag(this)">${L(t,TAGS_EN[t])}</button>`).join('')}</div></div>
        <div class="form-group"><label for="ec_note">${L('💬 অভ্যন্তরীণ নোট','💬 Internal note')}</label><textarea id="ec_note" rows="2" maxlength="300" oninput="ce7Chk()" placeholder="${L('যেমন: শুক্রবার ডেলিভারি পছন্দ করেন','e.g. prefers Friday delivery')}">${E(noteOf(c))}</textarea></div>
      </fieldset>
      ${c.userId?`<fieldset class="ce7-f"><legend>${L('অ্যাকাউন্ট','Account')}</legend><div class="form-group"><label for="ec_pass">${L('নতুন পাসওয়ার্ড (ঐচ্ছিক, কমপক্ষে ৬)','New password (optional, min 6)')}</label>
        <div class="pass-wrap"><input id="ec_pass" type="password" autocomplete="new-password" oninput="ce7Chk()" placeholder="${L('পরিবর্তন না করলে খালি রাখুন','Leave empty to keep')}"><button class="pass-eye" type="button" onclick="togglePass('ec_pass',this)">👁️</button></div><small id="ce7_pw" class="ce7-hint"></small></div></fieldset>`:''}
      <div class="ce7-sum" id="ce7_sum" aria-live="polite"></div>
    </div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button>
     ${c.phone?`<a class="btn btn-ghost" href="tel:${E(c.phone)}">📞</a>`:''}
     <button class="btn btn-primary" id="ce7_save" onclick="saveCustomerEdit(${idx})">💾 ${L('সেভ করুন','Save')}</button>`);
    setTimeout(()=>{ce7Chk();const n=document.getElementById('ec_name');if(n)n.focus();},60);
  };
  function changes(){
    const o=st.orig,r=[];if(!o) return r;
    if(g('ec_name').trim()!==o.name) r.push(L('নাম','name'));
    if(g('ec_phone').trim()!==o.phone) r.push(L('ফোন','phone'));
    if(g('ec_email').trim()!==o.email) r.push(L('ইমেইল','email'));
    if(g('ec_addr').trim()!==o.addr) r.push(L('ঠিকানা','address'));
    if(g('ec_bday')!==o.bday) r.push(L('জন্মদিন','birthday'));
    if(String(g('ec_credit')||'')!==String(o.lim)) r.push(L('বাকির সীমা','credit limit'));
    if(g('ec_note').trim()!==o.note) r.push(L('নোট','note'));
    if([...st.tags].sort().join('|')!==o.tags) r.push(L('ট্যাগ','tags'));
    if(g('ec_pass')) r.push(L('পাসওয়ার্ড','password'));
    return r;
  }
  function dupPhone(c,ph){
    const n=normPh(ph);if(!n) return null;
    return (window._custList||[]).find((x,i)=>i!==st.idx&&normPh(x.phone)===n&&x.key!==c.key)||null;
  }
  function validate(){
    const c=(window._custList||[])[st.idx];if(!c) return {ok:false};
    let ok=true;const ph=g('ec_phone').trim(),em=g('ec_email').trim(),pw=g('ec_pass');
    const set=(id,msg,bad)=>{const e=document.getElementById(id);if(e){e.textContent=msg;e.className='ce7-hint'+(bad?' bad':(msg?' ok':''));}};
    if(!g('ec_name').trim()) ok=false;
    if(ph&&!phOK(ph)){set('ce7_ph',L('সঠিক মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)','Enter a valid mobile number'),true);ok=false;}
    else{const d=dupPhone(c,ph);if(d){set('ce7_ph',L('এই নম্বর আগে থেকেই আছে: ','Already used by: ')+d.name,true);ok=false;}else set('ce7_ph',ph?'✓':'',false);}
    if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){set('ce7_em',L('ইমেইল ঠিক নয়','Invalid email'),true);ok=false;}else set('ce7_em','',false);
    if(pw&&pw.length<6){set('ce7_pw',L('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর','Min 6 characters'),true);ok=false;}else set('ce7_pw','',false);
    const cr=g('ec_credit');if(cr!==''&&(+cr<0||isNaN(+cr))) ok=false;
    return {ok};
  }
  window.ce7Chk=function(){
    const v=validate(),ch=changes(),s=document.getElementById('ce7_sum'),b=document.getElementById('ce7_save');
    if(s) s.textContent=ch.length?L('পরিবর্তন: ','Changed: ')+ch.join(', '):L('কোনো পরিবর্তন নেই','No changes');
    if(s) s.className='ce7-sum'+(ch.length?' on':'');
    if(b) b.disabled=!v.ok;
  };
  window.ce7Lim=function(v){const e=document.getElementById('ec_credit');if(e){e.value=v||'';ce7Chk();}};
  window.ce7Tag=function(btn){const t=btn.dataset.t;if(st.tags.has(t))st.tags.delete(t);else st.tags.add(t);btn.classList.toggle('on',st.tags.has(t));btn.setAttribute('aria-pressed',st.tags.has(t));ce7Chk();};

  function moveKey(obj,from,to){if(from&&to&&from!==to&&obj&&Object.prototype.hasOwnProperty.call(obj,from)){if(!(to in obj))obj[to]=obj[from];delete obj[from];return true;}return false;}

  window.saveCustomerEdit=function(idx){
    const c=(window._custList||[])[idx];
    if(!c){closeModal();return;}
    if(!validate().ok){toast(L('ফর্মের সমস্যাগুলো ঠিক করুন','Fix the form errors first'),'warn');return;}
    const name=g('ec_name').trim()||c.name,phone=g('ec_phone').trim(),email=g('ec_email').trim(),addr=g('ec_addr').trim(),bday=g('ec_bday'),limit=parseFloat(g('ec_credit'))||0,note=g('ec_note').trim();
    const oldPhone=c.phone||'',oldKey=c.key,newKey=phone||name,oldBdKey=oldPhone||c.name;
    const ch=changes();
    // ফোন বদলালে আগের তথ্য নতুন কী-তে সরানো
    if(phone!==oldPhone){
      try{
        const L2=DB.settings.custCreditLimits||{};moveKey(L2,oldPhone,phone);DB.settings.custCreditLimits=L2;
        if(DB.loyalty&&DB.loyalty.points&&moveKey(DB.loyalty.points,oldPhone,phone)) save(KEYS.loyalty,DB.loyalty);
        const bd=LS('ss_cust_birthdays',{});if(moveKey(bd,oldBdKey,phone||name))SV('ss_cust_birthdays',bd);
        const nt=LS('ss_cust_notes',{});if(moveKey(nt,oldBdKey,phone||name))SV('ss_cust_notes',nt);
      }catch(e){console.error(e);}
    }
    try{saveCustBirthday(phone,name,bday);}catch(e){console.error(e);}
    if(!DB.settings.custCreditLimits) DB.settings.custCreditLimits={};
    if(phone){if(limit>0)DB.settings.custCreditLimits[phone]=limit;else delete DB.settings.custCreditLimits[phone];}
    save(KEYS.settings,DB.settings);
    // নোট
    try{
      const cu=c.userId?DB.custUsers.find(x=>x.id===c.userId):DB.custUsers.find(u=>u.phone===phone);
      if(cu) cu.note=note;
      else{const nt=LS('ss_cust_notes',{});if(note)nt[phone||name]=note;else delete nt[phone||name];SV('ss_cust_notes',nt);}
    }catch(e){console.error(e);}
    // ট্যাগ
    try{
      const tg=(typeof _cz!=='undefined'&&_cz.tags)?_cz.tags:LS('ss_cust_tags',{});
      const old=tg[oldKey];delete tg[oldKey];
      if(st.tags.size) tg[newKey]=[...st.tags];
      if(typeof _czSaveTags==='function'&&tg===_cz.tags) _czSaveTags();else SV('ss_cust_tags',tg);
    }catch(e){console.error(e);}
    // রেজিস্টার্ড ইউজার
    if(c.userId){
      const u=DB.custUsers.find(x=>x.id===c.userId);
      if(u){u.name=name;u.phone=phone;u.email=email;u.addr=addr;if(g('ec_pass').length>=6)u.password=g('ec_pass');save(KEYS.custUsers,DB.custUsers);}
    }
    // অর্ডার/বিক্রি
    [...DB.orders,...DB.sales].forEach(o=>{
      if((o.custPhone||o.custName)===oldKey||(o.custName===c.name&&o.custPhone===c.phone)){o.custName=name;o.custPhone=phone;}
    });
    save(KEYS.orders,DB.orders);save(KEYS.sales,DB.sales);
    try{logActivity('✏️',L('কাস্টমার সম্পাদনা','Customer edited'),`${name}${ch.length?' — '+ch.join(', '):''}`);}catch(e){}
    closeModal();renderCustomers();
    toast(L('কাস্টমার তথ্য আপডেট হয়েছে ✅','Customer updated ✅'));
    try{realtimeUpdate();}catch(e){}
  };
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&document.querySelector('.ce7')){const b=document.getElementById('ce7_save');if(b&&!b.disabled){e.preventDefault();b.click();}}
  });
})();
