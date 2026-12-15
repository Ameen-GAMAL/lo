import { check, validDate, fils, sensitive, START, base } from './core.js'
export function parseCSV(raw) {
  check(typeof raw === 'string' && new TextEncoder().encode(raw).length <= 100000, 'size')
  const lines = raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
  check(lines.shift() === 'date,label,amount_kd', 'header', 1)
  check(lines.length > 0 && lines.length <= 200, 'size')
  const seen = new Set()
  return lines
    .map((line, i) => {
      const row = i + 2
      const [date, name, amount, ...rest] = line.split(',')
      check(
        rest.length === 0 &&
          name &&
          amount &&
          name.trim().length <= 60 &&
          /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .+_\-/]*$/u.test(name.trim()),
        'format',
        row
      )
      check(validDate(date) && date < START, 'historyDate', row)
      const label = name.trim(),
        norm = label.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ')
      check(!sensitive(name), 'private', row)
      check((i === 0) === (norm === 'opening'), 'opening', row)
      let value
      try {
        value = fils(amount, true)
      } catch {
        check(false, 'amount', row)
      }
      const signature = JSON.stringify([date, norm, value])
      check(!seen.has(signature), 'duplicate', row)
      seen.add(signature)
      return { date, label, norm, value, row }
    })
    .map((entry, i, all) => {
      check(entry.date >= all[0].date, 'historyDate', entry.row)
      return entry
    })
}
export async function readCSV(file) {
  check(file && file.size <= 100000, 'size')
  let buffer
  try {
    buffer = await file.arrayBuffer()
  } catch {
    check(false, 'fileAccess')
  }
  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    check(false, 'utf')
  }
  return parseCSV(text)
}
export const total = (rows) => rows.reduce((sum, e) => sum + e.value, 0)
const month = (d) => 12 * Number(d.slice(0, 4)) + Number(d.slice(5, 7))
export function infer(rows, from = START) {
  const groups = new Map()
  for (const entry of rows.slice(1)) {
    if (!entry.value) continue
    const key = JSON.stringify([entry.norm, Math.sign(entry.value), entry.date.slice(-2)])
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(entry)
  }
  const rules = []
  for (const items of groups.values()) {
    if (items.length < 3) continue
    items.sort((a, b) => a.date.localeCompare(b.date))
    const three = items.slice(-3),
      last = three.at(-1)
    if (
      three.some((e, i) => month(e.date) !== month(last.date) - 2 + i) ||
      (items.length > 3 && items.at(-4).date === three[0].date)
    )
      continue
    const fixed = three.every((e) => e.value === last.value),
      positive = last.value > 0
    const key =
      last.norm === 'course' && !positive
        ? 'course'
        : last.norm === 'top-up' && positive
          ? 'income'
          : positive
            ? 'credit'
            : 'debit'
    rules.push({
      id: 'rule' + rules.length,
      key,
      label: last.label,
      day: +last.date.slice(-2),
      value: fixed ? last.value : 0,
      positive,
      variable: !fixed,
      rows: three.map((e) => e.row),
      source: fixed ? 'pattern' : 'unconfirmed',
      from,
    })
  }
  return rules
}
export function fromHistory(rows, profile) {
  const rules = infer(rows)
  if (profile === 'mariam' || profile === 'faisal') {
    const income = rules.find((r) => r.key === 'income')
    Object.assign(income, { value: profile === 'mariam' ? 120000 : 60000, source: 'preset' })
  }
  return { ...base(total(rows)), rules }
}
