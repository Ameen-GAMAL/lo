from browser import *


def layouts(b, url):
    u = UI(b, url, 390, 844, True)
    p = u.p
    c = u.click
    issues = []
    for lang in ["en", "ar"]:
        if lang == "ar":
            c("lang")
        for width, height in [
            (320, 740),
            (360, 800),
            (390, 844),
            (430, 900),
            (720, 920),
            (768, 1024),
            (1001, 768),
            (1024, 768),
            (1180, 768),
            (1366, 768),
            (1440, 900),
        ]:
            p.set_viewport_size(dict(width=width, height=height))
            p.evaluate(
                "new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))"
            )
            if width in [390, 1366, 768]:
                u.shot(f"layout-{lang}-{width}", True)
            assert p.locator("nav [data-act=flow]").is_visible() == (width > 960)
            assert p.locator(".footer [data-act=create]").count() == (width <= 960)
            assert p.locator("[data-act=purchase]").is_visible()
            try:
                u.fits()
            except AssertionError as e:
                issues.append((lang, width, str(e)))
            if width in (390, 1366):
                box = p.locator(".amounts").bounding_box()
                assert box["y"] + box["height"] < height, box
                close = p.locator(".endpoints").bounding_box()
                assert close["y"] + close["height"] < height, close
                assert p.locator(".dayInfo .endpoints").count() == (width == 390)
                assert p.locator(".selection").is_visible() == (width == 390)
                assert p.locator(".amount strong").evaluate_all(
                    "els => Math.abs(els[0].getBoundingClientRect().top - els[1].getBoundingClientRect().top) < 1"
                )
        assert p.get_attribute("html", "dir") == ("ltr" if lang == "en" else "rtl")
        assert (
            p.locator(".curve").first.evaluate("el=>getComputedStyle(el).animationName")
            == "none"
        )
        p.set_viewport_size(dict(width=390, height=844))
        c("late-2")
        for page in [
            "draft",
            "assumptions",
            "summary",
            "create",
            "bank",
            "expand",
            "note",
        ]:
            c(page)
            u.shot(f"{page}-{lang}-390")
            try:
                u.fits()
            except AssertionError as e:
                issues.append((lang, page, str(e)))
            c("close")
        c("reset", "purchase")
        u.shot("purchase-" + lang, True)
        u.fits()
        c("chalet", "backtest", "reveal")
        u.shot("june-" + lang, True)
        u.fits()
        c("twin", "reset")
    c("note", "eg-0", "read", "apply", "late-2", "draft")
    draft = p.input_value("#draft")
    assert "٥٠" in draft and "٢٠" in draft and "السبت" in draft
    c("close", "lang")
    u.values(-80, -20)
    c("lang", "reset")
    assert p.get_attribute("html", "lang") == "ar"
    c("create", "import")
    p.set_input_files("#csv", ROOT / "public/samples/faisal.csv")
    p.wait_for_selector("#terms")
    u.shot("ar-upload")
    u.fill("r1value", "٦٠")
    c("save", "lang")
    u.values(45, 45)
    u.close()
    assert not issues, issues
    print("PASS RTL, sign, reduced motion, keyboard-ready layouts and phone flows")


if __name__ == "__main__":
    proc, url = server()
    try:
        with sync_playwright() as pw:
            layouts(launch(pw), url)
    finally:
        proc.terminate()
        proc.wait()
