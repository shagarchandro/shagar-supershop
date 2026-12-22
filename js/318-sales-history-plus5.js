/* v295: sales history — discount/return summary cards, row badges, richer bill modal, upgraded day-wise view */
(function(){
  'use strict';
  if(typeof renderSales!=='function'||typeof _sx==='undefined')return;
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return typeof _esc==='function'?_esc(String(s==null?'':s)):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var bn=function(n){return typeof _asBn==='function'?_asBn(n):String(n);};
  var sortBy='date';

  function base(){var f=_sx.flag;_sx.flag='';var l;try{l=_smFiltered();}finally{_sx.flag=f;}return l;}
  var gross=function(s){return s.subtotal!=null?+s.subtotal:(s.items||[]).reduce(function(a,i){return a+(+i.price||0)*(+i.qty||0);},0);};
  var refAmt=function(s){return +s.refundAmount||+s.total||0;};

  /* ---------- summary cards ---------- */
  function summary(){
    var bar=document.getElementById('sxFilters');if(!bar)return;
    var w=document.getElementById('shzSum');if(!w){w=document.createElement('div');w.id='shzSum';w.className='shz-sum';bar.insertAdjacentElement('afterend',w);}
    var L=base(),D=L.filter(function(s){return !s.refunded&&s.discount>0;}),R=L.filter(function(s){return s.refunded;});
    var live=L.filter(function(s){return !s.refunded;});
    var dTot=D.reduce(function(a,s){return a+(+s.discount||0);},0),gTot=live.reduce(function(a,s){return a+gross(s);},0);
    var top=D.slice().sort(function(a,b){return b.discount-a.discount;})[0];
    var rTot=R.reduce(function(a,s){return a+refAmt(s);},0),rate=L.length?R.length/L.length*100:0;
    var rs={};R.forEach(function(s){var k=s.refundReason||Lb('অন্যান্য','Other');rs[k]=(rs[k]||0)+1;});
    var rk=Object.keys(rs).sort(function(a,b){return rs[b]-rs[a];})[0];
    var on=function(k){return _sx.flag===k?' on':'';};
    w.innerHTML=
      '<button type="button" class="shz-c disc'+on('disc')+'" onclick="sxSet(\'flag\',\''+(_sx.flag==='disc'?'':'disc')+'\')" aria-pressed="'+(_sx.flag==='disc')+'"><span class="shz-t">🏷️ '+Lb('ছাড় দেওয়া','Discounts given')+'</span>'+
        (D.length?'<b data-no-i18n>−'+fmt(dTot)+'</b><small data-no-i18n>'+bn(D.length)+Lb(' টি বিলে',' bills')+' · '+bn((gTot>0?dTot/gTot*100:0).toFixed(1))+'% '+Lb('বিক্রয়ের','of sales')+(top?' · '+Lb('সর্বোচ্চ','max')+' '+fmt(top.discount):'')+'</small>':'<small>'+Lb('এই সময়ে কোনো ছাড় নেই','No discounts in this range')+'</small>')+'</button>'+
      '<button type="button" class="shz-c ret'+on('ref')+'" onclick="sxSet(\'flag\',\''+(_sx.flag==='ref'?'':'ref')+'\')" aria-pressed="'+(_sx.flag==='ref')+'"><span class="shz-t">↩️ '+Lb('রিটার্ন','Returns')+'</span>'+
        (R.length?'<b data-no-i18n>−'+fmt(rTot)+'</b><small data-no-i18n>'+bn(R.length)+Lb(' টি বিল',' bills')+' · '+bn(rate.toFixed(1))+'% '+(rk?'· '+E(rk):'')+'</small>':'<small>'+Lb('এই সময়ে কোনো রিটার্ন নেই','No returns in this range')+'</small>')+'</button>';
  }

  /* ---------- row badges ---------- */
  function rows(){
    document.querySelectorAll('#salesBody tr').forEach(function(tr){
      if(tr.dataset.shz)return;var code=tr.querySelector('code');if(!code)return;tr.dataset.shz='1';
      var s=DB.sales.find(function(x){return x.id===code.textContent.trim();});if(!s)return;
      var h='';
      if(s.refunded)h+='<span class="shz-b ret" data-no-i18n>↩️ '+Lb('রিটার্ন','Returned')+' −'+fmt(refAmt(s))+'</span>';
      if(s.discount>0)h+='<span class="shz-b disc" data-no-i18n>🏷️ −'+fmt(s.discount)+'</span>';
      if(s.dueAmount>0)h+='<span class="shz-b due" data-no-i18n>📒 '+fmt(s.dueAmount)+'</span>';
      if(h){var cell=code.closest('td');if(cell)cell.insertAdjacentHTML('beforeend','<div class="shz-bs">'+h+'</div>');}
    });
  }

  /* ---------- bill modal ---------- */
  var ov=window.sxView;
  window.sxView=function(id){
    var r=ov.apply(this,arguments);
    try{
      var s=DB.sales.find(function(x){return x.id===id;}),m=document.querySelector('.sx-meta');if(!s||!m)return r;
      var h='';
      if(s.refunded){
        h+='<div class="shz-note ret"><b>↩️ '+Lb('রিটার্ন','Returned')+' −'+fmt(refAmt(s))+'</b>'+
          (s.refundReason?'<span data-no-i18n>'+E(s.refundReason)+'</span>':'')+
          (s.refundTime?'<small data-no-i18n>'+E(new Date(s.refundTime).toLocaleString(EN()?'en-GB':'bn-BD'))+'</small>':'')+
          (s.refundNote?'<small data-no-i18n>“'+E(s.refundNote)+'”</small>':'')+'</div>';
      }
      if(s.discount>0){var g=gross(s);h+='<div class="shz-note disc"><b>🏷️ '+Lb('ছাড়','Discount')+' −'+fmt(s.discount)+'</b><small data-no-i18n>'+bn((g>0?s.discount/g*100:0).toFixed(1))+'% '+Lb('সাবটোটালের','of subtotal')+(s.discountReason?' · '+E(s.discountReason):'')+'</small></div>';}
      if(h)m.insertAdjacentHTML('beforebegin',h);
    }catch(e){console.error(e);}
    return r;
  };

  /* ---------- day-wise view ---------- */
  window.shzSort=function(k){sortBy=k;renderSales();};
  window.shzDayCsv=function(){
    var R=dayRows();if(!R.length){toast(Lb('কোনো ডেটা নেই','No data'),'warn');return;}
    var rows=[['তারিখ','বিল','বিক্রয়','গড় বিল','ছাড়','রিটার্ন বিল','রিটার্ন ৳','বাকি']];
    R.forEach(function(r){rows.push([r.d,r.b,Math.round(r.v),r.b?Math.round(r.v/r.b):0,Math.round(r.disc),r.rn,Math.round(r.ra),Math.round(r.due)]);});
    if(typeof _exportRows==='function')_exportRows(rows,{file:'Daily-Sales-'+today(),title:Lb('দিন অনুযায়ী বিক্রয়','Sales by day')});
  };
  function dayRows(){
    var m={};
    base().forEach(function(s){
      var d=localDate(s.time),e=m[d]||(m[d]={d:d,b:0,v:0,disc:0,rn:0,ra:0,due:0});
      if(s.refunded){e.rn++;e.ra+=refAmt(s);return;}
      e.b++;e.v+=+s.total||0;e.disc+=+s.discount||0;e.due+=+s.dueAmount||0;
    });
    var R=Object.keys(m).map(function(k){return m[k];});
    R.sort(sortBy==='sales'?function(a,b){return b.v-a.v;}:function(a,b){return b.d.localeCompare(a.d);});
    return R;
  }
  function days(){
    if(_sx.view!=='days')return;var box=document.getElementById('sxDays');if(!box)return;
    var R=dayRows();
    if(!R.length){box.innerHTML='<div class="shz-empty">'+Lb('এই ফিল্টারে কোনো বিক্রয় নেই। তারিখ বা ফিল্টার বদলে দেখুন।','No sales for this filter. Change the dates or filters.')+'</div>';return;}
    var T=R.reduce(function(a,r){a.b+=r.b;a.v+=r.v;a.disc+=r.disc;a.rn+=r.rn;a.ra+=r.ra;a.due+=r.due;return a;},{b:0,v:0,disc:0,rn:0,ra:0,due:0});
    var live=R.filter(function(r){return r.v>0;}),best=live.slice().sort(function(a,b){return b.v-a.v;})[0],worst=live.length>1?live.slice().sort(function(a,b){return a.v-b.v;})[0]:null;
    var mx=Math.max.apply(null,R.map(function(r){return r.v;}).concat([1]));
    var dn=EN()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
    var kp=function(v,l,c){return '<div class="shz-k"><b'+(c?' style="color:'+c+'"':'')+' data-no-i18n>'+v+'</b><small>'+l+'</small></div>';};
    var h='<div class="shz-kpi">'+kp(bn(R.length),Lb('দিন','Days'))+kp(fmt(T.v),Lb('মোট বিক্রয়','Sales'))+kp(fmt(live.length?T.v/live.length:0),Lb('দিনপ্রতি গড়','Avg / day'))+kp(T.disc>0?'−'+fmt(T.disc):'—',Lb('মোট ছাড়','Discounts'),T.disc>0?'var(--warning)':'')+kp(T.ra>0?'−'+fmt(T.ra):'—',Lb('রিটার্ন','Returns'),T.ra>0?'var(--danger)':'')+'</div>'+
      '<div class="shz-ctl"><span class="pp-view"><button type="button" class="'+(sortBy==='date'?'on':'')+'" onclick="shzSort(\'date\')">'+Lb('তারিখ','By date')+'</button><button type="button" class="'+(sortBy==='sales'?'on':'')+'" onclick="shzSort(\'sales\')">'+Lb('বিক্রয় বেশি','Top sales')+'</button></span><button class="btn btn-ghost btn-sm" onclick="shzDayCsv()">📥 '+Lb('এক্সপোর্ট','Export')+'</button></div>';
    h+='<div class="shz-list">'+R.map(function(r){
      var p=Math.max(r.v/mx*100,r.v>0?3:0),dt=new Date(r.d+'T00:00:00'),wd=isNaN(dt)?'':dn[dt.getDay()];
      var tags=(best&&r.d===best.d?'<span class="shz-tg good">🏆 '+Lb('সেরা দিন','Best day')+'</span>':'')+(worst&&r.d===worst.d?'<span class="shz-tg low">📉 '+Lb('কম','Lowest')+'</span>':'')+(r.d===today()?'<span class="shz-tg now">'+Lb('আজ','Today')+'</span>':'');
      return '<button type="button" class="shz-d" onclick="sxDay(\''+r.d+'\')" aria-label="'+r.d+'"><div class="shz-dh"><b data-no-i18n>'+E(r.d.split('-').reverse().join('/'))+' <small>'+wd+'</small></b>'+tags+'<span class="shz-v" data-no-i18n>'+fmt(r.v)+'</span></div>'+
        '<div class="shz-bar"><span style="width:'+p+'%"></span></div>'+
        '<div class="shz-m" data-no-i18n><span>🧾 '+bn(r.b)+'</span><span>'+Lb('গড়','avg')+' '+fmt(r.b?r.v/r.b:0)+'</span>'+(r.disc>0?'<span class="w">🏷️ −'+fmt(r.disc)+'</span>':'')+(r.rn?'<span class="bad">↩️ '+bn(r.rn)+' (−'+fmt(r.ra)+')</span>':'')+(r.due>0?'<span>📒 '+fmt(r.due)+'</span>':'')+'</div></button>';
    }).join('')+'</div>';
    box.innerHTML=h;
  }

  var o=window.renderSales;
  window.renderSales=function(){
    var r=o.apply(this,arguments);
    try{summary();rows();days();}catch(e){console.error(e);}
    return r;
  };
})();
