/* ══ রোল অনুমতি প্লাস ২ (v116): সারাংশ কার্ড, প্রিসেট, রোল তুলনা, ঝুঁকিপূর্ণ চিহ্ন, ইমপোর্ট/এক্সপোর্ট, পরিবর্তনের ইতিহাস ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const pg=_asPages.find(x=>x.id==='rolematrix');if(!pg)return;
  const oldRender=pg.render,oldTab=window.rp2Tab;
  let mine=null,cmpA='manager',cmpB='cashier';
  const ROLES=()=>_RM_ROLES,ACT=()=>window._RP_ACT||[];
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const RISKY=['canDelete','canRefund','canBatchPrice','canUndo'];
  const loc=t=>new Date(t).toLocaleString(en()?'en-GB':'bn-BD');
  const rl=r=>(ROLES().find(x=>x[0]===r)||[r,r])[1];

  // ── ইতিহাস (activity log ছোট হলেও থাকে) ──
  const HK='ss_role_hist';
  const ol=window.logActivity;
  window.logActivity=function(icon,title,detail){
    const r=ol.apply(this,arguments);
    try{if(icon==='🔐'&&/রোল অনুমতি|Role permission/i.test(String(title))){const h=_asLS(HK,[]);h.unshift({t:Date.now(),by:(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner'),d:String(detail||'')});_asSv(HK,h.slice(0,80));}}catch(e){}
    return r;
  };

  // ── তথ্য ──
  const pages=()=>_rmPages();
  const vis=r=>{const R=ROLE_PERMISSIONS[r];return R?pages().filter(([id])=>!R.hideSidebarPages.includes(id)):[];};
  const allowed=r=>ACT().filter(([k])=>!!(ROLE_PERMISSIONS[r]||{})[k]);
  const dlim=r=>(_asLS('ss_role_lim',{})[r]||{}).disc;
  const ring=(p,c)=>`<svg class="rpx-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(2*Math.PI*18).toFixed(1)}" stroke-dashoffset="${(2*Math.PI*18*(1-p/100)).toFixed(1)}" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${p}%</text></svg>`;
  function level(r){const pp=pages().length||1,pv=vis(r).length/pp,aa=allowed(r).length/(ACT().length||1),risk=allowed(r).filter(([k])=>RISKY.includes(k)).length;const sc=Math.round((pv*0.6+aa*0.4)*100);return {sc,risk,txt:risk>=3||sc>75?L('অনেক খোলা','Very open'):sc>40?L('মাঝারি','Moderate'):L('সীমিত','Restricted'),cls:risk>=3||sc>75?'hi':sc>40?'md':'lo'};}

  // ── সারাংশ ──
  function sumTab(){
    return `<div class="rpx-cards">${ROLES().map(([r,l])=>{const v=vis(r),a=allowed(r),lv=level(r),lm=dlim(r),pp=pages().length;
      return `<section class="rpx-c ${lv.cls}"><header>${ring(Math.round(v.length/(pp||1)*100),lv.cls==='hi'?'var(--danger,#d92d20)':lv.cls==='md'?'var(--warning,#e08a00)':'var(--adm,#0a7d43)')}<div><h4>${E(l)}</h4><span class="rpx-tag">${lv.txt}</span></div></header>
        <dl><div><dt>${L('দেখতে পারে','Sees')}</dt><dd>${v.length}/${pp} ${L('পেজ','pages')}</dd></div><div><dt>${L('কাজের অনুমতি','Actions')}</dt><dd>${a.length}/${ACT().length}</dd></div><div><dt>${L('সর্বোচ্চ ছাড়','Max discount')}</dt><dd>${lm!=null?lm+'%':'∞'}</dd></div></dl>
        ${lv.risk?`<p class="rpx-risk">⚠️ ${L(`${lv.risk}টি ঝুঁকিপূর্ণ অনুমতি চালু`,`${lv.risk} risky permission(s) on`)}</p>`:`<p class="rpx-okp">✅ ${L('ঝুঁকিপূর্ণ অনুমতি কম','Few risky permissions')}</p>`}
        <details><summary>${L('কী কী পারে','What it can do')}</summary><div class="rpx-chips">${a.length?a.map(([k,bn,e])=>`<span class="${RISKY.includes(k)?'rk':''}">${L(bn,e)}</span>`).join(''):`<em>${L('কোনো বিশেষ কাজ নয়','No special actions')}</em>`}</div></details></section>`;}).join('')}</div>
      <p class="pf-n">${L('মালিকের সব অনুমতি আছে এবং তা বদলানো যায় না।','The owner always has every permission and it cannot be changed.')}</p>`;
  }

  // ── প্রিসেট ──
  function setActs(r,fn){const ov=_asLS('ss_role_act',{});(ov[r]=ov[r]||{});const R=ROLE_PERMISSIONS[r];ACT().forEach(([k])=>{const v=fn(k);if(v===null){delete ov[r][k];}else{ov[r][k]=v;}});_asSv('ss_role_act',ov);ACT().forEach(([k])=>{if(R&&ov[r]&&k in ov[r])R[k]=ov[r][k];});}
  window.rpxPreset=function(r,mode){
    if(!own()){toast(L('শুধু মালিক বদলাতে পারেন','Only the owner can change this'),'warn');return;}
    confirm2(L(`"${rl(r)}" রোলে প্রিসেট প্রয়োগ করবেন?`,`Apply preset to "${rl(r)}"?`),()=>{
      const ovp=_asLS('ss_role_over',{});
      if(mode==='reset'){delete ovp[r];_asSv('ss_role_over',ovp);const oa=_asLS('ss_role_act',{});delete oa[r];_asSv('ss_role_act',oa);const ol2=_asLS('ss_role_lim',{});delete ol2[r];_asSv('ss_role_lim',ol2);rmApply();try{location.reload();}catch(e){}return;}
      ovp[r]={};const keep=id=>/pos|dashboard|home/i.test(id);
      pages().forEach(([id])=>{if(id==='rolematrix')return;const baseShow=!(_rmBase[r]||[]).includes(id);const want=mode==='open'?true:keep(id);if(want!==baseShow)ovp[r][id]=want?'show':'hide';});
      _asSv('ss_role_over',ovp);
      setActs(r,k=>mode==='open'?(k==='canDelete'?false:true):false);
      const ol2=_asLS('ss_role_lim',{});(ol2[r]=ol2[r]||{});ol2[r].disc=mode==='open'?20:5;_asSv('ss_role_lim',ol2);
      rmApply();try{logActivity('🔐','রোল অনুমতি বদল',r+' → preset '+mode);}catch(e){}
      toast(L('প্রিসেট প্রয়োগ হয়েছে','Preset applied'),'success');asRender('rolematrix');
    },L('হ্যাঁ, প্রয়োগ করুন','Yes, apply'),'btn-primary');
  };
  function preTab(){
    return `<p class="pf-n">${L('এক ক্লিকে একটি রোলের পেজ, কাজ ও ছাড়ের সীমা একসাথে বসান। পরে আলাদাভাবে বদলানো যাবে।','Set a role\'s pages, actions and discount limit in one go. You can fine-tune later.')}</p>
    ${ROLES().map(([r,l])=>`<div class="rpx-pre"><h4>${E(l)}</h4><div class="rpx-pbs"><button class="rpx-pb" onclick="rpxPreset('${r}','strict')" ${own()?'':'disabled'}><span>🔒</span><b>${L('কঠোর','Strict')}</b><small>${L('শুধু POS ও ড্যাশবোর্ড, কোনো বিশেষ কাজ নয়, ছাড় ৫%','POS & dashboard only, no special actions, 5% discount')}</small></button><button class="rpx-pb" onclick="rpxPreset('${r}','open')" ${own()?'':'disabled'}><span>🔓</span><b>${L('খোলা','Open')}</b><small>${L('সব পেজ, মোছা ছাড়া সব কাজ, ছাড় ২০%','All pages, all actions except delete, 20% discount')}</small></button><button class="rpx-pb" onclick="rpxPreset('${r}','reset')" ${own()?'':'disabled'}><span>↺</span><b>${L('ডিফল্ট','Default')}</b><small>${L('এই রোলের সব বদল মুছে ডিফল্টে ফেরান (পেজ রিলোড হবে)','Clear all changes for this role (reloads the page)')}</small></button></div></div>`).join('')}`;
  }

  // ── তুলনা ──
  window.rpxCmp=function(which,v){if(which==='a')cmpA=v;else cmpB=v;asRender('rolematrix');};
  function cmpTab(){
    const sel=(w,c)=>`<select onchange="rpxCmp('${w}',this.value)" aria-label="${L('রোল','Role')}">${ROLES().map(([r,l])=>`<option value="${r}" ${r===c?'selected':''}>${E(l)}</option>`).join('')}</select>`;
    const rowsP=pages().filter(([id])=>{const A=ROLE_PERMISSIONS[cmpA],B=ROLE_PERMISSIONS[cmpB];return A&&B&&A.hideSidebarPages.includes(id)!==B.hideSidebarPages.includes(id);}).map(([id,l])=>{const a=!ROLE_PERMISSIONS[cmpA].hideSidebarPages.includes(id);return `<tr><td>${E(l)}</td><td>${a?'✅':'—'}</td><td>${a?'—':'✅'}</td></tr>`;});
    const rowsA=ACT().filter(([k])=>!!(ROLE_PERMISSIONS[cmpA]||{})[k]!==!!(ROLE_PERMISSIONS[cmpB]||{})[k]).map(([k,bn,e])=>{const a=!!ROLE_PERMISSIONS[cmpA][k];return `<tr><td>${RISKY.includes(k)?'⚠️ ':''}${L(bn,e)}</td><td>${a?'✅':'—'}</td><td>${a?'—':'✅'}</td></tr>`;});
    const tbl=(t,r)=>`<h4 class="st-h">${t}</h4>${r.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th></th><th>${E(rl(cmpA))}</th><th>${E(rl(cmpB))}</th></tr></thead><tbody>${r.join('')}</tbody></table></div>`:`<p class="pf-n">${L('কোনো পার্থক্য নেই','No differences')}</p>`}`;
    return `<div class="rpx-cmp">${sel('a',cmpA)}<span>⇄</span>${sel('b',cmpB)}</div>`+tbl(L('পেজ — যেখানে আলাদা','Pages that differ'),rowsP)+tbl(L('কাজ — যেখানে আলাদা','Actions that differ'),rowsA);
  }

  // ── ইতিহাস ও ব্যাকআপ ──
  window.rpxExp=function(){_saveBlob(new Blob([JSON.stringify({type:'ss_role_perm',over:_asLS('ss_role_over',{}),act:_asLS('ss_role_act',{}),lim:_asLS('ss_role_lim',{})},null,1)],{type:'application/json'}),'role-permissions.json');};
  window.rpxImp=function(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f||!own())return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(j.type!=='ss_role_perm')throw 0;confirm2(L('বর্তমান রোল অনুমতি ফাইলের সেটিং দিয়ে প্রতিস্থাপন করবেন?','Replace current role permissions with this file?'),()=>{_asSv('ss_role_over',j.over||{});_asSv('ss_role_act',j.act||{});_asSv('ss_role_lim',j.lim||{});toast(L('ইমপোর্ট হয়েছে — রিলোড হচ্ছে','Imported — reloading'),'success');setTimeout(()=>location.reload(),900);},L('হ্যাঁ','Yes'),'btn-warn');}catch(e){toast(L('ফাইলটি সঠিক নয়','Invalid file'),'error');}};r.readAsText(f);};
  window.rpxHistClr=function(){confirm2(L('ইতিহাস মুছবেন?','Clear the history?'),()=>{_asSv(HK,[]);asRender('rolematrix');},L('হ্যাঁ','Yes'),'btn-danger');};
  function logTab(){
    const h=_asLS(HK,[]);
    return `<div class="rc-btns"><button class="btn btn-ghost btn-sm" onclick="rpxExp()">📤 ${L('সেটিং এক্সপোর্ট','Export settings')}</button>${own()?`<label class="btn btn-ghost btn-sm" style="cursor:pointer">📥 ${L('ইমপোর্ট','Import')}<input type="file" accept=".json" hidden onchange="rpxImp(this)"></label>`:''}${h.length&&own()?`<button class="btn btn-ghost btn-sm" onclick="rpxHistClr()">🗑️ ${L('ইতিহাস মুছুন','Clear history')}</button>`:''}</div>
    <h4 class="st-h">${L('পরিবর্তনের ইতিহাস','Change history')}</h4>${h.length?`<div class="rpx-tl">${h.slice(0,40).map(x=>`<div><i></i><div><b>${E(x.d)}</b><small>${loc(x.t)} · ${E(x.by)}</small></div></div>`).join('')}</div>`:`<p class="pf-n">${L('এখনো কোনো পরিবর্তন হয়নি।','No changes yet.')}</p>`}`;
  }

  // ── ট্যাব বার ও রেন্ডার ──
  const TABS=()=>[['sum',L('সারাংশ','Overview')],['pages',L('পেজ অনুমতি','Page access')],['acts',L('কাজের অনুমতি','Actions')],['lim',L('ছাড়ের সীমা','Discount limit')],['pre',L('প্রিসেট','Presets')],['cmp',L('তুলনা','Compare')],['log',L('ইতিহাস','History')]];
  const MINE=['sum','pre','cmp','log'];
  window.rpxTab=function(t){if(MINE.includes(t)){mine=t;asRender('rolematrix');}else{mine=null;oldTab(t);}};
  pg.render=function(box){
    if(mine===null&&!window._rpxSeen){window._rpxSeen=1;mine='sum';}
    if(mine){box.innerHTML=asTabs(TABS(),mine,'rpxTab')+`<div class="rpx-body">${mine==='sum'?sumTab():mine==='pre'?preTab():mine==='cmp'?cmpTab():logTab()}</div>`;return;}
    oldRender(box);
    const old=box.querySelector('.sr-tabs');if(old){const on=old.querySelector('button.on'),cur=on?(on.getAttribute('onclick').match(/'(\w+)'/)||[])[1]:'pages';old.outerHTML=asTabs(TABS(),cur,'rpxTab');}
  };
  setTimeout(asInit,700);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"সারাংশ":"Overview","প্রিসেট":"Presets","তুলনা":"Compare","ইতিহাস":"History"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
