import { check, indexOfDay, money, within, summarize } from './core.js'

// This case has its own clock and uses integer fils throughout.
export const YEAR = '2027-01-01'
export const teams = ['engineering', 'risk', 'operations']
export const paths = ['hire', 'software', 'branch']
export const stresses = ['normal', 'late', 'lower', 'higher']
export const companySeed = Object.freeze({
  opening: 63000000,
  payroll: 18000000,
  rent: 4000000,
  systems: 3000000,
  contracts: 2000000,
  client: 20000000,
  other: 14000000,
  reserve: 20000000,
  engineering: 3,
  engineeringPay: 1500000,
  risk: 2,
  riskPay: 1050000,
  operations: 1,
  operationsPay: 900000,
  burden: 20,
  equipment: 1000000,
  priority: 0,
  wave: 4,
  annual: 24000000,
  subscription: 2200000,
  fitout: 24000000,
  running: 4500000,
  sales: 3000000,
  startMonth: 1,
  compareMonth: 4,
  upfrontCost: 0,
  monthlyCost: 0,
  upfrontIncome: 0,
  monthlyIncome: 0,
})
export const integerFields = {
  engineering: [0, 50],
  risk: [0, 50],
  operations: [0, 50],
  burden: [0, 100],
  priority: [0, teams.length - 1],
  wave: [2, 6],
  startMonth: [1, 12],
  compareMonth: [1, 12],
}
export const baseKeys = [
  'opening',
  'payroll',
  'rent',
  'systems',
  'contracts',
  'client',
  'other',
  'reserve',
]
export const scenarioKeys = {
  hire: [...teams.flatMap((k) => [k, k + 'Pay']), 'burden', 'equipment', 'priority', 'wave'],
  software: ['annual', 'subscription'],
  branch: ['fitout', 'running', 'sales'],
  custom: ['startMonth', 'compareMonth', 'upfrontCost', 'monthlyCost', 'upfrontIncome', 'monthlyIncome'],
}
export const operating = (x) => x.payroll + x.rent + x.systems + x.contracts
export const collected = (x) => x.client + x.other
export const companyHistory = () => {
  let balance = 46000000
  return [31000000, 33000000, 34000000].map((inflow) => {
    const opening = balance,
      cost = operating(companySeed)
    balance += inflow - cost
    return { opening, inflow, cost, close: balance }
  })
}
export function validateCompany(x, kind) {
  for (const k of Object.keys(companySeed)) {
    if (integerFields[k]) within(x[k], ...integerFields[k])
    else money(x[k])
  }
  check(
    teams.some((k) => x[k]),
    'headcount'
  )
  for (const k of teams) if (x[k]) money(x[k + 'Pay'], 1, 10000000)
  money(x.equipment, 0, 10000000)
  money(x.annual, 1)
  money(x.subscription, 1)
  check(x.fitout || x.running, 'branch')
  if (kind === 'custom') {
    check(x.startMonth !== x.compareMonth, 'sameMonth')
    check(x.upfrontCost || x.monthlyCost || x.upfrontIncome || x.monthlyIncome, 'cashFlow')
  }
}
export function staff(x) {
  const count = teams.reduce((n, k) => n + x[k], 0)
  // Split by department priority. A single hire is deferred to wave two.
  let remaining = Math.floor(count / 2)
  const order = [teams[x.priority], ...teams.filter((_, i) => i !== x.priority)]
  const rows = order.map((k) => {
    const first = Math.min(remaining, x[k])
    remaining -= first
    return { key: k, count: x[k], first, rate: x[k + 'Pay'] }
  })
  const cost = (early) => {
    const n = rows.reduce((v, r) => v + (early ? r.first : r.count), 0)
    const pay = rows.reduce((v, r) => v + r.rate * (early ? r.first : r.count), 0)
    const extra = Math.ceil((pay * x.burden) / 100)
    return { n, pay, extra, total: pay + extra, setup: x.equipment * n }
  }
  return { rows, full: cost(false), first: cost(true) }
}

export const monthStart = (m) => new Date(Date.UTC(2027, m, 1)).toISOString().slice(0, 10)
const startDay = (m) => indexOfDay(monthStart(m), YEAR)
const withShock = (amount, shock, receipt = false) =>
  receipt
    ? shock === 'lower'
      ? Math.floor((amount * 9) / 10)
      : amount
    : shock === 'higher'
      ? Math.ceil((amount * 11) / 10)
      : amount

