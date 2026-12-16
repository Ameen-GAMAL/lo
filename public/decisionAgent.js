import { ar, btn, t, esc, icon, cash, pretty, digits } from './ui.js'
import { dateAt, START, check } from './core.js'
import { stress } from './planning.js'
import { compareCompany, riskFlags, testCompanyPlan } from './company.js'
import { cleanNote, draftWeekday, localRead } from './intent.js'
import { post } from './review.js'

export function agentNotice(configured) {
  return configured
    ? t(
        'Free AI · If one model fails, another may receive the same fictional question or anonymous result flags.',
        'ذكاء اصطناعي مجاني · عند التعذر قد يستلم نموذج آخر نفس السؤال الافتراضي أو مؤشرات النتيجة المجهولة.'
      )
    : t('Local mode · AI is off', 'وضع محلي · الذكاء الاصطناعي غير متصل')
}
export const runLabel = () => t('Compare & explain', 'قارن واشرح')
export const askLabel = () => icon('spark') + t('Ask LŌ', 'اسأل لو')
export const unavailable = () =>
  t(
    'AI could not verify a response. Your input is still here. Try the local calculation or ask again.',
    'تعذّر التحقق من رد الذكاء الاصطناعي. سؤالك محفوظ، تقدر تحسب محليًا أو تسأل من جديد.'
  )
export const loading = (agent) => `<main class="agentWait">
 <div class="quickEyebrow">${icon('spark')}LŌ</div>
 <h1 role="status">${agent.stage === 'read' ? t('Reading your question…', 'جاري فهم سؤالك…') : t('Comparing the results…', 'جاري مقارنة النتائج…')}</h1>
 <p>${agent.stage === 'read' ? t('Checking which details are missing.', 'نتحقق من التفاصيل الناقصة.') : t('Cash flows calculated locally. Waiting for the explanation.', 'تم حساب السيولة محليًا. ننتظر التفسير.')}</p>
 ${btn('agentCancel', t('Cancel', 'إلغاء'), 'close', 'border')}</main>`

let revision = 0
export function purchaseDraft(note) {
  const text = cleanNote(note)
  if (
    !/^(?:(?:can|could) i (?:afford to )?)?buy |^(?:هل )?(?:(?:أقدر|اقدر) )?(?:أشتري|اشتري|بشتري) /.test(
      text
    )
  )
    return
  if (
    /\d|[$€£]|\b(?:usd|eur|aed|sar|or|and|not|monthly|weekly|yearly)\b|دولار|درهم|ريال|أو |شهري|أسبوعي|سنوي|أقساط/.test(
      text
    )
  )
    return
  const date = draftWeekday(note)
  return {
    local: true,
    note,
    kind: 'expense',
    fields: { date, amount: '' },
    focus: 'amount',
    question: date
      ? t('How much does it cost in KD?', 'كم سعره بالدينار؟')
      : t('How much does it cost and when would you pay?', 'كم السعر ومتى بتدفع؟'),
  }
}
export async function interpret(note, track, signal) {
  cleanNote(note)
  const language = ar ? 'ar' : 'en'
  let read
  try {
    read = await post('agent-read', { revision: ++revision, language, track, note }, signal)
  } catch (err) {
    if (signal.aborted || track !== 'personal') throw err
    const { intent, amount, date } = localRead(note, 365)
    if (!['cost', 'expense', 'income', 'delay'].includes(intent)) {
      const draft = purchaseDraft(note)
      if (draft) return draft
      throw err
    }
    read = {
      kind: intent,
      fields: { amount, date },
      local: true,
      focus: 'confirm',
      question: t(
        'AI unavailable. Check the details found locally.',
        'تعذّر الرد. راجع التفاصيل المستخرجة محليًا.'
      ),
    }
  }
  if (track === 'personal' && !read.fields.date) {
    const date = draftWeekday(note)
    if (date) read.fields.date = date
    if (date && read.kind !== 'delay' && !read.fields.amount) {
      read.focus = 'amount'
      read.question = t('What is the amount in KD?', 'كم المبلغ بالدينار؟')
      read.guided = true
    }
  }
  return { ...read, note, track, language }
}

export function followUp(a) {
  const label = a.local
    ? t('Local review', 'مراجعة محلية')
    : a.guided
      ? t('LŌ · Check details', 'لو · مراجعة التفاصيل')
      : t('LŌ · Live AI', 'لو · ذكاء اصطناعي مباشر')
  return `<section class="agentAsk"><div>${icon('spark')}${label}</div><p dir="auto">${esc(a.question)}</p></section>`
}

