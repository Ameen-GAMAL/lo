# LŌ | لو

**Test a financial decision on your twin before spending a single dinar.**  
قبل لا تدفع دينار، جرّب قرارك على توأمك المالي.

Private competition MVP for UniCODE Kuwait. Use fictional data only. The first screen opens directly on Mariam’s chalet decision for 14–20 December 2026 in Kuwait. No sign-in, database, account connection, message delivery or payments.

## Start here

**Windows** — Double-click [LO-Preview.cmd](LO-Preview.cmd) to open a private, offline rehearsal. Keep the command window open while using it. The launcher tries http://127.0.0.1:3001/ and prints a different local URL if that port is busy. It uses Node 22+ from your PATH or the Windows Codex runtime, ignores inherited provider settings and needs no npm install. Stop it with Ctrl+C. With Node on your PATH you can also run `node preview.js` and open the printed URL.

The quickest rehearsal is **[dist/LO-offline.html](dist/LO-offline.html)**. Save the file and open it in a modern browser that allows local HTML and JavaScript. Everything is embedded, including the fonts, Kuwait Towers illustration, demo histories, downloads, Arabic interface, local note reader and replay. There are no network calls. Some managed browsers and mobile file viewers block local HTML. In that case use the local server below.

With Node.js 22 or newer, open a terminal in the extracted project directory and run

```sh
npm start
```

Open **http://127.0.0.1:3000/**. This uses built-in Node modules and runs without installing dependencies. For a different port, set `PORT` before starting. Stop with Ctrl+C. A key-free start shows **Offline rehearsal**. If your environment already supplies both OpenRouter variables, use the standalone HTML for guaranteed offline operation. No AI request happens just by opening the server.

| File | Use |
| --- | --- |
| [Presenter cards](docs/Presenter.pdf) | Two printable A4 pages, one per language |
| [Walkthrough](docs/demo.md) | First 30 seconds, extended demo and recovery |
| [Financial rules and decisions](docs/finance.md) | Event order, search proof, recurrence, replay and scope |
| [Inference shortlist](docs/models.md) | Selected model, endpoint checks, cost assumptions and free options |
| [Verification report](docs/tests.md) | Checks run, expected results, evidence and untested items |
| [Mariam](public/samples/mariam.csv) and [Faisal](public/samples/faisal.csv) | Importable UTF-8 examples |
| [Master plan](docs/spec.md) | Supplied project specification |

## Use the app

- **Overview** opens Mariam’s chalet week. The green and gold cards compare the selected day using a common scale for their miniature charts. Select the avatar to switch profiles. **Reset** returns to Mariam’s unedited week in the current language. The app keeps state in the current tab’s memory. Refresh clears it. **Undo last change** reverses scenario edits within that twin.
- On desktop, **Cash flow** opens the expanded chart, **Commitments** opens the editable assumptions, and **What if?** opens the note review. On smaller screens use the expand icon, **Assumptions** and **Test a change**. The phone purchase and twin creation controls move below the chart.
- **Cash flow** has fixed 7, 30, 90 and 365-day inclusive windows. Hover over the chart to preview a date without changing the selection. Tap a point, use the date arrows or focus the chart and press Left/Right, Page Up/Down or Home/End. The axis stays chronological in both languages. Choose either amount or **Show math** for an ordered ledger and date picker. **Compare paths** includes a reserve breakdown, the first breach, three stress cases and a proposed week when an earlier payment could help.
- **Reality check** changes the rehearsal immediately. Try one and two late friends, then Thursday’s books. **Assumptions** also supports all five friends, one shared late date, changes to reserve, rent, advance and deposit, monthly costs and income, the first receipt’s delay, and one-off costs.
- **Test a change** accepts one short fictional note. Choose an example, inspect the original quote, confirm the interpretation and apply once. Ambiguity or rejection leaves the confirmed scenario intact. The activity line expands to the latest applied quote. The offline reader uses limited, labeled local rules. For unsupported phrasing, choose **Edit manually**.
- **Review the draft** produces a proposed group request in the selected language. It contains group terms only. The only external-facing action is an explicit clipboard copy. A blocked clipboard leaves selected text. The separate phone case produces a private purchase plan.
- **Try a phone purchase** starts an independent experiment with KD 420, its own commitments and a KD 100 reserve. **Back to chalet** restores the earlier scenario. **Backtest** uses a third, independent history. **LŌ for Banks** is an isolated guided preview with fictional records. No credentials are requested.
- **Create twin** offers demos, a fictional statement import and the same bank preview. Use the supplied CSV files. Select an income assumption or omit it before confirming. History is never uploaded to the server.

## Optional private AI

