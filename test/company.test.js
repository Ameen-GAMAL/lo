import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  companySeed as sample,
  companyHistory,
  compareCompany,
  staff,
  paths,
  stresses,
  riskFlags,
  stressSweep,
} from '../public/company.js'
import { questionDraft } from '../public/companyQuestion.js'

test('a custom question keeps dates and costs separate from preset decisions', () => {
  for (const request of [
    'Can we spend KD 8,000 on a marketing campaign in March?',
    'نقدر نصرف ٨٬٠٠٠ د.ك على حملة تسويقية في مارس؟',
  ]) {
    const { kind, fields } = questionDraft(request)
    assert.equal(kind, 'custom')
    assert.equal(fields.upfrontCost, '8000')
    assert.equal(fields.startMonth, '3')
    assert.equal(fields.compareMonth, '6')
  }
  assert.equal(questionDraft('KD 125 per month for a storage unit').fields.monthlyCost, '125')
  assert.equal(questionDraft('Can we collect KD 500 monthly?').fields.monthlyIncome, '500')
  assert.equal(questionDraft('Hire 5 developers at KD 1,400 each').fields.engineeringPay, '1400')
  assert.equal(questionDraft('Hire 5 developers and 4 risk analysts').fields.risk, '4')
  assert.equal(questionDraft('Hire 5 employees').fields.engineering, '0')
  assert.equal(questionDraft('Spend KD 500 in May or February').fields.startMonth, '5')
  assert.throws(() => questionDraft(' '), /empty/)
  assert.throws(() => questionDraft('bank password here'), /private/)
})

test('custom figures post only from each selected start and reconcile to the ledger', () => {
  const x = {
    ...sample,
    startMonth: 3,
    compareMonth: 6,
    upfrontCost: 8000000,
    monthlyCost: 200000,
    upfrontIncome: 1000000,
    monthlyIncome: 50000,
  }
  const { base, now, alternative } = compareCompany(x, 'custom')
  assert.equal(now.monthly[1].close, base.monthly[1].close)
  assert.equal(now.cost, 8800000)
  assert.equal(now.extraIncome, 1200000)
  assert.equal(now.close, base.close - 7600000)
  assert.equal(alternative.close, base.close - 7150000)
  assert.equal(alternative.monthly[4].close, base.monthly[4].close)
  assert.throws(() => compareCompany({ ...x, compareMonth: 3 }, 'custom'), /sameMonth/)
  assert.throws(() => compareCompany({ ...x, startMonth: 11 }, 'custom'), /horizon/)
  assert.throws(() => compareCompany(sample, 'custom'), /cashFlow/)
})
test('the stress sweep holds the original launch schedule fixed before re-planning', () => {
  const { plan, lows, worst } = stressSweep(compareCompany(sample, 'hire'))
  assert.equal(plan.variant, 'alternative')
  assert.deepEqual(
    lows.map((x) => x.low),
    [9200000, 4800000, 5600000]
  )
  assert.equal(worst.shock, 'lower')
  const revised = compareCompany(sample, 'hire', 6, worst.shock)
  assert.equal(revised.choice.start, 3)
  assert.equal(revised.choice.low, 21000000)
})

