import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../server.js'
import { makeApi } from '../api.js'
import { localRead, observe } from '../public/intent.js'
import { base, prepare } from '../public/core.js'
const sample = { note: 'Two friends pay Saturday', mode: 'chalet', days: 7, language: 'ar', revision: 4 }
const obs = observe(prepare({ ...base(), late: 2, rules: [{ day: 18, id: 'c', value: -100000 }] }), 5)
async function fixture(t, answer, timeout = 100, limit = 8, directAgent = false, extraEnv = {}) {
  const log = []
  const svc = server(
    makeApi(
      {
        OPENROUTER_API_KEY: 'not-a-real-secret',
        OPENROUTER_MODEL: 'testing',
        LO_MAX_CALLS: limit,
        ...extraEnv,
      },
      answer,
      timeout,
      (m) => log.push(m),
      directAgent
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
test('direct agent stays available after eight requests', async (t) => {
  const { call } = await fixture(t, async () => localRead(sample.note), 100, 8, true)
  for (let i = 0; i < 9; i++) assert.equal((await call('read', sample)).status, 200)
  assert.equal((await (await call('mode')).json()).configured, true)
})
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
test('company AI only selects a stress test from bounded observations', async (t) => {
  const flags = { revision: 1, kind: 'hire', concentrated: true, tight: true, draining: true }
  const { call, log } = await fixture(t, async ({ input }) => {
    assert.deepEqual(Object.keys(input).sort(), Object.keys(flags).sort())
    return { revision: input.revision, operation: input.revision === 1 ? 'late' : 'approve' }
  })
  assert.equal((await call('company', { ...flags, payroll: 123 })).status, 400)
  assert.equal((await call('company', { ...flags, kind: 'other' })).status, 400)
  assert.equal((await call('company', { ...flags, draining: 'false' })).status, 400)
  assert.equal(log.length, 0)
  assert.deepEqual(await (await call('company', flags)).json(), { revision: 1, operation: 'late' })
  assert.equal((await call('company', { ...flags, revision: 2 })).status, 502)
})
test('decision agent accepts one verified question and a second, note-free explanation', async (t) => {
  const { call, log } = await fixture(
    t,
    async ({ input }) => {
      if (input.note)
        return {
          kind: 'hire',
          focus: 'engineeringPay',
          question: 'What is the salary per engineer?',
          facts: [{ field: 'engineering', quote: '3' }],
        }
      assert.ok(!JSON.stringify(input).includes('engineers'))
      assert.ok(input.allowed.includes('late'))
      return { operation: 'late', explanation: 'Check whether payroll falls before your client pays.' }
    },
    100,
    2
  )
  const request = { language: 'en', track: 'company', note: 'Hire 3 engineers', revision: 1 }
  const facts = {
    language: 'en',
    track: 'company',
    kind: 'hire',
    revision: 2,
    status: 'fits',
    strategy: 'original',
    alternative: false,
    short: true,
    driver: 'payroll',
    burn: false,
    concentrated: true,
    receipt: true,
  }
  assert.equal((await call('agent-read', { ...request, ledger: [] })).status, 400)
  assert.equal((await call('agent-explain', { ...facts, note: request.note })).status, 400)
  assert.equal(log.length, 0)
  assert.equal((await (await call('agent-read', request)).json()).fields.engineering, '3')
  assert.equal((await (await call('agent-explain', facts)).json()).operation, 'late')
  assert.equal((await call('agent-read', request)).status, 429)
  assert.equal(log.length, 2)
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

{
  test('OpenRouter free-only HTTP shape, schema and minimal context with stale paid configuration', async (t) => {
    const localFetch = globalThis.fetch
    const received = []
    const svc = server(
      makeApi(
        { OPENROUTER_MODEL: 'upstage/solar-mini-4-5', OPENROUTER_API_KEY: 'unit-test-placeholder' },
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
      assert.equal(b.model, 'z-ai/glm-5.3:free')
      assert.equal(b.response_format.json_schema.strict, true)
      assert.equal(b.response_format.json_schema.schema.additionalProperties, false)
      assert.equal(b.provider.require_parameters, true)
      assert.deepEqual(b.provider.max_price, { prompt: 0, completion: 0, request: 0 })
      assert.equal(b.max_tokens, 1800)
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

test('public agent accepts same-origin requests without an app-level minute cap', async (t) => {
  let calls = 0
  const log = []
  const svc = server(
    makeApi(
      {
        OPENROUTER_API_KEY: 'not-a-real-secret',
        LO_PUBLIC_AGENT: '1',
        LO_PUBLIC_AGENT_UNLIMITED: '1',
      },
      async ({ input }) => {
        calls++
        return localRead(input.note)
      },
      100,
      (entry) => log.push(entry),
      true
    )
  )
  await new Promise((resolve) => svc.listen(0, '127.0.0.1', resolve))
  t.after(() => svc.close())
  const url = 'http://127.0.0.1:' + svc.address().port
  const headers = {
    origin: 'https://lo.example',
    'x-forwarded-host': 'lo.example',
    'x-forwarded-proto': 'https',
    'sec-fetch-site': 'same-origin',
    'content-type': 'application/json',
  }
  assert.deepEqual(await (await fetch(url + '/api/mode')).json(), { configured: true })
  const accepted = await fetch(url + '/api/read', {
    method: 'POST',
    headers,
    body: JSON.stringify(sample),
  })
  assert.equal(accepted.status, 200)
  assert.equal(calls, 1)
  for (let i = 0; i < 9; i++) {
    const response = await fetch(url + '/api/read', {
      method: 'POST',
      headers,
      body: JSON.stringify(sample),
    })
    assert.equal(response.status, 200)
  }
  assert.equal(calls, 10)

  const rejected = await fetch(url + '/api/read', {
    method: 'POST',
    headers: { ...headers, origin: 'https://attacker.example', 'sec-fetch-site': 'cross-site' },
    body: JSON.stringify(sample),
  })
  assert.equal(rejected.status, 403)
  assert.equal(calls, 10)
  assert.equal(log.length, 10)
})

test('public preview keeps its request cap unless unlimited mode is explicitly enabled', async (t) => {
  const { call } = await fixture(
    t,
    async ({ input }) => localRead(input.note),
    100,
    10,
    true,
    { LO_PUBLIC_AGENT: '1' }
  )
  const responses = await Promise.all(Array.from({ length: 9 }, () => call('read', sample)))

  assert.equal(responses.filter((response) => response.status === 200).length, 8)
  assert.equal(responses.filter((response) => response.status === 429).length, 1)
})

test('public agent remains disabled unless explicitly enabled', async (t) => {
  const { url } = await fixture(t, async () => {
    throw Error('never invoked')
  }, 100, 8, true)
  const mode = await fetch(url + '/api/mode', { headers: { 'x-forwarded-host': 'preview.example' } })
  assert.deepEqual(await mode.json(), { configured: false })
  assert.equal(
    (
      await fetch(url + '/api/read', {
        method: 'POST',
        headers: {
          origin: 'https://preview.example',
          'x-forwarded-host': 'preview.example',
          'x-forwarded-proto': 'https',
          'content-type': 'application/json',
        },
        body: JSON.stringify(sample),
      })
    ).status,
    403
  )
})

const expectedRoutes = [
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'meta/muse-ember-1.1:free',
  'liquid/lfm-3-1.7b:free',
]
for (const [scenario, success, backup, expected] of [
  ['first success', 1, 'secondary', 1],
  ['rate limit', 2, 'secondary', 2],
  ['invalid JSON', 3, 'secondary', 3],
  ['failed grounding', 4, 'secondary', 4],
  ['all fail', 0, 'secondary', 4],
  ['missing backup', 0, '', 3],
  ['same key', 0, 'primary', 3],
]) {
  test('free failover: ' + scenario, async (t) => {
    let backupReads = 0
    const calls = []
    const env = {
      OPENROUTER_API_KEY: 'primary',
      OPENROUTER_MODEL: 'paid/override',
      get OPENROUTER_BACKUP_API_KEY() {
        backupReads++
        return backup
      },
    }
    const svc = server(makeApi(env, undefined, 1000, () => {}))
    await new Promise((resolve) => svc.listen(0, '127.0.0.1', resolve))
    t.after(() => svc.close())
    const origin = 'http://127.0.0.1:' + svc.address().port
    const local = globalThis.fetch
    t.mock.method(globalThis, 'fetch', async (url, init) => {
      const body = JSON.parse(init.body)
      calls.push([url, body.model, init.headers.Authorization, body.provider.max_price])
      if (calls.length === success)
        return Response.json({
          choices: [{ message: { content: JSON.stringify(localRead(sample.note)) } }],
        })
      if (calls.length === 1) return new Response('', { status: 429 })
      if (calls.length === 2) return new Response('broken')
      if (calls.length === 3)
        return Response.json({
          choices: [
            { message: { content: JSON.stringify({ ...localRead(sample.note), quote: 'invented' }) } },
          ],
        })
      throw Error('offline')
    })
    const response = await local(origin + '/api/read', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(sample),
    })
    assert.equal(response.status, success ? 200 : 502)
    assert.equal(backupReads, success && success < 4 ? 0 : 1)
    assert.deepEqual(
      calls,
      expectedRoutes
        .slice(0, expected)
        .map((model, i) => [
          'https://openrouter.ai/api/v1/chat/completions',
          model,
          'Bearer ' + (i === 3 ? 'secondary' : 'primary'),
          { prompt: 0, completion: 0, request: 0 },
        ])
    )
  })
}

test('second backup key runs only after primary routes and first backup fail', async (t) => {
  let firstBackupReads = 0
  let secondBackupReads = 0
  const calls = []
  const env = {
    OPENROUTER_API_KEY: 'primary',
    get OPENROUTER_BACKUP_API_KEY() {
      firstBackupReads++
      return 'first-backup'
    },
    get OPENROUTER_BACKUP_API_KEY_2() {
      secondBackupReads++
      return 'second-backup'
    },
  }
  const svc = server(makeApi(env, undefined, 1000, () => {}))
  await new Promise((resolve) => svc.listen(0, '127.0.0.1', resolve))
  t.after(() => svc.close())
  const origin = 'http://127.0.0.1:' + svc.address().port
  const local = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body)
    calls.push([body.model, init.headers.Authorization, body.provider.max_price])
    if (calls.length < 5) return new Response('', { status: 429 })
    return Response.json({
      choices: [{ message: { content: JSON.stringify(localRead(sample.note)) } }],
    })
  })
  const response = await local(origin + '/api/read', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(sample),
  })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { read: localRead(sample.note), revision: sample.revision })
  assert.equal(firstBackupReads, 1)
  assert.equal(secondBackupReads, 1)
  assert.deepEqual(calls, [
    ['z-ai/glm-5.3:free', 'Bearer primary', { prompt: 0, completion: 0, request: 0 }],
    ['nvidia/nemotron-3.5-super-vl:free', 'Bearer primary', { prompt: 0, completion: 0, request: 0 }],
    ['meta/muse-ember-1.1:free', 'Bearer primary', { prompt: 0, completion: 0, request: 0 }],
    ['liquid/lfm-3-1.7b:free', 'Bearer first-backup', { prompt: 0, completion: 0, request: 0 }],
    [
      'google/gemma-4-26b-a4b-it:free',
      'Bearer second-backup',
      { prompt: 0, completion: 0, request: 0 },
    ],
  ])
})

test('second backup key is skipped when it duplicates either earlier key', async () => {
  const { routesFor } = await import('../freeRoutes.js')
  const routes = [...routesFor({
    OPENROUTER_API_KEY: 'primary',
    OPENROUTER_BACKUP_API_KEY: 'first-backup',
    OPENROUTER_BACKUP_API_KEY_2: 'first-backup',
  })]
  assert.deepEqual(routes.map(({ model, key }) => [model, key]), [
    ['z-ai/glm-5.3:free', 'primary'],
    ['nvidia/nemotron-3.5-super-vl:free', 'primary'],
    ['meta/muse-ember-1.1:free', 'primary'],
    ['liquid/lfm-3-1.7b:free', 'first-backup'],
  ])
})

test('cancelled requests never reach a later model', async () => {
  const { tryRoutes } = await import('../freeRoutes.js')
  const controller = new AbortController()
  let calls = 0
  await assert.rejects(
    tryRoutes({ OPENROUTER_API_KEY: 'primary' }, controller.signal, {}, async () => {
      calls++
      controller.abort()
      throw Error('cancel')
    })
  )
  assert.equal(calls, 1)
})
