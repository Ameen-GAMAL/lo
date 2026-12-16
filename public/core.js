export const START = '2026-12-14',
  WINDOWS = [7, 30, 90, 365],
  MAX = 999999999
export const isIncomeRule = (r) => ['income', 'salary', 'allowance', 'client', 'credit'].includes(r.key)
export function check(ok, code = 'invalid', row) {
  if (!ok) throw Object.assign(new Error(code), { row })
}
export const normalize = (s) =>
  String(s)
    .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 15))
    .replaceAll('٫', '.')
export function fils(s, signed = false) {
  const value = normalize(s)
    .trim()
    .replace(signed ? /^\+(?=\d)/ : /^$/, '')
  check(/^-?\d{1,6}(\.\d{1,3})?$/.test(value) && (signed || !value.startsWith('-')), 'amount')
  const [kd, dec = ''] = value.replace('-', '').split('.')
  return (value.startsWith('-') ? -1 : 1) * (Number(kd) * 1000 + Number(dec.padEnd(3, '0')))
}
export function decimal(n) {
  check(Number.isSafeInteger(n))
  return (
    (n < 0 ? '-' : '') +
    Math.floor(Math.abs(n) / 1000) +
    (n % 1000
      ? '.' +
        String(Math.abs(n) % 1000)
          .padStart(3, '0')
          .replace(/0+$/, '')
      : '')
  )
}
export const dateAt = (i, start = START) =>
  new Date(Date.parse(start) + 86400000 * i).toISOString().slice(0, 10)
export const validDate = (s) =>
  /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && dateAt(0, s) === s
export const indexOfDay = (date, start = START) => (Date.parse(date) - Date.parse(start)) / 86400000
export const money = (n, min = 0, max = MAX) =>
  check(Number.isSafeInteger(n) && n >= min && n <= max, 'amount')
export const within = (i, min = 0, max = 364) =>
  check(Number.isInteger(i) && i >= min && i <= max, 'date')
export const sensitive = (s) =>
  /(?:\d[ -]?){9,}|KW\d{2}[A-Z]{4}|(?:\d[ .-]?){13,}|\b(?:iban|password|passcode|otp|pin|swift|verification code|one.time (?:code|password)|security code|routing number|passphrase|cvv|cvc|api[_ -]?key|secret|token|account number|card number)\b|sk-[\w-]{8,}|كلمة (المرور|السر)|رمز (الدخول|التحقق)|رقم (الحساب|البطاقة)|آيبان|ا[يى]بان|[\w.-]+@[\w.-]+\./i.test(
    normalize(s)
  )
