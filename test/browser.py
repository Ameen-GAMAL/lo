"""Functional checks on a fresh loopback server. No external accounts or credentials."""

from pathlib import Path
import os, socket, subprocess, shutil, time, urllib.request, json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = Path(os.environ.get("LO_SHOTS", "/tmp/lo-shots"))
SHOTS.mkdir(parents=True, exist_ok=True)


def server():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    proc = subprocess.Popen(
        ["node", "server.js"],
        cwd=ROOT,
        env={
            **os.environ,
            "HOST": "127.0.0.1",
            "PORT": str(port),
            "OPENROUTER_API_KEY": "",
            "OPENROUTER_MODEL": "",
        },
    )
    for _ in range(100):
        try:
            urllib.request.urlopen(url, timeout=1).close()
            return proc, url
        except OSError:
            time.sleep(0.1)
    proc.terminate()
    raise RuntimeError("server startup")


def launch(pw):
    path = (
        os.environ.get("CHROMIUM")
        or shutil.which("chromium")
        or shutil.which("google-chrome")
    )
    return pw.chromium.launch(executable_path=path)


class UI:
    def __init__(self, b, url, w=1366, h=768, reduced=False, open_page=True):
        self.url = url
        self.p = p = b.new_page(
            viewport={"width": w, "height": h},
            reduced_motion="reduce" if reduced else "no-preference",
        )
        self.errors = []
        self.requests = []
        p.set_default_timeout(6500)
        p.on("pageerror", lambda err: self.errors.append(str(err)))
        p.on("request", lambda req: self.requests.append(req.url))
        if open_page:
            self.open()

    def open(self):
        self.p.goto(self.url)
        self.p.evaluate("document.fonts.ready")
        self.p.wait_for_selector("h1")

    def click(self, *names):
        for name in names:
            self.p.locator(
                f'dialog[open] [data-act="{name}"]'
                if self.p.locator("dialog[open]").count()
                else f'#app [data-act="{name}"]'
            ).first.click()
            assert not self.errors, self.errors
            assert "undefined" not in self.p.locator("body").inner_text(), name

    def values(self, a, b):
        amounts = self.p.locator("#app .amount strong").all_inner_texts()
        assert amounts == ["KD " + str(v).replace("-", "−") for v in (a, b)], amounts

    def close(self):
        assert not self.errors, self.errors
        assert all(x.startswith(self.url) for x in self.requests), self.requests
        self.p.close()

    def shot(self, name, full=False):
        self.p.evaluate("document.fonts.ready")
        self.p.screenshot(
            path=str(SHOTS / (name + ".png")), full_page=full, animations="disabled"
        )

    def text(self, selector="body"):
        return self.p.locator(selector).first.inner_text()

    def fits(self):
        issues = self.p.evaluate(
            """()=>[...document.querySelectorAll('body,dialog[open],.panel,.amount,.amount strong,.legend,.titleline,.pair,.body,.switch,.bar,.hero,.daybar,.graph,.rule,.context,.footer,.ledger,button')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth,e.innerText.slice(0,40)])"""
        )
        assert not issues, issues

    def fill(self, name, value):
        self.p.locator(f'[name="{name}"]').fill(value)


