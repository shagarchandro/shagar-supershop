exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
import sys
ok=True
def chk(n,c):
    global ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1366,1000),(390,850)):
        pg=b.new_context(viewport={'width':w,'height':h},service_workers='block').new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
        pg.evaluate("showPage('categories',document.querySelector('[data-page=categories]'))");pg.wait_for_timeout(1500)
        chk(f'{w} tools buttons',pg.locator('.cq-tb').count()==pg.evaluate("DB.cats.length"))
        cid=pg.evaluate("DB.cats.find(c=>DB.products.filter(p=>p.cat===c.id&&p.active!==false&&p.price>0).length>=2).id")
        before=pg.evaluate("DB.products.filter(p=>p.cat==='%s').map(p=>p.price)"%cid)
        pg.evaluate("cqTools('%s')"%cid);pg.wait_for_timeout(300)
        chk(f'{w} apply disabled initially',pg.evaluate("document.getElementById('cqApply').disabled"))
        pg.fill('#cqVal','10');pg.select_option('#cqRound','1');pg.wait_for_timeout(200)
        chk(f'{w} preview',pg.locator('.cq-prev div').count()>=1 and not pg.evaluate("document.getElementById('cqApply').disabled"))
        pg.click('#cqApply');pg.wait_for_timeout(500)
        after=pg.evaluate("DB.products.filter(p=>p.cat==='%s').map(p=>p.price)"%cid)
        chk(f'{w} +10% applied',all(abs(a-round(x*1.1))<=1 for a,x in zip(after,before) if x>0))
        chk(f'{w} history written',pg.evaluate("DB.products.find(p=>p.cat==='%s').priceHistory[0].newPrice"%cid)==after[0])
        pg.evaluate("cqTools('%s')"%cid);pg.wait_for_timeout(300)
        pg.click('text=শেষ পরিবর্তন ফিরিয়ে নিন');pg.wait_for_timeout(500)
        chk(f'{w} undo',pg.evaluate("DB.products.filter(p=>p.cat==='%s').map(p=>p.price)"%cid)==before)
        pg.evaluate("cqTools('%s')"%cid);pg.wait_for_timeout(300)
        pg.fill('#cqRo','7');pg.click('text=সেট করুন');pg.wait_for_timeout(400)
        chk(f'{w} reorder',pg.evaluate("DB.products.filter(p=>p.cat==='%s'&&p.active!==false).every(p=>p.reorderLevel>0)"%cid))
        pg.evaluate("cqTools('%s')"%cid);pg.wait_for_timeout(300)
        pg.click('.cq-sw button >> nth=2');pg.wait_for_timeout(500)
        chk(f'{w} colour',pg.evaluate("DB.cats.find(c=>c.id==='%s').color"%cid)=='#7c3aed' and pg.evaluate("_tint('%s')"%cid)=='#7c3aed')
        chk(f'{w} no overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        chk(f'{w} errs {errs}',not errs)
        if w==1366:
            pg.evaluate("document.querySelectorAll('.toast').forEach(e=>e.remove());cqTools('%s')"%cid);pg.fill('#cqVal','-7.5');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/shot339.png')
sys.exit(0 if ok else 1)
