/* ══ পণ্য ব্যবস্থাপনা প্লাস ৪ (v159): ক্যাটাগরি চিপ (সংখ্যাসহ), ABC শ্রেণি (৩০ দিনের আয় অনুযায়ী) + ফিল্টার, "কতদিনের স্টক" চিহ্ন ও ফিল্টার, সারি-তে ব্যাজ ══
   লোড হয় js/52-product-mgmt.js-এর ঠিক পরে — যাতে পরের স্তরগুলো (সারাংশ/ফ্ল্যাগ) পুরো তালিকা দেখে */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const N=v=>en()?String(v):_asBn(v);
  const S={abc:'all',low:false};
  let cache=null;
  function calc(){
    const from=Date.now()-30*864e5,q={},rv={};
    (DB.sales||[]).forEach(s=>{if(s.status==='Cancelled'||new Date(s.time||s.date)<from)return;(s.items||[]).forEach(i=>{q[i.productId||i.name]=(q[i.productId||i.name]||0)+(+i.qty||0);rv[i.productId||i.name]=(rv[i.productId||i.name]||0)+(+i.qty||0)*(+i.price||0);});});
    const act=DB.products.filter(p=>p.active!==false),key=p=>(rv[p.id]!==undefined?p.id:p.name);
    const ranked=act.map(p=>({p,r:rv[p.id]!==undefined?rv[p.id]:(rv[p.name]||0),q:q[p.id]!==undefined?q[p.id]:(q[p.name]||0)})).sort((a,b)=>b.r-a.r);
    const tot=ranked.reduce((a,x)=>a+x.r,0)||1;let cum=0;const m={};
    ranked.forEach(x=>{if(x.r<=0){m[x.p.id]={c:'N',days:null};return;}cum+=x.r;const c=(cum-x.r)/tot<.7?'A':(cum-x.r)/tot<.9?'B':'C';m[x.p.id]={c,days:x.q>0?x.p.stock/(x.q/30):null,rev:x.r};});
    const cnt={A:0,B:0,C:0,N:0,low:0};Object.keys(m).forEach(id=>{cnt[m[id].c]++;const p=DB.products.find(x=>x.id===id);if(p&&p.stock>0&&m[id].days!==null&&m[id].days<7)cnt.low++;});
    return {m,cnt};
  }
  const pass=(p,c)=>{const i=c.m[p.id];if(!i)return S.abc==='all'&&!S.low;if(S.abc!=='all'&&i.c!==S.abc)return false;if(S.low&&!(p.stock>0&&i.days!==null&&i.days<7))return false;return true;};
  const o=window.renderProducts;
  window.renderProducts=function(){
    const full=DB.products;let r;cache=calc();
    try{
      if(S.abc!=='all'||S.low)DB.products=full.filter(p=>pass(p,cache));
      r=o.apply(this,arguments);
    }finally{DB.products=full;}
    try{bar();decorate();}catch(e){console.error(e);}
    return r;
  };
  window.pm5Abc=function(v){S.abc=S.abc===v?'all':v;prodPage=1;renderProducts();};
  window.pm5Low=function(){S.low=!S.low;prodPage=1;renderProducts();};
  window.pm5Cat=function(id){const s=$('prodCatFilter');if(s){s.value=s.value===id?'':id;}prodPage=1;renderProducts();};
  function decorate(){
    if(!cache)return;
    document.querySelectorAll('#productsBody tr').forEach(tr=>{
      const id=(tr.querySelector('.prod-chk')||{}).value,i=id&&cache.m[id];if(!i||tr.dataset.pm5)return;tr.dataset.pm5='1';
      const tds=tr.querySelectorAll('td'),nm=tds[2],st=tds[7];
      if(nm&&i.c!=='N')nm.insertAdjacentHTML('beforeend',`<span class="pm5-abc ${i.c}" title="${L('৩০ দিনের আয় অনুযায়ী শ্রেণি','30-day revenue class')} ${i.c}" data-no-i18n>${i.c}</span>`);
      if(st&&i.days!==null){const d=Math.round(i.days),cl=d<7?'bad':d<14?'warn':'';st.insertAdjacentHTML('beforeend',`<small class="pm5-days ${cl}" data-no-i18n title="${L('বর্তমান বিক্রির গতিতে স্টক কতদিন চলবে','Days of stock at current sales speed')}">≈ ${N(Math.min(d,999))} ${L('দিন','d')}</small>`);}
    });
  }
  function bar(){
    const page=$('page-products');if(!page)return;let w=$('pm5');
    if(!w){w=document.createElement('div');w.id='pm5';w.className='pm5';const tb=page.querySelector('.toolbar');if(tb)tb.insertAdjacentElement('beforebegin',w);else return;}
    const cur=($('prodCatFilter')||{}).value||'',cnt={};DB.products.forEach(p=>{if(p.active!==false)cnt[p.cat]=(cnt[p.cat]||0)+1;});
    const cats=(DB.cats||[]).filter(c=>cnt[c.id]).sort((a,b)=>cnt[b.id]-cnt[a.id]);
    const c=cache?cache.cnt:{A:0,B:0,C:0,N:0,low:0};
    w.innerHTML=`<div class="pm5-row" role="group" aria-label="${L('ক্যাটাগরি','Category')}"><button class="pm5-ch${cur?'':' on'}" onclick="pm5Cat('${_esc(cur)}')" ${cur?'':'disabled'}>${L('সব','All')} <b data-no-i18n>${N(DB.products.filter(p=>p.active!==false).length)}</b></button>${cats.map(k=>`<button class="pm5-ch${cur===k.id?' on':''}" onclick="pm5Cat('${_esc(k.id)}')"><span data-no-i18n>${_esc(k.icon||'')} ${_esc(k.name)}</span> <b data-no-i18n>${N(cnt[k.id])}</b></button>`).join('')}</div>
    <div class="pm5-row" role="group" aria-label="ABC"><span class="pm5-lb" title="${L('গত ৩০ দিনের আয় অনুযায়ী: A = সেরা ৭০% আয়, B = পরের ২০%, C = বাকি','Last 30 days revenue: A = top 70%, B = next 20%, C = rest')}">ABC ⓘ</span>${[['A','🅰️'],['B','🅱️'],['C','©️'],['N','💤']].map(([k,ic])=>`<button class="pm5-ch abc-${k}${S.abc===k?' on':''}" onclick="pm5Abc('${k}')">${ic} ${k==='N'?L('বিক্রি নেই','No sales'):L('শ্রেণি ','Class ')+(k==='N'?'':k)} <b data-no-i18n>${N(c[k])}</b></button>`).join('')}<button class="pm5-ch${S.low?' on':''}" onclick="pm5Low()">⏳ ${L('৭ দিনের কম স্টক','Under 7 days of stock')} <b data-no-i18n>${N(c.low)}</b></button></div>`;
  }
})();