function observed(a, run, alt, flags) {
  const driver = run.lowest
  const kind =
    driver.key === 'opening'
      ? 'opening'
      : driver.item != null
        ? 'purchase'
        : ['payroll', 'newPay', 'burden'].includes(driver.key)
          ? 'payroll'
          : [
                'rent',
                'systems',
                'contracts',
                'course',
                'cost',
                'bill',
                'expense',
                'housing',
                'studio',
              ].includes(driver.key)
            ? 'bill'
            : driver.value > 0
              ? 'collection'
              : 'operations'
  return {
    revision: ++revision,
    language: a.language,
    track: a.track,
    kind: a.kind,
    status: run.feasible ? 'fits' : run.gap ? 'unfunded' : 'reserve',
    alternative: alt,
    driver: kind,
    ...flags,
  }
}

const scenarios = () => ({
  late: t('First client payment arrives 30 days late', 'تأخر تحصيل أول دفعة من العميل 30 يومًا'),
  higher: t('Existing costs rise by 10%', 'زيادة المصروفات الحالية 10٪'),
  lower: t('Collections drop by 10%', 'انخفاض التحصيل 10٪'),
  expense: t('Unexpected KD 25 bill today', 'فاتورة مفاجئة اليوم بقيمة 25 د.ك'),
  delay: t('Next income arrives a week late', 'تأخر الدخل القادم أسبوعًا'),
})

export async function explainCompany(b, a, signal) {
  const r = compareCompany(b.x, b.kind, b.months)
  const obs = observed(a, r.now, !!r.choice && r.choice !== r.now, {
    strategy: !r.choice
      ? 'none'
      : r.choice === r.now
        ? 'original'
        : r.choice === r.alternative && b.kind === 'software'
          ? 'monthly'
          : r.choice === r.alternative && b.kind === 'hire' && r.staff.first.n
            ? 'staged'
            : 'otherDate',
    burn: (r.choice || r.now).net < 0,
    concentrated: riskFlags(r).concentrated,
    receipt: r.x.client > 0,
    short: r.months === 6,
  })
  const answer = await post('agent-explain', obs, signal)
  check(['late', 'lower', 'higher'].includes(answer.operation))
  // Keep the proposed launch fixed while testing the model-selected risk.
  const plan = r.choice || r.now
  const stressed = testCompanyPlan(r, plan, answer.operation)
  return {
    ...answer,
    baseline: plan.low,
    low: stressed.low,
    missing: stressed.missing,
    plan: plan.variant,
    start: plan.start,
  }
}
export async function explainPersonal(a, s, signal) {
  const { calculated, later, n } = a.preview
  const run = calculated.after
  const obs = observed(a, run, !!later, {
    strategy: later ? 'otherDate' : run.feasible ? 'original' : 'none',
    burn: false,
    concentrated: false,
    short: n <= 90,
    receipt: run.days.some((d) => d.events.some((e) => e.value > 0)),
  })
  const answer = await post('agent-explain', obs, signal)
  check(['expense', 'delay'].includes(answer.operation))
  const tested = stress(s, run)[answer.operation]
  check(tested)
  return { ...answer, baseline: run.low, low: tested.low, missing: tested.missing }
}

export function narrative(answer, plan) {
  if (answer.error)
    return `<p class="agentFallback" role="status">${t('AI explanation unavailable. Showing the verified local comparison.', 'شرح الذكاء الاصطناعي غير متاح. نعرض المقارنة المحسوبة محليًا.')}</p>`
  const impact = answer.baseline - answer.low
  const comparison =
    impact === 0
      ? t('Lowest balance unchanged', 'أدنى رصيد لم يتغيّر')
      : impact > 0
        ? t('Lowest balance falls by ', 'يتراجع أدنى رصيد بمقدار ') + cash(impact)
        : t('Lowest balance rises by ', 'يرتفع أدنى رصيد بمقدار ') + cash(-impact)
  return `<div class="agentReply">${answer.explanation ? `<p dir="auto">${esc(answer.explanation)}</p>` : ''}
 <div><strong>${t('Extra test', 'اختبار إضافي')} · ${plan}</strong>
 <p>${scenarios()[answer.operation]} · ${comparison}</p>
 <span>${t('Lowest cash', 'أدنى رصيد')} · ${cash(answer.low)} · ${answer.missing ? t('Reserve gap ', 'نقص الاحتياطي ') + cash(answer.missing) : t('Reserve intact', 'الاحتياطي محفوظ')}</span></div></div>`
}

