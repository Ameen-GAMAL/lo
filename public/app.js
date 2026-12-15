import { agreement, stressTable } from './trust.js'
import { phoneCase, purchase, preparePurchase, resolvePurchase } from './purchase.js'
import { forecast } from './replay.js'
import { observed } from './observations.js'
import {
  bankPanel,
  replayView,
  phoneDraft,
  phoneEditor,
  phoneValues,
  phoneHero,
  phoneTips,
} from './secondary.js'
import { presets } from './examples.js'
import { fromHistory, parseCSV, readCSV } from './history.js'
import { createPanel, importPanel, fileError, editor, hints, readEditor } from './assumptions.js'
import { localRead, validateRead, changesFor, observe, verifyChoice } from './intent.js'
import { activity, errorText, examples, notePanel, post } from './review.js'
import { prepare, resolve, simulate, WINDOWS, dateAt, decimal, fils, indexOfDay } from './core.js'
import {
  ar,
  language,
  t,
  esc,
  kd,
  cash,
  number,
  dayName,
  pretty,
  when,
  digits,
  btn,
  ico,
  icon,
  pressed,
} from './ui.js'
import { draft, suggestion, source, labels } from './copy.js'
import { draw, plotted } from './chart.js'
const $ = (q) => document.querySelector(q),
  root = $('#app'),
  box = $('#drawer')
const predicted = forecast()
let actual = null,
  june = 17,
  bankStep = 0,
  stored = null
const phone = () => view === 'purchase'
let issue = '',
  lastModal = ''
let rows,
  staged,
  dialogRevision = 0,
  returnFocus
let profile = 'mariam',
  s,
  run,
  day = 4,
  modal = '',
  undo = [],
  revision = 0,
  mode = 'offline',
  notice = '',
  view = 'twin'
let configured = false,
  note,
  controller
function clearNote() {
  controller?.abort()
  note = { raw: '', rev: revision }
  controller = new AbortController()
}
function start(id = 'mariam') {
  actual = null
  june = 17
  bankStep = 0
  stored = null
  mode = 'offline'
  profile = id
  rows = parseCSV(presets[id])
  s = fromHistory(rows, id)
  staged = null
  undo = []
  issue = ''
  day = 4
  view = 'twin'
  modal = ''
  notice = ''
  revision++
  clearNote()
  run = simulate(s)
}
const compactCash = (n) => (decimal(n).length >= 9 ? 'tiny' : decimal(n).length >= 6 ? 'smallMoney' : '')
const twinName = () =>
  profile === 'imported'
    ? t('My file', 'ملفي')
    : profile === 'mariam'
      ? t('Mariam', 'مريم')
      : t('Faisal', 'فيصل')
const names = () =>
  phone()
    ? [
        t('Buy ', 'شراء ') + when(s.buy),
        run.alternative
          ? t('Wait until ', 'الانتظار إلى ') + when(run.shared.buy)
          : t('No later date', 'لا موعد لاحق'),
      ]
    : [t('I front the deposit', 'أدفع التأمين وحدي'), t('We share the deposit', 'نتقاسم التأمين')]
