import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../server.js'
import { makeApi } from '../api.js'
import { localRead, observe } from '../public/intent.js'
import { base, prepare } from '../public/core.js'
const sample = { note: 'Two friends pay Saturday', mode: 'chalet', days: 7, language: 'ar', revision: 4 }
const obs = observe(prepare({ ...base(), late: 2, rules: [{ day: 18, id: 'c', value: -100000 }] }), 5)
async function fixture(t, answer, timeout = 100, limit = 8) {
  const log = []
  const svc = server(
    makeApi(
      { OPENROUTER_API_KEY: 'not-a-real-secret', OPENROUTER_MODEL: 'testing', LO_MAX_CALLS: limit },
      answer,
      timeout,
      (m) => log.push(m)
    )
  )
  await new Promise((resolve) => svc.listen(0, '127.0.0.1', resolve))
  t.after(() => svc.close())
  const url = 'http://127.0.0.1:' + svc.address().port
  const call = (route, body, origin = url) =>
    fetch(
      url + '/api/' + route,
      body
        ? {
            method: 'POST',
            body: JSON.stringify(body),
            headers: { origin, 'Content-Type': 'application/json' },
          }
        : {}
    )
  return { url, call, log }
}
test('read → locally observed failure → next, plus isolated clarification', async (t) => {
  const { call, log } = await fixture(t, async ({ input }) => {
    if (input.note) return localRead(input.note)
    if (input.goal) {
      assert.deepEqual(input, obs)
      return { operation: 'earlier', revision: input.revision }
    }
    assert.deepEqual(input, { day: 25, trend: 'variable-inflow', language: 'en' })
    return { question: 'How much should I include each month?' }
  })
  assert.deepEqual(await (await call('mode')).json(), { configured: true })
  assert.deepEqual(await (await call('read', sample)).json(), {
    read: localRead(sample.note),
    revision: 4,
  })
  assert.deepEqual(await (await call('next', obs)).json(), { operation: 'earlier', revision: 5 })
  assert.equal(
    (await call('clarify', { revision: 4, day: 25, trend: 'variable-inflow', language: 'en' })).status,
    200
  )
  assert.equal(log.length, 3)
  assert(!JSON.stringify(log).includes(sample.note))
})
test('bad origin, extra fields and unsafe request never reach provider', async (t) => {
  const { call, log, url } = await fixture(t, () => {
    throw Error()
  })
  assert.equal((await call('read', sample, 'https://other.invalid')).status, 403)
  for (const b of [
    { ...sample, history: [] },
    { ...sample, note: 'otp 12345' },
    { ...sample, note: 'maybe later' },
  ])
    assert.equal((await call('read', b)).status, 400)
  assert.equal((await call('next', { ...obs, allowed: ['send'] })).status, 400)
  for (const path of ['/.env', '/server.js', '/api.js', '/api/bank', '/docs/spec.md'])
    assert.equal((await fetch(url + path)).status, 404)
  assert.equal(log.length, 0)
})
test('malformed provider, invented evidence, bad choice, rate ceiling', async (t) => {
  const { call } = await fixture(
    t,
    async ({ input }) =>
      input.note ? { ...localRead(input.note), quote: 'made up' } : { operation: 'send', revision: 5 },
    100,
    2
  )
  assert.equal((await call('read', sample)).status, 502)
  assert.equal((await call('next', obs)).status, 502)
  assert.equal((await call('read', sample)).status, 429)
})
test('timeout even when upstream does not abort', async (t) => {
  const { call } = await fixture(t, () => new Promise(() => {}), 20)
  assert.equal((await call('read', sample)).status, 504)
})

