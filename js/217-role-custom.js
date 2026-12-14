/* ══ কাস্টম রোল (v192, কোর): নিজের মতো রোল তৈরি — রোল অনুমতি পেজের সব ট্যাব ও স্টাফ ফর্মে স্বয়ংক্রিয়ভাবে আসে ══
   এটি অবশ্যই js/113 এর পরে এবং js/125 এর আগে লোড হবে, যাতে অনুমতির ভিত্তি-অবস্থায় নতুন রোলও ধরা পড়ে */
(function(){
  'use strict';
  const KEY='ss_custom_roles';
  const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[];}catch(e){return [];}};
  const clone=o=>JSON.parse(JSON.stringify(o));
  const BUILTIN=['manager','cashier','pos'];
  function register(r){
    if(!r||!r.id||BUILTIN.includes(r.id))return;
    if(!ROLE_PERMISSIONS[r.id])ROLE_PERMISSIONS[r.id]=clone(ROLE_PERMISSIONS[r.base]||ROLE_PERMISSIONS.pos);
    const e=_RM_ROLES.find(x=>x[0]===r.id);
    if(e)e[1]=r.name;else _RM_ROLES.push([r.id,r.name]);
  }
  window._crGet=get;
  window._crSet=function(list){try{localStorage.setItem(KEY,JSON.stringify(list));}catch(e){}};
  window._crInfo=id=>get().find(r=>r.id===id)||null;
  get().forEach(register);

  // রোলের নাম
  const oLabel=window.staffRoleLabel;
  if(typeof oLabel==='function')window.staffRoleLabel=function(role){
    const c=window._crInfo(role);
    return c?(c.icon||'🧩')+' '+c.name:oLabel.apply(this,arguments);
  };
  // স্টাফ ফর্মে কাস্টম রোল অপশন
  const oModal=window.openStaffModal;
  if(typeof oModal==='function')window.openStaffModal=function(id){
    const r=oModal.apply(this,arguments);
    try{
      const sel=document.getElementById('sf_role'),list=get();
      if(sel&&list.length){
        const s=id?(DB.staff||[]).find(x=>x.id===id):null;
        list.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=(c.icon||'🧩')+' '+c.name+' (কাস্টম রোল)';if(s&&s.role===c.id)o.selected=true;sel.appendChild(o);});
      }
    }catch(e){console.error(e);}
    return r;
  };
})();
