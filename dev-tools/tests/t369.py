from playwright.sync_api import sync_playwright
def setup(pg):
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500)
    pg.evaluate("(()=>{const p=DB.products.find(p=>p.stock>5&&!p.variants);p.mrp=p.price+30;window.__pid=p.id;addToCart(p.id,true);toggleCart()})()");pg.wait_for_timeout(500)
    pg.fill('#custName','নাসির');pg.fill('#custPhone','01712345671');pg.fill('#chkAddr','বাসা ৯, গাইবান্ধা সদর, রোড ৪')
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':420,'height':820},service_workers='block',accept_downloads=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    setup(pg)
    print('R: chips',pg.evaluate("document.querySelectorAll('#ckxOpts input').length"),'save',pg.evaluate("document.getElementById('ckxSave').hidden")==False,pg.inner_text('#ckxSave')[:40])
    pg.evaluate("document.querySelector('#ckxOpts input[value=call]').click();document.querySelector('#ckxOpts input[value=door]').click()");pg.wait_for_timeout(200)
    pg.evaluate("document.getElementById('cartCheckout').scrollIntoView()");pg.screenshot(path='/tmp/cx1.png')
    pg.evaluate("placeOrder()");pg.wait_for_timeout(800)
    o=pg.evaluate("DB.orders[0]");print('R: order',o.get('dlvOpts'),o.get('saved'),bool(o.get('etaFrom')),bool(o.get('etaTo')))
    print('R: success',pg.evaluate("!!document.querySelector('.ckx-live')"),pg.evaluate("document.querySelector('.ckx-sv')?.textContent.slice(0,30)"),pg.evaluate("document.querySelector('.ckq-del')?.textContent.includes('কল')"),pg.evaluate("!!document.querySelector('.ckx-cal')"))
    pg.wait_for_timeout(900);pg.screenshot(path='/tmp/cx2.png')
    # simulate admin moving the order -> live update
    pg.evaluate("(()=>{const L=JSON.parse(localStorage.getItem(KEYS.orders));const x=L.find(y=>y.id===lastOrder.id);x.courierStatus='Shipped';(x.courierHistory=x.courierHistory||[]).push({status:'Shipped',time:new Date().toISOString(),note:'',by:'admin'});localStorage.setItem(KEYS.orders,JSON.stringify(L))})()")
    pg.wait_for_timeout(4800)
    print('R: live-updated',pg.evaluate("document.querySelector('.track-box .trk-msg')?.textContent.trim().slice(0,30)"))
    with pg.expect_download(timeout=5000) as d: pg.click('.ckx-cal')
    ics=open(d.value.path()).read();print('R: ics',d.value.suggested_filename,'BEGIN:VEVENT' in ics,'DTSTART' in ics,'VALARM' in ics)
    pg.evaluate("closeOrderSuccess()");pg.wait_for_timeout(300)
    print('R: ovf',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    # remembered opts
    setup(pg);print('R: remembered',pg.evaluate("[...document.querySelectorAll('#ckxOpts input:checked')].map(i=>i.value).join(',')"))
    print('R: errs',errs)
    b.close()
