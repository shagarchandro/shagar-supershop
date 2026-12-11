/* ══ সাপ্লায়ার পেমেন্ট প্লাস (v146): মাসের ক্যালেন্ডার গ্রিড, দিন ক্লিক করলে তালিকা, সাপ্লায়ার-ভিত্তিক দেনা, ফিল্টার, পরিশোধের ইতিহাস, সাপ্লায়ারকে WhatsApp, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const st={off:0,sel:null,f:'all'};
  const sum=a=>a.reduce((s,x)=>s+x.amt,0);
  const dl=k=>new Date(k+'T00:00:00').toLocaleDateString(en()?'en-GB':'bn-BD',{weekday:'short',day:'numeric',month:'short'});
  const short=v=>{v=Math.round(v);return v>=1e5?(v/1e5).toFixed(v%1e5?1:0)+(en()?'L':'ল'):v>=1e3?(v/1e3).toFixed(v%1e3?1:0)+'k':String(v);};
  window.sc5Mo=function(d){st.off=d===0?0:st.off+d;st.sel=null;asRender('suppcal');};
  window.sc5Sel=function(k){st.sel=st.sel===k?null:k;asRender('suppcal');};
  window.sc5F=function(f){st.f=f;asRender('suppcal');};
  const phone=n=>{const s=(DB.settings.suppliers||[]).find(x=>x.name===n);return s&&s.phone;};
  window.sc5Wa=function(i){
    const x=_scData()[i];if(!x)return;const ph=phone(x.g.supplier);if(!ph){toast(L('সাপ্লায়ারের নম্বর নেই','No supplier phone'),'warn');return;}
    const t=L(`${x.g.supplier}, ${x.g.id}${x.g.invoice?' ('+x.g.invoice+')':''} এর বাকি ${fmt(x.amt)} আমরা ${dl(x.due)} তারিখে পরিশোধ করব। ধন্যবাদ।`,`Hello ${x.g.supplier}, we will pay the outstanding ${fmt(x.amt)} for ${x.g.id}${x.g.invoice?' ('+x.g.invoice+')':''} on ${dl(x.due)}. Thank you.`);
    window.open('https://wa.me/'+waNumber(ph)+'?text='+encodeURIComponent(t),'_blank','noopener');
  };
  window.sc5Print=function(){
    const A=_scData();if(!A.length){toast(L('কোনো দেনা নেই','No dues'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Payments</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}.r{text-align:right}</style><h2>📆 ${L('সাপ্লায়ার পেমেন্ট সময়সূচি','Supplier payment schedule')}</h2><p>${L('মোট দেনা','Total due')}: <b>${E(fmt(sum(A)))}</b></p><table><tr><th>${L('তারিখ','Due date')}</th><th>${L('সাপ্লায়ার','Supplier')}</th><th>GRN</th><th class="r">${L('বাকি','Due')}</th><th>${L('অবস্থা','Status')}</th></tr>${A.map(x=>`<tr><td>${E(x.due)}</td><td>${E(x.g.supplier)}</td><td>${E(x.g.id)}${x.g.invoice?' · '+E(x.g.invoice):''}</td><td class="r">${E(fmt(x.amt))}</td><td>${x.days<0?L('দেরি','Late')+' '+(-x.days)+L('দিন','d'):x.days===0?L('আজ','Today'):x.days+L(' দিন পরে','d left')}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#sc5');if(old)old.remove();
    const A=_scData(),td=today(),now=new Date(td+'T00:00:00');
    const base=new Date(now.getFullYear(),now.getMonth()+st.off,1),y=base.getFullYear(),m=base.getMonth(),dim=new Date(y,m+1,0).getDate(),lead=base.getDay();
    const by={};A.forEach(x=>(by[x.due]=by[x.due]||[]).push(x));
    const mx=Math.max(1,...Object.values(by).map(sum));
    const names=en()?['Su','Mo','Tu','We','Th','Fr','Sa']:['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    let cells='';for(let i=0;i<lead;i++)cells+='<i class="e"></i>';
    for(let d=1;d<=dim;d++){const k=localDate(new Date(y,m,d)),a=by[k]||[],v=sum(a),late=a.length&&k<td,tdy=k===td;
      cells+=`<button type="button" class="${a.length?'has':''} ${late?'late':''} ${tdy?'today':''} ${st.sel===k?'sel':''}" ${a.length?`onclick="sc5Sel('${k}')"`:'disabled'} aria-label="${E(dl(k))}${v?': '+E(fmt(v)):''}"><b>${N(d)}</b>${v?`<span data-no-i18n>${E(short(v))}</span><i style="height:${Math.max(8,Math.round(v/mx*100))}%"></i>`:''}</button>`;}
    const sel=st.sel&&by[st.sel]?by[st.sel]:null;
    /* সাপ্লায়ার অনুযায়ী */
    const S={};A.forEach(x=>{const e=S[x.g.supplier]||(S[x.g.supplier]={n:x.g.supplier,v:0,c:0,old:x.days});e.v+=x.amt;e.c++;e.old=Math.min(e.old,x.days);});
    const sl=Object.values(S).sort((a,b)=>b.v-a.v).slice(0,6);
    /* পরিশোধের ইতিহাস */
    const P=(DB.supPayments||[]),cut=Date.now()-30*864e5,p30=P.filter(p=>new Date(p.date).getTime()>=cut),paid30=p30.reduce((s,p)=>s+(+p.amount||0),0);
    const w=document.createElement('div');w.id='sc5';w.className='sc5';
    w.innerHTML=`<div class="sc5-h"><button class="btn btn-ghost btn-sm" onclick="sc5Mo(-1)" aria-label="${L('আগের মাস','Previous month')}">‹</button><b data-no-i18n>${E(base.toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'}))}</b><button class="btn btn-ghost btn-sm" onclick="sc5Mo(1)" aria-label="${L('পরের মাস','Next month')}">›</button>${st.off?`<button class="btn btn-ghost btn-sm" onclick="sc5Mo(0)">${L('আজ','Today')}</button>`:''}<span class="spacer"></span><button class="btn btn-ghost btn-sm" onclick="sc5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>
    <div class="sc5-cal" role="group"><div class="sc5-w">${names.map(n=>`<span>${n}</span>`).join('')}</div><div class="sc5-g">${cells}</div></div>
    ${sel?`<div class="sc5-day"><b data-no-i18n>${E(dl(st.sel))} — ${E(fmt(sum(sel)))}</b>${sel.map(x=>`<div data-no-i18n><span>${E(x.g.supplier)} <small>${E(x.g.id)}</small></span><b>${E(fmt(x.amt))}</b><button class="btn btn-primary btn-sm" onclick="openPaySupplierModal('${E(x.g.id)}')">💸</button></div>`).join('')}</div>`:''}
    <div class="sc5-g2"><div class="sc5-c"><h4>🏭 ${L('সাপ্লায়ার অনুযায়ী দেনা','Dues by supplier')}</h4>${sl.map(s=>`<div class="sc5-r"><span data-no-i18n>${E(s.n)}</span><small class="${s.old<0?'bad':''}" data-no-i18n>${N(s.c)} ${L('টি','')}${s.old<0?' · '+L('দেরি','late')+' '+N(-s.old)+L('দিন','d'):''}</small><b data-no-i18n>${E(fmt(s.v))}</b></div>`).join('')||`<small class="pf-n">${L('কোনো দেনা নেই 🎉','No dues 🎉')}</small>`}</div>
    <div class="sc5-c"><h4>✅ ${L('শেষ ৩০ দিনে পরিশোধ','Paid in last 30 days')} <b data-no-i18n>${E(fmt(paid30))}</b></h4>${p30.slice(0,5).map(p=>`<div class="sc5-r"><span data-no-i18n>${E(p.supplier)}</span><small data-no-i18n>${E(dl(localDate(p.date)))}</small><b data-no-i18n>${E(fmt(p.amount))}</b></div>`).join('')||`<small class="pf-n">${L('কোনো পরিশোধ নেই','No payments')}</small>`}</div></div>
    <div class="sc5-fl" role="group">${[['all',L('সব','All'),A.length],['late',L('দেরি','Late'),A.filter(x=>x.days<0).length],['w',L('৭ দিনে','7 days'),A.filter(x=>x.days>=0&&x.days<=7).length],['m',L('৩০ দিনে','30 days'),A.filter(x=>x.days>=0&&x.days<=30).length]].map(([k,l,n])=>`<button type="button" class="${st.f===k?'on':''}" aria-pressed="${st.f===k}" onclick="sc5F('${k}')">${l} (${N(n)})</button>`).join('')}</div>`;
    const strip=box.querySelector('.sc-strip'),h=strip&&strip.previousElementSibling;
    if(strip){strip.style.display='none';if(h&&h.tagName==='H4')h.style.display='none';strip.insertAdjacentElement('afterend',w);}else box.appendChild(w);
    /* সারি ফিল্টার ও নতুন বোতাম */
    const f={all:()=>true,late:x=>x.days<0,w:x=>x.days>=0&&x.days<=7,m:x=>x.days>=0&&x.days<=30}[st.f];
    box.querySelectorAll('tbody tr').forEach((tr,i)=>{const x=A[i];if(!x)return;tr.style.display=f(x)?'':'none';const act=tr.querySelector('.as-act');if(act&&!act.querySelector('.sc5-wa')&&phone(x.g.supplier))act.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm sc5-wa" onclick="sc5Wa(${i})" title="${L('সাপ্লায়ারকে জানান','Notify supplier')}" aria-label="WhatsApp">💬</button>`);});
    /* দেনার তালিকার শিরোনামের আগে ফিল্টার চিপ রাখুন */
    const tw=box.querySelector('.table-wrap');if(tw){const fl=w.querySelector('.sc5-fl');tw.insertAdjacentElement('beforebegin',fl);}
  }
  const p=_asPages.find(x=>x.id==='suppcal');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
