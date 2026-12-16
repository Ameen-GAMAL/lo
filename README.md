# LŌ | لو

**Test a financial decision on your twin before spending a single dinar.**  
قبل لا تدفع دينار، جرّب قرارك على توأمك المالي.

Private competition MVP for UniCODE Kuwait. Use fictional data only. Personal forecasts start on 14 December 2026. The separate company forecast starts on 1 January 2027. No sign-in, database, account connection, message delivery or payments.

## Start here

**Private AI on Windows.** Run [LO-Agent.cmd](LO-Agent.cmd) to load OPENROUTER_API_KEY from the project root `.env` next to `private.js`. Git ignores this plaintext file. Cloud sync may still copy it. Save a valid key there once. If the file is missing the launcher uses a masked prompt. The local agent runs on port 3000 with free models only. Keep the terminal open. Set `OPENROUTER_BACKUP_API_KEY` and the optional second fallback `OPENROUTER_BACKUP_API_KEY_2` in the same file. Each backup is checked only after earlier routes fail.

In either track, **Ask LŌ** sends one fictional question for interpretation. Check the proposed values, answer the focused question in the highlighted field, then **Compare & explain** sends only categorical observations about the local forecast for an explanation and a bounded stress test selection. All balances, alternatives and the extra test are calculated locally. Personal changes require a separate choice to add them to a plan. Use **Use offline rules** to avoid model requests. The offline preview and standalone file never use a model.

Choose **Company** and type your own question or tap an example to fill the empty field. The example is editable. In offline mode, press **Continue** to run an unchanged example or review a typed decision. The offline reader recognizes some Arabic and English phrases, amounts in KD and month names. For other decisions, confirm the cash flows and two start months in **Custom decision**. **Company details** reveals the history and editable assumptions.

On first visit, choose a personal or company demo, or start the **30-second guided tour** at `/#tour`. Switch between personal purchases and company proposals before comparing two plans. The tour never calls the model.

**Returning visitors.** After reviewing a personal or company setup, select **Save setup** and choose a nickname. This browser can remember one setup per track, the last selected track and language. Reopen the same URL to see projected cash, the lowest balance and a list of scheduled payments. Use **Edit setup**, **Demos & setup** or **Remove profile** to manage your work.

Saved settings use browser local storage. Anyone using that browser profile can view them. Use fictional data only. Temporary decisions, AI questions and CSV imports aren't saved. Different ports have separate storage. The standalone file depends on the browser allowing storage for local files.

Choose **Company** for a fictional Kuwaiti fintech with three months of cash history. Test a hiring plan, a software contract or a new branch. Edit the company costs or the specific proposal, select a six- or twelve-month horizon and try a late collection. Tap a plan and month to audit payments. **Find the biggest risk** runs three separate shocks against the same launch schedule before looking for another schedule that protects the reserve. Download the decision brief in English or Arabic. See the [competition walkthrough](docs/demo.md) and [cash assumptions](docs/finance.md).

The separate company stress picker sends a revision, scenario type and three risk flags. It contains no figures, employee data or account history. No model approves a decision or changes an account.

Choose **Personal** to try a three-month student, employee or freelance example. Review each month’s balance, edit next month’s estimates and set a reserve. Alternatively, enter a fictional balance manually or import a fictional CSV.

After setup, choose **Laptop** or type a decision with an amount and date. **Test my decision** previews the impact locally. Compare a later date if one works, then add your chosen date to the plan. Refresh to clear trial decisions and return to the last saved profile or the welcome screen.

For a presentation, load `/#overview` for Mariam’s overview or `/#demo` for the guided purchase example. **Quick demo** from the overview replays the example without changing your setup.

Combine purchases, weekly spending, monthly bills, savings goals and income changes on the overview. Review a typed note before applying it, or enter amounts and dates directly. For a one-time purchase that breaks the reserve, LŌ checks whether moving it later would protect the reserve throughout the forecast. Use Reality check to simulate an extra expense, a late payment or both. Show math opens the ledger. Review plan gives you a copyable summary.

**Windows** — Double-click [LO-Preview.cmd](LO-Preview.cmd) to open a private, offline rehearsal. Keep the command window open while using it. The launcher tries http://127.0.0.1:3001/ and prints a different local URL if that port is busy. It uses Node 22+ from your PATH or the Windows Codex runtime, ignores inherited provider settings and needs no npm install. Stop it with Ctrl+C. With Node on your PATH you can also run `node preview.js` and open the printed URL.

The quickest rehearsal is **[dist/LO-offline.html](dist/LO-offline.html)**. Save the file and open it in a modern browser that allows local HTML and JavaScript. Everything is embedded, including the fonts, Kuwait Towers illustration, demo histories, downloads, Arabic interface, local note reader and replay. There are no network calls. Some managed browsers and mobile file viewers block local HTML. In that case use the local server below.

With Node.js 22 or newer, open a terminal in the extracted project directory and run

```sh
npm start
```

Open **http://127.0.0.1:3000/**. This uses built-in Node modules and runs without installing dependencies. For a different port, set `PORT` before starting. Stop with Ctrl+C. A key-free start shows **Offline rehearsal**. If your environment already supplies an OpenRouter key, use the standalone HTML for guaranteed offline operation. No AI request happens just by opening the server.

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