**Guided Windows check** — In [OpenRouter API keys](https://openrouter.ai/settings/keys), create a separate regular key for LŌ. For this guided check, choose a USD 1 credit limit or less, no reset and a short expiration. Save it in a password manager. [OpenRouter explains the limits](https://learn.openrouter.ai/courses/first-request/create-an-api-key), including why in-flight requests can finish above the limit.

Double-click [LO-Solar.cmd](LO-Solar.cmd) or run `node private.js guided`. On Windows use only the separate password box. Check masking with a single dummy letter and erase it first. Never paste into the Windows console. The tool ignores inherited credentials and model settings. It sends one [key metadata request](https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key) to OpenRouter to verify the non-renewing limit and remaining credit. Press Enter at the next prompt to finish with zero model calls. For an explicitly approved paid run, type `CHECK` (up to two model calls) or `TRIALS` (up to eleven including the first pair). Both use Solar Mini 4.5 only. The preview stays offline. The legacy commands below skip this guided budget check.

One [OpenRouter key](https://openrouter.ai/settings/keys) can be used with different compatible models. OpenRouter billing is separate from ChatGPT usage. Set a small hard credit limit on a dedicated key before testing, for example USD 1. Keep the key out of chat, files you share, browser code and Git.

On your own computer, the following command starts a loopback-only server and reads the key using a hidden terminal prompt. It stores no key on disk. It starts with **Solar Mini 4.5** (`upstage/solar-mini-4-5`) unless you set `OPENROUTER_MODEL` before launch. It reads an existing `OPENROUTER_API_KEY` if supplied by a secret manager.

```sh
npm run private
```

The browser first reports **AI configured**. Only a validated provider response enables a **Live AI** label. The model proposes a structured interpretation and, after review, selects one allowed follow-up. A separate optional clarification uses only the day, language and a variable-inflow category. Manual edits cost no credits. The model receives no file, actual ledger, balance, bank data or copy recipient. Notes submitted explicitly to the provider must be fictional.

The server accepts `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `LO_MAX_CALLS`. See [.env.example](.env.example) for placeholders. Ordinary `npm start` reads the process environment. It does not auto-load a file. The optional commands below make real, potentially billable requests with synthetic examples. Use one at a time.

| Command | Private check |
| --- | --- |
| `npm run private:check` | Up to two calls for the Kuwaiti example and the selected follow-up |
| `npm run private:trials` | Up to 11 calls including that pair, eight clear notes and one sanitized question. Four uncertain notes are checked locally. A pause respects the rate limit. |
| `npm run test:live` or `npm run test:trials` | Same checks using preconfigured environment variables only, without prompting |

The adapter requests the lowest-priced compatible provider first. The price shown in the [offline cost comparison](docs/model-costs.html) is a dated estimate. A fallback route or discount change may affect the bill. The adapter has an eight-attempt rolling minute limit, a default 12-attempt process budget and an absolute limit of 50 attempts per server process. Requests are limited to 700 output tokens each and 5.5 seconds each on the server. Browser timeouts are 5.9 seconds per call. The two-request decision budget excludes the time a person spends reviewing. A process restart resets local counters. The provider key’s credit limit controls monetary spend across restarts. Authentication, quotas and operational safeguards for a public service need separate design. Keep the AI server private. The paid routes reject forwarded and non-loopback requests. The hosted owner preview runs without a key.

## Rebuild and verify

`npm test` or `node --test "test/*.test.js"` runs the Node arithmetic, history, language, provider-stub and replay suite without setup. The extra development tools are needed only to rebuild the standalone backup and run browser checks. The checks launch their own loopback servers with blank provider variables.

```sh
npm ci
python -m pip install -r test/requirements.txt
python -m playwright install chromium
npm run verify
```

The browser runner prefers a local Chromium or Google Chrome, then Playwright’s Chromium. Set `CHROMIUM` to the executable path to override. Screenshots go to `/tmp/lo-shots` or `LO_SHOTS`. `npm run build` regenerates the embedded examples from both CSVs and builds the offline HTML. `npm run test:ui` covers the web flows, failure handling, layouts, standalone file and model cost sheet. `npm run test:a11y` runs axe-core. `npm run rehearse` drives the two paced presentations, about 8½ minutes plus browser startup. `python test/guide.py` regenerates the presenter PDF.

For additional engine checks install Playwright’s Firefox and WebKit with their platform dependencies, then use `npm run test:cross`. To run one engine, use `python test/cross.py firefox` or `python test/cross.py webkit`. The optional `FIREFOX` and `WEBKIT` settings select their respective Playwright-compatible executables.

After verification, `npm run release` builds an allowlisted source archive in the parent directory. It checks internal handoff links and file integrity. It includes the prebuilt offline HTML and the presenter materials, excluding private environment files and dependencies.

## Project layout

The browser uses native modules and a data-driven SVG chart. The server serves a small allowlist under `public/` and the four API routes. Only the server adapter can invoke OpenRouter.

| Area | Source |
| --- | --- |
| Ordered ledger, monthly expansion, capped contributions | `public/core.js` |
| Independent purchase and withheld history | `public/purchase.js`, `public/replay.js`, `public/observations.js` |
| Statement validation and evidence review | `public/history.js`, `public/assumptions.js` |
| Note contract and review | `public/intent.js`, `public/review.js` |
| State, chart, stress cases, copy and localization | `public/app.js`, `chart.js`, `trust.js`, `secondary.js`, `ui.js`, `copy.js`, `style.css` |
| Server, optional private configuration and distribution | `server.js`, `api.js`, `private.js`, `offline.js` |

The Inter and Noto Sans Arabic font license files are included under `public/fonts/`. The [Kuwait Towers illustration](public/towers.svg) and icons are local SVGs. All money, names, timing and example bank entries are fictional. No guarantee of affordability, partnership or real-world forecasting accuracy is implied.
