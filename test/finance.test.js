import test from 'node:test'
import assert from 'node:assert/strict'
import { base, simulate, prepare, fils, decimal, summarize } from '../public/core.js'
export const week = (fee = 100000) => ({
  ...base(),
  rules: [
    { id: 'fee', key: 'course', value: -fee, day: 18 },
    { id: 'top', key: 'income', value: 120000, day: 25 },
  ],
})
for (const [name, changes, a, b, end, extra, switches] of [
  ['on time', {}, -20000, 30000, 100000, 10000],
  ['Faisal', week(35000), 45000, 45000, 165000, 0],
  ['one late', { late: 1 }, -50000, 30000, 100000, 20000],
  ['two late', { late: 2 }, -80000, -20000, 100000, 20000, 1],
  ['books', { books: true }, -45000, 30000, 75000, 15000],
  ['Friday', { late: 1, lateDay: 4 }, -50000, 30000, 100000, 20000],
  ['all late', { late: 5 }, -170000, -170000, 100000, 0, 4],
  ['fraction', { opening: 229999 }, -20001, 30004, 99999, 10001],
  ['late plus books', { late: 1, books: true }, -75000, 5000, 75000, 20000, 1],
  ['too early', { opening: 80000 }, -170000, -70000, -50000, 20000],
]) {
  test(name, () => {
    const s = { ...week(), ...changes }
    const { front, shared, proposal, plan, run } = simulate(s)
    assert.deepEqual(
      [front.low, shared.low, front.close, shared.close, shared.extra],
      [a, b, end, end, extra]
    )
    assert.equal(proposal ? s.late - proposal.late : undefined, switches)
    if (plan?.extra) assert.equal(run(plan.extra - 1, plan.late).feasible, false)
    if (name === 'too early') {
      assert.equal(plan, null)
      assert.equal(front.breach.day, 0)
    }
    if (name === 'Friday') assert.deepEqual([front.days[4].close, shared.days[4].close], [-20000, 60000])
  })
}
test('ledger order, intra-day gaps and cap', () => {
  const r = simulate(week())
  assert.deepEqual(
    r.front.days.map((d) => d.close),
    [170000, 170000, 320000, 80000, -20000, -20000, 100000]
  )
  assert.deepEqual(
    r.shared.days.map((d) => d.close),
    [170000, 170000, 370000, 130000, 30000, 30000, 100000]
  )
  assert.deepEqual(
    r.shared.days[3].events.map((e) => e.key),
    ['rent', 'deposit']
  )
  assert.deepEqual([r.front.gap, r.front.missing, r.front.breach.day, r.cap], [20000, 50000, 4, 20000])
  assert.equal(simulate({ ...week(), late: 2 }).shared.missing, 50000)
})
test('validation', () => {
  for (const x of [
    { deposit: -1 },
    { advance: 180001 },
    { lateDay: 7 },
    { late: 6 },
    { days: 31 },
    { expenses: Array(2).fill({ amount: 1, day: 1 }) },
  ])
    assert.throws(() => prepare({ ...week(), ...x }))
  for (const x of ['-0.01', '2.3345', '2e2', '', '$3', '1,500']) assert.throws(() => fils(x))
  assert.equal(fils('١٢٫٥٠٠'), 12500)
  assert.equal(decimal(-1), '-0.001')
  const e = { day: 0, value: 1, order: 1, id: 'x' }
  assert.throws(() => summarize(0, 0, [e, e], 7))
})

import { draft, suggestion } from '../public/copy.js'
import { language } from '../public/ui.js'
test('Kuwaiti draft names the fifth payer after a proposed switch and keeps repayment conditional', (t) => {
  globalThis.document = { documentElement: {} }
  t.after(() => {
    language(false)
    delete globalThis.document
  })
  language(true)
  const s = { ...week(), late: 2 }
  const message = draft(s, simulate(s))
  assert.match(message, /أربعة منكم يحوّلون 50 د.ك لكل واحد/)
  assert.match(message, /والخامس يحوّل 30 د.ك يوم السبت/)
  assert.match(message, /إذا رجع التأمين كامل يوم الأحد، أرد 20 د.ك/)
  assert.doesNotMatch(message, /230|100|رصيد|دورة/)
  const single = { ...s, opening: 500000, late: 4 }
  assert.match(draft(single, simulate(single)), /واحد منكم يحوّل 30 د.ك قبل نهاية الأربعاء/)
})
test('a rent-only rescue still needs agreement when a friend has to switch', () => {
  const s = { ...week(), opening: 165000, late: 1, deposit: 0 }
  const result = simulate(s)
  assert.equal(result.front.low, 5000)
  assert.equal(result.shared.low, 5000)
  assert.equal(result.proposal.low, 35000)
  assert.equal(result.plan.extra, 0)
  assert.match(suggestion(s, result), /1 friend to switch/)
  assert.match(draft(s, result), /all five of you pay KD 30/)
  assert.doesNotMatch(draft(s, result), /165|balance|course|fee|repay|deposit/i)
})
test('draft for a blocked Monday asks to revisit and never assumes settlement', () => {
  const s = { ...week(), opening: 80000 }
  assert.match(draft(s, simulate(s)), /revisit/)
  assert.doesNotMatch(draft(s, simulate(s)), /KD|money|bill|fee/i)
})