export const personalKinds = () => ({
  expense: t('One-time purchase', 'شراء لمرة واحدة'),
  cost: t('Monthly bill', 'فاتورة شهرية'),
  extra: t('Extra income, once', 'دخل إضافي مرة واحدة'),
  income: t('Change monthly income', 'تعديل الدخل الشهري'),
  delay: t('Delay next income', 'تأجيل الدخل القادم'),
})
export function personalReview(a, s) {
  if (a.preview) {
    const {
      calculated: { before, after },
      later,
      n,
    } = a.preview
    const outcome = after.feasible
      ? t('Your reserve holds.', 'احتياطيك محفوظ.')
      : after.gap
        ? t(`You’d be ${cash(after.gap)} short.`, `ينقصك ${cash(after.gap)}.`)
        : t('This dips into your reserve.', 'هذا القرار يمسّ احتياطيك.')
    return `<main class="agentReview"><div class="quickEyebrow">${icon('spark')}${a.answer.error ? t('Local comparison', 'مقارنة محلية') : a.answer.explanation ? t('LŌ · AI explanation', 'لو · تفسير الذكاء الاصطناعي') : t('LŌ · AI-selected test', 'لو · اختبار اختاره الذكاء الاصطناعي')}</div>
   <h1>${outcome}</h1><p>${t('Lowest balance over', 'أدنى رصيد خلال')} ${digits(n)} ${t('days', 'يومًا')} · ${t('Reserve', 'الاحتياطي')} ${cash(s.reserve)}</p>
   <div class="agentValues">
   <div>${t('Before', 'قبل القرار')}<b>${cash(before.low)}</b></div>
   <div>${pretty(a.fields.date)}<b>${cash(after.low)}</b><small>${t('Low on ', 'الأدنى في ') + pretty(after.lowest.date)}</small></div>
   ${later ? `<div>${t('Wait until ', 'انتظر حتى ') + pretty(later.date)}<b>${cash(later.low)}</b></div>` : ''}
   </div>
   ${a.local ? '' : narrative(a.answer, t('Your original date', 'موعدك الأصلي'))}
   <div class="setupActions">${later ? btn('agentLater', t('Use ', 'اختَر ') + pretty(later.date), 'calendar', 'primary') : ''}
   ${btn('agentApply', t('Add to plan · ', 'أضف للخطة · ') + pretty(a.fields.date), 'check', later ? 'border' : 'primary')}</div>
   ${btn('agentBack', t('Ask another question', 'اسأل سؤالًا آخر'), 'prev', 'link')}</main>`
  }
  const date = a.fields.date || ''
  return `<main class="agentReview"><h1>${t('Check your decision', 'راجع قرارك')}</h1>
 <form id="personalReview" class="setupForm">
 <blockquote dir="auto">${esc(a.note)}</blockquote>
 ${followUp(a)}
 <label>${t('Decision', 'القرار')}<select name="kind">${Object.entries(personalKinds())
   .map(([id, name]) => `<option value="${id}" ${a.kind === id ? 'selected' : ''}>${name}</option>`)
   .join('')}</select></label>
 <div class="setupPair">
 <label ${a.kind === 'delay' ? 'hidden' : ''}>${t('Amount in KD', 'المبلغ بالدينار')}<input name="amount" dir="ltr" inputmode="decimal" value="${esc(digits(a.fields.amount || ''))}" ${a.kind === 'delay' ? 'disabled' : 'required'}></label>
 <label>${t('Payment date', 'تاريخ الدفعة')}<input name="date" dir="ltr" required type="date" min="${START}" max="${dateAt(364)}" value="${esc(date)}"></label></div>
 <small>${a.local ? t('Local calculation · No AI calls', 'حساب محلي · بدون اتصال بالذكاء الاصطناعي') : t('LŌ calculates locally. Only result flags go to free AI models for explanation.', 'نحسب محليًا ونرسل مؤشرات النتيجة فقط للنماذج المجانية لشرحها.')}</small>
 <div id="agentError" role="alert" class="amber"></div>
 <div class="setupActions">${btn('agentBack', t('Back', 'رجوع'), 'prev', 'border')}<button class="primary" type="submit">${a.local ? t('Compare locally', 'قارن محليًا') : runLabel()}</button></div>
 </form></main>`
}
