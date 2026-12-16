# Rehearsing LŌ

Use the [bilingual speaker cards](Presenter.pdf) beside the actual app. All names, transactions, promises and bank records are fictional. Choose the correct mode description before starting. The offline reader uses local examples and rules. A private live run uses OpenRouter only for explicitly requested operations.

## A short walkthrough for the judging panel

Ask one judge to play the CTO. Give them the controls and ask whether a business collecting KD 34,000 and spending KD 27,000 every month can add six people.

1. Choose **Company**. Open **Company details** to check the history if needed. Choose **Grow teams** to fill the question, then tap **Continue**. Show the additional KD 9,000 of monthly payroll and KD 6,000 of setup costs. Two waves keep the six-month low at KD 21,800 against a KD 20,000 reserve. The business would still spend KD 2,000 more than it collects each month once all six join.
2. Select **All in January**. Note the KD 45,000 June close. Ask the judge to tap **Client pays 30 days late** and tap **Feb**. The June close is unchanged, but the company is KD 1,000 short on payroll day once employer costs are included. The key client pays four days later.
3. Show how the earliest full start moves to March under that delay. Restore the original forecast and choose **12 months**. The two-wave plan now falls below reserve. Ask which assumption the judge wants to edit.
4. Use **Change twin** and **Personal**. A student buying a laptop before a course fee faces the same timing problem as a company paying salaries before a collection.

For a judge who wants to change the hiring order, restore the original forecast and six months. In **Edit teams**, set **First team to hire** to **Risk & compliance**. Two risk hires and one engineer join first. The six-month low increases from KD 21,800 to KD 25,040 with the same six positions. The simulation measures cash timing only. Ask the judge which skills the business needs sooner.

**Arabic opening line**

«تخيّلوا إنكم بتديروا شركة بتدخل كل شهر ٣٤ ألف دينار وبتصرف ٢٧ ألف. لو ضمّينا ستة موظفين، هل نقدر ندفع كل الرواتب في موعدها حتى لو عميل كبير اتأخر؟ خلّونا نجرّب.»

**Let the judge ask a different question**

Tap **New question** and type “Can we spend KD 8,000 on a marketing campaign in March?” or «نقدر نصرف ٨٬٠٠٠ د.ك على حملة تسويقية في مارس؟». Choose **Continue**, check the amount and pick a comparison month. Only the confirmed figures enter the forecast. A visitor can correct the decision type and add monthly costs or receipts before running it.

The local simulation is deterministic. Show which mode actually ran. For the live demo, launch **LO-Agent.cmd** with a dedicated capped key, then choose **Ask LŌ**. The AI reads the fictional decision and asks about a missing input or requests confirmation. Review the numbers and press **Compare & explain**. The engine compares schedules, the AI explains the result using categorical signals and picks one extra stress test, and the engine verifies that test. A local result can still be inspected if the explanation fails.

To illustrate the difference between the tracks, try “Can we hire three engineers?” in Company using digits for quantities, or «هل أقدر أشتري لابتوب الخميس؟» in Personal. Supply the salary or purchase price only when prompted. Ask the judge which fact they would change. Every new AI question can use up to two paid requests. Use the local controls for further edits.

## For a quick personal test

1. Open the root URL. The visitor chooses **Personal**. In the student example they can see how three months of fees and allowances turn KD 110 into KD 230.
2. Keep the suggested amounts and select **Create my twin**. The suggested KD 120 allowance is the smallest of the three past payments. The KD 30 reserve is editable.
3. Choose **Laptop**, then **Test my decision**. Buying on Thursday leaves KD 80 for Friday’s KD 100 fee. Choose **Try 26 Dec instead** and compare the new low of KD 100. Only add the purchase if you want it in the plan.

The example runs locally in English and Arabic. Open `/#tour` for a fresh guided demo. Choose Personal or Company, select a scenario and compare its timing. Exit the tour to return to your saved home or the welcome screen. The separate guided purchase demo is available at `/#demo`.

## Before the shared booking presentation

