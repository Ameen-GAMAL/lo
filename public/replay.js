import { summarize, occurrences, indexOfDay, dateAt } from './core.js'
import { parseCSV, infer, total } from './history.js'
const JUNE = '2026-06-01'
export function training() {
  const lines = ['date,label,amount_kd', '2026-01-01,Opening,200']
  for (let month = 1; month <= 5; month++) {
    for (const [day, label, amount] of [
      ['05', 'Course', -120],
      ['10', 'Phone', -20],
      ['15', 'Allowance', 180],
      ['18', 'Transport', -40],
    ]) {
      lines.push(`2026-0${month}-${day},${label},${amount}`)
    }
  }
  return parseCSV(lines.join('\n'))
}
function freeze(obj) {
  if (obj && typeof obj === 'object') Object.values(obj).forEach(freeze)
  return Object.freeze(obj)
}
export function forecast() {
  const history = training()
  const rules = infer(history, JUNE)
  const events = rules.flatMap((r) =>
    occurrences(r, JUNE, 30).map((date) => ({
      id: r.id,
      key: r.label.toLowerCase(),
      value: r.value,
      day: indexOfDay(date, JUNE),
      order: r.value > 0 ? 60 : 40,
      source: 'pattern',
      rows: r.rows,
    }))
  )
  return freeze(summarize(total(history), 30000, events, 30, JUNE))
}
export function score(predicted, actual) {
  const errors = predicted.days.map((d, i) => Math.abs(d.close - actual.days[i].close))
  return {
    errors,
    mae: errors.reduce((a, b) => a + b, 0) / errors.length,
    missed: actual.days.filter((d, i) => d.low < 30000 && predicted.days[i].low >= 30000),
  }
}
