import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { inspectBudget } from '../key-check.js'

test('guided budget check keeps only the cap and remaining amount, without following redirects', async () => {
  const result = await inspectBudget('placeholder', async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/key')
    assert.equal(options.redirect, 'error')
    assert.equal(options.headers.Authorization, 'Bearer placeholder')
    assert.ok(options.signal instanceof AbortSignal)
    return Response.json({
      data: { limit: 1, limit_reset: null, limit_remaining: 0.9, label: 'private' },
    })
  })
  assert.deepEqual(result, { limit: 1, remaining: 0.9 })
})
test('guided check stops for missing, excessive, renewing, exhausted or unverifiable budgets', async () => {
  const safe = { limit: 1, limit_reset: null, limit_remaining: 1 }
  for (const change of [
    { limit: null },
    { limit: 100 },
    { limit_reset: 'daily' },
    { limit_reset: undefined },
    { limit_remaining: 0 },
    { is_management_key: true },
    { is_provisioning_key: true },
  ]) {
    const result = await inspectBudget('placeholder', async () =>
      Response.json({ data: { ...safe, ...change } })
    )
    assert.ok(result.error)
  }
  for (const fail of [
    async () => new Response('private', { status: 401 }),
    async () => {
      throw Error('private')
    },
    async () => new Response('private'),
  ]) {
    const { error } = await inspectBudget('placeholder', fail)
    assert.ok(error && !error.includes('private'))
  }
})
test(
  'offline preview ignores inherited credentials and uses a free port on conflict',
  { timeout: 7000 },
  async (t) => {
    const { server } = await import('../server.js')
    const busy = server().listen(0, '127.0.0.1')
    await once(busy, 'listening')
    t.after(() => busy.close())
    const port = String(busy.address().port)
    const app = spawn(process.execPath, ['preview.js'], {
      env: {
        ...process.env,
        OPENROUTER_API_KEY: 'placeholder',
        OPENROUTER_MODEL: 'upstage/solar-mini-4-5',
        PORT: port,
        HOST: '0.0.0.0',
        LO_OPEN_BROWSER: '',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    t.after(() => app.kill())
    const [line] = await once(createInterface({ input: app.stdout }), 'line')
    const url = new URL(line.split(' ').at(-1))
    assert.equal(url.hostname, '127.0.0.1')
    assert.notEqual(url.port, port)
    assert.deepEqual(await (await fetch(url + 'api/mode')).json(), { configured: false })
  }
)
test(
  'private launcher uses free models, listens only locally and keeps the key private',
  { timeout: 7000 },
  async (t) => {
    const key = 'placeholder-for-private-launch'
    const app = spawn(process.execPath, ['private.js'], {
      env: {
        ...process.env,
        OPENROUTER_API_KEY: key,
        OPENROUTER_MODEL: '',
        HOST: '0.0.0.0',
        PORT: '0',
        LO_MAX_CALLS: '1',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    t.after(() => {
      if (app.exitCode === null) app.kill()
    })
    let out = ''
    app.stderr.on('data', (chunk) => {
      out += chunk
    })
    const lines = createInterface({ input: app.stdout })
    let url
    for await (const line of lines) {
      out += line
      if (line.includes('Private LŌ session')) {
        url = line.split(' ').at(-1)
        break
      }
    }
    assert.match(out, /Free models z-ai\/glm-5\.3:free/)
    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/)
    assert.equal(out.includes(key), false)
    assert.deepEqual(await (await fetch(url + '/api/mode')).json(), { configured: true })
    assert.deepEqual(
      await (await fetch(url + '/api/mode', { headers: { forwarded: 'for=192.0.2.2' } })).json(),
      { configured: false }
    )
    assert.equal((await (await fetch(url)).text()).includes(key), false)
    app.kill()
    await once(app, 'exit')
  }
)
