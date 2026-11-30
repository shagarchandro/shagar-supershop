// ══════════════════════════════════════
//  PWA — INSTALLABLE APP
// ══════════════════════════════════════
// ══════════════════════════════════════
//  🌐 ONLINE / OFFLINE STATUS INDICATOR
// ══════════════════════════════════════
function updateNetStatus(e){
  const chip=$('netStatusChip');if(!chip)return;
  const online=navigator.onLine;
  chip.className='net-status '+(online?'online':'offline');
  chip.textContent=online?'অনলাইন':'অফলাইন';
  if(!online) toast('⚠️ ইন্টারনেট সংযোগ নেই — অফলাইন মোডে চলছে','warn');
  else if(e) toast('✅ ইন্টারনেট সংযোগ পুনরুদ্ধার হয়েছে');
}
window.addEventListener('online', updateNetStatus);
window.addEventListener('offline', updateNetStatus);

// ══════════════════════════════════════
//  🔔 BROWSER PUSH NOTIFICATIONS
// ══════════════════════════════════════
let _pushGranted=false;
async function requestPushPermission(){
  if(typeof Notification==='undefined'){toast('এই browser Push Notification সাপোর্ট করে না','warn');return;}
  if(Notification.permission==='granted'){_pushGranted=true;toast('🔔 Push Notification ইতিমধ্যে চালু আছে');return;}
  const perm=await Notification.requestPermission();
  _pushGranted=perm==='granted';
  if(_pushGranted){
    toast('🔔 Push Notification চালু হয়েছে ✅');
    try{new Notification('SuperShop 🛒',{body:'নতুন অর্ডার ও বিক্রয়ে আলাদা নোটিফিকেশন পাবেন',icon:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23ff4d6d"/><text y=".9em" font-size="80" x="10">🛒</text></svg>'});}catch(e){}
    logActivity('🔔','Push Notification চালু করা হয়েছে');
  }else{
    toast('Push Notification অনুমতি দেওয়া হয়নি','warn');
  }
}
function sendPushNotif(title,body,icon='🛒'){
  if(!_pushGranted||typeof Notification==='undefined'||Notification.permission!=='granted') return;
  try{
    new Notification(`${icon} ${title}`,{body,icon:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23ff4d6d"/><text y=".9em" font-size="80" x="10">🛒</text></svg>',tag:'supershop-notif',renotify:true});
  }catch(e){}
}