for (const model of [
  'upstage/solar-mini-4-5',
  'inclusionai/ling-3.0-flash',
  'mistralai/mistral-nemo',
  'openai/gpt-oss-20b',
  'meta/muse-ember-1.1:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'liquid/lfm-3-1.7b:free',
  'openai/gpt-4.1-mini',
  'google/gemini-2.5-flash-lite',
  'openai/gpt-5-mini',
]) {
  test('OpenRouter HTTP shape, schema and minimal context using stub for ' + model, async (t) => {
    const localFetch = globalThis.fetch
    const received = []
    const svc = server(
      makeApi(
        { OPENROUTER_MODEL: model, OPENROUTER_API_KEY: 'unit-test-placeholder' },
        undefined,
        1500,
        () => {}
      )
    )
    await new Promise((done) => svc.listen(0, '127.0.0.1', done))
    t.after(() => svc.close())
    const url = 'http://127.0.0.1:' + svc.address().port
    t.mock.method(globalThis, 'fetch', async (endpoint, init) => {
      assert.equal(endpoint, 'https://openrouter.ai/api/v1/chat/completions')
      assert.equal(init.redirect, 'error')
      const b = JSON.parse(init.body)
      assert.equal(b.model, model)
      assert.equal(b.response_format.json_schema.strict, true)
      assert.equal(b.response_format.json_schema.schema.additionalProperties, false)
      assert.equal(b.provider.require_parameters, true)
      assert.equal(b.provider.sort, 'price')
      if (model === 'openai/gpt-5-mini') {
        assert.equal(b.max_completion_tokens, 700)
        assert(!('temperature' in b))
      } else {
        assert.equal(b.temperature, 0)
        assert.equal(b.max_tokens, 700)
      }
      const input = JSON.parse(b.messages[1].content)
      received.push(input)
      return Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify(
                input.note ? localRead(input.note) : { revision: 5, operation: 'earlier' }
              ),
            },
          },
        ],
      })
    })
    for (const [route, body] of [
      ['read', sample],
      ['next', obs],
    ]) {
      const response = await localFetch(url + '/api/' + route, {
        method: 'POST',
        headers: { origin: url, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      assert.equal(response.status, 200)
      assert(!(await response.text()).includes('unit-test-placeholder'))
    }
    assert.deepEqual(Object.keys(received[0]).sort(), ['end', 'language', 'mode', 'note', 'start'])
    assert.deepEqual(received[1], obs)
  })
}

test('rolling limit handles simultaneous attempts and unlocks only after a minute', async (t) => {
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  const { call, log } = await fixture(t, async ({ input }) => localRead(input.note), 500, 10)
  const responses = await Promise.all(Array.from({ length: 12 }, () => call('read', sample)))
  assert.equal(responses.filter((r) => r.status === 200).length, 8)
  assert.equal(responses.filter((r) => r.status === 429).length, 4)
  assert.equal(log.length, 8)
  now += 59999
  assert.equal((await call('read', sample)).status, 429)
  now++
  assert.equal((await call('read', sample)).status, 200)
  assert.equal((await call('read', sample)).status, 200)
  now += 60000
  assert.equal((await call('read', sample)).status, 429)
  assert.deepEqual(await (await call('mode')).json(), { configured: false })
  assert.deepEqual(
    log.map((x) => x.id),
    Array.from({ length: 10 }, (_, i) => i + 1)
  )
})
test('key-bearing server does not enable AI for a forwarded request', async (t) => {
  const { url, log } = await fixture(t, async () => {
    throw Error('never invoked')
  })
  for (const headers of [
    { 'X-Forwarded-For': '192.0.2.1' },
    { Forwarded: 'for=192.0.2.1' },
    { 'X-Forwarded-Host': 'preview.example' },
    { 'X-Forwarded-Proto': 'https' },
  ]) {
    const response = await fetch(url + '/api/mode', { headers })
    assert.deepEqual(await response.json(), { configured: false })
    const read = await fetch(url + '/api/read', {
      method: 'POST',
      headers: { ...headers, origin: url, 'Content-Type': 'application/json' },
      body: JSON.stringify(sample),
    })
    assert.equal(read.status, 403)
  }
  assert.equal(log.length, 0)
})
