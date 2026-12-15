from browser import *


def check(b, url):
    u = UI(b, url, open_page=False)
    p = u.p
    c = u.click
    p.route("**/api/mode", lambda route: route.fulfill(json={"configured": True}))
    responses = []
    requests = []
    pending = []

    def handler(route):
        req = route.request.post_data_json
        requests.append(req)
        kind = responses.pop(0)
        if kind == "abort":
            return route.abort()
        if kind == "timeout":
            # Let the browser's AbortSignal cut off the request.
            pending.append(route)
            return
        if kind == "read" or kind == "badQuote":
            return route.fulfill(
                json={
                    "revision": req["revision"],
                    "read": dict(
                        intent="friends",
                        quote=req["note"] if kind == "read" else "fake",
                        count=2,
                        date="2026-12-19",
                        amount=None,
                        day=None,
                        reason=None,
                    ),
                }
            )
        if kind == "clarify":
            return route.fulfill(
                json={
                    "revision": req["revision"],
                    "question": "How much should we include per month?",
                }
            )
        if kind == "broken":
            return route.fulfill(body="not json")
        return route.fulfill(
            json={
                "revision": req["revision"] - (kind == "stale"),
                "operation": "earlier" if kind != "badop" else "transfer",
            }
        )

    for path in ("next", "read", "clarify"):
        p.route("**/api/" + path, handler)
    u.open()
    p.wait_for_selector('.mode:has-text("configured")')
    responses.extend(["read", "next"])
    c("note", "eg-1", "read")
    assert "Live AI" in u.text("dialog")
    u.values(-20, 30)
    c("apply")
    p.wait_for_selector(".record")
    assert len(requests) == 2 and requests[-1]["allowed"] == ["earlier", "revisit"]
    assert "note" not in requests[-1] and "opening" not in requests[-1]
    u.values(-80, -20)
    c("reset")
    for fail in ["badQuote", "abort", "broken", "timeout"]:
        responses.append(fail)
        c("note", "eg-1", "read")
        p.wait_for_selector("dialog [role=alert]", timeout=10000)
        assert p.input_value("#note").startswith("Two friends")
        u.values(-20, 30)
        c("close")
    for fail in ["stale", "badop"]:
        responses.extend(["read", fail])
        c("note", "eg-1", "read", "apply")
        p.wait_for_selector("[data-act=applyLocal]")
        u.values(-20, 30)
        if fail == "badop":
            c("applyLocal")
            u.values(-80, -20)
            c("reset")
        else:
            c("close")
    responses.append("timeout")
    c("note", "eg-1", "read")
    p.wait_for_selector("dialog button[disabled]")
    c("close", "profile", "faisal")
    u.values(45, 45)
    responses.append("clarify")
    c("assumptions", "clarify-1")
    p.wait_for_selector('.question:has-text("Live AI")')
    assert set(requests[-1]) == {"language", "day", "trend", "revision"}
    c("close", "reset")
    p.context.set_offline(True)
    c("late-1")
    u.values(-50, 30)
    c("note", "eg-1", "readLocal", "apply")
    u.values(-80, -20)
    c("backtest", "reveal", "twin", "reset")
    u.values(-20, 30)
    assert not responses
    for route in pending:
        route.abort()
    u.close()
    print(
        "PASS stubs, live gating, bad quotes, timeout, lost network, stale or unauthorized choice, switch and fallback"
    )


if __name__ == "__main__":
    proc, url = server()
    try:
        with sync_playwright() as pw:
            check(launch(pw), url)
    finally:
        proc.terminate()
        proc.wait()
