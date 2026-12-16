"""Offline browser integration tests. All model routes are intercepted."""
from browser import *
cases=[
('company','en','Can we hire 3 engineers?', 'hire',{'engineering':'3','engineeringPay':'1500'}),
('personal','ar','هل أقدر أشتري لابتوب الخميس؟','expense',{'date':'2026-12-17','amount':'150'}),
('company','ar','نبي نصرف ٨٠٠٠ د.ك على حملة تسويقية في مارس','custom',{'upfrontCost':'8000','startMonth':'3','compareMonth':'6'}),
('personal','en','Could I add a KD 8 monthly subscription starting 2026-12-18?', 'cost',{'amount':'8','date':'2026-12-18'})
]
def run_case(b,url,case):
    track,lang,note,kind,fields=case
    company=track=='company'
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    def route(r):
        body=r.request.post_data_json
        calls.append(body)
        assert len(calls)<=2
        obj=dict(revision=body['revision'])
        if len(calls)==1:
            obj.update(kind=kind,fields={k:v for k,v in fields.items() if v in note},focus='confirm' if kind=='custom' else 'engineeringPay' if company else 'amount',question='What is your estimate?' if lang=='en' else 'كم المبلغ؟')
        else:
            assert 'note' not in body
            obj.update(operation='late' if company else 'delay',explanation='Cash timing matters before payroll.' if lang=='en' else 'موعد الدفع يؤثر على السيولة.')
        r.fulfill(json=obj)
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    p.route('**/api/agent-*',route)
    p.goto(url)
    c=u.click
    if lang=='ar': c('lang')
    if company: c('company')
    else:
        c('generate')
        p.click('#buildTwin button[type=submit]')
    form='#companyAsk' if company else '#askTwin'
    p.wait_for_selector(form+' .primary .spark')
    p.fill('#companyQuestion' if company else '#firstDecision',note)
    p.click(form+' [type=submit]')
    p.wait_for_selector('.agentAsk, main p.amber')
    if not p.locator('.agentAsk').count():
        raise AssertionError(('read failed',track,lang,u.errors))
    actual=p.input_value('#companyKind' if company else '#personalReview [name=kind]')
    if actual!=kind:
        raise AssertionError(actual)
    for key,val in fields.items():
        el=p.locator('main [name="'+key+'"]')
        if el.evaluate('e=>e.tagName')=='SELECT':el.select_option(val)
        else:el.fill(val)
    p.click('main [type=submit]')
    p.wait_for_selector('.agentReply, .agentFallback, #companyError:not(:empty), #agentError:not(:empty)')
    if p.locator('.agentReply').count():
        print('PASS agent stub',track,lang,flush=True)
        assert len(calls)==2
        u.fits()
        if not company:
            c('agentLater' if kind=='expense' else 'agentApply')
            p.wait_for_selector('.planNotes')
            if kind=='expense':
                assert "26 ديسمبر" in u.text('.planNotes')
    else:
        raise AssertionError(('no explanation',len(calls),u.errors))
    assert not u.errors,u.errors
    p.close()
def local_review(b,url,offline):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5000)
    calls=[]
    def reject(r):
        calls.append(r.request.url)
        r.fulfill(status=502,json={'error':'provider'})
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':not offline}))
    p.route('**/api/agent-*',reject)
    p.goto(url)
    if offline: u.click('lang')
    u.click('generate')
    p.click('#buildTwin button[type=submit]')
    p.fill('#firstDecision',cases[1 if offline else 3][2])
    p.click('#askTwin [type=submit]')
    p.wait_for_selector('#personalReview')
    assert p.input_value('[name=date]')==('2026-12-17' if offline else '2026-12-18')
    if offline:
        assert p.input_value('[name=amount]')==''
        p.fill('[name=amount]','150')
    else:
        assert p.input_value('[name=amount]')=='8'
        assert p.input_value('[name=kind]')=='cost'
    p.click('#personalReview [type=submit]')
    p.wait_for_selector('.agentValues')
    assert len(calls)==(0 if offline else 1)
    assert not u.errors,u.errors
    u.fits()
    p.close()
    print('PASS local review', 'offline' if offline else 'after 502',flush=True)

if __name__=='__main__':
    proc,url=server()
    try:
        with sync_playwright() as pw:
            b=launch(pw)
            for case in cases:
                run_case(b,url+'/',case)
            for offline in [True,False]:
                local_review(b,url+'/',offline)
            b.close()
    finally:
        proc.terminate()
        proc.wait()
