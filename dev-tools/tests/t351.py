exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const P=DB.products[0];const now=new Date().toISOString(),old=new Date(Date.now()-5*864e5).toISOString();
const mk=(id,t,total,due,extra)=>Object.assign({id,custName:'ক্রেতা',custPhone:'0171',items:[{productId:P.id,name:P.name,qty:1,price:total}],subtotal:total,tax:0,discount:0,total,paid:total-due,paidAmount:total-due,dueAmount:due,status:'Completed',time:t,type:'offline',payment:'Cash',dueHistory:due>0?[{amount:total-due,time:t,note:'প্রাথমিক জমা'}]:[]},extra||{});
DB.sales=[mk('X-OLD',old,2000,1000)];save(KEYS.sales,DB.sales);localStorage.removeItem('ss_shifts');return 1})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("admGo('shifts')");pg.wait_for_timeout(800)
    pg.fill('#sfO','1000');pg.evaluate("sftOpen()");pg.wait_for_timeout(600)
    pg.evaluate("""(()=>{const now=new Date().toISOString(),P=DB.products[0];
    const mk=(id,total,ex)=>Object.assign({id,custName:'ক্রেতা',custPhone:'0172',items:[{productId:P.id,name:P.name,qty:1,price:total}],subtotal:total,tax:0,discount:20,total,paid:total,paidAmount:total,dueAmount:0,status:'Completed',time:now,type:'offline',payment:'Cash',dueHistory:[]},ex||{});
    DB.sales.push(mk('X-1',500),mk('X-2',400,{refunded:true,refundAmount:100,refundTime:now}));
    DB.sales.find(s=>s.id==='X-OLD').dueAmount=700;DB.sales.find(s=>s.id==='X-OLD').dueHistory.push({amount:300,time:now,note:'আদায়'});save(KEYS.sales,DB.sales)})()""")
    pg.evaluate("asRender('shifts')");pg.wait_for_timeout(600)
    print('R:',tag,'exp',pg.evaluate("_sftCalc(_sftList().find(s=>!s.close)).exp"),'(want 2100)','chip',pg.inner_text('#as-shifts .cdq-ch').replace('\n',' '))
    pg.fill('#sfC','2100');pg.evaluate("sftClose()");pg.wait_for_timeout(700)
    print('R:',tag,'closed',pg.evaluate("(s=>[s.diff,s.dueCash,s.refundOut,s.expected])(_sftList()[0])"))
    pg.evaluate("asRender('shifts')");pg.wait_for_timeout(500)
    print('R:',tag,'handover btn',pg.locator('#as-shifts .cdq-ho button').count(),'tags',pg.locator('#as-shifts .cdq-tg').count())
    pg.click('#as-shifts .cdq-ho button');print('R:',tag,'prefill',pg.input_value('#sfO'))
    pg.fill('#sfO','2000');pg.evaluate("sftOpen()");pg.wait_for_timeout(600)
    print('R:',tag,'gap',pg.evaluate("_sftList()[0].gap"))
    pg.evaluate("_asSv('ss_shifts',(l=>{l[0].open=new Date(Date.now()-16*36e5).toISOString();return l})(_sftList()))");pg.evaluate("asRender('shifts')");pg.wait_for_timeout(500)
    print('R:',tag,'long warn',pg.locator('#as-shifts .cdq-wn').count())
    pg.evaluate("admGo('dailysum')");pg.wait_for_timeout(800)
    print('R:',tag,'opts',pg.locator('#as-dailysum .cdq-ol input').count());tx=pg.inner_text('#as-dailysum .ds-msg')
    print('R:',tag,'has due line','বাকি আদায়' in tx or 'Due' in tx,'ret','রিটার্ন' in tx,'shift','শিফট' in tx)
    pg.click('#as-dailysum .cdq-ol label >> nth=4');pg.wait_for_timeout(500);print('R:',tag,'disc line','ছাড়' in pg.inner_text('#as-dailysum .ds-msg'))
    pg.evaluate("window.open=()=>null");pg.click('#as-dailysum .cdq-pb button >> nth=1');pg.wait_for_timeout(500)
    print('R:',tag,'month',pg.inner_text('#cdqMsg').replace('\n',' | ')[:200])
    pg.click('.cdq-pt button >> nth=0');pg.wait_for_timeout(300);print('R:',tag,'week lines',pg.inner_text('#cdqMsg').count('\n'))
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s31_{tag}.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
