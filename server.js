import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { api } from './api.js'
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  csv: 'text/csv',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  txt: 'text/plain',
}
export function server(handler = api) {
  return createServer(async (req, res) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'"
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cache-Control', 'no-store')
    try {
      let path = req.url.split('?')[0]
      if (path.startsWith('/api/')) return await handler(req, res, path)
      if (path === '/') path = '/index.html'
      const ext = path.split('.').pop()
      if (
        req.method !== 'GET' ||
        !/^\/(?:fonts\/|samples\/)?[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(path) ||
        !Object.hasOwn(types, ext)
      )
        throw Error()
      const data = await readFile(new URL('./public' + path, import.meta.url))
      res.setHeader('Content-Type', types[ext] + (ext === 'woff2' ? '' : ';charset=utf-8'))
      res.end(data)
    } catch {
      res.writeHead(404).end('404')
    }
  })
}
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3000),
    host = process.env.HOST || '127.0.0.1'
  server().listen(port, host, () => console.log('LŌ • http://' + host + ':' + port))
}
