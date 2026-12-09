/* ══ রোল অনুমতি প্লাস (v98): কাজের অনুমতি, ছাড়ের সীমা, সার্চ ও দ্রুত বাল্ক ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const ACT=[['canDelete','মুছতে পারবে (পণ্য, অর্ডার, বিক্রি)','Can delete (products, orders, sales)'],['canRefund','রিফান্ড / রিটার্ন করতে পারবে','Can refund / return'],['canEditProduct','পণ্য যোগ ও সম্পাদনা','Add and edit products'],['canBatchPrice','একসাথে দাম বদলাতে পারবে','Bulk price change'],['canGRN','GRN / স্টক যোগ','GRN / add stock'],['canCashFloat','ক্যাশ ফ্লোট','Cash float'],['canFlashSale','ফ্ল্যাশ সেল','Flash sale'],['canUndo','ভুল বিল Undo','Undo wrong bill']];
  const ROLES=()=>_RM_ROLES;window._RP_ACT=ACT;
  let base=null,tab='pages',q='';
  function snap(){if(base)return;base={};ROLES().forEach(([r])=>{const R=ROLE_PERMISSIONS[r]||{};base[r]={};ACT.forEach(([k])=>base[r][k]=!!R[k]);});}
  function apply(){
    try{snap();const ov=_asLS('ss_role_act',{});
      ROLES().forEach(([r])=>{const R=ROLE_PERMISSIONS[r];if(!R)return;ACT.forEach(([k])=>{R[k]=(ov[r]&&k in ov[r])?!!ov[r][k]:base[r][k];});});
    }catch(e){console.error(e);}
  }
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const log=t=>{try{logActivity('🔐',L('রোল অনুমতি বদল','Role permission change'),t);}catch(e){}};
  window.rp2Tab=function(t){tab=t;asRender('rolematrix');};
  window.rp2Q=function(v){q=v.toLowerCase();asRender('rolematrix');setTimeout(()=>{const i=$('rp2q');if(i){i.focus();i.setSelectionRange(v.length,v.length);}},0);};
  window.rp2Act=function(r,k,v){if(!own())return;snap();const ov=_asLS('ss_role_act',{});(ov[r]=ov[r]||{});if(v===base[r][k])delete ov[r][k];else ov[r][k]=v;_asSv('ss_role_act',ov);apply();log(r+' → '+k+': '+(v?'on':'off'));asRender('rolematrix');};
  window.rp2Lim=function(r,v){if(!own())return;const n=v===''?null:Math.max(0,Math.min(100,+v||0));const o=_asLS('ss_role_lim',{});(o[r]=o[r]||{});if(n===null)delete o[r].disc;else o[r].disc=n;_asSv('ss_role_lim',o);log(r+' → '+L('ছাড় সীমা','discount limit')+': '+(n===null?'∞':n+'%'));toast(L('সেভ হয়েছে','Saved'),'success');};
  window.rp2Bulk=function(r,mode){
    if(!own())return;const ov=_asLS('ss_role_over',{});
    if(mode==='reset'){delete ov[r];}
    else{ov[r]={};_rmPages().forEach(([id])=>{if(id==='rolematrix')return;const baseShow=!(_rmBase[r]||[]).includes(id);const want=mode==='all';if(want!==baseShow)ov[r][id]=want?'show':'hide';});}
    _asSv('ss_role_over',ov);rmApply();log(r+' → '+mode);asRender('rolematrix');
  };
  window.rp2ResetAct=function(){if(!own())return;confirm2(L('কাজের অনুমতি ও ছাড়ের সীমা আগের মতো করবেন?','Reset action permissions and discount limits?'),()=>{_asSv('ss_role_act',{});_asSv('ss_role_lim',{});apply();asRender('rolematrix');toast(L('আগের অবস্থায় ফেরানো হয়েছে','Restored'),'success');},L('হ্যাঁ, ফেরান','Yes, reset'),'btn-warn');};

  function render(box){
    rmApply();apply();const o=own(),ovp=_asLS('ss_role_over',{}),ova=_asLS('ss_role_act',{}),lim=_asLS('ss_role_lim',{});
    const nPage=ROLES().reduce((a,[r])=>a+Object.keys(ovp[r]||{}).length,0),nAct=ROLES().reduce((a,[r])=>a+Object.keys(ova[r]||{}).length,0),nLim=ROLES().reduce((a,[r])=>a+((lim[r]||{}).disc!=null?1:0),0);
    let h=`<div class="toolbar">${asTabs([['pages',L('পেজ অনুমতি','Page access')],['acts',L('কাজের অনুমতি','Actions')],['lim',L('ছাড়ের সীমা','Discount limit')]],tab,'rp2Tab')}<div class="spacer"></div>${o?`<button class="btn btn-ghost btn-sm" onclick="rmReset()">↺ ${L('পেজ রিসেট','Reset pages')}</button><button class="btn btn-ghost btn-sm" onclick="rp2ResetAct()">↺ ${L('কাজ/সীমা রিসেট','Reset actions/limits')}</button>`:''}</div>`;
    h+=asCards([[L('বদলানো পেজ অনুমতি','Page changes'),_asBn(nPage),nPage?'warn':''],[L('বদলানো কাজের অনুমতি','Action changes'),_asBn(nAct),nAct?'warn':''],[L('ছাড়ের সীমা সেট','Limits set'),_asBn(nLim)]]);
    if(!o)h+=`<div class="pf-warn"><b>${L('আপনি শুধু দেখতে পারছেন — শুধু মালিক বদলাতে পারেন।','View only — only the owner can change these.')}</b></div>`;
    if(tab==='pages'){
      const P=_rmPages().filter(([id,l])=>!q||l.toLowerCase().includes(q)||id.includes(q));
      h+=`<div class="rp2-top"><input id="rp2q" type="search" placeholder="${L('🔍 পেজ খুঁজুন','🔍 Find page')}" aria-label="${L('পেজ খুঁজুন','Find page')}" value="${_asE(q)}" oninput="rp2Q(this.value)">${o?ROLES().map(([r,rl])=>`<span class="rp2-bk"><b>${rl}</b><button class="btn btn-ghost btn-sm" onclick="rp2Bulk('${r}','all')">${L('সব দিন','All')}</button><button class="btn btn-ghost btn-sm" onclick="rp2Bulk('${r}','none')">${L('সব বন্ধ','None')}</button><button class="btn btn-ghost btn-sm" onclick="rp2Bulk('${r}','reset')">↺</button></span>`).join(''):''}</div>
      <div class="pf-warn">🔐 ${L('টিক দেওয়া মানে ওই রোলের স্টাফ পেজটি দেখতে পারবে।','A tick means staff in that role can see the page.')}</div>
      <div class="table-wrap"><table class="as-tbl rm-tbl"><thead><tr><th>${L('পেজ','Page')}</th>${ROLES().map(([,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${P.length?P.map(([id,l])=>`<tr><td data-l=""><b>${_asE(l)}</b></td>${ROLES().map(([r,rl])=>{const R=ROLE_PERMISSIONS[r],show=R&&!R.hideSidebarPages.includes(id),ch=(ovp[r]||{})[id]?' rm-ch':'';return `<td data-l="${rl}" class="${ch}"><input type="checkbox" ${show?'checked':''} ${o?'':'disabled'} onchange="rmSet('${r}','${id}',this.checked)" aria-label="${_asE(l)} — ${rl}"></td>`;}).join('')}</tr>`).join(''):`<tr><td colspan="4" style="text-align:center;padding:18px;color:var(--text2)">${L('কিছু পাওয়া যায়নি','Nothing found')}</td></tr>`}</tbody></table></div>`;
    }else if(tab==='acts'){
      h+=`<div class="pf-warn">⚙️ ${L('এগুলো পেজ দেখার বাইরে নির্দিষ্ট কাজের অনুমতি। বন্ধ করলে ওই রোলের স্টাফের কাছে বোতামটি লুকাবে বা চাপলে বাধা দেবে।','Permissions for specific actions beyond page access. When off, the button is hidden or blocked for that role.')}</div>
      <div class="table-wrap"><table class="as-tbl rm-tbl"><thead><tr><th>${L('কাজ','Action')}</th>${ROLES().map(([,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${ACT.map(([k,bn,e])=>`<tr><td data-l=""><b>${L(bn,e)}</b></td>${ROLES().map(([r,rl])=>{const on=!!(ROLE_PERMISSIONS[r]||{})[k],ch=(ova[r]||{})[k]!==undefined?' rm-ch':'';return `<td data-l="${rl}" class="${ch}"><input type="checkbox" ${on?'checked':''} ${o?'':'disabled'} onchange="rp2Act('${r}','${k}',this.checked)" aria-label="${L(bn,e)} — ${rl}"></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;
    }else{
      h+=`<div class="pf-warn">🏷️ ${L('বিলে এর বেশি শতাংশ ছাড় দিলে ওই রোলের স্টাফ বিল করতে পারবে না। ফাঁকা মানে সীমাহীন। মালিকের জন্য কোনো সীমা নেই।','Staff in the role cannot bill a discount above this percentage. Blank means no limit. The owner has no limit.')}</div>
      <div class="rp2-lim">${ROLES().map(([r,rl])=>`<label><b>${rl}</b><span><input type="number" min="0" max="100" step="1" inputmode="numeric" value="${(lim[r]||{}).disc!=null?lim[r].disc:''}" placeholder="∞" ${o?'':'disabled'} onchange="rp2Lim('${r}',this.value)" aria-label="${rl} — ${L('সর্বোচ্চ ছাড় %','max discount %')}"> %</span></label>`).join('')}</div>`;
    }
    box.innerHTML=h;
  }
  // রেন্ডার বদলানো
  const reg=(typeof _asPages!=='undefined'&&_asPages.find(x=>x.id==='rolematrix'));if(reg)reg.render=render;
  // ছাড়ের সীমা প্রয়োগ
  const ob=window._buildSale;
  if(typeof ob==='function')window._buildSale=function(){
    const s=ob.apply(this,arguments);
    try{
      if(s&&typeof currentStaff!=='undefined'&&currentStaff){
        const lim=(_asLS('ss_role_lim',{})[currentStaff.role]||{}).disc;
        const sub=+s.subtotal||0,d=+s.discount||0;
        if(lim!=null&&sub>0&&d/sub*100>lim+0.01){toast(L(`⛔ আপনি সর্বোচ্চ ${lim}% ছাড় দিতে পারবেন`,`⛔ You can give at most ${lim}% discount`),'warn');return null;}
      }
    }catch(e){console.error(e);}
    return s;
  };
  apply();setTimeout(apply,2700);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"পেজ অনুমতি":"Page access","কাজের অনুমতি":"Actions","ছাড়ের সীমা":"Discount limit"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
