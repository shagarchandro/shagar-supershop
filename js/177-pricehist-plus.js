/* ══ দাম ও মার্জিন নজরদারি প্লাস (v150): মার্জিন স্বাস্থ্য বিভাগ, লক্ষ্য মার্জিনে দাম ঠিক (এক ক্লিকে), কেনা-দাম বেড়েছে কিন্তু বিক্রয়-দাম বদলায়নি সতর্কতা, দ্রুত-বিক্রির কম-মার্জিন পণ্য, সার্চ, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  const KT='ss_ph_target',tgt=()=>{const v=localStorage.getItem(KT);return v===null?20:+v;};
  let q='';
  const mg=p=>(p.price-p.cost)/p.price*100;
  const act=()=>DB.products.filter(p=>p.active!==false&&+p.cost>0&&+p.price>0);
  const sug=p=>{const t=Math.min(80,Math.max(1,tgt()));return Math.ceil(p.cost/(1-t/100));};
  function sold30(){const m={},from=Date.now()-30*864e5;(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{m[i.name]=(m[i.name]||0)+(+i.qty||0);});});return m;}
  window.ph5Tgt=function(v){localStorage.setItem(KT,Math.min(80,Math.max(1,+v||20)));asRender('pricehist');};
  window.ph5Q=function(v){q=String(v||'').toLowerCase();const t=document.querySelector('#ph5-tbl');if(t)t.innerHTML=rows();};
  window.ph5Fix=function(id){
    const p=DB.products.find(x=>x.id===id);if(!p)return;const np=sug(p);
    confirm2(L(`"${p.name}" এর দাম ${fmt(p.price)} থেকে ${fmt(np)} করবেন?`,`Change price of "${p.name}" from ${fmt(p.price)} to ${fmt(np)}?`),()=>{
      (p.priceHistory=p.priceHistory||[]).unshift({oldPrice:p.price,newPrice:np,date:new Date().toISOString()});p.priceHistory=p.priceHistory.slice(0,30);p.price=np;
      save(KEYS.products,DB.products);try{logActivity('দাম ঠিক',p.name+' → '+np);}catch(e){}toast(L('দাম হালনাগাদ হয়েছে','Price updated'),'success');asRender('pricehist');});
  };
  window.ph5FixAll=function(){
    const a=act().filter(p=>mg(p)<tgt());if(!a.length)return;
    confirm2(L(`${a.length}টি পণ্যের দাম লক্ষ্য মার্জিনে বাড়াবেন?`,`Raise price of ${a.length} products to target margin?`),()=>{
      a.forEach(p=>{const np=sug(p);if(np<=p.price)return;(p.priceHistory=p.priceHistory||[]).unshift({oldPrice:p.price,newPrice:np,date:new Date().toISOString()});p.priceHistory=p.priceHistory.slice(0,30);p.price=np;});
      save(KEYS.products,DB.products);toast(L('সব দাম হালনাগাদ','All prices updated'),'success');asRender('pricehist');});
  };
  function rows(){
    const s=sold30(),a=act().filter(p=>mg(p)<tgt()&&(!q||String(p.name).toLowerCase().includes(q))).sort((x,y)=>mg(x)-mg(y)).slice(0,60);
    if(!a.length)return `<div class="sr-empty">${L('এই লক্ষ্যে কোনো পণ্য কম-মার্জিনে নেই 🎉','No product below this target 🎉')}</div>`;
    return `<div class="table-wrap"><table class="as-tbl"><thead><tr><th>${L('পণ্য','Product')}</th><th>${L('কেনা → বিক্রি','Cost → price')}</th><th>${L('মার্জিন','Margin')}</th><th>${L('৩০ দিনে বিক্রি','Sold 30d')}</th><th>${L('প্রস্তাবিত দাম','Suggested')}</th><th></th></tr></thead><tbody>${a.map(p=>{const m=mg(p);return `<tr><td data-l="${L('পণ্য','Product')}"><b>${E(p.name)}</b></td><td data-l="${L('কেনা → বিক্রি','Cost → price')}" data-no-i18n>${E(fmt(p.cost))} → ${E(fmt(p.price))}</td><td data-l="${L('মার্জিন','Margin')}"><span class="ro-b ${m<0?'bad':'warn'}" data-no-i18n>${N(Math.round(m))}%</span></td><td data-l="${L('৩০ দিনে বিক্রি','Sold 30d')}" data-no-i18n>${N(s[p.name]||0)}</td><td data-l="${L('প্রস্তাবিত','Suggested')}" data-no-i18n><b>${E(fmt(sug(p)))}</b></td><td><button class="btn btn-ghost btn-sm" onclick="ph5Fix('${E(p.id)}')">✔ ${L('প্রয়োগ','Apply')}</button></td></tr>`;}).join('')}</tbody></table></div>`;
  }
  window.ph5Print=function(){
    const s=sold30(),a=act().filter(p=>mg(p)<tgt()).sort((x,y)=>mg(x)-mg(y));if(!a.length){toast(L('প্রিন্ট করার মতো তালিকা নেই','Nothing to print'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Margin</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>📈 ${L('কম-মার্জিন তালিকা','Low-margin list')} (&lt; ${tgt()}%)</h2><table><tr><th>${L('পণ্য','Product')}</th><th>${L('কেনা','Cost')}</th><th>${L('বিক্রি','Price')}</th><th>${L('মার্জিন','Margin')}</th><th>${L('প্রস্তাবিত','Suggested')}</th></tr>${a.map(p=>`<tr><td>${E(p.name)}</td><td>${E(fmt(p.cost))}</td><td>${E(fmt(p.price))}</td><td>${Math.round(mg(p))}%</td><td>${E(fmt(sug(p)))}</td></tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function panel(box){
    const old=box.querySelector('#ph5');if(old)old.remove();
    const A=act();if(!A.length)return;const t=tgt(),s=sold30();
    const B=[[L('লোকসান (০%-এর নিচে)','Loss (<0%)'),x=>x<0,'bad'],[L('০–১০%','0–10%'),x=>x>=0&&x<10,'warn'],[L('১০–২৫%','10–25%'),x=>x>=10&&x<25,''],[L('২৫–৪০%','25–40%'),x=>x>=25&&x<40,'ok'],[L('৪০%+','40%+'),x=>x>=40,'ok']].map(([l,f,c])=>({l,c,n:A.filter(p=>f(mg(p))).length}));
    const mx=Math.max(1,...B.map(b=>b.n)),low=A.filter(p=>mg(p)<t),avg=A.reduce((a,p)=>a+mg(p),0)/A.length;
    const fast=low.filter(p=>(s[p.name]||0)>0).sort((a,b)=>(s[b.name]||0)-(s[a.name]||0)).slice(0,3);
    /* কেনা-দাম বেড়েছে কিন্তু মার্জিন কমেছে */
    const sq=(_asLS('ss_cost_hist',[])||[]).filter(h=>h.new>h.old&&h.old>0).map(h=>{const p=DB.products.find(x=>x.id===h.pid);return p&&+p.price>0?{p,h,drop:(p.price-h.old)/p.price*100-mg(p)}:null;}).filter(x=>x&&x.drop>=3).filter((x,i,a)=>a.findIndex(y=>y.p.id===x.p.id)===i).slice(0,3);
    const w=document.createElement('div');w.id='ph5';w.className='ph5';
    w.innerHTML=`<div class="ph5-top"><div class="ph5-k"><small>${L('গড় মার্জিন','Average margin')}</small><b data-no-i18n>${N(Math.round(avg))}%</b></div><div class="ph5-k"><small>${L('লক্ষ্য মার্জিনের নিচে','Below target')}</small><b class="${low.length?'bad':''}" data-no-i18n>${N(low.length)}${en()?'':'টি'}</b></div>
      <label class="ph5-k"><small>${L('লক্ষ্য মার্জিন %','Target margin %')}</small><input type="number" min="1" max="80" value="${t}" onchange="ph5Tgt(this.value)"></label>
      <div class="ph5-a"><button class="btn btn-primary btn-sm" onclick="ph5FixAll()" ${low.length?'':'disabled'}>⚡ ${L('সব ঠিক করুন','Fix all')}</button><button class="btn btn-ghost btn-sm" onclick="ph5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div></div>
    ${fast.length?`<div class="ph5-al">🔥 ${L('দ্রুত বিক্রি হচ্ছে অথচ মার্জিন কম:','Fast-selling but low margin:')} <b data-no-i18n>${fast.map(p=>E(p.name)+' ('+N(Math.round(mg(p)))+'%)').join(', ')}</b></div>`:''}
    ${sq.length?`<div class="ph5-al w">⚠️ ${L('কেনা-দাম বেড়েছে কিন্তু বিক্রয়-দাম বদলায়নি:','Cost rose but selling price unchanged:')} <b data-no-i18n>${sq.map(x=>E(x.p.name)).join(', ')}</b></div>`:''}
    <div class="ph5-c"><h4>🩺 ${L('মার্জিনের স্বাস্থ্য','Margin health')}</h4>${B.map(b=>`<div class="ph5-b"><span>${b.l}</span><div><i class="${b.c}" style="width:${b.n?Math.max(4,Math.round(b.n/mx*100)):0}%"></i></div><b data-no-i18n>${N(b.n)}</b></div>`).join('')}</div>
    <div class="ph5-c"><h4>🎯 ${L('লক্ষ্য মার্জিনে পৌঁছাতে দাম ঠিক','Reach target margin')}</h4><input class="ph5-s" type="search" placeholder="${L('পণ্য খুঁজুন…','Search product…')}" oninput="ph5Q(this.value)"><div id="ph5-tbl">${rows()}</div></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='pricehist');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{if(_ph.t==='margin'||true)panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
