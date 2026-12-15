/* ══ ♻️ রিসাইকেল বিন প্লাস (v208): মোছার সাথে সাথে "ফিরিয়ে আনুন" স্ন্যাকবার, একসাথে একাধিক বাছাই, বিস্তারিত দেখা, দিন-ভিত্তিক গ্রুপ, মেয়াদ বার, সাইডবার ব্যাজ, রাখার মেয়াদ ঠিক করা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const R=()=>window._rb;
  const S={f:'',q:'',sort:'new',sel:new Set()};
  const DAY=864e5;

  /* ── সাইডবার ব্যাজ ── */
  function badge(){
    try{const b=document.querySelector('[data-label="রিসাইকেল বিন"]');if(!b||!R())return;const n=R().ld().length;let s=b.querySelector('.rb-bd');
      if(!n){if(s)s.remove();return;}if(!s){s=document.createElement('span');s.className='rb-bd';b.appendChild(s);}s.textContent=n>99?'99+':String(n);}catch(e){}
  }
  setInterval(badge,2500);setTimeout(badge,800);

  /* ── মোছার পরপরই স্ন্যাকবার (৮ সেকেন্ড, ফেরানো যায়) ── */
  let snack=null,snackT=null;
  function closeSnack(){clearTimeout(snackT);if(snack){const s=snack;snack=null;s.classList.add('out');setTimeout(()=>s.remove(),300);}}
  window.rbSnackUndo=function(id){closeSnack();rbRestore(id);};
  window._rbNew=function(rec){
    closeSnack();badge();
    const c=R().C[rec.items[0].c],more=rec.items.length>1?` +${N(rec.items.length-1)}`:'';
    const el=document.createElement('div');el.className='rb-snack';el.setAttribute('role','status');
    el.innerHTML=`<span class="rb-sic" aria-hidden="true">${c.ic}</span><span class="rb-st"><b data-no-i18n>${E(c.lab(rec.items[0].d)||L(c.bn,c.en))}${more}</b><small>${L('রিসাইকেল বিনে গেছে','Moved to Recycle Bin')}</small></span><button type="button" class="rb-undo" onclick="rbSnackUndo('${E(rec.id)}')">↩️ ${L('ফিরিয়ে আনুন','Undo')}</button><button type="button" class="rb-x" aria-label="${L('বন্ধ','Close')}" onclick="this.parentNode.classList.add('out')">✕</button><i class="rb-sbar"></i>`;
    document.body.appendChild(el);snack=el;snackT=setTimeout(closeSnack,8000);
  };

  /* ── বিস্তারিত দেখা ── */
  window.rbView=function(id){
    const r=R().ld().find(x=>x.id===id);if(!r)return;
    const val=v=>v==null||v===''?'—':typeof v==='object'?JSON.stringify(v).slice(0,160):String(v).slice(0,160);
    const body=r.items.map(it=>{const c=R().C[it.c];
      const rows=Object.entries(it.d&&typeof it.d==='object'?it.d:{value:it.d}).filter(([k])=>!/^(img|image|photo|pic)/i.test(k)).slice(0,24).map(([k,v])=>`<tr><th data-no-i18n>${E(k)}</th><td data-no-i18n>${E(val(v))}</td></tr>`).join('');
      return `<div class="rb-vh">${c.ic} <b>${L(c.bn,c.en)}</b></div><table class="rb-vt">${rows}</table>`;}).join('');
    openModal(L('বিস্তারিত','Details'),`<p class="rb-vm" data-no-i18n>${L('মুছেছেন','Deleted by')}: ${E(r.by||'—')} · ${new Date(r.t).toLocaleString(en()?'en-GB':'bn-BD')}</p>${body}`,
      `<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-success" onclick="closeModal();rbRestore('${E(id)}')">♻️ ${L('ফেরান','Restore')}</button>`);
  };

  /* ── একাধিক বাছাই ── */
  window.rbSel=function(id,on){on?S.sel.add(id):S.sel.delete(id);draw();};
  window.rbSelAll=function(on){const ids=visible().map(r=>r.id);ids.forEach(i=>on?S.sel.add(i):S.sel.delete(i));draw();};
  window.rbRestoreSel=function(){
    if(!R().own()&&!(typeof canDo==='function'&&canDo('canDelete'))){toast(L('⛔ ফেরানোর অনুমতি নেই','⛔ No permission'),'warn');return;}
    const ids=[...S.sel];if(!ids.length)return;let n=0;ids.forEach(i=>{try{n+=rbRestore(i,true)||0;}catch(e){console.error(e);}});S.sel.clear();
    toast(L(`✅ ${N(ids.length)}টি এন্ট্রি ফিরেছে (${N(n)}টি জিনিস)`,`✅ ${ids.length} entries restored (${n} items)`),'success');badge();draw();
  };
  window.rbPurgeSel=function(){
    const ids=[...S.sel];if(!ids.length)return;
    confirm2(L(`বাছাই করা ${N(ids.length)}টি এন্ট্রি চিরতরে মুছবেন? আর ফেরানো যাবে না।`,`Delete ${ids.length} selected entries forever? This cannot be undone.`),()=>{R().sv(R().ld().filter(r=>!S.sel.has(r.id)));S.sel.clear();toast(L('চিরতরে মুছে গেছে','Deleted forever'),'warn');badge();draw();});
  };
  window.rbRestoreAll=function(){
    const all=R().ld();if(!all.length)return;
    confirm2(L(`বিনের সব ${N(all.length)}টি এন্ট্রি ফিরিয়ে আনবেন?`,`Restore all ${all.length} bin entries?`),()=>{let n=0;all.forEach(r=>{try{n+=rbRestore(r.id,true)||0;}catch(e){}});S.sel.clear();toast(L(`✅ সব ফিরেছে (${N(n)}টি জিনিস)`,`✅ All restored (${n} items)`),'success');badge();draw();},L('সব ফেরান','Restore all'),'btn-success');
  };
  window.rbDays=function(v){try{localStorage.setItem('ss_rb_days',String(v));}catch(e){}R().sv(R().ld());toast(L(`✅ এখন থেকে ${N(v)} দিন রাখা হবে`,`✅ Items are kept for ${v} days`),'success');badge();draw();};
  window.rbF=function(v){S.f=S.f===v?'':v;draw();};
  window.rbQ=function(v){S.q=v;draw(true);};
  window.rbSort=function(v){S.sort=v;draw();};

  const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?L('এইমাত্র','just now'):m<60?L(`${N(m)} মিনিট আগে`,`${m} min ago`):m<1440?L(`${N(Math.floor(m/60))} ঘণ্টা আগে`,`${Math.floor(m/60)} h ago`):L(`${N(Math.floor(m/1440))} দিন আগে`,`${Math.floor(m/1440)} d ago`);};
  function visible(){
    const q=S.q.trim().toLowerCase();let a=R().ld().filter(r=>(!S.f||(r.items[0]&&r.items[0].c===S.f))&&(!q||(R().title(r)+' '+(r.by||'')).toLowerCase().includes(q)));
    if(S.sort==='old')a=a.slice().reverse();else if(S.sort==='type')a=a.slice().sort((x,y)=>x.items[0].c.localeCompare(y.items[0].c)||y.t-x.t);
    return a;
  }
  function group(t){const d0=new Date();d0.setHours(0,0,0,0);const d=d0.getTime();return t>=d?L('আজ','Today'):t>=d-DAY?L('গতকাল','Yesterday'):t>=d-6*DAY?L('এই সপ্তাহ','This week'):L('আরও আগে','Earlier');}
  let host=null;
  function draw(keepFocus){if(host)render(host,keepFocus);}
  function render(el,keepFocus){
    host=el;const RB=R(),C=RB.C,days=RB.days();let all=RB.ld();
    const list=visible(),kinds={};all.forEach(r=>{const k=r.items[0]&&r.items[0].c;if(k)kinds[k]=(kinds[k]||0)+1;});
    [...S.sel].forEach(i=>{if(!all.find(r=>r.id===i))S.sel.delete(i);});
    const soon=all.filter(r=>Math.ceil((r.t+days*DAY-Date.now())/DAY)<=3).length,selN=S.sel.size,allSel=list.length&&list.every(r=>S.sel.has(r.id));
    let lastG='';
    el.innerHTML=`<div class="rb">
      ${asCards([[L('বিনে আছে','In bin'),N(all.length),all.length?'warn':''],[L('শিগগির মুছে যাবে','Expiring soon'),N(soon),soon?'bad':''],[L('সবচেয়ে পুরোনো','Oldest'),all.length?ago(all[all.length-1].t):'—','']])}
      <div class="rb-keep"><span>${L('মোছা জিনিস রাখা হবে','Keep deleted items for')}</span><select onchange="rbDays(this.value)" aria-label="${L('রাখার মেয়াদ','Retention')}">${[7,15,30,60,90].map(v=>`<option value="${v}" ${v===days?'selected':''}>${N(v)} ${L('দিন','days')}</option>`).join('')}</select>${RB.own()&&all.length?`<button type="button" class="btn btn-ghost btn-sm" onclick="rbRestoreAll()">♻️ ${L('সব ফেরান','Restore all')}</button><button type="button" class="btn btn-danger btn-sm" onclick="rbEmpty()">🗑️ ${L('বিন খালি করুন','Empty bin')}</button>`:''}</div>
      <p class="rb-n">${L('ভুলে মুছে ফেললে এখান থেকে ফেরান। মেয়াদ শেষে নিজে থেকে চিরতরে মুছে যায়। পুরো ব্যাকআপ/রিস্টোর বা রিসেট এখানে আসে না।','Accidentally deleted items can be restored here. They are removed automatically after the retention period. Full backup restore or reset does not use the bin.')}</p>
      <div class="rb-bar"><input id="rbQ" type="search" placeholder="${L('নাম, ধরন বা কে মুছেছে খুঁজুন…','Search name, type or who deleted…')}" value="${E(S.q)}" oninput="rbQ(this.value)" aria-label="${L('খুঁজুন','Search')}">
        <select onchange="rbSort(this.value)" aria-label="${L('সাজান','Sort')}"><option value="new" ${S.sort==='new'?'selected':''}>${L('নতুন আগে','Newest first')}</option><option value="old" ${S.sort==='old'?'selected':''}>${L('পুরোনো আগে','Oldest first')}</option><option value="type" ${S.sort==='type'?'selected':''}>${L('ধরন অনুযায়ী','By type')}</option></select></div>
      <div class="ac-chips">${Object.keys(kinds).map(k=>`<button type="button" class="${S.f===k?'on':''}" aria-pressed="${S.f===k}" onclick="rbF('${k}')">${C[k].ic} ${L(C[k].bn,C[k].en)} ${N(kinds[k])}</button>`).join('')}</div>
      ${list.length?`<div class="rb-sel"><label><input type="checkbox" ${allSel?'checked':''} onchange="rbSelAll(this.checked)"> ${L('সব বাছুন','Select all')}</label>${selN?`<span class="rb-sn">${L(N(selN)+'টি বাছাই',selN+' selected')}</span><button type="button" class="btn btn-success btn-sm" onclick="rbRestoreSel()">♻️ ${L('ফেরান','Restore')}</button><button type="button" class="btn btn-danger btn-sm" onclick="rbPurgeSel()">🗑️ ${L('মুছুন','Delete')}</button>`:''}</div>`:''}
      ${list.length?list.map(r=>{const m=r.items[0],c=C[m.c],left=Math.max(0,Math.ceil((r.t+days*DAY-Date.now())/DAY)),pct=Math.max(0,Math.min(100,left/days*100)),g=S.sort==='new'||S.sort==='old'?group(r.t):'';
        const head=g&&g!==lastG?`<div class="rb-g">${g}</div>`:'';lastG=g||lastG;
        const more=r.items.length>1?r.items.slice(1,4).map(i=>`${C[i.c].ic} ${L(C[i.c].bn,C[i.c].en)}: ${E(C[i.c].lab(i.d)||'—')}`).join(' · ')+(r.items.length>4?` …+${N(r.items.length-4)}`:''):'';
        return head+`<div class="rb-r ${S.sel.has(r.id)?'sel':''} ${left<=3?'warn':''}"><input type="checkbox" class="rb-cb" ${S.sel.has(r.id)?'checked':''} onchange="rbSel('${E(r.id)}',this.checked)" aria-label="${L('বাছুন','Select')}"><span class="rb-ic" aria-hidden="true">${c.ic}</span><div class="rb-m" onclick="rbView('${E(r.id)}')" tabindex="0" role="button" onkeydown="if(event.key==='Enter')rbView('${E(r.id)}')"><b data-no-i18n>${E(c.lab(m.d)||'—')}</b><small data-no-i18n>${L(c.bn,c.en)} · ${ago(r.t)}${r.by?' · '+E(r.by):''}</small>${more?`<small data-no-i18n>${more}</small>`:''}<span class="rb-life" title="${L(`আর ${left} দিন`,`${left} d left`)}"><i style="width:${pct}%"></i></span><small class="rb-left">${left<=0?L('আজই মুছে যাবে','Removed today'):L(`আর ${N(left)} দিন থাকবে`,`${left} d left`)}</small></div>
        <button type="button" class="btn btn-success btn-sm" onclick="rbRestore('${E(r.id)}')">♻️<span class="hide-xs"> ${L('ফেরান','Restore')}</span></button>${RB.own()?`<button type="button" class="btn btn-ghost btn-sm" onclick="rbPurge('${E(r.id)}')" aria-label="${L('চিরতরে মুছুন','Delete forever')}" title="${L('চিরতরে মুছুন','Delete forever')}">🗑️</button>`:''}</div>`;}).join('')
      :`<div class="rb-e"><div class="rb-big" aria-hidden="true">${all.length?'🔍':'✨'}</div>${all.length?L('কিছু পাওয়া যায়নি','Nothing found'):L('বিন খালি — মুছে ফেলা কিছু নেই','The bin is empty — nothing deleted')}</div>`}
    </div>`;
    if(keepFocus){const i=$('rbQ');if(i){i.focus();i.setSelectionRange(S.q.length,S.q.length);}}
    badge();
  }
  /* পেজের render বদলানো */
  function hook(){const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='recyclebin');if(!p)return false;p.render=render;return true;}
  if(!hook()){let k=0;const t=setInterval(()=>{if(hook()||++k>40)clearInterval(t);},250);}
  /* মোছার পর নতুন UI আঁকা */
  ['rbPurge','rbEmpty'].forEach(n=>{const o=window[n];window[n]=function(){const r=o.apply(this,arguments);setTimeout(()=>{badge();draw();},50);return r;};});
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"রিসাইকেল বিন":"Recycle Bin"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
