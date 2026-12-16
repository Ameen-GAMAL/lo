# Financial rules and implementation choices

## Fictional company

The company starts October 2026 with KD 46,000. It collects KD 31,000, 33,000 and 34,000 during the three months and spends KD 27,000 per month. This leaves KD 63,000 at the start of January 2027. Edits apply only to forecasts. No company information is shared with the personal simulation.

The model checks cash after every event for six or twelve calendar months. The default monthly schedule is KD 4,000 rent on the 5th, KD 3,000 systems on the 10th, KD 2,000 commitments on the 15th, KD 18,000 payroll on the 20th, KD 20,000 from the main client on the 25th and KD 14,000 from other clients on the 27th. The reserve is a floor, never an expense. A negative balance shows payments without funding. The gap to zero differs from the gap to reserve.

- **Staffing.** New gross salaries total KD 7,500 per month. The fictional 20% employer load adds KD 1,500. This is an editable assumption and makes no claim about statutory rates. Each new employee incurs KD 1,000 in setup expenses on the 2nd of their first month. Each month's employer load rounds up to the nearest fils. Staging fills half of the roles, rounded down, in engineering, risk and operations order. The rest start in April by default. January capacity uses that same priority order and assumes no subsequent hires.
- **Software.** Compare a KD 24,000 annual prepayment with KD 2,200 monthly. These are alternative schedules for the same service. A six-month cash view excludes the remaining six monthly payments.
- **Branch.** Compare January and April launches. Setup is KD 24,000, monthly operating costs are KD 4,500, and assumed incremental collections of KD 3,000 per month start in month three. No additional revenue is assumed for staffing or software.
- **Timing.** Test immediate action, the specified alternative and, when needed, successively later full starts through the end of the period. A later start has fewer months of costs in the forecast. The test measures cash adequacy only within the chosen window. It does not measure profitability, business value or long-term viability.
- **Stress tests.** The local sweep freezes the selected launch schedule used by LŌ’s conclusion and runs three independent shocks. The first shifts one client payment from 25 January to 24 February. The others reduce all receipts by 10% or raise existing expenses by 10%, with receipts rounded down and expenses rounded up in fils. The lowest cash point determines which test is shown before the system recalculates the alternatives. The optional private AI chooses a single shock from risk flags. It never generates amounts.

## Fixed dates, integer money and independent evidence

The chalet and purchase start on Monday 14 December 2026 in Kuwait. All dates use ISO calendar days. Day arithmetic uses UTC midnight to avoid time-zone shifts, with no live clock, exchange rate or bank dependency. The four fixed inclusive horizons are 7, 30, 90 and 365 days.

One KD equals 1,000 fils. Values are parsed from strings, with Western, Arabic and Persian digits and either decimal separator. Blank, exponential, ambiguous grouped and over-precision amounts are rejected. Each typed amount admits up to six whole digits and three fractional digits. Ledger balances are sums of whole fils. A minus sign represents an unmet obligation. The model never calculates, rounds, or supplies a balance.

The demonstrations and imports use the same parser. One Opening row plus six entries yields KD 230 for each preset.

- Mariam has KD 110 − 3 × 100 + 120 + 145 + 155 = KD 230.
- Faisal has KD 110 − 3 × 35 + 60 + 95 + 70 = KD 230.

Histories group by normalized label, sign and day of month. The latest three entries of a group must be in consecutive months with no competing entry on the first matching date. Equal values propose a repeat and expose the supporting rows. Varying values require an explicit future amount or omission on upload. The preset monthly choices are KD 120 and KD 60 on the 25th, respectively. They are invented choices. Correcting the future never rewrites the CSV.

A local UTF-8 file may contain up to 100,000 bytes and 200 data rows, one Opening first, and exactly `date,label,amount_kd`. Use ISO dates from the opening through 13 December 2026. Plain labels must start with a letter or digit and fit 60 characters. Quoted CSV, repeated normalized entries, credentials, unsupported columns and records after cutoff are rejected. Credential screening is a precaution and cannot identify all sensitive data. Use fiction only.

## Ordered ledger

The starting balance counts toward the low and first breach. Each day also carries the previous close as its starting value. Then the engine processes

1. Wednesday rent receipts and temporary contributions.
2. The advance or remaining rental obligation, then the refundable deposit.
3. Personal bills and expenses.
4. Late friends’ rent after that day’s bills.
5. Scheduled monthly income after bills, with the original receipt removed when delayed.
6. The assumed full refund, then exact repayment of each early contribution.

