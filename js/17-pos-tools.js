// ══════════════════════════════════════
//  POS NUMPAD
// ══════════════════════════════════════
function numpadPress(val){
  const ct=$('cashTender');if(!ct)return;
  if(val==='⌫'){
    ct.value=ct.value.slice(0,-1);
  }else if(val==='.'){
    if(!ct.value.includes('.')) ct.value+='.';
  }else{
    if([500,200,100,50,20,10,5,2,1].includes(Number(val))){
      const cur=parseFloat(ct.value)||0;
      ct.value=(cur+Number(val)).toFixed(0);
    }else{
      ct.value=(ct.value||'')+val;
    }
  }
  calcChange();
  ct.focus();
}

// ══════════════════════════════════════
//  POPULAR ITEMS
// ══════════════════════════════════════
let _showPopular=false;
function togglePopular(){
  _showPopular=!_showPopular;
  const btn=$('popularBtn');
  if(btn){
    btn.style.color=_showPopular?'var(--warning)':'';
    btn.style.borderColor=_showPopular?'var(--warning)':'var(--border)';
    btn.textContent=_showPopular?'🏆 জনপ্রিয় ✓':'🏆 জনপ্রিয়';
  }
  renderPOS();
}

function getPopularProductIds(limit=12){
  const counts={};
  DB.sales.forEach(s=>s.items?.forEach(i=>{
    counts[i.productId]=(counts[i.productId]||0)+i.qty;
  }));
  return Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,limit).map(x=>x[0]);
}

// ══════════════════════════════════════
//  POS FAVORITE / PINNED PRODUCTS
// ══════════════════════════════════════
let _showFavorites=false;
function getFavoriteProductIds(){
  try{return JSON.parse(localStorage.getItem('ss_fav_products')||'[]');}catch(e){return[];}
}
function toggleFavoriteProduct(id){
  let favs=getFavoriteProductIds();
  if(favs.includes(id)){
    favs=favs.filter(x=>x!==id);
    toast('⭐ পছন্দের তালিকা থেকে সরানো হয়েছে','warn');
  }else{
    favs.push(id);
    toast('⭐ পছন্দের তালিকায় যোগ হয়েছে');
  }
  localStorage.setItem('ss_fav_products',JSON.stringify(favs));
  renderPOS();
}
function toggleFavoritesView(){
  _showFavorites=!_showFavorites;
  const btn=$('favViewBtn');
  if(btn){
    btn.style.color=_showFavorites?'#ffd700':'';
    btn.style.borderColor=_showFavorites?'#ffd700':'var(--border)';
    btn.textContent=_showFavorites?'⭐ পছন্দের ✓':'⭐ পছন্দের';
  }
  renderPOS();
}

// ══════════════════════════════════════
//  BARCODE SCANNER — CAMERA + MANUAL
// ══════════════════════════════════════
let _scannerStream=null;
let _codeReader=null;
let _scanPaused=false;
let _facingMode='environment'; // rear camera default
let _torchOn=false;
let _scanHistory=[];
let _activeTab='cam';

function switchScannerTab(tab){
  _activeTab=tab;
  $('tabCam').classList.toggle('active',tab==='cam');
  $('tabManual').classList.toggle('active',tab==='manual');
  $('scanCamTab').style.display=tab==='cam'?'block':'none';
  $('scanManualTab').style.display=tab==='manual'?'block':'none';
  if(tab==='cam') startCamera();
  else{
    stopCamera();
    const si=$('scannerInput');
    if(si) setTimeout(()=>si.focus(),100);
  }
}

// ══════════════════════════════════════
//  🎤 VOICE SEARCH (POS) — Web Speech API
// ══════════════════════════════════════
let _voiceRecognition=null;
let _voiceListening=false;
function toggleVoiceSearch(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('⚠️ আপনার ব্রাউজার ভয়েস সার্চ সাপোর্ট করে না (Chrome ব্যবহার করুন)','warn');return;}
  const btn=$('voiceSearchBtn');
  if(_voiceListening){
    if(_voiceRecognition) _voiceRecognition.stop();
    return;
  }
  _voiceRecognition=new SR();
  _voiceRecognition.lang='bn-BD';
  _voiceRecognition.continuous=false;
  _voiceRecognition.interimResults=false;
  _voiceRecognition.onstart=()=>{
    _voiceListening=true;
    if(btn){btn.classList.add('scanning');btn.title='শুনছি... (থামাতে ক্লিক করুন)';}
    toast('🎤 বলুন...','info');
  };
  _voiceRecognition.onresult=(e)=>{
    const text=e.results[0][0].transcript;
    const si=$('posSearch');
    if(si){si.value=text;renderPOS();}
    toast(`🎤 "${text}" খোঁজা হচ্ছে`,'success');
  };
  _voiceRecognition.onerror=(e)=>{
    if(e.error!=='no-speech') toast('⚠️ ভয়েস চিনতে সমস্যা হয়েছে, আবার চেষ্টা করুন','warn');
  };
  _voiceRecognition.onend=()=>{
    _voiceListening=false;
    if(btn){btn.classList.remove('scanning');btn.title='ভয়েস সার্চ';}
  };
  try{ _voiceRecognition.start(); }catch(err){ toast('ভয়েস সার্চ চালু করা যায়নি','warn'); }
}

