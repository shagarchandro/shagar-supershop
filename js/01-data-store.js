// ══════════════════════════════════════
//  DATA STORE
// ══════════════════════════════════════
const KEYS = {products:'ss_products',cats:'ss_cats',orders:'ss_orders',sales:'ss_sales',expenses:'ss_expenses',settings:'ss_settings',adminPass:'ss_adminpass',custUsers:'ss_custusers',adminEmail:'ss_admin_email',adminUser:'ss_admin_user',actLog:'ss_activity_log',invSeq:'ss_inv_seq',staff:'ss_staff',voidPin:'ss_void_pin',loyalty:'ss_loyalty',attendance:'ss_attendance',reviews:'ss_reviews',payroll:'ss_payroll',wishlist:'ss_wishlist',leaves:'ss_leaves',supPayments:'ss_sup_payments'};
function _storageFullWarn(){
  if(!document.body||document.getElementById('storageWarn')){
    if(!document.body) alert('ডেটা সেভ হয়নি! ব্রাউজারের স্টোরেজ ভরে গেছে। এখনই Backup ডাউনলোড করুন।');
    return;
  }
  const el=document.createElement('div');
  el.id='storageWarn';el.className='cf-fatal';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');
  el.innerHTML=`<div class="cf-card"><div class="cf-ic" style="--tc:var(--danger)" aria-hidden="true">💾</div>
    <div class="cf-title">ডেটা সেভ হয়নি!</div>
    <div class="cf-text">ব্রাউজারের স্টোরেজ ভরে গেছে বা বন্ধ আছে। এখনই Backup নামিয়ে রাখুন এবং বড় ছবি মুছে জায়গা খালি করুন।</div>
    <div class="cf-btns"><button class="btn btn-danger" data-a="bk">Backup নামান</button><button class="btn btn-ghost" data-a="ok">বুঝেছি</button></div></div>`;
  el.addEventListener('click',e=>{
    const a=e.target.dataset&&e.target.dataset.a;
    if(a==='bk'&&typeof exportAllData==='function') exportAllData();
    if(a) el.remove();
  });
  document.body.appendChild(el);
}
const load = k => JSON.parse(localStorage.getItem(k)||'null');
const save = (k,v) => {
  try{ localStorage.setItem(k,JSON.stringify(v)); }
  catch(e){
    // স্টোরেজ ভরে গেলে চুপচাপ ব্যর্থ না হয়ে ব্যবহারকারীকে জানানো
    _storageFullWarn();
    throw e;
  }
};

let DB = {
  products: load(KEYS.products),
  cats: load(KEYS.cats),
  orders: load(KEYS.orders),
  sales: load(KEYS.sales),
  expenses: load(KEYS.expenses),
  settings: load(KEYS.settings)||{name:'SuperShop',addr:'ঢাকা, বাংলাদেশ',phone:'01700000000',tax:5,taxMode:'exclusive',currency:'৳',logo:'',branches:[]},
  adminPass: load(KEYS.adminPass)||'admin123',
  custUsers: load(KEYS.custUsers)||[],
  adminEmail: load(KEYS.adminEmail)||'',
  adminUser: load(KEYS.adminUser)||'admin',
  actLog: load(KEYS.actLog)||[],
  invSeq: load(KEYS.invSeq)||1,
  staff: load(KEYS.staff)||[],
  voidPin: load(KEYS.voidPin)||'',
  attendance: load(KEYS.attendance)||[],
  reviews: load(KEYS.reviews)||[],
  payroll: load(KEYS.payroll)||[],
  leaves: load(KEYS.leaves)||[],
  supPayments: load(KEYS.supPayments)||[],
  loyalty: load(KEYS.loyalty)||{points:{},rate:1,minRedeem:100,redeemValue:1} // rate: ৳X spent = 1 point
};