def chalet(b, url):
    u = UI(b, url)
    c = u.click
    p = u.p
    u.values(-20, 30)
    u.fits()
    assert "Friday" in u.text(".daybar") and u.text(".endpoints").count("KD 100") == 2
    u.shot("opening")
    markers = p.locator(".sparkline circle")
    assert markers.count() == 2
    friday = markers.first.get_attribute("cx")
    for shortcut, target in [
        ("flow", ".graph"),
        ("commitments", "#terms"),
        ("whatIf", "#note"),
    ]:
        c(shortcut)
        assert p.locator("dialog " + target).is_visible()
        c("close")
        u.values(-20, 30)
    g = p.locator("#app .graph")
    g.hover()
    tooltip = g.locator(".tooltip")
    assert "KD 80" in tooltip.inner_text() and "KD 130" in tooltip.inner_text()
    u.values(-20, 30)
    g.focus()
    p.keyboard.press("Escape")
    assert tooltip.is_hidden()
    p.keyboard.press("ArrowLeft")
    u.values(80, 130)
    assert float(markers.first.get_attribute("cx")) < float(friday)
    assert g.evaluate("el=>document.activeElement===el")
    c("ledger")
    assert u.text("dialog").count("−120") == 4, u.text("dialog")
    p.keyboard.press("Escape")
    c("next", "late-1")
    u.values(-50, 30)
    c("late-2")
    u.values(-80, -20)
    assert "KD 50" in u.text(".tip")
    u.shot("stress")
    c("summary")
    assert "KD 30" in u.text(".proposal")
    p.locator(".proposal summary").click()
    assert p.locator(".proposal tbody tr").count() == 7
    assert "KD 30" in u.text(".proposal tbody tr:nth-child(5)")
    p.locator(".stressTable summary").click()
    assert p.locator(".stressTable tbody tr").count() == 3
    assert "KD 50" in u.text(".stressTable tbody tr:nth-child(3)")
    c("try-1")
    u.values(-50, 30)
    c("undo", "summary", "event-4")
    assert "Course fee" in u.text(".ledger")
    c("close")
    c("draft")
    draft = p.locator("#draft").input_value()
    assert all(
        x in draft
        for x in ["four", "KD 50", "KD 30", "KD 20", "Saturday", "Sunday", "in full"]
    )
    assert not any(
        x in draft for x in ["230", "balance", "fee", "course", "books", "100"]
    )
    p.context.grant_permissions(["clipboard-read", "clipboard-write"])
    c("copy")
    assert p.evaluate("navigator.clipboard.readText()") == draft
    p.evaluate(
        "Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})"
    )
    c("copy")
    assert "blocked" in u.text("#copyStatus")
    assert p.locator("#draft").evaluate("el=>el.selectionEnd-el.selectionStart") == len(
        draft
    )
    c("close", "late-1", "books")
    u.values(-75, 5)
    c("late-0")
    u.values(-45, 30)
    assert "KD 15" in u.text(".tip")
    c("undo")
    u.values(-75, 5)
    c("reset", "profile", "faisal")
    u.values(45, 45)
    assert "KD 165" in u.text(".endpoints")
    c("profile", "mariam", "range-30")
    assert "KD 220" in u.text(".endpoints")
    c("range-90")
    assert "KD 260" in u.text(".endpoints")
    c("range-365")
    assert "KD 440" in u.text(".endpoints")
    u.shot("year")
    g.press("End")
    assert "13 Dec" in u.text(".daybar")
    c("expand")
    p.locator("dialog .graph").press("Home")
    assert "14 Dec" in u.text("dialog .daybar")
    c("close", "summary")
    p.fill("#inspect", "2027-01-18")
    assert "18 Jan" in u.text("dialog .daybar")
    c("close", "reset", "summary")
    assert "Funding gap" in u.text("dialog") and "KD 50" in u.text("dialog")
    c("close")
    u.close()
    print(
        "PASS chalet, chart, ledger, controls, clipboard, undo, profiles, windows",
        flush=True,
    )


def review(b, url):
    u = UI(b, url)
    p = u.p
    c = u.click
    c("note", "eg-0", "read")
    u.values(-20, 30)
    assert (
        u.text("blockquote")
        == "أنا بحوّل حصتي السبت مو الأربعاء، والباجي بيحوّلون الأربعاء."
    )
    u.shot("review")
    c("close")
    u.values(-20, 30)
    c("note")
    p.fill("#note", "يمكن أحوّل بعد الراتب.")
    c("read")
    assert "exact date" in u.text("dialog")
    p.fill("#note", "otp 123456")
    c("read")
    assert "credentials" in u.text("dialog")
    c("eg-0", "read", "apply")
    u.values(-50, 30)
    assert "Minimum verified" in u.text(".record")
    c("lang")
    assert "Minimum" not in u.text(".record")
    c("lang")
    c("note", "eg-1", "read", "apply")
    u.values(-80, -20)
    assert "earlier" in u.text(".record")
    c("note", "eg-3", "read", "apply")
    u.values(-20, 30)
    c("note", "eg-2", "read", "apply")
    u.values(55, 130)
    c("next")
    u.values(-45, 30)
    c("books")
    assert "already included" in u.text(".notice")
    u.values(-45, 30)
    c("note", "eg-2", "read")
    assert "already included" in u.text("dialog")
    c("close", "reset", "note", "eg-4", "read")
    assert "January" in u.text("dialog")
    c("apply")
    u.values(-28, 30)
    c("reset", "note")
    p.fill("#note", "I need KD 12.500 for petrol on Thursday.")
    c("read", "apply", "next")
    u.values("-32.5", 30)
    assert not any("/api/read" in x for x in u.requests)
    u.close()
    print(
        "PASS offline review, clarification, cancellation, monthly and mixed notes",
        flush=True,
    )


