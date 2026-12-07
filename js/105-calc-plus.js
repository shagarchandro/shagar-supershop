/* ══ ক্যালকুলেটর প্লাস (v83) ══ */
const _cx={tab:'basic',tool:'disc',hist:false,fresh:false};
const _CX_OPS='+−×÷';
const _cxBn=s=>s;
function _cxFmtNum(m){const [a,b]=m.split('.');return a.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(b!==undefined?'.'+b:'');}
function _cxShow(s){return String(s).replace(/\d+(?:\.\d*)?/g,_cxFmtNum);}
function _cxEval(s){
  if(s===''||s==='Error')return null;
  if(!/^[0-9+\-−×÷*/().%√\s]*$/.test(s))return null;
  let e=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  const o=(e.match(/\(/g)||[]).length-(e.match(/\)/g)||[]).length;if(o>0)e+=')'.repeat(o);else if(o<0)return null;
  e=e.replace(/[+\-*/.]+$/,'');if(e==='')return null;
  e=_calcResolvePercent(e).replace(/√\(/g,'Math.sqrt(').replace(/√(\d+(?:\.\d+)?)/g,'Math.sqrt($1)').replace(/(\d|\))\s*\(/g,'$1*(').replace(/\)\s*(\d)/g,')*$1').replace(/(\d)\s*Math/g,'$1*Math');
  try{const r=Function('"use strict";return ('+e+')')();return isFinite(r)?Math.round(r*1e8)/1e8:null;}catch(x){return null;}
}
const _cxLast=()=>_calcExpr.slice(-1);
const _cxIsOp=c=>_CX_OPS.includes(c);
const _cxCurNum=()=>{const m=_calcExpr.match(/(\d*\.?\d*)$/);return m?m[1]:'';};
function calcInput(val){
  if(!$('calcDisplay'))return;
  const L=_cxLast(),digit=/^[0-9]$/.test(val);
  if(_calcExpr==='Error'&&val!=='C'&&val!=='⌫'){_calcExpr='';}
  if(val==='C'){_calcExpr='';_cx.fresh=false;}
  else if(val==='⌫'){_calcExpr=_calcExpr.slice(0,-1);_cx.fresh=false;}
  else if(val==='='){
    if(!_calcExpr){calcUpdateDisplay();return;}
    const r=_cxEval(_calcExpr);
    if(r===null){_calcExpr='Error';}
    else{const rs=String(r);if(rs!==_calcExpr){_calcHistory.unshift({expr:_calcExpr,result:rs});_calcHistory=_calcHistory.slice(0,20);try{localStorage.setItem('ss_calc_history',JSON.stringify(_calcHistory));}catch(e){}}
      _calcExpr=rs;_cx.fresh=true;}
  }
  else if(digit){if(_cx.fresh){_calcExpr='';_cx.fresh=false;}if(L===')'||L==='%')_calcExpr+='×';_calcExpr+=val;}
  else if(val==='.'){if(_cx.fresh){_calcExpr='';_cx.fresh=false;}if(_cxCurNum().includes('.'))return;if(L===')'||L==='%')_calcExpr+='×';_calcExpr+=(/\d$/.test(L)?'':'0')+'.';}
  else if(_cxIsOp(val)){_cx.fresh=false;
    if(!_calcExpr){if(val==='−')_calcExpr='−';}
    else if(_calcExpr==='−'){/* কিছু না */}
    else if(val==='−'&&(L==='×'||L==='÷'))_calcExpr+=val;
    else if(_cxIsOp(L)||L==='.'){const p=_calcExpr.slice(-2,-1);_calcExpr=_calcExpr.slice(0,(_cxIsOp(p)&&val!=='−')?-2:-1);if(L==='.'||_calcExpr||val==='−')_calcExpr+=val;}
    else if(L==='('){if(val==='−')_calcExpr+=val;}
    else _calcExpr+=val;}
  else if(val==='%'){if(/[\d)]/.test(L)){_calcExpr+='%';_cx.fresh=false;}}
  else if(val==='('){if(_cx.fresh){_calcExpr='';_cx.fresh=false;}if(/[\d)%]/.test(L))_calcExpr+='×';_calcExpr+='(';}
  else if(val===')'){const o=(_calcExpr.match(/\(/g)||[]).length-(_calcExpr.match(/\)/g)||[]).length;if(o>0&&/[\d)%]/.test(L))_calcExpr+=')';}
  else if(val==='√'){if(_cx.fresh){_calcExpr='';_cx.fresh=false;}if(/[\d)%]/.test(L))_calcExpr+='×';_calcExpr+='√';}
  else if(val==='x²'){const r=_cxEval(_calcExpr);if(r!==null){_calcExpr=String(Math.round(r*r*1e8)/1e8);_cx.fresh=true;}}
  else if(val==='±'){const m=_calcExpr.match(/\(−(\d*\.?\d+)\)$/);if(m)_calcExpr=_calcExpr.slice(0,m.index)+m[1];else{const n=_calcExpr.match(/(\d*\.?\d+)$/);if(n)_calcExpr=_calcExpr.slice(0,n.index)+'(−'+n[1]+')';else if(_calcExpr==='')_calcExpr='−';}}
  else{_calcExpr+=val;}
  calcUpdateDisplay();
}
function calcUpdateDisplay(){
  const d=$('calcDisplay');if(!d)return;
  const t=_calcExpr||'0';d.textContent=_cxShow(t);d.classList.toggle('sm',t.length>11);d.classList.toggle('xs',t.length>18);
  const p=$('calcPreview');if(p){const r=(_calcExpr&&_calcExpr!=='Error'&&!_cx.fresh)?_cxEval(_calcExpr):null;p.textContent=(r!==null&&String(r)!==_calcExpr&&/[+−×÷%√()]/.test(_calcExpr.replace(/^−/,'')))?'= '+_cxShow(r):(_calcExpr==='Error'?'হিসাবে ভুল আছে':'');p.classList.toggle('err',_calcExpr==='Error');}
}
function renderCalcHistory(){
  const el=$('calcHistoryList');if(!el)return;
  el.innerHTML=_calcHistory.length?_calcHistory.map((h,i)=>`<div class="cx-h" onclick="calcUseHistory(${i})" title="ব্যবহার করুন"><span>${_asE(_cxShow(h.expr))}</span><b>= ${_asE(_cxShow(h.result))}</b></div>`).join(''):'<div class="cx-h cx-none">কোনো হিসাব নেই</div>';
}
function calcUseHistory(i){const h=_calcHistory[i];if(!h)return;_calcExpr=String(h.result);_cx.fresh=true;calcUpdateDisplay();}
function calcCopyResult(){
  const r=_calcExpr==='Error'?null:(_cx.fresh?+_calcExpr:_cxEval(_calcExpr));
  if(r===null||isNaN(r)){toast('কপি করার মতো ফলাফল নেই','warn');return;}
  (navigator.clipboard?navigator.clipboard.writeText(String(r)):Promise.reject()).then(()=>toast('📋 কপি হয়েছে: '+_cxShow(r),'success')).catch(()=>toast('কপি করা যায়নি','warn'));
}
function _calcCurrentValue(){const r=_cxEval(_calcExpr);return r===null?0:r;}
function calcMemoryAdd(sign){const r=_cxEval(_calcExpr);if(r===null){toast('আগে একটি সংখ্যা বা হিসাব লিখুন','warn');return;}_calcMemory+=sign*r;_calcMemory=Math.round(_calcMemory*1e8)/1e8;try{localStorage.setItem('ss_calc_memory',_calcMemory);}catch(e){}updateCalcMemoryBadge();toast((sign>0?'M+ ':'M− ')+'মেমোরি: '+_cxShow(_calcMemory),'success');}
function calcMemoryRecall(){const s=String(_calcMemory);if(_cx.fresh||_calcExpr===''){_calcExpr=s;_cx.fresh=false;}else{if(/[\d)%]/.test(_cxLast()))_calcExpr+='×';_calcExpr+=s;}calcUpdateDisplay();}
function updateCalcMemoryBadge(){const b=$('calcMemBadge');if(b){b.style.display=_calcMemory!==0?'inline-block':'none';b.textContent='M '+_cxShow(_calcMemory);}}
/* ── ব্যবসার হিসাব ── */
const _CX_T={
  disc:{l:'ছাড়',f:[['p','দাম (৳)'],['d','ছাড় (%)']],run:v=>{const s=v.p*v.d/100;return [['ছাড়ের টাকা',s],['ছাড়ের পর দাম',v.p-s,1]];}},
  tax:{l:'ভ্যাট',f:[['p','টাকা (৳)'],['r','ভ্যাট (%)']],run:v=>{const t=v.p*v.r/100,b=v.p-v.p/(1+v.r/100);return [['ভ্যাট যোগ করলে',v.p+t,1],['ভ্যাট যোগ করলে ভ্যাট',t],['ভ্যাটসহ দাম থেকে আসল দাম',v.p-b],['তাতে ভ্যাট ছিল',b]];}},
  profit:{l:'লাভ',f:[['c','কেনা দাম (৳)'],['s','বিক্রি দাম (৳)']],run:v=>{const p=v.s-v.c;return [['লাভ / ক্ষতি',p,1],['কেনা দামের ওপর %',v.c?p/v.c*100:0,0,'%'],['বিক্রি দামের ওপর (মার্জিন) %',v.s?p/v.s*100:0,0,'%']];}},
  price:{l:'দাম ঠিক',f:[['c','কেনা দাম (৳)'],['m','চাই লাভ (%)']],run:v=>[['কেনা দামের ওপর '+v.m+'% লাভে বিক্রি',v.c*(1+v.m/100),1],['বিক্রি দামের ওপর '+v.m+'% মার্জিনে',v.m<100?v.c/(1-v.m/100):0]]},
  split:{l:'ভাগ',f:[['b','মোট বিল (৳)'],['n','কতজন']],run:v=>[['প্রতিজনের ভাগ',v.n>0?v.b/v.n:0,1]]},
  change:{l:'ফেরত',f:[['b','বিল (৳)'],['g','দিয়েছে (৳)']],run:v=>[[v.g>=v.b?'ফেরত দিতে হবে':'আরও চাই',Math.abs(v.g-v.b),1]]}
};
const _cxVals={};
function cxTab(t){_cx.tab=t;cxPaint();}
function cxTool(t){_cx.tool=t;cxPaint();}
function cxHist(){_cx.hist=!_cx.hist;const h=$('calcHistoryList');if(h)h.style.display=_cx.hist?'block':'none';const b=$('cxHistBtn');if(b)b.classList.toggle('on',_cx.hist);}
function cxRun(){
  const T=_CX_T[_cx.tool],v={};T.f.forEach(([k])=>{v[k]=parseFloat(($('cxf_'+k)||{}).value);_cxVals[_cx.tool+k]=($('cxf_'+k)||{}).value;});
  const out=$('cxOut');if(!out)return;
  if(T.f.some(([k])=>isNaN(v[k]))){out.innerHTML='<div class="cx-n">ওপরের ঘরগুলো পূরণ করুন</div>';return;}
  out.innerHTML=T.run(v).map(([l,x,hl,u],i)=>{const n=Math.round(x*100)/100;return `<div class="cx-r${hl?' hl':''}"><span>${_asE(l)}</span><b>${_asE(_cxShow(n))}${u||''}</b>${u?'':`<button title="ক্যালকুলেটরে নিন" onclick="cxUse(${n})">↳</button>`}</div>`;}).join('');
}
function cxUse(n){_calcExpr=String(n);_cx.fresh=true;calcUpdateDisplay();cxTab('basic');}
function cxPaint(){
  const w=$('calcWidget');if(!w)return;
  w.querySelectorAll('.cx-tab').forEach(b=>b.classList.toggle('on',b.dataset.t===_cx.tab));
  $('cxBasic').style.display=_cx.tab==='basic'?'block':'none';$('cxBiz').style.display=_cx.tab==='biz'?'block':'none';
  if(_cx.tab==='biz'){const T=_CX_T[_cx.tool];
    $('cxBiz').innerHTML=`<div class="cx-chips">${Object.keys(_CX_T).map(k=>`<button class="${k===_cx.tool?'on':''}" onclick="cxTool('${k}')">${_CX_T[k].l}</button>`).join('')}</div><div class="cx-form">${T.f.map(([k,l])=>`<label>${l}<input id="cxf_${k}" type="number" inputmode="decimal" step="any" value="${_asE(_cxVals[_cx.tool+k]||'')}" oninput="cxRun()"></label>`).join('')}</div>${_cx.tool==='change'?'<div class="cx-chips">'+[100,500,1000,2000,5000].map(n=>`<button onclick="$('cxf_g').value=${n};cxRun()">${_cxShow(n)}</button>`).join('')+'</div>':''}<div id="cxOut"></div><button class="cx-use" onclick="cxUseBill()">বর্তমান ক্যালকুলেটরের সংখ্যা প্রথম ঘরে বসান</button>`;cxRun();}
}
function cxUseBill(){const r=_cxEval(_calcExpr),f=_CX_T[_cx.tool].f[0][0],i=$('cxf_'+f);if(r===null){toast('ক্যালকুলেটরে কোনো সংখ্যা নেই','warn');return;}i.value=r;cxRun();}
function _cxBuild(){
  const w=$('calcWidget');if(!w||w.dataset.cx)return;w.dataset.cx='1';
  const B=(l,v,c='',t='')=>`<button class="calc-btn ${c}" onclick="calcInput('${v}')"${t?` title="${t}"`:''}>${l}</button>`;
  w.innerHTML=`<div id="calcDragHandle" class="cx-head"><div class="cx-tabs"><button class="cx-tab on" data-t="basic" onclick="cxTab('basic')">🧮 ক্যালকুলেটর</button><button class="cx-tab" data-t="biz" onclick="cxTab('biz')">🏪 ব্যবসার হিসাব</button></div><span id="calcMemBadge" class="cx-mem" style="display:none"></span><button class="cx-x" onclick="toggleCalculator()" aria-label="বন্ধ">✕</button></div>
  <div id="cxBasic"><div id="calcHistoryList" style="display:none"></div>
  <div class="cx-screen"><div class="cx-tools"><button id="cxHistBtn" onclick="cxHist()" title="হিসাবের ইতিহাস">🕘</button><button onclick="calcCopyResult()" title="ফলাফল কপি">📋</button><button onclick="window.cxWords&&cxWords()" title="কথায় লিখুন">🔤</button><button onclick="clearCalcHistory()" title="ইতিহাস মুছুন">🗑️</button></div><div id="calcPreview" class="cx-prev"></div><div class="calc-display" id="calcDisplay">0</div></div>
  <div class="cx-mrow"><button class="calc-btn op" onclick="calcMemoryClear()" title="মেমোরি মুছুন">MC</button><button class="calc-btn op" onclick="calcMemoryRecall()" title="মেমোরি থেকে আনুন">MR</button><button class="calc-btn op" onclick="calcMemoryAdd(-1)" title="মেমোরি থেকে বিয়োগ">M−</button><button class="calc-btn op" onclick="calcMemoryAdd(1)" title="মেমোরিতে যোগ">M+</button></div>
  <div class="calc-grid cx-grid">${B('C','C','op')}${B('(','(','op')}${B(')',')','op')}${B('⌫','⌫','op')}${B('7','7')}${B('8','8')}${B('9','9')}${B('÷','÷','op')}${B('4','4')}${B('5','5')}${B('6','6')}${B('×','×','op')}${B('1','1')}${B('2','2')}${B('3','3')}${B('−','−','op')}${B('±','±','op','চিহ্ন বদল')}${B('0','0')}${B('.','.')}${B('+','+','op')}${B('√','√','op','বর্গমূল')}${B('x²','x²','op','বর্গ')}${B('%','%','op')}${B('=','=','eq')}</div></div>
  <div id="cxBiz" style="display:none"></div>`;
  renderCalcHistory();updateCalcMemoryBadge();calcUpdateDisplay();
}
(function(){
  const o=window.toggleCalculator;window.toggleCalculator=function(){_cxBuild();const r=o.apply(this,arguments);try{cxPaint();calcUpdateDisplay();}catch(e){}return r;};
  setTimeout(_cxBuild,400);
  document.addEventListener('keydown',e=>{const w=$('calcWidget');if(!w||!w.classList.contains('show'))return;const a=document.activeElement;if(a&&['INPUT','TEXTAREA','SELECT'].includes(a.tagName))return;
    if(e.key==='('||e.key===')'){calcInput(e.key);e.preventDefault();}else if(e.key==='Delete'){calcInput('C');e.preventDefault();}},true);
  document.addEventListener('paste',e=>{const w=$('calcWidget');if(!w||!w.classList.contains('show'))return;const a=document.activeElement;if(a&&['INPUT','TEXTAREA'].includes(a.tagName))return;
    const t=((e.clipboardData||window.clipboardData).getData('text')||'').replace(/,/g,'').trim();if(!t||t.length>60||!/^[0-9+\-*/().%×÷−\s]+$/.test(t))return;
    e.preventDefault();_calcExpr='';_cx.fresh=false;t.replace(/\s/g,'').split('').forEach(c=>calcInput(c==='-'?'−':c==='*'?'×':c==='/'?'÷':c));});
})();
