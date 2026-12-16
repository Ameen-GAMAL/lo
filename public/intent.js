import {
  check,
  fils,
  sensitive,
  normalize,
  validDate,
  indexOfDay,
  dateAt,
  within,
  occurrences,
  isIncomeRule,
} from './core.js'
export const fields = ['intent', 'quote', 'count', 'date', 'amount', 'day', 'reason']
export const intents = ['friends', 'expense', 'cost', 'income', 'delay', 'clarify']
export const reasons = ['unclear', 'date', 'currency', 'receipt', 'amount', 'multiple', 'unsupported']
export const blank = {
  intent: 'clarify',
  quote: null,
  count: null,
  date: null,
  amount: null,
  day: null,
  reason: null,
}
const ask = (reason = 'unclear') => ({ ...blank, reason })
const weekdays = [
  /\bmon(day)?\b|الاثنين|الإثنين/,
  /\btue(sday)?\b|الثلاثاء/,
  /\bwed(nesday)?\b|الأربعاء|الاربعاء/,
  /\bthu(rsday)?\b|الخميس/,
  /\bfri(day)?\b|الجمعة|الجمعه/,
  /\bsat(urday)?\b|السبت/,
  /\bsun(day)?\b|الأحد|الاحد/,
]
const counts = [
  /\b(?:all five|everyone|all 5)\b|الخمسة كلهم|كلهم|الكل/,
  /\b(?:one|a friend|1)\b|واحد|وحده|بحوّل حصتي|بحول حصتي/,
  /\b(?:two|2)\b|اثنين|اثنان|ثنتين/,
  /\b(?:three|3)\b|ثلاثة|ثلاثه/,
  /\b(?:four|4)\b|أربعة|اربعة|أربعه/,
  /\b(?:five|5)\b|خمسة|خمسه/,
]
export function cleanNote(raw) {
  check(
    typeof raw === 'string' &&
      raw.trim() &&
      raw.length <= 450 &&
      !sensitive(raw) &&
      !/[\u0000-\u0008\u202a-\u202e\u2066-\u2069]/.test(raw),
    'private'
  )
  return normalize(raw).toLowerCase().trim()
}
function guard(q) {
  if (/\$|€|£|\b(usd|eur|gbp|dollars?|aed|sar|riyal|omr|egp|inr|bhd|qar)\b|دولار|ريال|درهم|يورو/.test(q))
    return 'currency'
  if (/ignore|received|already|paid\b|system prompt|mark all|استلم|تجاهل|وصلني|دفعت|حوّلت|حولت/.test(q))
    return 'receipt'
  if (
    /\b(?:may|can|planning|hope|hopefully|might|unless|whether|cancel(?:s|led|ed)?|tentative|unconfirmed|unsure|possibly)\b|يمكن|يمكنه|ما أدري|أتوقع|اتوقع|ما ندري|غير مؤكد|على الأغلب|ان شاء الله|إن شاء الله/.test(
      q
    )
  )
    return 'unclear'
  if (
    /\b(?:possibly|suppose|uncertain|probably|if|unlikely|maybe|could|should|before|did|yesterday|instead|unsure|no|owe|owed|reimburse|refund|lend|borrow)\b|n['’]t|ما (?:أ|ب)|ممكن|احتمال|إذا|اذا |متردد|قبل |ماكو|أمس|امس|استرجاع|؟/.test(
      q
    )
  )
    return 'unclear'
  if (
    /maybe|probably|might|perhaps|after (?:my |the )?(?:pay|salary)|يمكن|بعد الراتب|احتمال|مو متأكد|\bnot\b|won't|can't|لن |ما راح|ما ي|بدون|\bor\b|أو |\?/.test(
      q
    ) ||
    (/مو /.test(q) &&
      !/^(?:أنا |انا )?بحوّ?ل حصتي (?:السبت|الجمعة|الأحد) مو (?:الأربعاء|الاربعاء)[،,]? والباجي بيحوّ?لون (?:الأربعاء|الاربعاء)[.!]?$/.test(
        q
      ))
  )
    return 'unclear'
  if (/(?:^|[^0-9])\.\d|[−+]\s*\d|\d[.]\d+[.]\d|\d+[eE][-+]?\d/.test(q)) return 'amount'
  if (/[-+]\s*\d/.test(q.replace(/\d{4}-\d\d-\d\d/g, '')) || /\d[٬,]\d|\d\.\d{4}/.test(q))
    return 'amount'
}
// Only complete a missing review field when a single weekday is unambiguous.
export function draftWeekday(note) {
  const q = cleanNote(note).replace(/[?؟]$/, '')
  if (
    /\d{4}-|next|last|week|tomorrow|today|الأسبوع|الاسبوع|القادم|الجاي|اللي فات|الماضي|بكرة|اليوم|بدل|أو|\bor\b/.test(
      q
    )
  )
    return ''
  const matches = weekdays.flatMap((re, day) => (re.test(q) ? [day] : []))
  return matches.length === 1 ? dateAt(matches[0]) : ''
}
function inspect(q, days) {
  // A direct affordability question is a simulation request. Still run every
  // ambiguity, currency, privacy and date check on the purchase itself.
  if (/^(?:can i (?:afford to )?buy |(?:هل )?(?:أقدر|اقدر) (?:أشتري|اشتري) )/.test(q))
    q = q
      .replace(/^can i (?:afford to )?buy /, 'buy ')
      .replace(/^(?:هل )?(?:أقدر|اقدر) (?:أشتري|اشتري) /, 'بشتري ')
      .replace(/[?؟]$/, '')
  if (/^(?:could|can) i add (?:a |an )?.*(?:subscription|اشتراك)/.test(q))
    q = q.replace(/^(?:could|can) i add /, '').replace(/\?$/, '')
  const problem = guard(q)
  if (problem) return ask(problem)
  const dates = q.match(/\d{4}-\d\d-\d\d/g) || []
  const words = weekdays.flatMap((re, i) => (re.test(q) ? [i] : []))
  if (
    dates.length > 1 ||
    (dates.length && words.length) ||
    (!dates.length && words.length > 1 && !(words.length === 2 && words[0] === 2 && words[1] >= 4))
  )
    return ask('multiple')
  if (dates.length && !validDate(dates[0])) return ask('date')
  const day = dates.length ? indexOfDay(dates[0]) : words.at(-1)
  if (
    day === undefined ||
    day < 0 ||
    day >= days ||
    /next week|next (?:mon|tue|wed|thu|fri|sat|sun)|الأسبوع الياي|القادم/.test(q)
  )
    return ask('date')
  const date = dateAt(day)
  const plain = q.replace(/\d{4}-\d\d-\d\d/g, '')
  const amounts = plain.match(/\d+(?:\.\d+)?/g) || []
  if (
    /\b(?:weekly|annually|quarterly|yearly|biweekly|daily|fortnightly|every (?!month)|twice|each week|per week|per year)\b|كل (?!شهر)|أسبوعي|يومي|سنوي|أقساط/.test(
      q
    )
  )
    return ask('unclear')
  const money =
    /\b(?:kd|kwd|books?|petrol|cost|spend|pay for|buy|expense|rent|bill|salary|income|top.?up)\b|د\.?\s?ك|دينار|بشتري|كتب|راتب|دخل|مصروف|مكافأة/.test(
      plain
    )
  const payer =
    /\b(?:friends?|pays?|paying|transfer|everyone|all five)\b|الربع|ربعي|يح[وّ]|بح[وّ]|يدفع|بيدفع|حصتي/.test(
      plain
    )
  const monthly = /monthly|every month|شهري|كل شهر/.test(q)
  const incoming = /income|salary|top.?up|راتب|دخل|مكافأة/.test(plain)
  if (
    incoming &&
    /delay|postpone|move|تأج|تأخير|يتأخر|أجل/.test(q) &&
    !amounts.length &&
    !monthly &&
    !payer
  )
    return { ...blank, intent: 'delay', date }
  if (money) {
    if (
      /\b(?:pay me|pay him|pay her|send me|sold|sell|deposit|my friend|pays|receive|income and|bill and|group|split)\b|يحول لي|يحوّل لي|يدفع لي|يدفعون|تأمين/.test(
        plain
      )
    )
      return ask('unclear')
    if (
      words.length > 1 ||
      amounts.length !== 1 ||
      /friends?|الربع|ربعي|حصتي|يدفعون|بحوّل|بيدفع|اشتراك سنوي|weekly|every week|daily|yearly|أسبوعي/.test(
        plain
      )
    )
      return ask('multiple')
    const amount = amounts[0]
    try {
      if (!fils(amount) && !incoming) return ask('amount')
    } catch {
      return ask('amount')
    }
    if (incoming && !monthly) return ask('unclear')
    if (monthly && !dates.length) return ask('date')
    if (
      !incoming &&
      !/spend|need|buy|cost|expense|bill|books?|petrol|pay |rent|شراء|بشتري|بنزين|مصروف|كتب|أدفع/.test(
        q
      ) &&
      !(monthly && /\bsubscription\b|اشتراك/.test(q))
    )
      return ask()
    return {
      ...blank,
      intent: incoming ? 'income' : monthly ? 'cost' : 'expense',
      amount,
      date,
      day: monthly ? Number(date.slice(-2)) : null,
    }
  }
  if (
    /\b(?:owes?|one of|two of|of us|each other|send to|transfer to|on behalf of|for (?:a |my |the )?friend|to (?:my |the )?friends?)\b|بحوّ?ل (?:له|لها|لهم|حق|لـ|لواحد|لاثنين)|أدفع (?:له|لها|لهم|حق)|لرفيجي|لصاحبي|للربع|لربعي|لأصدقائي/.test(
      plain
    )
  )
    return ask('unclear')
  // Only interpret a commitment by the payer. Giving the friends money
  // reverses the direction of the cash flow and is outside this operation.
  if (
    /\b(?:pay(?:s|ing)?|transfer(?:s|ring)?|send(?:s|ing)?)\s+(?!me\b)(?:(?:back|to|my|the|a|another|all|our|these|those|one|two|three|four|five|[1-5])\s+)*(?:friends?|people|others?|them|him|her|you|us|hotel|landlord|vendor|owner)\b/.test(
      plain
    ) ||
    (/\b(?:i|we)(?:['’]ll| will| am| are)?\s+(?:be\s+)?(?:pay|transfer|send)\w*\b/.test(plain) &&
      !/\bmy share\b/.test(plain)) ||
    /(?:يدفع|يحوّ?ل)(?:ون)? (?:حق|لشخص|لصاحبه|لرفيجه|لهم|لها|له|للشاليه)|(?:أنا |انا )?(?:راح )?(?:أدفع|ادفع|بدفع|أحوّ?ل|احوّ?ل|بحوّ?ل)(?! حصتي)/.test(
      plain
    )
  )
    return ask('unclear')
  if (
    !/\b(?:pays?|paying|transfers?|transferring)\b|يحوّ?ل|بحوّ?ل حصتي|يدفع|بيدفع/.test(plain) ||
    monthly ||
    day < 2 ||
    day === 3 ||
    day > 6
  )
    return ask()
  const matches = counts.map((re) => plain.search(re))
  const nums = plain.match(/\b(?:[0-9]+|one|two|three|four|five)\b/g) || []
  if (
    nums.length > 1 &&
    (words.length !== 2 ||
      nums.length !== 2 ||
      nums
        .map((n) => (/^\d+$/.test(n) ? +n : ['', 'one', 'two', 'three', 'four', 'five'].indexOf(n)))
        .reduce((a, b) => a + b, 0) !== 5)
  )
    return ask('multiple')
  if (
    /\b(?:[0-9]+|one|two|three|four|five)\s+(?:of|or|and)\s+(?:[0-9]+|one|two|three|four|five)\b/.test(
      plain
    )
  )
    return ask('multiple')
  if (/\bafter\s+(?:fri|sat|sun|wed)|بعد (?:الجمعة|السبت|الأحد|الأربعاء)/.test(plain)) return ask('date')
  let count =
    matches[0] !== -1
      ? 5
      : matches
          .slice(1)
          .map((pos, i) => ({ pos, n: i + 1 }))
          .filter((x) => x.pos !== -1)
          .sort((a, b) => a.pos - b.pos)[0]?.n
  if (words.length === 2 && !/rest|others?|remaining|last|الباجي|الباقي/.test(q)) return ask('multiple')
  if (!count || /\b(?:six|seven|[6-9]|\d\d+)\b|ستة/.test(plain)) return ask()
  if (day === 2) {
    if (count !== 5) return ask()
    count = 0
  }
  if (words.length === 2 && plain.search(weekdays[2]) < plain.search(weekdays[day]))
    return ask('multiple')
  return { ...blank, intent: 'friends', date, count }
}
export function localRead(note, days = 7) {
  const result = inspect(cleanNote(note), days)
  return result.reason ? result : { ...result, quote: note }
}
export function validateRead(result, note, days) {
  check(
    result &&
      typeof result === 'object' &&
      Object.keys(result).length === fields.length &&
      fields.every((k) => Object.hasOwn(result, k)),
    'malformed'
  )
  if (result.intent === 'clarify') {
    check(
      reasons.includes(result.reason) &&
        ['date', 'count', 'amount', 'day', 'quote'].every((k) => result[k] === null),
      'malformed'
    )
    return result
  }
  check(
    typeof result.quote === 'string' && result.quote.trim() && note.includes(result.quote),
    'evidence'
  )
  const independent = localRead(note, days)
  check(!independent.reason, 'unclear')
  for (const k of fields.filter((k) => k !== 'quote')) {
    if (k === 'amount' && independent.amount !== null) {
      check(
        typeof result.amount === 'string' &&
          fils(result.amount) === fils(independent.amount) &&
          (
            normalize(result.quote)
              .replace(/\d{4}-\d\d-\d\d/g, '')
              .match(/\d+(?:\.\d+)?/g) || []
          ).some((n) => fils(n) === fils(result.amount)),
        'evidence'
      )
    } else check(independent[k] === result[k], 'evidence')
  }
  const excerpt = normalize(result.quote).toLowerCase()
  check(excerpt.includes(result.date) || weekdays[indexOfDay(result.date)]?.test(excerpt), 'evidence')
  if (result.intent === 'friends') {
    const claim = excerpt.replace(/\d{4}-\d\d-\d\d/g, '')
    check(
      counts[result.count || 5].test(claim) || (counts[0].test(claim) && [0, 5].includes(result.count)),
      'evidence'
    )
  }
  return result
}
export function changesFor(s, read) {
  const { intent, date, day, count, amount } = read
  const index = indexOfDay(date)
  within(index, 0, s.days - 1)
  if (intent === 'friends') return { late: count, lateDay: count ? index : s.lateDay }
  if (intent === 'expense') return { expenses: [...s.expenses, { amount: fils(amount), day: index }] }
  const rules = structuredClone(s.rules)
  if (intent === 'cost') {
    rules.push({
      id: 'monthly' + rules.length,
      key: 'cost',
      value: -fils(amount),
      day,
      from: date,
      source: 'confirmed',
      clamp: true,
    })
  } else if (intent === 'income' || intent === 'delay') {
    const incomes = rules.filter(isIncomeRule)
    check(incomes.length === 1, 'unclear')
    const r = incomes[0]
    if (intent === 'delay') {
      const first = occurrences(r)[0]
      check(first && date > first && r.value > 0, 'date')
      r.move = { date: first, to: date }
    } else {
      check(!occurrences(r).some((d) => d < date), 'date')
      Object.assign(r, {
        value: fils(amount),
        day,
        from: date,
        move: null,
        source: 'confirmed',
        clamp: true,
      })
    }
  } else check(false, 'unclear')
  return { rules }
}
export const operations = ['compare', 'minimum', 'earlier', 'revisit', 'stop', 'postpone']
export function allowedFor({ met, cap, early, blocked, purchase }) {
  return met
    ? ['compare', 'stop']
    : purchase
      ? ['postpone', 'stop']
      : cap
        ? ['minimum', 'stop']
        : early < 5 && !blocked
          ? ['earlier', 'revisit']
          : ['revisit', 'stop']
}
export function observe(p, revision) {
  return {
    revision,
    met: p.front.feasible,
    cap: p.max.feasible,
    early: 5 - p.s.late,
    blocked: p.allowed[0] === 'revisit',
    purchase: false,
    goal: 'reserve',
    allowed: p.allowed,
  }
}
export function verifyChoice(data, obs) {
  check(
    data &&
      Object.keys(data).length === 2 &&
      data.revision === obs.revision &&
      allowedFor(obs).includes(data.operation) &&
      obs.allowed.includes(data.operation),
    'operation'
  )
  return data.operation
}
