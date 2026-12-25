exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const P=DB.products[0],P2=DB.products[1]||P;const D=n=>new Date(Date.now()-n*864e5).toISOString();
const mk=(id,n,total,due,it,hist,ex)=>Object.assign({id,custName:'রহিমা',custPhone:'01755000009',items:[{productId:it.id,name:it.name,qty:1,price:total}],subtotal:total,tax:0,discount:0,total,paid:total-due,paidAmount:total-due,dueAmount:due,status:'Completed',time:D(n),type:'offline',payment:'Cash',dueHistory:hist||[]},ex||{});
DB.sales=[mk('Q-1',60,500,0,P),mk('Q-2',40,500,0,P),mk('Q-3',20,800,0,P2),mk('Q-4',10,3000,2500,P2,[{amount:500,time:D(10),note:'প্রাথমিক জমা'},{amount:200,time:D(4),note:'আদায়'}]),mk('Q-5',5,400,0,P,[],{refunded:true,refundAmount:400,refundTime:D(3)})].concat(DB.sales.filter(s=>s.custPhone!=='01755000009'));
DB.sales.find(s=>s.id==='Q-4').dueAmount=2300;save(KEYS.sales,DB.sales);
DB.settings.custCreditLimits=Object.assign(DB.settings.custCreditLimits||{},{'01755000009':2500});save(KEYS.settings,DB.settings);
DB.loyalty.points['01755000009']=250;save(KEYS.loyalty,DB.loyalty);['ss_cpq_info','ss_cpq_ptlog'].forEach(k=>localStorage.removeItem(k));
localStorage.setItem('ss_due_log',JSON.stringify({'01755000009':[{t:D(2),o:'call',n:'কাল দেবে'}]}));return 1})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("admGo('customers')");pg.wait_for_timeout(900)
    i=pg.evaluate("(window._custList||[]).findIndex(c=>c.phone==='01755000009')");print('R:',tag,'idx',i)
    pg.evaluate(f"czProfile({i})");pg.wait_for_timeout(600)
    print('R:',tag,'credit',pg.inner_text('.cpq-cl').replace('\n',' '),'| cls',pg.get_attribute('.cpq-bar','class'))
    print('R:',tag,'points',pg.inner_text('.cpq-pv').replace('\n',' '))
    print('R:',tag,'timeline',pg.locator('.cpq-tl li').count(),[x[:18] for x in pg.locator('.cpq-tl li b').all_inner_texts()][:8])
    print('R:',tag,'repeat',pg.locator('.cpq-rp > div').count(),pg.locator('.cpq-rp .late').count(),'wa',pg.locator('.cpq-wb').count())
    pg.fill('#cpqPt','-100');pg.fill('#cpqWhy','test');pg.click('button[onclick="cpqPts()"]');pg.wait_for_timeout(700)
    print('R:',tag,'pts after',pg.evaluate("DB.loyalty.points['01755000009']"),pg.locator('.cpq-lg li').count())
    pg.fill('#cpqPt','-9999');pg.click('button[onclick="cpqPts()"]');pg.wait_for_timeout(300);print('R:',tag,'neg guard',pg.evaluate("DB.loyalty.points['01755000009']"))
    pg.fill('#cpqLim','2000');pg.click('button[onclick="cpqLimit()"]');pg.wait_for_timeout(700)
    print('R:',tag,'limit',pg.evaluate("DB.settings.custCreditLimits['01755000009']"),pg.get_attribute('.cpq-bar','class'),pg.inner_text('.cpq-cl').replace('\n',' '))
    pg.click('button[onclick="cpqInfo()"]');pg.wait_for_timeout(400);pg.fill('#cpA','01800000000');pg.fill('#cpB','2015-02-14');pg.fill('#cpC','সন্ধ্যায় WhatsApp');pg.click('button[onclick="cpqInfoSave()"]');pg.wait_for_timeout(700)
    print('R:',tag,'info chips',pg.locator('.cpq-in span').count(),'baseline kept',pg.locator('.cz-head').count(),pg.locator('.cvy-hero').count())
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.evaluate("document.querySelector('.cpq-x').scrollIntoView()");pg.screenshot(path=f'/tmp/s32_{tag}.png')
    pg.evaluate("window.open=()=>null");pg.click('.cpq-wb');
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
