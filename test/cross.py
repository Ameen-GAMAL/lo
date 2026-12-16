"""Optional extra browser engines. Install Playwright Firefox and WebKit first."""

from browser import UI, server, sync_playwright, review, importing, secondary
from offline import check as offline
import sys
import os


def dashboard(b, url, engine):
    u = UI(b, url, 1366, 768, True)
    u.values(-20, 30)
    u.fits()
    u.shot(engine + "-projector")
    g = u.p.locator("#app .graph")
    g.focus()
    g.press("ArrowLeft")
    u.values(80, 130)
    u.click("ledger")
    assert "Remaining rent" in u.text("dialog")
    u.p.keyboard.press("Escape")
    u.click("next", "late-2", "summary")
    assert "KD 30" in u.text(".proposal")
    u.click("close", "lang")
    u.p.set_viewport_size({"width": 390, "height": 844})
    u.p.wait_for_selector("html[dir=rtl] .graph svg")
    u.p.evaluate(
        "new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))"
    )
    u.fits()
    assert u.p.locator(".graph .monthday").all_text_contents() == [
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "20",
    ]
    assert u.p.locator(".graph .weekday").nth(4).text_content() == "الجمعة"
    u.shot(engine + "-arabic", True)
    u.click("draft")
    assert "50" in u.p.input_value("#draft") and "20" in u.p.input_value("#draft")
    u.click("close", "reset")
    u.fits()
    u.click("lang")
    u.values(-20, 30)
    u.close()


def run():
    proc, url = server()
    try:
        with sync_playwright() as pw:
            for engine in sys.argv[1:] or ("firefox", "webkit"):
                b = getattr(pw, engine).launch(
                    executable_path=os.environ.get(engine.upper())
                )
                print(engine, b.version, flush=True)
                try:
                    dashboard(b, url, engine)
                    for test in (review, importing, secondary):
                        test(b, url)
                    offline(b, direct=True)
                finally:
                    b.close()
    finally:
        proc.terminate()
        proc.wait()


if __name__ == "__main__":
    run()
