import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseCSV, infer, fromHistory, readCSV, total } from '../public/history.js'
import { dateAt, simulate, occurrences } from '../public/core.js'
const sample = (id) => readFileSync('public/samples/' + id + '.csv', 'utf8')
for (const [id, bill, income] of [
  ['mariam', 100000, 120000],
  ['faisal', 35000, 60000],
]) {
  test(id + ' download, upload, recurrence, explicit overrides', async () => {
    const raw = sample(id)
    const rows = await readCSV(new File([raw], id + '.csv'))
    assert.equal(total(rows), 230000)
    assert.deepEqual(rows, parseCSV('\uFEFF' + raw.replaceAll('\n', '\r\n')))
    const uploaded = fromHistory(rows),
      preset = fromHistory(rows, id)
    assert.deepEqual(
      uploaded.rules.map((r) => r.value),
      [-bill, 0]
    )
    assert.deepEqual(
      uploaded.rules.map((r) => r.rows),
      [
        [3, 5, 7],
        [4, 6, 8],
      ]
    )
    uploaded.rules[1].value = income
    assert.deepEqual(
      simulate({ ...uploaded, days: 365 }).shared.days.map((d) => d.close),
      simulate({ ...preset, days: 365 }).shared.days.map((d) => d.close)
    )
    assert.equal(total(rows), 230000)
  })
}
const raw = sample('mariam')
test('row errors & limits', async () => {
  for (const [input, code, row] of [
    [raw.replace('kd', 'kwd'), 'header', 1],
    [raw.replace('Opening', 'start'), 'opening', 2],
    [raw.replace('09-18', '09-31'), 'historyDate', 3],
    [raw.replace('Course', 'OTP 1234'), 'private', 3],
    [raw.replace('Course', '"Course, math"'), 'format', 3],
    [raw.replace('-100.000', '-100.0001'), 'amount', 3],
    [raw + '2026-09-18, COURSE ,-100\n', 'duplicate', 9],
    [raw.replace('09-18', '12-18'), 'historyDate', 3],
    [raw + '\n'.repeat(200), 'size'],
    ['x'.repeat(100001), 'size'],
  ]) {
    assert.throws(
      () => parseCSV(input),
      (e) => e.message === code && e.row === row
    )
  }
  await assert.rejects(() => readCSV(new File([new Uint8Array([255])], 'bad')), /utf/)
  await assert.rejects(
    () =>
      readCSV({
        size: 10,
        arrayBuffer: async () => {
          throw Error('denied')
        },
      }),
    /fileAccess/
  )
})
test('missing month, different sign or date does not trigger recurrence', () => {
  for (const x of [
    raw.replace('10-18', '10-19'),
    raw.replace('-100', '100'),
    raw.replace('11-18', '12-01'),
  ])
    assert.equal(infer(parseCSV(x)).length, 1)
})
test('all four horizons and assumption counts', () => {
  const s = fromHistory(parseCSV(raw), 'mariam')
  for (const [days, end, close, course, income] of [
    [7, '2026-12-20', 100000, 1, 0],
    [30, '2027-01-12', 220000, 1, 1],
    [90, '2027-03-13', 260000, 3, 3],
    [365, '2027-12-13', 440000, 12, 12],
  ]) {
    const r = simulate({ ...s, days })
    assert.equal(dateAt(days - 1), end)
    for (const path of [r.shared, r.front]) {
      assert.equal(path.close, close)
      const events = path.days.flatMap((d) => d.events)
      assert.deepEqual(
        ['course', 'income'].map((k) => events.filter((e) => e.key === k).length),
        [course, income]
      )
    }
  }
})
test('month-end confirmation and moving just one receipt', () => {
  assert.throws(() => occurrences({ day: 31 }), /clamp/)
  assert.deepEqual(occurrences({ day: 31, clamp: true }, undefined, 90), [
    '2026-12-31',
    '2027-01-31',
    '2027-02-28',
  ])
  const s = fromHistory(parseCSV(raw), 'mariam')
  s.days = 90
  s.rules[1].move = { date: '2026-12-25', to: '2027-01-01' }
  const r = simulate(s)
  assert.equal(r.front.days[11].close, 100000)
  assert.equal(r.front.days[18].close, 220000)
  assert.equal(r.front.close, 260000)
  s.rules[1].move.to = '2027-01-25'
  assert.throws(() => simulate(s), /date/)
})

import { fileError } from '../public/assumptions.js'
import { language } from '../public/ui.js'

test('all CSV error types have actionable localized text and preserve the row number', () => {
  for (const arabic of [false, true]) {
    languageFixture(arabic)
    for (const code of [
      'header',
      'opening',
      'format',
      'historyDate',
      'duplicate',
      'private',
      'amount',
      'size',
      'utf',
    ]) {
      const message = fileError({ message: code, row: 3 })
      assert.match(message, arabic ? /^الصف ٣ · [\u0600-\u06FF]/ : /^Row 3 · [A-Z]/, code)
      assert.doesNotMatch(message, /undefined|null/)
    }
  }
  languageFixture(false)
  function languageFixture(value) {
    globalThis.document = { documentElement: {} }
    try {
      language(value)
    } finally {
      delete globalThis.document
    }
  }
})

test('omitted month-end rule has no events and needs no clamp decision', () => {
  const rows = parseCSV(
    'date,label,amount_kd\n2026-07-01,Opening,260\n2026-08-30,A,-10\n2026-09-30,A,-10\n2026-10-30,A,-10'
  )
  const s = fromHistory(rows)
  s.days = 365
  assert.throws(() => simulate(s), /clamp/)
  s.rules[0].value = 0
  const r = simulate(s)
  assert.equal(r.shared.close, 200000)
  assert.equal(
    r.shared.days.flatMap((d) => d.events).some((e) => e.key === 'debit'),
    false
  )
})

test('manual and statement copies of the same scheduled top-up cannot inflate cash', () => {
  const s = fromHistory(parseCSV(raw), 'mariam')
  s.days = 30
  s.rules.push({ id: 'manual', key: 'income', day: 25, value: 120000, source: 'confirmed' })
  assert.throws(() => simulate(s), /duplicate/)
  s.rules[2].value = 1000
  assert.equal(simulate(s).front.close, 221000)
  const credits = ['Grant', 'Allowance'].map((label, i) => ({
    id: 'i' + i,
    key: 'credit',
    day: 25,
    value: 1000,
    label,
  }))
  assert.equal(simulate({ ...s, rules: credits }).front.close, 202000)
})
