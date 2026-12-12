/* ══ কুপন কেন্দ্র প্লাস (v157): আসল ব্যবহার (বিল+অনলাইন অর্ডার থেকে) — ছাড় ও আয়, ১৪ দিনের ব্যবহার, সেরা কুপন, কখনো-ব্যবহার-না-হওয়া কুপন, শিগগির-শেষ কুপনের মেয়াদ বাড়ানো, মেয়াদোত্তীর্ণ একসাথে মোছা, সার্চ, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_asE(String(s==null?'':s));
  const N=v=>en()?String(v):_asBn(v);
  let q='';
  const dead=c=>c.off||(c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())||(c.limit>0&&(c.used||0)>=c.limit);
  const soon=c=>!dead(c)&&c.expiry&&(new Date(c.expiry+'T23:59:59')-Date.now())<3*864e5;
  function usage(){
    const m={};
    const add=(code,disc,total,t)=>{if(!code)return;const e=m[code]||(m[code]={n:0,d:0,r:0,last:0,days:{}});e.n++;e.d+=+disc||0;e.r+=+total||0;const ts=new Date(t).getTime();if(ts>e.last)e.last=ts;const k=new Date(ts).toISOString().slice(0,10);e.days[k]=(e.days[k]||0)+1;};
    (DB.sales||[]).forEach(s=>{if(s.status!=='Cancelled')add(s.couponCode,s.discount,s.total,s.time||s.date);});
    (DB.orders||[]).forEach(o=>{if(o.status!=='Cancelled')add(o.couponCode,o.couponDiscount,o.total,o.time||o.date);});
    return m;
  }
  window.cp5Q=function(v){q=String(v||'').toLowerCase();document.querySelectorAll('#page-coupons .as-tbl tbody tr').forEach(tr=>{tr.style.display=!q||tr.innerText.toLowerCase().includes(q)?'':'none';});};
  window.cp5Extend=function(code,days){const c=(DB.settings.coupons||[]).find(x=>x.code===code);if(!c)return;const b=c.expiry&&new Date(c.expiry)>new Date()?new Date(c.expiry):new Date();b.setDate(b.getDate()+days);c.expiry=b.toISOString().slice(0,10);save(KEYS.settings,DB.settings);toast(L('মেয়াদ বাড়ানো হয়েছে: ','Extended to: ')+c.expiry,'success');asRender('coupons');};
  window.cp5Clean=function(){const a=(DB.settings.coupons||[]).filter(c=>!c.off&&((c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())||(c.limit>0&&(c.used||0)>=c.limit)));if(!a.length){toast(L('মুছার মতো শেষ কুপন নেই','No finished coupons'),'warn');return;}
    confirm2(L(`${a.length}টি মেয়াদ/সীমা-শেষ কুপন মুছবেন?`,`Delete ${a.length} expired / used-up coupons?`),()=>{DB.settings.coupons=DB.settings.coupons.filter(c=>!a.includes(c));save(KEYS.settings,DB.settings);try{logActivity('🎟️','কুপন পরিষ্কার',a.length+'টি');}catch(e){}toast(L('পরিষ্কার হয়েছে','Cleaned'),'success');asRender('coupons');});};
  window.cp5Print=function(){const U=usage(),a=DB.settings.coupons||[];if(!a.length){toast(L('কুপন নেই','No coupons'),'warn');return;}const w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Coupons</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;font-size:13px;text-align:left}</style><h2>🎟️ ${L('কুপন রিপোর্ট','Coupon report')}</h2><table><tr><th>${L('কোড','Code')}</th><th>${L('ছাড়','Off')}</th><th>${L('ব্যবহার','Used')}</th><th>${L('দেওয়া ছাড়','Discount given')}</th><th>${L('আয়','Revenue')}</th><th>${L('মেয়াদ','Expiry')}</th></tr>${a.map(c=>{const u=U[c.code]||{n:0,d:0,r:0};return `<tr><td>${E(c.code)}</td><td>${c.type==='pct'?c.value+'%':E(fmt(c.value))}</td><td>${u.n}</td><td>${E(fmt(u.d))}</td><td>${E(fmt(u.r))}</td><td>${E(c.expiry||'—')}</td></tr>`;}).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();};
  function panel(box){
    const old=box.querySelector('#cp5');if(old)old.remove();
    const all=DB.settings.coupons||[];if(!all.length)return;
    const U=usage(),codes=new Set(all.map(c=>c.code));let dsc=0,rev=0,n=0;Object.keys(U).forEach(k=>{if(codes.has(k)){dsc+=U[k].d;rev+=U[k].r;n+=U[k].n;}});
    const days=[];for(let i=13;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);days.push({d,n:Object.keys(U).filter(k=>codes.has(k)).reduce((a,k)=>a+(U[k].days[d]||0),0)});}
    const mx=Math.max(1,...days.map(x=>x.n));
    const top=all.map(c=>({c,u:U[c.code]})).filter(x=>x.u).sort((a,b)=>b.u.r-a.u.r).slice(0,4);
    const idle=all.filter(c=>!dead(c)&&!U[c.code]&&!(c.used>0)).slice(0,5),exp=all.filter(soon).slice(0,4),fin=all.filter(c=>!c.off&&((c.expiry&&new Date(c.expiry+'T23:59:59')<new Date())||(c.limit>0&&(c.used||0)>=c.limit))).length;
    const w=document.createElement('div');w.id='cp5';w.className='cp5';
    w.innerHTML=`<div class="cp5-top"><div class="cp5-k"><small>${L('কুপনে দেওয়া মোট ছাড়','Total discount given')}</small><b class="bad" data-no-i18n>${E(fmt(dsc))}</b></div><div class="cp5-k"><small>${L('কুপনসহ বিলের আয়','Revenue with coupons')}</small><b data-no-i18n>${E(fmt(rev))}</b></div><div class="cp5-k"><small>${L('আসল ব্যবহার','Actual uses')}</small><b data-no-i18n>${N(n)}</b></div></div>
    <div class="cp5-c"><h4>📊 ${L('গত ১৪ দিনের কুপন ব্যবহার','Coupon uses, last 14 days')}</h4><div class="cp5-tr">${days.map(x=>`<div title="${x.d}: ${x.n}"><b data-no-i18n>${x.n?N(x.n):''}</b><i style="height:${x.n?Math.max(8,Math.round(x.n/mx*100)):2}%"></i></div>`).join('')}</div></div>
    ${top.length?`<div class="cp5-c"><h4>🏆 ${L('সেরা কুপন (আয় অনুযায়ী)','Best coupons (by revenue)')}</h4>${top.map(x=>`<div class="cp5-r"><span data-no-i18n><b class="as-code">${E(x.c.code)}</b><br><small>${N(x.u.n)} ${L('বার','uses')} · ${L('ছাড়','off')} ${E(fmt(x.u.d))}</small></span><b data-no-i18n>${E(fmt(x.u.r))}</b></div>`).join('')}</div>`:''}
    ${exp.length?`<div class="cp5-c"><h4>⏳ ${L('শিগগির শেষ হচ্ছে','Expiring soon')}</h4>${exp.map(c=>`<div class="cp5-r"><span data-no-i18n><b class="as-code">${E(c.code)}</b> <small>${E(c.expiry)}</small></span><span class="as-act"><button class="btn btn-ghost btn-sm" onclick="cp5Extend('${E(c.code)}',7)">+${L('৭ দিন','7d')}</button><button class="btn btn-ghost btn-sm" onclick="cp5Extend('${E(c.code)}',30)">+${L('৩০ দিন','30d')}</button></span></div>`).join('')}</div>`:''}
    ${idle.length?`<div class="cp5-c"><h4>💤 ${L('চালু কিন্তু কখনো ব্যবহার হয়নি','Active but never used')}</h4><div class="cp5-ids">${idle.map(c=>`<span class="as-code" data-no-i18n>${E(c.code)}</span>`).join('')}</div><small class="cp5-n">${L('কোডটি ক্রেতাদের সাথে শেয়ার করুন বা বন্ধ করুন','Share these codes with customers or switch them off')}</small></div>`:''}
    <div class="cp5-bar"><input type="search" placeholder="${L('কোড খুঁজুন…','Search code…')}" oninput="cp5Q(this.value)"><button class="btn btn-ghost btn-sm" onclick="cp5Clean()" ${fin?'':'disabled'}>🧹 ${L('শেষ কুপন মুছুন','Delete finished')} (<span data-no-i18n>${N(fin)}</span>)</button><button class="btn btn-ghost btn-sm" onclick="cp5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>`;
    const cards=box.querySelector('.sa-cards,.as-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'afterbegin',w);
  }
  const p=_asPages.find(x=>x.id==='coupons');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{panel(box);}catch(e){console.error(e);}return r;};}
  setTimeout(()=>{try{if(typeof asInit==='function')asInit();}catch(e){}},700);
})();
