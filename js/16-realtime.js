// ══════════════════════════════════════
// ── Performance: hash-based change detection ──
const _dbHash={};
function _loadIfChanged(key,dbKey){
  try{
    const raw=localStorage.getItem(key);
    if(!raw) return false;
    if(_dbHash[key]===raw) return false;
    _dbHash[key]=raw;
    DB[dbKey]=JSON.parse(raw);
    return true;
  }catch(e){return false;}
}

function realtimeTick(){
  const changed={
    products:_loadIfChanged(KEYS.products,'products'),
    orders:_loadIfChanged(KEYS.orders,'orders'),
    sales:_loadIfChanged(KEYS.sales,'sales'),
    cats:_loadIfChanged(KEYS.cats,'cats'),
    expenses:_loadIfChanged(KEYS.expenses,'expenses'),
    custUsers:_loadIfChanged(KEYS.custUsers,'custUsers'),
    actLog:_loadIfChanged(KEYS.actLog,'actLog'),
    staff:_loadIfChanged(KEYS.staff,'staff'),
    settings:_loadIfChanged(KEYS.settings,'settings'),
    voidPin:_loadIfChanged(KEYS.voidPin,'voidPin'),
    loyalty:_loadIfChanged(KEYS.loyalty,'loyalty'),
    reviews:_loadIfChanged(KEYS.reviews,'reviews'),
  };
  // Only rebuild category tabs when categories actually change
  if(changed.cats){
    const t=$('posCatTabs');if(t) delete t.dataset.built;
  }
  const rtP=$('rtProductCount'),rtC=$('rtCustCount');
  if(rtP) rtP.textContent=DB.products.filter(p=>p.stock>0).length;
  if(rtC) rtC.textContent=DB.custUsers.length;
  if(isAdmin){updateDueSidebarBadge();updateReviewBadge();}
  if($('shopPanel')?.classList.contains('active')){
    if(changed.products||changed.cats||changed.reviews) renderShop();
    renderFlashSaleBar();
  }
  if(isAdmin){
    updateAdminQuickBar();
    const activeP=document.querySelector('.page.active');
    if(!activeP) return;
    const pid=activeP.id.replace('page-','');
    const deps={
      dashboard:['sales','orders','products','expenses'],
      products:['products','cats'],categories:['cats'],
      orders:['orders'],reviews:['reviews','products'],pos:['products','cats','settings'],
      sales:['sales'],customers:['sales','orders','custUsers','loyalty'],
      due:['sales'],expenses:['expenses'],activity:['actLog'],
      settings:['settings','staff'],
    };
    if(!(deps[pid]||[]).some(k=>changed[k])) return;
    const map={
      dashboard:loadDash,products:renderProducts,categories:renderCats,
      orders:renderOrders,reviews:renderAdminReviews,
      pos:()=>{
        // Smart POS update — only refresh product cards, preserve bill/customer/note/discount
        updatePOSHeader();
        const pg=$('posProducts');if(!pg)return;
        const savedScroll=pg.scrollTop;
        const inBill=new Set(posBill.map(x=>x.productId));
        pg.querySelectorAll('.pos-card').forEach(card=>{
          const oc=card.getAttribute('onclick')||'';
          const idM=oc.match(/addToPOS\('([^']+)'\)/);
          if(!idM)return;
          const pid2=idM[1];
          const p=DB.products.find(x=>x.id===pid2);if(!p)return;
          const isAdded=inBill.has(pid2);
          card.classList.toggle('added',isAdded);
          const badge=card.querySelector('.pos-added-badge');
          if(badge) badge.textContent=isAdded?(posBill.find(x=>x.productId===pid2)?.qty||0):'';
          const stockEl=card.querySelector('.pos-stock-label');
          if(stockEl){
            const out=p.stock<1,low=isLowStock(p);
            stockEl.innerHTML=out?'<span style="color:var(--danger)">স্টক শেষ</span>'
              :low?`<span style="color:var(--warning)">⚠️ ${p.stock} বাকি</span>`
              :`<span>স্টক: ${p.stock}</span>`;
          }
        });
        requestAnimationFrame(()=>{if(pg) pg.scrollTop=savedScroll;});
      },
      sales:renderSales,
      customers:renderCustomers,due:renderDuePage,expenses:renderExp,
      activity:renderActivityLog,
      settings:()=>{renderLogoPreview();renderStaffTable();renderCoupons();renderVoidPinStatus();renderScheduledDiscounts();}
    };
    if(map[pid]) map[pid]();
    // Check scheduled discounts when POS is active
    if(pid==='pos') checkScheduledDiscounts();
  }
}

