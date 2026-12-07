/* ══ টাকা কথায় (v84) ══ */
const _TW='শূন্য,এক,দুই,তিন,চার,পাঁচ,ছয়,সাত,আট,নয়,দশ,এগারো,বারো,তেরো,চৌদ্দ,পনেরো,ষোলো,সতেরো,আঠারো,ঊনিশ,বিশ,একুশ,বাইশ,তেইশ,চব্বিশ,পঁচিশ,ছাব্বিশ,সাতাশ,আটাশ,ঊনত্রিশ,ত্রিশ,একত্রিশ,বত্রিশ,তেত্রিশ,চৌত্রিশ,পঁয়ত্রিশ,ছত্রিশ,সাঁইত্রিশ,আটত্রিশ,ঊনচল্লিশ,চল্লিশ,একচল্লিশ,বিয়াল্লিশ,তেতাল্লিশ,চুয়াল্লিশ,পঁয়তাল্লিশ,ছেচল্লিশ,সাতচল্লিশ,আটচল্লিশ,ঊনপঞ্চাশ,পঞ্চাশ,একান্ন,বায়ান্ন,তিপ্পান্ন,চুয়ান্ন,পঞ্চান্ন,ছাপ্পান্ন,সাতান্ন,আটান্ন,ঊনষাট,ষাট,একষট্টি,বাষট্টি,তেষট্টি,চৌষট্টি,পঁয়ষট্টি,ছেষট্টি,সাতষট্টি,আটষট্টি,ঊনসত্তর,সত্তর,একাত্তর,বাহাত্তর,তিয়াত্তর,চুয়াত্তর,পঁচাত্তর,ছিয়াত্তর,সাতাত্তর,আটাত্তর,ঊনআশি,আশি,একাশি,বিরাশি,তিরাশি,চুরাশি,পঁচাশি,ছিয়াশি,সাতাশি,আটাশি,ঊননব্বই,নব্বই,একানব্বই,বিরানব্বই,তিরানব্বই,চুরানব্বই,পঁচানব্বই,ছিয়ানব্বই,সাতানব্বই,আটানব্বই,নিরানব্বই'.split(',');
const _TE='Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' '),_TET='_ _ Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
function _twB(n){
  if(n===0)return _TW[0];const p=[];let r=n;
  const k=Math.floor(r/1e7);r%=1e7;if(k)p.push((k>=100?_twB(k):_TW[k])+' কোটি');
  const l=Math.floor(r/1e5);r%=1e5;if(l)p.push(_TW[l]+' লক্ষ');
  const t=Math.floor(r/1e3);r%=1e3;if(t)p.push(_TW[t]+' হাজার');
  const h=Math.floor(r/100);r%=100;if(h)p.push(_TW[h]+'শত');
  if(r)p.push(_TW[r]);return p.join(' ');
}
function _twE2(n){return n<20?_TE[n]:_TET[Math.floor(n/10)]+(n%10?' '+_TE[n%10]:'');}
function _twE(n){
  if(n===0)return 'Zero';const p=[];let r=n;
  const k=Math.floor(r/1e7);r%=1e7;if(k)p.push((k>=100?_twE(k):_twE2(k))+' Crore');
  const l=Math.floor(r/1e5);r%=1e5;if(l)p.push(_twE2(l)+' Lakh');
  const t=Math.floor(r/1e3);r%=1e3;if(t)p.push(_twE2(t)+' Thousand');
  const h=Math.floor(r/100);r%=100;if(h)p.push(_TE[h]+' Hundred');
  if(r)p.push(_twE2(r));return p.join(' ');
}
function takaWords(amount,lang){
  let a=Math.round(Math.abs(+amount)*100)/100;if(!isFinite(a)||a>=1e12)return '';
  const tk=Math.floor(a),ps=Math.round((a-tk)*100),neg=+amount<0;
  if(lang==='en')return (neg?'Minus ':'')+_twE(tk)+' Taka'+(ps?' and '+_twE2(ps)+' Paisa':'')+' Only';
  return (neg?'ঋণাত্মক ':'')+_twB(tk)+' টাকা'+(ps?' '+_TW[ps]+' পয়সা':'')+' মাত্র';
}
function twRun(){
  const v=$('twIn').value,o=$('twOut');
  if(v===''||isNaN(+v)){o.innerHTML='<div class="sr-empty">ওপরে টাকার অঙ্ক লিখুন</div>';return;}
  if(Math.abs(+v)>=1e12){o.innerHTML='<div class="sr-empty">এত বড় অঙ্ক সমর্থিত নয়</div>';return;}
  const bn=takaWords(v),en=takaWords(v,'en'),f=_asBn((+v).toLocaleString('en-IN',{maximumFractionDigits:2}));
  o.innerHTML=`<div class="tw-card"><small>বাংলায়</small><div class="tw-w">${_asE(bn)}</div><button class="btn btn-ghost btn-sm" onclick="twCopy('bn')">📋 কপি</button><button class="btn btn-ghost btn-sm" onclick="twCopy('full')">📋 ৳ অঙ্কসহ কপি</button></div>
  <div class="tw-card"><small>English</small><div class="tw-w en">${_asE(en)}</div><button class="btn btn-ghost btn-sm" onclick="twCopy('en')">📋 Copy</button></div>
  <p class="pf-n">অঙ্কসহ: ৳${f} (${_asE(bn)})</p>`;
}
function twCopy(k){
  const v=$('twIn').value,t=k==='en'?takaWords(v,'en'):k==='full'?'৳'+_asBn((+v).toLocaleString('en-IN',{maximumFractionDigits:2}))+' ('+takaWords(v)+')':takaWords(v);
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('কপি হয়েছে ✅','success')).catch(()=>openModal('কথায় টাকা','<textarea readonly style="width:100%;height:90px">'+_asE(t)+'</textarea>',''));
  const H=_asLS('ss_tw_hist',[]).filter(x=>x!==+v);H.unshift(+v);_asSv('ss_tw_hist',H.slice(0,8));twHist();
}
function twHist(){const h=$('twHist');if(!h)return;const H=_asLS('ss_tw_hist',[]);h.innerHTML=H.length?'সাম্প্রতিক: '+H.map(x=>`<button onclick="$('twIn').value=${x};twRun()">${_asBn(x.toLocaleString('en-IN'))}</button>`).join(''):'';}
function twLastBill(){const s=window._lastCompletedSale||(DB.sales||[])[0];if(!s){toast('কোনো বিল নেই','info');return;}$('twIn').value=s.total;twRun();}
function cxWords(){
  const r=(typeof _cx!=='undefined'&&_cx.fresh)?+_calcExpr:_cxEval(_calcExpr);
  if(r===null||isNaN(r)){toast('আগে একটি সংখ্যা বা হিসাব লিখুন','warn');return;}
  openModal('কথায় টাকা',`<div class="tw-card"><small>৳${_asE(_cxShow(r))}</small><div class="tw-w">${_asE(takaWords(r))}</div></div><div class="tw-card"><div class="tw-w en">${_asE(takaWords(r,'en'))}</div></div>`,`<button class="btn btn-primary" onclick="closeModal()">ঠিক আছে</button>`);
}
function _twRender(){const b=asBody('takawords');if(!b)return;if(!$('twIn')){b.innerHTML=`<div class="tw-in"><span>৳</span><input id="twIn" type="number" step="0.01" inputmode="decimal" placeholder="অঙ্ক লিখুন, যেমন 12450.50" oninput="twRun()" aria-label="টাকার অঙ্ক"><button class="btn btn-ghost btn-sm" onclick="twLastBill()">🧾 শেষ বিলের মোট</button></div><div id="twHist" class="tw-hist"></div><div id="twOut"></div>`;}twRun();twHist();setTimeout(()=>{const i=$('twIn');if(i)i.focus();},50);}
asReg({id:'takawords',icon:'🔤',label:'টাকা কথায়',title:'টাকা কথায়',sub:'যেকোনো অঙ্ক বাংলা ও ইংরেজিতে কথায় — রসিদ, চেক ও মেমোর জন্য',after:'sales',staff:true,render:_twRender});
