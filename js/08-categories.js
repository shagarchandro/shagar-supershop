// ══════════════════════════════════════
//  CATEGORIES
// ══════════════════════════════════════
function renderCats(){
  const body=$('catsBody');
  const q=($('catSearch')||{value:''}).value.toLowerCase();
  const list=DB.cats.map((c,i)=>({...c,_idx:i})).filter(c=>!q||c.name.toLowerCase().includes(q));
  // Precompute this-month sales revenue per category (from sale line-items)
  const thisMonth=today().slice(0,7);
  const catRevenue={};
  (DB.sales||[]).forEach(s=>{
    if(localMonth(s.time)!==thisMonth) return;
    (s.items||[]).forEach(i=>{
      const p=DB.products.find(x=>x.id===i.productId);
      if(p&&p.cat){catRevenue[p.cat]=(catRevenue[p.cat]||0)+(i.price*i.qty);}
    });
  });
  body.innerHTML=list.map((c,vi)=>{
    const catProducts=DB.products.filter(p=>p.cat===c.id);
    const cnt=catProducts.length;
    const stockValue=catProducts.reduce((s,p)=>s+(p.price*p.stock),0);
    const revenue=catRevenue[c.id]||0;
    return`<tr>
      <td style="display:flex;gap:2px;align-items:center">
        <button class="btn btn-ghost btn-sm" style="padding:3px 7px" onclick="moveCat('${c.id}',-1)" ${c._idx===0?'disabled':''} title="উপরে">▲</button>
        <button class="btn btn-ghost btn-sm" style="padding:3px 7px" onclick="moveCat('${c.id}',1)" ${c._idx===DB.cats.length-1?'disabled':''} title="নিচে">▼</button>
      </td>
      <td>${c.name}${c.desc?`<br><span style="font-size:10px;color:var(--text2);font-weight:400">${c.desc}</span>`:''}</td><td style="font-size:20px">${c.icon||'🏷️'}</td>
      <td><span style="display:inline-block;width:18px;height:18px;border-radius:5px;background:${c.color||'#e94560'};border:1px solid var(--border);vertical-align:middle"></span></td>
      <td><span class="badge badge-info">${cnt}</span></td>
      <td class="hide-xs" style="font-size:12px;font-weight:600;color:var(--accent2)">${stockValue>0?fmt(stockValue):'—'}</td>
      <td class="hide-xs" style="font-size:12px;font-weight:600;color:${revenue>0?'var(--success)':'var(--text2)'}">${revenue>0?fmt(revenue):'—'}</td>
      <td style="display:flex;gap:6px">
        <button class="btn btn-warn btn-sm" onclick="openCatModal('${c.id}')">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCat('${c.id}')">🗑️</button>
      </td>
    </tr>`;
  }).join('');
  if(!list.length) body.innerHTML='<tr><td colspan="8" style="text-align:center;color:var(--text2);padding:16px">কোনো ক্যাটাগরি পাওয়া যায়নি</td></tr>';
}
function moveCat(id,dir){
  const i=DB.cats.findIndex(c=>c.id===id);
  const j=i+dir;
  if(i<0||j<0||j>=DB.cats.length)return;
  [DB.cats[i],DB.cats[j]]=[DB.cats[j],DB.cats[i]];
  save(KEYS.cats,DB.cats);renderCats();populateCatFilters();
}
function openCatModal(id){
  const c=id?DB.cats.find(x=>x.id===id):{};
  openModal(id?'ক্যাটাগরি সম্পাদনা':'নতুন ক্যাটাগরি',`
    <div class="form-group"><label>ক্যাটাগরির নাম *</label><input id="mc_name" value="${c?.name||''}"></div>
    <div class="two-col">
      <div class="form-group"><label>আইকন (ইমোজি)</label><input id="mc_icon" value="${c?.icon||'🏷️'}" style="font-size:18px"></div>
      <div class="form-group"><label>রঙ (শপে দেখানোর জন্য)</label><input id="mc_color" type="color" value="${c?.color||'#e94560'}" style="height:40px;padding:2px;cursor:pointer"></div>
    </div>
    <div class="form-group"><label>সংক্ষিপ্ত বিবরণ (ঐচ্ছিক — শপ পেজে দেখাবে)</label><input id="mc_desc" value="${c?.desc||''}" placeholder="যেমন: তাজা ফলমূল ও শাকসবজি"></div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-primary" onclick="saveCat('${id||''}')">💾 সেভ করুন</button>`);
}

