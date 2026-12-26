exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
import sys
ok=True
def chk(n,c):
    global ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1366,900),(390,800)):
        ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
        pg.evaluate("showPage('dashboard',document.querySelector('[data-page=dashboard]'))");pg.wait_for_timeout(450)
        mid=pg.evaluate("document.querySelector('#dashStats2 .dm-val').textContent")
        pg.wait_for_timeout(1800)
        fin=pg.evaluate("document.querySelector('#dashStats2 .dm-val').textContent")
        chk(f'{w} count-up ends at real value ({mid} -> {fin})',fin==pg.evaluate("document.querySelector('#dashStats2 .dm-val').dataset.dqv"))
        chk(f'{w} feed',pg.locator('#dqFeed .dq-row').count()>=1)
        n=pg.locator('#dqFeed .dq-row').count()
        pg.evaluate("DB.sales.push({id:'BILL-T9',custName:'টেস্ট',items:[{name:'টেস্ট পণ্য',qty:1,price:10}],total:10,payment:'Cash',time:new Date().toISOString()});loadDash()");pg.wait_for_timeout(600)
        chk(f'{w} new sale on top',pg.locator('#dqFeed .dq-row').first.inner_text().count('টেস্ট পণ্য')==1 and pg.locator('#dqFeed .dq-new').count()==1)
        pg.evaluate("DB.sales.pop()")
        # refresh with same data must not re-animate
        pg.evaluate("loadDash()");pg.wait_for_timeout(1400)
        v=pg.evaluate("document.querySelector('#dashStats2 .dm-val').textContent")
        chk(f'{w} settles at real value ({v})',v==pg.evaluate("document.querySelector('#dashStats2 .dm-val').dataset.dqv"))
        chk(f'{w} no overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        chk(f'{w} errs {errs}',not errs)
        if w==1366:
            pg.evaluate("document.querySelectorAll('.toast').forEach(e=>e.remove())");pg.evaluate("document.getElementById('dqFeed').scrollIntoView()");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/shot337.png')
sys.exit(0 if ok else 1)
