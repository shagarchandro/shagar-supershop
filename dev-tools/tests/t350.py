exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED=open('dev-tools/tests/t348.py').read().split('SEED="""')[1].split('"""')[0]
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("localStorage.removeItem('ss_drq_snz');localStorage.removeItem('ss_due_sent');localStorage.removeItem('ss_due_log')")
    pg.evaluate("(()=>{const y=localDate(new Date(Date.now()-2*864e5));localStorage.setItem('ss_due_promise',JSON.stringify({'01711000001':y,'01911000003':y}))})()")
    pg.evaluate("admGo('duereminder')");pg.wait_for_timeout(1000)
    sc='#as-duereminder'
    print('R:',tag,'block',pg.locator(sc+' .drq-g').count(),'rows',pg.locator('#dr3Body tr').count(),'snooze btns',pg.locator('#dr3Body .drq-sb').count())
    print('R:',tag,'queue size',pg.evaluate("queueSize=0")if 0 else pg.inner_text(sc+' .drq-c p')[:40])
    pg.click(sc+' button[onclick="drqStart()"]');pg.wait_for_timeout(500)
    print('R:',tag,'step1',pg.inner_text('#modalBox .drq-who').replace('\n',' '),len(pg.input_value('#drqT')))
    pg.click('button[onclick="drqTone(\'firm\')"]');print('R:',tag,'firm txt',pg.input_value('#drqT')[:30])
    pg.evaluate("window.open=()=>null");pg.click('button[onclick="drqSend()"]');pg.wait_for_timeout(400)
    print('R:',tag,'sent store',pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('ss_due_sent'))).length"))
    pg.click('#modalBox .drq-sn button >> nth=0');pg.wait_for_timeout(500)
    print('R:',tag,'snz',pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('ss_drq_snz'))).length"))
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s30_{tag}_q.png')
    # finish
    for i in range(6):
        if pg.locator('button[onclick="drqSkip()"]').count(): pg.click('button[onclick="drqSkip()"]');pg.wait_for_timeout(250)
    print('R:',tag,'done card',pg.locator('.drq-done').count())
    pg.evaluate("q_close()");pg.wait_for_timeout(600)
    print('R:',tag,'dim rows',pg.locator('#dr3Body tr.drq-dim').count(),'wake links',pg.locator('#dr3Body .drq-sz a').count(),'k',pg.inner_text(sc+' .drq-k').replace('\n',' '))
    pg.locator('#dr3Body .drq-sz a').first.click();pg.wait_for_timeout(500);print('R:',tag,'after wake',pg.locator('#dr3Body tr.drq-dim').count())
    # effect: add payment after reminder
    pg.evaluate("(()=>{const k=Object.keys(JSON.parse(localStorage.getItem('ss_due_sent')))[0];const s=DB.sales.find(x=>(x.custPhone||x.custName)===k&&x.dueAmount>0);s.dueHistory=[{time:new Date().toISOString(),amount:500}];save(KEYS.sales,DB.sales)})()")
    pg.evaluate("asRender('duereminder')");pg.wait_for_timeout(600);print('R:',tag,'effect',pg.inner_text(sc+' .drq-k').replace('\n',' '))
    pop=[]
    ctx.on('page',lambda p_:pop.append(1));pg.click(sc+' button[onclick="drqCallSheet()"]');pg.wait_for_timeout(800);print('R:',tag,'callsheet popup',len(pop))
    pg.screenshot(path=f'/tmp/s30_{tag}.png');print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
