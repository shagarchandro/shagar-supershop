// v327 — Admin "অনলাইন পেমেন্ট": settings (shop wallet numbers, wait time, on/off), today/7-day summary and a searchable payment log with CSV export.
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  var E=function(s){return typeof _esc==='function'?_esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var CFG='ss_pay_cfg',FLOW='ss_pay_flow';
  var st={per:'today',meth:'all',q:'',rec:'all'};
  function recon(){try{return JSON.parse(localStorage.getItem('ss_pay_recon')||'{}')||{};}catch(e){return {};}}
  function cfg(){try{return JSON.parse(localStorage.getItem(CFG)||'{}')||{};}catch(e){return {};}}
  function money(n){try{return fmt(n);}catch(e){return '৳'+(+n).toFixed(2);}}
  var NAME={Card:L('কার্ড','Card'),bKash:'bKash',Nagad:'Nagad',Rocket:'Rocket'};
  function rows(){
    var out=[];
    (DB.sales||[]).forEach(function(s){if(s.payTrx)out.push({t:s.time,id:s.id,src:'POS',m:s.payment,ref:s.payRef||'',trx:s.payTrx,amt:+s.total||0,man:!!s.payManual,brand:s.payBrand||'',ref0:!!s.refunded,rfa:+s.refundAmount||0});});
    (DB.orders||[]).forEach(function(o){if(o.payTrx)out.push({t:o.paidAt||o.time,id:o.id,src:L('অনলাইন অর্ডার','Online order'),m:String(o.payMethod||'').replace(/^ON-/,''),ref:o.payRef||'',trx:o.payTrx,amt:+o.total||0,man:false,brand:o.payBrand||'',ref0:o.status==='Cancelled',rfa:0});});
    out.sort(function(a,b){return new Date(b.t)-new Date(a.t);});
    return out;
  }
  function inPer(t){
    if(st.per==='all')return true;
    var d=new Date(t),n=new Date();
    if(st.per==='today')return d.toDateString()===n.toDateString();
    return (n-d)<=(st.per==='7'?7:30)*864e5;
  }
  function view(){
    var q=st.q.trim().toLowerCase();
    var rc=recon();
    return rows().filter(function(r){return inPer(r.t)&&(st.rec==='all'||(st.rec==='open'?(!rc[r.trx]&&!r.ref0):!!rc[r.trx]))&&(st.meth==='all'||r.m===st.meth)&&(!q||(r.trx+' '+r.id+' '+r.ref).toLowerCase().indexOf(q)>=0);});
  }
  window.pcxSet=function(k,v){st[k]=v;asRender('paycenter');};
  window.pcxSearch=function(v){st.q=v;asRender('paycenter');setTimeout(function(){var e=document.getElementById('pcxQ');if(e){e.focus();e.setSelectionRange(v.length,v.length);}},0);};
  window.pcxRec=function(trx,on){var r=recon();if(on)r[trx]=Date.now();else delete r[trx];try{localStorage.setItem('ss_pay_recon',JSON.stringify(r));}catch(e){}asRender('paycenter');};
  window.pcxRecAll=function(){var r=recon(),n=0;view().forEach(function(x){if(!x.ref0&&!r[x.trx]){r[x.trx]=Date.now();n++;}});try{localStorage.setItem('ss_pay_recon',JSON.stringify(r));}catch(e){}toast(L(n+'টি মেলানো হয়েছে',n+' marked as matched'),'success');asRender('paycenter');};
  window.pcxSave=function(){
    var g=function(i){var e=document.getElementById(i);return e?e.value.trim():'';},c=cfg();
    ['bKash','Nagad','Rocket'].forEach(function(k){var v=g('pcx'+k).replace(/\D/g,'');if(v&&!/^01\d{9}$/.test(v)){c._bad=k;}else c[k]=v;});
    if(c._bad){toast(L(c._bad+' নম্বর সঠিক নয়','Invalid '+c._bad+' number'),'warn');delete c._bad;return;}
    c.wait=Math.min(300,Math.max(30,+g('pcxWait')||120));
    try{localStorage.setItem(CFG,JSON.stringify(c));localStorage.setItem(FLOW,document.getElementById('pcxOn').checked?'1':'0');}catch(e){}
    toast(L('সেটিংস সেভ হয়েছে','Settings saved'),'success');asRender('paycenter');
  };
  window.pcxExport=function(){
    var r=view();if(!r.length){toast(L('কোনো পেমেন্ট নেই','No payments'),'warn');return;}
    var h=[L('সময়','Time'),L('বিল/অর্ডার','Bill/Order'),L('উৎস','Source'),L('পদ্ধতি','Method'),L('ধরন','Mode'),L('নম্বর/কার্ড','Number/Card'),'TrxID',L('পরিমাণ','Amount'),L('অবস্থা','Status'),L('মেলানো','Matched')];var rcm=recon();
    var csv=[h].concat(r.map(function(x){return [new Date(x.t).toLocaleString('en-GB'),x.id,x.src,x.m,x.man?'Manual TrxID':'Verified flow',x.ref,x.trx,x.amt,x.ref0?'Refunded/Cancelled':'Paid',rcm[x.trx]?'Yes':'No'];})).map(function(a){return a.map(_csvCell).join(',');}).join('\r\n');
    _saveBlob(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'online-payments-'+new Date().toISOString().slice(0,10)+'.csv');
  };
  function render(box){
    var c=cfg(),all=rows(),tod=all.filter(function(r){return new Date(r.t).toDateString()===new Date().toDateString();});
    var wk=all.filter(function(r){return (Date.now()-new Date(r.t))<=7*864e5;});
    var sum=function(a){return a.reduce(function(s,r){return s+r.amt;},0);};
    var by={};tod.forEach(function(r){by[r.m]=(by[r.m]||0)+r.amt;});
    var mx=Math.max.apply(null,Object.keys(by).map(function(k){return by[k];}).concat([1]));
    var list=view(),rc=recon(),open_=all.filter(function(r){return !r.ref0&&!rc[r.trx];});
    var bars=['bKash','Nagad','Rocket','Card'].map(function(k){var v=by[k]||0;return '<div class="pcx-bar"><span>'+NAME[k]+'</span><i><b style="width:'+Math.round(v/mx*100)+'%"></b></i><em data-no-i18n>'+money(v)+'</em></div>';}).join('');
    box.innerHTML='<div class="pcx-wrap">'+
      '<div class="pcx-stats"><div><small>'+L('আজ','Today')+'</small><b data-no-i18n>'+money(sum(tod))+'</b><em>'+tod.length+L('টি পেমেন্ট',' payments')+'</em></div><div><small>'+L('৭ দিন','7 days')+'</small><b data-no-i18n>'+money(sum(wk))+'</b><em>'+wk.length+L('টি পেমেন্ট',' payments')+'</em></div><div><small>'+L('মোট','All time')+'</small><b data-no-i18n>'+money(sum(all))+'</b><em>'+all.length+L('টি পেমেন্ট',' payments')+'</em></div></div>'+
      (open_.length?'<div class="pcx-warn">⚠️ '+L(open_.length+'টি পেমেন্ট (<span data-no-i18n>'+money(sum(open_))+'</span>) এখনো অ্যাপের সাথে মেলানো হয়নি। নিচের লগে টিক দিয়ে মেলান।',open_.length+' payments (<span data-no-i18n>'+money(sum(open_))+'</span>) not matched with the wallet/bank app yet. Tick them in the log below.')+' <button type="button" class="pcx-b" onclick="pcxSet(\'rec\',\'open\')">'+L('দেখুন','Show')+'</button></div>':'')+'<div class="pcx-card"><b>'+L('আজকের পদ্ধতিভিত্তিক','Today by method')+'</b>'+bars+'</div>'+
      '<div class="pcx-card"><b>⚙️ '+L('সেটিংস','Settings')+'</b><p class="pcx-p">'+L('দোকানের নম্বর দিলে POS-এ "দোকানের নম্বরে পাঠিয়েছে" অপশনে QR ও নম্বর দেখাবে।','With shop numbers set, the POS shows a QR and the number for "Sent to shop".')+'</p>'+
      '<div class="pcx-grid"><label>bKash<input id="pcxbKash" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="'+E(c.bKash||'')+'"></label><label>Nagad<input id="pcxNagad" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="'+E(c.Nagad||'')+'"></label><label>Rocket<input id="pcxRocket" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXXX" value="'+E(c.Rocket||'')+'"></label><label>'+L('অপেক্ষার সময় (সেকেন্ড)','Wait time (sec)')+'<input id="pcxWait" type="number" min="30" max="300" value="'+(+c.wait||120)+'"></label></div>'+
      '<label class="pcx-chk"><input type="checkbox" id="pcxOn" '+(localStorage.getItem(FLOW)!=='0'?'checked':'')+'> '+L('POS-এ অনলাইন পেমেন্ট ধাপ চালু','Online payment step on in POS')+'</label><button type="button" class="pcx-b pri" onclick="pcxSave()">'+L('সেভ','Save')+'</button></div>'+
      '<div class="pcx-card"><div class="pcx-bar2"><b>🧾 '+L('পেমেন্ট লগ','Payment log')+'</b><button type="button" class="pcx-b" onclick="pcxExport()">⬇️ CSV</button></div>'+
      '<div class="pcx-f"><select onchange="pcxSet(\'per\',this.value)" aria-label="'+L('সময়','Period')+'">'+[['today',L('আজ','Today')],['7',L('৭ দিন','7 days')],['30',L('৩০ দিন','30 days')],['all',L('সব','All')]].map(function(o){return '<option value="'+o[0]+'"'+(st.per===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'+
      '<select onchange="pcxSet(\'meth\',this.value)" aria-label="'+L('পদ্ধতি','Method')+'"><option value="all">'+L('সব পদ্ধতি','All methods')+'</option>'+['bKash','Nagad','Rocket','Card'].map(function(k){return '<option value="'+k+'"'+(st.meth===k?' selected':'')+'>'+NAME[k]+'</option>';}).join('')+'</select>'+
      '<select onchange="pcxSet(\'rec\',this.value)" aria-label="'+L('মেলানো','Matched')+'"><option value="all">'+L('সব','All')+'</option><option value="open"'+(st.rec==='open'?' selected':'')+'>'+L('অমিলানো','Unmatched')+'</option><option value="done"'+(st.rec==='done'?' selected':'')+'>'+L('মিলানো','Matched')+'</option></select><input id="pcxQ" type="search" placeholder="'+L('TrxID / বিল খুঁজুন','Search TrxID / bill')+'" value="'+E(st.q)+'" oninput="pcxSearch(this.value)"></div>'+
      (list.length?'<div class="pcx-tw"><table class="pcx-t"><thead><tr><th>'+L('সময়','Time')+'</th><th>'+L('বিল/অর্ডার','Bill/Order')+'</th><th>'+L('পদ্ধতি','Method')+'</th><th>TrxID</th><th class="r">'+L('পরিমাণ','Amount')+'</th></tr></thead><tbody>'+list.slice(0,200).map(function(r){return '<tr class="'+(r.ref0?'pcx-rf':'')+'"><td class="c"><input type="checkbox" '+(rc[r.trx]?'checked ':'')+(r.ref0?'disabled ':'')+'onchange="pcxRec(\''+E(r.trx)+'\',this.checked)" aria-label="'+L('মেলানো','Matched')+'"></td><td data-no-i18n>'+E(new Date(r.t).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}))+'</td><td data-no-i18n>'+E(r.id)+'<small>'+E(r.src)+'</small></td><td>'+E(NAME[r.m]||r.m)+(r.man?' <em class="pcx-tag">'+L('ম্যানুয়াল','Manual')+'</em>':'')+'<small data-no-i18n>'+E(r.m==='Card'?'•••• '+r.ref:r.ref)+'</small></td><td data-no-i18n>'+E(r.trx)+'</td><td class="r" data-no-i18n>'+money(r.amt)+(r.ref0?'<small class="pcx-rfl">'+L('ফেরত/বাতিল','Refunded/Cancelled')+'</small>':'')+'</td></tr>';}).join('')+'</tbody></table></div><div class="pcx-f"><button type="button" class="pcx-b" onclick="pcxRecAll()">✔ '+L('দেখানো সব মিলানো চিহ্নিত করুন','Mark shown as matched')+'</button></div><p class="pcx-p">'+L('মোট','Total')+': <b data-no-i18n>'+money(sum(list))+'</b> · '+list.length+L('টি',' items')+'</p>':'<div class="pcx-empty">💳 '+L('এই ফিল্টারে কোনো অনলাইন পেমেন্ট নেই','No online payments for this filter')+'</div>')+
      '</div></div>';
  }
  if(typeof asReg==='function')asReg({id:'paycenter',icon:'💳',label:'অনলাইন পেমেন্ট',title:'অনলাইন পেমেন্ট',sub:'কার্ড ও মোবাইল ব্যাংকিং পেমেন্টের লগ ও সেটিংস',after:'cloudsync',staff:false,render:render});
})();
