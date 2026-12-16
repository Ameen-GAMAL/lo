import { makeApi } from '../api.js'

const securityHeaders = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
}

function requestWithParsedBody(req) {
  if (req.body === undefined) return req
  const body = Buffer.isBuffer(req.body)
    ? req.body.toString('utf8')
    : typeof req.body === 'string'
      ? req.body
      : JSON.stringify(req.body)
  return {
    headers: req.headers,
    socket: req.socket,
    method: req.method,
    setEncoding() {},
    async *[Symbol.asyncIterator]() {
      if (body) yield body
    },
  }
}

export function makeVercelHandler(env = process.env, log = console.info) {
  const api = makeApi(env, undefined, undefined, log, true)

  return async function vercelHandler(req, res) {
    for (const [name, value] of Object.entries(securityHeaders)) res.setHeader(name, value)

    let path
    try {
      path = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`).pathname
    } catch {
      return res.writeHead(400).end()
    }
    if (!path.startsWith('/api/')) return res.writeHead(404).end('404')
    return api(requestWithParsedBody(req), res, path)
  }
}

export default makeVercelHandler()
