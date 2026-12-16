import { test } from 'node:test'
import assert from 'node:assert/strict'
import { project, laterPurchase, stress } from '../public/planning.js'
import { fromHistory, parseCSV } from '../public/history.js'
import { presets } from '../public/examples.js'
import { buildTwin, setupDraft } from '../public/setup.js'
import { localRead } from '../public/intent.js'
test('setup separates actual fictional history from editable estimates', () => {
  for (const [id, opening, projected] of [
    ['student', 230, 250],
    ['salary', 640, 740],
    ['freelance', 405, 410],
  ]) {
    const draft = setupDraft(id)
    const { s, rows } = buildTwin(draft)
    assert.equal(s.opening, opening * 1000)
    assert.equal(project(s).before.close, projected * 1000)
    draft.fields.pay = '0'
    const edited = buildTwin(draft)
    assert.deepEqual(edited.rows, rows)
    assert.equal(edited.s.opening, s.opening)
    assert.ok(project(edited.s).before.close < projected * 1000)
  }
})
test('manual setup requires cash, assumes no past income and validates monthly days', () => {
  const draft = setupDraft('manual')
  assert.throws(() => buildTwin(draft), /amount/)
  draft.fields.balance = '٢٠٫٥'
  const { s, rows } = buildTwin(draft)
  assert.equal(rows.length, 1)
  assert.equal(s.rules.length, 0)
  assert.equal(project(s).before.close, 20500)
  Object.assign(draft.fields, { pay: '10', payDay: '32' })
  assert.throws(() => buildTwin(draft), /date/)
})
test('direct purchase questions still require a single unambiguous amount and date', () => {
  assert.equal(localRead('Can I buy a laptop for KD 150 on Thursday?').intent, 'expense')
  assert.equal(localRead('هل أقدر أشتري لابتوب بـ ١٥٠ د.ك الخميس؟').intent, 'expense')
  assert.equal(localRead('Can I buy a laptop for KD 150?').reason, 'date')
  assert.equal(localRead('Can I buy a laptop for KD 150 or KD 200 on Thursday?').intent, 'clarify')
})
const twin = fromHistory(parseCSV(presets.mariam), 'mariam')
const cost = { kind: 'cost', name: 'Books', amount: 15000, date: '2026-12-17', repeat: 'monthly' }
test('a safer purchase date is verified against the whole plan and stress is temporary', () => {
  const buy = { ...cost, amount: 150000, repeat: 'once' }
  const safe = laterPurchase(twin, [buy], 30, 0)
  assert.equal(safe.date, '2026-12-26')
  const { after } = project(twin, [{ ...buy, date: safe.date }], 30)
  assert.equal(stress(twin, after).both.low, -45000)
  assert.equal(after.low, 100000)
  assert.equal(laterPurchase(twin, [{ ...buy, amount: 300000 }], 30, 0), null)
})
test('income can be paused or reduced without duplicating a delayed receipt', () => {
  const receipt = project(twin).receipts[0].id
  const change = { ...cost, receipt, kind: 'adjust', date: '2026-12-25', amount: 0 }
  assert.equal(project(twin, [change], 30).after.close, 130000)
  assert.equal(project(twin, [{ ...change, amount: 90000 }], 30).after.close, 220000)
  assert.throws(
    () => project(twin, [change, { ...change, kind: 'delay', date: '2026-12-28' }]),
    /duplicate/
  )
})
test('personal baseline excludes booking and stress events', () => {
  const { before } = project({ ...twin, books: true, late: 3 })
  assert.deepEqual([before.low, before.close], [130000, 250000])
})
test('combines weekly and monthly costs with additional income, preserving fils', () => {
  const { after } = project(twin, [
    cost,
    { ...cost, repeat: 'weekly', name: 'Taxi', amount: 1250 },
    { ...cost, kind: 'income', amount: 20001 },
  ])
  assert.equal(after.close, 250000 - 15000 - 4 * 1250 + 20001)
})
test('monthly savings stop at the exact target with a smaller last transfer', () => {
  const { after, details } = project(twin, [{ ...cost, kind: 'save', target: 35001 }], 365)
  assert.equal(after.close, 470000 - 35001)
  assert.equal(details[0].count, 3)
  assert.equal(after.days[details[0].goal].date, '2027-02-17')
})
test('delaying a receipt removes it from the short window and pays only once later', () => {
  const delay = {
    kind: 'delay',
    name: 'Allowance',
    receipt: project(twin).receipts[0].id,
    date: '2027-01-15',
  }
  assert.equal(project(twin, [delay]).after.close, 130000)
  assert.equal(project(twin, [delay], 90).after.close, 290000)
  assert.throws(() => project(twin, [delay, delay]), /duplicate/)
})
test('short months and bills before same-day receipts', () => {
  const { after } = project(twin, [{ ...cost, date: '2026-12-31' }], 90)
  assert.equal(after.days.find((d) => d.date === '2027-02-28').events[0].value, -15000)
  const same = project(twin, [{ ...cost, amount: 110000, date: '2026-12-25' }]).after
  assert.equal(same.low, 20000)
  assert.equal(same.close, 140000)
  assert.equal(same.missing, 10000)
})
test('duplicate, sensitive or invalid entries cannot be applied', () => {
  for (const rows of [
    [cost, cost],
    [{ ...cost, name: 'otp 123456' }],
    [{ ...cost, date: '2027-02-30' }],
    [{ ...cost, amount: 0 }],
  ])
    assert.throws(() => project(twin, rows))
})

test('installment end is inclusive', () => {
  const { after, details } = project(twin, [{ ...cost, until: '2027-02-17' }], 365)
  assert.equal(after.close, 425000)
  assert.equal(details[0].count, 3)
  assert.throws(() => project(twin, [{ ...cost, until: '2026-12-01' }]), /date/)
})
