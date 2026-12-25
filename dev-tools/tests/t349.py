exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
exec(open('dev-tools/tests/t348.py').read().split('SEED=')[1].split('def run')[0].join(['SEED=','']) if False else '')
src=open('dev-tools/tests/t348.py').read();SEED=src.split('SEED="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1366,'height':900},service_workers='block');pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("showPage('due')");pg.wait_for_timeout(800);pg.evaluate("dxView('cust')");pg.wait_for_timeout(500)
    k=pg.evaluate("_dxGroups().find(g=>g.name==='সালমা').k")
    pg.evaluate(f"dpqPlan({k!r})");pg.wait_for_timeout(400);pg.select_option('#dpqN','4');pg.click('#modalBox .btn-success');pg.wait_for_timeout(600)
    pg.evaluate("(()=>{const s=DB.sales.find(x=>x.id==='BILL-D3');s.dueAmount=2400;save(KEYS.sales,DB.sales)})()");pg.evaluate("renderDuePage()");pg.wait_for_timeout(600)
    print('R: progress',pg.evaluate("[...document.querySelectorAll('.dpq-pl')].map(e=>e.innerText).join('|')"))
    pg.evaluate("dxView('bills')");pg.wait_for_timeout(600)
    pg.locator('#dueTableBody tr[data-dm]').first.locator('button.pm-more').click(timeout=4000);pg.wait_for_timeout(300)
    print('R: menu items',pg.locator('.pm-menu button[onclick^="dpq"]').count(),pg.locator('.pm-menu button[onclick^="dpq"]').evaluate_all("e=>e.map(x=>x.innerText)"))
    print('R: errs',errs)
