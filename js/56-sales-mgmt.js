// ══════════════════════════════════════
//  💰 বিক্রয় ইতিহাস আপডেট: সারাংশ কার্ড, দ্রুত তারিখ বাটন, পেমেন্ট ভাগ বার,
//  সাজানো, বাকি/রিটার্ন চিহ্ন, "⋯ আরও" মেনু
// ══════════════════════════════════════
const _sm={sort:'',range:''};
const _SM_LBL={printA4Invoice:'A4 ইনভয়েস',downloadInvoicePDF:'PDF ডাউনলোড',openRefundModal:'রিটার্ন / ফেরত',deleteSale:'বিল মুছুন'};
function _smFiltered(){
  const q=($('salesSearch').value||'').toLowerCase(),from=$('salesFrom').value,to=$('salesTo').value,
    type=$('salesType').value,pay=$('salesPayment').value,br=($('salesBranch')||{value:''}).value;
  return DB.sales.filter(s=>(!q||s.id.toLowerCase().includes(q)||(s.custName||'').toLowerCase().includes(q)||(s.custPhone||'').includes(q))&&
    (!from||localDate(s.time)>=from)&&(!to||localDate(s.time)<=to)&&(!type||s.type===type)&&(!pay||s.payment===pay)&&(!br||s.branchId===br));
}
function smRange(k){
  const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return localDate(x);};
  const f=$('salesFrom'),t=$('salesTo');
  if(_sm.range===k||k==='all'){_sm.range='';f.value='';t.value='';}
  else{
    _sm.range=k;
    if(k==='today'){f.value=t.value=d(0);}
    else if(k==='yesterday'){f.value=t.value=d(1);}
    else if(k==='week'){f.value=d(6);t.value=d(0);}
    else if(k==='month'){f.value=d(0).slice(0,8)+'01';t.value=d(0);}
  }
  salePage=1;renderSales();
}
function smSort(v){_sm.sort=v;salePage=1;renderSales();}
function _smOrdered(){
  const l=DB.sales.slice(),t=s=>new Date(s.time).getTime();
  const S={old:(a,b)=>t(a)-t(b),high:(a,b)=>b.total-a.total,low:(a,b)=>a.total-b.total,due:(a,b)=>(b.dueAmount||0)-(a.dueAmount||0)||t(b)-t(a),new:(a,b)=>t(b)-t(a)}[_sm.sort||'new'];
  return l.sort(S);
}
function _smBar(){
  const page=$('page-sales'),st=$('salesStats');if(!page) return;
  st.style.display='none';
  let bar=$('smBar');
  if(!bar){bar=document.createElement('div');bar.id='smBar';st.insertAdjacentElement('beforebegin',bar);}
  const list=_smFiltered(),live=list.filter(s=>!s.refunded);
  const rev=live.reduce((a,s)=>a+s.total,0),due=list.reduce((a,s)=>a+(+s.dueAmount||0),0);
  const ref=list.filter(s=>s.refunded),avg=live.length?rev/live.length:0;
  const on=live.filter(s=>s.type==='online').reduce((a,s)=>a+s.total,0);
  // আগের সমপরিমাণ সময়ের সাথে তুলনা
  let grow='';const from=$('salesFrom').value,to=$('salesTo').value;
  if(from&&to){
    const d1=new Date(from),days=Math.max(1,Math.round((new Date(to)-d1)/86400000)+1),pt=new Date(d1.getTime()-86400000),pf=new Date(pt.getTime()-(days-1)*86400000);
    const a=localDate(pf),b=localDate(pt),prev=DB.sales.filter(s=>!s.refunded&&localDate(s.time)>=a&&localDate(s.time)<=b).reduce((x,s)=>x+s.total,0);
    if(prev>0){const g=(rev-prev)/prev*100;grow=`<em class="${g>=0?'up':'down'}">${g>=0?'▲':'▼'} ${Math.abs(g).toFixed(1)}%</em>`;}
  }
  const card=(ic,v,l,cls,extra)=>`<div class="sm-card ${cls||''}"><span class="sm-ic" aria-hidden="true">${ic}</span><span><b>${v}${extra||''}</b><small>${l}</small></span></div>`;
  // পেমেন্ট ভাগ
  const by={};live.forEach(s=>{const k=s.payment||'Other';by[k]=(by[k]||0)+s.total;});
  const keys=Object.keys(by).sort((a,b)=>by[b]-by[a]),cols=['#16a34a','#3b82f6','#f59e0b','#a855f7','#64748b'];
  const split=rev>0?`<div class="sm-split" role="img" aria-label="পেমেন্ট ভাগ">${keys.map((k,i)=>`<span style="flex:${by[k]};background:${cols[i%5]}" title="${_esc(k)}"></span>`).join('')}</div>
    <div class="sm-legend">${keys.map((k,i)=>`<span data-no-i18n><i style="background:${cols[i%5]}"></i>${_esc(k)} ${Math.round(by[k]/rev*100)}%</span>`).join('')}</div>`:'';
  const chip=(k,l)=>`<button type="button" class="${_sm.range===k?'on':''}" aria-pressed="${_sm.range===k}" onclick="smRange('${k}')">${l}</button>`;
  bar.innerHTML=`<div class="sm-cards">${card('💰',fmt(rev),'মোট রাজস্ব','',grow)}${card('🧾',live.length,'মোট বিল','')}${card('📊',fmt(avg),'গড় বিল','')}${card('🌐',fmt(on),'অনলাইন বিক্রয়','')}${card('📒',fmt(due),'বাকি পড়ে আছে',due?'warn':'')}${card('↩️',ref.length,'রিটার্ন বিল',ref.length?'bad':'')}</div>
    ${split}
    <div class="sm-ranges" role="group" aria-label="দ্রুত তারিখ">${chip('today','আজ')}${chip('yesterday','গতকাল')}${chip('week','গত ৭ দিন')}${chip('month','এই মাস')}${chip('all','সব সময়')}</div>`;
  if(!$('smSortWrap')){
    const sp=page.querySelector('.toolbar .spacer'),w=document.createElement('label');w.id='smSortWrap';w.className='sm-sort';
    w.innerHTML='<span>সাজান</span><select id="smSortSel" onchange="smSort(this.value)"><option value="">নতুন আগে</option><option value="old">পুরনো আগে</option><option value="high">মোট বেশি আগে</option><option value="low">মোট কম আগে</option><option value="due">বাকি বেশি আগে</option></select>';
    sp.insertAdjacentElement('beforebegin',w);
  }
  $('smSortSel').value=_sm.sort;
}
function _smDecorate(){
  document.querySelectorAll('#salesBody tr').forEach(tr=>{
    const code=tr.querySelector('code');if(!code||tr.dataset.sm) return;
    const s=DB.sales.find(x=>x.id===code.textContent.trim());if(!s) return;
    tr.dataset.sm='1';tr.classList.add('sm-row');
    if(s.refunded) tr.classList.add('sm-ref');else if(s.dueAmount>0) tr.classList.add('sm-due');
    const n=(s.items||[]).reduce((a,i)=>a+(+i.qty||0),0),en=window.LANG==='en';
    tr.children[1].insertAdjacentHTML('beforeend',`<small class="sm-sub" data-no-i18n>🛍️ ${n} ${en?'items':'টি পণ্য'}${s.custPhone?' · '+_esc(s.custPhone):''}</small>`);
    const tp=tr.children[3].querySelector('.badge');if(tp) tp.textContent=s.type==='online'?(en?'Online':'অনলাইন'):(en?'Offline':'অফলাইন');
    const d=new Date(s.time);
    tr.children[5].insertAdjacentHTML('beforeend',`<small class="sm-sub" data-no-i18n>${d.toLocaleTimeString(en?'en-US':'bn-BD',{hour:'numeric',minute:'2-digit'})}</small>`);
    const act=tr.lastElementChild,btns=[...act.children];
    const fn=b=>((b.getAttribute('onclick')||'').match(/^(\w+)/)||[])[1];
    const keep=btns.filter(b=>/printReceipt|openCollectDueModal/.test(fn(b)||'')||(b.tagName==='SPAN'));
    const rest=btns.filter(b=>!keep.includes(b));
    keep.forEach(b=>act.appendChild(b));
    if(rest.length){
      const w=document.createElement('span');w.className='pm-more-wrap';
      w.innerHTML='<button type="button" class="btn btn-ghost btn-sm pm-more" aria-label="আরও অ্যাকশন" aria-haspopup="true" onclick="pmMenu(this)">⋯</button><div class="pm-menu" role="menu"></div>';
      rest.forEach(b=>{
        if(fn(b)==='printA4Invoice') b.textContent='📄';
        b.classList.remove('btn-sm');b.setAttribute('role','menuitem');
        b.insertAdjacentHTML('beforeend',`<span class="pm-lbl">${_esc(_SM_LBL[fn(b)]||b.title||'')}</span>`);
        w.lastChild.appendChild(b);
      });
      act.appendChild(w);
    }
    act.classList.add('sm-act');
  });
}
(function(){
  const orig=window.renderSales;
  window.renderSales=function(){
    const full=DB.sales;
    try{DB.sales=_smOrdered();var r=orig.apply(this,arguments);}finally{DB.sales=full;}
    try{_smBar();_smDecorate();}catch(e){console.error(e);}
    return r;
  };
})();
