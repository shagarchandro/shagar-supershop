/* v254 — Role permissions: hero summary, column counts, risky badges, discount quick-picks */
(function(){
'use strict';
  const pg=(typeof _asPages!=='undefined')&&_asPages.find(x=>x.id==='rolematrix');if(!pg)return;
  const prev=pg.render;
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=n=>en()?String(n):_asBn(n);
  const own=()=>!(typeof currentStaff!=='undefined'&&currentStaff);
  const RISKY=['canDelete','canRefund','canBatchPrice','canUndo'];
  const ROLES=()=>_RM_ROLES,ACT=()=>window._RP_ACT||[];
function data(){
  const P=_rmPages(),ovp=_asLS('ss_role_over',{}),ova=_asLS('ss_role_act',{}),lim=_asLS('ss_role_lim',{});
  let vis=0,tot=0,risk=0,ch=0,nolim=0,staff=0;
  ROLES().forEach(([r])=>{
    const R=ROLE_PERMISSIONS[r]||{hideSidebarPages:[]};
    P.forEach(([id])=>{tot++;if(!R.hideSidebarPages.includes(id))vis++;});
    risk+=ACT().filter(([k])=>RISKY.includes(k)&&R[k]).length;
    ch+=Object.keys(ovp[r]||{}).length+Object.keys(ova[r]||{}).length+((lim[r]||{}).disc!=null?1:0);
    if(R.canDelete||R.canRefund)if((lim[r]||{}).disc==null)nolim++;
    staff+=(DB.staff||[]).filter(s=>s.role===r).length;
  });
  return {pct:tot?Math.round(vis/tot*100):0,risk,ch,nolim,staff,roles:ROLES().length};
}
function hero(box){
  if(box.querySelector('.rmy-hero'))return;
  const d=data(),st=d.risk>=6?'bad':d.risk>=3||d.nolim?'warn':'ok';
  const txt=st==='bad'?L('অনেক ঝুঁকিপূর্ণ অনুমতি চালু — যাচাই করুন','Many risky permissions are on — review them'):st==='warn'?L('কিছু ঝুঁকিপূর্ণ অনুমতি চালু আছে','Some risky permissions are on'):L('অনুমতিগুলো সুরক্ষিত আছে','Permissions look safe');
  const h=document.createElement('div');h.className='rmy-hero '+st;
  h.innerHTML='<div class="rmy-l"><div class="rmy-ring" style="--p:'+d.pct+'"><b data-no-i18n>'+N(d.pct)+'%</b></div><div><span class="rmy-pill">'+(own()?L('মালিক — বদলাতে পারেন','Owner — can edit'):L('শুধু দেখা যাবে','View only'))+'</span><p>'+txt+'</p><small>'+L('রোলগুলো গড়ে এতটা পেজ দেখতে পারে','Average share of pages roles can see')+'</small></div></div>'+
   '<div class="rmy-tiles"><div><small>'+L('রোল','Roles')+'</small><b data-no-i18n>'+N(d.roles)+'</b></div><div><small>'+L('স্টাফ','Staff')+'</small><b data-no-i18n>'+N(d.staff)+'</b></div><div class="'+(d.risk?'w':'')+'"><small>'+L('ঝুঁকিপূর্ণ চালু','Risky on')+'</small><b data-no-i18n>'+N(d.risk)+'</b></div><div class="'+(d.ch?'c':'')+'"><small>'+L('বদলানো','Changed')+'</small><b data-no-i18n>'+N(d.ch)+'</b></div></div>';
  box.insertBefore(h,box.firstChild);
}
function curTab(box){const on=box.querySelector('.sr-tabs button.on');return on?((on.getAttribute('onclick')||'').match(/'(\w+)'/)||[])[1]:'';}
function cols(box,tab){
  const t=box.querySelector('.rm-tbl');if(!t||t.dataset.rmy)return;t.dataset.rmy='1';
  const ths=[...t.querySelectorAll('thead th')];
  ths.forEach((th,i)=>{
    if(!i)return;
    const n=t.querySelectorAll('tbody tr').length;let on=0;
    t.querySelectorAll('tbody tr').forEach(tr=>{const c=tr.children[i]&&tr.children[i].querySelector('input[type=checkbox]');if(c&&c.checked)on++;});
    const s=document.createElement('small');s.className='rmy-cc';s.setAttribute('data-no-i18n','');s.textContent=N(on)+'/'+N(n);th.appendChild(s);
  });
  if(tab==='acts'){
    const keys=ACT().filter(([k])=>RISKY.includes(k)).map(([k,bn,e])=>L(bn,e));
    t.querySelectorAll('tbody tr').forEach((tr,i)=>{
      const a=ACT()[i];if(a&&RISKY.includes(a[0])){tr.classList.add('rmy-rk');const b=tr.querySelector('td b');if(b){const s=document.createElement('span');s.className='rmy-badge';s.textContent=L('ঝুঁকিপূর্ণ','Risky');b.after(' ',s);}}
    });
  }
}
function limits(box){
  const wrap=box.querySelector('.rp2-lim');if(!wrap||wrap.dataset.rmy)return;wrap.dataset.rmy='1';
  wrap.querySelectorAll('label').forEach(lb=>{
    const inp=lb.querySelector('input[type=number]');if(!inp)return;
    const m=(inp.getAttribute('onchange')||'').match(/rp2Lim\('([^']+)'/);if(!m)return;
    const r=m[1],cur=inp.value;
    const d=document.createElement('div');d.className='rmy-qp';
    d.innerHTML=[['',L('সীমাহীন','No limit')],['5','৫%'],['10','১০%'],['20','২০%'],['50','৫০%']].map(([v,t])=>'<button type="button" class="'+(String(cur)===v?'on':'')+'" '+(own()?'':'disabled')+' onclick="rp2Lim(\''+r+'\',\''+v+'\');asRender(\'rolematrix\')">'+t+'</button>').join('');
    lb.appendChild(d);
    if(cur===''&&(ROLE_PERMISSIONS[r]||{}).canRefund){const w=document.createElement('small');w.className='rmy-w';w.textContent='⚠️ '+L('রিফান্ড করতে পারে কিন্তু ছাড়ের সীমা নেই','Can refund but has no discount limit');lb.appendChild(w);}
  });
}
pg.render=function(box){
  const r=prev.apply(this,arguments);
  try{box.classList.add('rmy-pg');const tab=curTab(box);hero(box);cols(box,tab);limits(box);}catch(e){console.error(e);}
  return r;
};
})();
