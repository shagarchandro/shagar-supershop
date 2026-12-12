/* ══ কম্বো ম্যানেজার প্লাস (v162): "একসাথে কেনা" জোড়া থেকে কম্বো আইডিয়া (এক ক্লিকে তৈরি), সঠিক দামের প্রস্তাব (মার্জিন ১৫%), ফিল্টার/সার্চ, কপি, শেয়ার বার্তা, বিক্রি-নেই সতর্কতা, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  let flt='all',qs='';
  const bn=()=>DB.settings.bundles||(DB.settings.bundles=[]);
  const pr=id=>DB.products.find(p=>p.id===id);
  function ideas(){
    const have=bn().map(b=>new Set((b.items||[]).map(i=>i.id))),m={},from=Date.now()-90*864e5;
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;const ids=[...new Set((s.items||[]).map(i=>i.productId).filter(id=>pr(id)))];
      for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const k=[ids[a],ids[b]].sort().join('|');m[k]=(m[k]||0)+1;}});
    return Object.keys(m).filter(k=>m[k]>=2).filter(k=>{const [a,b]=k.split('|');return !have.some(h=>h.has(a)&&h.has(b));}).map(k=>{
      const [a,b]=k.split('|'),A=pr(a),B=pr(b),sum=(+A.price||0)+(+B.price||0),cost=(+A.cost>0&&+B.cost>0)?A.cost+B.cost:null;
      let price=Math.round(sum*.95);if(cost)price=Math.min(sum-1,Math.max(price,Math.ceil(cost/.9)));
      return {a:A,b:B,n:m[k],sum,price,ok:price<sum};}).filter(x=>x.ok).sort((x,y)=>y.n-x.n).slice(0,4);
  }
  function sugPrice(x){
    if(!(x.normal>0)||x.cost===null)return null;const p15=Math.ceil(x.cost/.85),cap=Math.floor(x.normal*.97);
    if(p15>cap)return {no:true};const s=Math.min(cap,Math.max(p15,Math.round(x.normal*.93)));return s===Math.round(x.b.price)?null:{p:s};
  }
  window.cb5Make=function(a,b,price){const A=pr(a),B=pr(b);if(!A||!B)return;bn().push({name:A.name+' + '+B.name,price,items:[{id:a,qty:1},{id:b,qty:1}],active:true});save(KEYS.settings,DB.settings);try{logActivity('🎁','কম্বো তৈরি',A.name+' + '+B.name);}catch(e){}toast(L('কম্বো তৈরি হয়েছে','Combo created'),'success');asRender('combos');};
  window.cb5Price=function(i,p){const b=bn()[i];if(!b)return;confirm2(L(`"${b.name}" এর দাম ${fmt(b.price)} থেকে ${fmt(p)} করবেন?`,`Change "${b.name}" from ${fmt(b.price)} to ${fmt(p)}?`),()=>{b.price=p;save(KEYS.settings,DB.settings);toast(L('দাম হালনাগাদ','Price updated'),'success');asRender('combos');});};
  window.cb5Copy=function(i){const b=bn()[i];if(!b)return;bn().push(Object.assign({},b,{name:b.name+L(' (কপি)',' (copy)'),items:(b.items||[]).map(x=>Object.assign({},x)),active:false}));save(KEYS.settings,DB.settings);toast(L('কপি হয়েছে (বন্ধ অবস্থায়)','Copied (inactive)'),'success');asRender('combos');};
  window.cb5Share=function(i){const b=bn()[i];if(!b)return;const its=(b.items||[]).map(it=>{const p=pr(it.id);return (p?p.name:'')+(it.qty>1?' ×'+it.qty:'');}).join(' + '),normal=(b.items||[]).reduce((a,it)=>a+((pr(it.id)||{}).price||0)*it.qty,0);
    const t=L(`🎁 ${b.name}\n${its}\nআলাদা কিনলে ${fmt(normal)}, কম্বোতে মাত্র ${fmt(b.price)}${normal>b.price?` (সাশ্রয় ${fmt(normal-b.price)})`:''}!`,`🎁 ${b.name}\n${its}\nSeparately ${fmt(normal)}, combo just ${fmt(b.price)}${normal>b.price?` (save ${fmt(normal-b.price)})`:''}!`);
    window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');};
  window.cb5Filter=function(f){flt=f;apply();};
  window.cb5Search=function(v){qs=String(v||'').toLowerCase();apply();};
  window.cb5Print=function(){const A=_cbData().filter(x=>x.b.active!==false);if(!A.length){toast(L('চালু কম্বো নেই','No active combos'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Combos</title><style>body{font-family:sans-serif;padding:20px}.c{border:2px dashed #888;border-radius:12px;padding:14px;margin:12px 0;page-break-inside:avoid}.p{font-size:26px;font-weight:700}s{color:#888}</style><h2>🎁 ${L('কম্বো অফার','Combo offers')}</h2>${A.map(x=>`<div class="c"><b>${E(x.b.name)}</b><br>${(x.b.items||[]).map(it=>E((pr(it.id)||{name:'?'}).name)+(it.qty>1?' ×'+it.qty:'')).join(' + ')}<div class="p">${E(fmt(x.b.price))} <s>${E(fmt(x.normal))}</s></div></div>`).join('')}<script>onload=()=>print()<\/script>`);w.document.close();};
  function apply(){
    document.querySelectorAll('#cb5-list .po-card').forEach(c=>{const ok=(flt==='all'||(flt==='on'&&c.dataset.on==='1')||(flt==='off'&&c.dataset.on==='0')||(flt==='warn'&&c.dataset.warn==='1')||(flt==='idle'&&c.dataset.idle==='1'))&&(!qs||(c.dataset.tx||'').includes(qs));c.style.display=ok?'':'none';});
    document.querySelectorAll('.cb5-ch').forEach(b=>b.classList.toggle('on',b.dataset.f===flt));
  }
  function enhance(box){
    const A=_cbData(),cards=[...box.querySelectorAll('.po-list > .po-card')];if(!cards.length)return;
    cards.forEach((c,k)=>{const x=A[k];if(!x)return;const warn=!!c.querySelector('.cb-w'),idle=x.b.active!==false&&x.sv.q===0;
      c.dataset.on=x.b.active===false?'0':'1';c.dataset.warn=warn?'1':'0';c.dataset.idle=idle?'1':'0';c.dataset.tx=(x.b.name+' '+(x.b.items||[]).map(it=>(pr(it.id)||{}).name||'').join(' ')).toLowerCase();
      const sp=sugPrice(x),act=c.querySelector('.po-f .as-act');
      if(idle)c.insertAdjacentHTML('beforeend','');
      const info=document.createElement('div');info.className='cb5-in';
      info.innerHTML=(idle?`<span class="cb5-t">💤 ${L('এখনো বিক্রি হয়নি','No sales yet')}</span>`:'')+(sp&&sp.p?`<button class="btn btn-ghost btn-sm" onclick="cb5Price(${x.i},${sp.p})">💡 ${L('প্রস্তাবিত দাম','Suggested price')} ${E(fmt(sp.p))}</button>`:'')+(sp&&sp.no?`<span class="cb5-t">⚠️ ${L('১৫% মার্জিন রেখে ছাড়ের জায়গা নেই','No room for a discount at 15% margin')}</span>`:'');
      if(info.innerHTML)c.querySelector('.po-f').insertAdjacentElement('beforebegin',info);
      if(act)act.insertAdjacentHTML('afterbegin',`<button class="btn btn-ghost btn-sm" onclick="cb5Share(${x.i})" title="${L('WhatsApp-এ শেয়ার','Share on WhatsApp')}">💬</button><button class="btn btn-ghost btn-sm" onclick="cb5Copy(${x.i})" title="${L('কপি','Duplicate')}">📋</button>`);
    });
    const wrap=document.createElement('div');wrap.id='cb5-list';cards[0].parentNode.insertBefore(wrap,cards[0]);cards.forEach(c=>wrap.appendChild(c));
  }
  function panel(box){
    const old=box.querySelector('#cb5');if(old)old.remove();
    const A=_cbData(),id=ideas(),on=A.filter(x=>x.b.active!==false),warnN=A.filter(x=>x.gone||(x.b.price>x.normal&&x.normal>0)||(x.m!==null&&x.m<0)).length,idleN=on.filter(x=>x.sv.q===0).length;
    const w=document.createElement('div');w.id='cb5';w.className='cb5';
    const top=A.filter(x=>x.sv.r>0).sort((a,b)=>b.sv.r-a.sv.r).slice(0,3),mx=top.length?top[0].sv.r:1;
    w.innerHTML=`${top.length?`<div class="cb5-c"><h4>🏆 ${L('সেরা কম্বো (আয় অনুযায়ী)','Best combos (by revenue)')}</h4>${top.map(x=>`<div class="cb5-b"><span data-no-i18n>${E(x.b.name)}</span><div><i style="width:${Math.max(6,Math.round(x.sv.r/mx*100))}%"></i></div><b data-no-i18n>${E(fmt(x.sv.r))}</b></div>`).join('')}</div>`:''}
    ${id.length?`<div class="cb5-c"><h4>💡 ${L('কম্বো আইডিয়া — যে জোড়া প্রায়ই একসাথে কেনা হয়','Combo ideas — often bought together')}</h4>${id.map(x=>`<div class="cb5-i"><span data-no-i18n><b>${E(x.a.name)} + ${E(x.b.name)}</b><br><small>${N(x.n)} ${L('বার একসাথে কেনা','joint purchases')} · ${L('আলাদা','separate')} ${E(fmt(x.sum))} → ${L('কম্বো','combo')} <b>${E(fmt(x.price))}</b></small></span><button class="btn btn-primary btn-sm" onclick="cb5Make('${E(x.a.id)}','${E(x.b.id)}',${x.price})">＋ ${L('তৈরি করুন','Create')}</button></div>`).join('')}</div>`:''}
    <div class="cb5-bar"><span>${[['all',L('সব','All')+' '+N(A.length)],['on',L('চালু','Active')+' '+N(on.length)],['off',L('বন্ধ','Off')+' '+N(A.length-on.length)],['warn',L('সমস্যা আছে','Issues')+' '+N(warnN)],['idle',L('বিক্রি নেই','Unsold')+' '+N(idleN)]].map(([f,l])=>`<button class="cb5-ch${f===flt?' on':''}" data-f="${f}" onclick="cb5Filter('${f}')">${l}</button>`).join('')}</span><input type="search" placeholder="${L('কম্বো/পণ্য খুঁজুন…','Search combo/product…')}" value="${E(qs)}" oninput="cb5Search(this.value)"><button class="btn btn-ghost btn-sm" onclick="cb5Print()">🖨️ ${L('অফার কার্ড','Offer cards')}</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='combos');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);enhance(box);apply();}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
