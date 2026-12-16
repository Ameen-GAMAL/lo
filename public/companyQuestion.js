import { check, normalize, sensitive, fils, decimal } from './core.js'

// Suggestions fill a draft only. Nothing here writes to a forecast.
const monthNames = [
  /\bjan(?:uary)?\b|يناير/,
  /\bfeb(?:ruary)?\b|فبراير/,
  /\bmar(?:ch)?\b|مارس/,
  /\bapr(?:il)?\b|أبريل|ابريل/,
  /\bmay\b|مايو/,
  /\bjun(?:e)?\b|يونيو/,
  /\bjul(?:y)?\b|يوليو/,
  /\baug(?:ust)?\b|أغسطس|اغسطس/,
  /\bsep(?:t(?:ember)?)?\b|سبتمبر/,
  /\boct(?:ober)?\b|أكتوبر|اكتوبر/,
  /\bnov(?:ember)?\b|نوفمبر/,
  /\bdec(?:ember)?\b|ديسمبر/,
]
const roles = {
  engineering: /(\d{1,3})\s*(?:software\s+)?(?:engineer|developer|مبرمج|مهندس)/,
  risk: /(\d{1,3})\s*(?:risk|compliance|(?:محلل\p{L}*|موظف\p{L}*)?\s*(?:للمخاطر|مخاطر|امتثال))/u,
  operations: /(\d{1,3})\s*(?:operations?|(?:موظف\p{L}*)?\s*(?:للعمليات|عمليات))/u,
}
const moneyPattern =
  /(?:\b(?:kd|kwd)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:د\.?\s?ك|دينار|kd\b|kwd\b))/gi
export function questionDraft(text, force) {
  check(text.trim().length > 0, 'empty')
  check(
    text.length <= 450 && !sensitive(text) && !/[\u0000-\u0008\u202a-\u202e\u2066-\u2069]/.test(text),
    'private'
  )
  const q = normalize(text)
    .toLowerCase()
    .replace(/[\u064b-\u065f]/g, '')
    .replace(/(\d)[,٬](?=\d{3}(?:\D|$))/g, '$1')
  const counts = Object.entries(roles).map(([k, re]) => [k, re.exec(q)?.[1]])
  const named = counts.some(([, n]) => n)
  const hire = named || /\b(?:hiring|hires?|recruit|headcount)\b|توظيف|نوظف|تعيين|نعين/.test(q)
  const branch = /\b(?:branch|branches|office)\b|فرع|فروع/.test(q)
  const software = !hire && /\b(?:software|licenses?|licences?)\b|برمجي|برامج|ترخيص/.test(q)
  const kind =
    force ||
    ([hire, branch, software].filter(Boolean).length === 1
      ? hire
        ? 'hire'
        : branch
          ? 'branch'
          : 'software'
      : 'custom')
  const fields = {}
  if (kind === 'hire' && named) for (const [k, n] of counts) fields[k] = n || '0'
  // A total without named departments cannot tell us the payroll mix.
  if (kind === 'hire' && !named) Object.assign(fields, { engineering: '0', risk: '0', operations: '0' })
  const amounts = []
  if (!/[$€£]|\b(?:usd|eur|sar|aed)\b|دولار|ريال|درهم|[-−]\s*\d/.test(q)) {
    for (const m of q.matchAll(moneyPattern)) {
      if (/[.,\d]/.test(q[m.index - 1] || '') || /^[.,]\d/.test(q.slice(m.index + m[0].length))) continue
      try {
        amounts.push(decimal(fils(m[1] || m[2])))
      } catch {
        /* ask for a valid figure instead */
      }
    }
  }
  const monthly = /month|شهري|كل شهر/.test(q)
  if (kind === 'custom') {
    Object.assign(fields, { upfrontCost: '', monthlyCost: '', upfrontIncome: '', monthlyIncome: '' })
    const matches = monthNames
      .map((re, i) => ({ at: q.search(re), month: i + 1 }))
      .filter((m) => m.at >= 0)
      .sort((a, b) => a.at - b.at)
      .map((m) => m.month)
    const start = matches[0] || 1
    fields.startMonth = String(start)
    fields.compareMonth = String(matches[1] || (start < 10 ? start + 3 : start === 12 ? 9 : 12))
    if (amounts.length === 1) {
      const incoming =
        /\b(?:save|receive|income|savings|earn|collect|revenue)\b|إيراد|ايراد|تحصيل|دخل|نوفر|توفير|نستلم/.test(
          q
        )
      fields[(monthly ? 'monthly' : 'upfront') + (incoming ? 'Income' : 'Cost')] = amounts[0]
    }
  }
  if (kind === 'hire' && amounts.length === 1 && /salary|each|per hire|راتب|لكل موظف/.test(q)) {
    for (const [k, n] of counts) if (n) fields[k + 'Pay'] = amounts[0]
  }
  if (kind === 'software') {
    if (amounts.length === 2 && monthly) {
      const reverse = /month[^0-9]*\D?\s*(?:or|vs)|شهري.*(?:أو|مقابل)/.test(q)
      fields.annual = amounts[reverse ? 1 : 0]
      fields.subscription = amounts[reverse ? 0 : 1]
    } else if (amounts.length === 1) fields[monthly ? 'subscription' : 'annual'] = amounts[0]
  }
  if (kind === 'branch') {
    if (amounts.length === 1) fields[monthly ? 'running' : 'fitout'] = amounts[0]
    if (amounts.length === 2 && monthly) [fields.fitout, fields.running] = amounts
  }
  return { kind, fields }
}
