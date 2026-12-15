"""Paced UI rehearsal. The extended run injects a failed AI read with a browser stub."""

from browser import *
from time import monotonic


def perform(b, url, extended):
    u = UI(b, url, open_page=False)
    p = u.p
    c = u.click
    if extended:
        p.route("**/api/mode", lambda route: route.fulfill(json={"configured": True}))
        p.route(
            "**/api/read",
            lambda route: route.fulfill(status=502, json={"error": "provider"}),
        )
    u.open()
    if extended:
        p.wait_for_selector('.mode:has-text("configured")')
    start = monotonic()

    def cue(secs, text):
        elapsed = monotonic() - start
        if secs > elapsed:
            p.wait_for_timeout(int((secs - elapsed) * 1000))
        print(round(monotonic() - start, 1), text, flush=True)

    cue(0, "extended + injected provider failure" if extended else "core offline")
    u.values(-20, 30)
    cue(12, "Thursday")
    c("prev")
    u.values(80, 130)
    cue(18, "Ledger")
    c("ledger")
    assert "Remaining rent" in u.text("dialog")
    cue(26, "Friday")
    c("close", "next")
    cue(30, "History")
    c("assumptions")
    assert "Evidence" in u.text("dialog")
    cue(41, "Faisal")
    c("close", "profile", "faisal")
    u.values(45, 45)
    cue(51, "Mariam")
    c("profile", "mariam")
    cue(55, "Kuwaiti message")
    c("note", "eg-0")
    cue(62, "Review")
    c("read")
    if extended:
        assert "unavailable" in u.text("dialog")
        cue(70, "Offline retry")
        c("readLocal")
    assert "Saturday" in u.text("dialog")
    cue(79, "Apply once")
    c("apply")
    u.values(-50, 30)
    cue(90, "Second delay")
    c("late-2")
    u.values(-80, -20)
    cue(104, "Proposed request")
    c("draft")
    assert "KD 50" in p.input_value("#draft")
    cue(121, "Close private draft")
    c("close")
    cue(125, "Forecast")
    c("backtest")
    assert "June hidden" in u.text("body")
    cue(138, "Reveal")
    c("reveal")
    assert "KD 24" in u.text(".results")
    cue(157, "Arabic")
    c("lang")
    cue(165, "Future preview")
    c("bank", "bankNext")
    cue(173, "Sample refresh")
    c("bankNext", "bankNext")
    cue(181, "Disconnect")
    c("disconnect", "close", "twin")
    if extended:
        cue(190, "Switch and load sample")
        c("lang", "create", "import")
        p.set_input_files("#csv", ROOT / "public/samples/mariam.csv")
        p.wait_for_selector("#terms")
        cue(206, "Confirm assumption")
        u.fill("r1value", "120")
        c("save")
        cue(217, "Books")
        c("books")
        u.values(-45, 30)
        cue(229, "Annual projection")
        c("range-365")
        assert "KD 415" in u.text(".endpoints")
        cue(244, "Separate purchase")
        c("purchase")
        u.values(20, 270)
        cue(257, "Check timing")
        c("draft")
        assert "19 December" in p.input_value("#draft")
        cue(269, "Return")
        c("close", "chalet", "reset")
        cue(280, "Final story")
        u.values(-20, 30)
        cue(300, "Finish")
    else:
        cue(190, "Closing action")
        c("draft")
        assert "٥٠" in p.input_value("#draft")
        cue(200, "Return to opening")
        c("close", "reset")
        cue(210, "Finish")
    u.close()


if __name__ == "__main__":
    proc, url = server()
    try:
        with sync_playwright() as pw:
            b = launch(pw)
            for extended in (False, True):
                perform(b, url, extended)
    finally:
        proc.terminate()
        proc.wait()
