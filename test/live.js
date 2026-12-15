// Optional. Explicitly invoked on loopback only, with a capped key.
// No third-party browser scripts, file uploads, logging of input or provider output.
import { readFile } from 'node:fs/promises'
import { server } from '../server.js'
import { prepare, resolve, indexOfDay, fils } from '../public/core.js'
import { changesFor, localRead, observe, verifyChoice } from '../public/intent.js'
import { fromHistory, parseCSV } from '../public/history.js'
import { presets } from '../public/examples.js'
import { makeApi } from '../api.js'
if (!process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL) {
  console.error('Skipped. Configure a capped key and model in the private server environment.')
  process.exit(2)
}
const fixture = fromHistory(parseCSV(presets.mariam), 'mariam')
const cases = JSON.parse(await readFile(new URL('./holdout.json', import.meta.url), 'utf8'))
const app = server(
  makeApi({
    ...process.env,
    LO_MAX_CALLS: Math.min(Number(process.env.LO_MAX_CALLS || 12), process.argv.includes('--trials') ? 11 : 2),
  })
)
await new Promise((done) => app.listen(0, '127.0.0.1', done))
const url = 'http://127.0.0.1:' + app.address().port
async function post(path, payload) {
  const response = await fetch(url + '/api/' + path, {
    method: 'POST',
    headers: { Origin: url, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw Error('HTTP ' + response.status)
  return response.json()
}
try {
  const sample = {
    note: 'أنا بحوّل حصتي السبت مو الأربعاء، والباجي بيحوّلون الأربعاء.',
    days: 7,
    revision: 1,
    mode: 'chalet',
    language: 'ar',
  }
  const first = (await post('read', sample)).read
  if (first.quote !== sample.note || first.count !== 1 || first.date !== '2026-12-19')
    throw Error('review mismatch')
  // Only this synthetic, known fixture is approved in the test.
  const prepared = prepare({ ...fixture, ...changesFor(fixture, first) })
  const observation = observe(prepared, 1)
  const choice = verifyChoice(await post('next', observation), observation)
  const result = resolve(prepared, choice)
  if (choice !== 'minimum' || result.shared.extra !== 20000) throw Error('unexpected operation')
  console.log('PASS reviewed fictional decision and verified minimum')
  if (process.argv.includes('--trials')) {
    let clear = 0,
      paused = 0
    for (const [i, [note, expected, day]] of cases.entries()) {
      const local = localRead(note)
      if (expected == null) {
        if (local.reason) paused++
        console.log({ trial: i + 1, mode: 'local guard', paused: !!local.reason })
        continue
      }
      // The API accepts at most eight calls per rolling minute.
      if (i === 6) {
        console.log('Pausing 61 seconds for the request limit.')
        await new Promise((done) => setTimeout(done, 61000))
      }
      const r = (await post('read', { ...sample, note, revision: i + 2 })).read
      const ok = !r.reason && indexOfDay(r.date) === day && (r.count ?? fils(r.amount)) === expected
      if (ok) clear++
      console.log({ trial: i + 1, mode: 'provider + validation', ok })
    }
    console.log({ clear, paused })
    if (clear < 7 || paused !== 4) process.exitCode = 1
    await post('clarify', { day: 25, trend: 'variable-inflow', language: 'en', revision: 15 })
    console.log('PASS sanitized clarification')
  }
} catch (err) {
  console.error(
    'Live check stopped.',
    /^HTTP \d{3}$/.test(err.message) ? err.message : 'No validated result.'
  )
  process.exitCode = 1
} finally {
  app.close()
}
