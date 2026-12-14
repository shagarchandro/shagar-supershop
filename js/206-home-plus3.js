// ══════════════════════════════════════
//  🏠 হোম v180: স্ক্রল করলে ওপরে ভাসমান ক্যাটাগরি চিপ বার (মোবাইল/ট্যাবলেট), সক্রিয়টি মাঝে স্ক্রল
// ══════════════════════════════════════
(function(){
  let bar=null,inner=null,raf=0;
  function ensure(){
    if(bar) return bar;
    bar=document.createElement('div');bar.id='hc3Bar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label',window.LANG==='en'?'Categories':'ক্যাটাগরি');
    bar.innerHTML='<div class="hc3-in"></div>';inner=bar.firstChild;document.body.appendChild(bar);
    inner.addEventListener('click',e=>{const b=e.target.closest('.cat-chip');if(!b) return;try{setShopCat(b.dataset.cat);}catch(_){} const g=document.getElementById('productGrid');if(g){const y=g.getBoundingClientRect().top+window.scrollY-(bar.offsetHeight+(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hc3-top'))||0)+8);window.scrollTo({top:Math.max(0,y),behavior:'smooth'});}});
    return bar;
  }
  function centerIn(box){
    const a=box.querySelector('.cat-chip[aria-pressed="true"]');if(!a) return;
    const left=a.offsetLeft-(box.clientWidth-a.offsetWidth)/2;
    try{box.scrollTo({left:Math.max(0,left),behavior:'smooth'});}catch(e){box.scrollLeft=left;}
  }
  function sync(){
    const src=document.getElementById('shopCatChips');if(!src) return;ensure();
    if(inner.dataset.h!==src.innerHTML){inner.dataset.h=src.innerHTML;inner.innerHTML=src.innerHTML;}centerIn(inner);if(window.scrollY>300)centerIn(src);
  }
  function tick(){
    raf=0;
    const t=document.getElementById('topbar');let h=0;if(t){h=Math.max(0,Math.round(t.getBoundingClientRect().bottom));}
    document.documentElement.style.setProperty('--hc3-top',h+'px');
    if(window.scrollY<300){document.body.classList.remove('hc3-on');return;}
    const src=document.getElementById('shopCatChips'),g=document.getElementById('productGrid');
    let on=false;
    if(src&&g&&!document.body.classList.contains('admin-mode')&&window.innerWidth<=1000){
      const sp=document.getElementById('shopPanel');
      const act=!sp||sp.classList.contains('active');
      const sr=src.getBoundingClientRect(),gr=g.getBoundingClientRect();
      on=act&&sr.bottom<h+4&&gr.bottom>h+120&&gr.height>0;
    }
    document.body.classList.toggle('hc3-on',on);
  }
  window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(tick);},{passive:true});
  window.addEventListener('resize',tick);
  const o=window.renderShopCatChips;
  if(typeof o==='function') window.renderShopCatChips=function(){const r=o.apply(this,arguments);try{setTimeout(sync,0);}catch(e){}return r;};
  setTimeout(()=>{sync();tick();},1500);
})();
