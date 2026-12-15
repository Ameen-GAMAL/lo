import { summarize } from './core.js'
export function observed(allowanceDay = 19) {
  const events = [
    [5, 'course', -120000],
    [10, 'phone', -20000],
    [allowanceDay, 'allowance', 180000],
    [18, 'transport', -40000],
  ].map(([d, key, value]) => ({
    id: key,
    key,
    value,
    day: d - 1,
    order: value > 0 ? 60 : 40,
    source: 'observed',
  }))
  return summarize(200000, 30000, events, 30, '2026-06-01')
}
