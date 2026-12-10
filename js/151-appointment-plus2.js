/* ══ অ্যাপয়েন্টমেন্ট প্লাস ২ (v124): মাসের ক্যালেন্ডার, সেবার দাম ও দিনের আয়, দিনের সিরিয়াল প্রিন্ট ══ */
(function(){
  const en=()=>window.LANG==='en',L=(b,e)=>en()?e:b;
  const E=s=>_esc(String(s==null?'':s));
  const st={on:false,m:''};
  const dayOf=()=>($('apptDate')&&$('apptDate').value)||today();
  const mon=()=>st.m||dayOf().slice(0,7);
  const col={pending:'#e08a00',confirmed:'#2b8cff',done:'#0a7d43',cancelled:'#c4c9d2'};
  const f=v=>(typeof _money==='function'?_money(v):fmt(v));

  window.az3Month=function(on){st.on=on===undefined?!st.on:on;if(st.on)st.m=dayOf().slice(0,7);renderAppointments();};
  window.az3Nav=function(d){const [y,m]=mon().split('-').map(Number),x=new Date(y,m-1+d,1);st.m=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');renderAppointments();};
  window.az3Pick=function(d){$('apptDate').value=d;st.on=false;renderAppointments();};

  function month(){
    const page=$('page-appointments');if(!page)return;const tw=page.querySelector('.table-wrap');let c=$('az3M');
    if(!c){c=document.createElement('div');c.id='az3M';c.className='az3-m';tw.insertAdjacentElement('afterend',c);}
    const tl=$('azTL'),strip=$('apptCalendarStrip');
    c.style.display=st.on?'':'none';
    if(!st.on){return;}
    tw.style.display='none';if(tl)tl.style.display='none';if(strip)strip.style.display='none';
    const [y,m]=mon().split('-').map(Number),first=new Date(y,m-1,1),dim=new Date(y,m,0).getDate(),lead=(first.getDay()+1)%7; // শনিবার শুরু
    const all=getAppointments().filter(a=>a.date.slice(0,7)===mon()),by={};all.forEach(a=>(by[a.date]=by[a.date]||[]).push(a));
    const t=today(),sel=dayOf();
    const names=en()?['Sat','Sun','Mon','Tue','Wed','Thu','Fri']:['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র'];
    const mn=first.toLocaleDateString(en()?'en-GB':'bn-BD',{month:'long',year:'numeric'});
    let cells='';for(let i=0;i<lead;i++)cells+='<i class="az3-e"></i>';
    for(let d=1;d<=dim;d++){
      const ds=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,L2=by[ds]||[],live=L2.filter(a=>a.status!=='cancelled');
      const dots=['pending','confirmed','done'].map(s=>{const n=L2.filter(a=>a.status===s).length;return n?`<span title="${s}: ${n}" style="background:${col[s]}">${n}</span>`:'';}).join('');
      cells+=`<button type="button" class="az3-d ${ds===t?'today':''} ${ds===sel?'sel':''} ${live.length?'has':''}" onclick="az3Pick('${ds}')" aria-label="${ds}: ${live.length}"><b data-no-i18n>${d}</b><div class="az3-dots">${dots}</div></button>`;
    }
    const live=all.filter(a=>a.status!=='cancelled').length;
    c.innerHTML=`<div class="az3-h"><button class="btn btn-ghost btn-sm" onclick="az3Nav(-1)" aria-label="${L('আগের মাস','Previous month')}">‹</button><b data-no-i18n>${E(mn)}</b><button class="btn btn-ghost btn-sm" onclick="az3Nav(1)" aria-label="${L('পরের মাস','Next month')}">›</button><span class="pf-n">${L('মোট বুকিং','Bookings')}: <b data-no-i18n>${live}</b></span><div class="spacer"></div><span class="az3-lg"><i style="background:${col.pending}"></i>${L('অপেক্ষমান','Pending')} <i style="background:${col.confirmed}"></i>${L('নিশ্চিত','Confirmed')} <i style="background:${col.done}"></i>${L('সম্পন্ন','Done')}</span></div><div class="az3-g">${names.map(n=>`<small>${n}</small>`).join('')}${cells}</div>`;
  }

  function bar(){
    const page=$('page-appointments');if(!page)return;const ab=$('azBar');if(!ab)return;
    const row=ab.querySelector('.az-row');
    if(row&&!row.querySelector('.az3-btn'))row.insertAdjacentHTML('beforeend',`<button class="btn btn-ghost btn-sm az3-btn" onclick="az3Month()" aria-pressed="${st.on}">🗓️ ${L('মাসের ক্যালেন্ডার','Month')}</button><button class="btn btn-ghost btn-sm az3-btn" onclick="az3Print()">🖨️ ${L('সিরিয়াল প্রিন্ট','Print list')}</button>`);
    const b=row&&row.querySelector('.az3-btn');if(b){b.classList.toggle('on',st.on);b.setAttribute('aria-pressed',st.on);}
    let r=$('az3Rev');if(!r){r=document.createElement('div');r.id='az3Rev';r.className='az3-rev';ab.insertAdjacentElement('afterend',r);}
    const d=dayOf(),l=getAppointments().filter(a=>a.date===d&&a.status!=='cancelled'),exp=l.reduce((s,a)=>s+(+a.price||0),0),got=l.filter(a=>a.status==='done').reduce((s,a)=>s+(+a.price||0),0),left=l.filter(a=>a.status==='pending'||a.status==='confirmed').length;
    r.style.display=st.on?'none':'';
    r.innerHTML=`<span>💰 ${L('এই দিনের সম্ভাব্য আয়','Expected income')} <b data-no-i18n>${f(exp)}</b></span><span>✔️ ${L('সম্পন্ন','Done')} <b data-no-i18n>${f(got)}</b></span><span>⏱️ ${L('বাকি সিরিয়াল','Remaining')} <b>${left}</b></span>`;
  }

  // ── দাম ফিল্ড ──
  const oo=window.openApptModal;
  window.openApptModal=function(id){
    const r=oo.apply(this,arguments);
    try{if($('ap_service')&&!$('ap_price')){const a=id?getAppointments().find(x=>x.id===id):null;
      $('ap_service').closest('.form-group').insertAdjacentHTML('afterend',`<div class="form-group"><label for="ap_price">${L('সেবার দাম (৳, ঐচ্ছিক)','Service price (৳, optional)')}</label><input id="ap_price" type="number" min="0" inputmode="decimal" value="${a&&a.price?a.price:''}"></div>`);}}catch(e){console.error(e);}
    return r;
  };
  const os=window.saveAppt;
  window.saveAppt=function(id){
    const pr=$('ap_price')?+$('ap_price').value||0:null,ids=new Set(getAppointments().map(x=>x.id));
    const r=os.apply(this,arguments);
    try{if(pr!==null){const Ls=getAppointments(),e=id?Ls.find(x=>x.id===id):Ls.filter(x=>!ids.has(x.id));
      (Array.isArray(e)?e:[e]).filter(Boolean).forEach(x=>{x.price=pr;});saveAppointments(Ls);renderAppointments();}}catch(e){console.error(e);}
    return r;
  };

  // ── দিনের সিরিয়াল প্রিন্ট ──
  window.az3Print=function(){
    const d=dayOf(),l=getAppointments().filter(a=>a.date===d).sort((a,b)=>a.time.localeCompare(b.time));
    if(!l.length){toast(L('এই দিনে বুকিং নেই','No bookings on this day'),'warn');return;}
    const sh=(DB.settings&&(DB.settings.shopName||DB.settings.name))||'SuperShop',S={pending:L('অপেক্ষমান','Pending'),confirmed:L('নিশ্চিত','Confirmed'),done:L('সম্পন্ন','Done'),cancelled:L('বাতিল','Cancelled')};
    const tot=l.filter(a=>a.status!=='cancelled').reduce((s,a)=>s+(+a.price||0),0);
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Appointments ${d}</title><style>body{font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;margin:24px;color:#111}h1{margin:0;font-size:20px}p{margin:2px 0 12px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #444;padding:7px 8px;text-align:left}th{background:#eee}td.r{text-align:right}@media print{body{margin:10mm}}</style></head><body><h1>${E(sh)} — ${L('দিনের সিরিয়াল','Daily appointments')}</h1><p>${d} · ${l.length} ${L('টি বুকিং','bookings')}</p><table><thead><tr><th>#</th><th>${L('সময়','Time')}</th><th>${L('কাস্টমার','Customer')}</th><th>${L('ফোন','Phone')}</th><th>${L('সেবা','Service')}</th><th>${L('অবস্থা','Status')}</th><th>${L('দাম','Price')}</th></tr></thead><tbody>${l.map((a,i)=>`<tr><td>${i+1}</td><td>${E(a.time)}</td><td>${E(a.custName)}</td><td>${E(a.phone||'')}</td><td>${E(a.service||'')}</td><td>${S[a.status]||''}</td><td class="r">${a.price?Math.round(a.price):''}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="6" class="r"><b>${L('মোট (বাতিল বাদে)','Total (excl. cancelled)')}</b></td><td class="r"><b>${Math.round(tot)}</b></td></tr></tfoot></table><script>addEventListener('load',()=>setTimeout(()=>print(),300))<\/script></body></html>`;
    try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},3000);}catch(e){toast(L('খুলতে সমস্যা','Could not open'),'error');}
  };

  const o=window.renderAppointments;
  window.renderAppointments=function(){const r=o.apply(this,arguments);try{bar();month();}catch(e){console.error(e);}return r;};
})();
if(window.I18N_EN){Object.assign(window.I18N_EN,{"মাসের ক্যালেন্ডার":"Month","সিরিয়াল প্রিন্ট":"Print list"});if(window.I18N_REBUILD)window.I18N_REBUILD();}
