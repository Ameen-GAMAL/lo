import { test } from 'node:test'
import assert from 'node:assert/strict'
import { agentRequest } from '../agentApi.js'
import { inspectBudget } from '../key-check.js'
import { localRead, draftWeekday } from '../public/intent.js'
const parse = (track, note) =>
  agentRequest('/api/agent-read', { track, note, revision: 3, language: 'en' })
const ask = {
  kind: 'hire',
  focus: 'engineeringPay',
  question: 'What is the monthly salary per engineer?',
  facts: [{ field: 'engineering', quote: '٨' }],
}
test('agent only extracts facts the user supplied', () => {
  const request = parse('company', 'Hire ٨ engineers')
  assert.deepEqual(request.validate(ask).fields, { engineering: '8' })
  assert.deepEqual(
    request.validate({ ...ask, facts: [...ask.facts, { field: 'engineeringPay', quote: '' }] }).fields,
    { engineering: '8' }
  )
  assert.throws(() => request.validate({ ...ask, facts: [{ field: 'engineering', quote: '9' }] }))
  assert.throws(() => request.validate({ ...ask, question: 'Send a password?' }))
  assert.throws(() => parse('company', 'password 123456'))
  assert.throws(() => parse('company', 'Hire ٨٠ engineers').validate(ask))
  assert.throws(() => parse('personal', 'Hire ٨ engineers').validate(ask))
})
test('personal interpretation grounds the weekday and amount', () => {
  const result = parse('personal', 'Can I spend KD 150 on Thursday?').validate({
    kind: 'expense',
    focus: 'confirm',
    question: 'Are these details right?',
    facts: [
      { field: 'date', quote: 'Thursday' },
      { field: 'amount', quote: '150' },
    ],
  })
  assert.deepEqual(result.fields, { date: '2026-12-17', amount: '150' })
})
test('observations exclude private figures and restrict actions and invented amounts', () => {
  const body = {
    track: 'personal',
    kind: 'expense',
    language: 'en',
    revision: 6,
    alternative: true,
    short: true,
    driver: 'bill',
    strategy: 'otherDate',
    status: 'reserve',
    burn: false,
    concentrated: false,
    receipt: false,
  }
  const req = agentRequest('/api/agent-explain', body)
  const answer = { operation: 'expense', explanation: 'Waiting protects cash for the next bill.' }
  assert.equal(req.validate(answer).revision, 6)
  assert.throws(() => agentRequest('/api/agent-explain', { ...body, ledger: [] }))
  assert.throws(() => req.validate({ ...answer, operation: 'delay' }))
  assert.throws(() => req.validate({ ...answer, explanation: 'You have KD 80.' }))
})
test('agent limits are explicit and never accept renewable or uncapped keys', async () => {
  const check = (limit, reset = null, ceiling = 5) =>
    inspectBudget(
      'stub',
      async () => ({
        ok: true,
        json: async () => ({ data: { limit, limit_reset: reset, limit_remaining: 1 } }),
      }),
      ceiling
    )
  assert.equal((await check(5)).limit, 5)
  for (const limit of [100, null, 0, 5.01]) assert.ok((await check(limit)).error)
  assert.ok((await check(5, 'monthly')).error)
  assert.equal((await check(10, null, 10)).limit, 10)
  assert.ok((await check(10.01, null, 10)).error)
  assert.ok((await check(10, 'daily', 10)).error)
})
test('key-specific guardrails cannot be replaced with a workspace limit', async () => {
  const budget = {
    scope: 'api_key',
    limit_usd: 10,
    remaining_usd: 8,
    reset_interval: null,
    resets_at: null,
  }
  const verify = (change) =>
    inspectBudget(
      'stub',
      async () => Response.json({ data: { limit: null, budgets: [{ ...budget, ...change }] } }),
      10
    )
  assert.deepEqual(await verify({}), { limit: 10, remaining: 8 })
  for (const bad of [
    { scope: 'workspace' },
    { remaining_usd: 0 },
    { reset_interval: 'daily' },
    { limit_usd: 11 },
  ])
    assert.ok((await verify(bad)).error)
})
test('subscription fallback and weekday extraction use only stated terms', () => {
  const note = 'Could I add a KD 8 monthly subscription starting 2026-12-18?'
  const { intent, amount, date } = localRead(note, 365)
  assert.deepEqual([intent, amount, date], ['cost', '8', '2026-12-18'])
  assert.equal(localRead(note.replace('KD', 'USD'), 365).intent, 'clarify')
  assert.equal(draftWeekday('هل أقدر أشتري لابتوب الخميس؟'), '2026-12-17')
  assert.equal(draftWeekday('Thursday or Friday?'), '')
  assert.equal(draftWeekday('next Thursday?'), '')
  const draft = parse('personal', note).validate({
    kind: 'cost',
    focus: 'confirm',
    question: 'Confirm KD 99?',
    facts: [
      { field: 'amount', quote: '8' },
      { field: 'date', quote: date },
    ],
  })
  assert.equal(draft.fields.amount, '8')
  assert.equal(draft.question, 'Are these details correct?')
})
test('a late incoming payment cannot be presented as a beneficial strategy', () => {
  for (const [language, explanation] of [
    ['en', 'Shifting one client payment later can ease the timing pressure.'],
    ['ar', 'تأخير استلام دفعة من عميل يحمي السيولة.'],
  ]) {
    const req = agentRequest('/api/agent-explain', {
      language,
      track: 'company',
      kind: 'hire',
      revision: 5,
      strategy: 'staged',
      alternative: true,
      status: 'reserve',
      driver: 'payroll',
      receipt: true,
      concentrated: true,
      short: true,
      burn: false,
    })
    assert.deepEqual(req.validate({ operation: 'late', explanation }), {
      revision: 5,
      operation: 'late',
      explanation: '',
    })
  }
})
