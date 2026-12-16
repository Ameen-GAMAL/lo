# LŌ verification report

**14 December 2026 · Private MVP · Fictional data only**

The financial suite passed all ten reference scenarios. In Shared booking Mariam has KD 230, her rent share is KD 30 and six people are involved. Friday's course bill leaves a KD 20 funding gap when she fronts the deposit. Five temporary contributions of KD 10 protect her KD 30 reserve. Sunday closes at KD 100 on either path if every obligation settles and the full deposit comes back.

**Live model accuracy remains unmeasured.** The automated tests cover the deterministic rules, screen flows and simulated provider responses. No paid requests, real statements, bank connection, message sending or payments were used.

## First visit

Run `node --test test/agent.test.js` to check evidence binding, currency and weekday parsing, stress selection, rejected model figures and budget limits. `python test/agent_ui.py` intercepts model requests in Chrome to test both decision tracks in both languages. These fixtures do not measure Solar accuracy or latency. The standalone build never sends a model request.

Company tests reconcile the opening cash, every monthly and daily movement, employer cost rounding, hiring capacity, separate shocks and period boundaries. Browser checks cover company setup, editing, comparison, delayed collection, drill-down, decision brief download, switching to Personal and standalone playback. The private stress selection endpoint was checked with a stub, including a rejected unauthorized operation.

A fresh browser starts without a twin. The profile tests cover saved landing pages, edit and removal, demo isolation, cash minimums and both tour tracks. Checks cover all three fictional histories, separate forecast edits, manual entry with Arabic digits, CSV import, the first financial question, changing a purchase date before applying it and clearing the session. The guided purchase example remains at `/#demo`.

## Quick demo

Browser checks cover the three sample purchases, English and Arabic, back navigation, switching purchases, skipping the demo, opening the later plan and replaying without changing an edited plan. The expected lowest balances before and after waiting are KD 40 and 130 for headphones, KD −20 and 100 for the laptop, and KD −70 and 50 for the trip. The 30-second duration is a design target.

## General planner

The overview uses personal commitments and excludes group rent, booking deposits and the phone fixture. Nine additional automated checks cover the personal baseline, combined changes, exact savings targets, delayed receipts, month-end handling, same-day ordering, invalid entries, finite installments, income changes and safer purchase dates. The original chalet checks now enter through Shared booking. The standalone browser check also tests an additional KD 15 monthly cost before opening the chalet.

## Windows follow-up · 15 December 2026

**Green and gold dashboard.** The new layout passed the 77 Node tests, the browser flows in Chrome, the simulated provider failure checks, 11 viewport sizes in both languages and 13 axe scans with no reported violations. The copy test used an in-memory clipboard, including the blocked-copy path. The 390 × 844 and 1366 × 768 checks now assert both the day amounts and conditional closes fit above the fold. Hovering over Thursday preserves Friday’s selection. Changing the selected date moves both card markers. The Cash flow, Commitments and What if? shortcuts opened their respective dialogs. An additional Chrome layout check covered seven states in both languages at 13 widths from 320 to 1920 pixels. A separate run opened the rebuilt local file with networking disabled and verified the embedded artwork, note, Arabic draft, June reveal and sample import. The linked screenshots show this version. Firefox, WebKit and physical phones were not tested for this redesign.

Node 24.24.0 passed 77 tests using `node --test "test/*.test.js"`. The local Windows preview served the home page and reported offline mode on 127.0.0.1:3001. The Windows launcher also started on a free port during a port conflict with automatic browser opening disabled.

Headless Chrome verified the Friday amounts, both conditional closes, the reviewed Kuwaiti change, two late friends, the bilingual draft, June reveal and reset. The Arabic proposal now explicitly names the fifth payer. Both languages passed the 11 viewport sizes in the layout suite, seven phone dialogs and reduced-motion layout checks. Thirteen axe scans reported zero violations. The rebuilt standalone HTML passed a separate network-disabled Chrome run including the sample import, Arabic draft and June replay.

With simulated OpenRouter replies, the guided launcher rejected a USD 100 limit, exited without model calls on blank confirmation and exercised the two-call and eleven-call flows. The simulated clock advanced through the rate-limit pause. Live key verification, provider behavior and latency remain untested. The earlier cross-browser and rehearsal evidence below belongs to the original run.

## Financial acceptance

