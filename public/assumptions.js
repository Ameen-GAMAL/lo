import {
  START,
  check,
  within,
  decimal,
  fils,
  dateAt,
  occurrences,
  indexOfDay,
  normalize,
  validDate,
} from './core.js'
import { t, digits, esc, dayName, pretty, btn, icon, cash } from './ui.js'
import { labels, source } from './copy.js'
import { errorText } from './review.js'
import { total } from './history.js'
export function fileError(err) {
  const messages = {
    header: t(
      'Use the exact header date,label,amount_kd.',
      'استخدم العناوين المطلوبة date,label,amount_kd.'
    ),
    size: t(
      'Use 1–200 rows and a file of at most 100 KB.',
      'استخدم من 1 إلى 200 صف وملف لا يتجاوز 100 كيلوبايت.'
    ),
    opening: t('Start with exactly one Opening row.', 'لازم أول صف يكون Opening مرة واحدة.'),
    format: t(
      'Use three fields and a plain label without commas or quotes.',
      'استخدم ثلاث خانات ووصف بسيط بدون فواصل أو علامات اقتباس.'
    ),
    historyDate: t(
      'Use a valid ISO date from the opening through 2026-12-13.',
      'استخدم تاريخ صحيح من تاريخ البداية إلى 2026-12-13.'
    ),
    utf: t('Save as UTF-8.', 'احفظ الملف بصيغة UTF-8.'),
    fileAccess: t(
      'The browser could not read this file. Select it again or try a local browser.',
      'المتصفح ما قدر يقرأ الملف. اختاره مرة ثانية أو جرّب متصفح محلي.'
    ),
    duplicate: t(
      'This repeats an earlier transaction. Keep one copy.',
      'هذي الحركة مكررة. خلّ نسخة واحدة بس.'
    ),
    private: t(
      'Remove sensitive details and use a fictional label.',
      'احذف البيانات الحساسة واستخدم وصف افتراضي.'
    ),
  }
  return (
    (err.row ? t('Row ', 'الصف ') + digits(err.row) + ' · ' : '') +
    (messages[err.message] || errorText(err.message))
  )
}
export function createPanel() {
  return `${btn('profile', t('Explore a demo twin', 'استكشف توأم تجريبي'), 'users', 'option')}
 ${btn('import', t('Import a fictional statement', 'استيراد كشف افتراضي'), 'file', 'option')}
 ${btn('bank', t('Connect your bank · Future preview', 'اربط بنكك · تصوّر مستقبلي'), 'bank', 'option')}
 <small>${t('Future preview only. No bank is connected.', 'تصوّر مستقبلي فقط. ما في اتصال بأي بنك.')}</small>${downloads()}`
}
function downloads() {
  return `<h3>${t('Fictional sample files', 'ملفات افتراضية للتجربة')}</h3><div class="pair">${['mariam', 'faisal'].map((id, i) => `<a class="border" href="${document.querySelector('meta[name="' + id + '"]')?.content ?? 'samples/' + id + '.csv'}" download="${id}.csv">${icon('download')}${i ? t('Faisal', 'فيصل') : t('Mariam', 'مريم')} CSV</a>`).join('')}</div>`
}
export function importPanel() {
  return `<p>${t('Fictional data only. Your file stays in this tab. Never use a real statement.', 'بيانات افتراضية فقط. الملف يبقى في هالصفحة. لا تستخدم كشف حقيقي.')}</p>
 <small>${t('UTF-8 CSV · up to 100 KB and 200 rows. Start with Opening. Use ISO dates before 14 Dec 2026, plain labels and signed KD. No quoted commas.', 'ملف CSV بترميز UTF-8 بحد أقصى 100 كيلوبايت و200 صف. ابدأ بصف Opening وتواريخ قبل 14 ديسمبر 2026 ووصف بسيط ومبلغ بالدينار مع الإشارة. بدون فواصل داخل الوصف.')}</small>
 <code dir="ltr">date,label,amount_kd<br>2026-09-01,Opening,110.000</code>
 <label>${t('Select a fictional CSV', 'اختر ملف افتراضي')}<input id="csv" type="file" accept=".csv,text/csv"></label>
 <div id="fileError" role="alert" class="amber"></div>${downloads()}`
}
export function evidence(rows) {
  return `<details class="evidence"><summary>${t('Original history', 'السجل الأصلي')} · ${cash(total(rows))}</summary>
 <div class="scroll"><table><thead><tr><th>#</th><th>${t('Date', 'التاريخ')}</th><th>${t('Label', 'الوصف')}</th><th>${t('KD', 'د.ك')}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${digits(r.row)}</td><td><bdi>${r.date}</bdi></td><td dir="auto">${esc(r.label)}</td><td>${cash(r.value)}</td></tr>`).join('')}</tbody></table></div></details>`
}
export function field(name, title, value, type = 'text', attrs = '') {
  return `<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" dir="ltr" ${type === 'text' ? 'inputmode="decimal"' : ''} ${attrs}></label>`
}
export const dateField = (n, label, v) =>
  field(n, label, v, 'date', `min="${START}" max="${dateAt(364)}"`)
