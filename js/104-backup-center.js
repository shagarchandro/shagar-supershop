/* ══ ব্যাকআপ কেন্দ্র (v82) ══ */
const _bkInt=()=>+localStorage.getItem('ss_bk_int')||7;
function _bkDays(){const l=localStorage.getItem('ss_last_backup');return l?Math.floor((Date.now()-new Date(l).getTime())/864e5):null;}
function bkInt(v){localStorage.setItem('ss_bk_int',v);toast('রিমাইন্ডার '+_asBn(v)+' দিনে একবার ✅','success');asRender('backupcenter');}
function bkNow(){try{exportAllData();}catch(e){toast('ব্যাকআপ হয়নি','error');return;}const H=_asLS('ss_bk_hist',[]);H.unshift({t:new Date().toISOString(),p:DB.products.length,s:DB.sales.length,o:DB.orders.length});_asSv('ss_bk_hist',H.slice(0,15));setTimeout(()=>asRender('backupcenter'),300);}
function _bkUsage(){const r=[];let tot=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('ss_'))continue;const n=(k.length+(localStorage.getItem(k)||'').length)*2;tot+=n;r.push([k,n]);}return {tot,rows:r.sort((a,b)=>b[1]-a[1]).slice(0,8)};}
const _bkKb=n=>_asBn((n/1024).toFixed(n>102400?0:1))+' KB';
function _bkRender(box){
  const d=_bkDays(),iv=_bkInt(),late=d===null||d>=iv,u=_bkUsage(),H=_asLS('ss_bk_hist',[]),last=localStorage.getItem('ss_last_backup'),pct=Math.min(100,u.tot/(5*1024*1024)*100),mx=u.rows[0]?u.rows[0][1]:1;
  box.innerHTML=`<div class="pf-hero ${late?'bad':'ok'}"><small>${late?(d===null?'এখনো ব্যাকআপ নেওয়া হয়নি':'ব্যাকআপ নেওয়ার সময় হয়েছে'):'ডেটা সুরক্ষিত আছে'}</small><b>${last?(d?_asBn(d)+' দিন আগে':'আজ'):'—'}</b><span>${last?new Date(last).toLocaleString('bn-BD'):''}</span></div>
  <div class="toolbar"><button class="btn btn-primary btn-sm" onclick="bkNow()">💾 এখনই ব্যাকআপ নিন</button><button class="btn btn-ghost btn-sm" onclick="$('restoreFileInput')&&$('restoreFileInput').click()">📂 ব্যাকআপ থেকে ফেরান</button><div class="spacer"></div><label class="ro-lb">রিমাইন্ডার <select onchange="bkInt(this.value)">${[3,7,14,30].map(n=>`<option value="${n}" ${n===iv?'selected':''}>${_asBn(n)} দিনে একবার</option>`).join('')}</select></label></div>
  ${asCards([['পণ্য',_asBn(DB.products.length)+'টি'],['বিক্রির রেকর্ড',_asBn(DB.sales.length)+'টি'],['অর্ডার',_asBn(DB.orders.length)+'টি'],['ব্রাউজারে ডেটার আকার',_bkKb(u.tot),pct>70?'bad':'']])}
  <div class="pf-cols"><div><h4 class="st-h">জায়গা কোথায় যাচ্ছে (সীমা প্রায় ৫ MB)</h4><div class="sr-bar" style="height:10px"><i style="width:${pct}%;background:${pct>70?'#e03131':'#0b7a4b'}"></i></div><div class="pf-box" style="margin-top:10px">${u.rows.map(([k,n])=>`<div class="pf-r"><span>${_asE(k.replace('ss_',''))}</span><div class="sr-bar"><i style="width:${n/mx*100}%"></i></div><b>${_bkKb(n)}</b></div>`).join('')}</div></div>
  <div><h4 class="st-h">সাম্প্রতিক ব্যাকআপ</h4><div class="pf-box">${H.length?H.slice(0,8).map(h=>`<div class="pf-r"><span>${new Date(h.t).toLocaleString('bn-BD')}</span><small>${_asBn(h.p)} পণ্য · ${_asBn(h.s)} বিক্রি</small></div>`).join(''):'<p class="pf-n">এই পেজ থেকে নেওয়া ব্যাকআপ এখানে দেখাবে</p>'}</div></div></div>
  <p class="pf-n">💡 ব্যাকআপ ফাইল ফোন বা পেনড্রাইভে সরিয়ে রাখুন। ব্রাউজারের ডেটা মুছলে ব্যাকআপ ছাড়া ফেরত পাওয়া যায় না।</p>`;
}
asReg({id:'backupcenter',icon:'🛡️',label:'ব্যাকআপ কেন্দ্র',title:'ব্যাকআপ কেন্দ্র',sub:'শেষ ব্যাকআপ, রিমাইন্ডার ও ডেটা কতটা জায়গা নিচ্ছে একনজরে',after:'activity',render:_bkRender});
/* মেয়াদ পেরোলে লগইনের পর দিনে একবার সতর্কতা */
setTimeout(()=>{try{if(typeof isAdmin!=='undefined'&&isAdmin){const d=_bkDays(),t=today();if((d===null||d>=_bkInt())&&localStorage.getItem('ss_bk_warned')!==t){localStorage.setItem('ss_bk_warned',t);toast('💾 ব্যাকআপ নেওয়ার সময় হয়েছে — ব্যাকআপ কেন্দ্র দেখুন','warn');}}}catch(e){}},9000);
