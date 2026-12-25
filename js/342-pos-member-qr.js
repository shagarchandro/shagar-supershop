// v320 — POS: scan/type a member QR ("SSMEMBER:<phone>" or member ID "SS<8 digits>") to fill the customer
(function(){
  'use strict';
  var en=function(){return window.LANG==='en';};
  var L=function(b,e){return en()?e:b;};
  function find(raw){
    raw=String(raw||'').trim();var m=raw.match(/^SSMEMBER:(\d{6,15})$/i),phone=null,u=null;
    var users=(DB.custUsers||[]);
    if(m){phone=m[1];u=users.find(function(x){return String(x.phone).replace(/\D/g,'')===phone;});}
    else{
      var id=raw.match(/^SS(\d{8})$/i);
      if(id)u=users.find(function(x){return String(x.phone).replace(/\D/g,'').slice(-8)===id[1];});
    }
    return m||u?{phone:phone||(u&&u.phone),user:u||null}:null;
  }
  window.posMemberScan=function(raw){
    var f=find(raw);if(!f)return false;
    var nm=f.user?f.user.name:'',ph=f.user?f.user.phone:f.phone;
    if(!nm){var c=(DB.sales||[]).find(function(s){return s.custPhone===ph&&s.custName;});nm=c?c.custName:'';}
    var a=document.getElementById('posCust'),b=document.getElementById('posCustPhone');
    if(a&&nm)a.value=nm;
    if(b){b.value=ph;b.dispatchEvent(new Event('input'));b.dispatchEvent(new Event('change'));}
    var pts=typeof getLoyaltyPoints==='function'?getLoyaltyPoints(ph):0;
    toast('👤 '+(nm||ph)+' · ⭐ '+pts+' '+L('পয়েন্ট','points'),'success');
    return true;
  };
  // typed / hardware-scanner input in the POS search box
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'||!e.target||e.target.id!=='posSearch')return;
    if(window.posMemberScan(e.target.value)){e.preventDefault();e.stopImmediatePropagation();e.target.value='';try{renderPOS();}catch(x){}}
  },true);
  // camera scanner path
  var o=window.bcScan;
  if(typeof o==='function')window.bcScan=function(raw){
    try{if(window.posMemberScan(raw))return true;}catch(e){console.error(e);}
    return o.apply(this,arguments);
  };
})();
// POS: dedicated "member card" scan button next to the product scanner
(function(){
  function add(){
    var b=document.getElementById('scannerBtn');if(!b||document.getElementById('memberScanBtn'))return;
    var m=document.createElement('button');m.className='pos-scanner-btn';m.id='memberScanBtn';m.type='button';
    m.title=window.LANG==='en'?'Scan member card':'মেম্বার কার্ড স্ক্যান';m.setAttribute('aria-label',m.title);m.textContent='💳';
    m.onclick=function(){toast(window.LANG==='en'?'Point the camera at the customer\'s member QR':'কাস্টমারের মেম্বার QR ক্যামেরার সামনে ধরুন','info');if(typeof openScanner==='function')openScanner();};
    b.after(m);
  }
  add();
})();
