/* ══ রোল অনুমতি প্লাস ৩ (v192): কাস্টম রোল ব্যবস্থাপনা, স্টাফ-ভিত্তিক অ্যাক্সেস, গ্রুপ করা পেজ টেবিল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const pg=_asPages.find(x=>x.id==='rolematrix');if(!pg||!window._crGet)return;
  const prevRender=pg.render,prevTab=window.rpxTab;
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const ROLES=()=>_RM_ROLES,ACT=()=>window._RP_ACT||[];
  const RISKY=['canDelete','canRefund','canBatchPrice','canUndo'];
  const SENS=['settings','backupcenter','payroll','profit','activity','datahealth','cashbook','costfix','purchase','attendance','rcptdesign','invdesign','pricehist'];
  const ICONS=['🧩','📦','🚚','🧾','🛠️','🧑‍🍳','🧹','💼','🛒','📞'];
  const BUILT={manager:['💼',L('ম্যানেজার','Manager')],cashier:['🧾',L('ক্যাশিয়ার','Cashier')],pos:['🖥️',L('POS অপারেটর','POS operator')]};
  let tab3=null,collapsed=new Set(),q3='';
  const log=t=>{try{logActivity('🔐',L('রোল অনুমতি বদল','Role permission change'),t);}catch(e){}};
  const rname=r=>{const c=_crInfo(r);return c?(c.icon||'🧩')+' '+c.name:(BUILT[r]?BUILT[r][0]+' '+BUILT[r][1]:r);};
  const vis=r=>{const R=ROLE_PERMISSIONS[r];return R?_rmPages().filter(([id])=>!R.hideSidebarPages.includes(id)):[];};
  const acts=r=>ACT().filter(([k])=>!!(ROLE_PERMISSIONS[r]||{})[k]);
  const staffOf=r=>(DB.staff||[]).filter(s=>s.role===r);

  // ── রোল ব্যবস্থাপনা ──
  function mgrTab(){
    const o=own(),cust=_crGet();
    const rows=ROLES().map(([r])=>{
      const c=_crInfo(r),n=staffOf(r).length;
      return `<div class="rp3-role"><div class="rp3-ri" aria-hidden="true">${c?c.icon||'🧩':BUILT[r][0]}</div><div class="rp3-rm"><b data-no-i18n>${E(c?c.name:BUILT[r][1])}</b><small>${c?L('কাস্টম রোল','Custom role')+' · '+L('ভিত্তি','based on')+' '+E(BUILT[c.base]?BUILT[c.base][1]:c.base):L('বিল্ট-ইন রোল','Built-in role')}</small></div>
        <div class="rp3-rs"><span>👥 ${n}</span><span>📄 ${vis(r).length}/${_rmPages().length}</span><span>⚙️ ${acts(r).length}/${ACT().length}</span></div>
        <div class="rp3-ra">${c&&o?`<button class="btn btn-ghost btn-sm" onclick="rp3Rename('${r}')">✏️ ${L('নাম','Rename')}</button><button class="btn btn-ghost btn-sm" onclick="rp3Del('${r}')">🗑️</button>`:''}</div></div>`;
    }).join('');
    const form=o?`<section class="rp3-new"><h4>➕ ${L('নতুন কাস্টম রোল','New custom role')}</h4>
      <p class="pf-n">${L('যেমন "স্টোর কিপার" বা "ডেলিভারি ম্যান"। একটি রোল ভিত্তি করে শুরু করুন, তারপর পেজ/কাজ/ছাড়ের সীমা ট্যাব থেকে নিজের মতো বদলান।','e.g. "Store keeper" or "Delivery man". Start from an existing role, then tune pages/actions/discount limit in the other tabs.')}</p>
      <div class="rp3-f"><input id="rp3Name" maxlength="24" placeholder="${L('রোলের নাম','Role name')}" aria-label="${L('রোলের নাম','Role name')}">
      <select id="rp3Base" aria-label="${L('ভিত্তি রোল','Base role')}">${['pos','cashier','manager'].map(k=>`<option value="${k}">${L('শুরু','Start')}: ${E(BUILT[k][1])}</option>`).join('')}</select>
      <select id="rp3Icon" aria-label="${L('আইকন','Icon')}">${ICONS.map(i=>`<option>${i}</option>`).join('')}</select>
      <button class="btn btn-primary" onclick="rp3Add()">${L('রোল তৈরি করুন','Create role')}</button></div></section>`:`<div class="pf-warn"><b>${L('আপনি শুধু দেখতে পারছেন — শুধু মালিক বদলাতে পারেন।','View only — only the owner can change these.')}</b></div>`;
    return `<div class="rp3-roles">${rows}</div>${form}<p class="pf-n">${L('ম্যানেজার, ক্যাশিয়ার ও POS অপারেটর মুছা যায় না। কাস্টম রোলে স্টাফ থাকলে মুছতে দেওয়া হয় না। মালিকের সব অনুমতি সবসময় থাকে।','Manager, Cashier and POS operator cannot be deleted. A custom role with staff cannot be deleted. The owner always has every permission.')}</p>`;
  }
  const reloadSoon=()=>{try{sessionStorage.setItem('ss_admin_page','rolematrix');}catch(e){}setTimeout(()=>location.reload(),700);};
  window.rp3Add=function(){
    if(!own())return;
    const name=($('rp3Name').value||'').trim(),base=$('rp3Base').value,icon=$('rp3Icon').value;
    if(name.length<2){toast(L('রোলের নাম দিন (২+ অক্ষর)','Enter a role name (2+ chars)'),'warn');$('rp3Name').focus();return;}
    if(ROLES().some(([,n])=>n.toLowerCase()===name.toLowerCase())||Object.values(BUILT).some(b=>b[1].toLowerCase()===name.toLowerCase())){toast(L('এই নামে রোল আছে','A role with this name exists'),'warn');return;}
    if(_crGet().length>=8){toast(L('সর্বোচ্চ ৮টি কাস্টম রোল','Max 8 custom roles'),'warn');return;}
    const id='cr_'+Date.now().toString(36);
    const l=_crGet();l.push({id,name,base,icon});_crSet(l);
    log(name+' → '+L('নতুন রোল','new role'));
    toast(L('✅ রোল তৈরি হয়েছে — পেজ রিলোড হচ্ছে…','✅ Role created — reloading…'),'success');reloadSoon();
  };
  window.rp3Rename=function(id){
    const c=_crInfo(id);if(!c||!own())return;
    openModal('✏️ '+L('রোলের নাম বদলান','Rename role'),`<div class="form-group"><label>${L('নতুন নাম','New name')}</label><input id="rp3Rn" maxlength="24" value="${E(c.name)}"></div>`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বাতিল','Cancel')}</button><button class="btn btn-primary" onclick="rp3RenameGo('${id}')">💾 ${L('সেভ','Save')}</button>`);
    setTimeout(()=>{const i=$('rp3Rn');if(i){i.focus();i.select();}},50);
  };
  window.rp3RenameGo=function(id){
    const v=($('rp3Rn').value||'').trim();if(v.length<2){toast(L('২+ অক্ষর দিন','Enter 2+ chars'),'warn');return;}
    if(ROLES().some(([r,n])=>r!==id&&n.toLowerCase()===v.toLowerCase())){toast(L('এই নামে রোল আছে','A role with this name exists'),'warn');return;}
    const l=_crGet(),c=l.find(x=>x.id===id);if(!c)return;c.name=v;_crSet(l);
    const e=ROLES().find(x=>x[0]===id);if(e)e[1]=v;
    log(id+' → '+v);closeModal();asRender('rolematrix');
  };
  window.rp3Del=function(id){
    const c=_crInfo(id);if(!c||!own())return;
    const n=staffOf(id).length;
    if(n){toast(L(`এই রোলে ${n} জন স্টাফ আছে — আগে তাদের রোল বদলান`,`${n} staff use this role — change their role first`),'warn');return;}
    confirm2(L(`"${c.name}" রোলটি মুছবেন?`,`Delete role "${c.name}"?`),()=>{
      _crSet(_crGet().filter(x=>x.id!==id));
      ['ss_role_over','ss_role_act','ss_role_lim'].forEach(k=>{const o=_asLS(k,{});delete o[id];_asSv(k,o);});
      log(c.name+' → '+L('মুছে ফেলা','deleted'));
      toast(L('রোল মুছে ফেলা হয়েছে — পেজ রিলোড হচ্ছে…','Role deleted — reloading…'),'success');reloadSoon();
    },L('হ্যাঁ, মুছুন','Yes, delete'),'btn-danger');
  };

  // ── স্টাফ-ভিত্তিক অ্যাক্সেস ──
  window.rp3SetRole=function(id,role,sel){
    const s=(DB.staff||[]).find(x=>x.id===id);if(!s||!own()||s.role===role)return;
    confirm2(L(`${s.name}-এর রোল "${rname(role).replace(/^\S+\s/,'')}" করবেন?`,`Change ${s.name}'s role?`),()=>{
      const old=s.role;s.role=role;save(KEYS.staff,DB.staff);log(s.name+': '+old+' → '+role);
      try{if(typeof renderStaffTable==='function')renderStaffTable();}catch(e){}
      toast(L('রোল বদলানো হয়েছে (পরের লগইনে প্রযোজ্য)','Role changed (applies on next login)'),'success');asRender('rolematrix');
    },L('হ্যাঁ, বদলান','Yes, change'),'btn-primary');
    if(sel)sel.value=s.role;
  };
  function stfTab(){
    const o=own(),list=DB.staff||[],tot=_rmPages().length;
    const opt=cur=>ROLES().map(([r])=>`<option value="${r}" ${r===cur?'selected':''}>${E(rname(r))}</option>`).join('');
    const rows=list.map(s=>{
      const R=ROLE_PERMISSIONS[s.role],ok=!!R,v=ok?vis(s.role).length:0,a=ok?acts(s.role):[],risk=a.filter(([k])=>RISKY.includes(k)).length,lim=(_asLS('ss_role_lim',{})[s.role]||{}).disc;
      return `<div class="rp3-st ${s.active===false?'off':''}"><div class="rp3-sa" aria-hidden="true">${E(s.avatar||'👤')}</div>
        <div class="rp3-sn"><b data-no-i18n>${E(s.name)}</b><small data-no-i18n>${E(s.username)}${s.active===false?' · '+L('নিষ্ক্রিয়','inactive'):''}</small></div>
        <select ${o?'':'disabled'} aria-label="${L('রোল','Role')}" onchange="rp3SetRole('${s.id}',this.value,this)">${ok?'':`<option selected>${E(s.role)}</option>`}${opt(s.role)}</select>
        <div class="rp3-ss"><span>📄 ${v}/${tot}</span><span>⚙️ ${a.length}/${ACT().length}</span><span>🏷️ ${lim!=null?lim+'%':'∞'}</span>${risk?`<span class="rk">⚠️ ${risk}</span>`:''}</div>
        <details class="rp3-sd"><summary>${L('কী করতে পারে','Access')}</summary><div class="rp3-ch">${a.length?a.map(([k,bn,e])=>`<span class="${RISKY.includes(k)?'rk':''}">${L(bn,e)}</span>`).join(''):`<em>${L('কোনো বিশেষ কাজ নয়','No special actions')}</em>`}</div></details></div>`;
    }).join('');
    return `<div class="rp3-own"><div class="rp3-sa" aria-hidden="true">👑</div><div><b>${L('মালিক','Owner')}</b><small>${L('সব পেজ ও সব কাজের অনুমতি — বদলানো যায় না','Every page and action — cannot be changed')}</small></div></div>
      ${list.length?`<div class="rp3-stl">${rows}</div>`:`<p class="pf-n">${L('এখনো কোনো স্টাফ নেই। স্টাফ পেজ থেকে যোগ করুন।','No staff yet. Add them from the Staff page.')}</p>`}
      <p class="pf-n">${L('রোল বদলালে স্টাফের পরের লগইন থেকে নতুন অনুমতি চলে।','A role change applies from the staff member\'s next login.')}</p>`;
  }

  // ── পেজ টেবিল: গ্রুপ, সুইচ, সংবেদনশীল চিহ্ন ──
  function groupMap(){
    const m={},order=[];
    document.querySelectorAll('#sidebar .sidebar-section:not(.sbp-sec)').forEach(sec=>{
      const lb=sec.querySelector('.sidebar-label');if(!lb)return;
      let name='';for(const n of lb.childNodes){if(n.nodeType===3&&n.textContent.trim()){name=n.textContent.trim();break;}}
      name=name||lb.textContent.replace(/\d+$/,'').trim();
      sec.querySelectorAll('.sidebar-item').forEach(b=>{const x=(b.getAttribute('onclick')||'').match(/showPage\('(\w+)'/);if(x)m[x[1]]=name;});
      if(!order.includes(name))order.push(name);
    });
    return {m,order};
  }
  window.rp3Fold=function(g){if(collapsed.has(g))collapsed.delete(g);else collapsed.add(g);asRender('rolematrix');};
  window.rp3Grp=function(role,g,on){
    if(!own())return;
    const {m}=groupMap(),ov=_asLS('ss_role_over',{});(ov[role]=ov[role]||{});
    _rmPages().filter(([id])=>(m[id]||L('অন্যান্য','Other'))===g).forEach(([id])=>{
      const baseShow=!(_rmBase[role]||[]).includes(id),want=on?'show':'hide';
      if(want===(baseShow?'show':'hide'))delete ov[role][id];else ov[role][id]=want;
    });
    _asSv('ss_role_over',ov);rmApply();log(role+' → '+g+(on?' ✔':' ✖'));asRender('rolematrix');
  };
  function groupPages(box){
    const tb=box.querySelector('.rm-tbl tbody');if(!tb)return;
    const rows=[...tb.querySelectorAll('tr')].filter(r=>r.querySelector('input[type=checkbox]'));
    if(!rows.length)return;
    const {m,order}=groupMap(),O=L('অন্যান্য','Other'),buckets={};
    const searching=!!(box.querySelector('#rp2q')||{}).value;
    rows.forEach(r=>{
      const mm=(r.querySelector('input').getAttribute('onchange')||'').match(/rmSet\('(\w+)','(\w+)'/);const id=mm?mm[2]:'';
      const g=m[id]||O;(buckets[g]=buckets[g]||[]).push([r,id]);
      if(SENS.includes(id)){const b=r.querySelector('td b');if(b)b.insertAdjacentHTML('afterend',` <span class="rp3-s" title="${L('সংবেদনশীল পেজ','Sensitive page')}">🔒</span>`);}
      r.classList.add('rp3-r');
    });
    const gs=[...order,O].filter(g=>buckets[g]);const o=own();
    const allIds=_rmPages();
    tb.innerHTML='';
    gs.forEach(g=>{
      const items=buckets[g],full=allIds.filter(([id])=>(m[id]||O)===g).length,fold=collapsed.has(g)&&!searching;
      const tr=document.createElement('tr');tr.className='rp3-g';
      tr.innerHTML=`<td><button type="button" class="rp3-gb" aria-expanded="${!fold}" onclick="rp3Fold(this.dataset.g)" data-g="${E(g)}"><i>${fold?'▸':'▾'}</i> <b>${E(g)}</b> <small>${full}</small></button></td>`+
        ROLES().map(([r])=>{const k=allIds.filter(([id])=>(m[id]||O)===g&&!ROLE_PERMISSIONS[r].hideSidebarPages.includes(id)).length;
          return `<td data-l="${E(_RM_ROLES.find(x=>x[0]===r)[1])}"><button type="button" class="rp3-pill ${k===full?'all':k?'part':'none'}" ${o?'':'disabled'} onclick="rp3Grp('${r}',this.dataset.g,${k===full?'false':'true'})" data-g="${E(g)}" title="${k===full?L('সব বন্ধ করুন','Turn all off'):L('সব চালু করুন','Turn all on')}">${k}/${full}</button></td>`;}).join('');
      tb.appendChild(tr);
      items.forEach(([r])=>{if(fold)r.hidden=true;tb.appendChild(r);});
    });
  }

  // ── ট্যাব ও রেন্ডার ──
  const TABS=()=>[['sum',L('সারাংশ','Overview')],['pages',L('পেজ অনুমতি','Page access')],['acts',L('কাজের অনুমতি','Actions')],['lim',L('ছাড়ের সীমা','Discount limit')],['pre',L('প্রিসেট','Presets')],['cmp',L('তুলনা','Compare')],['mgr',L('রোল','Roles')],['stf',L('স্টাফ','Staff')],['log',L('ইতিহাস','History')]];
  window.rp3Tab=function(t){
    if(t==='mgr'||t==='stf'){tab3=t;asRender('rolematrix');}
    else{tab3=null;prevTab(t);}
  };
  pg.render=function(box){
    if(tab3){box.innerHTML=asTabs(TABS(),tab3,'rp3Tab')+`<div class="rpx-body">${tab3==='mgr'?mgrTab():stfTab()}</div>`;return;}
    prevRender(box);
    const old=box.querySelector('.sr-tabs'),on=old&&old.querySelector('button.on'),cur=on?((on.getAttribute('onclick')||'').match(/'(\w+)'/)||[])[1]:'pages';
    if(old)old.outerHTML=asTabs(TABS(),cur,'rp3Tab');
    if(cur==='pages')groupPages(box);
  };
  setTimeout(asInit,800);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"রোল":"Roles","স্টাফ":"Staff"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
