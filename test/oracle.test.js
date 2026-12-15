import { test } from 'node:test'
import assert from 'node:assert/strict'
import { base, simulate } from '../public/core.js'
// Independent exhaustive oracle over small values including indivisible fils.
// It does not use the production ledger, expansion or binary search.
function oracle(s, late, extra) {
  const share = Math.trunc(s.rent / 6),
    early = 5 - late
  const points = [s.opening]
  const add = (value) => points.push(points.at(-1) + value)
  const lows = [],
    closes = []
  for (let day = 0; day < 7; day++) {
    const from = points.length - 1
    if (day === 0) add(-s.advance)
    if (day === 2) add(early * (share + extra))
    if (day === 3) {
      add(s.advance - s.rent)
      add(-s.deposit)
    }
    if (day === s.expenses[0].day) add(-s.expenses[0].amount)
    if (day === 4) add(-s.fee)
    if (day === s.lateDay) add(late * share)
    if (day === 6) {
      add(s.deposit)
      add(-early * extra)
    }
    lows.push(Math.min(...points.slice(from)))
    closes.push(points.at(-1))
  }
  return { low: Math.min(...points), ok: Math.min(...points) >= s.reserve, lows, closes }
}
test('300 seeded ledgers vs independent exhaustive search in fils', () => {
  let seed = 90413
  function int(n) {
    seed = (seed * 16807) % 2147483647
    return seed % n
  }
  for (let i = 0; i < 300; i++) {
    const rent = 1 + int(200),
      fee = int(100)
    const s = {
      ...base(int(350)),
      rent,
      fee,
      reserve: int(75),
      deposit: int(145),
      advance: int(rent + 1),
      late: int(6),
      lateDay: 4 + int(3),
      expenses: [{ day: int(7), amount: 1 + int(60) }],
      rules: [{ day: 18, value: -fee, key: 'course', id: 'r' }],
    }
    const r = simulate(s),
      cap = Math.trunc(s.deposit / 6)
    const expected = oracle(s, s.late, 0)
    assert.equal(r.front.low, expected.low)
    assert.deepEqual(
      r.front.days.map((d) => d.close),
      expected.closes
    )
    assert.deepEqual(
      r.front.days.map((d) => d.low),
      expected.lows
    )
    assert.equal(r.organizer + 5 * r.share, s.rent)
    let best = null
    for (let l = s.late; l >= 0 && !best; l--) {
      for (let extra = 0; extra <= (l === 5 ? 0 : cap); extra++) {
        const result = oracle(s, l, extra)
        if (result.ok) {
          best = [l, extra]
          break
        }
      }
    }
    assert.deepEqual(r.plan && [r.plan.late, r.plan.extra], best, 'trial ' + i)
    const shared = oracle(s, s.late, best && best[0] === s.late ? best[1] : s.late === 5 ? 0 : cap)
    assert.equal(r.shared.low, shared.low)
    assert.deepEqual(
      r.shared.days.map((d) => d.close),
      shared.closes
    )
    assert.equal(r.shared.close, s.opening - r.organizer - s.expenses[0].amount - fee)
  }
})
