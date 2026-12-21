/* ══ ব্যাকআপ কেন্দ্র প্লাস ৪ (v279): ৩০ দিনের ব্যাকআপ ক্যালেন্ডার, পরবর্তী ব্যাকআপের তারিখ, স্ন্যাপশট বনাম বর্তমান ডেটা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const DAY=864e5;
  const ymd=t=>new Date(t).toLocaleDateString('en-CA');
  const cur=()=>({p:(DB.products||[]).length,s:(DB.sales||[]).length,o:(DB.orders||[]).length,c:(DB.custUsers||[]).length});
  const NM={p:['পণ্য','Products'],s:['বিক্রি','Sales'],o:['অর্ডার','Orders'],c:['কাস্টমার','Customers']};

  function strip(snaps){
    const hist=_asLS('ss_bk_hist',[]),f=new Set(hist.map(h=>ymd(h.t))),sn=new Set(snaps.map(s=>ymd(s.t)));
    const lastLS=localStorage.getItem('ss_last_backup');if(lastLS)f.add(ymd(lastLS));
    const days=[];for(let i=29;i>=0;i--)days.push(ymd(Date.now()-i*DAY));
    let streak=0;for(let i=days.length-1;i>=0;i--){if(f.has(days[i])||sn.has(days[i]))streak++;else break;}
    const nFile=days.filter(k=>f.has(k)).length,nSnap=days.filter(k=>sn.has(k)&&!f.has(k)).length,none=30-days.filter(k=>f.has(k)||sn.has(k)).length;
    const cells=days.map(k=>{const a=f.has(k),b=sn.has(k);const c=a?'f':b?'s':'n';const t=a?L('ফাইল ব্যাকআপ','File backup'):b?L('শুধু স্ন্যাপশট','Snapshot only'):L('ব্যাকআপ নেই','No backup');
      return `<span class="bkz-d ${c}${k===ymd(Date.now())?' now':''}" title="${k} · ${t}" aria-label="${k} ${t}">${a&&b?'<i></i>':''}</span>`;}).join('');
    const d=_bkDays(),iv=_bkInt();let nx;
    if(d===null)nx=L('এখনই ব্যাকআপ নিন','Take your first backup now');
    else if(d>=iv)nx=L(`ব্যাকআপ ${N(d-iv)} দিন পিছিয়ে`,`Backup is ${d-iv} day(s) overdue`);
    else{const dt=new Date(new Date(localStorage.getItem('ss_last_backup')).getTime()+iv*DAY);nx=L('পরবর্তী ব্যাকআপ','Next backup')+': '+dt.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short'})+(iv-d===1?L(' (কাল)',' (tomorrow)'):'');}
    return `<section class="bkz-card" aria-label="${L('শেষ ৩০ দিনের ব্যাকআপ','Last 30 days of backups')}"><div class="bkz-h"><h4>🗓️ ${L('শেষ ৩০ দিন','Last 30 days')}</h4><span class="bkz-nx ${d===null||d>=iv?'bad':''}">${nx}</span></div>
      <div class="bkz-row" role="img" aria-label="${L('৩০ দিনের ব্যাকআপ ক্যালেন্ডার','30-day backup calendar')}">${cells}</div>
      <div class="bkz-lg"><span><i class="f"></i>${L('ফাইল ব্যাকআপ','File backup')} ${N(nFile)}</span><span><i class="s"></i>${L('শুধু স্ন্যাপশট','Snapshot only')} ${N(nSnap)}</span><span><i class="n"></i>${L('কিছু নেই','Nothing')} ${N(none)}</span>${streak?`<span class="bkz-st">🔥 ${L(`টানা ${N(streak)} দিন সুরক্ষিত`,`${streak}-day streak`)}</span>`:''}</div></section>`;
  }
  function diffs(box,snaps){
    const c=cur(),map={};snaps.forEach(s=>{map[s.id]=s;});
    box.querySelectorAll('.bkx-sn').forEach(el=>{
      if(el.querySelector('.bkz-df'))return;
      const b=el.querySelector('button[onclick*="bkxRestore"]');const m=b&&b.getAttribute('onclick').match(/bkxRestore\('([^']*)'/);const s=m&&map[m[1]];if(!s||!s.c)return;
      const ch=Object.keys(NM).map(k=>{const d=(s.c[k]||0)-c[k];return d?`<span class="${d>0?'up':'dn'}" data-no-i18n>${L(NM[k][0],NM[k][1])} ${d>0?'+':'−'}${N(Math.abs(d))}</span>`:'';}).join('');
      const first=el.firstElementChild;if(!first)return;
      first.insertAdjacentHTML('beforeend',`<div class="bkz-df" title="${L('ফেরালে বর্তমান ডেটার তুলনায় যা বদলাবে','What changes vs current data if restored')}">${ch?`<small>${L('ফেরালে:','If restored:')}</small>`:''}${ch||`<span class="same">✓ ${L('বর্তমানের সাথে সংখ্যায় একই','Same counts as now')}</span>`}</div>`);
    });
  }
  const pg=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='backupcenter');
  if(pg){
    const prev=pg.render;
    pg.render=async function(box){
      await prev.apply(this,arguments);
      try{
        if(!box||box.querySelector('.bkz-card'))return;
        const snaps=window._bkx?await window._bkx.list():[];
        const act=box.querySelector('.bkx-act'),hero=box.querySelector('.bkx-hero');
        if(!hero)return;
        (act||hero).insertAdjacentHTML('afterend',strip(snaps));
        diffs(box,snaps);
      }catch(e){console.error(e);}
    };
  }
})();
