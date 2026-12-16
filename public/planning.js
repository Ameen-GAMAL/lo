import {
  dateAt,
  validDate,
  indexOfDay,
  check,
  within,
  money,
  sensitive,
  occurrences,
  personalEvents,
  summarize,
  WINDOWS,
} from './core.js'

// A savings transfer removes spendable cash, not wealth.
export function project(s, items = [], days = 30) {
  check(WINDOWS.includes(days), 'date')
  const events = personalEvents({ ...s, days: 365, books: false })
  const baseline = events.filter((e) => e.day < days)
  const changes = [],
    moved = new Set()
  const seen = new Set()
  const replacements = new Map()
  const series = new Set()
  const details = items.map((item, i) => {
    const { kind, name, amount, date, repeat, target, receipt } = item
    check(['cost', 'income', 'save', 'delay', 'adjust'].includes(kind), 'invalid')
    check(name && name.length <= 55 && !sensitive(name), 'private')
    check(validDate(date), 'date')
    const day = indexOfDay(date)
    within(day)
    if (kind === 'adjust') {
      money(amount)
      const first = events.find((e) => e.id === receipt && e.day === day && e.value > 0)
      if (!first) return { invalid: true, net: 0, count: 0 }
      check(!series.has(first.ruleId), 'duplicate')
      series.add(first.ruleId)
      const affected = events.filter((e) => e.ruleId === first.ruleId && e.day >= day)
      for (const e of affected) replacements.set(e.id, amount)
      const present = affected.filter((e) => e.day < days)
      return {
        original: first,
        count: present.length,
        net: present.reduce((n, e) => n + amount - e.value, 0),
      }
    }
    if (kind === 'delay') {
      const e = events.find((x) => x.id === receipt && x.value > 0)
      if (!e || day <= e.day) return { invalid: true, net: 0, count: 0 }
      check(!moved.has(receipt), 'duplicate')
      moved.add(receipt)
      changes.push({ ...e, id: 'delay' + i, day, item: i })
      return {
        count: day < days ? 1 : 0,
        original: e,
        net: (day < days ? e.value : 0) - (e.day < days ? e.value : 0),
      }
    }
    money(amount, 1)
    if (kind === 'save') money(target, 1)
    check(['once', 'weekly', 'monthly'].includes(repeat), 'date')
    if (item.until)
      check(validDate(item.until) && item.until >= date && item.until <= dateAt(364), 'date')
    const schedule =
      repeat === 'monthly'
        ? occurrences({ day: Number(date.slice(-2)), from: date, clamp: true }).map((d) => indexOfDay(d))
        : repeat === 'weekly'
          ? Array.from({ length: Math.ceil((365 - day) / 7) }, (_, n) => day + 7 * n)
          : [day]
    let count = 0,
      net = 0,
      goal = null
    for (const d of schedule) {
      if (goal !== null || d >= days || (item.until && dateAt(d) > item.until)) break
      const value =
        kind === 'income' ? amount : kind === 'cost' ? -amount : -Math.min(amount, target + net)
      const signature = JSON.stringify([name.trim().toLowerCase(), kind, d, value])
      check(!seen.has(signature), 'duplicate')
      seen.add(signature)
      changes.push({ id: 'change' + i + '-' + d, day: d, value, order: value > 0 ? 60 : 40, item: i })
      net += value
      count++
      if (kind === 'save' && -net === target) goal = d
    }
    return { count, net, goal }
  })
  const revised = [
    ...baseline
      .filter((e) => !moved.has(e.id))
      .map((e) =>
        replacements.has(e.id) ? { ...e, value: replacements.get(e.id), adjusted: true } : e
      ),
    ...changes.filter((e) => e.day < days),
  ].filter((e) => e.value !== 0)
  for (const id of moved) check(!replacements.has(id), 'duplicate')
  const before = summarize(s.opening, s.reserve, baseline, days)
  const after = summarize(s.opening, s.reserve, revised, days)
  return { before, after, details, receipts: events.filter((e) => e.value > 0) }
}

// A one-off cost paid before income must move beyond every day it leaves below reserve.
// Verify the candidate against the full ledger, including events before the purchase.
export function laterPurchase(s, items, days, index, result = project(s, items, days)) {
  const x = items[index]
  if (
    !x ||
    x.kind !== 'cost' ||
    x.repeat !== 'once' ||
    result.after.feasible ||
    indexOfDay(x.date) >= days
  )
    return null
  const d = result.after.days.findLastIndex((row) => row.low < s.reserve) + 1
  if (d >= days || d <= indexOfDay(x.date)) return null
  const next = items.slice()
  next[index] = { ...x, date: dateAt(d) }
  try {
    const trial = project(s, next, days)
    if (!trial.after.feasible) return null
    return { date: dateAt(d), low: trial.after.low, close: trial.after.close }
  } catch (err) {
    if (err.message === 'duplicate') return null
    throw err
  }
}

export function stress(s, after) {
  const events = after.days.flatMap((row) => row.events).filter((e) => e.id !== 'opening')
  const next = events.find((e) => e.value > 0)
  const count = after.days.length
  const simulate = (rows) => summarize(s.opening, s.reserve, rows, count)
  const bill = { id: 'unexpected', value: -25000, order: 40, day: 0 }
  const delayed = next
    ? events.map((e) => (e === next ? { ...e, day: e.day + 7 } : e)).filter((e) => e.day < count)
    : null
  return {
    expense: simulate([...events, bill]),
    next,
    delay: delayed && simulate(delayed),
    both: delayed && simulate([...delayed, bill]),
  }
}