1. Open the app at 1366 × 768 and 100% zoom. Keep the standalone HTML available. Load `/#overview` and select **Shared booking**, or open `/#chalet` directly. It should show Mariam, 1 week, Friday 18 Dec, zero late and no books.
2. Verify KD 230 cash, KD 30 share, six people, KD −20 versus KD 30 on Friday and two Sunday closes of KD 100. Verify the mode in the header.
3. If configured for a private model run, use the private loopback app. The preview and backup stay key-free. If the service is slow, use **Read offline** or **Apply with offline rules** after checking the quote. A failed request keeps the previous comparison and the input.
4. Never use real messages, real statements or real account details. Copy only after inspecting a draft. LŌ has no delivery function.

## The first 30 seconds

| Elapsed | Action and line |
| --- | --- |
| 0–6 s | Point to the starting amount and rent share. “Mariam has KD 230 and owes KD 30 for rent. Would you volunteer to book?” |
| 6–13 s | Point to the two Sunday closes, then Friday. “Each path adds up to KD 100 on Sunday if everything settles. But Friday’s fee leaves a KD 20 shortfall in the first path.” |
| 13–21 s | Tap Thursday or press Left on the chart. Open **Show math**. “KD 120 remaining rent and KD 120 refundable deposit are separate. Only KD 80 is available for tomorrow’s KD 100 fee.” |
| 21–30 s | Close the ledger and select Friday. “Five friends each add KD 10 temporarily by Wednesday. That leaves her KD 30 reserve. Repayment depends on getting the full deposit back.” |

## Continue to 3 minutes 30 seconds

| Clock | Demonstrate |
| --- | --- |
| 0:30–0:55 | **Assumptions** shows fee evidence in rows 3, 5 and 7. Switch to Faisal. Same opening cash, KD 35 course fee, KD 45 low. Return to Mariam. |
| 0:55–1:30 | **Test a change** → first example → **Review the assumption** or **Read with AI**. Show the verbatim Kuwaiti phrase below. Confirm one Saturday payer, four Wednesday payers and no received payment. Apply once. Four need to add KD 20 each. |
| 1:30–2:05 | Change **Late friends** to 2. Even at the cap, KD −20 is KD 50 below reserve. **Compare paths** shows a proposal that requires one person to switch. **Review the draft** asks four for KD 50 each and the remaining friend for KD 30 on Saturday. Only a full refund triggers KD 20 repayments. |
| 2:05–2:45 | **Backtest** → note the hidden June forecast → **Reveal June**. Both close at KD 200. The actual 18 June balance was KD 20 against a KD 30 reserve. The allowance was four days late. This is one simulated month. |
| 2:45–3:10 | Switch to Arabic, open **للبنوك** and show sample account, proposed read-only scope, simulated refresh and disconnect. No bank is connected. |
| 3:10–3:30 | Return to the booking via **العودة لتوأمي**. The delayed schedule is preserved. End on the conditional request and the two futures. |

> أنا بحوّل حصتي السبت مو الأربعاء، والباجي بيحوّلون الأربعاء.

> قبل لا تدفع دينار، جرّب قرارك على توأمك المالي.

## Variations

For three minutes, skip the Faisal switch and show only the first bank screen. For five minutes, add the file import and separate phone case. Import `mariam.csv`, enter KD 120 for the variable top-up and confirm. Toggle Thursday books. The shared low stays KD 30, the temporary amount becomes KD 15 each and Sunday falls to KD 75. The annual illustrative close is KD 415 with books. The phone case starts from its own KD 420. Buying on 14 December reaches KD 20, waiting until the 19th reaches KD 220, and both end at KD 220.

For an interactive challenge, have a judge choose a late date, a different reserve or a supported fictional note. For example, “One friend will pay Friday after the course fee.” The two intraday lows are KD −50 and KD 30. The closes are KD −20 and KD 60.

## Questions to expect

- **What makes this personal?** Identical opening cash gives two different outcomes because the users have different recurring obligations.
- **Where does the AI act?** When configured and explicitly invoked, it proposes a structured reading and chooses an allowed test from the observed state. Financial arithmetic, admissible actions and final verification are local. In offline mode, explain the limited rules honestly.
- **Why should I trust it?** Open the evidence and event order. Try delays. Reveal the June miss. The app is a rehearsal under stated assumptions, with no accuracy or affordability guarantee.
- **What if friends decline?** The existing failed schedule remains visible. An agreement is never recorded automatically. Revisit the booking date instead.
- **Is this a bank product?** The guided preview is an unvalidated concept for optional planning, cash-flow warnings and a bank-branded experience. No bank, customer data, endorsement or licensing agreement is involved.