test('company history reconciles to a single 63k opening without fabricated new revenue', () => {
  const past = companyHistory()
  assert.deepEqual(
    past.map((m) => m.close),
    [50000000, 56000000, 63000000]
  )
  assert.equal(past.at(-1).close, sample.opening)
  const r = compareCompany(sample, 'hire')
  assert.deepEqual([r.base.low, r.base.close, r.base.net], [36000000, 105000000, 7000000])
  assert.deepEqual(r.staff.full, { n: 6, pay: 7500000, extra: 1500000, total: 9000000, setup: 6000000 })
  assert.equal(r.now.net, -2000000)
  assert.equal(r.now.extraIncome, 0)
  assert.equal(r.now.close, 45000000)
  assert.equal(r.now.breach.date, '2027-02-20')
  assert.equal(r.now.low, 11000000)
  assert.equal(r.now.missing, 9000000)
  assert.ok(r.now.monthly.every((m) => m.close > sample.reserve))
  assert.equal(r.alternative.low, 21800000)
  assert.equal(r.alternative.close, 55800000)
  assert.equal(r.choice, r.alternative)
  assert.equal(r.capacity, 4)
  assert.ok(compareCompany({ ...sample, risk: 1, operations: 0 }, 'hire').now.feasible)
  assert.ok(!compareCompany({ ...sample, operations: 0 }, 'hire').now.feasible)
})
test('department priority changes first-wave costs but leaves final headcount and salary unchanged', () => {
  const original = compareCompany(sample, 'hire')
  const riskFirst = compareCompany({ ...sample, priority: 1 }, 'hire')
  assert.deepEqual(
    riskFirst.staff.rows.map((r) => [r.key, r.first]),
    [
      ['risk', 2],
      ['engineering', 1],
      ['operations', 0],
    ]
  )
  assert.equal(riskFirst.alternative.low, 25040000)
  assert.deepEqual(riskFirst.staff.full, original.staff.full)
  assert.equal(riskFirst.now.low, original.now.low)
  assert.throws(() => compareCompany({ ...sample, priority: 9 }, 'hire'))
})
test('a single late payment changes liquidity and not total collections', () => {
  const r = compareCompany(sample, 'hire', 6, 'late')
  assert.equal(r.now.low, -1000000)
  assert.equal(r.now.close, 45000000)
  assert.equal(r.alternative.low, 9200000)
  assert.equal(r.choice.start, 2)
  assert.equal(r.choice.low, 23000000)
  assert.equal(r.capacity, 0)
  assert.equal(r.base.monthly[0].incoming, 14000000)
  assert.equal(r.base.monthly[1].incoming, 54000000)
  assert.deepEqual(
    r.base.monthly[1].events.filter((e) => e.key === 'client').map((e) => e.date),
    ['2027-02-24', '2027-02-25']
  )
  assert.deepEqual(riskFlags(r), { kind: 'hire', concentrated: true, tight: true, draining: true })
})
test('the six-month staged hire cannot be assumed safe for twelve months', () => {
  const r = compareCompany(sample, 'hire', 12)
  assert.equal(r.alternative.low, 9800000)
  assert.equal(r.choice.start, 3)
  assert.equal(r.choice.low, 26000000)
  assert.equal(r.now.days.length, 365)
  assert.equal(r.now.days.at(-1).date, '2027-12-31')
})
test('license comparison and branch collections use actual months in window', () => {
  const sw = compareCompany(sample, 'software', 12)
  assert.equal(sw.now.cost, 24000000)
  assert.equal(sw.alternative.cost, 26400000)
  assert.equal(sw.choice, sw.alternative)
  const office = compareCompany(sample, 'branch')
  assert.equal(office.now.extraIncome, 12000000)
  assert.equal(office.alternative.extraIncome, 3000000)
  assert.equal(office.now.cost, 51000000)
  assert.equal(office.alternative.cost, 37500000)
  assert.equal(office.choice, office.alternative)
})
test('expense stress, receipt shocks, path totals and lows reconcile to each movement', () => {
  for (const kind of paths)
    for (const months of [6, 12])
      for (const shock of stresses) {
        const r = compareCompany(sample, kind, months, shock)
        for (const plan of [r.base, r.now, r.alternative, r.delayed].filter(Boolean)) {
          let cash = sample.opening
          for (const month of plan.monthly) {
            assert.equal(month.opening, cash)
            for (const e of month.events) {
              cash += e.value
              assert.equal(cash, e.balance)
            }
            assert.equal(cash, month.close)
            assert.equal(cash, month.opening + month.incoming - month.spending)
          }
          assert.equal(cash, r.base.close - plan.cost + plan.extraIncome)
          assert.equal(plan.low, Math.min(...plan.monthly.map((m) => m.low)))
        }
      }
})
test('a breached starting reserve cannot be solved by a fictional delay', () => {
  const r = compareCompany({ ...sample, opening: 19000000 }, 'hire')
  assert.equal(r.choice, null)
  assert.equal(r.capacity, null)
  assert.equal(r.now.breach.date, '2027-01-01')
})
test('invalid or fractional staffing is rejected and employer load rounds up in fils', () => {
  for (const update of [
    { engineering: 1.4 },
    { risk: -1 },
    { wave: 1 },
    { burden: 101 },
    { engineering: 0, risk: 0, operations: 0 },
    { engineeringPay: 0 },
  ]) {
    assert.throws(() => compareCompany({ ...sample, ...update }, 'hire'))
  }
  const x = { ...sample, engineering: 1, engineeringPay: 1001, risk: 0, operations: 0 }
  assert.equal(staff(x).full.extra, 201)
  assert.equal(compareCompany(x, 'hire').alternative.cost, x.equipment + 3 * 1202)
})
