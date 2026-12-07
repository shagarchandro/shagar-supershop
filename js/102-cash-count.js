/* ══ শিফট শেষে ক্যাশ মেলানো (v82) ══ */
const _CC_D=[1000,500,200,100,50,20,10,5,2,1];
function _ccExpected(){
  try{if(typeof _kbClosing==='function'){const v=_kbClosing(today());if(isFinite(v))return Math.round(v);}}catch(e){}
  let fl=0;try{fl=(_asLS('ss_cash_float',{})[today()]||{}).amount||0;}catch(e){}
  return Math.round(fl+(DB.sales||[]).filter(s=>localDate(s.time)===today()&&s.payment==='Cash'&&s.status!=='Cancelled').reduce((a,s)=>a+(+s.total||0),0));
}
function ccCalc(){
  let t=0;_CC_D.forEach(d=>{const n=Math.max(0,Math.floor(+($('cc_'+d)||{}).value||0));t+=n*d;const s=$('ccs_'+d);if(s)s.textContent=n?fmt(n*d):'';});
  const ex=+($('cc_exp')||{}).value||0,df=t-ex;
  $('cc_tot').textContent=fmt(t);const e=$('cc_diff');e.textContent=(df>0?'+':'')+fmt(df);e.className=df===0?'st-ok':df>0?'cc-over':'st-bad';
  $('cc_lbl').textContent=df===0?'হিসাব মিলেছে ✅':df>0?'টাকা বেশি আছে':'টাকা কম আছে';return {t,ex,df};
}
function ccSave(){
  const {t,ex,df}=ccCalc();if(t<=0){toast('নোটের সংখ্যা লিখুন','warn');return;}
  const cnt={};_CC_D.forEach(d=>{const n=Math.floor(+$('cc_'+d).value||0);if(n)cnt[d]=n;});
  const L=_asLS('ss_cash_counts',[]);L.unshift({date:today(),time:new Date().toISOString(),counted:t,expected:ex,diff:df,note:$('cc_note').value||'',by:(typeof currentStaff!=='undefined'&&currentStaff)?currentStaff.name:(DB.adminUser||'Owner'),cnt});
  _asSv('ss_cash_counts',L.slice(0,90));toast('ক্যাশ গণনা সেভ হয়েছে ✅','success');
  try{logActivity('💵','ক্যাশ মেলানো',(df===0?'মিলেছে':'পার্থক্য '+fmt(df))+' · গোনা '+fmt(t));if(Math.abs(df)>=500)addNotif('ক্যাশে গরমিল','ক্যাশ গণনায় '+fmt(Math.abs(df))+(df<0?' কম':' বেশি')+' পাওয়া গেছে','warn');}catch(e){}
  asRender('cashcount');
}
function ccExport(f){asExport(f,'cash-count','ক্যাশ গণনা',[['তারিখ','সময়','যে গুনেছেন','সিস্টেমে থাকার কথা','আসলে আছে','পার্থক্য','নোট']].concat(_asLS('ss_cash_counts',[]).map(x=>[x.date,new Date(x.time).toLocaleTimeString('bn-BD'),x.by,x.expected,x.counted,x.diff,x.note])));}
function _ccRender(box){
  const H=_asLS('ss_cash_counts',[]),ex=_ccExpected(),over=H.filter(x=>x.diff!==0).length,sum=H.slice(0,30).reduce((a,x)=>a+x.diff,0);
  box.innerHTML=`<div class="toolbar"><div class="spacer"></div><button class="btn btn-ghost btn-sm" onclick="ccExport('csv')">CSV</button><button class="btn btn-ghost btn-sm" onclick="ccExport('xlsx')">Excel</button></div>
  <div class="cc-grid"><div class="cc-box"><h4 class="st-h">নোট ও কয়েন গুনুন</h4>${_CC_D.map(d=>`<div class="cc-r"><label for="cc_${d}">৳${_asBn(d)}</label><span>×</span><input id="cc_${d}" type="number" min="0" inputmode="numeric" oninput="ccCalc()"><b id="ccs_${d}"></b></div>`).join('')}</div>
  <div class="cc-box"><h4 class="st-h">মিলিয়ে দেখুন</h4><div class="cc-r"><label>সিস্টেমে থাকার কথা (৳)</label><input id="cc_exp" type="number" value="${ex}" oninput="ccCalc()"></div><p class="pf-n">ক্যাশবুকের আজকের ক্লোজিং থেকে নেওয়া — দরকারে বদলান</p>
  <div class="cc-res"><small>আসলে আছে</small><b id="cc_tot">৳0</b><small id="cc_lbl"></small><b id="cc_diff">৳0</b></div><input id="cc_note" class="cc-note" placeholder="নোট (ঐচ্ছিক) — যেমন: কেন কম হলো" maxlength="120"><button class="btn btn-primary" style="width:100%;margin-top:10px" onclick="ccSave()">💾 গণনা সেভ করুন</button></div></div>
  ${asCards([['মোট গণনা',_asBn(H.length)+' বার'],['গরমিল হয়েছে',_asBn(over)+' বার',over?'bad':''],['শেষ ৩০ গণনার মোট পার্থক্য',(sum>0?'+':'')+fmt(sum),sum<0?'bad':'']])}
  <h4 class="st-h">ইতিহাস</h4>${H.length?`<div class="table-wrap"><table class="as-tbl"><thead><tr><th>তারিখ</th><th>গুনেছেন</th><th>থাকার কথা</th><th>আসলে</th><th>পার্থক্য</th><th>নোট</th></tr></thead><tbody>${H.slice(0,30).map(x=>`<tr><td data-l="তারিখ">${x.date}</td><td data-l="গুনেছেন">${_asE(x.by)}</td><td data-l="থাকার কথা">${fmt(x.expected)}</td><td data-l="আসলে">${fmt(x.counted)}</td><td data-l="পার্থক্য" class="${x.diff===0?'st-ok':x.diff>0?'cc-over':'st-bad'}">${x.diff>0?'+':''}${fmt(x.diff)}</td><td data-l="নোট">${_asE(x.note)||'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="sr-empty">এখনো কোনো গণনা নেই</div>'}`;
  ccCalc();
}
asReg({id:'cashcount',icon:'💵',label:'ক্যাশ মেলানো',title:'ক্যাশ মেলানো',sub:'দিনের শেষে ড্রয়ারের আসল টাকা গুনে সিস্টেমের সঙ্গে মেলান',after:'cashbook',staff:true,render:_ccRender});
