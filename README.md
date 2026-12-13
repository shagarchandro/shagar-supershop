# SuperShop Management System

রিটেইল POS ও ব্যবসা পরিচালনার অ্যাপ। শুধু HTML, CSS ও JavaScript; ডেটা ব্রাউজারের localStorage-এ থাকে।

## হোম পেজ সাজানো

- **ছাড় দেখাতে:** অ্যাডমিন → পণ্য → "আগের দাম / MRP" ঘরে বিক্রয় দামের চেয়ে বেশি দাম দিন।
- **ব্যানার ছবি দিতে:** অ্যাডমিন → Settings → "হোম পেজের ব্যানার" ঘরে প্রতি লাইনে একটি ছবির লিংক দিন।
- **ক্যাটাগরি লুকানো:** অ্যাডমিন → ক্যাটাগরি → সুইচ বন্ধ করুন; ক্যাটাগরি ও তার পণ্য দোকানে দেখাবে না (POS-এ থাকবে)।
- **ডেমো পণ্য:** একই পেজে যোগ বা মোছার বাটন আছে।
- **ক্যাটাগরির ছবি:** ক্যাটাগরির কোনো পণ্যে ছবি থাকলে সেটিই দেখায়, না থাকলে আইকন।

## চালানো
`index.html` ব্রাউজারে খুলুন, অথবা প্রজেক্ট ফোল্ডারে `python3 -m http.server 8000` চালিয়ে http://localhost:8000 খুলুন।
কোনো বিল্ড ধাপ নেই। ফন্ট ও কিছু লাইব্রেরি CDN থেকে আসে।

আগের একক HTML ফাইলের ডেটা নতুন ঠিকানায় না দেখালে: পুরনো অ্যাপ থেকে Backup ডাউনলোড করে নতুনটিতে Restore করুন।

## অফলাইন ও ইনস্টল
`http://localhost` বা HTTPS হোস্টে চালালে অ্যাপ অফলাইনে চলে ও ইনস্টল করা যায় (`sw.js`, `manifest.webmanifest`)। সরাসরি ফাইল খুললে (`file://`) এই দুটি কাজ করে না।
নতুন CSS/JS ফাইল যোগ করলে `sw.js`-এর `ASSETS` তালিকায় দিন।

## গুরুত্বপূর্ণ নিয়ম
- `index.html`-এ CSS ও JS ফাইলের **ক্রম বদলাবেন না**। সব ফাইল একই global scope ভাগ করে।
- ফাইল লোডের সময়ই যে কোড চলে, তা শুধু আগের (বা একই) ফাইলের জিনিস ব্যবহার করতে পারবে।
- `type="module"` যোগ করবেন না; তাহলে HTML-এর `onclick` ফাংশনগুলো কাজ করবে না।
- ডিফল্ট অ্যাডমিন পাসওয়ার্ড কোডেই আছে, প্রথম ব্যবহারে বদলে নিন।

