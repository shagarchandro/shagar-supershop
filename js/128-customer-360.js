/* ══ কাস্টমার ৩৬০° প্রোফাইল (v101) — অ্যাডমিনে কাস্টমারের ক্রয় ইতিহাসের বদলে পূর্ণ প্রোফাইল ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const DAY=864e5;
  let st={idx:-1,tab:'ov',lim:20};
  const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h;};
  const bills=c=>[...DB.orders,...DB.sales].filter(o=>o.status!=='Cancelled'&&((o.custPhone&&o.custPhone===c.phone)||(!c.phone&&o.custName===c.name)||(o.custName===c.name&&!o.custPhone))).sort((a,b)=>new Date(b.time)-new Date(a.time));
  const dstr=d=>{const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString(en()?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});};
  const ago=d=>{const n=Math.floor((Date.now()-new Date(d))/DAY);return n<=0?L('আজ','Today'):n+L(' দিন আগে',' days ago');};
  function stats(c){
    const B=bills(c),tot=B.reduce((s,o)=>s+(+o.total||0),0),n=B.length;
    const dates=B.map(o=>new Date(o.time).getTime()).filter(x=>!isNaN(x)).sort((a,b)=>a-b);
    let gap=null;if(dates.length>1){gap=(dates[dates.length-1]-dates[0])/(dates.length-1)/DAY;}
    const last=dates.length?dates[dates.length-1]:null,next=last&&gap?new Date(last+gap*DAY):null;
    const due=B.reduce((s,o)=>s+(+o.dueAmount||0),0),online=B.filter(o=>!o.cashier&&!/^BILL|^INV|^S-/i.test(String(o.id))&&DB.orders.includes(o)).length;
    const pay={};B.forEach(o=>{const p=o.payment||o.payMethod||'—';pay[p]=(pay[p]||0)+1;});
    const fav=Object.entries(pay).sort((a,b)=>b[1]-a[1])[0];
    const months={};const nowM=new Date();for(let i=11;i>=0;i--){const d=new Date(nowM.getFullYear(),nowM.getMonth()-i,1);months[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')]=0;}
    B.forEach(o=>{const k=String(o.time).slice(0,7);if(k in months)months[k]+=+o.total||0;});
    const prod={};B.forEach(o=>(o.items||[]).forEach(i=>{const k=i.productId||i.name,r=prod[k]||(prod[k]={name:i.name,qty:0,amt:0,last:o.time,n:0});r.qty+=+i.qty||0;r.amt+=(+i.price||0)*(+i.qty||0);r.n++;if(new Date(o.time)>new Date(r.last))r.last=o.time;}));
    const cat={};B.forEach(o=>(o.items||[]).forEach(i=>{const p=DB.products.find(x=>x.id===i.productId),cn=p?(DB.cats.find(x=>x.id===p.cat)||{}).name||'—':'—';cat[cn]=(cat[cn]||0)+(+i.price||0)*(+i.qty||0);}));
    const topCat=Object.entries(cat).sort((a,b)=>b[1]-a[1])[0];
    return {B,tot,n,avg:n?tot/n:0,first:dates[0],last,gap,next,due,fav,months,prod:Object.values(prod).sort((a,b)=>b.amt-a.amt),topCat,refunds:B.filter(o=>o.refunded).length};
  }
  window.c360Tab=function(t){st.tab=t;st.lim=20;c360();};
  window.c360More=function(){st.lim+=20;c360();};
  window.viewCustHistory=function(idx){st.idx=idx;st.tab='ov';st.lim=20;c360();};
  function head(c,S){
    const bd=(()=>{try{return getCustBirthday(c.phone,c.name)||'';}catch(e){return '';}})(),pts=getLoyaltyPoints(c.phone),note=(()=>{try{return getCustNote(c.phone,c.name)||'';}catch(e){return '';}})();
    const tags=(typeof _cz!=='undefined'&&_cz.tags&&_cz.tags[(typeof _czKey==='function'?_czKey(c):c.phone||c.name)])||[];
    return `<div class="c3-head"><i style="background:hsl(${hue(c.name)},55%,42%)">${E((c.name||'?').trim().charAt(0))}</i><div><b data-no-i18n>${E(c.name)}</b><div class="c3-sub">${c.phone?`<a href="tel:${E(c.phone)}">📞 ${E(c.phone)}</a>`:L('ফোন নেই','No phone')}${c.userId?` · <span class="badge badge-success">✓ ${L('নিবন্ধিত','Registered')}</span>`:''}${typeof tierBadgeHtml==='function'?' '+tierBadgeHtml(c.spent):''}</div>
      <div class="c3-chips">${pts?`<span>⭐ ${pts} ${L('পয়েন্ট','pts')}</span>`:''}${bd?`<span>🎂 ${dstr(bd)}</span>`:''}${tags.map(t=>`<span class="tag">${E(t)}</span>`).join('')}</div></div></div>${note?`<div class="c3-note">💬 ${E(note)}</div>`:''}`;
  }
  function ov(c,S){
    const mx=Math.max(1,...Object.values(S.months)),m=Object.entries(S.months);
    const k=(l,v,cls)=>`<div class="c3-k ${cls||''}"><small>${l}</small><b>${v}</b></div>`;
    return `<div class="c3-kpis">${k(L('মোট ক্রয়','Lifetime spend'),fmt(S.tot),'ok')}${k(L('অর্ডার','Orders'),S.n)}${k(L('গড় অর্ডার','Avg order'),fmt(S.avg))}${k(L('বাকি','Due'),fmt(S.due),S.due>0?'bad':'')}${k(L('প্রথম ক্রয়','First purchase'),S.first?dstr(S.first):'—')}${k(L('শেষ ক্রয়','Last purchase'),S.last?ago(S.last):'—')}${k(L('কত দিন পর পর কেনেন','Buys every'),S.gap?Math.round(S.gap)+L(' দিন',' days'):'—')}${k(L('পরবর্তী কেনার সম্ভাব্য দিন','Next purchase (est.)'),S.next?dstr(S.next):'—')}</div>
    <div class="c3-sec">${L('গত ১২ মাসের খরচ','Spend, last 12 months')}</div><div class="c3-bars" role="img" aria-label="${L('মাসভিত্তিক খরচ','Monthly spend')}">${m.map(([k2,v])=>`<div title="${k2}: ${fmt(v)}"><i style="height:${Math.round(v/mx*100)}%"></i><small>${k2.slice(5)}</small></div>`).join('')}</div>
    <div class="c3-meta">${S.topCat?`<span>🏷️ ${L('প্রিয় ক্যাটাগরি','Top category')}: <b>${E(S.topCat[0])}</b></span>`:''}${S.fav?`<span>💳 ${L('সাধারণত','Usually')}: <b>${E(S.fav[0])}</b></span>`:''}${S.refunds?`<span>↩️ ${L('রিটার্ন','Returns')}: <b>${S.refunds}</b></span>`:''}</div>`;
  }
  function ords(c,S){
    const A=S.B.slice(0,st.lim);
    return A.length?A.map(o=>`<details class="c3-o"><summary><span><b data-no-i18n>${E(o.id)}</b> <small>${dstr(o.time)} · ${o.items?.length||0} ${L('পণ্য','items')}</small></span><span>${fmt(o.total)} ${o.dueAmount>0?`<em class="due">📒 ${fmt(o.dueAmount)}</em>`:''}</span></summary><ul>${(o.items||[]).map(i=>`<li><span data-no-i18n>${E(i.name)}</span> × ${i.qty} <b>${fmt((+i.price||0)*(+i.qty||0))}</b></li>`).join('')||`<li>${L('বিবরণ নেই','No details')}</li>`}</ul></details>`).join('')+(S.B.length>st.lim?`<div style="text-align:center;margin-top:8px"><button class="btn btn-ghost btn-sm" onclick="c360More()">${L('আরও দেখুন','Show more')} (${S.B.length-st.lim})</button></div>`:''):`<div class="c3-empty">${L('কোনো ক্রয় নেই','No purchases')}</div>`;
  }
  function prods(c,S){
    return S.prod.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('পণ্য','Product')}</th><th>${L('পরিমাণ','Qty')}</th><th>${L('খরচ','Spent')}</th><th>${L('শেষ কেনা','Last bought')}</th></tr></thead><tbody>${S.prod.slice(0,15).map(p=>`<tr><td data-l="" data-no-i18n>${E(p.name)}</td><td data-l="${L('পরিমাণ','Qty')}">${p.qty}</td><td data-l="${L('খরচ','Spent')}">${fmt(p.amt)}</td><td data-l="${L('শেষ কেনা','Last')}">${ago(p.last)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="c3-empty">${L('তথ্য নেই','No data')}</div>`;
  }
  function dues(c,S){
    const D=S.B.filter(o=>o.dueAmount>0);
    return D.length?D.map(o=>`<div class="c3-d"><span><b>${E(o.id)}</b> <small>${dstr(o.time)}</small></span><span><b class="due">${fmt(o.dueAmount)}</b> <button class="btn btn-primary btn-sm" onclick="closeModal();openCollectDueModal('${E(o.id)}')">💰 ${L('আদায়','Collect')}</button></span></div>`).join(''):`<div class="c3-empty">${L('কোনো বাকি নেই ✅','No dues ✅')}</div>`;
  }
  function c360(){
    const c=(window._custList||[])[st.idx];if(!c)return;const S=stats(c);
    const tabs=[['ov',L('ওভারভিউ','Overview')],['ord',L('অর্ডার','Orders')+' '+S.n],['pr',L('পণ্য','Products')],['due',L('বাকি','Dues')+(S.due>0?' ●':'')]];
    const body=st.tab==='ov'?ov(c,S):st.tab==='ord'?ords(c,S):st.tab==='pr'?prods(c,S):dues(c,S);
    openModal(`👤 ${c.name}`,`${head(c,S)}<div class="c3-tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${st.tab===k}" class="${st.tab===k?'on':''}" onclick="c360Tab('${k}')">${l}</button>`).join('')}</div><div class="c3-body">${body}</div>`,
      `<button class="btn btn-ghost btn-sm" onclick="closeModal()">${L('বন্ধ','Close')}</button><button class="btn btn-ghost btn-sm" onclick="c360Note()">💬 ${L('নোট','Note')}</button><button class="btn btn-ghost btn-sm" onclick="c360Edit()">✏️ ${L('এডিট','Edit')}</button><button class="btn btn-ghost btn-sm" onclick="c360Stmt()">🖨️ ${L('স্টেটমেন্ট','Statement')}</button><button class="btn btn-ghost btn-sm" onclick="c360Exp()">📥 ${L('এক্সপোর্ট','Export')}</button>${c.phone?`<button class="btn btn-whatsapp btn-sm" onclick="closeModal();openCustomerMessageModal('${E(c.name).replace(/'/g,"\\'")}','${E(c.phone)}')">📱 WhatsApp</button>`:''}`);
  }
  window.c360Note=()=>{closeModal();openCustNoteModal(st.idx);};
  window.c360Edit=()=>{closeModal();editCustomer(st.idx);};
  window.c360Exp=function(){
    const c=(window._custList||[])[st.idx];if(!c)return;const S=stats(c);
    const rows=[[L('তারিখ','Date'),L('অর্ডার নং','Order'),L('পণ্য','Items'),L('মোট (৳)','Total (৳)'),L('বাকি (৳)','Due (৳)'),L('অবস্থা','Status')]];
    S.B.forEach(o=>rows.push([String(o.time).slice(0,10),o.id,(o.items||[]).map(i=>i.name+'×'+i.qty).join(', '),+o.total||0,+o.dueAmount||0,o.status||'']));
    try{_exportRows(rows,{file:'Customer-'+(c.phone||c.name),title:(L('কাস্টমার ইতিহাস — ','Customer history — '))+c.name});}catch(e){toast(L('এক্সপোর্ট হয়নি','Export failed'),'error');}
  };
  window.c360Stmt=function(){
    const c=(window._custList||[])[st.idx];if(!c)return;const S=stats(c),w=window.open('','_blank');if(!w){toast(L('পপআপ অনুমতি দিন','Allow popups'),'warn');return;}
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Statement</title><style>body{font-family:"Nirmala UI","Noto Sans Bengali",sans-serif;margin:20px;color:#111}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}th{background:#eee}.r{text-align:right}@media print{button{display:none}}</style>
    <h2>${E((DB.settings&&DB.settings.name)||'SuperShop')}</h2><h3>${L('কাস্টমার স্টেটমেন্ট','Customer statement')}</h3><p><b>${E(c.name)}</b> ${E(c.phone||'')}<br>${L('তারিখ','Date')}: ${today()} · ${L('মোট ক্রয়','Total')}: <b>${E(fmt(S.tot))}</b> · ${L('মোট বাকি','Total due')}: <b>${E(fmt(S.due))}</b></p>
    <table><thead><tr><th>${L('তারিখ','Date')}</th><th>${L('অর্ডার','Order')}</th><th class="r">${L('মোট','Total')}</th><th class="r">${L('বাকি','Due')}</th></tr></thead><tbody>${S.B.map(o=>`<tr><td>${E(String(o.time).slice(0,10))}</td><td>${E(o.id)}</td><td class="r">${E(fmt(o.total))}</td><td class="r">${o.dueAmount>0?E(fmt(o.dueAmount)):'—'}</td></tr>`).join('')}</tbody></table><p><button onclick="print()">🖨️ Print</button></p>`);
    w.document.close();
  };
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"ওভারভিউ":"Overview","স্টেটমেন্ট":"Statement"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
