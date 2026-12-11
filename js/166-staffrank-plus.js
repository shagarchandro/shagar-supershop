/* ══ স্টাফ র‍্যাংকিং প্লাস (v139): ৩০ দিন ট্যাব, পডিয়াম, আগের সময়ের সাথে তুলনা, ছাড়ের হার সতর্কতা, কমিশন ক্যালকুলেটর, স্টাফ বিস্তারিত, প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_srE(String(s==null?'':s));
  const N=v=>en()?String(v):_srBn(v);
  const D=864e5,sod=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const nameOf=s=>s.type==='online'||s.payment==='Online'?L('🌐 অনলাইন অর্ডার','🌐 Online orders'):(s.staffName||L('👤 মালিক / অজানা','👤 Owner / unknown'));
  const valid=s=>s.status!=='Cancelled'&&s.status!=='Returned'&&!s.refunded;
  function range(p){
    const n=new Date(),t=sod(n);
    if(p==='today')return [t,null,new Date(t-D),t];
    if(p==='week'){const a=new Date(Date.now()-6*864e5);return [sod(a),null,new Date(sod(a)-7*D),sod(a)];}
    if(p==='30'){const a=new Date(t-29*D);return [a,null,new Date(a-30*D),a];}
    if(p==='month'){const a=new Date(n.getFullYear(),n.getMonth(),1),pa=new Date(n.getFullYear(),n.getMonth()-1,1);return [a,null,pa,a];}
    return [null,null,null,null];
  }
  function gather(a,b){
    const m={};(DB.sales||[]).forEach(s=>{if(!valid(s))return;const d=new Date(s.time||s.date);if(a&&(isNaN(d)||d<a))return;if(b&&(isNaN(d)||d>=b))return;
      const k=nameOf(s),r=m[k]||(m[k]={name:k,bills:0,sum:0,disc:0,items:0});r.bills++;r.sum+=+s.total||0;r.disc+=+s.discount||0;r.items+=(s.items||[]).reduce((x,i)=>x+(+i.qty||0),0);});
    return m;
  }
  if(typeof _SR_P!=='undefined'&&!_SR_P.some(x=>x[0]==='30'))_SR_P.splice(3,0,['30','৩০ দিন']);
  const od=window._srData;
  if(typeof od==='function')window._srData=function(){
    if(_srP!=='30')return od.apply(this,arguments);
    const [a]=range('30'),m=gather(a,null),rows=Object.values(m).sort((x,y)=>y.sum-x.sum);return {rows,tot:rows.reduce((s,r)=>s+r.sum,0)};
  };
  const comm=()=>{try{return +localStorage.getItem('ss_sr_comm')||0;}catch(e){return 0;}};
  window.sr5Comm=function(v){try{localStorage.setItem('ss_sr_comm',String(Math.max(0,Math.min(100,+v||0))));}catch(e){}srRender();};
  window.sr5View=function(i){
    const {rows}=_srData(),r=rows[i];if(!r)return;const [a]=range(_srP);
    const mine=(DB.sales||[]).filter(s=>valid(s)&&nameOf(s)===r.name&&(!a||new Date(s.time||s.date)>=a));
    const days=[];const t=sod(new Date());for(let k=13;k>=0;k--)days.push({k:localDate(new Date(t-k*D)),v:0});
    const hrs=new Array(24).fill(0),prod={},pay={};
    mine.forEach(s=>{const d=days.find(x=>x.k===localDate(s.time));if(d)d.v+=+s.total||0;hrs[new Date(s.time).getHours()]+=+s.total||0;pay[s.payment||'Other']=(pay[s.payment||'Other']||0)+(+s.total||0);(s.items||[]).forEach(it=>{const e=prod[it.name]||(prod[it.name]={n:it.name,q:0,v:0});e.q+=+it.qty||0;e.v+=(+it.price||0)*(+it.qty||0);});});
    const mx=Math.max(1,...days.map(x=>x.v)),pk=hrs.indexOf(Math.max(...hrs)),tp=Object.values(prod).sort((x,y)=>y.v-x.v).slice(0,5),hl=h=>`${h%12||12}${h<12?'am':'pm'}`;
    openModal('👤 '+E(r.name),`<div class="sr5-kv" data-no-i18n><span>${L('বিক্রি','Sales')}<b>${E(fmt(r.sum))}</b></span><span>${L('বিল','Bills')}<b>${N(r.bills)}</b></span><span>${L('গড় বিল','Avg bill')}<b>${E(fmt(r.sum/r.bills))}</b></span><span>${L('ব্যস্ত সময়','Peak hour')}<b>${Math.max(...hrs)>0?hl(pk):'—'}</b></span></div>
      <h4 class="sr5-h">${L('শেষ ১৪ দিন','Last 14 days')}</h4><div class="sr5-sp">${days.map(x=>`<i title="${E(x.k)}: ${E(fmt(x.v))}" style="height:${x.v?Math.max(8,Math.round(x.v/mx*100)):3}%"></i>`).join('')}</div>
      <h4 class="sr5-h">${L('সবচেয়ে বেশি বিক্রি করা পণ্য','Top products sold')}</h4>${tp.map(x=>`<div class="sr5-li" data-no-i18n><span>${E(x.n)}</span><small>×${x.q}</small><b>${E(fmt(x.v))}</b></div>`).join('')||'—'}
      <h4 class="sr5-h">${L('পেমেন্ট ধরন','Payment mix')}</h4><div class="sr5-pay" data-no-i18n>${Object.entries(pay).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`<span>${E(k)} <b>${r.sum?Math.round(v/r.sum*100):0}%</b></span>`).join('')}</div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
  };
  window.sr5Print=function(){
    const {rows,tot}=_srData();if(!rows.length){toast(L('প্রিন্ট করার মতো তথ্য নেই','Nothing to print'),'warn');return;}
    const c=comm(),lab=(_SR_P.find(x=>x[0]===_srP)||[])[1],w=window.open('','_blank');if(!w)return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Staff</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;font-size:13px;text-align:left}</style><h2>🏆 ${L('স্টাফ র‍্যাংকিং','Staff ranking')} — ${E(lab)}</h2><p>${L('মোট বিক্রি','Total sales')}: <b>${E(fmt(tot))}</b></p><table><tr><th>#</th><th>${L('নাম','Name')}</th><th>${L('বিল','Bills')}</th><th>${L('বিক্রি','Sales')}</th><th>${L('ছাড়','Discount')}</th>${c?`<th>${L('কমিশন','Commission')} ${c}%</th>`:''}</tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${E(r.name)}</td><td>${r.bills}</td><td>${E(fmt(r.sum))}</td><td>${E(fmt(r.disc))}</td>${c?`<td>${E(fmt(r.sum*c/100))}</td>`:''}</tr>`).join('')}</table><script>onload=()=>print()<\/script>`);w.document.close();
  };
  function decorate(){
    const box=$('srBody');if(!box)return;const {rows,tot}=_srData();if(!rows.length)return;
    const old=box.querySelector('#sr5');if(old)old.remove();
    const [a,b,pa,pb]=range(_srP),prev=pa?gather(pa,pb):null,c=comm(),medal=['🥈','🥇','🥉'],ord=[1,0,2];
    const pod=rows.slice(0,3).length>=2?`<div class="sr5-pod" aria-label="${L('শীর্ষ ৩','Top 3')}">${ord.filter(i=>rows[i]).map(i=>`<div class="p${i}"><span class="m">${medal[ord.indexOf(i)]}</span><b data-no-i18n>${E(rows[i].name)}</b><em data-no-i18n>${E(fmt(rows[i].sum))}</em><small>${N(rows[i].bills)} ${L('বিল','bills')}</small></div>`).join('')}</div>`:'';
    const w=document.createElement('div');w.id='sr5';w.className='sr5';
    w.innerHTML=`${pod}<div class="sr5-tool"><label>💰 ${L('কমিশন হার','Commission rate')} <input type="number" min="0" max="100" step="0.5" value="${c||''}" placeholder="%" onchange="sr5Comm(this.value)" aria-label="${L('কমিশন শতাংশ','Commission percent')}" style="width:70px"> %</label>${c?`<span data-no-i18n>${L('মোট কমিশন','Total commission')}: <b>${E(fmt(tot*c/100))}</b></span>`:''}<span class="spacer"></span><button class="btn btn-ghost btn-sm" onclick="sr5Print()">🖨️ ${L('প্রিন্ট','Print')}</button></div>`;
    const cards=box.querySelector('.sr-cards');(cards||box.firstChild).insertAdjacentElement(cards?'afterend':'beforebegin',w);
    box.querySelectorAll('.sr-row').forEach((row,i)=>{
      const r=rows[i];if(!r||row.dataset.sr5)return;row.dataset.sr5='1';
      const nm=row.querySelector('.sr-nm'),meta=row.querySelector('.sr-meta');
      let chips='';
      if(prev){const p=prev[r.name];if(p&&p.sum>0){const g=(r.sum-p.sum)/p.sum*100;chips+=`<span class="sr5-d ${g>=0?'up':'dn'}" data-no-i18n title="${L('আগের সময়ের তুলনায়','vs previous period')}">${g>=0?'▲':'▼'} ${Math.abs(g).toFixed(0)}%</span>`;}else if(r.sum>0)chips+=`<span class="sr5-d new">${L('নতুন','New')}</span>`;}
      const gross=r.sum+r.disc,dr=gross>0?r.disc/gross*100:0;
      if(dr>=10)chips+=`<span class="sr5-d warn" data-no-i18n title="${L('ছাড়ের হার বেশি','High discount rate')}">🏷️ ${dr.toFixed(0)}%</span>`;
      if(c)chips+=`<span class="sr5-d cm" data-no-i18n>💰 ${E(fmt(r.sum*c/100))}</span>`;
      if(nm&&chips)nm.insertAdjacentHTML('beforeend',`<span class="sr5-ch">${chips}</span>`);
      row.classList.add('sr5-click');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-label',L('বিস্তারিত দেখুন','View details')+': '+r.name);
      row.onclick=()=>sr5View(i);row.onkeydown=e=>{if(e.key==='Enter')sr5View(i);};
    });
  }
  const o=window.srRender;
  window.srRender=function(){const r=o.apply(this,arguments);try{decorate();}catch(e){console.error(e);}return r;};
})();
