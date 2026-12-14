/* ══ দৈনিক সারসংক্ষেপ প্লাস ২ (v197): দিন শেষের চেকলিস্ট, মাসের ক্যালেন্ডার, দিনের নোট, একই বারের গড়ের সাথে তুলনা ══ */
(function(){
  'use strict';
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=x=>en()?String(x):_asBn(x);
  const E=s=>_esc(String(s==null?'':s));
  const money=n=>fmt(Math.round(n));
  const CK='ss_ds_close',NK='ss_ds_notes';
  const lsj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
  const svj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const dAdd=(d,k)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+k);return localDate(x);};
  const cur=()=>_ds.d||today();

  // কোন কোন আইটেম আছে (স্বয়ংক্রিয় ✓ বা হাতে ✓)
  function items(d){
    const c=_dsCalc(d),m=lsj(CK,{})[d]||{},isT=d===today();
    const bk=localStorage.getItem('ss_last_backup'),bkOk=bk&&localDate(new Date(bk))===d;
    const dueN=(typeof getDueSales==='function'?getDueSales():[]).length;
    return [
      {k:'cash',t:L('ক্যাশ গণনা করেছি','Counted the cash'),auto:!!c.cc,s:c.cc?(c.cc.diff===0?L('মিলেছে','Matched'):L('পার্থক্য ','Diff ')+money(c.cc.diff)):''},
      {k:'exp',t:L('আজকের খরচ লিখেছি','Recorded expenses'),auto:c.exp>0,s:c.exp>0?money(c.exp):L('খরচ না থাকলে ✔ দিন','Tick if none')},
      {k:'due',t:L('বাকি তাগাদা দেখেছি','Reviewed dues'),auto:false,s:dueN?L(N(dueN)+'টি বাকি বিল আছে',dueN+' open dues'):L('কোনো বাকি নেই','No open dues')},
      {k:'stock',t:L('কম স্টক দেখেছি','Checked low stock'),auto:c.low===0,s:c.low?L(N(c.low)+'টি পণ্য কম',c.low+' items low'):L('সব ঠিক','All fine')},
      {k:'bk',t:L('ব্যাকআপ নিয়েছি','Took a backup'),auto:!!bkOk,s:isT?'':L('শুধু আজকের জন্য','Today only')},
      {k:'sent',t:L('সারসংক্ষেপ পাঠিয়েছি/কপি করেছি','Sent / copied the summary'),auto:false,s:''}
    ].map(i=>Object.assign(i,{done:i.auto||!!m[i.k]}));
  }
  window.ds4Tick=function(k,on){const a=lsj(CK,{}),d=cur();a[d]=a[d]||{};if(on)a[d][k]=1;else delete a[d][k];svj(CK,a);asRender('dailysum');};
  window.ds4Close=function(){const a=lsj(CK,{}),d=cur();a[d]=a[d]||{};a[d].closed=Date.now();svj(CK,a);toast(L('দিন বন্ধ হিসেবে চিহ্নিত ✔','Day marked closed ✔'),'success');asRender('dailysum');};
  window.ds4Reopen=function(){const a=lsj(CK,{}),d=cur();if(a[d])delete a[d].closed;svj(CK,a);asRender('dailysum');};
  window.ds4Note=function(v){const a=lsj(NK,{}),d=cur();if(v.trim())a[d]=v.trim().slice(0,400);else delete a[d];svj(NK,a);const p=document.querySelector('.ds-msg');if(p)p.innerHTML=_asE(window._dsText(d)).replace(/\*([^*]+)\*/g,'<b>$1</b>');};
  // বার্তায় নোট যোগ
  const oT=window._dsText;
  window._dsText=function(d){let t=oT.apply(this,arguments);const n=lsj(NK,{})[d];if(n)t+='\n\n📝 '+L('নোট','Note')+': '+n;return t;};
  // পাঠালে/কপি করলে ✔
  ['dsWa','dsCopy'].forEach(f=>{const o=window[f];if(typeof o==='function')window[f]=function(){const r=o.apply(this,arguments);try{const a=lsj(CK,{}),d=cur();a[d]=a[d]||{};a[d].sent=1;svj(CK,a);setTimeout(()=>{const c=document.querySelector('.ds4-ck li[data-k="sent"] input');if(c)c.checked=true;},50);}catch(e){}return r;};});

  function streak(){let s=0,d=today();const a=lsj(CK,{});if(!(a[d]&&a[d].closed))d=dAdd(d,-1);while(a[d]&&a[d].closed&&s<400){s++;d=dAdd(d,-1);}return s;}

  // ── মাসের ক্যালেন্ডার ──
  function cal(d){
    const y=+d.slice(0,4),mo=+d.slice(5,7)-1,first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),lead=first.getDay();
    const tot={};(DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||s.status==='Returned')return;const k=localDate(s.time||s.date);if(k.slice(0,7)!==d.slice(0,7))return;tot[k]=(tot[k]||0)+(+s.total||0);});
    const vals=Object.values(tot),mx=Math.max(1,...vals),sum=vals.reduce((a,b)=>a+b,0),best=Object.entries(tot).sort((a,b)=>b[1]-a[1])[0];
    const closed=lsj(CK,{}),t=today();
    const wd=en()?['S','M','T','W','T','F','S']:['র','সো','ম','বু','বৃ','শু','শ'];
    let cells=wd.map(w=>`<b class="ds4-wd" aria-hidden="true">${w}</b>`).join('')+'<i></i>'.repeat(lead);
    for(let i=1;i<=days;i++){const k=`${d.slice(0,7)}-${String(i).padStart(2,'0')}`,v=tot[k]||0,lv=v?Math.min(4,Math.ceil(v/mx*4)):0,fut=k>t;
      cells+=`<button type="button" class="ds4-d l${lv}${k===d?' on':''}${k===t?' td':''}" ${fut?'disabled':''} onclick="dsSet('${k}')" title="${k}: ${money(v)}" aria-label="${k} ${money(v)}"><span data-no-i18n>${N(i)}</span>${closed[k]&&closed[k].closed?'<u>✔</u>':''}</button>`;}
    const mn=first.toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'});
    return `<div class="ds4-cal"><div class="ds4-ch"><button type="button" class="btn btn-ghost btn-sm" onclick="dsSet('${dAdd(d.slice(0,7)+'-01',-1)}')" aria-label="${L('আগের মাস','Previous month')}">‹</button><b>${E(mn)}</b><button type="button" class="btn btn-ghost btn-sm" ${d.slice(0,7)>=t.slice(0,7)?'disabled':''} onclick="dsSet('${localDate(new Date(y,mo+1,1))>t?t:localDate(new Date(y,mo+1,1))}')" aria-label="${L('পরের মাস','Next month')}">›</button></div>
      <div class="ds4-gr">${cells}</div><p class="pf-n" data-no-i18n>${L('মাসের মোট','Month total')}: <b>${money(sum)}</b>${best?` · ${L('সেরা দিন','Best day')} ${N(+best[0].slice(8))} (${money(best[1])})`:''}</p></div>`;
  }

  // ── একই বারের গড় ──
  function bench(d){
    const c=_dsCalc(d);let s=0,n=0;for(let w=1;w<=4;w++){const r=_dsCalc(dAdd(d,-7*w)).rev;if(r>0){s+=r;n++;}}
    if(!n)return '';const avg=s/n,p=avg?Math.round((c.rev-avg)/avg*100):0;
    const wd=new Date(d+'T00:00:00').toLocaleDateString(en()?'en-GB':'bn-BD',{weekday:'long'});
    return `<div class="ds4-b ${p>=0?'up':'dn'}" data-no-i18n><span>${L(`গত ${N(n)}টি ${wd}-এর গড় ${money(avg)}`,`Avg of last ${n} ${wd}s: ${money(avg)}`)}</span><b>${p>=0?'▲':'▼'} ${N(Math.abs(p))}%</b></div>`;
  }

  function block(){
    const d=cur(),I=items(d),done=I.filter(i=>i.done).length,a=lsj(CK,{})[d]||{},closed=!!a.closed,note=lsj(NK,{})[d]||'',st=streak();
    const pc=Math.round(done/I.length*100);
    return `<div class="ds4" id="ds4"><div class="ds4-g">${cal(d)}
      <div class="ds4-ck"><div class="ds4-ckh"><h4>✅ ${L('দিন শেষের চেকলিস্ট','End-of-day checklist')}</h4><span class="ds4-pc ${closed?'ok':''}" data-no-i18n>${closed?L('বন্ধ ✔','Closed ✔'):N(done)+'/'+N(I.length)}</span></div>
        <div class="ds4-pr" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div>
        <ul>${I.map(i=>`<li data-k="${i.k}" class="${i.done?'on':''}"><label><input type="checkbox" ${i.done?'checked':''} ${i.auto?'disabled':''} onchange="ds4Tick('${i.k}',this.checked)"><span>${i.t}</span></label><small data-no-i18n>${E(i.s)}${i.auto?' · '+L('স্বয়ংক্রিয়','auto'):''}</small></li>`).join('')}</ul>
        <label class="ds4-nl" for="ds4Nt">📝 ${L('আজকের নোট (বার্তায় যাবে)','Day note (added to the message)')}</label><textarea id="ds4Nt" rows="2" maxlength="400" oninput="ds4Note(this.value)" placeholder="${L('যেমন: বৃষ্টির কারণে বিক্রি কম','e.g. slow day due to rain')}">${E(note)}</textarea>
        <div class="ds4-ac">${closed?`<button type="button" class="btn btn-ghost btn-sm" onclick="ds4Reopen()">↺ ${L('আবার খুলুন','Reopen')}</button>`:`<button type="button" class="btn btn-primary btn-sm" onclick="ds4Close()">🔒 ${L('দিন বন্ধ করুন','Close the day')}</button>`}${st?`<span class="ds4-st" data-no-i18n>🔥 ${L(N(st)+' দিন টানা বন্ধ','Closed '+st+(st===1?' day':' days')+' in a row')}</span>`:''}</div></div></div>${bench(d)}</div>`;
  }

  const p=(typeof _asPages!=='undefined'?_asPages:[]).find(x=>x.id==='dailysum');
  if(p){const o=p.render;p.render=function(box){const r=o.apply(this,arguments);try{
    const ref=box.querySelector('.ds3-msgbar');if(ref)ref.insertAdjacentHTML('beforebegin',block());else box.insertAdjacentHTML('beforeend',block());
  }catch(e){console.error(e);}return r;};}
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"দিন শেষের চেকলিস্ট":"End-of-day checklist"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