The values below were asserted against the implementation. The first two number columns are the **lowest event balances** in KD before any friend agrees to move earlier. The conditional close is equal on both paths. Negative cash denotes an unfunded obligation.

| Case | Alone | Shared | Sunday | Verified behavior |
| --- | ---: | ---: | ---: | --- |
| All on time | −20 | 30 | 100 | 5 × 10 temporary |
| Faisal | 45 | 45 | 165 | Zero temporary |
| One Saturday | −50 | 30 | 100 | 4 × 20 temporary |
| Two Saturday | −80 | −20 | 100 | 3 × 20 fails by 50 against the reserve. One switch works. |
| Thursday books | −45 | 30 | 75 | 5 × 15 temporary |
| One Friday, after bills | −50 | 30 | 100 | Closes Friday at −20 and 60, after the lows |
| All five Saturday | −170 | −170 | 100 | No early contributors. Four must switch. |
| Opening 229.999 | −20.001 | 30.004 | 99.999 | 5 × 10.001 temporary |
| One Saturday plus books | −75 | 5 | 75 | One switch works. |
| Opening 80 | −170 | −70 | −50 | Monday after the advance is 20. Revisit the date. |

The ledger tracks each event, including opening cash. It checks contributions in whole fils and verifies that subtracting one fils from any positive minimum makes the result fail. Tests also cover rent with a remainder, a zero deposit, zero early payers, a switch requiring no extra contribution, a negative deposit, an excessive advance, duplicate payments, unsupported dates and excess decimals. See [financial derivations](finance.md).

- **Independent cross-check.** A separate calculation in [oracle.test.js](../test/oracle.test.js) enumerated small whole-fils contributions and earlier schedules for 300 seeded weeks. All matched the primary search for the preferred feasible schedule or no solution, lowest cash and daily closing balances. This is a reproducible sample of cases.
- **Statements.** The two files each sum to KD 230. Rows 3, 5 and 7 support fees of KD 100 or KD 35. Rows 4, 6 and 8 vary. Uploading either sample and choosing its preset income reproduces the corresponding annual ledger. Invalid UTF-8, unsupported headers, repeated rows, personal credential indicators, date errors, size limits and excessive precision are rejected.
- **Time windows.** The inclusive endpoints are 20 Dec 2026, 12 Jan 2027, 13 Mar 2027 and 13 Dec 2027. The respective fee and top-up counts are 1/0, 1/1, 3/3 and 12/12. Conditional closes are KD 100, 220, 260 and 440. Moving a receipt removes the original. Colliding dates fail. A 31st repeat needs confirmation for February. Omitted rules create no payments.
- **Phone.** The immediate purchase reaches KD 20. Waiting until 19 December reaches KD 220. Both close at KD 220. Tests reject counting a purchase outside the selected range as a successful deferral.
- **June.** Twenty transactions and one opening row through May generate a frozen forecast. The predicted low is KD 60 and the actual low is KD 20. Both close at KD 200. The first actual breach on 18 June misses the reserve by KD 10. Absolute daily closing error is KD 180 on the 15th–18th and zero on the other 26 days, for a KD 24 average. Changing the hidden allowance date leaves the frozen forecast unchanged. A single fictional month cannot establish forecasting accuracy.

## Language and private provider boundary

Each example was run through the local reader and the same schema and evidence checks used after a provider response. A clear reading still requires review and a separate Apply action.

| Input set | Passed clear readings | Paused uncertain or unsupported notes |
| --- | ---: | ---: |
| Twelve notes in section 12 | 8 of 8 | 4 of 4 |
| Twelve separate [language variants](../test/holdout.json) | 8 of 8 | 4 of 4 |

These counts describe **local rules on two small fixtures**. They do not measure model quality or general Kuwaiti Arabic comprehension. Extra negative tests cover reversed payer roles, negation, changed amounts, invented evidence, ambiguous timing, uncertain attendance, unsupported currencies, duplicate costs, credentials, non-monthly periods and mixed requests. The model cannot apply a reading unless a local check independently corroborates its fields. Unsupported phrasing can require manual entry.

The private adapter was tested with controlled responses for ten model IDs, including the selected **Solar Mini 4.5** and the other candidates in the [inference shortlist](models.md). The tests cover strict structured output, the two-step decision, minimal observation flags, a separate sanitized clarification, invalid fields, origin checks, forwarded access, rolling rate and process ceilings, malformed replies, unsupported choices and timeouts. No model weights were trained. No provider call was made to classify a real or fictional note during these checks.

