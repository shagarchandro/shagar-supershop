exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1366,'height':800},service_workers='block');pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
    pg.evaluate("""()=>{DB.custUsers.push({id:'cuQ',name:'সেলিম',phone:'01955555555',email:'',password:'x',addr:'',joinDate:new Date().toISOString()});DB.loyalty.points['01955555555']=120;showPage('pos',document.querySelector("[onclick*=\\"showPage('pos'\\"]"));}""")
    pg.wait_for_timeout(800)
    pg.fill('#posSearch','SSMEMBER:01955555555');pg.press('#posSearch','Enter');pg.wait_for_timeout(400)
    print('R: qr',pg.evaluate("[document.getElementById('posCust').value,document.getElementById('posCustPhone').value,document.getElementById('posSearch').value]"))
    pg.evaluate("document.getElementById('posCust').value='';document.getElementById('posCustPhone').value=''")
    pg.fill('#posSearch','SS55555555');pg.press('#posSearch','Enter');pg.wait_for_timeout(400)
    print('R: id',pg.evaluate("[document.getElementById('posCust').value,document.getElementById('posCustPhone').value]"))
    pg.evaluate("document.getElementById('posCust').value='';document.getElementById('posCustPhone').value=''")
    pg.fill('#posSearch','SSMEMBER:01999999999');pg.press('#posSearch','Enter');pg.wait_for_timeout(300)
    print('R: unknown-phone',pg.evaluate("document.getElementById('posCustPhone').value"))
    # camera path
    pg.evaluate("document.getElementById('posCustPhone').value='';window.bcScan('SSMEMBER:01955555555','cam')");pg.wait_for_timeout(200)
    print('R: bcScan',pg.evaluate("document.getElementById('posCustPhone').value"))
    # storefront activity
    pg.evaluate("""()=>{const u=DB.custUsers.find(x=>x.id==='cuQ');currentCust=u;
      DB.reviews=DB.reviews||[];DB.reviews.push({id:'rvx',productId:DB.products[0].id,custId:'cuQ',custName:u.name,rating:5,comment:'ok',date:new Date().toISOString(),reply:'ধন্যবাদ'});
      localStorage.setItem('ss_qna',JSON.stringify([{id:'qa1',pid:DB.products[0].id,q:'এটা কি আসল?',name:u.name,me:'ccuQ',time:new Date().toISOString(),a:'হ্যাঁ',hidden:false}]));
      localStorage.setItem('ss_order_req',JSON.stringify([{id:'rq1',oid:'O1',type:'cancel',time:new Date().toISOString(),st:'pending',phone:u.phone}]));
      showMyProfile();}""")
    print('R: act',pg.evaluate("[...document.querySelectorAll('.mpq-r')].map(x=>x.textContent.trim().slice(0,40))"),pg.evaluate("document.querySelector('.mpq-act')&&document.querySelector('.mpq-act').offsetParent!==null"))
    print('R: errs',errs,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
    b.close()