export const base = (opening = 230000) => ({
  opening,
  reserve: 30000,
  rent: 180000,
  advance: 60000,
  deposit: 120000,
  late: 0,
  lateDay: 5,
  books: false,
  expenses: [],
  rules: [],
  days: 7,
})
export function summarize(opening, reserve, events, count, start = START) {
  money(opening, -200 * MAX, 200 * MAX)
  money(reserve)
  within(count, 1, 365)
  check(validDate(start), 'date')
  let balance = opening,
    low = opening,
    breach = null,
    lowest,
    days = []
  const ids = new Set()
  const ordered = [
    { id: 'opening', key: 'opening', order: 0, day: 0, value: 0, source: 'opening' },
    ...events,
  ].sort((a, b) => a.day - b.day || a.order - b.order)
  let cursor = 0
  for (let i = 0; i < count; i++) {
    const date = dateAt(i, start),
      row = { date, start: balance, events: [], low: balance }
    while (cursor < ordered.length && ordered[cursor].day === i) {
      const e = ordered[cursor++]
      check(e.id && !ids.has(e.id), 'duplicate')
      ids.add(e.id)
      money(e.value, -5 * MAX, 5 * MAX)
      within(e.order, 0, 100)
      balance += e.value
      const item = { ...e, date, balance }
      if (balance < reserve && !breach) breach = item
      if (!lowest || balance < low) {
        lowest = item
        low = balance
      }
      row.low = Math.min(row.low, balance)
      row.events.push(item)
    }
    days.push({ ...row, close: balance })
  }
  check(cursor === ordered.length, 'date')
  return {
    days,
    low,
    lowest,
    breach,
    feasible: !breach,
    close: balance,
    gap: Math.max(0, -low),
    missing: Math.max(0, reserve - low),
  }
}
export function occurrences(rule, start = START, count = 365) {
  const { day, from = start, until } = rule
  within(day, 1, 31)
  check(validDate(from) && (!until || (validDate(until) && until >= from)), 'date')
  let dates = []
  for (let i = 0; i < count; i++) {
    const date = dateAt(i, start)
    if (date < from || (until && date > until)) continue
    const d = Number(date.slice(-2))
    if (d === day || (d < day && dateAt(i + 1, start).endsWith('-01'))) {
      check(d === day || rule.clamp, 'clamp')
      dates.push(date)
    }
  }
  return dates
}
export function personalEvents(s) {
  const events = [],
    seen = new Set()
  function push(e) {
    // For built-in categories "Top-up" and "Course" are display labels.
    // An identical manual top-up must not count a second time.
    const label = ['credit', 'debit'].includes(e.key)
      ? e.label?.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ')
      : null
    const signature = JSON.stringify([e.key, label, e.day, e.value])
    check(!seen.has(signature), 'duplicate')
    seen.add(signature)
    if (e.day < s.days) events.push(e)
  }
  if (s.books) push({ key: 'books', id: 'books', day: 3, order: 40, value: -25000, source: 'stress' })
  for (const [i, e] of s.expenses.entries()) {
    money(e.amount, 1)
    within(e.day)
    check(!(s.books && e.day === 3 && e.amount === 25000), 'duplicate')
    push({
      key: 'expense',
      day: e.day,
      id: 'expense' + i,
      source: e.source || 'confirmed',
      order: 40,
      value: -e.amount,
    })
  }
  for (const r of s.rules) {
    money(r.value, -MAX)
    // Omitted rules have no dates to expand or move, even on the 29th–31st.
    if (!r.value) {
      check(!r.move, 'date')
      continue
    }
    const dates = occurrences(r)
    if (r.move) {
      check(
        r.value > 0 &&
          dates.includes(r.move.date) &&
          validDate(r.move.to) &&
          r.move.to > r.move.date &&
          r.move.to <= dateAt(364) &&
          !dates.includes(r.move.to),
        'date'
      )
    }
    for (const date of dates) {
      const delayed = r.move?.date === date
      push({
        key: r.key,
        label: r.label,
        day: indexOfDay(delayed ? r.move.to : date),
        id: r.id + date,
        ruleId: r.id,
        order: r.value > 0 ? 60 : 40,
        value: r.value,
        source: delayed ? 'delayed' : r.source,
        rows: r.rows,
        original: delayed ? date : null,
      })
    }
  }
  return events
}
export function prepare(s) {
  check(WINDOWS.includes(s.days), 'date')
  money(s.rent, 1)
  money(s.advance, 0, s.rent)
  money(s.deposit)
  money(s.reserve)
  within(s.late, 0, 5)
  within(s.lateDay, 4, 6)
  const other = personalEvents(s),
    cap = Math.floor(s.deposit / 6),
    share = Math.floor(s.rent / 6)
  function run(extra = 0, late = s.late) {
    within(late, 0, 5)
    money(extra, 0, cap)
    const early = 5 - late
    check(early || !extra)
    let events = [...other]
    function add(key, day, order, value, source = 'scenario', people) {
      if (value) events.push({ key, id: key, order, value, day, source, people })
    }
    add('advance', 0, 20, -s.advance)
    add('early', 2, 10, early * share, 'expected', early)
    add('extra', 2, 11, early * extra, 'proposed', early)
    add('rent', 3, 20, s.advance - s.rent)
    add('deposit', 3, 30, -s.deposit)
    add('late', s.lateDay, 50, late * share, 'expected', late)
    add('refund', 6, 70, s.deposit, 'conditional')
    add('repay', 6, 80, -early * extra, 'conditional', early)
    return { ...summarize(s.opening, s.reserve, events, s.days), late, extra }
  }
  const front = run(),
    max = run(s.late === 5 ? 0 : cap)
  const blocked = max.days.some(
    (d, i) =>
      (i < 2 && d.low < s.reserve) || (i >= 6 && d.close < s.reserve) || (i > 6 && d.low < s.reserve)
  )
  const allowed = front.feasible
    ? ['compare', 'stop']
    : max.feasible
      ? ['minimum', 'stop']
      : s.late && !blocked
        ? ['earlier', 'revisit']
        : ['revisit', 'stop']
  return { s, front, max, share, organizer: s.rent - 5 * share, cap, run, allowed }
}
export function resolve(p, operation = p.allowed[0]) {
  const { s, run, front, max, cap, allowed } = p
  check(allowed.includes(operation), 'operation')
  function minimum(late, upper) {
    let a = 0,
      b = upper.extra,
      best = upper
    while (a < b) {
      const m = Math.floor((a + b) / 2),
        trial = run(m, late)
      if (trial.feasible) {
        b = m
        best = trial
      } else a = m + 1
    }
    check(best.feasible && best.extra === a && (!a || !run(a - 1, late).feasible), 'minimum')
    return best
  }
  let shared = front.feasible ? front : max,
    proposal = null
  if (operation === 'minimum') shared = minimum(s.late, max)
  if (operation === 'earlier') {
    for (let late = s.late - 1; late >= 0; late--) {
      const trial = run(cap, late)
      if (trial.feasible) {
        proposal = minimum(late, trial)
        break
      }
    }
  }
  check(front.close === shared.close && (!proposal || proposal.close === front.close))
  return { ...p, shared, proposal, operation, plan: proposal || (shared.feasible ? shared : null) }
}
export const simulate = (s) => resolve(prepare(s))
