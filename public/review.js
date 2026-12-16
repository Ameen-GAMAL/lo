import { t, ar, esc, kd, dayName, digits, cash, btn, pretty, icon } from './ui.js'
import { occurrences, fils, indexOfDay, dateAt, check } from './core.js'
export const examples = (phone = false, home = false) =>
  home
    ? [
        t('Buy a laptop for KD 150 on Thursday', 'الخميس بشتري لابتوب بـ 150 د.ك'),
        t('Monthly cost KD 8 from 2026-12-18', 'مصروف شهري 8 د.ك من 2026-12-18'),
        t('Monthly income KD 90 from 2026-12-25', 'دخل شهري 90 د.ك من 2026-12-25'),
        t('Delay income to 2027-01-14', 'تأخير الدخل إلى 2027-01-14'),
      ]
    : phone
      ? [
          t('Buy a phone for KD 250 on Monday', 'بشتري هاتف بـ 250 د.ك الاثنين'),
          t('Buy a phone for KD 190 on Tuesday', 'بشتري تلفون بـ 190 د.ك الثلاثاء'),
        ]
      : [
          'أنا بحوّل حصتي السبت مو الأربعاء، والباجي بيحوّلون الأربعاء.',
          t(
            'Two friends بيدفعون السبت and the rest on Wednesday.',
            'اثنين من الربع بيدفعون السبت، والثلاثة الباقين الأربعاء.'
          ),
          t('Books KD 25 on Thursday', 'الخميس بشتري كتب بـ25 د.ك.'),
          t('All five will pay on Wednesday', 'الخمسة كلهم بيدفعون الأربعاء.'),
          t('Monthly cost KD 8 from 2026-12-18', 'مصروف شهري 8 د.ك من 2026-12-18'),
        ]
