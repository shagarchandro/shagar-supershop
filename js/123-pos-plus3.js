/* ══ POS প্লাস ৩ (v96): কাস্টমার ডিসপ্লে, শব্দ, সাম্প্রতিক কাস্টমার, দাম দেখুন, আজকের বিক্রি ══ */
(function(){
  const en=()=>window.LANG==='en';
  const L=(bn,e)=>en()?e:bn;
  const SND_K='ss_pos_snd';
  let snd=true;try{snd=localStorage.getItem(SND_K)!=='0';}catch(e){}
  let ac=null;
  function beep(f,d){if(!snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='sine';g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}catch(e){}}
  window.pp3Snd=function(){snd=!snd;try{localStorage.setItem(SND_K,snd?'1':'0');}catch(e){}beep(880,.08);pp3Bar();};

  // ── কাস্টমার-মুখী ডিসপ্লে ──
  let bc=null,dw=null;try{bc=new BroadcastChannel('ss_pos_display');}catch(e){}
  function snapshot(){
    const g=id=>($(id)||{}).textContent||'';
    return {shop:(DB.settings&&DB.settings.name)||'SuperShop',items:(posBill||[]).map(i=>({n:i.name,q:i.qty,p:i.price})),sub:g('posSub'),disc:g('posDisc'),tax:g('posTax'),total:g('posTotal'),en:en()};
  }
  function post(){try{if(bc&&dw&&!dw.closed)bc.postMessage(snapshot());}catch(e){}}
  window.pp3Display=function(){
    if(dw&&!dw.closed){dw.focus();post();return;}
    dw=window.open('','ssCustDisplay','width=900,height=640');
    if(!dw){toast(L('পপআপ ব্লক হয়েছে — ব্রাউজারে অনুমতি দিন','Popup blocked — allow popups'),'warn');return;}
    dw.document.write(`<!doctype html><html lang="${en()?'en':'bn'}"><head><meta charset="utf-8"><title>Customer Display</title><style>
body{margin:0;font-family:"Nirmala UI","Noto Sans Bengali",system-ui,sans-serif;background:#0f1d16;color:#fff;display:flex;flex-direction:column;height:100vh}
header{padding:18px 28px;background:#0a7d43;font-size:28px;font-weight:800}
main{flex:1;overflow:auto;padding:12px 28px}
.r{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid #ffffff22;font-size:24px}.r small{opacity:.7;font-size:18px}
.empty{height:100%;display:flex;align-items:center;justify-content:center;font-size:34px;opacity:.8;text-align:center}
footer{padding:16px 28px;background:#08140e;font-size:20px}footer .t{display:flex;justify-content:space-between;font-size:40px;font-weight:900;margin-top:8px;color:#7dffb3}
</style></head><body><header id="s"></header><main id="m"></main><footer id="f"></footer><script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function draw(d){document.getElementById('s').textContent=d.shop;const m=document.getElementById('m'),f=document.getElementById('f');
if(!d.items.length){m.innerHTML='<div class="empty">'+(d.en?'Welcome! Your items will appear here.':'স্বাগতম! আপনার পণ্যগুলো এখানে দেখা যাবে।')+'</div>';f.innerHTML='';return;}
m.innerHTML=d.items.map(i=>'<div class="r"><span>'+esc(i.n)+' <small>× '+i.q+'</small></span><b>'+(i.p*i.q).toLocaleString('en-IN')+'</b></div>').join('');m.scrollTop=m.scrollHeight;
f.innerHTML='<div>'+(d.en?'Subtotal':'সাবটোটাল')+' '+esc(d.sub)+' &nbsp;•&nbsp; '+(d.en?'Discount':'ছাড়')+' '+esc(d.disc)+' &nbsp;•&nbsp; '+(d.en?'Tax':'ট্যাক্স')+' '+esc(d.tax)+'</div><div class="t"><span>'+(d.en?'Total':'সর্বমোট')+'</span><span>'+esc(d.total)+'</span></div>';}
const c=new BroadcastChannel('ss_pos_display');c.onmessage=e=>draw(e.data);draw({shop:'',items:[],en:${en()}});
<\/script></body></html>`);
    dw.document.close();setTimeout(post,300);
  };

  // ── দাম দেখুন ──
  window.pp3Price=function(){
    openModal(L('🏷️ দাম ও স্টক দেখুন','🏷️ Price & stock check'),`<input id="pp3q" type="search" class="pp3-q" placeholder="${L('পণ্যের নাম বা বারকোড','Product name or barcode')}" aria-label="${L('পণ্য খুঁজুন','Search product')}" oninput="pp3Find()"><div id="pp3r" class="pp3-r"></div>`,`<button class="btn btn-ghost" onclick="closeModal()">${L('বন্ধ','Close')}</button>`);
    setTimeout(()=>{const q=$('pp3q');if(q)q.focus();},80);
  };
  window.pp3Find=function(){
    const q=($('pp3q').value||'').trim().toLowerCase(),box=$('pp3r');if(!q){box.innerHTML='';return;}
    const L2=DB.products.filter(p=>p.active!==false&&((p.name||'').toLowerCase().includes(q)||(p.barcode||'').toLowerCase()===q||(p.barcode||'').toLowerCase().includes(q))).slice(0,12);
    box.innerHTML=L2.length?L2.map(p=>`<div class="pp3-row"><span>${_esc(p.name)}${p.barcode?`<small> · ${_esc(p.barcode)}</small>`:''}</span><b>${fmt(p.price)}</b><em class="${p.stock<1?'out':p.stock<=(p.minStock||5)?'low':''}">${p.stock<1?L('স্টক শেষ','Out'):L('স্টক ','Stock ')+p.stock}</em></div>`).join(''):`<p class="pp3-n">${L('কিছু পাওয়া যায়নি','Nothing found')}</p>`;
  };

  // ── সাম্প্রতিক কাস্টমার ──
  function recent(){
    const seen=new Set(),out=[];
    for(const s of DB.sales.slice(0,300)){const n=(s.custName||'').trim(),p=(s.custPhone||'').trim();if(!p&&!n)continue;if(/সাধারণ|walk/i.test(n)&&!p)continue;const k=p||n;if(seen.has(k))continue;seen.add(k);out.push([n,p]);if(out.length>=5)break;}
    return out;
  }
  window.pp3Cust=function(i){const r=window._pp3r&&window._pp3r[i];if(!r)return;const a=$('posCust'),b=$('posCustPhone');if(a)a.value=r[0];if(b){b.value=r[1];b.dispatchEvent(new Event('input'));b.dispatchEvent(new Event('change'));}};
  function recentBar(){
    const row=document.querySelector('.pos-cust-row');if(!row)return;let el=$('pp3Rec');
    if(!el){el=document.createElement('div');el.id='pp3Rec';el.className='pp3-rec';row.insertAdjacentElement('afterend',el);}
    window._pp3r=recent();
    el.innerHTML=window._pp3r.length?`<small>${L('সাম্প্রতিক:','Recent:')}</small>`+window._pp3r.map((r,i)=>`<button type="button" onclick="pp3Cust(${i})">${_esc(r[0]||r[1])}</button>`).join(''):'';
  }

  // ── আজকের বিক্রি (স্ট্যাটাস বারে) ও বোতাম ──
  function pp3Bar(){
    const bar=$('posStatusBar');if(!bar)return;let w=$('pp3Chips');
    if(!w){w=document.createElement('span');w.id='pp3Chips';w.className='pp3-chips';bar.appendChild(w);}
        w.innerHTML=`<button type="button" class="pos-stat-chip" onclick="pp3Price()" title="${L('দাম ও স্টক দেখুন (F7)','Price & stock check (F7)')}">🏷️ ${L('দাম দেখুন','Price check')}</button>
    <button type="button" class="pos-stat-chip" onclick="pp3Display()" title="${L('কাস্টমারের জন্য দ্বিতীয় স্ক্রিন','Second screen for the customer')}">🖥️ ${L('কাস্টমার স্ক্রিন','Customer screen')}</button>
    <button type="button" class="pos-stat-chip" onclick="pp3Snd()" aria-pressed="${snd}" title="${L('শব্দ চালু/বন্ধ','Sound on/off')}">${snd?'🔔':'🔕'}</button>`;
  }
  window.pp3Bar=pp3Bar;

  // ── হুক ──
  const w=(n,fn)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const r=o.apply(this,arguments);try{fn.apply(this,arguments);}catch(e){console.error(e);}return r;};};
  w('updatePosTotals',post);
  w('addToPOS',function(){beep(1040,.06);if(window.innerWidth>900){const s=$('posSearch');if(s&&document.activeElement!==s&&!document.querySelector('#modalOverlay.show')){/* ফোকাস শুধু সার্চ ফাঁকা থাকলে */if(!s.value)s.focus();}}});
  w('renderPOS',function(){pp3Bar();recentBar();});
  w('generateBill',function(){setTimeout(()=>{pp3Bar();recentBar();post();},600);});
  w('generateBillNoPrint',function(){setTimeout(()=>{pp3Bar();recentBar();post();},600);});
  // বিল শেষে/ফাঁকা হলে ডিসপ্লে আপডেট ও শব্দ
  w('clearPOS',post);
  document.addEventListener('keydown',e=>{if(e.key==='F7'&&$('page-pos')&&$('page-pos').classList.contains('active')){e.preventDefault();pp3Price();}});
  setInterval(()=>{if($('page-pos')&&$('page-pos').classList.contains('active'))pp3Bar();},30000);
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"আজকের বিক্রি":"Today's sales","দাম ও স্টক দেখুন":"Price & stock check","দাম দেখুন":"Price check","কাস্টমার স্ক্রিন":"Customer screen","সাম্প্রতিক:":"Recent:"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
