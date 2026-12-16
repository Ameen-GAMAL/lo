"""First visit, local profile lifecycle and six decision tours. No paid requests."""
from browser import launch, server, sync_playwright


def run(b, url):
    p = b.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    p.set_default_timeout(4500)
    errors, calls = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: calls.append(r.url) if r.method == 'POST' else None)
    # Even when AI is configured, a tour or saved shortcut must not call it.
    p.route("**/api/mode", lambda route: route.fulfill(json={"configured": True}))
    p.goto(url)

    def click(action):
        p.click(f'[data-act="{action}"]')

    def fits():
        for width in (320, 390, 768, 1280):
            p.set_viewport_size({"width": width, "height": 844})
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, p.inner_text("h1"))
        p.set_viewport_size({"width": 390, "height": 844})

    def home(name):
        p.wait_for_selector(".loStats")
        assert name == p.inner_text("h1")
        fits()

    def save(name):
        click("saveSetup")
        p.fill("[name=nickname]", name)
        p.click("#saveProfile button[type=submit]")
        p.reload()
        home(name)

    def finish_company():
        p.click("#companyForm button[type=submit]")

    p.wait_for_selector(".welcome")
    assert "history · budget · purchase test" in p.inner_text('[data-act="generate"] .pathFlow')
    assert "starting cash · company decision · reserve result" in p.inner_text('[data-act="company"] .pathFlow')
    fits()
    p.goto(url + "/#tour")
    p.wait_for_selector('[data-act="tourBusiness"]')
    click("leaveSpace")
    assert "#" not in p.url
    click("tour")
    for choice in ("laptop", "trip", "headphones"):
        click("pick-" + choice)
        click("demoNext")
        click("demoNext")
        p.wait_for_selector(".quickCompare")
        click("again")
    click("tourBusiness")
    assert "Pick" in p.inner_text(".quickSteps [aria-current=step]")
    assert "Company baseline" in p.inner_text(".budget .quickCardHead")
    click("lang")
    assert "اختيار" in p.inner_text(".quickSteps [aria-current=step]")
    click("lang")
    cases = [("software", "12,000", "33,800"), ("branch", "7,500", "28,500"), ("hire", "11,000", "21,800")]
    for kind, first, second in cases:
        click("tourOption-" + kind)
        click("demoNext")
        assert first in p.inner_text(".tourReport strong")
        assert "Current plan" in p.inner_text(".tourReport .quickCardHead")
        click("demoNext")
        assert second in p.inner_text(".tourReport strong")
        assert "Alternative plan" in p.inner_text(".tourReport .quickCardHead")
        fits()
        if kind != "hire":
            click("again")
    click("demoNext")
    p.wait_for_selector(".report")
    click("exitCompany")
    p.reload()
    p.wait_for_selector(".welcome")

    click("generate")
    click("story-salary")
    p.click("#buildTwin button[type=submit]")
    p.fill("#firstDecision", "Private trial draft")
    save("Personal")
    assert "Private trial draft" not in p.evaluate("localStorage.getItem('lo.profiles.v1')")
    assert "KD 740" in p.inner_text(".loSummary")
    assert "KD 340" in p.inner_text(".loWatch")
    click("savedCase-1")
    assert "gym" in p.input_value("#firstDecision")
    click("goOverview")
    click("leaveSpace")
    home("Personal")
    click("editSaved")
    p.fill('[name="reserve"]', "400")
    p.click("#buildTwin button[type=submit]")
    p.click("#saveProfile button[type=submit]")
    assert "KD 60 below reserve" in p.inner_text(".loRisk")

    click("browse")
    click("setupCompany")
    p.fill('[name="opening"]', "62500")
    finish_company()
    save("Safa Financial Services")
    assert "62,500" in p.inner_text(".loStats")
    assert "35,500" in p.inner_text(".loWatch")
    p.click(".loSchedule summary")
    assert p.locator(".loSchedule tbody tr").count() == 6
    click("editSaved")
    p.fill('[name="opening"]', "21000")
    finish_company()
    p.click("#saveProfile button[type=submit]")
    assert "−6,000" in p.inner_text(".loRisk")
    click("lang")
    p.reload()
    home("Safa Financial Services")
    assert p.get_attribute("html", "dir") == "rtl"
    click("savedCase-0")
    assert p.input_value("#companyQuestion")
    click("toggleHistory")
    assert "2026" not in p.inner_text("#companyData")
    click("profileHome")
    click("switchSaved")
    home("Personal")
    click("browse")
    click("tour")
    click("tourBusiness")
    click("tourOption-branch")
    click("demoNext")
    click("demoNext")
    fits()
    click("leaveSpace")
    p.reload()
    home("Personal")
    assert "60" in p.inner_text(".loRisk")
    p.on("dialog", lambda d: d.accept())
    click("forget")
    home("Safa Financial Services")
    click("forget")
    p.reload()
    p.wait_for_selector(".welcome")
    assert p.evaluate("localStorage.getItem('lo.profiles.v1')") is None
    p.evaluate("localStorage.setItem('lo.profiles.v1','corrupt')")
    p.reload()
    p.wait_for_selector(".welcome")
    assert not calls, calls
    assert not errors, errors
    print("PASS tours, both profiles, edits, cash lows, isolation, responsive RTL and removal")
    p.close()


if __name__ == "__main__":
    proc, url = server()
    try:
        with sync_playwright() as pw:
            browser = launch(pw)
            run(browser, url)
            browser.close()
    finally:
        proc.terminate()
        proc.wait()
