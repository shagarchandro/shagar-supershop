// ফাইল যোগ/বাদ দিলে ASSETS তালিকা ও CACHE-এর ভার্সন আপডেট করুন
const CACHE='supershop-v86';
const ASSETS=[
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/icon.svg",
  "css/01-base.css",
  "css/02-components.css",
  "css/03-pos.css",
  "css/04-toolbar-footer.css",
  "css/05-themes.css",
  "css/06-features.css",
  "css/07-layout.css",
  "css/08-responsive.css",
  "css/09-animations-cards.css",
  "css/10-responsive-overrides-print.css",
  "css/11-navbar.css",
  "css/12-home.css",
  "css/13-product-card.css",
  "css/14-home-sections.css",
  "css/15-footer.css",
  "css/16-polish.css",
  "css/17-store.css",
  "css/18-login.css",
  "css/19-categories.css",
  "css/20-product-view.css",
  "css/21-banner.css",
  "css/22-offer.css",
  "css/23-float-cart.css",
  "css/24-reviews.css",
  "css/25-admin.css",
  "css/26-dialogs.css",
  "css/27-notifications.css",
  "css/28-home-sections.css",
  "css/29-mobile-nav.css",
  "css/30-checkout.css",
  "css/31-search-filters.css",
  "css/32-receipt.css",
  "css/33-account.css",
  "css/34-admin-sidebar.css",
  "css/35-trust-cards.css",
  "css/36-footer.css",
  "css/37-admin-gate.css",
  "css/38-pos-polish.css",
  "css/39-product-mgmt.css",
  "css/40-category-mgmt.css",
  "css/41-order-mgmt.css",
  "css/42-review-mgmt.css",
  "css/43-sales-mgmt.css",
  "css/44-accounts-mgmt.css",
  "css/45-people-mgmt.css",
  "css/46-hr-mgmt.css",
  "css/47-system-mgmt.css",
  "css/48-quick-tools.css",
  "css/49-dashboard-plus.css",
  "css/50-pos-plus.css",
  "css/51-product-plus.css",
  "css/52-category-plus.css",
  "css/53-orders-plus.css",
  "css/54-review-plus.css",
  "css/55-sales-plus.css",
  "css/56-notif-plus.css",
  "css/57-due-plus.css",
  "css/58-expense-plus.css",
  "css/59-cashbook-plus.css",
  "css/60-customer-plus.css",
  "css/61-appointment-plus.css",
  "css/62-payroll-plus.css",
  "css/63-attendance-plus.css",
  "css/64-ai-plus.css",
  "css/65-log-plus.css",
  "css/66-settings-plus.css",
  "css/67-delivery-plus.css",
  "css/68-pdf-plus.css",
  "css/69-exchange-plus.css",
  "css/70-track-plus.css",
  "css/71-auth-plus.css",
  "css/splash.css",
  "js/01-data-store.js",
  "js/02-helpers.js",
  "js/03-auth.js",
  "js/04-shop.js",
  "js/37-reviews.js",
  "js/05-print-pdf.js",
  "js/06-dashboard.js",
  "js/07-products.js",
  "js/08-categories.js",
  "js/09-orders.js",
  "js/10-pos.js",
  "js/11-sales-due.js",
  "js/12-customers.js",
  "js/13-expenses.js",
  "js/14-settings.js",
  "js/15-customer-auth.js",
  "js/16-realtime.js",
  "js/17-pos-tools.js",
  "js/18-init-ui.js",
  "js/19-discounts-returns.js",
  "js/20-staff.js",
  "js/21-leave-shift-payroll.js",
  "js/22-backup-labels.js",
  "js/23-reports-loyalty.js",
  "js/24-suppliers-finance.js",
  "js/25-customer-engagement.js",
  "js/26-daily-operations.js",
  "js/27-inventory-tools.js",
  "js/28-widgets-branches.js",
  "js/29-smart-features.js",
  "js/30-cashbook-appointments.js",
  "js/31-ai-assistant.js",
  "js/32-pwa-notifications.js",
  "js/33-extras.js",
  "js/34-app-start.js",
  "js/42-home-sections.js",
  "js/43-mobile-nav.js",
  "js/44-checkout-tracking.js",
  "js/45-search-filters.js",
  "js/46-account-polish.js",
  "js/47-admin-sidebar.js",
  "js/48-trust-cards.js",
  "js/49-footer-extras.js",
  "js/50-admin-gate.js",
  "js/51-pos-polish.js",
  "js/52-product-mgmt.js",
  "js/53-category-mgmt.js",
  "js/54-order-mgmt.js",
  "js/55-review-mgmt.js",
  "js/56-sales-mgmt.js",
  "js/57-accounts-mgmt.js",
  "js/58-people-mgmt.js",
  "js/59-hr-mgmt.js",
  "js/60-system-mgmt.js",
  "js/61-quick-tools.js",
  "js/62-dashboard-plus.js",
  "js/63-pos-plus.js",
  "js/64-product-plus.js",
  "js/65-category-plus.js",
  "js/66-orders-plus.js",
  "js/67-review-plus.js",
  "js/68-sales-plus.js",
  "js/69-notif-plus.js",
  "js/70-due-plus.js",
  "js/71-expense-plus.js",
  "js/72-cashbook-plus.js",
  "js/73-customer-plus.js",
  "js/74-appointment-plus.js",
  "js/75-payroll-plus.js",
  "js/76-attendance-plus.js",
  "js/77-ai-plus.js",
  "js/78-log-plus.js",
  "js/79-settings-plus.js",
  "js/80-delivery-plus.js",
  "js/81-pdf-plus.js",
  "js/82-exchange-plus.js",
  "js/83-track-plus.js",
  "js/84-auth-plus.js",
  "js/35-storefront.js",
  "js/36-demo-data.js",
  "js/38-admin-icons.js",
  "js/39-export.js",
  "js/40-i18n.js",
  "js/41-i18n-en.js",
  "vendor/qrcode.js",
  "vendor/jspdf.umd.min.js",
  "vendor/html2canvas.min.js"
];
const CDN=[
  "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap",
  "https://cdn.jsdelivr.net/npm/@zxing/library@0.19.1/umd/index.min.js",
  "https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"
];
const CDN_HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(ASSETS);
  // CDN না পেলেও ইনস্টল ব্যর্থ হবে না
  await Promise.allSettled(CDN.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('supershop-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));

async function store(req,res){
  if(res.ok||res.type==='opaque') (await caches.open(CACHE)).put(req,res.clone());
  return res;
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    // নিজের ফাইল: আগে নেটওয়ার্ক (নতুন আপডেট সাথে সাথে), অফলাইনে cache
    e.respondWith(fetch(req).then(r=>store(req,r)).catch(async()=>(await caches.match(req,{ignoreSearch:true}))||Response.error()));
  }else if(CDN_HOSTS.includes(url.hostname)){
    e.respondWith(caches.match(req).then(c=>c||fetch(req).then(r=>store(req,r))));
  }
});
