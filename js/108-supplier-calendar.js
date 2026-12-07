/* ══ সাপ্লায়ার পেমেন্ট ক্যালেন্ডার (v84) ══ */
const _scDef=()=>+localStorage.getItem('ss_sup_terms')||15;
function _scAdd(d,n){const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return localDate(x);}
function _scData(){
  const m=_asLS('ss_grn_due',{}),td=today();
  return (DB.settings.grns||[]).filter(g=>grnDue(g)>0).map(g=>{const due=m[g.id]||_scAdd(g.date,_scDef()),days=Math.round((new Date(due+'T00:00:00')-new Date(td+'T00:00:00'))/864e5);return {g,due,days,amt:grnDue(g)};}).sort((a,b)=>a.days-b.days);
}
function scTerms(v){localStorage.setItem('ss_sup_terms',v);toast('ডিফল্ট মেয়াদ '+_asBn(v)+' দিন ✅','success');asRender('suppcal');}
function scDue(id,v){const m=_asLS('ss_grn_due',{});if(v)m[id]=v;else delete m[id];_asSv('ss_grn_due',m);asRender('suppcal');}
function scExport(f){asExport(f,'supplier-dues','সাপ্লায়ার বাকি',[['সাপ্লায়ার','GRN','চালান','মোট','বাকি','দেওয়ার তারিখ','অবস্থা']].concat(_scData().map(x=>[x.g.supplier,x.g.id,x.g.invoice||'',x.g.total,x.amt,x.due,x.days<0?'দেরি '+(-x.days)+' দিন':x.days+' দিন পরে'])));}
function _scRender(box){
  const A=_scData(),td=today(),late=A.filter(x=>x.days<0),wk=A.filter(x=>x.days>=0&&x.days<=7),sum=a=>a.reduce((s,x)=>s+x.amt,0);
  const strip=[];for(let i=0;i<14;i++){const d=_scAdd(td,i),v=sum(A.filter(x=>i===0?x.days<=0:x.due===d)),dt=new Date(d+'T00:00:00');strip.push(`<div class="sc-d${v?' has':''}${i===0&&late.length?' late':''}" title="${i===0&&late.length?'আজ + দেরি হওয়া':''}"><small>${dt.toLocaleDateString('bn-BD',{weekday:'short'})}</small><b>${_asBn(dt.getDate())}</b><span>${v?fmt(v).replace('.00',''):''}</span></div>`);}
  box.innerHTML=`<div class="toolbar"><label class="ro-lb">নতুন GRN-এর ডিফল্ট মেয়াদ <select onchange="scTerms(this.value)">${[7,15,30,45,60].map(n=>`<option value="${n}" ${n===_scDef()?'selected':''}>${_asBn(n)} দিন</option>`).join('')}</select></label><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="scExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="scExport('xlsx')">Excel</button></div>
  ${asCards([['মোট দেনা',fmt(sum(A)),A.length?'bad':''],['দেরি হয়েছে',fmt(sum(late))+' ('+_asBn(late.length)+'টি)',late.length?'bad':''],['আগামী ৭ দিনে',fmt(sum(wk))],['সাপ্লায়ার',_asBn(new Set(A.map(x=>x.g.supplier)).size)+' জন']])}
  <h4 class="st-h">আগামী ১৪ দিন</h4><div class="sc-strip">${strip.join('')}</div>
  <h4 class="st-h">দেনার তালিকা</h4>${A.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>সাপ্লায়ার</th><th>বাকি</th><th>দেওয়ার তারিখ</th><th>অবস্থা</th><th></th></tr></thead><tbody>${A.map(x=>`<tr><td data-l="সাপ্লায়ার"><b>${_asE(x.g.supplier)}</b><small>${_asE(x.g.id)}${x.g.invoice?' · '+_asE(x.g.invoice):''} · মোট ${fmt(x.g.total)}</small></td><td data-l="বাকি"><b>${fmt(x.amt)}</b></td><td data-l="দেওয়ার তারিখ"><input type="date" value="${x.due}" onchange="scDue('${_asE(x.g.id)}',this.value)" aria-label="দেওয়ার তারিখ"></td><td data-l="অবস্থা"><span class="ro-b ${x.days<0?'bad':x.days<=7?'warn':'ok'}">${x.days<0?'দেরি '+_asBn(-x.days)+' দিন':x.days===0?'আজ':_asBn(x.days)+' দিন পরে'}</span></td><td class="as-act"><button class="btn btn-primary btn-sm" onclick="openPaySupplierModal('${_asE(x.g.id)}')">💸 পরিশোধ</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">কোনো সাপ্লায়ারের দেনা নেই 🎉</div>'}`;
}
(function(){const o=window.recordSupplierPayment;if(o)window.recordSupplierPayment=function(){const r=o.apply(this,arguments);setTimeout(()=>{const p=$('page-suppcal');if(p&&p.classList.contains('active'))asRender('suppcal');},80);return r;};})();
asReg({id:'suppcal',icon:'📆',label:'সাপ্লায়ার পেমেন্ট',title:'সাপ্লায়ার পেমেন্ট ক্যালেন্ডার',sub:'কোন সাপ্লায়ারকে কবে কত দিতে হবে — দেরি হলে লাল চিহ্ন',after:'purchase',render:_scRender});
