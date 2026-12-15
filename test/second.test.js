import test from 'node:test'
import assert from 'node:assert/strict'
import { phoneCase, purchase, preparePurchase, resolvePurchase } from '../public/purchase.js'
import { training, forecast, score } from '../public/replay.js'
import { observed } from '../public/observations.js'
test('standalone phone', () => {
  const r = purchase(phoneCase())
  assert.deepEqual(
    r.front.days.map((d) => d.close),
    [170000, 170000, 20000, 20000, 220000, 220000, 220000]
  )
  assert.deepEqual(
    r.shared.days.map((d) => d.close),
    [420000, 420000, 270000, 270000, 470000, 220000, 220000]
  )
  assert.deepEqual([r.front.low, r.shared.low, r.plan.buy, r.front.breach.day], [20000, 220000, 5, 2])
  assert.equal(purchase({ ...phoneCase(), income: 0 }).plan, null)
  assert.equal(purchase({ ...phoneCase(), incomeDay: 6 }).plan, null)
  assert.equal(purchase({ ...phoneCase(), price: 400000 }).plan, null)
  assert.equal(purchase({ ...phoneCase(), price: 100000 }).plan.buy, 0)
  assert.equal(resolvePurchase(preparePurchase(phoneCase()), 'stop').alternative, false)
})
test('June forecast frozen without withheld data', () => {
  const before = forecast(),
    original = JSON.stringify(before)
  assert.equal(training().length, 21)
  assert.throws(() => (before.days[0].close = 0))
  assert.equal(before.days[0].start, 200000)
  assert.equal(before.low, 60000)
  assert.equal(before.close, 200000)
  assert.equal(before.breach, null)
  assert.equal(before.days[17].close, 200000)
  const actual = observed(),
    metrics = score(before, actual)
  assert.equal(actual.low, 20000)
  assert.equal(actual.days[17].close, 20000)
  assert.equal(actual.close, 200000)
  assert.equal(actual.breach.date, '2026-06-18')
  assert.equal(actual.missing, 10000)
  assert.deepEqual(
    metrics.errors,
    Array.from({ length: 30 }, (_, i) => (i >= 14 && i <= 17 ? 180000 : 0))
  )
  assert.equal(metrics.mae, 24000)
  assert.equal(score(before, observed(15)).mae, 0)
  assert.equal(JSON.stringify(before), original)
  assert.deepEqual(forecast(), before)
})