def importing(b, url):
    u = UI(b, url)
    p = u.p
    c = u.click
    c("late-1", "create")
    with p.expect_download() as down:
        p.locator("a[download]").first.click()
    assert (
        Path(down.value.path()).read_bytes()
        == (ROOT / "public/samples/mariam.csv").read_bytes()
    )
    c("import")
    p.set_input_files(
        "#csv",
        dict(
            name="bad.csv",
            mimeType="text/csv",
            buffer=b"date,label,amount_kd\n2026-02-30,Opening,11",
        ),
    )
    p.wait_for_selector("#fileError:not(:empty)")
    assert "Row 2" in u.text("#fileError")
    u.values(-50, 30)
    for rows, message in [
        ("2026-09-01,Opening,1.0001", "three decimal places"),
        ("2026-09-01,Opening,20\n2026-09-02,Fee,-2\n2026-09-02,fee,-2", "Row 4"),
    ]:
        p.set_input_files(
            "#csv",
            dict(
                name="bad.csv",
                mimeType="text/csv",
                buffer=("date,label,amount_kd\n" + rows).encode(),
            ),
        )
        p.locator("#fileError").filter(has_text=message).wait_for()
        assert "undefined" not in u.text("#fileError")
        u.values(-50, 30)
    p.set_input_files("#csv", ROOT / "public/samples/mariam.csv")
    p.wait_for_selector("#terms")
    assert "KD 230" in u.text("dialog")
    assert p.input_value("[name=r1value]") == ""
    u.shot("import")
    c("save")
    assert "Enter" in u.text("#formError")
    u.fill("r1value", "١٢٠")
    c("save")
    u.values(-20, 30)
    c("range-30")
    assert "KD 220" in u.text(".endpoints")
    c("assumptions")
    u.fill("r1to", "2027-01-20")
    assert "20 January 2027" in u.text('[data-rule="r1"] .hint')
    c("save")
    assert "KD 100" in u.text(".endpoints")
    c("range-7", "assumptions")
    u.fill("opening", "229.999")
    c("save")
    u.values("-20.001", "30.004")
    c("assumptions")
    u.fill("r0value", "35")
    c("save")
    u.values("44.999", "44.999")
    c("reset", "assumptions")
    p.locator("summary").filter(has_text="Chalet").click()
    p.select_option("[name=late]", "1")
    p.select_option("[name=lateDay]", "4")
    u.fill("deposit", "-1")
    c("save")
    assert u.text("#formError")
    u.fill("deposit", "120")
    u.fill("advance", "181")
    c("save")
    assert u.text("#formError")
    u.fill("advance", "60")
    c("save")
    u.values(-50, 30)
    assert "Close KD −20" in u.text(".amount.bad") and "Close KD 60" in u.text(
        ".amount.good"
    )
    c("reset", "assumptions")
    p.locator("summary").filter(has_text="Add monthly").click()
    p.select_option("[name=kind]", "income")
    u.fill("addvalue", "120")
    u.fill("addday", "25")
    c("save")
    assert "already included" in u.text("#formError")
    u.values(-20, 30)
    p.select_option("[name=kind]", "cost")
    u.fill("addvalue", "7")
    u.fill("addday", "2e1")
    c("save")
    assert "date" in u.text("#formError")
    u.fill("addday", "31")
    c("save")
    assert "shorter" in u.text("#formError")
    p.check("[name=clamp]")
    c("save", "range-90")
    assert "KD 239" in u.text(".endpoints"), u.text(".endpoints")
    c("reset", "assumptions")
    p.locator("summary").filter(has_text="One-time").click()
    u.fill("expense", "25")
    c("save")
    u.values(-45, 30)
    c("assumptions")
    p.check("[name=remove0]")
    c("save")
    u.values(-20, 30)
    assert not any("/api/clarify" in x for x in u.requests)
    u.close()
    print(
        "PASS downloads, invalid and valid imports, evidence, edit, delay, month end, one-off",
        flush=True,
    )


def secondary(b, url):
    u = UI(b, url)
    c = u.click
    p = u.p
    c("late-1", "purchase")
    u.values(20, 270)
    u.shot("phone")
    assert u.text(".endpoints").count("KD 220") == 2
    c("draft")
    assert "19 December" in p.input_value("#draft")
    c("close", "phoneEdit")
    u.fill("price", "400")
    c("savePhone")
    assert "No tested date" in u.text(".tip")
    c("note", "eg-1", "read", "apply")
    assert "Later date tested" in u.text(".record") and "KD 190" in u.text(".hero")
    c("undo", "ledger", "close", "chalet")
    u.values(-50, 30)
    c("backtest")
    assert "June hidden" in u.text("body") and "19th" not in u.text("body")
    u.shot("forecast")
    c("reveal")
    assert "KD 24" in u.text(".results") and "KD 10" in u.text(".results")
    u.shot("replay")
    c("next", "prev", "hideJune", "twin")
    u.values(-50, 30)
    for path in [("bank",), ("create", "bank")]:
        c(*path)
        assert "No bank is connected" in u.text("dialog")
        c("bankNext")
        assert "read-only" in u.text("dialog")
        c("bankNext", "bankNext")
        assert "227.5" in u.text("dialog")
        assert not p.locator("dialog input").count()
        c("disconnect", "close")
        u.values(-50, 30)
    u.close()
    print("PASS independent phone, backtest, bank preview from both links", flush=True)


def run():
    proc, url = server()
    try:
        with sync_playwright() as pw:
            b = launch(pw)
            for test in [chalet, review, importing, secondary]:
                test(b, url)
            b.close()
    finally:
        proc.terminate()
        proc.wait()


if __name__ == "__main__":
    run()
