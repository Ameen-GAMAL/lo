// A preview is always key-free, even if the parent terminal has provider credentials.
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { server } from './server.js'
import { makeApi } from './api.js'

const app = server(makeApi({}))
async function listen(port) {
  app.listen(port, '127.0.0.1')
  await once(app, 'listening')
}
try {
  await listen(Number(process.env.PORT || 3001))
} catch (error) {
  if (error.code !== 'EADDRINUSE') throw error
  await listen(0)
}
const url = 'http://127.0.0.1:' + app.address().port + '/'
console.log('Offline rehearsal at ' + url)
console.log('Keep this window open. Press Ctrl+C to stop the preview.')
if (process.platform === 'win32' && process.env.LO_OPEN_BROWSER === '1') {
  spawn('explorer.exe', [url], { stdio: 'ignore' })
    .on('error', () => console.log('Open the link above in your browser.'))
    .unref()
}