The ledger stores each event’s running balance. Daily low, daily close, first reserve breach, whole-window minimum and conditional close are separate values. Funding gap = max(0, −low). Reserve gap = max(0, chosen reserve − low). A first breach is strictly below the reserve. Being exactly at the reserve is feasible. The timeline uses closing values except for a dip below the day's starting balance followed by same-day recovery, where it plots the low. The day view exposes the other value. The June chart explicitly plots daily closes.

## Chalet

The five friends each owe floor(total rent in fils ÷ 6). The organizer owes the rest, including any indivisible remainder. The Monday advance reduces Thursday rent. The deposit has its own ledger entry. Only early contributors participate, each capped at floor(deposit in fils ÷ 6).

| Date | Front close, KD | Shared close, KD | Derivation |
| --- | ---: | ---: | --- |
| Mon 14 | 170 | 170 | 230 − 60 advance |
| Tue 15 | 170 | 170 | No event |
| Wed 16 | 320 | 370 | Add 5 × 30 or 5 × (30 + 10) |
| Thu 17 | 80 | 130 | Deduct 120 rent and 120 deposit |
| Fri 18 | −20 | 30 | Deduct course fee of 100 |
| Sat 19 | −20 | 30 | No event |
| Sun 20 | 100 | 100 | Add 120 then return 0 or 50 |

The KD 20 funding gap and KD 50 reserve gap coexist. Sunday's equality is a conditional accounting identity. It cannot pay Friday's bill retroactively.

**Why the search is minimal.** Before collection and after repayment, changing the contribution has no effect. Between those events, one additional fils per person adds exactly the number of early contributors in fils to the balance. Feasibility is monotone. The engine checks the baseline and cap, then binary-searches whole fils and asserts that one fils less fails for any positive minimum. If nobody is early it tests zero. If the cap fails, it checks schedules with one fewer late payer at a time, stopping at the first feasible one and solving its minimum. A breach before collection or after repayment cannot be repaired by more Wednesday money. The original schedule and any proposed change remain separate. A model may choose to stop or revisit dates without performing an additional search. Those cases are labeled explicitly.

A full Sunday refund is the only supported refund assumption. A delayed, disputed or partial refund needs a different model. The draft is conditional. No settlement, interest or overdraft is implied.

## Horizons and changes

| Horizon | Last date | Bills | Top-ups | Calculation of Mariam’s KD close |
| --- | --- | ---: | ---: | --- |
| 7 days | 20 Dec 2026 | 1 | 0 | 230 − 30 − 100 = 100 |
| 30 days | 12 Jan 2027 | 1 | 1 | 230 − 30 − 100 + 120 = 220 |
| 90 days | 13 Mar 2027 | 3 | 3 | 230 − 30 − 300 + 360 = 260 |
| 365 days | 13 Dec 2027 | 12 | 12 | 230 − 30 − 1,200 + 1,440 = 440 |

Dates repeat by calendar month, inclusive of the start and any supplied end. A 29th–31st repeat requires confirmation to use the final day in shorter months. The form previews the first and next regular occurrence. A delayed first income is moved once. Choosing an already scheduled date is rejected. Monthly rules can be set to zero or omitted. The demo supports one common late date, Friday to Sunday after bills. An equal duplicate one-off on the same day is blocked, including the KD 25 Thursday stress example. Ordinary living costs are absent unless entered. Long-range results are illustrative.

## Phone and June

The phone has its own opening, price, bill, income and reserve. The first date after expected income is tested only if it is later than the proposed purchase and inside the selected range. With the defaults, KD 420 − 250 − 150 = KD 20 before income. Waiting gives 420 − 150 + 200 − 250 = KD 220. Both close at KD 220. Waiting beyond the range is never counted as a free purchase.

The backtest uses an independent opening of KD 200 and five zero-net months. Each month contains −120, −20, +180 and −40. The forecast derives its rules from January–May and recursively freezes the June ledger. A separate observations module supplies June only at reveal. The expected low is 60. Moving the allowance from the 15th to the 19th leaves 20 after transport on the 18th. Both close at 200. Daily absolute error is 180 on the 15th–18th and zero otherwise. The mean is 4 × 180 ÷ 30 = KD 24. The missed reserve gap is KD 10. This exercise does not train a model or measure performance on real users.