function saveCat(id){
  const name=$('mc_name').value.trim();
  if(!name){toast('নাম দিন','warn');return;}
  if(DB.cats.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==id)){toast('এই নামে আরেকটা ক্যাটাগরি আগে থেকেই আছে','warn');return;}
  const color=($('mc_color')||{value:'#e94560'}).value;
  const desc=($('mc_desc')||{value:''}).value.trim();
  if(id){const c=DB.cats.find(x=>x.id===id);c.name=name;c.icon=$('mc_icon').value;c.color=color;c.desc=desc;}
  else DB.cats.push({id:`c${uid()}`,name,icon:$('mc_icon').value,color,desc});
  save(KEYS.cats,DB.cats);closeModal();renderCats();populateCatFilters();
  toast('ক্যাটাগরি সেভ হয়েছে');realtimeUpdate();
}

function deleteCat(id){
  const cnt=DB.products.filter(p=>p.cat===id).length;
  if(cnt===0){
    confirm2('এই ক্যাটাগরি মুছে ফেলবেন?',()=>{
      DB.cats=DB.cats.filter(x=>x.id!==id);
      save(KEYS.cats,DB.cats);renderCats();populateCatFilters();
      toast('মুছে ফেলা হয়েছে','warn');realtimeUpdate();
    });
    return;
  }
  const otherCats=DB.cats.filter(c=>c.id!==id);
  openModal('⚠️ ক্যাটাগরি মুছুন',`
    <p style="font-size:13px;color:var(--text);margin-bottom:12px">এই ক্যাটাগরিতে <b>${cnt}টি পণ্য</b> আছে। মুছে ফেলার আগে সেগুলো কোন ক্যাটাগরিতে সরাবেন?</p>
    <div class="form-group"><label>পণ্যগুলো স্থানান্তর করুন</label>
      <select id="dc_target" style="background:var(--card2);border:1px solid var(--border);color:var(--text);padding:8px;border-radius:8px;width:100%">
        <option value="">— অন্যান্য (কোনো ক্যাটাগরি নেই) —</option>
        ${otherCats.map(c=>`<option value="${c.id}">${c.icon||''} ${c.name}</option>`).join('')}
      </select>
    </div>
  `,`<button class="btn btn-ghost" onclick="closeModal()">বাতিল</button>
     <button class="btn btn-danger" onclick="confirmDeleteCatWithReassign('${id}')">🗑️ মুছে ফেলুন</button>`);
}
function confirmDeleteCatWithReassign(id){
  const targetCat=($('dc_target')||{value:''}).value;
  const cnt=DB.products.filter(p=>p.cat===id).length;
  DB.cats=DB.cats.filter(x=>x.id!==id);
  DB.products.forEach(p=>{if(p.cat===id)p.cat=targetCat;});
  save(KEYS.products,DB.products);
  save(KEYS.cats,DB.cats);
  closeModal();renderCats();populateCatFilters();renderProducts();
  const targetName=targetCat?(DB.cats.find(c=>c.id===targetCat)?.name||''):'অন্যান্য';
  toast(`🗑️ ক্যাটাগরি মুছে ফেলা হয়েছে, ${cnt}টি পণ্য "${targetName}"-এ সরানো হয়েছে`,'warn');
  logActivity('🗑️','ক্যাটাগরি মুছে ফেলা',`${cnt}টি পণ্য → ${targetName}`);
  realtimeUpdate();
}