async function openScanner(){
  const ov=$('scannerOverlay');
  ov.classList.add('show');
  document.body.style.overflow='hidden';
  _scanPaused=false;
  $('scannerMsg').textContent='';
  $('scannerMsg').style.color='var(--text2)';
  renderScanHistory();
  const btn=$('scannerBtn');
  if(btn) btn.classList.add('scanning');
  // Start camera tab by default
  switchScannerTab('cam');
}

function closeScanner(){
  stopCamera();
  const ov=$('scannerOverlay');
  ov.classList.remove('show');
  document.body.style.overflow='';
  const btn=$('scannerBtn');
  if(btn) btn.classList.remove('scanning');
  const si=$('scannerInput');
  if(si) si.value='';
  previewBarcode('');
}

async function startCamera(){
  stopCamera();
  setCamStatus('⏳','ক্যামেরা চালু হচ্ছে...','var(--warning)');
  try{
    const constraints={video:{facingMode:_facingMode,width:{ideal:1280},height:{ideal:720}}};
    _scannerStream=await navigator.mediaDevices.getUserMedia(constraints);
    const vid=$('scannerVideo');
    vid.srcObject=_scannerStream;
    await vid.play();
    setCamStatus('🟢','স্ক্যান করুন — বারকোড ফ্রেমে ধরুন','var(--success)');
    startZXing();
  }catch(err){
    const msg=err.name==='NotAllowedError'?'ক্যামেরা অ্যাক্সেস অস্বীকৃত — অনুমতি দিন'
      :err.name==='NotFoundError'?'কোনো ক্যামেরা পাওয়া যায়নি'
      :'ক্যামেরা চালু হয়নি: '+err.message;
    setCamStatus('🔴',msg,'var(--danger)');
    // Auto switch to manual tab
    setTimeout(()=>switchScannerTab('manual'),1500);
  }
}

function stopCamera(){
  if(_codeReader){try{_codeReader.reset();}catch(e){}; _codeReader=null;}
  if(_scannerStream){
    _scannerStream.getTracks().forEach(t=>t.stop());
    _scannerStream=null;
  }
  const vid=$('scannerVideo');
  if(vid){vid.srcObject=null;}
}

function startZXing(){
  // Check ZXing available
  if(typeof window.ZXingBrowser === 'undefined' && typeof window.ZXing === 'undefined'){
    // Fallback: use canvas-based simple scan loop
    startSimpleScanLoop();
    return;
  }
  try{
    const ZXing = window.ZXingBrowser || window.ZXing;
    const hints = new Map();
    const formats = [
      ZXing.BarcodeFormat?.QR_CODE,
      ZXing.BarcodeFormat?.CODE_128,
      ZXing.BarcodeFormat?.CODE_39,
      ZXing.BarcodeFormat?.EAN_13,
      ZXing.BarcodeFormat?.EAN_8,
      ZXing.BarcodeFormat?.UPC_A,
      ZXing.BarcodeFormat?.UPC_E,
      ZXing.BarcodeFormat?.ITF,
      ZXing.BarcodeFormat?.DATA_MATRIX,
    ].filter(Boolean);
    if(formats.length) hints.set(ZXing.DecodeHintType?.POSSIBLE_FORMATS, formats);
    _codeReader = new (ZXing.BrowserMultiFormatReader || ZXing.MultiFormatReader)(hints);
    const vid=$('scannerVideo');
    _codeReader.decodeFromVideoElement(vid,(result,err)=>{
      if(_scanPaused) return;
      if(result) onBarcodeDetected(result.getText());
    });
  }catch(e){
    startSimpleScanLoop();
  }
}

// Fallback canvas-based scan loop (uses Image API)
function startSimpleScanLoop(){
  setCamStatus('🟡','ক্যামেরা চালু — ম্যানুয়াল মোড ব্যবহার করুন','var(--warning)');
}

