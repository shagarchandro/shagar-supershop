/* ══ কাস্টমার সেগমেন্ট ও মেসেজ (v82) ══ */
const _cs={f:'vip'};
const _CS_SEG={vip:['👑 সেরা কাস্টমার','সবচেয়ে বেশি কেনাকাটা করেন'],reg:['🔁 নিয়মিত','৩+ বার কিনেছেন, গত ৩০ দিনে এসেছেন'],new:['🌱 নতুন','প্রথমবার কিনেছেন, গত ৩০ দিনে'],risk:['⏳ হারিয়ে যেতে পারেন','৩১–৬০ দিন আসেননি'],sleep:['😴 ঘুমন্ত','৬০ দিনের বেশি আসেননি']};
const _CS_TPL={vip:'প্রিয় {name}, আপনি আমাদের সেরা কাস্টমারদের একজন। ধন্যবাদ! পরের কেনাকাটায় বিশেষ ছাড় আপনার জন্য। — {shop}',reg:'প্রিয় {name}, আপনার নিয়মিত কেনাকাটার জন্য ধন্যবাদ! নতুন পণ্য এসেছে, একবার ঘুরে যান। — {shop}',new:'প্রিয় {name}, আমাদের থেকে কেনাকাটা করার জন্য ধন্যবাদ! আবার আসবেন। — {shop}',risk:'প্রিয় {name}, অনেকদিন দেখা হয়নি! আপনার জন্য নতুন অফার অপেক্ষা করছে। — {shop}',sleep:'প্রিয় {name}, আপনাকে মিস করছি! ফিরে এলে বিশেষ ছাড় পাবেন। — {shop}'};
function _csData(){
  const m={};
  [...(DB.orders||[]),...(DB.sales||[])].forEach(o=>{if(o.status==='Cancelled'||!o.custName||o.custName==='সাধারণ কাস্টমার')return;const k=(o.custPhone||o.custName).trim(),t=o.time||o.date;
    const r=m[k]||(m[k]={name:o.custName,phone:o.custPhone||'',n:0,sp:0,last:'',first:t});r.n++;r.sp+=+o.total||0;if(!r.last||t>r.last)r.last=t;if(t<r.first)r.first=t;});
  const L=Object.values(m),now=Date.now(),sp=L.map(x=>x.sp).sort((a,b)=>b-a),cut=sp[Math.max(0,Math.ceil(L.length*0.2)-1)]||0;
  L.forEach(x=>{x.age=Math.floor((now-new Date(x.last))/864e5);x.seg=x.n>=2&&x.sp>=cut&&x.age<=60?'vip':x.age>60?'sleep':x.age>30?'risk':x.n>=3?'reg':x.n===1&&x.age<=30?'new':'reg';});
  return L.sort((a,b)=>b.sp-a.sp);
}
function csSet(f){_cs.f=f;asRender('segments');}
function csTpl(){const t=_asLS('ss_seg_tpl',{});return Object.assign({},_CS_TPL,t);}
function csEdit(){const t=csTpl();openModal('মেসেজ টেমপ্লেট',`<p class="pf-n">{name} = কাস্টমারের নাম, {shop} = দোকানের নাম</p>${Object.keys(_CS_SEG).map(k=>`<div class="form-group"><label>${_CS_SEG[k][0]}</label><textarea id="cst_${k}" rows="2" style="width:100%">${_asE(t[k])}</textarea></div>`).join('')}`,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button><button class="btn btn-primary" onclick="csSaveTpl()">💾 সেভ</button>`);}
function csSaveTpl(){const o={};Object.keys(_CS_SEG).forEach(k=>{o[k]=$('cst_'+k).value||_CS_TPL[k];});_asSv('ss_seg_tpl',o);closeModal();toast('টেমপ্লেট সেভ হয়েছে ✅','success');}
function csMsg(k,seg){const x=_csData().find(c=>(c.phone||c.name)===k);if(!x||!x.phone){toast('এই কাস্টমারের ফোন নম্বর নেই','warn');return;}
  const t=csTpl()[seg].replace('{name}',x.name).replace('{shop}',DB.settings.name||'SuperShop');window.open(`https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent(t)}`,'_blank');}
function csExport(f){const L=_csData();asExport(f,'customer-segments','কাস্টমার সেগমেন্ট',[['নাম','ফোন','সেগমেন্ট','কেনাকাটা','মোট খরচ','শেষ কেনা (দিন আগে)']].concat(L.map(x=>[x.name,x.phone,_CS_SEG[x.seg][0],x.n,Math.round(x.sp),x.age])));}
function _csRender(box){
  const L=_csData(),by=k=>L.filter(x=>x.seg===k),rows=by(_cs.f);
  box.innerHTML=`<div class="toolbar"><div class="sr-tabs cs-tabs">${Object.keys(_CS_SEG).map(k=>`<button class="${k===_cs.f?'on':''}" onclick="csSet('${k}')">${_CS_SEG[k][0]} <small>${_asBn(by(k).length)}</small></button>`).join('')}</div><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="csEdit()">✏️ টেমপ্লেট</button><button class="btn btn-ghost btn-sm" onclick="csExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="csExport('xlsx')">Excel</button></div>
  ${asCards([['মোট কাস্টমার',_asBn(L.length)+' জন'],['সেরা কাস্টমারের খরচ',fmt(by('vip').reduce((a,x)=>a+x.sp,0))],['ঝুঁকিতে + ঘুমন্ত',_asBn(by('risk').length+by('sleep').length)+' জন',by('sleep').length?'bad':''],['গড় খরচ / কাস্টমার',fmt(L.length?L.reduce((a,x)=>a+x.sp,0)/L.length:0)]])}
  <p class="pf-n cs-d">${_CS_SEG[_cs.f][1]}</p>
  ${rows.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>কাস্টমার</th><th>কেনাকাটা</th><th>মোট খরচ</th><th>শেষ কেনা</th><th></th></tr></thead><tbody>${rows.map(x=>`<tr><td data-l="কাস্টমার"><b>${_asE(x.name)}</b><small>${_asE(x.phone||'ফোন নেই')}</small></td><td data-l="কেনাকাটা">${_asBn(x.n)} বার</td><td data-l="মোট খরচ">${fmt(x.sp)}</td><td data-l="শেষ কেনা">${x.age?_asBn(x.age)+' দিন আগে':'আজ'}</td><td class="as-act"><button class="btn btn-ghost btn-sm" ${x.phone?'':'disabled'} onclick="csMsg('${_asE((x.phone||x.name).replace(/'/g,''))}','${_cs.f}')">💬 WhatsApp</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">এই সেগমেন্টে এখন কেউ নেই</div>'}`;
}
asReg({id:'segments',icon:'🎯',label:'কাস্টমার সেগমেন্ট',title:'কাস্টমার সেগমেন্ট',sub:'কে সেরা, কে হারিয়ে যাচ্ছে — আলাদা করে WhatsApp বার্তা পাঠান',after:'customers',staff:false,render:_csRender});
