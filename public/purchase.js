import { summarize, within, money, check, WINDOWS } from './core.js'
export const phoneCase = () => ({
  opening: 420000,
  reserve: 100000,
  price: 250000,
  bill: 150000,
  income: 200000,
  buy: 0,
  billDay: 2,
  incomeDay: 4,
  days: 7,
})
export function preparePurchase(s) {
  check(WINDOWS.includes(s.days), 'date')
  for (const n of [s.opening, s.bill, s.income, s.reserve]) money(n)
  money(s.price, 1)
  for (const day of [s.buy, s.incomeDay, s.billDay]) within(day, 0, 364)
  check(s.buy < s.days, 'date')
  function run(buy) {
    const events = [
      { id: 'bill', source: 'confirmed', key: 'bill', day: s.billDay, value: -s.bill, order: 40 },
      { id: 'income', source: 'expected', key: 'salary', day: s.incomeDay, value: s.income, order: 60 },
      { id: 'phone', source: 'proposed', key: 'phone', day: buy, value: -s.price, order: 41 },
    ]
    return {
      ...summarize(
        s.opening,
        s.reserve,
        events.filter((e) => e.day < s.days && e.value),
        s.days
      ),
      buy,
    }
  }
  const front = run(s.buy)
  return { s, front, run, allowed: front.feasible ? ['compare', 'stop'] : ['postpone', 'stop'] }
}
export function resolvePurchase(p, op = p.allowed[0]) {
  check(p.allowed.includes(op), 'operation')
  const { s, front, run } = p
  const proposed = s.incomeDay + 1
  const shared =
    op !== 'stop' && s.income > 0 && proposed > s.buy && proposed < s.days ? run(proposed) : null
  check(!shared || shared.close === front.close)
  const plan = front.feasible ? front : shared?.feasible ? shared : null
  return { ...p, shared: shared || front, alternative: !!shared, plan, operation: op }
}
export const purchase = (s) => resolvePurchase(preparePurchase(s))