function onBarcodeDetected(code){
  if(!code||_scanPaused) return;
  _scanPaused=true; // pause briefly to avoid duplicate reads
  const found=findProductByBarcode(code);
  if(found){
    addToPOS(found.id);
    addScanHistory(found,code);
    renderScanHistory();
    showScanMsg(`✅ "${found.name}" যোগ হয়েছে`,true);
    toast(`📷 "${found.name}" স্ক্যান হয়েছে`,'success');
    // beep sound
    playBeep(true);
    setTimeout(()=>{_scanPaused=false;},1500);
  }else{
    showScanMsg(`❌ পণ্য পাওয়া যায়নি: ${code}`,false);
    playBeep(false);
    setTimeout(()=>{_scanPaused=false;},2000);
  }
}

function setCamStatus(dot,text,color){
  const d=$('camStatusDot'),t=$('camStatusText');
  if(d) d.style.background=color;
  if(t) t.textContent=text;
}

function showScanMsg(msg,ok){
  const el=$('scannerMsg');
  if(!el) return;
  el.textContent=msg;
  el.style.color=ok?'var(--success)':'var(--danger)';
  if(ok) setTimeout(()=>{if(el)el.textContent='';},3000);
}

async function toggleTorch(){
  if(!_scannerStream) return;
  const track=_scannerStream.getVideoTracks()[0];
  if(!track) return;
  try{
    _torchOn=!_torchOn;
    await track.applyConstraints({advanced:[{torch:_torchOn}]});
    const btn=$('torchBtn');
    if(btn) btn.classList.toggle('active',_torchOn);
    btn.textContent=_torchOn?'🔦 চালু':'🔦 Flash';
  }catch(e){
    toast('ফ্ল্যাশ সাপোর্টেড নয়','warn');
  }
}

function flipCamera(){
  _facingMode=_facingMode==='environment'?'user':'environment';
  const btn=$('flipCamBtn');
  if(btn) btn.textContent=_facingMode==='user'?'🤳 ফ্রন্ট':'🔄 ফ্লিপ';
  startCamera();
}

function togglePause(){
  _scanPaused=!_scanPaused;
  const btn=$('pauseBtn');
  if(btn){
    btn.textContent=_scanPaused?'▶️ চালু':'⏸️ পজ';
    btn.classList.toggle('active',_scanPaused);
  }
  setCamStatus(
    _scanPaused?'🟡':'🟢',
    _scanPaused?'স্ক্যান পজ করা হয়েছে':'স্ক্যান করুন — বারকোড ফ্রেমে ধরুন',
    _scanPaused?'var(--warning)':'var(--success)'
  );
}

// Manual input preview
function previewBarcode(val){
  const disp=$('scanResultDisplay');
  if(!disp) return;
  val=val.trim();
  if(!val){
    disp.innerHTML='<span class="sr-empty">বারকোড স্ক্যান বা টাইপ করুন...</span>';
    return;
  }
  const found=findProductByBarcode(val);
  if(found){
    const img=found.img?`<img src="${found.img}" style="width:36px;height:36px;border-radius:7px;object-fit:cover">`:`<span style="font-size:28px">${found.icon||'📦'}</span>`;
    disp.innerHTML=`${img}<div class="sr-info"><div class="sr-name">${found.name}</div><div class="sr-price">${fmt(found.price)} | স্টক: ${found.stock}</div></div><span class="badge badge-success">✓</span>`;
  }else{
    disp.innerHTML=`<span style="font-size:22px">🔍</span><span class="sr-empty">"${val}" — পণ্য পাওয়া যায়নি</span>`;
  }
}

function scannerSubmit(){
  const si=$('scannerInput');
  const code=(si?.value||'').trim();
  if(!code){toast('বারকোড লিখুন','warn');return;}
  const found=findProductByBarcode(code);
  if(found){
    addToPOS(found.id);
    addScanHistory(found,code);
    renderScanHistory();
    showScanMsg(`✅ "${found.name}" যোগ হয়েছে`,true);
    toast(`🛒 "${found.name}" যোগ হয়েছে`);
    playBeep(true);
    if(si){si.value='';previewBarcode('');si.focus();}
  }else{
    showScanMsg(`❌ "${code}" — পণ্য পাওয়া যায়নি`,false);
    playBeep(false);
    if(si) si.select();
  }
}

// Scan history
function addScanHistory(product,code){
  _scanHistory.unshift({name:product.name,code,qty:1,time:new Date().toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})});
  if(_scanHistory.length>8) _scanHistory.pop();
}

