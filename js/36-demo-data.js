// ══════════════════════════════════════
//  📦 ডেমো ক্যাটাগরি ও পণ্য (দাম কাল্পনিক)
//  নতুন ইনস্টলে নিজে থেকে যোগ হয়; আগের ডেটায় অ্যাডমিনের বাটন থেকে
// ══════════════════════════════════════
const DEMO_CATS=[
  {id:'dc_veg',name:'শাকসবজি',icon:'🥦',color:'#2e9e45',desc:'তাজা সবজি'},
  {id:'dc_fish',name:'মাছ ও মাংস',icon:'🐟',color:'#2f7fd1',desc:'মাছ, মুরগি ও গরু'},
  {id:'dc_dairy',name:'দুধ ও ডিম',icon:'🥛',color:'#d9a400',desc:'দুগ্ধজাত পণ্য ও ডিম'},
  {id:'dc_drink',name:'পানীয়',icon:'🧃',color:'#e8670c',desc:'জুস, চা ও কফি'},
  {id:'dc_snack',name:'স্ন্যাকস ও বেকারি',icon:'🍪',color:'#b8742a',desc:'বিস্কুট, রুটি ও নাশতা'},
  {id:'dc_spice',name:'মসলা ও রান্না',icon:'🌶️',color:'#d63a2f',desc:'মসলা, ডাল ও রান্নার উপকরণ'},
  {id:'dc_care',name:'ব্যক্তিগত যত্ন',icon:'🧴',color:'#d6498c',desc:'দৈনন্দিন পরিচর্যা'},
  {id:'dc_baby',name:'শিশু যত্ন',icon:'🍼',color:'#4aa8d8',desc:'শিশুর প্রয়োজনীয় জিনিস'},
  {id:'dc_clean',name:'পরিষ্কার সামগ্রী',icon:'🧽',color:'#12a594',desc:'ঘর ও কাপড় পরিষ্কার'},
  {id:'dc_toy',name:'খেলনা',icon:'🧸',color:'#8a5cd6',desc:'শিশুদের খেলনা'},
  {id:'dc_sport',name:'খেলাধুলা',icon:'🏏',color:'#3f8f2f',desc:'খেলার সরঞ্জাম'}
];
// [id, ক্যাটাগরি, নাম, আইকন, দাম, MRP, স্টক, একক, বিবরণ, ফিচার্ড]
const DEMO_PRODUCTS=[
  ['dp_veg1','dc_veg','আলু','🥔',45,0,200,'কেজি','দেশি আলু'],
  ['dp_veg2','dc_veg','টমেটো','🍅',70,85,90,'কেজি','লাল পাকা টমেটো'],
  ['dp_veg3','dc_veg','গাজর','🥕',80,0,60,'কেজি','টাটকা গাজর'],
  ['dp_veg4','dc_veg','বেগুন','🍆',60,75,45,'কেজি','লম্বা বেগুন'],
  ['dp_veg5','dc_veg','কাঁচা মরিচ','🌶️',40,0,50,'প্যাকেট','২৫০ গ্রাম'],
  ['dp_fish1','dc_fish','রুই মাছ','🐟',360,400,35,'কেজি','টাটকা রুই'],
  ['dp_fish2','dc_fish','ইলিশ মাছ','🐠',1400,0,12,'কেজি','পদ্মার স্বাদের ইলিশ',1],
  ['dp_fish3','dc_fish','চিংড়ি','🦐',750,820,20,'কেজি','মাঝারি আকার'],
  ['dp_fish4','dc_fish','ব্রয়লার মুরগি','🍗',210,0,40,'কেজি','পরিষ্কার করা'],
  ['dp_fish5','dc_fish','গরুর মাংস','🥩',780,0,25,'কেজি','হাড়সহ'],
  ['dp_dairy1','dc_dairy','তরল দুধ','🥛',95,100,60,'লিটার','পাস্তুরিত দুধ'],
  ['dp_dairy2','dc_dairy','ডিম (১ ডজন)','🥚',150,165,80,'প্যাকেট','ফার্মের ডিম',1],
  ['dp_dairy3','dc_dairy','টক দই','🍶',120,0,30,'প্যাকেট','৫০০ গ্রাম'],
  ['dp_dairy4','dc_dairy','পনির','🧀',320,360,18,'প্যাকেট','২০০ গ্রাম'],
  ['dp_dairy5','dc_dairy','মাখন','🧈',280,0,22,'প্যাকেট','২০০ গ্রাম'],
  ['dp_drink1','dc_drink','ফলের জুস','🧃',140,160,70,'বোতল','১ লিটার'],
  ['dp_drink2','dc_drink','চা পাতা','🍵',230,250,55,'প্যাকেট','৪০০ গ্রাম'],
  ['dp_drink3','dc_drink','ইনস্ট্যান্ট কফি','☕',320,380,40,'পিস','১০০ গ্রাম জার',1],
  ['dp_drink4','dc_drink','মিনারেল ওয়াটার','💧',30,0,150,'বোতল','১.৫ লিটার'],
  ['dp_drink5','dc_drink','কোমল পানীয়','🥤',90,0,90,'বোতল','১ লিটার'],
  ['dp_snack1','dc_snack','বিস্কুট','🍪',60,70,120,'প্যাকেট','ক্রিম বিস্কুট'],
  ['dp_snack2','dc_snack','পাউরুটি','🍞',55,0,40,'পিস','স্লাইস করা'],
  ['dp_snack3','dc_snack','চিপস','🍟',35,0,140,'প্যাকেট','মশলাদার'],
  ['dp_snack4','dc_snack','চকলেট','🍫',110,130,75,'পিস','মিল্ক চকলেট'],
  ['dp_snack5','dc_snack','কেক','🍰',250,0,15,'পিস','ভ্যানিলা কেক'],
  ['dp_spice1','dc_spice','মরিচ গুঁড়া','🌶️',130,145,65,'প্যাকেট','২০০ গ্রাম'],
  ['dp_spice2','dc_spice','হলুদ গুঁড়া','🟡',95,0,70,'প্যাকেট','২০০ গ্রাম'],
  ['dp_spice3','dc_spice','মসুর ডাল','🫘',135,150,90,'কেজি','দেশি ডাল'],
  ['dp_spice4','dc_spice','লবণ','🧂',42,0,160,'প্যাকেট','১ কেজি'],
  ['dp_spice5','dc_spice','চিনি','🍬',135,0,110,'কেজি','সাদা চিনি'],
  ['dp_care1','dc_care','শ্যাম্পু','🧴',290,340,45,'বোতল','৩৪০ মিলি'],
  ['dp_care2','dc_care','সাবান','🧼',55,65,150,'পিস','সুগন্ধি সাবান'],
  ['dp_care3','dc_care','টুথপেস্ট','🪥',120,0,85,'পিস','১৪০ গ্রাম'],
  ['dp_care4','dc_care','হ্যান্ডওয়াশ','🫧',110,130,60,'বোতল','২৫০ মিলি'],
  ['dp_baby1','dc_baby','ডায়াপার প্যাক','👶',850,990,30,'প্যাকেট','মাঝারি সাইজ'],
  ['dp_baby2','dc_baby','ফিডিং বোতল','🍼',260,0,24,'পিস','২৫০ মিলি'],
  ['dp_baby3','dc_baby','বেবি লোশন','🧴',340,390,28,'বোতল','২০০ মিলি'],
  ['dp_baby4','dc_baby','বেবি ওয়াইপস','🧻',180,0,50,'প্যাকেট','৮০টি'],
  ['dp_clean1','dc_clean','ডিটারজেন্ট পাউডার','🧺',190,220,75,'প্যাকেট','১ কেজি'],
  ['dp_clean2','dc_clean','বাসন ধোয়ার লিকুইড','🧽',130,0,60,'বোতল','৫০০ মিলি'],
  ['dp_clean3','dc_clean','ফ্লোর ক্লিনার','🪣',210,240,35,'বোতল','১ লিটার'],
  ['dp_clean4','dc_clean','টিস্যু বক্স','🧻',95,0,100,'পিস','১২০টি'],
  ['dp_toy1','dc_toy','টেডি বিয়ার','🧸',650,800,18,'পিস','নরম খেলনা',1],
  ['dp_toy2','dc_toy','খেলনা গাড়ি','🚗',380,0,25,'পিস','পুল-ব্যাক গাড়ি'],
  ['dp_toy3','dc_toy','বিল্ডিং ব্লক','🧱',720,850,16,'সেট','রঙিন ব্লক'],
  ['dp_toy4','dc_toy','পাজল','🧩',240,0,30,'সেট','১০০ টুকরা'],
  ['dp_sport1','dc_sport','ক্রিকেট ব্যাট','🏏',1200,1450,14,'পিস','কাঠের ব্যাট',1],
  ['dp_sport2','dc_sport','ফুটবল','⚽',850,0,20,'পিস','সাইজ ৫'],
  ['dp_sport3','dc_sport','ব্যাডমিন্টন সেট','🏸',950,1100,12,'সেট','২টি র‍্যাকেট'],
  ['dp_sport4','dc_sport','টেনিস বল','🎾',220,0,40,'সেট','৩টি বল']
];
function addDemoData(){
  const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
  const catMap={};let cats=0,products=0;
  DEMO_CATS.forEach(d=>{
    const have=DB.cats.find(c=>c.id===d.id||same(c.name,d.name));
    if(have){catMap[d.id]=have.id;return;}
    DB.cats.push({...d,demo:true});catMap[d.id]=d.id;cats++;
  });
  DEMO_PRODUCTS.forEach(([id,cat,name,icon,price,mrp,stock,unit,desc,featured])=>{
    if(DB.products.some(p=>p.id===id||same(p.name,name))) return;
    DB.products.push({id,cat:catMap[cat],name,icon,price,mrp,stock,unit,desc,featured:!!featured,demo:true});products++;
  });
  save(KEYS.cats,DB.cats);save(KEYS.products,DB.products);
  return{cats,products};
}
function removeDemoData(){
  const before=[DB.cats.length,DB.products.length];
  const gone=new Set(DB.products.filter(p=>p.demo).map(p=>p.id));
  DB.products=DB.products.filter(p=>!p.demo);
  // নিজের পণ্য রাখা ডেমো ক্যাটাগরি মোছা হয় না
  DB.cats=DB.cats.filter(c=>!c.demo||DB.products.some(p=>p.cat===c.id));
  cart=cart.filter(i=>!gone.has(i.productId));
  posBill=posBill.filter(i=>!gone.has(i.productId));
  save(KEYS.cats,DB.cats);save(KEYS.products,DB.products);
  return{cats:before[0]-DB.cats.length,products:before[1]-DB.products.length};
}
function _afterDemoChange(){
  populateCatFilters();renderCats();renderShop();updateCartUI();_updateFooter();realtimeUpdate();
}
function askAddDemo(){
  if(currentStaff) return;
  confirm2('ডেমো ক্যাটাগরি ও পণ্য যোগ করবেন?\n\nএগুলোর দাম ও স্টক কাল্পনিক, তাই স্টক মূল্য ও রিপোর্টে যোগ হবে। পরে "ডেমো পণ্য মুছুন" দিয়ে সরাতে পারবেন।',()=>{
    const n=addDemoData();_afterDemoChange();
    toast(n.cats||n.products?`${n.cats}টি ক্যাটাগরি ও ${n.products}টি পণ্য যোগ হয়েছে`:'সব ডেমো পণ্য আগে থেকেই আছে','success');
    logActivity('📦','ডেমো ডেটা যোগ',`${n.products}টি পণ্য`);
  },'হ্যাঁ, যোগ করুন','btn-primary');
}
function askRemoveDemo(){
  if(currentStaff) return;
  const n=DB.products.filter(p=>p.demo).length;
  confirm2(`${n}টি ডেমো পণ্য মুছে ফেলবেন?\n\nআপনার নিজের যোগ করা বা সম্পাদনা করা পণ্য থাকবে। আগের বিক্রয়ের হিসাব বদলাবে না।`,()=>{
    const r=removeDemoData();_afterDemoChange();
    toast(`${r.products}টি ডেমো পণ্য মুছে ফেলা হয়েছে`,'warn');
    logActivity('🧹','ডেমো ডেটা মুছে ফেলা',`${r.products}টি পণ্য`);
  });
}
if(FRESH_INSTALL) addDemoData();
