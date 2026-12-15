"""Check the offline planning sheet against the dated prices in docs/models.md."""

import re
from decimal import Decimal
from browser import ROOT, SHOTS, launch, sync_playwright

with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport={"width": 1024, "height": 850})
    page.set_default_timeout(5000)
    api = []
    page.on("request", lambda r: api.append(r.url))
    page.context.set_offline(True)
    page.set_content((ROOT / "docs/model-costs.html").read_text())
    assert page.locator("tbody tr").count() == 9
    prices = {}
    for line in (ROOT / "docs/models.md").read_text().splitlines():
        if "openrouter.ai/api/v1/models/" not in line:
            continue
        name = re.search(r"models/(.+?)/endpoints", line)[1]
        price = [Decimal(x) for x in re.findall(r"\$([\d.]+)", line)]
        assert len(price) == 3
        prices[name] = price
    assert len(prices) == 9

    def check(n, inp, out):
        totals = []
        for row in page.locator("tbody tr").all():
            name = row.locator("small").inner_text()
            values = [
                Decimal(v.replace("$", "").replace(",", ""))
                for v in row.locator("td").all_inner_texts()[1:]
            ]
            a, b, c = prices[name]
            expected = n * (inp * a + out * b) / 1000000
            if (n, inp, out) == (1000, 1000, 200):
                assert c == expected
            assert values == [a, b, expected], (name, values, expected)
            totals.append(expected)
        assert len(totals) == 9 and totals == sorted(totals)

    check(1000, 1000, 200)
    assert "Solar Mini 4.5" in page.locator("tr.best").inner_text()
    page.screenshot(path=SHOTS / "model-costs.png", full_page=True)
    for n, inp, out in [(1, 1000, 200), (1000000, 100000, 1400), (100, 100, 700)]:
        for field, value in zip("nio", (n, inp, out)):
            page.fill("#" + field, str(value))
        check(n, inp, out)
    assert "Mistral" in page.locator("tr.best").inner_text()
    page.fill("#n", "-1")
    assert not page.locator("tbody tr").count()
    page.click("button")
    page.wait_for_selector("tbody tr")
    check(1000, 1000, 200)
    for width in [320, 390, 768]:
        page.set_viewport_size({"width": width, "height": 844})
        assert page.evaluate("document.body.scrollWidth<=innerWidth"), width
        if width == 390:
            page.screenshot(path=SHOTS / "model-costs-mobile.png", full_page=True)
    assert not api, api
    print(
        "PASS model estimates, reranking, bounds, reset and smaller screens without HTTP"
    )
    browser.close()
