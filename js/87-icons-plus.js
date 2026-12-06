/* ══ অ্যাডমিন আইকন প্লাস (v72) — আরও আইকন, রঙের ধাঁচ ও অতিরিক্ত জায়গায় প্রয়োগ ══ */
Object.assign(ADM_ICON_PATHS,{
 "timer":'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
 "circle-dollar-sign":'<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>',
 "medal":'<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><path d="M8 7h8"/><circle cx="12" cy="17" r="5"/>',
 "minus":'<path d="M5 12h14"/>',
 "arrow-up-right":'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
 "sunrise":'<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
 "folder-closed":'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
 "search-check":'<path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 "moon-star":'<path d="M18 5h4"/><path d="M20 3v4"/><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
 "clock-4":'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
 "hand":'<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
 "phone-off":'<path d="M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2 3 3 0 0 1-.8 2.1"/><path d="m2 2 20 20"/><path d="M5.2 5.2A2 2 0 0 0 4 7a14 14 0 0 0 10.2 10.2"/>'
});
Object.assign(ADM_ICON_MAP,{"⏱":["timer",null],"💲":["circle-dollar-sign",null],"🏅":["medal",null],"➖":["minus",null],"↗":["arrow-up-right",null],"🌅":["sunrise",null],"🗂":["folder-closed",null],"🔎":["search",null],"😴":["moon-star",null],"🕘":["clock-4",null],"⌛":["hourglass",null],"🚛":["truck",null],"🙋":["hand",null],"📵":["phone-off",null],"🐢":["clock-4",null]});
/* আইকনের রং — এক ধরনের কাজের জন্য এক রঙ */
const _ADM_HUE={
 "chart-column":"#38bdf8","trending-up":"#34d399","trending-down":"#f87171","chart-pie":"#a78bfa","monitor":"#2dd4bf","store":"#34d399","shopping-bag":"#fb923c",
 "package":"#fbbf24","tags":"#f472b6","clipboard-list":"#60a5fa","star":"#facc15","banknote":"#4ade80","wallet":"#4ade80","wallet-cards":"#fb923c","credit-card":"#60a5fa",
 "notebook-tabs":"#fb923c","notebook-pen":"#c084fc","book-open":"#38bdf8","receipt":"#f472b6","receipt-text":"#2dd4bf","users":"#60a5fa","user-round":"#94a3b8","contact":"#38bdf8",
 "truck":"#fb923c","calendar":"#a78bfa","calendar-days":"#a78bfa","calendar-range":"#a78bfa","clock":"#fbbf24","clock-3":"#fbbf24","clock-4":"#fbbf24","timer":"#fbbf24","hourglass":"#fbbf24","alarm-clock":"#fb923c",
 "bot":"#c084fc","history":"#94a3b8","settings":"#94a3b8","gem":"#22d3ee","trophy":"#facc15","medal":"#facc15","crown":"#facc15","gift":"#f472b6","ticket-percent":"#f472b6",
 "triangle-alert":"#f59e0b","circle-check":"#22c55e","circle-x":"#ef4444","ban":"#ef4444","info":"#38bdf8","zap":"#facc15","lightbulb":"#fbbf24","flame":"#fb923c","heart":"#f43f5e",
 "factory":"#94a3b8","handshake":"#34d399","target":"#ef4444","globe":"#38bdf8","smartphone":"#60a5fa","message-circle":"#34d399","mail":"#60a5fa","phone":"#34d399","map-pin":"#ef4444",
 "key-round":"#fbbf24","lock":"#94a3b8","shield-check":"#22c55e","sparkles":"#c084fc","rocket":"#fb923c","archive":"#94a3b8","folder-open":"#fbbf24","folder-closed":"#fbbf24","printer":"#94a3b8",
 "download":"#38bdf8","upload":"#34d399","save":"#34d399","trash-2":"#ef4444","refresh-cw":"#38bdf8","plus":"#22c55e","circle-dollar-sign":"#4ade80","sunrise":"#fb923c","landmark":"#60a5fa","briefcase":"#a78bfa","calculator":"#60a5fa"
};
(function(){const o=window._admIconSvg;window._admIconSvg=function(e){const s=o.apply(this,arguments);try{const c=_ADM_HUE[s.dataset.ic];if(c)s.style.setProperty('--ic',c);}catch(x){}return s;};})();
/* আরও জায়গায় আইকন বসানো: h4/h5, summary, ট্যাব-চিপ */
(function(){
  const t=_ADM_TARGETS['#adminPanel'];
  if(typeof t==='string'&&!t.includes('#adminContent h4'))_ADM_TARGETS['#adminPanel']=t+',#adminContent h4,#adminContent h5,#adminContent summary,#adminContent .lg-chips button,#adminContent .modal-sub,#adminContent th,#adminContent .tab-btn,#adminContent .trend-tab';
  if(typeof _ADM_TARGETS['#modalBox']==='string')_ADM_TARGETS['#modalBox']+=',h4,h5,summary,.lg-chips button';
  try{refreshAdminIcons();}catch(e){}
})();