- **Overview** shows available cash and a forecast from the active twin’s scheduled commitments. Add purchases, recurring bills, income, income delays and savings goals together. **New decision** lets you name your own expense or income. Use once, weekly or monthly timing and an optional end date. The planner is local and uses the fictional year beginning 14 December 2026. No AI call is needed.
- Select any decision to edit or remove it. The plan compares daily closes and checks the reserve after every event. Savings transfers reduce spendable cash until the target is reached. A final smaller transfer caps the scheduled amount at the target. This model assumes all scheduled transactions settle, even when cash is insufficient. Review any reserve warnings. Delays move a specific receipt from Commitments. The comparison can combine these edits, while the chalet and phone experiments remain separate.
- **Shared booking** opens Mariam’s chalet week. You can start there using `/#chalet` on a fresh load. The green and gold cards compare the selected day using a common scale for their miniature charts. Select the avatar to switch profiles. **Reset** returns to Mariam’s unedited week in the current language. The app keeps state in the current tab’s memory. Refresh clears it. **Undo last change** reverses scenario edits within that twin.
- On desktop, **Cash flow** opens the expanded chart, **Commitments** opens the editable assumptions, and **What if?** opens the note review. On smaller screens use the expand icon, **Assumptions** and **Test a change**. The phone purchase and twin creation controls move below the chart.
- **Cash flow** has fixed 7, 30, 90 and 365-day inclusive windows. Hover over the chart to preview a date without changing the selection. Tap a point, use the date arrows or focus the chart and press Left/Right, Page Up/Down or Home/End. The axis stays chronological in both languages. Choose either amount or **Show math** for an ordered ledger and date picker. **Compare paths** includes a reserve breakdown, the first breach, three stress cases and a proposed week when an earlier payment could help.
- **Reality check** changes the rehearsal immediately. Try one and two late friends, then Thursday’s books. **Assumptions** also supports all five friends, one shared late date, changes to reserve, rent, advance and deposit, monthly costs and income, the first receipt’s delay, and one-off costs.
- **Test a change** accepts one short fictional note. Choose an example, inspect the original quote, confirm the interpretation and apply once. Ambiguity or rejection leaves the confirmed scenario intact. The activity line expands to the latest applied quote. The offline reader uses limited, labeled local rules. For unsupported phrasing, choose **Edit manually**.
- **Review the draft** produces a proposed group request in the selected language. It contains group terms only. The only external-facing action is an explicit clipboard copy. A blocked clipboard leaves selected text. The separate phone case produces a private purchase plan.
- **Try a phone purchase** starts an independent experiment with KD 420, its own commitments and a KD 100 reserve. **Back to chalet** restores the earlier scenario. **Backtest** uses a third, independent history. **LŌ for Banks** is an isolated guided preview with fictional records. No credentials are requested.
- **Create twin** offers demos, a fictional statement import and the same bank preview. Use the supplied CSV files. Select an income assumption or omit it before confirming. History is never uploaded to the server.

## Free AI routing

Run [LO-Agent.cmd](LO-Agent.cmd) or `node private.js agent`. Copy [.env.example](.env.example) to `.env` only if no file exists. Keep all keys private. The offline preview never calls a model.

1. The primary OpenRouter key tries `z-ai/glm-5.3:free`, `nvidia/nemotron-3.5-super-vl:free` and `meta/muse-ember-1.1:free` in order.
2. Only if all three fail, a distinct `OPENROUTER_BACKUP_API_KEY` can try `liquid/lfm-3-1.7b:free`.
3. Only if that also fails, a distinct `OPENROUTER_BACKUP_API_KEY_2` can try `google/gemma-4-26b-a4b-it:free`. Both backups use the same service, so shared account quota or an outage may affect all keys.
4. A successful validated response stops the sequence. Network errors, timeouts, HTTP errors and invalid responses advance to the next model. Cancellation stops retries. Each attempt has 6 seconds within a 32-second server deadline.
5. If all attempts fail, use the local controls. No paid model is eligible. The server ignores legacy model overrides and sets zero price ceilings on prompt, completion and request. Only fictional questions and selected context are sent. Retrying a request may share that same input with another model.

The interactive launcher limits local actions to 30 per minute. One action can trigger up to five upstream attempts. Ordinary `npm start` reads keys from the process environment, without loading `.env`. The historical model cost comparison does not control routing.

For a public Vercel production deployment, set `LO_PUBLIC_AGENT=1` and `LO_PUBLIC_AGENT_UNLIMITED=1` as server-only environment variables to remove LŌ's request caps. Leave the unlimited flag unset for Preview deployments. OpenRouter and its individual free-model providers still enforce their own quotas and availability.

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

The browser uses native modules and a data-driven SVG chart. The server serves a small allowlist under `public/` and the local API routes. Only the server adapter can invoke OpenRouter.

| Area | Source |
| --- | --- |
| Ordered ledger, monthly expansion, capped contributions | `public/core.js` |
| Independent purchase and withheld history | `public/purchase.js`, `public/replay.js`, `public/observations.js` |
| Statement validation and evidence review | `public/history.js`, `public/assumptions.js` |
| Note contract and review | `public/intent.js`, `public/review.js` |
| State, chart, stress cases, copy and localization | `public/app.js`, `chart.js`, `trust.js`, `secondary.js`, `ui.js`, `copy.js`, `style.css` |
| Server, optional private configuration and distribution | `server.js`, `api.js`, `private.js`, `offline.js` |

The Inter and Noto Sans Arabic font license files are included under `public/fonts/`. The [Kuwait Towers illustration](public/towers.svg) and icons are local SVGs. All money, names, timing and example bank entries are fictional. No guarantee of affordability, partnership or real-world forecasting accuracy is implied.
