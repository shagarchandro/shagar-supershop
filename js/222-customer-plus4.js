/* ══ কাস্টমার লিস্ট প্লাস ৪ (v196): আজকের ফোকাস, কাস্টমার স্বাস্থ্য স্কোর ও কেনার ছন্দ, ঘনত্ব টগল ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const DK='ss_cust_dense';
  const dense=()=>{try{return localStorage.getItem(DK)==='1';}catch(e){return false;}};
  const norm=p=>String(p||'').replace(/\D/g,'');
  const bdays=()=>{try{return JSON.parse(localStorage.getItem('ss_cust_birthdays')||'{}');}catch(e){return {};}};

  // প্রতি কাস্টমারের অর্ডার-তারিখ থেকে ছন্দ ও স্কোর
  function metrics(){
    const by={};
    [...(DB.orders||[]),...(DB.sales||[])].forEach(o=>{
      if(o.status==='Cancelled'||!o.custName||o.custName==='সাধারণ কাস্টমার')return;
      const k=(o.custPhone||o.custName).trim(),t=new Date(o.time||o.date).getTime();if(!t)return;
      (by[k]=by[k]||[]).push(t);
    });
    const due={};(getDueSales?getDueSales():[]).forEach(s=>{const k=(s.custPhone||s.custName||'').trim();due[k]=(due[k]||0)+(+s.dueAmount||0);});
    return {by,due};
  }
  function calc(c,M){
    const ts=(M.by[c.key]||[]).sort((a,b)=>a-b),n=ts.length,now=Date.now();
    const age=n?Math.floor((now-ts[n-1])/864e5):null;
    let gap=0;if(n>=2)gap=Math.round((ts[n-1]-ts[0])/864e5/(n-1));
    const next=gap&&n?ts[n-1]+gap*864e5:0,late=gap&&age!=null?age-gap:0;
    // স্কোর: সাম্প্রতিকতা ৪০, ঘন ঘন ৩০, খরচ ৩০
    const rec=age==null?0:age<=7?40:age<=30?32:age<=60?20:age<=90?10:3;
    const fr=Math.min(30,n*6);
    const mon=Math.min(30,Math.round(Math.log10(1+(c.spent||0))/5*30));
    const score=n?Math.min(100,rec+fr+mon):0;
    return {n,age,gap,next,late,score,due:M.due[c.key]||0};
  }
  const cls=s=>s>=75?'hi':s>=50?'md':s>=25?'lo':'xx';

  // ── আজকের ফোকাস ──
  function focus(list,M){
    const mo=new Date().getMonth(),dt=new Date().getDate(),B=bdays(),res={bd:[],late:[],due:[],fresh:[]};
    list.forEach(c=>{
      const m=calc(c,M),k=c.phone||c.name,b=B[k];
      if(b){const d=new Date(b);if(!isNaN(d)){const x=new Date(new Date().getFullYear(),d.getMonth(),d.getDate()),diff=Math.round((x-new Date(new Date().setHours(0,0,0,0)))/864e5);if(diff>=0&&diff<=7)res.bd.push({c,diff});}}
      if(m.n>=3&&m.gap>0&&m.late>=Math.max(3,Math.round(m.gap*.5)))res.late.push({c,m});
      if(m.due>0)res.due.push({c,m});
      if(m.n===1&&m.age!=null&&m.age<=7)res.fresh.push({c,m});
    });
    res.bd.sort((a,b)=>a.diff-b.diff);res.late.sort((a,b)=>b.m.late-a.m.late);res.due.sort((a,b)=>b.m.due-a.m.due);
    return res;
  }
  const wa=c=>c.phone?`<button type="button" class="btn btn-whatsapp btn-sm" onclick="openCustomerMessageModal('${E(c.name.replace(/'/g,''))}','${E(c.phone)}')" aria-label="WhatsApp">💬</button>`:'';
  window.cp4Open=function(kind){
    const list=window._custList||[],M=metrics(),F=focus(list,M),T={bd:L('🎂 জন্মদিন (৭ দিনে)','🎂 Birthdays (7 days)'),late:L('⏰ আসার সময় পেরিয়েছে','⏰ Overdue visit'),due:L('📒 বাকি আছে','📒 Has dues'),fresh:L('🌱 এই সপ্তাহের নতুন','🌱 New this week')};
    const rows=(F[kind]||[]).map(r=>{const c=r.c,m=r.m;
      const sub=kind==='bd'?(r.diff===0?L('আজই!','Today!'):L(N(r.diff)+' দিন পরে',`in ${r.diff}d`)):kind==='late'?L(`সাধারণত ${N(m.gap)} দিন পরপর, এখন ${N(m.age)} দিন`,`Usually every ${m.gap}d, now ${m.age}d`):kind==='due'?L('বাকি ','Due ')+money(m.due):L('প্রথম কেনা '+N(m.age)+' দিন আগে',`First order ${m.age}d ago`);
      return `<div class="cp4-r"><span class="pg-av" aria-hidden="true" data-no-i18n>${E((c.name||'?').trim().charAt(0))}</span><span class="cp4-rn"><b>${E(c.name)}</b><small data-no-i18n>${E(c.phone||L('ফোন নেই','No phone'))} · ${sub}</small></span>${wa(c)}</div>`;}).join('');
    openModal(T[kind],`<div class="cp4-q">${rows||`<div class="sr-empty">${L('এখন কেউ নেই','No one right now')}</div>`}</div>`,`<button class="btn btn-primary" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  function strip(){
    const page=$('page-customers');if(!page)return;
    let w=$('cp4Focus');
    if(!w){w=document.createElement('div');w.id='cp4Focus';w.className='cp4-f';const ref=$('cpxTop')||page.querySelector('.page-header');if(!ref)return;ref.insertAdjacentElement('beforebegin',w);}
    const tp=$('cpxTop');if(tp&&w.nextElementSibling!==tp)tp.insertAdjacentElement('beforebegin',w);
    const list=window._custList||[],F=focus(list,metrics());
    const items=[['bd','🎂',L('জন্মদিন','Birthdays'),L('৭ দিনের মধ্যে','next 7 days')],['late','⏰',L('আসার সময় পেরিয়েছে','Overdue'),L('নিজের ছন্দের চেয়ে দেরি','later than usual')],['due','📒',L('বাকি আছে','With dues'),F.due.length?money(F.due.reduce((s,r)=>s+r.m.due,0)):''],['fresh','🌱',L('নতুন','New'),L('গত ৭ দিনে','last 7 days')]];
    w.innerHTML=`<div class="cp4-fh">🎯 ${L('আজকের ফোকাস','Today\'s focus')}</div>`+items.map(([k,ic,t,s])=>`<button type="button" class="cp4-fc ${F[k].length?'':'zero'}" onclick="cp4Open('${k}')" ${F[k].length?'':'disabled'}><span class="cp4-ic" aria-hidden="true">${ic}</span><b data-no-i18n>${N(F[k].length)}</b><span>${t}</span><small data-no-i18n>${s}</small></button>`).join('');
  }

  // ── সারিতে স্কোর ও ছন্দ ──
  function decorate(){
    const list=window._custList||[],M=metrics();
    const rows=[...document.querySelectorAll('#customersBody tr')];
    rows.forEach(tr=>{
      const b=tr.querySelector('button[onclick^="viewCustHistory"]');if(!b)return;
      const m=/viewCustHistory\((\d+)\)/.exec(b.getAttribute('onclick'));const c=m&&list[+m[1]];if(!c)return;
      const x=calc(c,M),td=tr.querySelector('td');if(!td)return;
      let s=td.querySelector('.cp4-s');if(s)s.remove();
      if(!x.n)return;
      const tip=L(`স্কোর ${N(x.score)}/১০০`+(x.gap?` · সাধারণত ${N(x.gap)} দিন পরপর`:''),`Score ${x.score}/100`+(x.gap?` · usually every ${x.gap}d`:''));
      let ex='';
      if(x.gap&&x.n>=3){ex=x.late>=Math.max(3,Math.round(x.gap*.5))?`<em class="late">${L('দেরি '+N(x.late)+' দিন','Late '+x.late+'d')}</em>`:x.next>Date.now()?`<em>${L('পরের কেনা ~'+N(Math.max(0,Math.round((x.next-Date.now())/864e5)))+' দিনে','Next ~'+Math.max(0,Math.round((x.next-Date.now())/864e5))+'d')}</em>`:'';}
      td.insertAdjacentHTML('beforeend',`<div class="cp4-s" data-no-i18n title="${E(tip)}"><span class="cp4-pill ${cls(x.score)}">♥ ${N(x.score)}</span>${ex}</div>`);
    });
  }
  window.cp4Dense=function(on){try{localStorage.setItem(DK,on?'1':'0');}catch(e){}applyDense();};
  function applyDense(){const p=$('page-customers');if(p)p.classList.toggle('cp4-dense',dense());const c=$('cp4Dn');if(c)c.checked=dense();}
  function dn(){const bar=$('cp2Bar');if(!bar||$('cp4DnL'))return;bar.insertAdjacentHTML('beforeend',`<label id="cp4DnL" class="cp4-dn"><input type="checkbox" id="cp4Dn" onchange="cp4Dense(this.checked)"> ${L('ঘন সারি','Compact')}</label>`);applyDense();}

  const o=window.renderCustomers;
  window.renderCustomers=function(){const r=o.apply(this,arguments);try{strip();decorate();dn();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"আজকের ফোকাস":"Today's focus","পুরনো অর্ডার (আগে)":"Oldest order first","অর্ডার সংখ্যা (বেশি→কম)":"Orders (high→low)","গড় অর্ডার (বেশি→কম)":"Avg order (high→low)","বাকি (বেশি→কম)":"Due (high→low)"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