// Sample data seed
const FRESH_INSTALL=!DB.products&&!DB.cats;
if(!DB.cats){
  DB.cats=[
    {id:'c1',name:'ইলেকট্রনিক্স',icon:'💻'},
    {id:'c2',name:'পোশাক',icon:'👕'},
    {id:'c3',name:'খাদ্য',icon:'🍎'},
    {id:'c4',name:'স্টেশনারি',icon:'✏️'},
    {id:'c5',name:'হোম কিচেন',icon:'🍳'}
  ];
  save(KEYS.cats,DB.cats);
}
if(!DB.products){
  DB.products=[
    {id:'p1',name:'স্মার্টফোন X10',cat:'c1',price:18500,stock:15,desc:'লেটেস্ট স্মার্টফোন',icon:'📱'},
    {id:'p2',name:'ল্যাপটপ Pro',cat:'c1',price:55000,stock:8,desc:'হাই-পারফরম্যান্স ল্যাপটপ',icon:'💻'},
    {id:'p3',mrp:3200,name:'ব্লুটুথ হেডফোন',cat:'c1',price:2800,stock:25,desc:'নয়েজ ক্যান্সেলিং',icon:'🎧'},
    {id:'p4',name:'পুরুষের শার্ট',cat:'c2',price:850,stock:40,desc:'কটন শার্ট',icon:'👔'},
    {id:'p5',name:'মহিলার থ্রিপিস',cat:'c2',price:1200,stock:30,desc:'ক্যাজুয়াল থ্রিপিস',icon:'👗'},
    {id:'p6',name:'স্নিকার্স',cat:'c2',price:2500,stock:3,desc:'আরামদায়ক জুতা',icon:'👟'},
    {id:'p7',mrp:140,name:'আম (কেজি)',cat:'c3',price:120,stock:100,desc:'তাজা আম',icon:'🥭'},
    {id:'p8',mrp:720,name:'বাসমতি চাল (৫কেজি)',cat:'c3',price:650,stock:50,desc:'প্রিমিয়াম চাল',icon:'🍚'},
    {id:'p9',mrp:190,name:'রান্নার তেল (১লি)',cat:'c3',price:175,stock:60,desc:'সয়াবিন তেল',icon:'🫙'},
    {id:'p10',name:'নোটবুক প্যাক',cat:'c4',price:180,stock:80,desc:'৫টি নোটবুক',icon:'📓'},
    {id:'p11',name:'কলমের সেট',cat:'c4',price:95,stock:120,desc:'১০টি কলম',icon:'🖊️'},
    {id:'p12',name:'ব্যাকপ্যাক',cat:'c4',price:1500,stock:2,desc:'স্কুল ব্যাগ',icon:'🎒'},
    {id:'p13',mrp:2500,name:'প্রেশার কুকার',cat:'c5',price:2200,stock:12,desc:'৩লি স্টেইনলেস স্টিল',icon:'🍲'},
    {id:'p14',mrp:3900,name:'ব্লেন্ডার',cat:'c5',price:3500,stock:7,desc:'মাল্টি-ফাংশন',icon:'🥤'},
    {id:'p15',name:'ওভেন টস্টার',cat:'c5',price:4800,stock:5,desc:'মিনি ওভেন',icon:'🔲'}
  ];
  save(KEYS.products,DB.products);
}
if(!DB.orders){
  const now=Date.now();
  const statuses=['Pending','Confirmed','Delivered','Delivered','Cancelled'];
  DB.orders=Array.from({length:10},(_,i)=>{
    const p=DB.products[i%DB.products.length];
    const qty=Math.ceil(Math.random()*3);
    const total=p.price*qty*1.05;
    return{id:`ORD-${now-i*3600000}`,custName:`কাস্টমার ${i+1}`,custPhone:`0170000000${i}`,items:[{productId:p.id,name:p.name,price:p.price,qty}],subtotal:p.price*qty,tax:p.price*qty*.05,total,status:statuses[i%5],time:new Date(now-i*3600000).toISOString(),type:'online'};
  });
  save(KEYS.orders,DB.orders);
}
if(!DB.sales){
  const now=Date.now();
  DB.sales=DB.orders.filter(o=>o.status==='Delivered').map(o=>({...o,payment:'Cash',type:'online'}));
  // add offline
  for(let i=0;i<5;i++){
    const p=DB.products[(i*3)%DB.products.length];
    const qty=i+1;
    const sub=p.price*qty;
    const disc=0;const tax=sub*.05;const total=sub+tax;
    DB.sales.push({id:`BILL-${now-i*7200000}`,custName:i%2===0?'সাধারণ কাস্টমার':'',custPhone:'',items:[{productId:p.id,name:p.name,price:p.price,qty}],subtotal:sub,discount:disc,tax,total,payment:['Cash','Card','Mobile Banking'][i%3],type:'offline',status:'Delivered',time:new Date(now-i*7200000).toISOString()});
  }
  save(KEYS.sales,DB.sales);
}
if(!DB.expenses){
  DB.expenses=[
    {id:'e1',title:'দোকান ভাড়া',cat:'Rent',amount:15000,date:'2025-06-01'},
    {id:'e2',title:'কর্মচারী বেতন',cat:'Salary',amount:25000,date:'2025-06-01'},
    {id:'e3',title:'বিদ্যুৎ বিল',cat:'Utilities',amount:3500,date:'2025-06-05'},
    {id:'e4',title:'ইন্টারনেট বিল',cat:'Utilities',amount:1200,date:'2025-06-05'},
    {id:'e5',title:'পরিষ্কারের সামগ্রী',cat:'Other',amount:800,date:'2025-06-10'}
  ];
  save(KEYS.expenses,DB.expenses);
}

