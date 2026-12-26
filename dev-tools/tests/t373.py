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
        pg.evaluate("showPage('pos',document.querySelector('[data-page=pos]'))");pg.wait_for_timeout(1500)
        pg.evaluate("DB.products.filter(p=>p.stock>3).slice(0,2).forEach(p=>addToPOS(p.id))");pg.wait_for_timeout(500)
        chk(f'{w} round bar',pg.locator('#pvqRound').count()==1)
        pg.evaluate("document.getElementById('discInput').value='7.3';document.getElementById('discType').value='pct';updatePosTotals()")
        pg.evaluate("pvqRound(10)");pg.wait_for_timeout(200)
        t=pg.evaluate("(()=>{const s=posBill.reduce((a,i)=>a+i.price*i.qty,0),d=Math.min(+discInput.value,s),r=taxRate();return (s-d)*(1+r/100)})()")
        chk(f'{w} total multiple of 10 ({t:.3f})',abs(t/10-round(t/10))<1e-3)
        pg.evaluate("document.querySelectorAll('.toast').forEach(e=>e.remove())")
        pg.locator('.pvq-nb').first.click(force=True);pg.wait_for_timeout(300)
        pg.click('.pvq-chips button >> nth=0');pg.click('text=সংরক্ষণ');pg.wait_for_timeout(300)
        chk(f'{w} note shown',pg.locator('.pvq-note').count()==1)
        n0=pg.evaluate("DB.sales.length");pg.evaluate("generateBillNoPrint()");pg.wait_for_timeout(500)
        s=pg.evaluate("DB.sales[0]&&DB.sales.find(x=>x.items.some(i=>i.note))")
        chk(f'{w} note saved in sale',bool(s))
        # repeat
        phone=pg.evaluate("(()=>{const s=DB.sales.find(x=>x.items.some(i=>i.note));s.custPhone='01711000999';save(KEYS.sales,DB.sales);return s.custPhone})()")
        pg.evaluate("clearPOS()")
        pg.fill('#posCustPhone',phone);pg.wait_for_timeout(500)
        chk(f'{w} repeat btn',pg.locator('#pvqRepeat').count()==1)
        pg.click('#pvqRepeat');pg.wait_for_timeout(400)
        chk(f'{w} repeat added',pg.evaluate("posBill.length")>=1)
        chk(f'{w} no overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        chk(f'{w} errors {errs}',not errs)
        if w==1366:pg.evaluate("document.querySelectorAll('.toast').forEach(e=>e.remove())");pg.screenshot(path='/tmp/shot335.png')
sys.exit(0 if ok else 1)
