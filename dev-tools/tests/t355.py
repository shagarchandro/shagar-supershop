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
    pg.goto('http://localhost:8799/index.html');pg.wait_for_timeout(2500);login(pg);pg.evaluate(SEED);pg.evaluate("localStorage.removeItem('ss_atq_bulk')")
    pg.evaluate("admGo('attendance')");pg.wait_for_timeout(900)
    pg.evaluate("axReport()");pg.wait_for_timeout(500)
    print('R:',tag,'report rows',pg.locator('.atr tbody tr').count(),'kpi',pg.inner_text('.atr-k').replace('\n',' ')[:90],'foot',pg.locator('.atr tfoot tr').count())
    print('R:',tag,'row1',pg.locator('.atr tbody tr').first.inner_text().replace('\n',' ').replace('\t',' ')[:100])
    pg.click('button[onclick="atrGo(-1)"]');pg.wait_for_timeout(300);print('R:',tag,'prev month',pg.inner_text('.atr-nv b'))
    pg.evaluate("window._cap=null;window._exportRows=(r,o)=>{window._cap=[r.length,r[0].length,o.file]};0");pg.click('button[onclick="atrCsv()"]');print('R:',tag,'csv',pg.evaluate("window._cap"))
    pg.evaluate("closeModal()")
    pg.evaluate("axBulk()");pg.wait_for_timeout(400)
    print('R:',tag,'preview1',pg.inner_text('#atrPv').replace('\n',' '))
    f=(__import__('datetime').date.today()-__import__('datetime').timedelta(days=20)).isoformat()
    pg.fill('#axbD',f);pg.fill('#axbD2',__import__('datetime').date.today().isoformat());pg.dispatch_event('#axbD','change');pg.wait_for_timeout(300)
    print('R:',tag,'preview range',pg.inner_text('#atrPv').replace('\n',' '))
    pg.click('button[onclick="atrAll(0)"]');pg.wait_for_timeout(200);print('R:',tag,'none',pg.inner_text('#atrPv').replace('\n',' '))
    pg.locator('#modalBody .axb').nth(1).check();pg.dispatch_event('#modalBody .axb >> nth=1','change');pg.wait_for_timeout(200)
    n0=pg.evaluate("DB.attendance.length");pg.fill('#axbI','09:30');pg.fill('#axbO','18:00');pg.click('button[onclick="axBulkDo()"]');pg.wait_for_timeout(600)
    n1=pg.evaluate("DB.attendance.length");print('R:',tag,'added',n1-n0,'undo saved',pg.evaluate("JSON.parse(localStorage.getItem('ss_atq_bulk')).ids.length"))
    pg.evaluate("axBulk()");pg.wait_for_timeout(400);print('R:',tag,'undo row',pg.locator('.atr-ul').count())
    pg.click('button[onclick="atrUndo()"]');pg.wait_for_timeout(300);pg.click('#cfOk');pg.wait_for_timeout(600)
    print('R:',tag,'after undo',pg.evaluate("DB.attendance.length")-n0,'(want 0)')
    pg.evaluate("axRules()");pg.wait_for_timeout(400)
    print('R:',tag,'rules extra',pg.locator('.atr-ru').count(),pg.inner_text('#atrRp'),pg.inner_text('.atr-ru .tly-note')[:70])
    pg.fill('#atrG','25');pg.fill('#atrE','09:30');pg.click('button[onclick="axRulesSave()"]');pg.wait_for_timeout(500)
    print('R:',tag,'saved',pg.evaluate("[DB.settings.expectedCheckIn,DB.settings.lateGraceMinutes]"))
    pg.evaluate("DB.settings.expectedCheckIn='09:00';DB.settings.lateGraceMinutes=15;save(KEYS.settings,DB.settings)")
    pg.evaluate("axBulk()");pg.wait_for_timeout(400);pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())");pg.screenshot(path=f'/tmp/s35_{tag}.png')
    pg.evaluate("closeModal();axReport()");pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/s35_{tag}_r.png')
    print('R:',tag,'ovf',pg.evaluate("document.documentElement.scrollWidth>innerWidth+2"),'errs',errs);ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch();run(1366,900,'d',False);run(390,800,'m',False);run(390,800,'en',True)