function renderScanHistory(){
  const el=$('scanHistory');
  if(!el) return;
  if(!_scanHistory.length){
    el.innerHTML='<div style="padding:8px 14px;font-size:12px;color:var(--text2)">কোনো স্ক্যান নেই</div>';
    return;
  }
  el.innerHTML=_scanHistory.map(h=>`
    <div class="scan-history-item">
      <span style="font-size:16px">📦</span>
      <span class="sh-name">${h.name}</span>
      <span class="sh-qty">×${h.qty}</span>
      <span class="sh-time">${h.time}</span>
    </div>`).join('');
}

// ══════════════════════════════════════
//  SOUND NOTIFICATION TOGGLE
// ══════════════════════════════════════
let _soundEnabled=localStorage.getItem('ss_sound')!=='off';
function toggleSound(){
  _soundEnabled=!_soundEnabled;
  localStorage.setItem('ss_sound',_soundEnabled?'on':'off');
  const btn=$('soundBtn');
  if(btn){
    btn.textContent=_soundEnabled?'🔊':'🔇';
    btn.title=_soundEnabled?'সাউন্ড চালু — বন্ধ করতে ক্লিক করুন':'সাউন্ড বন্ধ — চালু করতে ক্লিক করুন';
  }
  toast(_soundEnabled?'🔊 সাউন্ড চালু হয়েছে':'🔇 সাউন্ড বন্ধ করা হয়েছে');
}
function playNotifSound(type='order'){
  if(!_soundEnabled) return;
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const osc=ctx.createOscillator();
    const gain=ctx.createGain();
    osc.connect(gain);gain.connect(ctx.destination);
    if(type==='order'){osc.frequency.value=660;osc.type='triangle';}
    else{osc.frequency.value=880;osc.type='sine';}
    gain.gain.setValueAtTime(.25,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime+.25);
    // Second tone for order (two-tone chime)
    if(type==='order'){
      setTimeout(()=>{
        try{
          const ctx2=new(window.AudioContext||window.webkitAudioContext)();
          const o2=ctx2.createOscillator(),g2=ctx2.createGain();
          o2.connect(g2);g2.connect(ctx2.destination);
          o2.frequency.value=880;o2.type='triangle';
          g2.gain.setValueAtTime(.25,ctx2.currentTime);
          g2.gain.exponentialRampToValueAtTime(.001,ctx2.currentTime+.2);
          o2.start();o2.stop(ctx2.currentTime+.2);
        }catch(e){}
      },140);
    }
  }catch(e){}
}

// Beep sound (barcode scanner)
function playBeep(success){
  if(!_soundEnabled) return;
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const osc=ctx.createOscillator();
    const gain=ctx.createGain();
    osc.connect(gain);gain.connect(ctx.destination);
    osc.frequency.value=success?880:220;
    osc.type=success?'sine':'square';
    gain.gain.setValueAtTime(.3,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(success?.15:.3));
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime+(success?.15:.3));
  }catch(e){}
}
function findProductByBarcode(code){
  const q=code.trim().toLowerCase();
  // Match by barcode field first, then by name, then by product ID
  return DB.products.find(p=>p.barcode&&p.barcode.toLowerCase()===q)
    || DB.products.find(p=>p.id.toLowerCase()===q)
    || DB.products.find(p=>p.name.toLowerCase()===q)
    || null;
}
// Keyboard: Enter on scanner input
function posSearchKeydown(e){
  if(e.key==='Enter'){
    const q=e.target.value.trim();
    if(!q) return;
    // Try exact barcode match first
    const found=findProductByBarcode(q);
    if(found){
      addToPOS(found.id);
      e.target.value='';
      e.target.focus();
      renderPOS();
    }
  }
}
// Allow hardware barcode scanner (sends keystrokes ending with Enter)
(()=>{
  let _scanBuffer='';let _scanTimer=null;
  document.addEventListener('keypress',e=>{
    // Only when POS page is active and no modal open
    if(!$('page-pos').classList.contains('active')) return;
    if($('modalOverlay').classList.contains('show')) return;
    if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA') return;
    if(e.key==='Enter'){
      if(_scanBuffer.length>3){
        if(window.bcScan)bcScan(_scanBuffer,'hw');else{
        const found=findProductByBarcode(_scanBuffer);
        if(found){addToPOS(found.id);toast(`📷 "${found.name}" স্ক্যান হয়েছে`);}
        else toast(`বারকোড পাওয়া যায়নি: ${_scanBuffer}`,'warn');}
      }
      _scanBuffer='';clearTimeout(_scanTimer);
    }else{
      _scanBuffer+=e.key;
      clearTimeout(_scanTimer);
      _scanTimer=setTimeout(()=>_scanBuffer='',300);
    }
  });
})();
// realtimeUpdate → realtimeTick alias (backward compat)
const realtimeUpdate=()=>{Object.keys(_dbHash).forEach(k=>delete _dbHash[k]);realtimeTick();};

