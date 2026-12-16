import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { makeVercelHandler } from '../api/[...path].js'

function request({ url = '/api/mode', method = 'GET', body } = {}) {
  return {
    url,
    method,
    headers: {
      host: 'lo.example',
      origin: 'https://lo.example',
      'content-type': 'application/json',
      'sec-fetch-site': 'same-origin',
    },
    socket: { remoteAddress: '198.51.100.10' },
    setEncoding() {},
    async *[Symbol.asyncIterator]() {
      if (body !== undefined) yield body
    },
  }
}

function response() {
  return {
    status: 0,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name] = value
    },
    writeHead(status, headers = {}) {
      this.status = status
      Object.assign(this.headers, headers)
      return this
    },
    end(body = '') {
      this.body = body
      return this
    },
    once() {},
    off() {},
  }
}

async function call(handler, req) {
  const res = response()
  await handler(req, res)
  return res
}

test('Vercel handler enables the public agent without returning credentials', async () => {
  const handler = makeVercelHandler({
    LO_PUBLIC_AGENT: '1',
    OPENROUTER_API_KEY: 'test-only-placeholder',
  })
  const res = await call(handler, request())

  assert.equal(res.status, 200)
  assert.deepEqual(JSON.parse(res.body), { configured: true })
  assert.equal(res.headers['X-Content-Type-Options'], 'nosniff')
  assert.equal(res.headers['Cache-Control'], 'no-store')
  assert.ok(!res.body.includes('test-only-placeholder'))
})

test('Vercel handler validates parsed JSON before any provider call', async () => {
  const handler = makeVercelHandler({
    LO_PUBLIC_AGENT: '1',
    OPENROUTER_API_KEY: 'test-only-placeholder',
  })
  const req = request({ url: '/api/read', method: 'POST' })
  req.body = { unexpected: true }
  const res = await call(handler, req)

  assert.equal(res.status, 400)
  assert.deepEqual(JSON.parse(res.body), { error: 'invalid' })
})

test('Vercel handler keeps the raw JSON stream validation path', async () => {
  const handler = makeVercelHandler({
    LO_PUBLIC_AGENT: '1',
    OPENROUTER_API_KEY: 'test-only-placeholder',
  })
  const res = await call(
    handler,
    request({ url: '/api/read', method: 'POST', body: 'not-json' })
  )

  assert.equal(res.status, 400)
  assert.deepEqual(JSON.parse(res.body), { error: 'invalid' })
})

test('Vercel config publishes the static app and allows the API timeout window', async () => {
  const config = JSON.parse(
    await readFile(new URL('../vercel.json', import.meta.url), 'utf8')
  )

  assert.equal(config.outputDirectory, 'public')
  assert.equal(config.functions['api/[...path].js'].maxDuration, 35)
  assert.ok((await readFile(new URL('../public/index.html', import.meta.url))).byteLength > 0)
})
