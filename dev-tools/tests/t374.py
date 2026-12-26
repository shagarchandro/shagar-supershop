exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
import sys
ok=True
def chk(n,c):
    global ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1366,800),(390,800)):
        ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
        pg.evaluate("""(()=>{const o=DB.orders.find(x=>x.type==='online'&&x.status==='Pending')||DB.orders[0];o.type='online';o.status='Pending';o.paid=false;delete o.payStatus;o.custPhone='01711222333';o.time=new Date(Date.now()-5*36e5).toISOString();save(KEYS.orders,DB.orders);window._tid=o.id})()""")
        pg.evaluate("showPage('orders',document.querySelector('[data-page=orders]'))");pg.wait_for_timeout(1200)
        chk(f'{w} late strip',pg.locator('#oqLate').count()==1)
        tid=pg.evaluate("_tid");pg.evaluate("document.querySelectorAll('.toast').forEach(e=>e.remove())")
        pg.evaluate(f"viewOrder('{tid}')");pg.wait_for_timeout(400)
        chk(f'{w} section',pg.locator('#modalBox .oq-sec').count()==1)
        chk(f'{w} due shown',pg.locator('.oq-pay.due').count()==1)
        pg.fill('#oqNoteIn','টেস্ট নোট');pg.keyboard.press('Enter');pg.wait_for_timeout(400)
        chk(f'{w} note added',pg.locator('.oq-n').count()==1 and pg.evaluate(f"DB.orders.find(x=>x.id=='{tid}').adminNotes.length")==1)
        pg.click('.oq-pay button');pg.wait_for_timeout(500)
        chk(f'{w} paid',pg.evaluate(f"DB.orders.find(x=>x.id=='{tid}').paid")==True and pg.locator('.oq-pay.ok').count()==1)
        chk(f'{w} msg chips',pg.locator('.oq-chips button').count()==4)
        pg.evaluate(f"closeModal();updateOrderStatus('{tid}','Cancelled')");pg.wait_for_timeout(800);pg.evaluate(f"closeModal();viewOrder('{tid}')");pg.wait_for_timeout(500)
        pg.click('.oq-chips button >> nth=1');pg.wait_for_timeout(400)
        chk(f'{w} reason',pg.evaluate(f"DB.orders.find(x=>x.id=='{tid}').cancelReason")=='যোগাযোগ করা যায়নি')
        chk(f'{w} no overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        chk(f'{w} errs {errs}',not errs)
        if w==1366:pg.screenshot(path='/tmp/shot336.png')
sys.exit(0 if ok else 1)
