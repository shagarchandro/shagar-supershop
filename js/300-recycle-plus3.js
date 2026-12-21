/* ══ ♻️ রিসাইকেল বিন প্লাস৩ (v277): মেয়াদ-শেষ ফিল্টার, কে মুছেছে ফিল্টার, ৩০টি করে দেখান, CSV লগ, শুধু দেখানো সারি বাছাই ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const E=s=>_esc(String(s==null?'':s));
  const DAY=864e5,STEP=30;
  const X={exp:false,by:'',lim:STEP,sig:''};
  const RB=()=>window._rb;
  const rid=r=>{const cb=r.querySelector('.rb-cb');const m=cb&&(cb.getAttribute('onchange')||'').match(/rbSel\('([^']*)'/);return m?m[1].replace(/&#39;/g,"'"):null;};
  const left=r=>Math.ceil((r.t+RB().days()*DAY-Date.now())/DAY);

  function apply(el){
    const rb=el&&el.querySelector('.rb');if(!rb||!RB())return;
    const all=RB().ld(),map={};all.forEach(r=>{map[r.id]=r;});
    const users=[...new Set(all.map(r=>r.by||'').filter(Boolean))];
    if(X.by&&!users.includes(X.by))X.by='';
    const soon=all.filter(r=>left(r)<=3).length;
    if(X.exp&&!soon)X.exp=false;
    const sig=[X.exp,X.by,document.getElementById('rbQ')&&document.getElementById('rbQ').value].join('|');
    if(sig!==X.sig){if(X.sig)X.lim=STEP;X.sig=sig;}
    /* টুলবার */
    rb.querySelectorAll('.rby-bar').forEach(x=>x.remove());
    const anchor=rb.querySelector('.ac-chips');
    if(anchor&&all.length){
      const bar=document.createElement('div');bar.className='rby-bar';
      bar.innerHTML=`<button type="button" class="rby-chip ${X.exp?'on':''}" ${soon?'':'disabled'} aria-pressed="${X.exp}" onclick="rbyExp()">⏳ ${L('শিগগির মেয়াদ শেষ','Expiring soon')} <b>${N(soon)}</b></button>`+
        (users.length>1?`<select aria-label="${L('কে মুছেছে','Deleted by')}" onchange="rbyBy(this.value)"><option value="">👤 ${L('সবাই','Everyone')}</option>${users.map(u=>`<option value="${E(u)}" ${X.by===u?'selected':''} data-no-i18n>${E(u)}</option>`).join('')}</select>`:'')+
        `<button type="button" class="rby-chip rby-ex" onclick="rbyCsv()">⬇️ ${L('লগ CSV','Log CSV')}</button>`;
      anchor.insertAdjacentElement('afterend',bar);
    }
    /* ফিল্টার + সীমা */
    let shown=0,matched=0,total=0;const rows=[...rb.querySelectorAll('.rb-r')];
    rows.forEach(r=>{const rec=map[rid(r)];total++;let ok=true;
      if(rec){if(X.exp&&left(rec)>3)ok=false;if(X.by&&(rec.by||'')!==X.by)ok=false;}
      if(!ok){r.style.display='none';r.dataset.rbyH='1';return;}
      matched++;if(matched>X.lim){r.style.display='none';r.dataset.rbyH='1';return;}
      r.style.display='';delete r.dataset.rbyH;shown++;
    });
    /* খালি গ্রুপ হেডার লুকান */
    const kids=[...rb.children];
    kids.forEach((k,i)=>{if(!k.classList.contains('rb-g'))return;let any=false;for(let j=i+1;j<kids.length&&!kids[j].classList.contains('rb-g');j++){if(kids[j].classList.contains('rb-r')&&kids[j].style.display!=='none'){any=true;break;}}k.style.display=any?'':'none';});
    /* আরও দেখান */
    rb.querySelectorAll('.rby-more,.rby-none').forEach(x=>x.remove());
    if(matched>X.lim){const m=document.createElement('div');m.className='rby-more';
      m.innerHTML=`<span>${L(`${N(shown)} / ${N(matched)}টি দেখানো হচ্ছে`,`Showing ${shown} of ${matched}`)}</span><button type="button" class="btn btn-ghost btn-sm" onclick="rbyMore()">${L(`আরও ${N(Math.min(STEP,matched-X.lim))}টি দেখান`,`Show ${Math.min(STEP,matched-X.lim)} more`)}</button><button type="button" class="btn btn-ghost btn-sm" onclick="rbyMore(1)">${L('সব দেখান','Show all')}</button>`;rb.appendChild(m);}
    else if(rows.length&&!matched){const m=document.createElement('div');m.className='rby-none';m.innerHTML=`🔍 ${L('এই ফিল্টারে কিছু নেই','Nothing matches these filters')} <button type="button" class="btn btn-ghost btn-sm" onclick="rbyReset()">${L('ফিল্টার মুছুন','Clear filters')}</button>`;rb.appendChild(m);}
    /* সব বাছুন — শুধু দেখানো সারি */
    const sa=rb.querySelector('.rb-sel input[type=checkbox]');
    if(sa){const vis=rows.filter(r=>r.style.display!=='none');sa.checked=!!vis.length&&vis.every(r=>{const c=r.querySelector('.rb-cb');return c&&c.checked;});}
  }
  function redraw(){const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='recyclebin');const el=document.getElementById('as-recyclebin');if(p&&el)p.render(el);}
  window.rbyExp=function(){X.exp=!X.exp;redraw();};
  window.rbyBy=function(v){X.by=v;redraw();};
  window.rbyMore=function(all){X.lim=all?1e6:X.lim+STEP;redraw();};
  window.rbyReset=function(){X.exp=false;X.by='';const q=document.getElementById('rbQ');if(q&&typeof rbQ==='function'){rbQ('');}else redraw();};
  window.rbyCsv=function(){
    const all=RB().ld(),C=RB().C;if(!all.length)return;
    const rows=all.map(r=>({[L('ধরন','Type')]:L(C[r.items[0].c].bn,C[r.items[0].c].en),[L('নাম','Name')]:RB().title(r),[L('জিনিস','Items')]:r.items.length,[L('কে মুছেছে','Deleted by')]:r.by||'',[L('কখন','When')]:new Date(r.t).toLocaleString(en()?'en-GB':'bn-BD'),[L('মেয়াদ বাকি (দিন)','Days left')]:Math.max(0,left(r))}));
    try{_exportRows(rows,{file:`Recycle-bin-${today()}`,title:L('রিসাইকেল বিন লগ','Recycle bin log')},'csv');}catch(e){console.error(e);toast(L('এক্সপোর্ট হয়নি','Export failed'),'warn');}
  };
  /* সব বাছুন: শুধু দেখানো সারি */
  window.rbSelAll=function(on){
    const el=document.getElementById('as-recyclebin');if(!el)return;
    const ids=[...el.querySelectorAll('.rb-r')].filter(r=>r.style.display!=='none').map(rid).filter(Boolean);
    const cur=new Set([...el.querySelectorAll('.rb-r .rb-cb:checked')].map(c=>rid(c.closest('.rb-r'))));
    ids.forEach(i=>{if(on!==cur.has(i))window.rbSel(i,on);});
  };
  function hook(){
    const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='recyclebin');
    if(!p||!p.render||!p.render._x)return false;if(p.render._y)return true;
    const o=p.render;p.render=function(el){const r=o.apply(this,arguments);try{const b=el&&el.querySelector('.rb');if(b)b.dataset.rby='1';apply(el);}catch(e){console.error(e);}return r;};p.render._x=1;p.render._y=1;return true;
  }
  /* ২৩৪-এর draw() নিজের render ডাকে (পেজ-hook এড়িয়ে) — তাই DOM বদল দেখে প্রয়োগ */
  let ob=null;
  function watch(){const el=document.getElementById('as-recyclebin');if(!el||(ob&&ob.el===el))return;if(ob)ob.m.disconnect();
    const m=new MutationObserver(()=>{const rb=el.querySelector('.rb');if(rb&&!rb.dataset.rby){rb.dataset.rby='1';try{apply(el);}catch(e){console.error(e);}}});m.observe(el,{childList:true});ob={m,el};}
  setInterval(watch,700);
  let k=0;const t=setInterval(()=>{if(hook()||++k>80)clearInterval(t);},300);
})();