The optional [private test driver](../test/live.js) uses an explicitly supplied key. Its extended run sends a known example and follow-up, eight clear notes and a sanitized question. The four unclear inputs must pause locally. The proposed demo threshold is seven validated clear readings out of eight and all four pauses. Report any provider or validation failure separately. This trial is still pending.

## Interaction checks

| Surface | Checked behavior |
| --- | --- |
| Timeline | Arrow-key focus, Home/End, date selection, expansion, event order, first breach, stress cases, switching a proposed schedule, and undo |
| Notes | Exact Kuwaiti quotation, explicit Apply, cancellation, manual editing, bilingual examples, a monthly change and expense deduplication |
| Files and assumptions | Local CSV bytes, invalid file preserving the current twin, corrections, omitted income, Arabic digits, delayed income, month-end approval and one-off removal |
| Draft | Conditional amounts for both languages, no personal balances or course fees, explicit copy and selected-text fallback on denied clipboard |
| Secondary paths | Separate phone case, reversible backtest reveal, language-preserving reset, both bank-preview links, sample update from KD 230 to KD 227.5, disconnect and unchanged twin |
| Failure handling | Injected bad quotation, malformed JSON, timeout, network loss, old revision, disallowed action, cancellation while pending, profile switch and local retry |
| Accessibility | Keyboard and focus checks, text and ledger equivalents, RTL, reduced motion and automated axe-core 4.14.1 scans across 13 states with zero reported violations |

The accessibility checks are a sample. They do not certify compliance. Physical mobile devices, assistive technology sessions and peer comprehension tests were unavailable.

## Execution record

- **Environment.** Linux, Node.js 24.22.3, Python 3.12.14, Playwright 1.62.0, Chromium 156.0.8078.79, Firefox 153.0 and WebKit 26.5. These were automated browser sessions on Linux.
- **Node.** `npm test` passed 73 tests with zero skipped or failed. The 300-case independent comparison is one of those tests. The launcher check uses a dummy secret and makes no provider request.
- **Chromium.** Page and panel overflow checks ran in both languages at 320 × 740, 360 × 800, 390 × 844, 430 × 900, 720 × 920, 768 × 1024, 1001 × 768, 1024 × 768, 1180 × 768, 1366 × 768 and 1440 × 900. Key figures were checked above the fold at phone and projector sizes. The desktop and phone views, RTL, import, review, draft, stress, purchase and replay were visually inspected using screenshots.
- **Other engines.** Firefox and WebKit ran the dashboard, keyboard and mobile checks, language switch, delay proposal, note review, editing and import, phone, backtest and bank preview. Separate SVG text nodes preserve weekday and date order on WebKit.
- **Offline.** The same standalone HTML ran in fresh sessions with no HTTP requests, including a Kuwaiti note, reveal, CSV download, import and Arabic draft. Firefox opened the local file with networking disabled. WebKit opened the file with HTTP and HTTPS blocked because its offline switch also blocks the local filesystem. Managed Chromium blocks direct file URLs here, so the identical HTML bytes were loaded into a new offline page there.
- **Cost comparison.** The separate interactive sheet was checked against the nine documented rate pairs for four workloads, including a change in the cheapest paid model. Bounds, reset, mobile layout and zero HTTP requests were checked.
- **Rehearsal.** Two timed automated presentations finished at 210 and 300 seconds. The extended run injected an HTTP 502 at the note step, retried locally at 70 seconds, applied once at 79 seconds and completed through import, annual KD 415 with books, purchase and reset. These are scripted walkthroughs. No human comprehension time was measured.

The setup and rerun commands are in the [README](../README.md). Use the [demo sequence](demo.md) to repeat the presentation manually. For independent review, see the [English opening](evidence/opening.png), [Arabic phone](evidence/arabic.png), [two delays](evidence/stress.png) and [June reveal](evidence/june.png).

## Remaining limits

Use only fictional information. Saved profile settings are local to the browser. Trial decisions remain in memory. The import format is deliberately narrow. The group has six people, one common late date and one assumed full Sunday refund. A partial or disputed refund, other living costs, multiple catch-up dates and real-world account behavior require separate modeling. The bank walkthrough is illustrative. Production security, legal review, real data access, persistent accounts, external publication and human validation are outside this private MVP.
