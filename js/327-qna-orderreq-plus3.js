/* v304: customer questions + order requests — edit answers, own templates, bulk actions, reject reasons, auto-approve, CSV */
(function(){
  'use strict';
  var EN=function(){return window.LANG==='en';},Lb=function(b,e){return EN()?e:b;};
  var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var N=function(v){return typeof _asBn==='function'&&!EN()?_asBn(v):String(v);};
  var QK='ss_qna',RK='ss_order_req',TK='ss_qrz_tpl',AK='ss_qrz_auto';
  var SQ={},SO={};
  var qs=function(){return _spLS(QK,[])||[];};
  var rs=function(){return _spLS(RK,[])||[];};
  var cnt=function(o){return Object.keys(o).length;};
  var page=function(id){return (typeof _asPages!=='undefined')&&_asPages.find(function(x){return x.id===id;});};

  /* ───────── Q&A ───────── */
  var tpls=function(){return _spLS(TK,[])||[];};
  window.qrzEdit=function(id){
    var x=qs().find(function(y){return y.id===id;});if(!x)return;
    openModal('✏️ '+Lb('উত্তর বদলান','Edit answer'),'<p style="margin:0 0 8px;color:var(--text2)" data-no-i18n>'+E(x.q)+'</p><textarea id="qrzEd" rows="4" style="width:100%" maxlength="400">'+E(x.a||'')+'</textarea>',
      '<button class="btn btn-primary" onclick="qrzEditGo(\''+E(id)+'\')">'+Lb('সেভ','Save')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  };
  window.qrzEditGo=function(id){
    var v=(document.getElementById('qrzEd').value||'').trim();if(!v){toast(Lb('উত্তর লিখুন','Write an answer'),'warn');return;}
    var L=qs(),x=L.find(function(y){return y.id===id;});if(!x)return;
    x.a=v;x.edited=new Date().toISOString();if(!x.aTime)x.aTime=x.edited;_spSv(QK,L);closeModal();toast(Lb('উত্তর বদলানো হয়েছে ✅','Answer updated ✅'),'success');asRender('qna');
  };
  window.qrzTpl=function(){
    var L=tpls();
    openModal('📝 '+Lb('নিজের উত্তরের টেমপ্লেট','My reply templates'),
      '<div id="qrzTl">'+(L.length?L.map(function(t,i){return '<div class="qrz-tp"><div><b data-no-i18n>'+E(t.t)+'</b><br><small data-no-i18n>'+E(t.b)+'</small></div><button class="btn btn-ghost btn-sm" onclick="qrzTplDel('+i+')" aria-label="'+Lb('মুছুন','Delete')+'">🗑</button></div>';}).join(''):'<p style="color:var(--text2)">'+Lb('এখনো কোনো টেমপ্লেট নেই','No templates yet')+'</p>')+'</div>'
      +'<div class="form-group"><label for="qrzTt">'+Lb('নাম (বোতামে দেখাবে)','Name (shown on the button)')+'</label><input id="qrzTt" maxlength="20"></div>'
      +'<div class="form-group"><label for="qrzTb">'+Lb('উত্তর','Reply')+'</label><textarea id="qrzTb" rows="3" maxlength="300"></textarea></div>',
      '<button class="btn btn-primary" onclick="qrzTplAdd()">'+Lb('যোগ করুন','Add')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বন্ধ','Close')+'</button>');
  };
  window.qrzTplAdd=function(){
    var t=(document.getElementById('qrzTt').value||'').trim(),b=(document.getElementById('qrzTb').value||'').trim();
    if(!t||!b){toast(Lb('নাম ও উত্তর দুটোই লিখুন','Enter both a name and a reply'),'warn');return;}
    var L=tpls();if(L.length>=12){toast(Lb('সর্বোচ্চ ১২টি টেমপ্লেট','Up to 12 templates'),'warn');return;}
    L.push({t:t,b:b});_spSv(TK,L);qrzTpl();asRender('qna');
  };
  window.qrzTplDel=function(i){var L=tpls();L.splice(i,1);_spSv(TK,L);qrzTpl();asRender('qna');};
  window.qrzQSel=function(id,on){if(on)SQ[id]=1;else delete SQ[id];qBar();};
  window.qrzQClear=function(){SQ={};asRender('qna');};
  window.qrzQHide=function(){
    var L=qs();Object.keys(SQ).forEach(function(id){var x=L.find(function(y){return y.id===id;});if(x)x.hidden=true;});
    _spSv(QK,L);toast(Lb('লুকানো হয়েছে','Hidden'),'success');SQ={};asRender('qna');
  };
  window.qrzQDel=function(){
    var ids=Object.keys(SQ);if(!ids.length)return;
    confirm2(Lb(N(ids.length)+'টি প্রশ্ন মুছবেন?','Delete '+ids.length+' questions?'),function(){
      _spSv(QK,qs().filter(function(x){return !SQ[x.id];}));SQ={};toast(Lb('মুছে ফেলা হয়েছে','Deleted'),'success');asRender('qna');
    },Lb('মুছুন','Delete'),'btn-danger');
  };
  window.qrzQAns=function(){
    var ids=Object.keys(SQ);if(!ids.length)return;
    openModal('💬 '+Lb('একসাথে উত্তর','Answer together'),'<p style="margin:0 0 8px;color:var(--text2)">'+Lb(N(ids.length)+'টি প্রশ্নে একই উত্তর যাবে','The same answer goes to '+ids.length+' questions')+'</p><textarea id="qrzBa" rows="4" style="width:100%" maxlength="400"></textarea>',
      '<button class="btn btn-primary" onclick="qrzQAnsGo()">'+Lb('উত্তর দিন','Send answer')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  };
  window.qrzQAnsGo=function(){
    var v=(document.getElementById('qrzBa').value||'').trim();if(!v){toast(Lb('উত্তর লিখুন','Write an answer'),'warn');return;}
    var L=qs(),now=new Date().toISOString(),n=0;
    Object.keys(SQ).forEach(function(id){var x=L.find(function(y){return y.id===id;});if(x&&!x.a){x.a=v;x.aTime=now;x.by=typeof _pmWho==='function'?_pmWho():'';n++;}});
    _spSv(QK,L);closeModal();SQ={};toast(Lb(N(n)+'টি প্রশ্নের উত্তর হয়েছে ✅',n+' answered ✅'),'success');asRender('qna');
  };
  window.qrzQCsv=function(){
    var L=qs();if(!L.length){toast(Lb('তথ্য নেই','No data'),'warn');return;}
    var pn=function(id){var p=DB.products.find(function(x){return x.id===id;});return p?p.name:'';};
    _exportCsv([[Lb('সময়','Time'),Lb('পণ্য','Product'),Lb('ক্রেতা','Customer'),Lb('প্রশ্ন','Question'),Lb('উত্তর','Answer'),Lb('উত্তরের সময়','Answered at'),Lb('অবস্থা','Status')]].concat(L.map(function(x){
      return [String(x.time||'').slice(0,16).replace('T',' '),pn(x.pid),x.name||'',x.q,x.a||'',String(x.aTime||'').slice(0,16).replace('T',' '),x.hidden?'Hidden':x.a?'Answered':'New'];})),'customer-questions-'+today()+'.csv');
  };
  function qBar(){
    var b=document.getElementById('qrzQBar'),n=cnt(SQ);
    if(!n){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='qrzQBar';b.className='qrz-bar';document.body.appendChild(b);}
    b.innerHTML='<b>'+Lb(N(n)+'টি বাছাই',n+' selected')+'</b><button class="btn btn-primary btn-sm" onclick="qrzQAns()">💬 '+Lb('উত্তর','Answer')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzQHide()">🙈 '+Lb('লুকান','Hide')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzQDel()">🗑 '+Lb('মুছুন','Delete')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzQClear()">✕</button>';
  }
  function qEnhance(box){
    var all=qs(),un=all.filter(function(x){return !x.a&&!x.hidden;}),done=all.filter(function(x){return x.a||x.hidden;}).slice(0,30),ord=un.concat(done);
    var cards=box.querySelectorAll('#qa5-list .po-card');if(!cards.length)cards=box.querySelectorAll(':scope > .po-card');
    var T=tpls();
    cards.forEach(function(c,i){
      var x=ord[i];if(!x||c.dataset.qrz)return;c.dataset.qrz='1';
      var h=c.querySelector('.po-h');
      if(h)h.insertAdjacentHTML('afterbegin','<label class="qrz-ck" aria-label="'+Lb('বাছাই','Select')+'"><input type="checkbox" '+(SQ[x.id]?'checked ':'')+'onchange="qrzQSel(\''+E(x.id)+'\',this.checked)"></label>');
      if(x.a&&!x.hidden){
        var p=c.querySelector('.po-a')||c.querySelector('p:last-of-type')||c;
        c.insertAdjacentHTML('beforeend','<div class="qrz-ed"><button class="btn btn-ghost btn-sm" onclick="qrzEdit(\''+E(x.id)+'\')">✏️ '+Lb('উত্তর বদলান','Edit answer')+'</button>'+(x.edited?' <small data-no-i18n>'+Lb('বদলানো হয়েছে','Edited')+'</small>':'')+'</div>');
      }else if(!x.a&&!x.hidden){
        var row=c.querySelector('.qa5-chips');
        if(row)row.insertAdjacentHTML('beforeend',T.map(function(t){return '<button class="qa5-c qrz-my" title="'+E(t.b)+'" onclick="qa5Fill(\''+E(x.id)+'\',this.title)">★ '+E(t.t)+'</button>';}).join(''));
      }
    });
    if(!box.querySelector('#qrzQTools')){
      var tl=document.createElement('div');tl.id='qrzQTools';tl.className='qrz-tools';
      tl.innerHTML='<button class="btn btn-ghost btn-sm" onclick="qrzTpl()">📝 '+Lb('নিজের টেমপ্লেট','My templates')+(T.length?' ('+N(T.length)+')':'')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzQCsv()">CSV</button>';
      var anchor=box.querySelector('#qa5')||box.firstChild;if(anchor)anchor.insertAdjacentElement(box.querySelector('#qa5')?'afterend':'beforebegin',tl);
    }
    qBar();
  }

  /* ───────── order requests ───────── */
  var REASONS=[['ইতিমধ্যে কুরিয়ারে দেওয়া হয়েছে','Already handed to the courier'],['ঠিকানা অসম্পূর্ণ বা অস্পষ্ট','Address is incomplete or unclear'],['এখন বাতিল করা সম্ভব নয়','Cannot be cancelled now'],['ফোনে কথা বলে নিশ্চিত হোন','Please confirm by phone']];
  var autoCfg=function(){return Object.assign({cancel:false},_spLS(AK,{}));};
  var prevDo=window.orqDo;
  window.orqDo=function(id,ok){
    if(ok===false&&!window._qrzSkip&&!window._qrzBulk){rejectModal([id]);return;}
    return prevDo.apply(this,arguments);
  };
  function rejectModal(ids){
    window._qrzRej=ids;
    openModal('❌ '+Lb('নাকচের কারণ','Reason for rejecting'),
      '<p style="margin:0 0 8px;color:var(--text2)">'+Lb('ক্রেতা এই কারণ অর্ডার তালিকায় দেখতে পাবেন ('+N(ids.length)+'টি অনুরোধ)','The customer sees this reason in their orders ('+ids.length+' requests)')+'</p>'
      +'<div class="qrz-rs">'+REASONS.map(function(r,i){return '<button type="button" class="qa5-c" onclick="qrzRPick('+i+')">'+Lb(r[0],r[1])+'</button>';}).join('')+'</div>'
      +'<textarea id="qrzRn" rows="3" style="width:100%" maxlength="200" placeholder="'+Lb('কারণ লিখুন (ঐচ্ছিক)','Reason (optional)')+'"></textarea>',
      '<button class="btn btn-danger" onclick="qrzRGo()">'+Lb('নাকচ করুন','Reject')+'</button><button class="btn btn-ghost" onclick="closeModal()">'+Lb('বাতিল','Cancel')+'</button>');
  }
  window.qrzRPick=function(i){var t=document.getElementById('qrzRn');if(t)t.value=Lb(REASONS[i][0],REASONS[i][1]);};
  window.qrzRGo=function(){
    var note=(document.getElementById('qrzRn').value||'').trim(),ids=window._qrzRej||[];closeModal();
    var L=rs();ids.forEach(function(id){var r=L.find(function(x){return x.id===id;});if(r&&r.st==='pending'&&note)r.note=note;});_spSv(RK,L);
    window._qrzBulk=true;try{ids.forEach(function(id){prevDo(id,false);});}finally{window._qrzBulk=false;}
    SO={};oBar();asRender('orderreq');
  };
  window.qrzOSel=function(id,on){if(on)SO[id]=1;else delete SO[id];oBar();};
  window.qrzOClear=function(){SO={};asRender('orderreq');};
  window.qrzOOk=function(){
    var ids=Object.keys(SO);if(!ids.length)return;
    confirm2(Lb(N(ids.length)+'টি অনুরোধ মঞ্জুর করবেন? (বাতিলে স্টক ফেরত যাবে)','Approve '+ids.length+' requests? (cancellations restock items)'),function(){
      window._qrzBulk=true;try{ids.forEach(function(id){prevDo(id,true);});}finally{window._qrzBulk=false;}
      SO={};oBar();asRender('orderreq');
    },Lb('মঞ্জুর','Approve'),'btn-primary');
  };
  window.qrzONo=function(){var ids=Object.keys(SO);if(ids.length)rejectModal(ids);};
  window.qrzOCsv=function(){
    var L=rs();if(!L.length){toast(Lb('তথ্য নেই','No data'),'warn');return;}
    _exportCsv([[Lb('সময়','Time'),Lb('অর্ডার','Order'),Lb('ক্রেতা','Customer'),Lb('ফোন','Phone'),Lb('ধরন','Type'),Lb('কারণ/নতুন ঠিকানা','Reason / new address'),Lb('অবস্থা','Status'),Lb('সিদ্ধান্তের কারণ','Decision note'),Lb('সিদ্ধান্তের সময়','Decided at')]].concat(L.map(function(x){
      return [String(x.time||'').slice(0,16).replace('T',' '),x.oid,x.cust||'',x.phone||'',x.type==='cancel'?'Cancel':'Address',x.type==='cancel'?(x.reason||''):(x.addr||''),x.st==='ok'?(x.auto?'Approved (auto)':'Approved'):x.st==='no'?'Rejected':'Pending',x.note||'',String(x.doneAt||'').slice(0,16).replace('T',' ')];})),'order-requests-'+today()+'.csv');
  };
  window.qrzAuto=function(on){_spSv(AK,{cancel:!!on});toast(on?Lb('অটো-মঞ্জুর চালু ✅','Auto-approve on ✅'):Lb('অটো-মঞ্জুর বন্ধ','Auto-approve off'),on?'success':'info');asRender('orderreq');};
  function oBar(){
    var b=document.getElementById('qrzOBar'),n=cnt(SO);
    if(!n){if(b)b.remove();return;}
    if(!b){b=document.createElement('div');b.id='qrzOBar';b.className='qrz-bar';document.body.appendChild(b);}
    b.innerHTML='<b>'+Lb(N(n)+'টি বাছাই',n+' selected')+'</b><button class="btn btn-primary btn-sm" onclick="qrzOOk()">✅ '+Lb('মঞ্জুর','Approve')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzONo()">❌ '+Lb('নাকচ','Reject')+'</button><button class="btn btn-ghost btn-sm" onclick="qrzOClear()">✕</button>';
  }
  function oEnhance(box){
    var all=rs(),pend=all.filter(function(x){return x.st==='pending';}),past=all.filter(function(x){return x.st!=='pending';}).slice(0,20),ord=pend.concat(past);
    var cards=box.querySelectorAll('#or5-list .po-card');if(!cards.length)cards=box.querySelectorAll(':scope > .po-card');
    var pc=[];
    cards.forEach(function(c,i){
      var x=ord[i];if(!x||c.dataset.qrz)return;c.dataset.qrz='1';c.dataset.rid=x.id;
      var h=c.querySelector('.po-h');
      if(x.st==='pending'){
        if(h)h.insertAdjacentHTML('afterbegin','<label class="qrz-ck" aria-label="'+Lb('বাছাই','Select')+'"><input type="checkbox" '+(SO[x.id]?'checked ':'')+'onchange="qrzOSel(\''+E(x.id)+'\',this.checked)"></label>');
        var hr=(Date.now()-new Date(x.time))/36e5;
        if(!/⏱/.test(c.textContent))c.insertAdjacentHTML('afterbegin','<span class="qrz-age'+(hr>=24?' late':'')+'" data-no-i18n>⏱ '+(hr<1?Lb('১ ঘণ্টার কম','<1 h'):hr<24?N(Math.round(hr))+Lb(' ঘণ্টা',' h'):N(Math.round(hr/24))+Lb(' দিন',' d'))+'</span>');
        pc.push(c);
      }else{
        if(x.note)c.insertAdjacentHTML('beforeend','<div class="qrz-nt" data-no-i18n>📝 '+Lb('কারণ: ','Reason: ')+E(x.note)+'</div>');
        if(x.auto)c.insertAdjacentHTML('beforeend','<div class="qrz-nt" data-no-i18n>⚡ '+Lb('স্বয়ংক্রিয়ভাবে মঞ্জুর','Auto-approved')+'</div>');
      }
    });
    /* oldest first among pending */
    if(pc.length>1){var par=pc[0].parentNode,anc=document.createComment('');par.insertBefore(anc,pc[0]);pc.slice().reverse().forEach(function(c){par.insertBefore(c,anc);});anc.remove();}
    if(!box.querySelector('#qrzOTools')){
      var a=autoCfg(),tl=document.createElement('div');tl.id='qrzOTools';tl.className='qrz-tools';
      tl.innerHTML='<label class="qrz-sw"><input type="checkbox" '+(a.cancel?'checked ':'')+'onchange="qrzAuto(this.checked)"> ⚡ '+Lb('নতুন (এখনো কনফার্ম হয়নি এমন) অর্ডারের বাতিল স্বয়ংক্রিয় মঞ্জুর','Auto-approve cancels of unconfirmed orders')+'</label><button class="btn btn-ghost btn-sm" onclick="qrzOCsv()">CSV</button>';
      var anchor2=box.querySelector('#or5')||box.firstChild;if(anchor2)anchor2.insertAdjacentElement(box.querySelector('#or5')?'afterend':'beforebegin',tl);
    }
    oBar();
  }
  /* auto-approve when a customer cancels an order that is still unconfirmed */
  var sendReq=window.spReqSend;
  if(typeof sendReq==='function')window.spReqSend=function(oid,type){
    var before=rs().length,r=sendReq.apply(this,arguments);
    try{
      if(type==='cancel'&&autoCfg().cancel&&rs().length>before){
        var L=rs(),q=L.find(function(x){return x.oid===oid&&x.type==='cancel'&&x.st==='pending';}),o=DB.orders.find(function(x){return x.id===oid;});
        if(q&&o&&o.status==='Pending'&&(!o.courierStatus||o.courierStatus==='Pending')){q.auto=true;_spSv(RK,L);window._qrzBulk=true;try{prevDo(q.id,true);}finally{window._qrzBulk=false;}}
      }
    }catch(e){console.error(e);}
    return r;
  };
  /* show the rejection reason to the customer */
  var ob=window.spOrdBtns;
  if(typeof ob==='function')window.spOrdBtns=function(){
    var r=ob.apply(this,arguments);
    try{
      var R=rs();document.querySelectorAll('.order-history-item').forEach(function(el){
        if(el.querySelector('.qrz-cn'))return;
        var id=(el.querySelector('.oh-id')||{}).textContent,m=R.filter(function(x){return x.oid===id;}).sort(function(a,b){return new Date(b.time)-new Date(a.time);})[0];
        if(m&&m.st==='no'&&m.note){var box=el.querySelector('.sp-oreq');var h='<div class="qrz-cn">💬 '+E(m.note)+'</div>';if(box)box.insertAdjacentHTML('beforeend',h);else el.insertAdjacentHTML('beforeend','<div class="sp-oreq">'+h+'</div>');}
      });
    }catch(e){console.error(e);}
    return r;
  };
  var ow=window.or5Wa;
  if(typeof ow==='function')window.or5Wa=function(id){
    var x=rs().find(function(y){return y.id===id;});
    if(x&&x.st==='no'&&x.note&&x.phone){
      var shop=(DB.settings&&DB.settings.name)||'';
      window.open('https://wa.me/'+waNumber(x.phone)+'?text='+encodeURIComponent(Lb('আসসালামু আলাইকুম '+(x.cust||'')+', আপনার অর্ডার '+x.oid+'-এর অনুরোধ এখন মঞ্জুর করা সম্ভব হয়নি। কারণ: '+x.note+'। '+shop,'Hello '+(x.cust||'')+', we could not approve your request for order '+x.oid+'. Reason: '+x.note+'. '+shop)),'_blank','noopener');return;
    }
    return ow.apply(this,arguments);
  };

  var pq=page('qna');
  if(pq){var o1=pq.render;pq.render=function(box){var r=o1.apply(this,arguments);try{qEnhance(box);}catch(e){console.error(e);}return r;};}
  var po=page('orderreq');
  if(po){var o2=po.render;po.render=function(box){var r=o2.apply(this,arguments);try{oEnhance(box);}catch(e){console.error(e);}return r;};}
  /* bars belong to their page */
  var hide=function(){['qrzQBar','qrzOBar'].forEach(function(i){var b=document.getElementById(i);if(b)b.remove();});SQ={};SO={};};
  var sp=window.showPage;if(typeof sp==='function')window.showPage=function(){hide();return sp.apply(this,arguments);};
})();
