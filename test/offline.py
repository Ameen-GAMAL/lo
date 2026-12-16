from browser import *
import sys


def check(b, direct=False):
    path = (ROOT / "dist/LO-offline.html").as_uri()
    u = UI(b, path, open_page=False)
    p = u.p
    # WebKit's simulated offline switch also disables reading local files.
    # Deny every HTTP(S) request there and assert that none were attempted.
    p.route("http://**", lambda route: route.abort())
    p.route("https://**", lambda route: route.abort())
    if not direct or b.browser_type.name != "webkit":
        p.context.set_offline(True)
    if direct:
        u.open()
    else:
        p.set_content((ROOT / "dist/LO-offline.html").read_text())
    p.wait_for_selector("h1")
    if p.locator(".welcome").count():
        u.click("company", "case-hire")
        p.click("#companyAsk [type=submit]")
        u.click("smartShock")
        assert "KD 4,800" in u.text(".sweepReport")
        u.click("exitCompany")
        u.click("generate")
        p.click('#buildTwin button[type="submit"]')
        u.click("suggest-0")
        p.click('#askTwin button[type="submit"]')
        assert "KD 100" in u.text(".decisionImpact")
        u.click("close", "goOverview")
    if p.locator(".homeHead").count():
        u.click("idea-monthly", "planSave")
        assert "KD 235" in u.text(".totals")
        u.click("twin")
    u.values(-20, 30)
    u.click("note", "eg-0", "read", "apply")
    u.values(-50, 30)
    u.click("backtest", "reveal")
    assert "KD 24" in u.text(".results")
    u.click("twin", "create")
    with p.expect_download() as down:
        p.locator("a[download]").first.click()
    assert (
        Path(down.value.path()).read_bytes()
        == (ROOT / "public/samples/mariam.csv").read_bytes()
    )
    u.click("import")
    p.set_input_files("#csv", ROOT / "public/samples/faisal.csv")
    p.wait_for_selector("#terms")
    p.check("[name=r1skip]")
    u.click("save")
    u.values(45, 45)
    u.click("lang", "reset", "draft")
    assert "التأمين" in p.input_value("#draft")
    assert not [x for x in u.requests if x.startswith("http")], u.requests
    assert not u.errors, u.errors
    print(
        "PASS fresh offline launch, note, replay, download, import and Arabic draft without HTTP"
    )


if __name__ == "__main__":
    with sync_playwright() as pw:
        if "--firefox" in sys.argv:
            check(pw.firefox.launch(), direct=True)
        elif "--webkit" in sys.argv:
            check(
                pw.webkit.launch(executable_path=os.environ.get("WEBKIT")), direct=True
            )
        else:
            check(launch(pw))