// Low stock auto-notify — track last notified count to avoid spam
let _lastLowStockCount=-1;
function checkLowStockNotif(){
  const low=DB.products.filter(p=>isLowStock(p));
  if(low.length>0&&low.length!==_lastLowStockCount){
    _lastLowStockCount=low.length;
    addNotif('⚠️ কম স্টক সতর্কতা',`${low.length}টি পণ্যের স্টক থ্রেশহোল্ডের নিচে: ${low.slice(0,3).map(p=>p.name).join(', ')}${low.length>3?'...':''}`,'warn');
  }
  if(low.length===0) _lastLowStockCount=0;
}
// Run every 30s
setInterval(checkLowStockNotif, 30000);
// Poll every 2 seconds for realtime sync
setInterval(realtimeTick, 2000);

// Instant cross-tab update
window.addEventListener('storage', e=>{
  if(e.key&&e.key.startsWith('ss_')){
    if(e.key===KEYS.products) DB.products=JSON.parse(e.newValue||'[]');
    if(e.key===KEYS.orders)   DB.orders=JSON.parse(e.newValue||'[]');
    if(e.key===KEYS.sales)    DB.sales=JSON.parse(e.newValue||'[]');
    if(e.key===KEYS.cats)     DB.cats=JSON.parse(e.newValue||'[]');
    if(e.key===KEYS.expenses) DB.expenses=JSON.parse(e.newValue||'[]');
    realtimeTick();
    addNotif('🔄 ডেটা সিঙ্ক','অন্য ট্যাব থেকে আপডেট এসেছে','info');
  }
});
// ══════════════════════════════════════
function _checkTopnavScrollEnd(){
  const el=$('topnavEl'),wrap=$('topnavScroll');
  if(!el||!wrap)return;
  const atEnd=el.scrollWidth-el.scrollLeft<=el.clientWidth+4;
  wrap.classList.toggle('at-end',atEnd);
}
function toggleSidebar(){
  const sb=$('sidebar'),ov=$('sidebarOverlay');
  if(!sb||!ov) return;
  const isOpen=sb.classList.contains('open');
  if(isOpen){closeSidebar();}
  else{sb.classList.add('open');ov.classList.add('show');document.body.style.overflow='hidden';}
}
function closeSidebar(){
  const sb=$('sidebar'),ov=$('sidebarOverlay');
  if(sb) sb.classList.remove('open');
  if(ov) ov.classList.remove('show');
  document.body.style.overflow='';
}

// POS right panel collapse/expand on mobile
let _posRightCollapsed=false;
function togglePosRight(){
  const pr=$('posRight'),arrow=$('posRightArrow');
  if(!pr) return;
  _posRightCollapsed=!_posRightCollapsed;
  pr.classList.toggle('collapsed',_posRightCollapsed);
  if(arrow) arrow.textContent=_posRightCollapsed?'▼':'▲';
}
// Auto-expand POS right when item added
function expandPosRight(){
  if(_posRightCollapsed&&window.innerWidth<=768){
    _posRightCollapsed=false;
    const pr=$('posRight'),arrow=$('posRightArrow');
    if(pr) pr.classList.remove('collapsed');
    if(arrow) arrow.textContent='▲';
  }
}

// Auto-close sidebar when a page is selected on mobile is handled inside showPage()

// Close cart on outside click (mobile)
document.addEventListener('click',e=>{
  const cart=$('cartSidebar');
  if(cart.classList.contains('open')&&!e.composedPath().includes(cart)&&e.target.id!=='cartBtn'&&!e.target.closest('#cartBtn')){
    cart.classList.remove('open');
  }
});

// Swipe-left to close sidebar on mobile
(()=>{
  let startX=0,startY=0;
  document.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
  document.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-startX;
    const dy=Math.abs(e.changedTouches[0].clientY-startY);
    if(dx<-60&&dy<40&&$('sidebar').classList.contains('open')) closeSidebar();
    // swipe right to open sidebar when in admin
    if(dx>60&&dy<40&&startX<30&&isAdmin) $('sidebar').classList.contains('open')||toggleSidebar();
  },{passive:true});
})();

// Resize: restore sidebar visibility on desktop
window.addEventListener('resize',()=>{
  if(window.innerWidth>768){
    $('sidebar').classList.remove('open');
    $('sidebarOverlay').classList.remove('show');
    document.body.style.overflow='';
  }
});

