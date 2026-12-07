/* ══ অ্যাডমিন সুইট — সাধারণ কাঠামো (v82) ══ */
const _asE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const _asBn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const _asLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const _asSv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _asPages=[];
function asReg(c){_asPages.push(c);setTimeout(asInit,150);}
function asInit(){
  _asPages.forEach(c=>{
    if(!$('page-'+c.id)){const ref=$('page-activity');if(ref)ref.insertAdjacentHTML('beforebegin',`<div class="page" id="page-${c.id}"><div class="page-header"><h2>${c.icon} ${c.title}</h2><p>${c.sub}</p></div>${c.tools?`<div class="toolbar as-tools">${c.tools}</div>`:''}<div id="as-${c.id}"></div></div>`);}
    if(!document.querySelector(`[data-label="${c.label}"]`)){
      const ref=document.querySelector(`#sidebar [onclick*="'${c.after}'"]`)||document.querySelector(`#sidebar [data-label="${c.after}"]`)||document.querySelector('#sidebar [onclick*="\'sales\'"]');
      if(ref){ref.insertAdjacentHTML('afterend',`<button class="sidebar-item" onclick="showPage('${c.id}',this)" data-label="${c.label}"><span class="icon">${c.icon}</span> ${c.title}</button>`);try{refreshAdminIcons();}catch(e){}}
    }
    if(!c.staff)try{const ov=_asLS('ss_role_over',{});['cashier','pos'].forEach(r=>{const a=ROLE_PERMISSIONS[r]&&ROLE_PERMISSIONS[r].hideSidebarPages;if(a&&!a.includes(c.id)&&!((ov[r]||{})[c.id]))a.push(c.id);});}catch(e){}
  });
}
function asBody(id){return $('as-'+id);}
function asRender(id){const c=_asPages.find(x=>x.id===id);if(c){asInit();try{c.render(asBody(id));}catch(e){console.error(e);}}}
function asTabs(arr,cur,fn){return `<div class="sr-tabs">${arr.map(([k,l])=>`<button class="${k===cur?'on':''}" onclick="${fn}('${k}')">${l}</button>`).join('')}</div>`;}
function asExport(f,name,title,rows){const n=`${name}-${today()}.${f}`;if(f==='csv')_exportCsv(rows,n);else _saveBlob(_xlsxBlob([{name:title.slice(0,28),title,rows}]),n);}
function asCards(a){return `<div class="sa-cards">${a.map(([l,v,c])=>`<div class="sa-c ${c||''}"><small>${l}</small><b>${v}</b></div>`).join('')}</div>`;}
function asMonths(n){const o=[],now=new Date();for(let i=0;i<n;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);o.push([d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),d.toLocaleDateString('bn-BD',{month:'long',year:'numeric'})]);}return o;}
(function(){
  window.addEventListener('load',()=>setTimeout(asInit,400));setTimeout(asInit,250);
  const o=window.showPage;window.showPage=function(id){asInit();const r=o.apply(this,arguments);try{asRender(id)}catch(e){console.error(e)}return r;};
  const sp=setInterval(()=>{if(document.querySelector('#sidebar'))asInit();},1500);setTimeout(()=>clearInterval(sp),20000);
})();