function simulatePlan(x, kind, months, shock, variant, start) {
  const end = startDay(months),
    entries = []
  const payroll = staff(x)
  let cost = 0,
    extraIncome = 0
  const receipt = (n) => withShock(n, shock, true)
  const out = (n) => withShock(n, shock)
  const alt = variant === 'alternative',
    base = variant === 'base'
  for (let m = 0; m < months; m++) {
    const add = (key, d, value, increment = false) => {
      const day = startDay(m) + d - 1
      if (!value || day >= end) return
      entries.push({ key, day, value, id: key + '-' + m, order: value < 0 ? 20 : 60, increment })
      if (increment) {
        if (value < 0) cost -= value
        else extraIncome += value
      }
    }
    add('rent', 5, -out(x.rent))
    add('systems', 10, -out(x.systems))
    add('contracts', 15, -out(x.contracts))
    add('payroll', 20, -out(x.payroll))
    add('client', 25 + (m === 0 && shock === 'late' ? 30 : 0), receipt(x.client))
    add('other', 27, receipt(x.other))
    if (base || m < start) continue
    if (kind === 'hire') {
      const { full, first } = payroll
      const early = alt && m < x.wave - 1
      const hires = early ? first : full
      if (m === start) add('equipment', 2, -hires.setup, true)
      if (alt && m === x.wave - 1) add('equipment', 2, -(full.setup - first.setup), true)
      add('newPay', 20, -hires.pay, true)
      add('burden', 20, -hires.extra, true)
    } else if (kind === 'software') {
      if (alt) add('subscription', 2, -x.subscription, true)
      else if (m === start) add('annual', 2, -x.annual, true)
    } else if (kind === 'custom') {
      if (m === start) {
        add('upfrontCost', 2, -x.upfrontCost, true)
        add('upfrontIncome', 27, receipt(x.upfrontIncome), true)
      }
      add('monthlyCost', 10, -x.monthlyCost, true)
      add('monthlyIncome', 27, receipt(x.monthlyIncome), true)
    } else {
      if (m === start) add('fitout', 2, -x.fitout, true)
      add('running', 10, -x.running, true)
      if (m >= start + 2) add('sales', 27, receipt(x.sales), true)
    }
  }
  const ledger = summarize(x.opening, x.reserve, entries, end, YEAR)
  const monthly = Array.from({ length: months }, (_, m) => {
    const days = ledger.days.slice(startDay(m), startDay(m + 1))
    const events = days.flatMap((d) => d.events).filter((e) => e.id !== 'opening')
    const incoming = events.reduce((v, e) => v + Math.max(0, e.value), 0)
    const spending = events.reduce((v, e) => v - Math.min(0, e.value), 0)
    const opening = days[0].start
    const low = Math.min(opening, ...events.map((e) => e.balance))
    return { opening, low, incoming, spending, close: days.at(-1).close, events }
  })
  const flow =
    receipt(x.client) +
    receipt(x.other) -
    ['payroll', 'rent', 'systems', 'contracts'].reduce((v, k) => v + out(x[k]), 0)
  const recurring = base
    ? 0
    : kind === 'hire'
      ? payroll.full.total
      : kind === 'custom'
        ? x.monthlyCost - receipt(x.monthlyIncome)
        : kind === 'branch'
          ? x.running - receipt(x.sales)
          : alt
            ? x.subscription
            : 0
  return { ...ledger, monthly, variant, start, extraIncome, cost, net: flow - recurring }
}

// Use the same transaction order as the comparison, before any proposal is added.
export function companyBaseline(base) {
  const x = { ...companySeed, ...base }
  validateCompany(x, 'base')
  return simulatePlan(x, 'base', 1, 'normal', 'base', 0)
}

export function compareCompany(x, kind, months = 6, shock = 'normal') {
  validateCompany(x, kind)
  const custom = kind === 'custom'
  check((paths.includes(kind) || custom) && [6, 12].includes(months) && stresses.includes(shock))
  if (custom) check(Math.max(x.startMonth, x.compareMonth) <= months, 'horizon')
  const run = (v, start = 0) => simulatePlan(x, kind, months, shock, v, start)
  const base = run('base'),
    now = run('now', custom ? x.startMonth - 1 : 0),
    alternative = run('alternative', custom ? x.compareMonth - 1 : kind === 'branch' ? 3 : 0)
  let delayed = null
  // Do not claim a safe launch if the reserve is breached before that launch.
  if (!now.feasible && !alternative.feasible) {
    for (let m = now.start + 1; m < months; m++) {
      const test = run('delayed', m)
      if (test.feasible) {
        delayed = test
        break
      }
    }
  }
  const choice = now.feasible ? now : alternative.feasible ? alternative : delayed
  const payroll = staff(x)
  // Each extra person in this priority order can only increase outflows.
  // Search verified January-only prefixes, never extrapolate from average pay.
  let capacity = null
  if (kind === 'hire' && base.feasible) {
    let lo = 0,
      hi = payroll.full.n
    while (lo < hi) {
      const n = Math.ceil((lo + hi) / 2)
      let left = n
      const subset = { ...x }
      for (const { key: k } of payroll.rows) {
        subset[k] = Math.min(left, x[k])
        left -= subset[k]
      }
      if (simulatePlan(subset, kind, months, shock, 'now', 0).feasible) lo = n
      else hi = n - 1
    }
    capacity = lo
  }
  return { base, now, alternative, delayed, choice, months, shock, kind, x, staff: payroll, capacity }
}

// No names, notes, exact balances or payroll numbers leave the simulation.
export function riskFlags(result) {
  const { x, kind, now, alternative } = result
  return {
    kind,
    concentrated: x.client * 2 >= collected(x) && x.client > 0,
    tight: !now.feasible || !alternative.feasible,
    draining: now.net < 0,
  }
}
// Hold the launch schedule fixed while comparing shocks. Only then re-plan.
export function testCompanyPlan(r, plan, shock) {
  check(stresses.slice(1).includes(shock))
  return simulatePlan(r.x, r.kind, r.months, shock, plan.variant, plan.start)
}
export function stressSweep(r) {
  const plan = r.choice || r.now
  const lows = stresses.slice(1).map((shock) => ({
    shock,
    low: testCompanyPlan(r, plan, shock).low,
  }))
  const worst = lows.reduce((a, b) => (a.low <= b.low ? a : b))
  return { plan, lows, worst }
}