export function errorText(code) {
  return (
    {
      booking: t(
        'Use Shared booking for changes to friends’ payments.',
        'استخدم الحجز الجماعي لتغيير دفعات الأصدقاء.'
      ),
      private: t(
        'Use fictional text only, up to 450 characters. Remove personal details, credentials and account numbers.',
        'استخدم نص افتراضي فقط إلى 450 حرف. احذف البيانات الشخصية وكلمات السر وأرقام الحسابات.'
      ),
      unclear: t(
        'What single payment is expected, and on which exact date?',
        'شنو الدفعة المتوقّعة بالضبط، وبأي تاريخ؟'
      ),
      unsupported: t(
        'Can you try one of the examples or use the manual controls?',
        'تقدر تجرّب مثال أو تستخدم التحكم اليدوي؟'
      ),
      receipt: t(
        'I can only model expected payments. Which future day should I test?',
        'أقدر أحاكي الدفعات المتوقّعة فقط. أي يوم قادم أجرّب؟'
      ),
      currency: t(
        'Only KD is supported. How much in Kuwaiti dinars?',
        'ندعم الدينار الكويتي بس. جم المبلغ بالدينار؟'
      ),
      amount: t(
        'Enter a valid KD amount with up to six whole digits and three decimal places.',
        'أدخل مبلغ صحيح بالدينار، بحد أقصى 6 خانات صحيحة و3 عشرية.'
      ),
      date: t(
        'Choose an exact supported date in range. Use YYYY-MM-DD for monthly changes.',
        'حدد تاريخ ضمن الفترة. للتغيير الشهري اكتب السنة ثم الشهر ثم اليوم بالشرطات.'
      ),
      multiple: t(
        'Can you give one change and one common payment date at a time?',
        'ممكن تغيير واحد وموعد دفع واحد للجميع كل مرة؟'
      ),
      duplicate: t(
        'That payment is already included. Check the amount and date.',
        'الدفعة موجودة من قبل. راجع المبلغ والتاريخ.'
      ),
      clamp: t(
        'Confirm use of the last day in shorter months.',
        'وافق على استخدام آخر يوم بالشهور الأقصر.'
      ),
      provider: t(
        'AI unavailable or evidence not verified. Nothing changed. Retry or use the offline reader.',
        'الذكاء الاصطناعي غير متاح أو الدليل غير مطابق. ما تغير شي. حاول مرة ثانية أو استخدم القراءة المحلية.'
      ),
      invalid: t('Check the input values and try again.', 'راجع القيم وحاول مرة ثانية.'),
    }[code] || t('Check the input values and try again.', 'راجع القيم وحاول مرة ثانية.')
  )
}
export function activity(r, live) {
  const chosen = {
    minimum: t('Minimum verified', 'تم التحقق من الحد الأدنى'),
    earlier: r.proposal
      ? t(
          `${digits(r.s.late - r.proposal.late)} earlier tested`,
          `اختبرنا تقديم ${digits(r.s.late - r.proposal.late)}`
        )
      : t('Earlier payments failed', 'الدفع المبكر ما كفى'),
    compare: t('Paths compared', 'تمت المقارنة'),
    revisit: t('Revisit dates', 'راجع المواعيد'),
    stop: t('Stopped at initial checks', 'توقف عند الفحص الأولي'),
  }
  return [
    live ? t('Live AI', 'ذكاء اصطناعي مباشر') : t('Offline rules', 'قواعد محلية'),
    t('Note reviewed', 'تمت المراجعة'),
    t(`${r.s.late} late`, `التأخير ${digits(r.s.late)}`),
    r.front.feasible
      ? t('Goal met', 'تحقق الهدف')
      : r.max.feasible
        ? t('Cap sufficient', 'الحد يكفي')
        : t('Cap insufficient', 'الحد ما يكفي'),
    chosen[r.operation],
  ].join(t(' → ', ' ← '))
}
function reading(n, s, phone) {
  const r = n.read
  if (r.intent === 'friends')
    return (
      t(
        r.count
          ? `${r.count} of 5 friends will pay on ${dayName(indexOfDay(r.date))} after bills. ${r.count === 5 ? '' : r.count === 4 ? 'One will pay Wednesday.' : 'The other ' + (5 - r.count) + ' will pay Wednesday.'}`
          : 'All five will pay Wednesday.',
        r.count
          ? `${digits(r.count)} من 5 بيدفعون يوم ${dayName(indexOfDay(r.date))} بعد الفواتير. الباقي ${digits(5 - r.count)} بيدفعون الأربعاء.`
          : 'الخمسة بيدفعون الأربعاء.'
      ) +
      '<p>' +
      t(
        `Replaces ${s.late} late${s.late ? ' on ' + dayName(s.lateDay) : ''}. Expected only, no receipt recorded.`,
        `بدل تأخير ${digits(s.late)}${s.late ? ' يوم ' + dayName(s.lateDay) : ''}. دفعات متوقعة، ما سجّلنا أي استلام.`
      ) +
      '</p>'
    )
  if (phone)
    return t(
      `Replace the ${cash(s.price)} phone purchase with ${cash(fils(r.amount))} on ${pretty(r.date, true)}. Keep the bill and income unchanged.`,
      `بدّل شراء الهاتف بسعر ${cash(s.price)} إلى ${cash(fils(r.amount))} بتاريخ ${pretty(r.date, true)}. الفاتورة والدخل ما يتغيرون.`
    )
  if (r.intent === 'expense')
    return t(
      `Add one expense of ${cash(fils(r.amount))} on ${pretty(r.date, true)}. Existing costs stay.`,
      `أضف مصروف لمرة واحدة بقيمة ${cash(fils(r.amount))} بتاريخ ${pretty(r.date, true)}. المصاريف الحالية تبقى.`
    )
  const rule =
    r.intent === 'cost' ? n.updates.rules.at(-1) : n.updates.rules.find((x) => x.key === 'income')
  if (r.intent === 'delay')
    return t(
      `Move the ${cash(rule.value)} top-up from ${pretty(rule.move.date)} to ${pretty(r.date, true)}. Remove the original receipt.`,
      `انقل التعبئة ${cash(rule.value)} من ${pretty(rule.move.date)} إلى ${pretty(r.date, true)} واحذف الموعد الأصلي.`
    )
  const dates = occurrences(rule, dateAt(0), 440)
    .slice(0, 2)
    .map((d) => pretty(d, true))
    .join(' · ')
  return (
    (r.intent === 'cost'
      ? t('Add monthly cost', 'إضافة مصروف شهري')
      : t('Replace monthly income', 'استبدال الدخل الشهري') +
        ' ' +
        cash(s.rules.find((x) => x.key === 'income').value) +
        t(' with', ' إلى')) +
    ' ' +
    cash(Math.abs(rule.value)) +
    '<p>' +
    t('First and next', 'الأولى والتالية') +
    ' · ' +
    dates +
    '</p>' +
    (r.day > 28
      ? t(
          'Apply also confirms the last day in shorter months.',
          'التطبيق يعني الموافقة على آخر يوم بالشهور القصيرة.'
        )
      : '')
  )
}
export function notePanel(n, s, configured, phone = false, plan = null) {
  if (n.read) {
    const purchase = plan && n.read.intent === 'expense'
    const date = purchase && pretty(n.updates.next[n.updates.at].date)
    const compare = purchase && (n.original ? n.read.date : n.updates.later?.date)
    const apply = purchase
      ? t(`Add ${date} purchase to plan`, `أضف شراء ${date} للخطة`)
      : t('Apply to the simulation', 'طبّق التغيير على المحاكاة')
    return `<div class="tag">${n.live ? t('Live AI · Review needed', 'ذكاء اصطناعي مباشر · راجع النتيجة') : t('Offline reading · Review needed', 'قراءة محلية · راجع النتيجة')}</div>
 ${n.original ? '<small>' + t('Original request · Testing a different date', 'الطلب الأصلي · نجرّب تاريخًا مختلفًا') + '</small>' : ''}
 <blockquote dir="auto">${esc(n.read.quote)}</blockquote>
 ${n.read.quote !== n.raw ? `<small dir="auto">${esc(n.raw)}</small>` : ''}
 <article class="info">${plan ? plan.description(n.updates.next[n.updates.at]) : reading(n, s, phone)}</article>
 ${plan ? plan.impact(n.updates) : ''}
 ${compare ? btn('compareDate', t(`Try ${pretty(compare)} instead`, `جرّب ${pretty(compare)} بدلًا منه`), 'calendar', 'border', n.busy ? 'disabled' : '') : ''}
 ${n.error ? `<p class="amber">${errorText(n.error)}</p>` : ''}
 ${btn('apply', n.busy ? t('Checking alternative…', 'جاري فحص البديل…') : apply, 'check', 'primary', n.busy ? 'disabled' : '')}
 ${n.error ? btn('applyLocal', t('Apply with offline rules', 'طبّق بالقواعد المحلية'), 'offline', 'border') : ''}
 ${btn('close', t('Cancel', 'إلغاء'), '', 'border')}`
  }
  return `<div class="tag">${configured ? t('Private AI configured · optional', 'الذكاء الاصطناعي مهيأ · اختياري') : t('Offline rehearsal · Limited example rules', 'تجربة بدون اتصال · قواعد أمثلة محدودة')}</div>
 <label for="note">${t('One fictional message or expense. Leave out personal details.', 'رسالة أو مصروف افتراضي واحد. لا تكتب معلومات شخصية.')}</label>
 <textarea id="note" dir="auto" rows="3" maxlength="450" ${n.busy ? 'readonly' : ''} placeholder="${plan ? examples(false, true)[0] : phone ? examples(true)[0] : t('A friend will pay on Saturday', 'واحد من الربع بيدفع السبت')}">${esc(n.raw)}</textarea>
 <div class="chips">${examples(phone, !!plan)
   .map((x, i) => btn('eg-' + i, esc(x), '', 'chip', 'dir="auto"'))
   .join('')}</div>
 <small>${t('Weekdays mean 14–20 Dec. Use a full date for later events.', 'أيام الأسبوع تعني 14 إلى 20 ديسمبر. للأيام التالية اكتب التاريخ كامل.')}</small>
 ${n.error ? `<p class="amber" role="alert">${errorText(n.error)}</p>` : ''}
 ${configured ? `<small>${t('AI sends this fictional note to free models and, after review, anonymous scenario flags. No CSV.', 'تُرسل الملاحظة الافتراضية لنماذج مجانية وبعد المراجعة ملخص حالة بدون بيانات شخصية. ما نرسل الملف.')}</small>` : ''}
 ${btn('read', n.busy ? t('Reading note…', 'جاري القراءة…') : configured ? t('Read with AI', 'اقرأ بالذكاء الاصطناعي') : t('Review the assumption', 'راجع الافتراض'), 'spark', 'primary', n.busy ? 'disabled' : '')}
 ${configured ? btn('readLocal', t('Read offline', 'اقرأ محليًا'), 'offline', 'border', n.busy ? 'disabled' : '') : ''}
 ${btn(plan ? 'newDecision' : phone ? 'phoneEdit' : 'assumptions', t('Edit manually', 'عدّل يدويًا'), 'sliders', 'link')}`
}
export async function post(path, input, signal) {
  const res = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.any([signal, AbortSignal.timeout(26500)]),
  })
  check(res.ok, 'provider')
  const data = await res.json()
  check(data.revision === input.revision, 'provider')
  return data
}
