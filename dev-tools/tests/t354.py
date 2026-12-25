exec(open('dev-tools/tests/aud3.py').read().split('with sync_playwright')[0])
from playwright.sync_api import sync_playwright
SEED="""(()=>{const P=DB.products[0];const m=localMonth(new Date());const D=n=>{const d=new Date();d.setDate(d.getDate()-n);return localDate(d)};
DB.staff=(DB.staff||[]).filter(s=>!/^atq/.test(s.id));
DB.staff.push({id:'atq1',name:'রাফি',role:'cashier',active:true,salary:12000,commissionPct:2,created:new Date(Date.now()-300*864e5).toISOString()},{id:'atq2',name:'নীলা',role:'cashier',active:true,salary:9000,created:new Date(Date.now()-300*864e5).toISOString()});save(KEYS.staff,DB.staff);
DB.attendance=(DB.attendance||[]).filter(a=>!/^atq/.test(a.staffId));
for(let i=1;i<=12;i++){const d=D(i);if(i%5===0)continue;const ci=new Date(d+'T09:'+(i%3===0?'40':'00')+':00'),co=new Date(d+'T19:30:00');DB.attendance.push({id:'atqa'+i,staffId:'atq1',date:d,checkIn:ci.toISOString(),checkOut:co.toISOString()});if(i%2)DB.attendance.push({id:'atqb'+i,staffId:'atq2',date:d,checkIn:new Date(d+'T09:00:00').toISOString(),checkOut:new Date(d+'T18:00:00').toISOString()});}
save(KEYS.attendance,DB.attendance);
DB.leaves=(DB.leaves||[]).filter(l=>!/^atq/.test(l.id));DB.leaves.push({id:'atql',staffId:'atq2',staffName:'নীলা',type:'বিনা বেতনে',from:D(2),to:D(1),days:2,status:'approved'});
DB.settings.advances=(DB.settings.advances||[]).filter(a=>!/^atq/.test(a.id||''));DB.settings.advances.push({id:'atqadv',staffId:'atq1',amount:2000,rec:500,deducted:false,date:D(10)});save(KEYS.settings,DB.settings);
DB.sales=DB.sales.filter(s=>!/^ATQ/.test(s.id)).concat([{id:'ATQ-1',staffId:'atq1',staffName:'রাফি',items:[],total:20000,dueAmount:0,status:'Completed',time:new Date().toISOString(),type:'offline',payment:'Cash'}]);save(KEYS.sales,DB.sales);
['ss_atq_adv','ss_atq_pr'].forEach(k=>localStorage.removeItem(k));return 1})()"""
def run(w,h,tag,en):
    ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block')
    if en: ctx.add_init_script("localStorage.setItem('ss_lang','en')")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED)
    pg.evaluate("admGo('attendance')");pg.wait_for_timeout(900)
    pg.evaluate("ax3Pay()");pg.wait_for_timeout(600)
    print('R:',tag,'pay rows',pg.locator('.atq-p tbody tr').count(),[x[:30] for x in pg.locator('.atq-p tbody tr').all_inner_texts()])
    pg.click('.atq-p input[type=checkbox]');pg.wait_for_timeout(500)
    print('R:',tag,'after adv toggle',pg.locator('.atq-p tfoot').inner_text().replace('\n',' '),'sections',pg.locator('.atq-p').count())
    pg.evaluate("ax3Shift(-1)");pg.wait_for_timeout(500);print('R:',tag,'prev month sections',pg.locator('.atq-p').count(),'title',pg.inner_text('.tly-nav b'))
    pg.evaluate("closeModal()");pg.evaluate("ax3Print()");pg.wait_for_timeout(600)
    n0=pg.locator('.tly-pv .tly-doc tbody tr:not(.tt)').count();print('R:',tag,'register rows',n0,'chips',pg.locator('.atq-chs button').count())
    pg.click('.atq-chs button >> nth=1');pg.wait_for_timeout(500);n1=pg.locator('.tly-pv .tly-doc tbody tr:not(.tt)').count();print('R:',tag,'after hide',n1)
    pg.click('.atq-bt input[type=checkbox]');pg.wait_for_timeout(500)
    print('R:',tag,'blank filled cells',pg.evaluate("[...document.querySelectorAll('.tly-pv td.d')].filter(t=>t.textContent.trim()).length"),'tt rows',pg.locator('.tly-pv tr.tt').count())
    pg.evaluate("window._cap=null;window._exportRows=(r,o)=>{window._cap=[r.length,r[0].length,o.file]};0");pg.click('button[onclick="atqPrXlsx()"]');print('R:',tag,'xlsx',pg.evaluate("window._cap"))
    pg.click('.atq-bt input[type=checkbox]');pg.wait_for_timeout(300);pg.evaluate("localStorage.removeItem('ss_atq_pr')")
    pg.evaluate("closeModal()");pg.evaluate("axxCal('atq1')");pg.wait_for_timeout(600)
    print('R:',tag,'cal chips',pg.inner_text('.axx-modal .atq-cs').replace('\n',' '),'team btn',pg.locator('.atq-tb').count())
    pg.locator('.axx-modal .axx-d').nth(3).click();pg.wait_for_timeout(300);print('R:',tag,'edit btn',pg.locator('.atq-ed').count())
    pg.click('.atq-tb');pg.wait_for_timeout(500);print('R:',tag,'team cells',pg.locator('.atq-d').count(),pg.inner_text('.atq-tc .atq-cs').replace('\n',' '))
    pg.locator('.atq-d:not(.off):not(.fut)').nth(2).click();pg.wait_for_timeout(300);print('R:',tag,'day detail',pg.inner_text('#atqDet').replace('\n',' ')[:120],'absent chips',pg.locator('.atq-pn.a').count())
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s34_{tag}.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
