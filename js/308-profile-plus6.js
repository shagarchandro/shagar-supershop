/* v285: স্টোরফ্রন্ট "আমার প্রোফাইল" — ছবি আপলোড, লগআউট বাটন, যোগাযোগ পছন্দ (prefix pfz-) */
(function(){
'use strict';
  const en=()=>window.LANG==='en';
  const L=(b,e)=>en()?e:b;
  function persist(){
    try{
      if(!currentCust)return;
      const i=DB.custUsers.findIndex(u=>u.id===currentCust.id);
      if(i>=0)DB.custUsers[i]=currentCust;
      save(KEYS.custUsers,DB.custUsers);
    }catch(e){console.error(e);}
  }
  function resize(file,cb){
    const fr=new FileReader();
    fr.onerror=()=>cb(null);
    fr.onload=()=>{
      const im=new Image();
      im.onerror=()=>cb(null);
      im.onload=()=>{
        const S=160,c=document.createElement('canvas');c.width=c.height=S;
        const x=c.getContext('2d'),m=Math.min(im.width,im.height);
        x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);
        cb(c.toDataURL('image/jpeg',.82));
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(file);
  }
  function paintAvatar(av){
    if(!av||!currentCust)return;
    if(currentCust.avatar){
      av.textContent='';
      const im=document.createElement('img');im.src=currentCust.avatar;im.alt='';
      av.appendChild(im);av.classList.add('pfz-has');
    }else{
      av.classList.remove('pfz-has');
      if(av.querySelector('img'))av.textContent=((currentCust.name||'?').trim()[0]||'?');
    }
  }
  function enhance(){
    const b=document.getElementById('modalBody');
    if(!b||!currentCust||!b.querySelector('.pfx')||b.querySelector('.pfz-tools'))return;
    const hero=b.querySelector('.pfx-hero'),av=hero&&hero.querySelector('.pfx-av');
    if(!av)return;
    const modal=b.closest('.modal');if(modal)modal.classList.add('pfz-modal');
    av.removeAttribute('aria-hidden');av.classList.add('pfz-av');av.setAttribute('role','button');av.tabIndex=0;
    av.title=L('ছবি পরিবর্তন করুন','Change photo');
    const cam=document.createElement('i');cam.className='pfz-cam';cam.textContent='📷';cam.setAttribute('data-no-i18n','');
    av.appendChild(cam);
    const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;
    hero.appendChild(inp);
    paintAvatar(av);av.appendChild(cam);
    const pick=()=>inp.click();
    av.onclick=pick;
    av.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}};
    inp.onchange=()=>{
      const f=inp.files&&inp.files[0];inp.value='';
      if(!f)return;
      if(!/^image\//.test(f.type)){toast(L('শুধু ছবি দিন','Please choose an image'),'warn');return;}
      resize(f,d=>{
        if(!d){toast(L('ছবিটি পড়া যায়নি','Could not read the image'),'error');return;}
        currentCust.avatar=d;persist();paintAvatar(av);av.appendChild(cam);syncRm();
        toast(L('প্রোফাইল ছবি আপডেট হয়েছে ✅','Profile photo updated ✅'));
      });
    };
    // টুলবার: ছবি সরান + লগআউট
    const tools=document.createElement('div');tools.className='pfz-tools';tools.dataset.mfy='all';
    tools.innerHTML='<button type="button" class="pfz-b" data-a="photo">📷 '+L('ছবি দিন','Add photo')+'</button>'
      +'<button type="button" class="pfz-b" data-a="rm" hidden>🗑️ '+L('ছবি সরান','Remove photo')+'</button>'
      +'<button type="button" class="pfz-b pfz-out" data-a="out">🚪 '+L('লগআউট','Log out')+'</button>';
    hero.after(tools);
    const rm=tools.querySelector('[data-a="rm"]'),ph=tools.querySelector('[data-a="photo"]');
    function syncRm(){rm.hidden=!currentCust.avatar;ph.textContent=currentCust.avatar?'📷 '+L('ছবি বদলান','Change photo'):'📷 '+L('ছবি দিন','Add photo');}
    syncRm();
    tools.onclick=e=>{
      const x=e.target.closest('button');if(!x)return;
      if(x.dataset.a==='photo')pick();
      else if(x.dataset.a==='rm'){delete currentCust.avatar;persist();paintAvatar(av);av.appendChild(cam);syncRm();toast(L('ছবি সরানো হয়েছে','Photo removed'));}
      else if(x.dataset.a==='out'){closeModal();doCustLogout();}
    };
    // যোগাযোগ পছন্দ (আমার তথ্য ট্যাবে)
    const P=currentCust.prefs||{};
    const rows=[['ord',L('অর্ডার আপডেট (SMS/WhatsApp)','Order updates (SMS/WhatsApp)'),true],['bday',L('জন্মদিনের বিশেষ অফার','Birthday offers'),true],['dl',L('নতুন ডিল ও ছাড়ের খবর','New deals & discounts'),false]];
    const card=document.createElement('div');card.className='pfz-pref';card.dataset.mfy='info';
    card.innerHTML='<b>🔔 '+L('যোগাযোগ পছন্দ','Contact preferences')+'</b>'+rows.map(([k,t,d])=>{
      const on=P[k]===undefined?d:!!P[k];
      return '<label class="pfz-row"><span>'+t+'</span><input type="checkbox" data-k="'+k+'"'+(on?' checked':'')+'><u></u></label>';
    }).join('');
    card.onchange=e=>{
      const c=e.target.closest('input[data-k]');if(!c)return;
      currentCust.prefs=Object.assign({},currentCust.prefs,{[c.dataset.k]:c.checked});
      persist();toast(L('পছন্দ সংরক্ষিত ✅','Preference saved ✅'));
    };
    const anchor=b.querySelector('label.au-chk');
    if(anchor)anchor.after(card);else b.appendChild(card);
  }
  const o=window.showMyProfile;
  if(typeof o==='function'){
    window.showMyProfile=function(){
      const r=o.apply(this,arguments);
      try{enhance();}catch(e){console.error(e);}
      setTimeout(()=>{try{enhance();}catch(e){console.error(e);}},60);
      return r;
    };
  }
})();