function change(updates, remember = true) {
  const next = { ...s, ...updates }
  const comparison = phone() ? purchase(next) : simulate(next)
  if (remember) undo.push(s)
  s = next
  run = comparison
  revision++
  notice = ''
  day = Math.min(s.days - 1, day)
}
const legend = (index, title) => `<span class="key ${index ? 'good' : 'bad'}"><i></i>${title}</span>`
function header() {
  const demo = profile === 'imported' ? t('Fictional CSV', 'ملف افتراضي') : t('Demo twin', 'توأم تجريبي')
  const risk = view === 'twin' && !run.front.feasible
  const status = configured
    ? mode === 'live'
      ? t('Live AI', 'ذكاء اصطناعي مباشر')
      : t('AI configured', 'الذكاء الاصطناعي مهيأ')
    : t('Offline rehearsal', 'تجربة بدون اتصال')
  return `<header>
  <div class="rail">
  <div class="logo"><span dir="ltr">LŌ</span><div><b dir="ltr">LŌ <i>|</i> <bdi lang="ar">لو</bdi></b><small>${t('Your money, in view', 'فلوسك قدّامك')}</small></div></div>
  <nav>
    <div class="navLabel">${t('Your space', 'مساحتك')}</div>
    ${btn('twin', t('Overview', 'نظرة عامة'), 'house', '', pressed(view === 'twin'))}
    ${btn('flow', t('Cash flow', 'التدفق النقدي'), 'flow', 'secondaryNav')}
    ${btn('commitments', t('Commitments', 'الالتزامات'), 'card', 'secondaryNav')}
    ${btn('whatIf', t('What if?', 'ماذا لو؟') + (configured ? '<small class="badge">' + t('AI', 'ذكي') + '</small>' : ''), 'compass', 'secondaryNav')}
    <div class="navLabel explore">${t('Explore', 'استكشف')}</div>
    ${btn('backtest', t('Backtest', 'اختبار سابق'), 'time', '', pressed(view === 'backtest'))}
    ${btn('purchase', t('Phone purchase', 'شراء هاتف'), 'phone', 'phoneNav', pressed(phone()))}
    ${btn('bank', t('LŌ for Banks', 'للبنوك') + '<small class="badge">' + t('Preview', 'تصوّر') + '</small>', 'bank')}
  </nav>
  <div class="railFoot">
    ${btn('create', t('Create twin', 'إنشاء توأم'), 'plus', 'newTwin')}
    <div class="landmark" aria-hidden="true"></div>
  </div></div>
  <div class="top"><div class="wrap bar">
    <span class="eyebrow">${t('Your financial twin', 'توأمك المالي')}</span>
    <div class="tools">
    <span class="mode ${mode === 'live' ? 'live' : ''}">${status}</span>
    ${btn('reset', '<span>' + t('Reset', 'إعادة ضبط') + '</span>', 'reset', 'resetBtn', 'aria-label="' + t('Reset', 'إعادة ضبط') + '"')}
    ${btn('lang', t('العربية', 'English') + icon('down'), 'globe', 'lang')}
    ${btn('profile', `<span class="avatar" aria-hidden="true">${twinName()[0]}</span><span class="profileName">${twinName()} <small>${demo}</small></span>${risk ? '<span class="sr">' + t('Reserve at risk', 'الاحتياطي معرّض للخطر') + '</span>' : ''}${icon('down')}`, '', 'profile')}
    </div>
  </div></div></header>`
}
function hero() {
  if (phone()) return phoneHero(s)
  return `<section class="hero chalet">
  <div class="intro">
  <h1>${t('Can I cover the chalet?', 'أقدر أغطي حجز الشاليه؟')}</h1>
  <div class="context"><span>${icon('wallet')}${t(`<b>${cash(s.opening)}</b> available`, `المتاح <b>${cash(s.opening)}</b>`)}</span>
  <span>${icon('house')}${t(`<b>${cash(run.organizer)}</b> rent share`, `حصتي من الإيجار <b>${cash(run.organizer)}</b>`)}</span>
  <span>${icon('users')}${t('6 people', '٦ أشخاص')}</span></div>
  </div><div class="actions">
  ${btn('note', t('Test a change', 'جرّب تغيير'), 'spark', 'primary')}
  ${btn('assumptions', t('Assumptions', 'الافتراضات'), 'sliders', 'border')}
  ${undo.length ? btn('undo', t('Undo', 'تراجع'), 'undo', 'link') : ''}
  </div></section>`
}
const rangeLabels = () => [
  t('1 week', 'أسبوع'),
  t('1 month', 'شهر'),
  t('3 months', '٣ أشهر'),
  t('1 year', 'سنة'),
]
function timeline() {
  const weekly = s.days === 7
  return `<section class="panel timeline">
  <div class="spread titleline"><div><h2>${t('Cash flow', 'التدفق النقدي')}</h2>
  <div class="dates">${new Intl.DateTimeFormat(ar ? 'ar-KW' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatRange(new Date(dateAt(0)), new Date(dateAt(s.days - 1)))}</div></div>
  <div class="switch windows">${WINDOWS.map((w, i) => btn('range-' + w, rangeLabels()[i], '', '', pressed(s.days === w))).join('')}</div>
  ${ico('expand', t('Expand chart', 'تكبير الرسم'), 'expand')}</div>
  <div class="legend">${names()
    .map((name, i) => legend(i, name))
    .join('')}
  <span class="key reserve"><i></i>${t('Reserve', 'الاحتياطي')} ${cash(s.reserve)}</span></div>
  <div class="graph" dir="ltr"></div>
  ${
    modal === 'expand'
      ? ''
      : btn(
          'selectedLedger',
          `<b>${when(day)}</b> <span class="bad">◆ ${cash(plotted(run.front.days[day]))}</span>
    <span class="good">● ${phone() && !run.alternative ? '—' : cash(plotted(run.shared.days[day]))}</span>` +
            icon('next'),
          '',
          'selection'
        )
  }
  ${s.days === 365 ? `<small class="amber">${t('Illustration only. Ordinary living costs are omitted.', 'للتوضيح فقط. المصاريف المعيشية اليومية مو محسوبة.')}</small>` : ''}
  <div class="endpoints">
  <div class="closeLabel">${icon('calendar')}<div>${weekly ? t('Sunday close', 'رصيد الأحد') : t('End balance', 'الرصيد النهائي')}
  <small>${t('If settled in full', 'إذا تمت التسوية بالكامل')}</small></div></div>
  <div class="closeValues"><button data-act="end"><span class="bad">◆</span> ${cash(run.front.close)}</button><span class="vs">/</span><button data-act="end"><span class="good">●</span> ${phone() && !run.alternative ? '—' : cash(run.shared.close)}</button></div>
  ${btn('summary', t('Compare paths', 'مقارنة المسارين') + icon('next'), '', 'link overview')}</div></section>`
}
// Both mini charts use a common vertical scale and mark the selected day.
function sparkline(i) {
  const series = [run.front.days.map(plotted), run.shared.days.map(plotted)]
  const min = Math.min(...series[0], ...series[1])
  const span = Math.max(1, Math.max(...series[0], ...series[1]) - min)
  const points = series[i].map((v, j, a) =>
    [5 + (j * 130) / (a.length - 1), 45 - ((v - min) * 38) / span].map((n) => n.toFixed(1))
  )
  const line = 'M' + points.join('L')
  const [x, y] = points[day]
  return `<svg class="sparkline" aria-hidden="true" viewBox="0 0 140 52">
    <defs><linearGradient id="wash${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}V51H5Z" fill="url(#wash${i})"/>
    <path d="${line}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="${x}" cy="${y}" r="4.1" fill="var(--card)" stroke="currentColor" stroke-width="2.4"/>
  </svg>`
}
function largeCash(amount) {
  return ar ? cash(amount) : `<bdi dir="ltr"><span>KD</span> ${number(amount)}</bdi>`
}
function amountCard(row, i) {
  if (phone() && i && !run.alternative)
    return `<div class="amount good">${legend(i, names()[1])}<strong>—</strong></div>`
  const amount = plotted(row)
  const suffix =
    amount < 0
      ? t(`${cash(-amount)} funding gap`, `عجز ${cash(-amount)}`)
      : amount < s.reserve
        ? t(
            `${cash(s.reserve - amount)} below reserve`,
            `أقل من الاحتياطي بـ ${cash(s.reserve - amount)}`
          )
        : amount === s.reserve
          ? t('At reserve', 'عند الاحتياطي')
          : t('Above reserve', 'فوق الاحتياطي')
  return `<button class="amount ${i ? 'good' : 'bad'}" data-act="ledger">${legend(i, names()[i])}${icon('diagonal')}<strong class="${compactCash(amount)}">${largeCash(amount)}</strong>${sparkline(i)}<small>${icon(amount < s.reserve ? 'alert' : 'tick')}${suffix}</small>${row.close !== amount ? `<small>${t('Close', 'الإغلاق')} ${cash(row.close)}</small>` : row.low !== amount ? `<small>${row.low < 0 ? t('Earlier gap', 'عجز سابق') + ' ' + cash(-row.low) : t('Low', 'الأدنى') + ' ' + cash(row.low)}</small>` : ''}</button>`
}
function daybar(i, n, date = dateAt(i)) {
  return `<div class="spread daybar">${ico('prev', t('Previous day', 'اليوم السابق'), 'prev', i === 0 ? 'hidden' : '')}<h2>${dayName(i)}<span>${t(', ', '، ')}${pretty(date)}</span></h2>${ico('next', t('Next day', 'اليوم التالي'), 'next', i === n - 1 ? 'hidden' : '')}</div>`
}
function eventSummary(d, e) {
  const events = [...new Map([...d.events, ...e.events].map((ev) => [ev.id, ev])).values()].sort(
    (a, b) => a.order - b.order
  )
  if (!events.length) return t('No scheduled activity', 'ما في حركة مجدولة')
  return events
    .map((v) => (labels()[v.key] || esc(v.label)) + (v.value ? ' ' + cash(Math.abs(v.value)) : ''))
    .join(' · ')
}
function selected() {
  const d = run.front.days[day],
    e = run.shared.days[day]
  return `<section class="chosen dayInfo"><div class="daySummary">${daybar(day, s.days)}
  <div class="spread detail"><span>${eventSummary(d, e)}</span>${btn('ledger', t('Show math', 'عرض الحسابات') + icon('next'), '', 'link')}</div>
  </div><div class="amounts">${amountCard(d, 0)}${amountCard(e, 1)}</div></section>`
}
function planner() {
  return `<section class="panel planner">${
    phone()
      ? phoneTips(s, run)
      : `<div class="stress"><h3>${icon('sliders')}${t('Reality check', 'اختبار الواقع')}</h3>
  <div class="spread"><span id="lateLabel">${icon('users')}${t('Late friends', 'أصدقاء متأخرون')} <small>· ${dayName(s.lateDay, true)}</small></span>
  <div class="switch" role="group" aria-labelledby="lateLabel">${[0, 1, 2, ...(s.late > 2 ? [s.late] : [])].map((i) => btn('late-' + i, digits(i), '', '', pressed(i === s.late))).join('')}</div></div>
  <button class="bookbtn spread" data-act="books" role="switch" aria-checked="${s.books}"><span>${icon('book')}${t('Books on Thursday', 'كتب يوم الخميس')} <small>· ${cash(25000)}</small></span><span class="toggle"></span></button></div>`
  }
  ${phone() ? '' : recommendation()}</section>`
}
function recommendation() {
  const failed = !run.shared.feasible
  const title = !run.plan
    ? t('Revisit the plan', 'راجع الخطة')
    : run.front.feasible
      ? t('Reserve protected', 'الاحتياطي محمي')
      : t('Protect your reserve', 'حافظ على احتياطيك')
  return `<section class="advice${failed ? ' warn' : ''}">
  <div class="tip"><span class="seal">${icon(failed ? 'alert' : 'protect')}</span>
  <div><h3>${title}</h3><p>${failed ? `<b>${t(`${cash(run.shared.missing)} below reserve at cap.`, `عند الحد الأعلى ينقص الاحتياطي ${cash(run.shared.missing)}.`)}</b> ` : ''}${suggestion(s, run)}</p></div></div>
  ${btn('draft', t('Review the draft', 'راجع نص الطلب') + icon('arrow'), 'message', 'primary')}</section>`
}
function purchaseActivity(r, live) {
  return [
    live ? t('Live AI', 'ذكاء اصطناعي مباشر') : t('Offline rules', 'قواعد محلية'),
    t('Price reviewed', 'تمت مراجعة السعر'),
    r.front.feasible ? t('Goal met', 'تحقق الهدف') : t('Below reserve', 'أقل من الاحتياطي'),
    r.alternative
      ? t('Later date tested', 'اختبرنا موعد لاحق')
      : t('No later date tested', 'ما اختبرنا موعد لاحق'),
  ].join(t(' → ', ' ← '))
}
function bottom() {
  const log = notice
    ? `<div class="record"><details><summary>${phone() ? purchaseActivity(run, notice.live) : activity(run, notice.live)}</summary><blockquote dir="auto">${esc(notice.quote)}</blockquote></details></div>`
    : ''
  return `${log}<div class="footer">
  ${phone() ? btn('chalet', t('Back to chalet', 'العودة للشاليه'), 'prev', 'link') : ''}
  ${phone() && undo.length ? btn('undo', t('Undo last change', 'تراجع عن التغيير الأخير'), 'undo', 'link') : ''}
  <span>${t('Fictional money · No bank connected', 'أموال افتراضية · ما في اتصال بأي بنك')}</span></div>`
}
function summary() {
  return `<div class="pair">${[run.front, ...(phone() && !run.alternative ? [] : [run.shared])]
    .map(
      (r, i) => `<article>${legend(i, names()[i])}
 ${[
   [t('Lowest available cash', 'أقل رصيد متاح'), cash(r.low) + ' · ' + when(r.lowest.day)],
   [
     t('First breach', 'أول مخالفة'),
     r.breach
       ? btn(
           'event-' + r.breach.day,
           when(r.breach.day) + ' · ' + (labels()[r.breach.key] || esc(r.breach.label)),
           '',
           'link breach'
         )
       : '—',
   ],
   [t('Funding gap', 'العجز'), cash(r.gap)],
   [t('Reserve gap', 'نقص الاحتياطي'), cash(r.missing)],
   [t('Conditional net', 'الصافي المشروط'), cash(r.close)],
 ]
   .map(([k, v]) => `<p>${k}<br><b>${v}</b></p>`)
   .join('')}</article>`
    )
    .join('')}</div>`
}
function formula() {
  if (phone())
    return `<small>${t('Test the day after the expected income. No chalet costs included.', 'نجرّب اليوم التالي للدخل المتوقع بدون مصاريف الشاليه.')}</small>`
  const { cap, share, organizer, shared, proposal } = run
  const early = 5 - s.late
  return `<article class="info breakdown">
 <h3>${t('Where the numbers come from', 'طريقة الحساب')}</h3>
 <p>${t('Rent', 'الإيجار')} · ${cash(s.rent)} = ${cash(s.advance)} + ${cash(s.rent - s.advance)}</p>
 <p>${t('Friends + organizer', 'الأصدقاء + المنظّم')} · ${digits(5)} × ${cash(share)} + ${cash(organizer)}</p>
 <p>${t('Funding gap = amount below zero. Reserve gap = amount below the chosen reserve.', 'العجز هو المبلغ تحت الصفر. نقص الاحتياطي هو الفرق عن الحد اللي اخترته.')}</p>
 <p>${t('Cap per friend', 'الحد لكل شخص')} · ${cash(s.deposit)} ÷ ${digits(6)} ${s.deposit % 6 ? '≈' : '='} ${cash(cap)} ${t('(rounded down)', '(تقريب للأسفل)')}</p>
 <p>${t('Wednesday extra', 'مساهمة الأربعاء')} · ${digits(early)} × ${cash(shared.extra)} = ${cash(early * shared.extra)}</p>
 <p>${t('The line shows the close, except when cash dips below the starting balance and recovers that day. Then it shows the low.', 'الخط يبيّن الإغلاق، إلا إذا نزل الرصيد عن بداية اليوم وارتفع بنفس اليوم فيبيّن أدنى رصيد.')}</p>
 <p>${t('Negative cash is an unfunded obligation. No overdraft. Only the full Sunday refund is modeled.', 'الرصيد السالب التزام غير ممول. ما في سحب على المكشوف. نفترض استرجاع التأمين كامل الأحد فقط.')}</p>
 ${!shared.feasible && !proposal ? `<p class="amber">${shared.breach.day < 2 ? t('The first breach happens before Wednesday. Later receipts cannot undo it.', 'أول نقص قبل الأربعاء. ما يقدر الدفع المتأخر يعالج النقص السابق.') : t('This schedule cannot maintain the reserve.', 'هالجدول ما يحافظ على الاحتياطي.')}</p>` : ''}
 ${proposal ? `<p class="mint">${t('If agreed', 'إذا وافقوا')} · ${digits(5 - proposal.late)} × ${cash(proposal.extra)} · ${t('Low', 'الأدنى')} ${cash(proposal.low)}</p>` : ''}
 </article>`
}
function ledger(i) {
  const a = run.front.days[i],
    b = run.shared.days[i]
  const events = [...new Map([...a.events, ...b.events].map((e) => [e.id, e])).values()].sort(
    (x, y) => x.order - y.order
  )
  let x = a.start,
    y = b.start
  const noWait = phone() && !run.alternative
  const second = (value) => (noWait ? '—' : cash(value))
  return `${daybar(i, s.days)}<label class="datepick">${t('Inspect date', 'اختر تاريخ')}<input type="date" id="inspect" dir="ltr" min="${dateAt(0)}" max="${dateAt(s.days - 1)}" value="${dateAt(i)}"></label><div class="ledger"><div><span>${t('Event · KD', 'الحركة · د.ك')}</span><strong class="bad">${phone() ? t('Buy', 'شراء') : t('Alone', 'وحدي')}</strong><strong class="good">${phone() ? t('Wait', 'انتظار') : t('Shared', 'معاً')}</strong></div>
 <div><span>${t('Start', 'البداية')}</span>${cash(x)}${second(y)}</div>${events
   .map((e, j) => {
     const u = a.events.find((v) => v.id === e.id),
       v = b.events.find((v) => v.id === e.id)
     x += u?.value || 0
     y += v?.value || 0
     return `<div><span>${digits(j + 1)}. ${labels()[e.key] || esc(e.label)}${e.people ? ' · ' + digits(e.people) + ' × ' + cash(Math.abs(e.value) / e.people) : ''}<small>${source(e.source)}${e.original ? ' · ' + pretty(e.original) : ''}${e.rows ? ' · ' + t('Rows ', 'صفوف ') + digits(e.rows.join(', ')) : ''}</small></span>${[
       [u, x],
       [v, y],
     ]
       .map(([item, balance], column) =>
         noWait && column
           ? '<span>—</span>'
           : `<span><bdi dir="ltr">${item ? (item.value > 0 ? '+' : '') + number(item.value) : '—'}</bdi><small>${cash(balance)}</small></span>`
       )
       .join('')}</div>`
   })
   .join('')}
 <div><span>${t('Daily low', 'أقل رصيد يومي')}</span>${cash(a.low)}${second(b.low)}</div>
 <div><span>${t('Close', 'الإغلاق')}</span>${cash(a.close)}${second(b.close)}</div></div>`
}
function draftPanel() {
  return `${run.proposal ? `<p class="amber">${t('Requires agreement to pay earlier.', 'يحتاج موافقة على الدفع المبكر.')}</p>` : ''}<p>${t('Private draft. Nothing is sent.', 'مسودة خاصة. ما راح نرسل شي.')}</p><textarea id="draft" aria-labelledby="dialogtitle" readonly rows="7">${esc(phone() ? phoneDraft(s, run) : draft(s, run))}</textarea><p role="status" id="copyStatus"></p>${btn('copy', t('Copy draft', 'نسخ المسودة'), 'copy', 'primary')}`
}
const panels = () => ({
  phoneEdit: [t('Purchase assumptions', 'افتراضات الشراء'), () => phoneEditor(s)],
  bank: [t('LŌ for Banks', 'لو للبنوك'), () => bankPanel(bankStep)],
  create: [t('Create a twin', 'إنشاء توأم'), createPanel],
  import: [t('Import a fictional statement', 'استيراد كشف افتراضي'), importPanel],
  upload: [t('Review your twin', 'راجع توأمك'), () => editor(staged.s, staged.rows, configured, true)],
  assumptions: [t('Assumptions', 'الافتراضات'), () => editor(s, rows, configured)],
  note: [
    note.read ? t('Review the assumption', 'راجع الافتراض') : t('Test a change', 'جرّب تغيير'),
    () => notePanel(note, s, configured, phone()),
  ],
  draft: [
    phone() ? t('Purchase plan', 'خطة الشراء') : t('Review the draft', 'راجع نص الطلب'),
    draftPanel,
  ],
  ledger: [
    t('Show the math', 'تفاصيل الحساب'),
    () =>
      ledger(day) +
      formula() +
      btn(
        phone() ? 'phoneEdit' : 'assumptions',
        t('Edit assumptions', 'تعديل الافتراضات'),
        'sliders',
        'border'
      ),
  ],
  summary: [
    t('Compare paths', 'مقارنة المسارين'),
    () => summary() + (phone() ? '' : agreement(s, run) + stressTable(s)) + ledger(day) + formula(),
  ],
  expand: [t('Cash flow', 'التدفق النقدي'), () => timeline() + ledger(day)],
  profile: [
    t('My twin', 'توأمي'),
    () =>
      ['mariam', 'faisal']
        .map((id) =>
          btn(
            id,
            id === 'mariam'
              ? t('Mariam · Student', 'مريم · طالبة')
              : t('Faisal · Employee', 'فيصل · موظف'),
            'twin',
            'option'
          )
        )
        .join('') + btn('create', t('Create twin', 'إنشاء توأم'), 'plus', 'border'),
  ],
})
let lastChart = null
function paintChart() {
  const key = view === 'backtest' ? actual : run
  const animate = key !== lastChart
  lastChart = key
  for (const el of document.querySelectorAll('.graph')) {
    if (view === 'backtest') {
      el.selectDay = (i) => {
        june = i
        render(true)
      }
      draw(el, { animate, a: predicted, b: actual, day: june, reserve: 30000, replay: true })
      continue
    }
    el.selectDay = (i) => {
      day = i
      render(true)
    }
    draw(el, {
      animate,
      a: run.front,
      b: phone() && !run.alternative ? null : run.shared,
      day,
      reserve: s.reserve,
      wide: !!el.closest('dialog'),
    })
  }
}
// On small screens keep both settlement figures beside the selected day's amounts.
const compactNav = matchMedia('(max-width: 960px)')
const narrow = matchMedia('(max-width: 740px)')
function positionComparison() {
  const row = root.querySelector('.mainrow:not(.replay)')
  if (!row) return
  const phoneButton = root.querySelector('.phoneNav')
  const newButton = root.querySelector('.newTwin')
  if (compactNav.matches) {
    root.querySelector('.footer').prepend(phoneButton, newButton)
  } else if (!phoneButton.closest('nav')) {
    root.querySelector('nav [data-act=bank]').before(phoneButton)
    root.querySelector('.railFoot').prepend(newButton)
  }
  const timeline = row.querySelector('.timeline')
  const end = row.querySelector('.endpoints')
  const compare = row.querySelector('.overview')
  if (compactNav.matches) row.append(timeline)
  else row.querySelector('.dayInfo').after(timeline)
  if (narrow.matches) {
    timeline.append(compare)
    row.querySelector('.dayInfo').append(end)
  } else if (!timeline.contains(end)) {
    timeline.append(end)
    end.append(compare)
  }
}
for (const breakpoint of [compactNav, narrow]) {
  breakpoint.addEventListener('change', () => {
    positionComparison()
    paintChart()
  })
}
function render(graphFocus = false) {
  const active = document.activeElement?.dataset.act
  root.innerHTML =
    header() +
    '<main class="wrap">' +
    (view === 'backtest'
      ? replayView(predicted, actual, june) + '</main>'
      : hero() +
        `${issue ? `<div class="notice amber" role="alert">${errorText(issue)}</div>` : ''}<div class="mainrow">${selected()}${timeline()}${planner()}</div>${bottom()}</main>`)
  if (modal) {
    const [title, body] = panels()[modal]
    box.className = modal === 'expand' ? 'wide' : ''
    box.innerHTML = `<div class="dialogbar"><h2 id="dialogtitle">${title}</h2>${ico('close', t('Close', 'إغلاق'), 'close')}</div><div class="body">${body()}</div>`
    if (lastModal !== modal) box.scrollTop = 0
    if (!box.open) {
      returnFocus = active
      box.showModal()
    } else if (lastModal !== modal) box.querySelector('[data-act=close]').focus({ preventScroll: true })
    if ($('#terms')) hints($('#terms'))
  } else if (box.open) {
    box.close()
    box.replaceChildren()
    staged = null
    root.querySelector('[data-act="' + returnFocus + '"]')?.focus({ preventScroll: true })
  }
  lastModal = modal
  positionComparison()
  paintChart()
  if (graphFocus) (modal ? box : root).querySelector('.graph')?.focus({ preventScroll: true })
  else if (active)
    (modal ? box : root).querySelector(`[data-act="${active}"]`)?.focus({ preventScroll: true })
  $('#status').textContent =
    view === 'backtest'
      ? pretty(predicted.days[june].date) +
        ' ' +
        kd(predicted.days[june].close) +
        (actual ? ' / ' + kd(actual.days[june].close) : '')
      : when(day) +
        ' · ' +
        Array.from(root.querySelectorAll('.amount'))
          .map((el) => el.innerText)
          .join(' · ')
}
async function review(id) {
  const n = note
  if (n.busy || n.rev !== revision) return
  const signal = controller.signal
  n.busy = true
  n.error = ''
  const live = configured && (id === 'read' || (id === 'apply' && n.live))
  try {
    if (id.startsWith('read')) {
      n.raw = $('#note').value
      let read = localRead(n.raw, s.days)
      if (
        phone() &&
        !read.reason &&
        (read.intent !== 'expense' || !/\bphone\b|تلفون|هاتف|موبايل/i.test(n.raw))
      )
        read = { reason: 'unsupported' }
      if (!read.reason && live) {
        render()
        const data = await post(
          'read',
          {
            note: n.raw,
            language: ar ? 'ar' : 'en',
            days: s.days,
            mode: phone() ? 'purchase' : 'chalet',
            revision,
          },
          signal
        )
        if (n !== note || n.rev !== revision) return
        read = validateRead(data.read, n.raw, s.days)
        mode = 'live'
      }
      if (read.reason) n.error = read.reason
      else {
        const updates = phone()
          ? { price: fils(read.amount), buy: indexOfDay(read.date) }
          : changesFor(s, read)
        if (phone()) preparePurchase({ ...s, ...updates })
        else prepare({ ...s, ...updates })
        Object.assign(n, { read, updates, live })
      }
    } else {
      const next = { ...s, ...n.updates },
        p = phone() ? preparePurchase(next) : prepare(next)
      const obs = phone()
        ? {
            revision,
            met: p.front.feasible,
            cap: false,
            early: 0,
            blocked: false,
            purchase: true,
            goal: 'reserve',
            allowed: p.allowed,
          }
        : observe(p, revision)
      let op = p.allowed[0]
      if (live) {
        render()
        const data = await post('next', obs, signal)
        if (n !== note || n.rev !== revision) return
        op = verifyChoice(data, obs)
      }
      const result = phone() ? resolvePurchase(p, op) : resolve(p, op)
      undo.push(s)
      s = next
      run = result
      day = phone() ? result.front.lowest.day : n.read.intent === 'friends' ? 4 : indexOfDay(n.read.date)
      revision++
      notice = { live, quote: n.read.quote }
      modal = ''
      clearNote()
    }
  } catch (err) {
    if (n !== note || n.rev !== revision) return
    n.error =
      live && !['date', 'amount', 'duplicate', 'private'].includes(err.message)
        ? 'provider'
        : err.message
    if (n.error === 'provider') mode = 'offline'
  }
  n.busy = false
  render()
  if (modal === 'note') {
    box.scrollTop = 0
    if (n.error) box.querySelector('.amber')?.scrollIntoView({ block: 'nearest' })
    else if (n.read) box.querySelector('[data-act="apply"]')?.focus({ preventScroll: true })
  } else if (!modal && matchMedia('(max-width: 720px)').matches) {
    $('.chosen .daybar').scrollIntoView({ block: 'start' })
  }
}
function changeView(target) {
  if (view === target) {
    window.scrollTo(0, 0)
    return
  }
  if (view === 'twin') stored = { s, run, day, undo, notice }
  if (target === 'purchase') {
    s = phoneCase()
    run = purchase(s)
    undo = []
    day = 2
    notice = ''
  }
  if (target === 'twin' && stored) {
    ;({ s, run, day, undo, notice } = stored)
    stored = null
  }
  if (target === 'backtest') {
    actual = null
    june = 17
  }
  view = target
  revision++
  clearNote()
  window.scrollTo(0, 0)
}
async function act(id) {
  issue = ''
  if (id === 'selectedLedger') id = 'ledger'
  if (['flow', 'commitments', 'whatIf'].includes(id)) {
    if (view === 'backtest') changeView('twin')
    id = { flow: 'expand', commitments: phone() ? 'phoneEdit' : 'assumptions', whatIf: 'note' }[id]
  }
  if (id === 'savePhone') {
    try {
      change(phoneValues($('#phoneTerms')))
      day = run.front.lowest.day
      modal = ''
      render()
    } catch (err) {
      $('#formError').textContent = errorText(err.message)
    }
    return
  }
  if (id === 'bank') bankStep = 0
  if (id === 'bankNext' || id === 'disconnect') {
    bankStep = id === 'disconnect' ? 4 : bankStep + 1
    render()
    return
  }
  if (['backtest', 'purchase', 'chalet', 'twin'].includes(id)) {
    changeView(id === 'chalet' ? 'twin' : id)
    render()
    return
  }
  if (view === 'backtest' && ['prev', 'next', 'hideJune', 'reveal', 'jump'].includes(id.split('-')[0])) {
    if (id === 'reveal' || id === 'hideJune') {
      actual = id === 'reveal' ? observed() : null
      june = 17
    } else if (id.startsWith('jump-')) june = +id.slice(5)
    else june = Math.min(29, Math.max(0, june + (id === 'prev' ? -1 : 1)))
    render()
    return
  }
  if (id.startsWith('clarify-')) {
    const i = +id.slice(8),
      r = (modal === 'upload' ? staged.s : s).rules[i]
    const button = box.querySelector('[data-act="' + id + '"]'),
      area = button.closest('.question')
    if (button.disabled) return
    button.disabled = true
    try {
      const data = await post(
        'clarify',
        { language: ar ? 'ar' : 'en', revision, day: r.day, trend: 'variable-inflow' },
        controller.signal
      )
      if (!button.isConnected || !box.open) return
      area.querySelector('p').textContent = data.question
      area.querySelector('small').textContent = t('Live AI', 'ذكاء اصطناعي مباشر')
      mode = 'live'
    } catch {
      area.querySelector('small').textContent = t(
        'AI unavailable · Local template',
        'غير متاح · سؤال محلي'
      )
    }
    return
  }
  if (id === 'save') {
    try {
      const upload = modal === 'upload',
        next = readEditor($('#terms'), upload ? staged.s : s)
      change(next, !upload)
      if (upload) {
        rows = staged.rows
        profile = 'imported'
        undo = []
        issue = ''
        day = 4
        view = 'twin'
      }
      modal = ''
      render()
    } catch (err) {
      $('#formError').textContent = errorText(err.message)
    }
    return
  }
  if (['read', 'readLocal', 'apply', 'applyLocal'].includes(id)) return review(id)
  if (id.startsWith('eg-') && !note.busy) {
    $('#note').value = examples(phone())[+id.slice(3)]
    $('#note').focus()
    return
  }
  if (id === 'note' || (modal === 'note' && id !== 'lang')) clearNote()
  if (id.startsWith('event-')) {
    day = Number(id.slice(6))
    modal = 'ledger'
  } else if (id.startsWith('try-')) {
    change({ late: Number(id.slice(4)) })
    day = 4
    modal = ''
  } else if (id === 'lang') language(!ar)
  else if (id === 'close') {
    modal = ''
    clearNote()
  } else if (id === 'profile' || panels()[id]) modal = id
  else if (id === 'reset') {
    start()
    window.scrollTo(0, 0)
  } else if (['mariam', 'faisal'].includes(id)) start(id)
  else if (id === 'prev' || id === 'next')
    day = Math.max(0, Math.min(s.days - 1, day + (id === 'next' ? 1 : -1)))
  else if (id === 'end') {
    day = s.days - 1
    modal = 'ledger'
  } else if (id === 'books') {
    change({ books: !s.books })
    day = 4
  } else if (id.startsWith('late-')) {
    if (s.late !== +id.slice(5)) change({ late: +id.slice(5) })
    day = 4
  } else if (id.startsWith('range-')) {
    const days = +id.slice(6)
    if (phone() && s.buy >= days) {
      modal = 'phoneEdit'
      render()
      $('#formError').textContent = t(
        'Choose a purchase date inside the shorter window first.',
        'اختر موعد شراء ضمن الفترة الأقصر أولاً.'
      )
      return
    }
    if (s.days !== days) change({ days })
  } else if (id === 'undo' && undo.length) change(undo.pop(), false)
  else if (id === 'copy') {
    const el = $('#draft')
    try {
      await navigator.clipboard.writeText(el.value)
      if (!el.isConnected) return
      $('#copyStatus').textContent = t('Copied', 'تم النسخ')
    } catch {
      if (!el.isConnected) return
      el.focus()
      el.select()
      $('#copyStatus').textContent = t(
        'Copy blocked. Copy the selected text manually.',
        'تعذّر النسخ. انسخ النص المحدد يدويًا.'
      )
    }
    return
  }
  render()
  if ((id === 'books' || id.startsWith('late-')) && matchMedia('(max-width: 740px)').matches) {
    const info = $('.dayInfo')
    if (info.getBoundingClientRect().top < 0) info.scrollIntoView({ block: 'start' })
  }
}
box.addEventListener('submit', (e) => e.preventDefault())
box.addEventListener('input', (e) => {
  if (e.target.closest('#terms')) hints($('#terms'))
})
box.addEventListener('change', async (e) => {
  if (e.target.id === 'inspect') {
    const chosen = (Date.parse(e.target.value) - Date.parse(dateAt(0))) / 86400000
    if (Number.isInteger(chosen) && chosen >= 0 && chosen < s.days) {
      day = chosen
      render()
      $('#inspect').focus({ preventScroll: true })
    }
    return
  }
  if (e.target.id !== 'csv') return
  const input = e.target,
    token = ++dialogRevision
  if (!input.files[0]) return
  try {
    const data = await readCSV(input.files[0])
    if (token !== dialogRevision || !input.isConnected || !box.open) return
    staged = { rows: data, s: fromHistory(data) }
    modal = 'upload'
    render()
    box.scrollTop = 0
  } catch (err) {
    if (input.isConnected && $('#fileError')) {
      $('#fileError').textContent = fileError(err)
      input.value = ''
    }
  }
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b)
    act(b.dataset.act).catch((err) => {
      if (err.message !== 'duplicate') throw err
      issue = err.message
      render()
    })
})
box.oncancel = (e) => {
  e.preventDefault()
  act('close')
}
window.addEventListener('resize', paintChart)
start()
render()
if (location.protocol !== 'file:' && !document.querySelector('meta[name=mariam]'))
  fetch('/api/mode')
    .then((r) => r.json())
    .then((data) => {
      if (data.configured) {
        configured = true
        if (!modal) render()
      }
    })
    .catch(() => {})