## ফোল্ডার কাঠামো
```
index.html
.gitignore
README.md
manifest.webmanifest
sw.js
icons/
css/
  01-base.css
  02-components.css
  03-pos.css
  04-toolbar-footer.css
  05-themes.css
  06-features.css
  07-layout.css
  08-responsive.css
  09-animations-cards.css
  10-responsive-overrides-print.css
  11-navbar.css
  12-home.css
  13-product-card.css
  14-home-sections.css
  15-footer.css
  16-polish.css
  17-store.css
  18-login.css
  19-categories.css
  20-product-view.css
  21-banner.css
  22-offer.css
  23-float-cart.css
  24-reviews.css
  25-admin.css
  26-dialogs.css            # টোস্ট, কনফার্ম ও লগআউট ডায়ালগ
  27-notifications.css     # নোটিফিকেশন বেল ও প্যানেল
  28-home-sections.css     # হোমের নতুন সেকশন
  29-mobile-nav.css        # মোবাইলের নিচের নেভিগেশন
  30-checkout.css          # চেকআউট ফর্ম ও অর্ডার ট্র্যাকার
  31-search-filters.css    # সার্চ সাজেশন, ফিল্টার, ভ্যারিয়েন্ট, স্কেলেটন
  32-receipt.css           # ৮০ মিমি থার্মাল রিসিপ্ট
  33-account.css           # কার্টের প্রগ্রেস, উইশলিস্ট কার্ড, প্রোফাইল
  34-admin-sidebar.css     # অ্যাডমিন সাইডবার: ভাঁজ, রেল মোড, আজকের বিক্রি
  35-trust-cards.css       # হোমের ট্রাস্ট কার্ড ও বিস্তারিত পপ-আপ
  36-footer.css            # ফুটারের ডেলিভারি স্ট্রিপ, ম্যাপ লিংক, ইনস্টল বাটন
  37-admin-gate.css        # ক্রেতার পেজে Admin বাটন লুকানো
  38-pos-polish.css        # POS: দ্রুত নগদ, ফেরত, বিলের সারাংশ
  39-product-mgmt.css      # পণ্য ব্যবস্থাপনা: কার্ড, সাজানো, মেনু
  40-category-mgmt.css     # ক্যাটাগরি: সারাংশ, সাজানো, বিক্রয় অংশ
  41-order-mgmt.css        # অনলাইন অর্ডার: কার্ড, সাজানো, মেনু
  42-review-mgmt.css       # রিভিউ: রেটিং বিভাজন, টেমপ্লেট
  43-sales-mgmt.css        # বিক্রয় ইতিহাস: কার্ড, পেমেন্ট ভাগ, মেনু
  44-accounts-mgmt.css     # বাকি, খরচ, ক্যাশবুক: কার্ড ও বার
  45-people-mgmt.css       # কাস্টমার ও অ্যাপয়েন্টমেন্ট: কার্ড, ফিল্টার
  46-hr-mgmt.css           # হাজিরা ও বেতন: কার্ড, উপস্থিতি তালিকা
  47-system-mgmt.css       # লগ, AI সহকারী, সেটিংস: সার্চ ও কার্ড
  48-quick-tools.css       # দ্রুত কাজ: GRN, Float, তুলনা, ব্যাকআপ
  49-dashboard-plus.css    # ড্যাশবোর্ড প্লাস
  50-pos-plus.css          # POS প্লাস
  51-product-plus.css      # পণ্য ব্যবস্থাপনা প্লাস
  52-category-plus.css     # ক্যাটাগরি প্লাস
  53-orders-plus.css       # অনলাইন অর্ডার প্লাস
  54-review-plus.css       # রিভিউ প্লাস
  55-sales-plus.css        # বিক্রয় ইতিহাস প্লাস
  56-notif-plus.css        # নোটিফিকেশন প্লাস
  57-due-plus.css          # বাকি প্লাস
  58-expense-plus.css      # খরচ প্লাস
  59-cashbook-plus.css     # ক্যাশবুক প্লাস
  60-customer-plus.css     # কাস্টমার প্লাস
  61-appointment-plus.css  # অ্যাপয়েন্টমেন্ট প্লাস
  62-payroll-plus.css      # বেতন প্লাস
  63-attendance-plus.css   # হাজিরা প্লাস
  64-ai-plus.css           # AI প্লাস
  65-log-plus.css          # লগ প্লাস
  66-settings-plus.css     # সেটিংস প্লাস
  67-delivery-plus.css     # ডেলিভারি প্লাস
  68-pdf-plus.css          # PDF প্লাস
  69-exchange-plus.css     # এক্সপোর্ট/ইমপোর্ট প্লাস
  70-track-plus.css        # অর্ডার ট্র্যাক প্লাস
  71-auth-plus.css         # লগইন/নিবন্ধন প্লাস
  72-auth-ui.css           # লগইন/নিবন্ধন UI পলিশ
  73-bill-plus.css         # POS বিলের বিবরণ প্লাস
  74-icons-plus.css        # অ্যাডমিন আইকন প্লাস
  75-product-plus.css      # পণ্যের বিস্তারিত প্লাস
  76-download-center.css   # ডাউনলোড সেন্টার
  77-search-plus.css       # দ্রুত সার্চ প্লাস
  78-store-side.css        # ফ্রন্টএন্ড সাইডবার প্লাস
  79-navbar-plus.css       # নেভবার প্লাস
  80-stock-audit.css       # স্টক গণনা ও ক্ষতি
  81-sales-target.css      # বিক্রয় লক্ষ্যমাত্রা
  82-staff-rank.css        # স্টাফ র‍্যাংকিং
  83-reorder-plan.css      # রিঅর্ডার পরিকল্পনা
  84-admin-suite.css       # লাভ-ক্ষতি, কুপন, PO, সেগমেন্ট, ক্যাশ, অডিট, ব্যাকআপ
  85-calc-plus.css         # ক্যালকুলেটর প্লাস
  86-admin-suite2.css      # টাকা কথায়, বাকি রিমাইন্ডার, সাপ্লায়ার ক্যালেন্ডার, দাম ইতিহাস, কম্বো, দৈনিক সারসংক্ষেপ
  87-profile-plus.css      # ক্রেতার প্রোফাইল প্লাস
  splash.css
js/
  01-data-store.js
  02-helpers.js
  03-auth.js
  04-shop.js
  05-print-pdf.js
  06-dashboard.js
  07-products.js
  08-categories.js
  09-orders.js
  10-pos.js
  11-sales-due.js
  12-customers.js
  13-expenses.js
  14-settings.js
  15-customer-auth.js
  16-realtime.js
  17-pos-tools.js
  18-init-ui.js
  19-discounts-returns.js
  20-staff.js
  21-leave-shift-payroll.js
  22-backup-labels.js
  23-reports-loyalty.js
  24-suppliers-finance.js
  25-customer-engagement.js
  26-daily-operations.js
  27-inventory-tools.js
  28-widgets-branches.js
  29-smart-features.js
  30-cashbook-appointments.js
  31-ai-assistant.js
  32-pwa-notifications.js
  33-extras.js
  34-app-start.js
  35-storefront.js          # ক্রেতার হোম পেজ (index.html-এ app-start এর আগে লোড হয়)
  36-demo-data.js           # ডেমো ক্যাটাগরি ও পণ্য
  37-reviews.js             # ক্রেতার রিভিউ ও অ্যাডমিন রিভিউ পেজ
  38-admin-icons.js         # অ্যাডমিন প্যানেলের SVG আইকন (Lucide, ISC)
  39-export.js              # Excel (.xlsx) ও CSV এক্সপোর্ট ইঞ্জিন (লাইব্রেরি ছাড়া)
  40-i18n.js                # বাংলা ⇄ English ভাষা ইঞ্জিন
  41-i18n-en.js             # ইংরেজি অভিধান (শুধু English মোডে লোড হয়)
  42-home-sections.js       # হোমের নতুন সেকশন (ডিল, কম্বো, নতুন, FAQ ইত্যাদি)
  43-mobile-nav.js          # মোবাইলের নিচের নেভিগেশন
  44-checkout-tracking.js   # চেকআউট (ঠিকানা, সময়, পেমেন্ট) ও অর্ডার ট্র্যাকিং
  45-search-filters.js      # সার্চ সাজেশন, ভয়েস, ফিল্টার, ভ্যারিয়েন্ট, শেয়ার লিংক
  46-account-polish.js      # কার্ট, উইশলিস্ট ও প্রোফাইল আপডেট
  47-admin-sidebar.js       # সাইডবারের ভাঁজ, রেল মোড, শর্টকাট
  48-trust-cards.js         # ক্যাশ অন ডেলিভারি, রিটার্ন, পেমেন্ট ইত্যাদি কার্ড
  49-footer-extras.js       # ফুটারের পেমেন্ট চিপ, ডেলিভারি তথ্য, ম্যাপ
  50-admin-gate.js          # গোপন অ্যাডমিন প্রবেশ, সাইন করা সেশন, লগইন লক
  51-pos-polish.js          # POS/বিলিং আপডেট
  52-product-mgmt.js        # পণ্য ব্যবস্থাপনা আপডেট
  186-product-plus4.js     # পণ্য ব্যবস্থাপনা: ক্যাটাগরি চিপ, ABC শ্রেণি, কতদিনের স্টক (52-এর পরে লোড)
  187-category-plus3.js    # ক্যাটাগরি: স্টক বনাম বিক্রয় ভারসাম্য, আটকে থাকা মূলধন, ক্যাটাগরিহীন পণ্য
  188-stockaudit-plus2.js  # স্টক গণনা: ক্যাটাগরি অগ্রগতি, আগে-গুনুন সুপারিশ, বারবার কম-পাওয়া, প্রিন্ট শিট
  189-combo-plus.js        # কম্বো ম্যানেজার: কম্বো আইডিয়া, সঠিক দাম, ফিল্টার, শেয়ার/কপি, অফার কার্ড
  190-dashboard-plus3.js # ড্যাশবোর্ড: সাপ্তাহিক তুলনা, ট্রেন্ড, ইনসাইট
  191-pos-plus4.js # POS: বিল সহকারী (লাইভ লাভ, সতর্কতা, অ্যাড-অন)
  192-sidebar-plus4.js # সাইডবার: করণীয় তালিকা + দ্রুত যোগ
  193-navbar-plus2.js # নেভবার: breadcrumb, ফিরে যান, ঘড়ি ও আজকের বিক্রি
  194-reorder-plus.js # রিঅর্ডার: লিড-টাইম, বাফার, ট্রেন্ড, বাজেট, সাপ্লায়ার সারাংশ
  195-expiry-plus2.js # ব্যাচ ও মেয়াদ: FEFO পূর্বাভাস, স্টক-ব্যাচ মিল, সম্পাদনা, সাপ্লায়ার ফেরত
  196-quick-plus.js # দ্রুত কাজ: কাস্টম টাইল (১২ অপশন)
  197-notif-plus2.js # নোটিফিকেশন: স্নুজ, অ্যাকশন চিপ, সারসংক্ষেপ
  198-invoice-design.js # ইনভয়েস ডিজাইন: রঙ, ওয়াটারমার্ক, কপি-লেবেল, পেমেন্ট তথ্য, শর্ত, প্রিভিউ
  199-storefront-nav.js # স্টোরফ্রন্ট নেভবার: ফ্রি-ডেলিভারি, ফ্ল্যাশ কাউন্টডাউন, কার্ট মোট, ট্র্যাক
  200-footer-plus.js # ফুটার: প্রতিশ্রুতি স্ট্রিপ, অফার সাবস্ক্রাইব, শেয়ার + অ্যাডমিন পেজ
  201-storeside-plus.js # স্টোরফ্রন্ট সাইডবার: পয়েন্ট, ডেলিভারি প্রগ্রেস, ফ্ল্যাশ, সম্প্রতি দেখা
  202-navbar-plus3.js # নেভবার v176: দ্রুত বাটন, চিপ, গতকালের তুলনা, সাম্প্রতিক পেজ
  203-customer-edit-plus.js # কাস্টমার সম্পাদনা v177
  204-track-plus2.js # অর্ডার ট্র্যাক v178
  53-category-mgmt.js       # ক্যাটাগরি ব্যবস্থাপনা আপডেট
  54-order-mgmt.js          # অনলাইন অর্ডার আপডেট
  55-review-mgmt.js         # রিভিউ ব্যবস্থাপনা আপডেট
  56-sales-mgmt.js          # বিক্রয় ইতিহাস আপডেট
  57-accounts-mgmt.js       # বাকি / খরচ / ক্যাশবুক আপডেট
  58-people-mgmt.js         # কাস্টমার লিস্ট / অ্যাপয়েন্টমেন্ট আপডেট
  59-hr-mgmt.js             # স্টাফ হাজিরা / বেতন আপডেট
  60-system-mgmt.js         # কার্যক্রম লগ / AI / সেটিংস আপডেট
  61-quick-tools.js         # দ্রুত কাজ আপডেট
  62-dashboard-plus.js      # ড্যাশবোর্ড প্লাস
  63-pos-plus.js            # POS প্লাস
  64-product-plus.js        # পণ্য ব্যবস্থাপনা প্লাস
  65-category-plus.js       # ক্যাটাগরি প্লাস
  66-orders-plus.js         # অনলাইন অর্ডার প্লাস
  67-review-plus.js         # রিভিউ প্লাস
  68-sales-plus.js          # বিক্রয় ইতিহাস প্লাস
  69-notif-plus.js          # নোটিফিকেশন প্লাস
  70-due-plus.js           # বাকি প্লাস
  71-expense-plus.js       # খরচ প্লাস
  72-cashbook-plus.js      # ক্যাশবুক প্লাস
  73-customer-plus.js      # কাস্টমার প্লাস
  74-appointment-plus.js   # অ্যাপয়েন্টমেন্ট প্লাস
  75-payroll-plus.js       # বেতন প্লাস
  76-attendance-plus.js    # হাজিরা প্লাস
  77-ai-plus.js            # AI প্লাস
  78-log-plus.js           # লগ প্লাস
  79-settings-plus.js      # সেটিংস প্লাস
  80-delivery-plus.js      # ডেলিভারি প্লাস
  81-pdf-plus.js           # PDF প্লাস
  82-exchange-plus.js      # এক্সপোর্ট/ইমপোর্ট প্লাস
  83-track-plus.js         # অর্ডার ট্র্যাক প্লাস
  84-auth-plus.js          # লগইন/নিবন্ধন প্লাস
  85-auth-ui.js            # লগইন/নিবন্ধন UI পলিশ
  86-bill-plus.js          # POS বিলের বিবরণ প্লাস
  87-icons-plus.js         # অ্যাডমিন আইকন প্লাস
  88-product-plus.js       # পণ্যের বিস্তারিত প্লাস
  89-download-center.js    # ডাউনলোড সেন্টার (Excel/CSV)
  90-search-plus.js        # দ্রুত সার্চ প্লাস (Ctrl+K)
  91-store-side.js         # ফ্রন্টএন্ড সাইডবার প্লাস
  92-navbar-plus.js        # নেভবার প্লাস
  93-stock-audit.js        # স্টক গণনা ও ক্ষতি (নতুন পেজ)
  94-sales-target.js       # বিক্রয় লক্ষ্যমাত্রা ট্র্যাকার (নতুন পেজ)
  95-staff-rank.js         # স্টাফ বিক্রয় র‍্যাংকিং (নতুন পেজ)
  96-reorder-plan.js       # স্টক পূর্বাভাস ও রিঅর্ডার তালিকা (নতুন পেজ)
  97-suite-core.js         # অ্যাডমিন সুইটের সাধারণ কাঠামো
  98-profit-report.js      # মাসিক লাভ-ক্ষতি রিপোর্ট
  99-coupon-center.js      # কুপন কেন্দ্র
  100-purchase-orders.js   # পারচেজ অর্ডার
  101-customer-segments.js # কাস্টমার সেগমেন্ট
  102-cash-count.js        # ক্যাশ মেলানো
  103-audit-log.js         # অডিট লগ
  104-backup-center.js     # ব্যাকআপ কেন্দ্র
  105-calc-plus.js         # ক্যালকুলেটর প্লাস (ব্যবসার হিসাবসহ)
  106-taka-words.js        # টাকা কথায়
  107-due-reminder.js      # বাকি আদায় রিমাইন্ডার
  108-supplier-calendar.js # সাপ্লায়ার পেমেন্ট ক্যালেন্ডার
  109-price-history.js     # দাম ও মার্জিন নজরদারি
  110-combo-manager.js     # কম্বো ম্যানেজার (কম্বো বিক্রিতে স্টক কাটা)
  111-daily-summary.js     # দৈনিক সারসংক্ষেপ বার্তা
  112-profile-plus.js      # ক্রেতার প্রোফাইল (লয়্যালটি, ঠিকানার বই, জন্মদিন)
  113-admin-health.js      # ক্রয়দাম পূরণ, রোল অনুমতি, ড্যাশবোর্ড উইজেট, কম্বো ফেরত
  114-i18n-en-suite.js     # নতুন পেজের ইংরেজি অনুবাদ
  115-shop-plus.js         # ফ্রন্টএন্ড: ঠিকানা, কুপন/পয়েন্ট, স্টক নোটিফাই, তুলনা, রিভিউ ছবি
  116-ops-suite.js         # ডেলিভারি বয়, ক্যাশ শিফট, ব্যাচ/মেয়াদ, রিটার্ন বিশ্লেষণ, ডেড স্টক
  117-shop-plus2.js        # ফ্ল্যাশ সেল, রেফারেল, প্রশ্ন-উত্তর, অর্ডার অনুরোধ, একসাথে কেনা
  118-warranty-price.js    # ওয়ারেন্টি ও সাপ্লায়ার দাম তুলনা
  119-delivery-alerts.js   # ডেলিভারি সময়সূচি ও দাম কমলে জানানো
  120-i18n-en-suite2.js    # ইংরেজি অনুবাদ (নতুন পেজ, দ্বিতীয় অংশ)
  121-perf-boost.js        # বড় ডেটায় গতি (ক্যাশ)
  122-data-health.js       # ডেটা ও জায়গা, আর্কাইভ, সিস্টেম চেক, a11y
  123-pos-plus3.js         # POS: কাস্টমার স্ক্রিন, দাম দেখুন, সাম্প্রতিক কাস্টমার
  124-customer-plus2.js    # কাস্টমার: নতুন যোগ, সক্রিয়তা ফিল্টার, ডুপ্লিকেট মার্জ
  125-role-plus.js         # রোল অনুমতি: কাজের অনুমতি, ছাড়ের সীমা, সার্চ
  126-attendance-plus2.js  # হাজিরা: কিয়স্ক PIN, শিফট, সরকারি ছুটি, অন্তর্দৃষ্টি
  127-riders-plus.js       # ডেলিভারি বয়: এডিট, অটো ভাগ, রান শিট, ক্যাশ জমা
  128-customer-360.js      # কাস্টমার ৩৬০° প্রোফাইল (অ্যাডমিন)
  129-receipt-plus.js      # বিল রিসিপ্ট ডিজাইন ও অপশন
  130-barcode-plus.js      # বারকোড স্ক্যান প্লাস
  131-download-plus.js     # ডাউনলোড সেন্টার প্লাস
  132-product-plus3.js     # পণ্য বিশ্লেষণ, মৃত/দ্রুত স্টক, দামের ইতিহাস
  133-category-plus2.js    # ক্যাটাগরি ট্রেন্ড, লক্ষ্য, দাম %, তুলনা
  134-stock-audit-plus.js  # ক্ষতি নথিভুক্ত, রিপোর্ট, আজকের গণনা তালিকা
  135-attendance-plus3.js  # হাজিরা বেতন হিসাব, প্রোফাইল, টিম, প্রিন্ট
  136-sidebar-plus.js      # সাইডবার পিন, সাম্প্রতিক, ব্যাজ, সোয়াইপ
  137-audit-plus.js        # অডিট লগ বিভাগ/ঝুঁকি, বিশ্লেষণ, সুরক্ষা-শৃঙ্খল
  138-data-health-plus.js  # ডেটা ও জায়গা ড্যাশবোর্ড
  139-receipt-plus2.js     # রিসিপ্ট টেমপ্লেট গ্যালারি ও স্টাইল
  140-sidebar-plus2.js     # সাইডবার সার্চ, সেকশন সংখ্যা, ঘনত্ব, মোবাইল ফুটার
  141-barcode-plus2.js     # বারকোড জেনারেটর, স্বাস্থ্য পরীক্ষা, টেস্ট স্ক্যান
  142-backup-plus.js       # ব্যাকআপ স্কোর, স্ন্যাপশট, সুরক্ষিত ব্যাকআপ
  143-role-plus2.js        # রোল সারাংশ, প্রিসেট, তুলনা, ইতিহাস
  144-sidebar-plus3.js     # সাইডবার রং, আজকের স্ট্রিপ, কীবোর্ড, সোয়াইপ
  145-ai-plus2.js          # AI সহকারী: একনজরে, শুরুর কার্ড, ফলো-আপ, ডেটা প্রিভিউ
  146-sidebar-stable.js    # সাইডবার স্ক্রল স্থির রাখা
  147-attendance-plus4.js  # হাজিরা লাইভ ঘড়ি ও হিট-ক্যালেন্ডার
  148-payroll-plus3.js     # বেতন-দিবস, বেতন শিট, WhatsApp পেস্লিপ, বেতন বৃদ্ধি
  149-customer-plus3.js    # সেরা কাস্টমার, টায়ার বার, কার্ড ভিউ
  150-segments-plus.js     # সেগমেন্ট কার্ড, সার্চ/সর্ট, বার্তা তালিকা
  151-appointment-plus2.js # মাসের ক্যালেন্ডার, সেবার দাম, প্রিন্ট
  152-due-plus3.js         # আদায় হার, ১৪ দিনের চার্ট, বাকি রেজিস্টার
  153-duerem-plus2.js      # আজকের তাগাদা, বার্তার সুর, প্রিভিউ
  154-expense-plus2.js     # ক্যাটাগরি বিন্যাস, দ্রুত যোগ, বিবরণী প্রিন্ট
  155-cashbook-plus2.js    # ঘণ্টাভিত্তিক প্রবাহ, হাইলাইট, ক্যাশ স্টেটমেন্ট
  156-cashcount-plus.js    # ক্যাশ মেলানো: স্টেপার, ধারাবাহিকতা, চার্ট, স্লিপ
  157-shift-plus.js        # ক্যাশ শিফট: লাইভ টাইমার, পেমেন্ট বিন্যাস, স্লিপ
  158-dailysum-plus.js     # দৈনিক সারসংক্ষেপ: KPI, চার্ট, বার্তার অংশ বাছাই
  159-pricealert-plus.js   # দাম কমার তালিকা: ট্যাব, ড্রপ %, সবাইকে জানান
  160-orders-plus3.js      # অনলাইন অর্ডার: ধারা, হার, সেরা পণ্য, ক্রেতাকে WhatsApp
  161-riders-plus2.js      # ডেলিভারি বয়: লাইভ বোর্ড, বিলম্ব সতর্কতা, সেরা তালিকা
  162-delsched-plus.js     # ডেলিভারি সময়সূচি: লোড চার্ট, ছুটির দিন, প্রিন্ট
  163-review-plus.js       # রিভিউ: ট্রেন্ড, সেরা/দুর্বল পণ্য, জরুরি ব্যানার, বাল্ক ধন্যবাদ
  164-sales-plus3.js       # বিক্রয় ইতিহাস: পণ্য খোঁজা, দৈনিক চার্ট, সেরা ক্রেতা, বিল WhatsApp
  165-target-plus.js       # লক্ষ্যমাত্রা: গতি-চার্ট, মাইলফলক, সাপ্তাহিক, প্রস্তাবিত টার্গেট
  166-staffrank-plus.js    # স্টাফ র‍্যাংক: পডিয়াম, তুলনা, কমিশন, বিস্তারিত
  167-deadstock-plus.js    # ডেড স্টক: বয়স ভাগ, ক্যাটাগরি, ক্লিয়ারেন্স ক্যাম্পেইন
  168-expiry-plus.js       # ব্যাচ ও মেয়াদ: টাইমলাইন, ঝুঁকি, ছাড় ক্যাম্পেইন, ক্ষতি
  169-takawords-plus.js    # টাকা কথায়: স্মার্ট ইনপুট, বাল্ক, চেক/ভাউচার প্রিন্ট
  170-purchase-plus.js     # পারচেজ অর্ডার: KPI, দেরি সতর্কতা, ফিল্টার, প্রিন্ট, আবার অর্ডার
  171-suppprice-plus.js    # সাপ্লায়ার দাম: সাশ্রয়, দাম বাড়া, স্কোরকার্ড, ট্রেন্ড
  172-warranty-plus.js     # ওয়ারেন্টি: ক্লেইম ট্র্যাকিং, কার্ড প্রিন্ট, রিমাইন্ডার
  173-suppcal-plus.js      # সাপ্লায়ার পেমেন্ট: মাসের ক্যালেন্ডার, সাপ্লায়ার দেনা, ইতিহাস
  174-profit-plus.js       # লাভ-ক্ষতি: ধাপ-চার্ট, ১২ মাস, ব্রেক-ইভেন, ক্যাটাগরি, কম মার্জিন
  175-warranty-plus2.js    # ওয়ারেন্টি ২: কভারেজ, টাইমলাইন, ক্লেইম পরিসংখ্যান, রসিদ
  176-returns-plus.js      # রিটার্ন বিশ্লেষণ: হার ট্রেন্ড, পণ্য/ক্রেতা/স্টাফ, সাম্প্রতিক তালিকা
  177-pricehist-plus.js    # দাম ও মার্জিন নজরদারি: মার্জিন স্বাস্থ্য, লক্ষ্য মার্জিনে দাম ঠিক, সতর্কতা
  178-costfix-plus.js      # ক্রয়দাম পূরণ: অন্ধ-দাগ, আগে-পূরণ, GRN/ক্যাটাগরি থেকে ভরা, আনডু
  179-notifyme-plus.js     # স্টকে এলে জানান: হারানো বিক্রি, রিস্টক অগ্রাধিকার, এখনই জানান তালিকা
  180-pricealert-plus.js   # দাম কমলে জানান: এখনই জানান, নিরাপদ ছাড়ের প্রস্তাব, এক ক্লিকে দাম কমান
  181-flash-plus.js        # ফ্ল্যাশ সেল: দ্রুত বাছাই, মার্জিন প্রিভিউ, লাইভ বিক্রি, ইতিহাস
  182-qna-plus.js          # ক্রেতার প্রশ্ন: উত্তরের সময়, দ্রুত-উত্তর, ফিল্টার, FAQ প্রিন্ট
  183-referral-plus.js     # রেফারেল: আয়/খরচ, ট্রেন্ড, সেরা রেফারার, সম্ভাব্য অ্যাম্বাসেডর
  184-coupons-plus.js      # কুপন কেন্দ্র: আসল ব্যবহার/ছাড়/আয়, ১৪ দিনের চার্ট, মেয়াদ বাড়ানো, পরিষ্কার
  185-orderreq-plus.js     # অর্ডার অনুরোধ: সিদ্ধান্তের সময়, ঝুঁকি সতর্কতা, কল/WhatsApp, ফিল্টার
vendor/                     # PDF ও QR লাইব্রেরি: jsPDF, html2canvas, qrcode-generator (সবগুলো MIT)
```
