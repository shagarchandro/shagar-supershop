exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const P=DB.products[0];const mk=(i,n,ph,due,ago)=>({id:'BILL-D'+i,custName:n,custPhone:ph,items:[{productId:P.id,name:P.name,qty:1,price:due+500}],subtotal:due+500,tax:0,discount:0,total:due+500,paid:500,paidAmount:500,dueHistory:[],dueAmount:due,status:'Due',time:new Date(Date.now()-ago*864e5).toISOString(),type:'offline',payment:'Cash',staffName:'রহিম'});
DB.sales=[mk(1,'করিম','01711000001',3000,12),mk(2,'করিম','01711000001',1200,3),mk(3,'সালমা','01811000002',5000,40),mk(4,'জামাল','01911000003',800,2)].concat(DB.sales.filter(s=>!(s.dueAmount>0)));save(KEYS.sales,DB.sales);
['ss_dpq_plan','ss_dpq_log','ss_due_promise'].forEach(k=>localStorage.removeItem(k));return DB.sales.filter(s=>s.dueAmount>0).length})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg)
    print('R:',tag,'seed',pg.evaluate(SEED))
    pg.evaluate("showPage('due')");pg.wait_for_timeout(900)
    print('R:',tag,'menu plan btns',pg.locator('#dueTableBody button[onclick^="dpqPlan"]').count())
    pg.evaluate("dxView('cust')");pg.wait_for_timeout(700)
    print('R:',tag,'cards',pg.locator('#page-due .dx-card').count(),'plan btns',pg.locator('#page-due .dx-card button[onclick^="dpqPlan"]').count(),'no-contact warn',pg.locator('.dpq-ct.warn').count())
    pg.locator('#page-due .dx-card button[onclick^="dpqPlan"]').first.click();pg.wait_for_timeout(500)
    print('R:',tag,'preview rows',pg.locator('.dpq-pv > div').count(),pg.inner_text('.dpq-pv > div >> nth=0').replace('\n',' '))
    pg.select_option('#dpqN','4');pg.wait_for_timeout(200);print('R:',tag,'rows after 4',pg.locator('.dpq-pv > div').count())
    pg.click('#modalBox .btn-success');pg.wait_for_timeout(800)
    print('R:',tag,'plan saved',pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('ss_dpq_plan'))).length"),'promise',pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('ss_due_promise')||'{}')).length"),'pl chip',pg.locator('.dpq-pl').count(),pg.inner_text('.dpq-pl')[:50])
    # partial payment => progress
    key=pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('ss_dpq_plan')))[0]");tot=pg.evaluate("JSON.parse(localStorage.getItem('ss_dpq_plan'))[Object.keys(JSON.parse(localStorage.getItem('ss_dpq_plan')))[0]].total")
    pg.evaluate("(()=>{const s=DB.sales.find(x=>x.id==='BILL-D2');s.dueAmount=0;s.status='Completed';save(KEYS.sales,DB.sales)})()")
    pg.evaluate("renderDuePage()");pg.wait_for_timeout(700)
    print('R:',tag,'after pay',pg.inner_text('.dpq-pl')[:60] if pg.locator('.dpq-pl').count() else 'none')
    # late: backdate
    pg.evaluate("(()=>{const P=JSON.parse(localStorage.getItem('ss_dpq_plan'));const k=Object.keys(P)[0];P[k].items.forEach((x,i)=>x.d=localDate(new Date(Date.now()-(10-i)*864e5)));localStorage.setItem('ss_dpq_plan',JSON.stringify(P))})()")
    pg.evaluate("document.querySelectorAll('#page-due .dx-card').forEach(c=>delete c.dataset.dpq);renderDuePage()");pg.wait_for_timeout(700)
    print('R:',tag,'late chip',pg.locator('.dpq-pl.late').count())
    pg.locator('#page-due .dx-card button[onclick^="dpqPlan"]').first.click();pg.wait_for_timeout(500)
    print('R:',tag,'status rows',pg.locator('.dpq-pv > div').count(),'late rows',pg.locator('.dpq-pv > div.late').count(),'ok rows',pg.locator('.dpq-pv > div.ok').count())
    pg.evaluate("window.open=()=>null");print('R:',tag,'wa btn',pg.locator('#modalBox button[onclick^="dpqWa"]').count());pg.evaluate("closeModal()")
    # contact log
    pg.locator('#page-due .dx-card button[onclick^="dpqLog"]').nth(1).click();pg.wait_for_timeout(400)
    pg.click('.dpq-chip >> nth=1');pg.fill('#dpqNt','কাল দেবে');pg.click('#modalBox .btn-primary');pg.wait_for_timeout(800)
    print('R:',tag,'log saved',pg.evaluate("JSON.stringify(Object.values(JSON.parse(localStorage.getItem('ss_dpq_log'))).map(a=>a.length))"),'ct chips',pg.locator('.dpq-ct').count())
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s28_{tag}.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs)
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