export const amt = (n, label, v) => field(n, label, v == null ? '' : digits(decimal(v)))
const select = (name, title, items, active) =>
  `<label>${title}<select name="${name}">${items.map(([value, label]) => `<option value="${value}" ${value === active ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`
const tick = (name, title, on) =>
  `<label class="tick"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}>${title}</label>`
const datesHint = (day, from, until, move) => {
  try {
    const dates = occurrences({ day, from, until, clamp: true }, START, 445)
    check(dates.length, 'date')
    if (move) {
      check(validDate(move) && move > dates[0] && move <= dateAt(364) && !dates.includes(move), 'date')
      dates[0] = move
      dates.sort()
    }
    return (
      (dates.length === 1 ? t('Only occurrence', 'موعد واحد') : t('First and next', 'الأولى والتالية')) +
      ' · ' +
      dates
        .slice(0, 2)
        .map((x) => pretty(x, true))
        .join(' · ') +
      (move
        ? ' · ' + t('First receipt moved to ', 'تأجيل الدفعة الأولى إلى ') + pretty(move, true)
        : '') +
      (day > 28 ? ' · ' + t('Shorter months use their last day.', 'بالشهر الأقصر نستخدم آخر يوم.') : '')
    )
  } catch {
    return errorText('date')
  }
}
function ruleEditor(r, i, rows, configured) {
  const id = 'r' + i,
    positive = r.positive ?? r.value > 0,
    unconfirmed = r.source === 'unconfirmed'
  const matches = rows.filter((x) => r.rows?.includes(x.row))
  const title = labels()[r.key] || esc(r.label)
  return `<article class="rule" data-rule="${id}"><div class="spread"><h3>${title}</h3><small>${unconfirmed ? t('Unconfirmed', 'غير مؤكد') : source(r.source)}</small></div>
 ${matches.length ? `<small>${t('Evidence', 'الدليل')} · ${matches.map((x) => `#${digits(x.row)} ${pretty(x.date)} ${cash(x.value)}`).join(' / ')}</small>` : ''}
 ${
   r.variable
     ? `<div class="question"><small class="amber">${t('Local template', 'سؤال محلي')}</small>
 <p>${positive ? t(`Amounts varied on day ${r.day}. How much, if anything, should I include each month?`, `المبالغ اختلفت بيوم ${digits(r.day)}. جم نحسب بالشهر، إذا في شي؟`) : t('How much should the monthly cost be?', 'جم التكلفة الشهرية؟')}</p>
 ${configured && positive ? btn('clarify-' + i, t('Ask AI using just the day and pattern', 'اسأل الذكاء الاصطناعي باليوم والنمط فقط'), 'spark', 'link') : ''}</div>`
     : ''
 }
 <div class="pair">${amt(id + 'value', positive ? t('Monthly income', 'دخل شهري') : t('Monthly cost', 'تكلفة شهرية'), unconfirmed ? null : Math.abs(r.value))}${field(id + 'day', t('Repeat day', 'يوم التكرار'), digits(r.day))}</div>
 <div class="pair">${dateField(id + 'from', t('Start on or after', 'البداية من'), r.from || START)}
 ${positive ? dateField(id + 'to', t('Move first receipt to', 'تأجيل الدفعة الأولى إلى'), r.move?.to || '') : dateField(id + 'until', t('End date (optional)', 'تاريخ النهاية (اختياري)'), r.until || '')}</div>
 <small class="hint">${datesHint(r.day, r.from || START)}</small>
 ${tick(id + 'skip', t('Omit this rule', 'استبعاد التكرار'), !unconfirmed && !r.value)}
 </article>`
}
export function editor(s, rows, configured, upload = false, home = false) {
  return `<form id="terms" novalidate>
 <div class="tag">${t('Fictional · Amounts in KD · 14 Dec 2026', 'افتراضي · المبالغ بالدينار · 14 ديسمبر 2026')}</div>
 ${evidence(rows)}
 <div class="pair">${amt('opening', t('Available cash', 'النقد المتاح'), s.opening)}${amt('reserve', t('Minimum reserve', 'أدنى احتياطي'), s.reserve)}</div>
 <h3>${t('Monthly assumptions', 'الافتراضات الشهرية')}</h3>
 <small>${t('Confirm or correct the proposals. Omit anything uncertain. Your history stays unchanged.', 'أكد أو عدّل المقترحات واستبعد أي شي مو أكيد. السجل ما يتغير.')}</small>
 ${s.rules.map((r, i) => ruleEditor(r, i, rows, configured)).join('')}
 <details class="rule" data-rule="add"><summary>${t('Add monthly cost or income', 'إضافة مصروف أو دخل شهري')}</summary>
 ${select(
   'kind',
   t('Type', 'النوع'),
   [
     ['cost', t('Cost', 'تكلفة')],
     ['income', t('Income', 'دخل')],
   ],
   'cost'
 )}
 <div class="pair">${amt('addvalue', t('Amount', 'المبلغ'))}${field('addday', t('Repeat day', 'يوم التكرار'), 18)}</div>
 ${dateField('addfrom', t('Start on or after', 'البداية من'), START)}
 <small class="hint">${datesHint(18, START)}</small></details>
 <details class="rule" ${s.expenses.length ? 'open' : ''}><summary>${t('One-time expenses', 'مصاريف لمرة واحدة')} (${digits(s.expenses.length)})</summary>
 ${s.expenses.map((e, i) => tick('remove' + i, t('Remove', 'حذف') + ' · ' + pretty(dateAt(e.day), true) + ' · ' + cash(e.amount), false)).join('')}
 <div class="pair">${amt('expense', t('New expense', 'مصروف جديد'))}${dateField('expenseDate', t('Date', 'التاريخ'), dateAt(3))}</div></details>
 <details class="rule" ${home ? 'hidden' : ''}><summary>${t('Chalet & payment timing', 'الشاليه ومواعيد الدفع')}</summary>
 <div class="pair">${amt('rent', t('Total rent', 'إجمالي الإيجار'), s.rent)}${amt('advance', t('Advance', 'العربون'), s.advance)}${amt('deposit', t('Refundable deposit', 'التأمين المسترد'), s.deposit)}
 ${select(
   'late',
   t('Late friends', 'المتأخرون'),
   [0, 1, 2, 3, 4, 5].map((i) => [i, digits(i)]),
   s.late
 )}
 ${select(
   'lateDay',
   t('After bills on', 'بعد الفواتير يوم'),
   [4, 5, 6].map((i) => [i, dayName(i)]),
   s.lateDay
 )}</div>
 <small>${t('Six people. Full refund Sunday only. Early friends can add at most one sixth of the deposit each. No overdraft.', 'ستة أشخاص. نفترض استرداد كامل الأحد فقط. كل شخص يدفع مبكرًا يقدر يضيف سدس التأمين كحد أقصى. بدون سحب على المكشوف.')}</small></details>
 <div id="clamp" hidden>${tick('clamp', t('Use the last day when a month is shorter', 'اعتمد آخر يوم إذا الشهر أقصر'), false)}</div>
 <div class="sticky"><div id="formError" class="amber" role="alert"></div>${btn('save', upload ? t('Confirm and create twin', 'تأكيد وإنشاء التوأم') : t('Apply to the simulation', 'طبّق التغيير على المحاكاة'), 'check', 'primary')}</div>
 </form>`
}
export function hints(form) {
  const f = new FormData(form)
  let needs = false
  for (const article of form.querySelectorAll('[data-rule]')) {
    const id = article.dataset.rule,
      rawDay = normalize(f.get(id + 'day')).trim(),
      day = /^\d{1,2}$/.test(rawDay) ? Number(rawDay) : NaN
    const omitted = f.has(id + 'skip') || /^0+(?:\.0+)?$/.test(normalize(f.get(id + 'value')).trim())
    article.querySelector('.hint').textContent = omitted
      ? t('No projected payments', 'ما في دفعات متوقعة')
      : datesHint(day, f.get(id + 'from'), f.get(id + 'until'), f.get(id + 'to'))
    if (day > 28 && f.get(id + 'value') && !omitted) needs = true
  }
  form.querySelector('#clamp').hidden = !needs
}
export function readEditor(form, s) {
  const f = new FormData(form),
    value = (k) => fils(f.get(k))
  function rule(id, old, positive) {
    const skip = f.has(id + 'skip')
    if (skip) return { ...old, value: 0, source: 'confirmed', move: null, positive }
    const rawDay = normalize(f.get(id + 'day')).trim()
    check(/^\d{1,2}$/.test(rawDay), 'date')
    const day = Number(rawDay),
      from = f.get(id + 'from')
    within(day, 1, 31)
    check(validDate(from) && from >= START && from <= dateAt(364), 'date')
    const amount = value(id + 'value')
    const r = {
      ...old,
      positive,
      day,
      from,
      clamp: day <= 28 || f.has('clamp'),
      source: 'confirmed',
      value: (positive ? 1 : -1) * amount,
      move: null,
      until: f.get(id + 'until') || null,
    }
    const dates = amount ? occurrences(r) : []
    check(!amount || dates.length, 'date')
    const to = f.get(id + 'to')
    if (to && amount) r.move = { date: dates[0], to }
    if (
      r.value === old.value &&
      r.day === old.day &&
      r.from === old.from &&
      r.until === (old.until || null) &&
      !r.move &&
      !old.move &&
      old.source !== 'unconfirmed'
    )
      r.source = old.source
    return r
  }
  const rules = s.rules.map((r, i) => rule('r' + i, r, r.positive ?? r.value > 0))
  if (f.get('addvalue'))
    rules.push(rule('add', { id: 'add' + rules.length, key: f.get('kind') }, f.get('kind') === 'income'))
  const expenses = s.expenses.filter((_, i) => !f.has('remove' + i))
  if (f.get('expense'))
    expenses.push({ amount: value('expense'), day: indexOfDay(f.get('expenseDate')) })
  return {
    ...s,
    opening:
      normalize(f.get('opening')).trim() === decimal(s.opening)
        ? s.opening
        : fils(f.get('opening'), true),
    reserve: value('reserve'),
    rent: value('rent'),
    advance: value('advance'),
    deposit: value('deposit'),
    late: +f.get('late'),
    lateDay: +f.get('lateDay'),
    rules,
    expenses,
  }
}
