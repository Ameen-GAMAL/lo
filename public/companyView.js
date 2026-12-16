import { agentNotice, followUp, askLabel, runLabel, narrative } from './decisionAgent.js'
import {
  companySeed,
  companyHistory,
  teams,
  baseKeys,
  scenarioKeys,
  integerFields,
  operating,
  collected,
  compareCompany,
  riskFlags,
  stressSweep,
  monthStart,
  stresses,
  paths,
  validateCompany,
} from './company.js'
import { fils, decimal, normalize, check } from './core.js'
import {
  btn,
  t,
  esc,
  ar,
  digits,
  icon,
  pretty,
  pressed,
  groupedKD as kd,
  groupedCash as cash,
} from './ui.js'
import { questionDraft } from './companyQuestion.js'
import { post } from './review.js'

const label = () => ({
  custom: t('Custom decision', 'قرار آخر'),
  startMonth: t('Start month', 'شهر البداية'),
  compareMonth: t('Compare with', 'قارن مع'),
  upfrontCost: t('One-time cost', 'تكلفة مرة واحدة'),
  monthlyCost: t('Monthly cost', 'تكلفة شهرية'),
  upfrontIncome: t('One-time receipt', 'تحصيل مرة واحدة'),
  monthlyIncome: t('Monthly receipts', 'تحصيلات شهرية'),
  priority: t('First team to hire', 'الفريق ذو الأولوية'),
  opening: t('Opening cash', 'الرصيد الافتتاحي'),
  payroll: t('Current payroll', 'الرواتب الحالية'),
  rent: t('Rent', 'الإيجار'),
  systems: t('Cloud & software', 'السحابة والبرامج'),
  contracts: t('Other commitments', 'التزامات أخرى'),
  client: t('Key client', 'العميل الرئيسي'),
  other: t('Other collections', 'تحصيلات أخرى'),
  reserve: t('Cash reserve', 'الاحتياطي النقدي'),
  engineering: t('Engineering', 'الهندسة'),
  risk: t('Risk & compliance', 'المخاطر والامتثال'),
  operations: t('Operations', 'العمليات'),
  equipment: t('Setup per hire', 'تجهيز لكل موظف'),
  burden: t('Employer costs', 'تكاليف صاحب العمل'),
  wave: t('Second wave', 'الدفعة الثانية'),
  newPay: t('New salaries', 'رواتب الموظفين الجدد'),
  annual: t('Annual fee upfront', 'رسوم سنوية مقدّمًا'),
  subscription: t('Monthly fee', 'الرسوم الشهرية'),
  fitout: t('Branch setup', 'تجهيز الفرع'),
  running: t('Monthly branch costs', 'مصاريف الفرع الشهرية'),
  sales: t('Monthly collections from month 3', 'تحصيلات شهرية من الشهر الثالث'),
  hire: t('Grow teams', 'توسيع الفرق'),
  software: t('Software contract', 'عقد برمجيات'),
  branch: t('Open a branch', 'افتتاح فرع'),
  normal: t('As planned', 'حسب الخطة'),
  late: t('Client pays 30 days late', 'تأخر عميل 30 يومًا'),
  lower: t('Collections −10%', 'تراجع التحصيل 10٪'),
  higher: t('Existing costs +10%', 'زيادة المصاريف الحالية 10٪'),
})
const month = (m, long = false) =>
  new Intl.DateTimeFormat(ar ? 'ar-KW-u-nu-latn' : 'en-GB', {
    month: long ? 'long' : 'short',
    timeZone: 'UTC',
  }).format(new Date(monthStart(m)))
const year = () => digits(2027)
const next = () => icon('next')
const back = () => btn('businessBack', t('Back', 'رجوع'), 'prev', 'link')
const change = () => btn('exitCompany', t('Change twin', 'تغيير التوأم'), 'twin', 'link')
const companyName = (b) =>
  b.profileName
    ? esc(b.profileName)
    : b.manual
      ? t('Company setup · KD', 'إعداد الشركة · د.ك')
      : t('Kuwait · Fictional fintech', 'الكويت · شركة تقنية مالية افتراضية')
const viewTitle = (b, title, sub, actions = '') =>
  `<div class="businessTitle"><div><div class="quickEyebrow">${icon('bank')}${companyName(b)}</div><h1>${title}</h1><p>${sub}</p></div><div class="bizActions">${actions}</div></div>`
const item = (name, val) => `<div class="spread"><span>${name}</span><b>${val}</b></div>`

function promptText(b) {
  const { x, preset } = b
  if (preset === 'hire') {
    const names = teams
      .map((team, i) => {
        const n = x[team]
        if (!n) return ''
        const en = ['engineer', 'risk analyst', 'operations specialist'][i]
        return t(
          n + ' ' + en + (n === 1 ? '' : 's'),
          digits(n) + ' ' + ['مهندسين', 'محللين مخاطر', 'موظفين عمليات'][i]
        )
      })
      .filter(Boolean)
    return t(
      'Can we hire ' + new Intl.ListFormat('en').format(names) + '?',
      'نقدر نوظّف ' + names.join(' و') + '؟'
    )
  }
  if (preset === 'software')
    return t(
      `Should we pay ${kd(x.annual)} upfront for software or ${kd(x.subscription)} monthly?`,
      `ندفع ${kd(x.annual)} مقدّمًا للبرامج أو ${kd(x.subscription)} شهريًا؟`
    )
  if (preset === 'branch')
    return t(
      `Can we open a branch for ${kd(x.fitout)} plus ${kd(x.running)} per month?`,
      `نقدر نفتح فرع بتكلفة ${kd(x.fitout)} ومصاريف شهرية ${kd(x.running)}؟`
    )
  return b.question
}

function reviewCompany(b, configured) {
  const { x } = b
  return `<main class="business businessReview">
 <div class="askCompany">
 <div class="quickEyebrow">${icon('bank')}${companyName(b)}</div>
 <h1 id="askTitle">${t('What decision are you considering?', 'شنو القرار اللي تبي تدرسه؟')}</h1>
 <form id="companyAsk">
   <textarea id="companyQuestion" dir="${promptText(b) ? 'auto' : ar ? 'rtl' : 'ltr'}" aria-labelledby="askTitle" maxlength="450" rows="3" placeholder="${t('Describe your decision. Add a cost or date if you know it…', 'اكتب قرارك، وأضف المبلغ أو الموعد إذا تعرفه…')}">${esc(promptText(b))}</textarea>
   <div id="askError" role="alert" class="amber"></div>
   <div class="spread">
   ${btn('toggleHistory', t('Company details', 'بيانات الشركة'), 'sliders', 'link', `aria-controls="companyData" aria-expanded="${!!b.showHistory}"`)}
   <button class="primary" type="submit">${configured ? askLabel() : t('Continue', 'متابعة') + next()}</button></div>
   <div class="agentMode"><small>${agentNotice(configured)}</small>${configured ? btn('localCompany', t('Use offline rules', 'احسب محليًا'), 'offline', 'link') : ''}</div>
   ${b.failure ? `<p role="alert" class="amber">${esc(b.failure)}</p>` : ''}
 </form>
 <div class="exampleRow" role="group" aria-label="${t('Example questions', 'أمثلة للأسئلة')}">
 <span>${t('Try an example', 'جرّب مثال')}</span>
 ${paths.map((k, i) => btn('case-' + k, label()[k], ['users', 'file', 'house'][i], 'exampleChip')).join('')}
 </div>
 <div id="companyData" ${b.showHistory ? '' : 'hidden'}>
  <section class="companyPast">
 <div class="pastBook">
 ${
   b.manual
     ? `<div class="spread"><b>${t('Monthly commitments', 'الالتزامات الشهرية')}</b></div>
 ${['payroll', 'rent', 'systems', 'contracts'].map((k) => item(label()[k], cash(-x[k]))).join('')}`
     : `
 <div class="spread"><b>${t('Cash history · 2026', 'حركة السيولة · 2026')}</b><span>${t('1 Oct', '1 أكتوبر')} · ${cash(companyHistory()[0].opening)}</span></div>
 <table><thead><tr>${[t('Month', 'الشهر'), t('Collected', 'المحصّل'), t('Spent', 'المصروف'), t('Closing cash', 'الرصيد')].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead>
 <tbody>${companyHistory()
   .map(
     (r, i) =>
       `<tr><th scope="row">${month(i - 3)}</th><td>${cash(r.inflow)}</td><td>${cash(-r.cost)}</td><td><b>${cash(r.close)}</b></td></tr>`
   )
   .join('')}</tbody></table>
 `
 }
 <div class="spread balanceNow"><span>${t('January opening cash', 'رصيد أول يناير')}${!b.manual && x.opening !== companySeed.opening ? ' · ' + t('edited', 'معدّل') : ''}</span><strong>${cash(x.opening)}</strong></div>
 </div>
 <div class="businessBasis"><div class="spread"><h2>${t('Monthly forecast', 'التوقع الشهري')}</h2>${btn('editBase', t('Edit costs & cash', 'تعديل المبالغ'), 'sliders', 'link')}</div>
 ${item(t('Client collections', 'تحصيلات العملاء'), cash(collected(x)))}
 ${item(label().payroll + ' · ' + t('20th', 'يوم 20'), cash(-x.payroll))}
 ${item(t('Rent, systems & commitments', 'إيجار وبرامج والتزامات'), cash(x.payroll - operating(x)))}
 ${item(t('Net cash flow', 'صافي التدفق النقدي'), cash(collected(x) - operating(x)))}
 </div></section>

 <div class="floor">${item(label().reserve, cash(x.reserve))}</div>
 </div>
 </div></main>`
}

const field = (b, k, title = label()[k]) =>
  `<label>${title}<input name="${k}" inputmode="${integerFields[k] ? 'numeric' : 'decimal'}" dir="ltr" value="${esc(b.fields[k])}" required autocomplete="off"></label>`
function editor(b) {
  const k = b.edit
  const base = k === 'base'
  const help =
    k === 'custom'
      ? t(
          'Enter only the cash flows that change. Leave the rest blank.',
          'أدخل فقط المبالغ اللي تتغيّر بسبب القرار واترك الباقي فاضي.'
        )
      : base
        ? b.manual
          ? t(
              'Start with the suggested figures or replace them. Use Save setup on the next screen to keep this profile.',
              'عدّل المبالغ المقترحة أو استخدمها كما هي. اختر حفظ الإعدادات في الشاشة التالية للاحتفاظ بالملف.'
            )
          : t(
              'Edit the forecast only. The three historical months stay unchanged.',
              'عدّل التوقع فقط. الشهور الثلاثة السابقة تظل كما هي.'
            )
        : k === 'hire'
          ? t(
              'Enter new hires and monthly salary per person. Existing payroll is already included.',
              'حدّد التعيينات الجديدة وراتب الشخص شهريًا. الرواتب الحالية محسوبة مسبقًا.'
            )
          : k === 'software'
            ? t(
                'Compare one payment for twelve months with twelve monthly payments.',
                'قارن دفعة واحدة لسنة كاملة مع 12 دفعة شهرية.'
              )
            : t(
                'Include staff, rent and operations in the monthly cost. Collections start in the third month.',
                'ضمّن الرواتب والإيجار والتشغيل في المصاريف الشهرية. يبدأ التحصيل في الشهر الثالث.'
              )
  const inputs =
    k === 'custom'
      ? `<div class="businessFields">
    ${['startMonth', 'compareMonth'].map((key) => `<label>${label()[key]}<select name="${key}">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${Number(b.fields[key]) === i + 1 ? 'selected' : ''}>${month(i, true)} ${year()}</option>`).join('')}</select></label>`).join('')}
    ${scenarioKeys.custom
      .slice(2)
      .map(
        (key) =>
          `<label>${label()[key]}<input dir="ltr" name="${key}" value="${esc(b.fields[key])}" inputmode="decimal" placeholder="0" autocomplete="off"></label>`
      )
      .join('')}
    </div><small>${customTiming()}</small>`
      : k === 'hire'
        ? `<div class="deptList">${teams.map((team) => `<div class="dept"><b>${label()[team]}</b>${field(b, team, t('New hires', 'موظفون جدد'))}${field(b, team + 'Pay', t('Salary each', 'راتب الفرد'))}</div>`).join('')}</div>
 <div class="businessFields">${field(b, 'burden', label().burden + ' (%)')}${field(b, 'equipment')}
 <label>${label().priority}<select name="priority">${teams.map((team, i) => `<option value="${i}" ${Number(b.fields.priority) === i ? 'selected' : ''}>${label()[team]}</option>`).join('')}</select></label>
 <label>${label().wave}<select name="wave">${[2, 3, 4, 5, 6].map((i) => `<option value="${i}" ${Number(b.fields.wave) === i ? 'selected' : ''}>${month(i - 1, true)}</option>`).join('')}</select></label></div>
 <small>${t('Half start in January, rounded down. Fill the priority team first, then follow the list above. Limits are 50 hires per team and KD 10,000 per salary or setup. Employer costs are an illustrative percentage of new salaries.', 'يبدأ النصف في يناير بالتقريب لأسفل، بدءًا بالفريق ذي الأولوية ثم حسب ترتيب القائمة. الحد 50 موظفًا لكل فريق و10 آلاف د.ك للراتب أو التجهيز للفرد. تكلفة صاحب العمل نسبة افتراضية من الرواتب الجديدة.')}</small>`
        : `<div class="businessFields">${(base ? baseKeys : scenarioKeys[k]).map((key) => field(b, key)).join('')}</div>
 ${base ? `<small>${t('Each month, rent is due on day 5, software on 10, other commitments on 15 and payroll on 20. The key client pays on 25 and other customers on 27.', 'شهريًا، الإيجار يوم 5 والبرامج يوم 10 والالتزامات الأخرى يوم 15 والرواتب يوم 20. يدفع العميل الرئيسي يوم 25 والبقية يوم 27.')}</small>` : ''}`
  return `<main class="business companyEdit">${viewTitle(b, b.pending ? t('Check the details', 'راجع التفاصيل') : base ? t('Company assumptions', 'افتراضات الشركة') : label()[k], b.pending ? '' : help)}
 <form class="setupForm" id="companyForm">
 ${
   b.pending
     ? `<blockquote dir="auto">${esc(promptText(b))}</blockquote>${b.agent ? followUp(b.agent) : ''}
 <label class="kindPick">${t('Decision type', 'نوع القرار')}<select id="companyKind">${['custom', ...paths].map((kind) => `<option value="${kind}" ${kind === k ? 'selected' : ''}>${label()[kind]}</option>`).join('')}</select></label>
 <small>${k === 'custom' ? help : k === 'hire' ? t('How many people will join each team? Check their estimated monthly salaries.', 'كم موظف بينضم لكل فريق؟ وزّع العدد وراجع الرواتب الشهرية المقترحة.') : t('These are editable estimates. Only the amounts below enter the forecast.', 'هذه تقديرات قابلة للتعديل. الحساب يعتمد على الأرقام أدناه فقط.')}</small>`
     : ''
 }
 <h2>${t('Fictional amounts in KD', 'مبالغ افتراضية بالدينار')}</h2>${inputs}
 ${b.agent ? `<small>${t('Confirm the sample estimates or replace them. Free models explain the result using anonymous flags only.', 'أكّد التقديرات الافتراضية أو عدّلها. تستخدم النماذج المجانية مؤشرات النتيجة فقط للشرح.')}</small>` : ''}<div id="companyError" class="amber" role="alert"></div><div class="setupActions">${btn('bizCancel', t('Cancel', 'إلغاء'), '', 'border')}<button class="primary" type="submit">${b.agent ? runLabel() : b.pending ? t('Run forecast', 'احسب النتيجة') : t('Update forecast', 'حدّث التوقعات')}${next()}</button></div></form></main>`
}

const customTiming = () =>
  t(
    'One-time costs are paid on day 2, monthly costs on day 10 and receipts on day 27, starting in the selected month.',
    'في شهر البداية ندفع التكلفة الواحدة يوم 2. المصاريف الشهرية يوم 10 والتحصيل يوم 27 بدءًا من نفس الشهر.'
  )
const pathName = (r, p) => {
  const { kind, x, staff } = r
  if (p.variant === 'base') return t('No change', 'دون تغيير')
  if (kind === 'custom' || p.variant === 'delayed') return t('Start in ', 'البدء في ') + month(p.start)
  if (p.variant === 'now')
    return kind === 'hire'
      ? t('All in January', 'الكل في يناير')
      : kind === 'branch'
        ? t('Open in January', 'افتتاح يناير')
        : t('Annual upfront', 'سنوي مقدّمًا')
  if (kind === 'hire')
    return staff.first.n ? t('Two waves', 'دفعتان') : t('Start in ', 'البدء في ') + month(x.wave - 1)
  return kind === 'branch' ? t('Open in April', 'افتتاح أبريل') : t('Pay monthly', 'دفع شهري')
}
const variants = (r) => [
  r.base,
  r.now,
  r.alternative,
  ...(!r.now.feasible && !r.alternative.feasible && r.delayed ? [r.delayed] : []),
]
const caption = (r) => {
  const {
    kind,
    x,
    staff: { full },
  } = r
  if (kind === 'custom')
    return scenarioKeys.custom
      .slice(2)
      .filter((k) => x[k])
      .map((k) => label()[k] + ' ' + kd(x[k]))
      .join(' · ')
  if (kind === 'hire')
    return t(
      `${digits(full.n)} hires · ${kd(full.total)}/month including employer costs · ${kd(full.setup)} setup`,
      `التعيينات ${digits(full.n)} · ${kd(full.total)} شهريًا مع تكلفة صاحب العمل · تجهيز ${kd(full.setup)}`
    )
  if (kind === 'software')
    return t(
      `12 months of access · ${kd(x.annual)} upfront or ${kd(x.subscription)}/month (${kd(12 * x.subscription)} total)`,
      `12 شهرًا · ${kd(x.annual)} مقدّمًا أو ${kd(x.subscription)} شهريًا (الإجمالي ${kd(12 * x.subscription)})`
    )
  return t(
    `${kd(x.fitout)} setup · ${kd(x.running)}/month · ${kd(x.sales)} monthly collections from month 3`,
    `تجهيز ${kd(x.fitout)} · ${kd(x.running)} شهريًا · تحصيل ${kd(x.sales)} شهريًا من الشهر الثالث`
  )
}
function waveSummary(r) {
  const names = label()
  const hires = (first) =>
    r.staff.rows
      .map((row) => {
        const count = first ? row.first : row.count - row.first
        return count ? digits(count) + ' ' + names[row.key] : ''
      })
      .filter(Boolean)
      .join(' + ')
  return [
    r.staff.first.n ? month(0) + ' · ' + hires(true) : '',
    month(r.x.wave - 1) + ' · ' + hires(false),
  ]
    .filter(Boolean)
    .join(' / ')
}
const summary = (r) => {
  const {
    kind,
    now,
    choice,
    x,
    months,
    staff: { full, first },
  } = r
  const until = month(months - 1, true)
  const preferred = month(now.start, true)
  const headline =
    kind === 'custom'
      ? choice
        ? t(
            `A ${month(choice.start, true)} start protects the reserve through ${until}.`,
            `البدء في ${month(choice.start, true)} يحافظ على الاحتياطي حتى نهاية ${until}.`
          )
        : t(
            'No tested date protects the reserve.',
            'ما في موعد من المواعيد المختبرة يحافظ على الاحتياطي.'
          )
      : !choice
        ? t('No tested launch protects the reserve.', 'لا تحافظ أي خطة توسّع مختبرة على الاحتياطي.')
        : choice === now
          ? t('January stays within the reserve limit.', 'البدء في يناير يحافظ على الاحتياطي.')
          : choice === r.delayed
            ? t(
                `${month(choice.start, true)} is the first full start that protects the reserve.`,
                `أول شهر يحافظ فيه البدء الكامل على الاحتياطي هو ${month(choice.start, true)}.`
              )
            : kind === 'hire' && first.n
              ? t(
                  `${digits(first.n)} in January and ${digits(full.n - first.n)} in ${month(x.wave - 1, true)} fit through ${until}.`,
                  `السيولة تكفي حتى نهاية ${until} بتعيين ${digits(first.n)} في يناير و${digits(full.n - first.n)} في ${month(x.wave - 1, true)}.`
                )
              : kind === 'software'
                ? t('Monthly payments protect the reserve.', 'الدفع الشهري يحافظ على الاحتياطي.')
                : t(
                    `Starting in ${month(kind === 'hire' ? x.wave - 1 : 3, true)} protects the reserve.`,
                    `البدء في ${month(kind === 'hire' ? x.wave - 1 : 3, true)} يحافظ على الاحتياطي.`
                  )
  const effect = now.feasible
    ? t(
        `The ${preferred} plan stays at least ${kd(now.low - x.reserve)} above the reserve through ${until}.`,
        `هامش خطة ${preferred} فوق الاحتياطي لا يقل عن ${kd(now.low - x.reserve)} حتى نهاية ${until}.`
      )
    : t(
        `Starting in ${preferred} breaks the ${kd(x.reserve)} reserve on ${pretty(now.breach.date)}. Cash bottoms out at ${kd(now.low)}.`,
        `خطة ${preferred} تنزل تحت ${kd(x.reserve)} لأول مرة يوم ${pretty(now.breach.date)}. أدنى رصيد ${kd(now.low)}.`
      )
  const contrast =
    choice && choice !== now
      ? t(
          ` This alternative keeps at least ${kd(choice.low)} through ${until}.`,
          ` أدنى رصيد للبديل ${kd(choice.low)} حتى نهاية ${until}.`
        )
      : !r.base.feasible
        ? t(' The original budget also falls short.', ' الخطة الأساسية أيضًا تنزل تحت الاحتياطي.')
        : ''
  const burn =
    choice && choice.net < 0
      ? t(
          ` At full scale, cash still falls by ${kd(-choice.net)} a month.`,
          ` عند اكتمال التوسّع، المصاريف الشهرية تتجاوز التحصيل بمبلغ ${kd(-choice.net)}.`
        )
      : ''
  const limit =
    r.capacity == null
      ? ''
      : t(
          `January only · ${digits(r.capacity)} of ${digits(full.n)} fit in team order, with no later hires.`,
          `يناير فقط · يمكن تعيين ${digits(r.capacity)} من ${digits(full.n)} بترتيب الفرق دون تعيينات لاحقة.`
        )
  const detail =
    r.shock === 'late'
      ? t(
          `First client payment · ${kd(x.client)} moves from 25 Jan to 24 Feb, after payroll.`,
          `دفعة العميل الأولى · ${kd(x.client)} تنتقل من 25 يناير إلى 24 فبراير بعد الرواتب.`
        )
      : ''
  return { headline, body: effect + contrast + burn, limit, detail }
}
export function companyPage(b, configured) {
  if (b.edit) return editor(b)
  if (!b.kind) return reviewCompany(b, configured)
  return results(b, configured)
}

function breakdown(r) {
  const {
    kind,
    staff: { full, rows },
    x,
  } = r
  if (kind === 'custom')
    return `<div class="teamCosts">${scenarioKeys.custom
      .slice(2)
      .map((k) => item(label()[k], cash(x[k])))
      .join('')}<p>${customTiming()}</p></div>`
  if (kind === 'hire')
    return `<div class="teamCosts">
 ${rows.map((q) => item(label()[q.key], digits(q.count) + ' × ' + cash(q.rate))).join('')}
 ${item(label().burden + ' · ' + digits(x.burden) + '%', cash(full.extra))}
 ${item(t('Extra payroll per month', 'زيادة الرواتب شهريًا'), cash(full.total))}
 ${item(label().equipment, cash(x.equipment))}
 <p><b>${t('Staged plan', 'خطة الدفعات')}</b><br>${waveSummary(r)}<br>${t('No additional sales assumed.', 'لا نفترض مبيعات إضافية.')}</p></div>`
  return `<div class="teamCosts">${scenarioKeys[kind].map((k) => item(label()[k], cash(x[k]))).join('')}<p>${kind === 'branch' ? t('Setup is due on day 2. Running costs fall on the 10th, before any new customer payments on the 27th.', 'التجهيز يوم 2 والتشغيل يوم 10 قبل أي تحصيل جديد يوم 27.') : t('The annual plan is paid on 2 January. Monthly fees fall on the 2nd. Compare 12 months to see the full contract cost.', 'العقد السنوي يُدفع يوم 2 يناير. الأقساط الشهرية يوم 2. قارن 12 شهرًا لتشوف التكلفة الكاملة.')}</p></div>`
}

function chart(r, chosen) {
  const series = variants(r)
  const values = series.flatMap((p) => p.monthly.map((m) => m.low))
  const max = Math.max(...values, r.x.reserve, 1),
    min = Math.min(...values, r.x.reserve, 0)
  const y = (v) => Math.round(12 + (132 * (max - v)) / (max - min))
  const x = (i) => Math.round((590 * (i + 1)) / (r.months + 1))
  const plot = (
    p
  ) => `<g class="line-${p.variant}" fill="none" stroke-width="${chosen === p ? 4 : 2.5}" opacity="${chosen === p ? 1 : 0.82}">
 <polyline points="${p.monthly.map((m, i) => x(i) + ',' + y(m.low)).join(' ')}"/>
 ${p.monthly.map((m, i) => `<circle cx="${x(i)}" cy="${y(m.low)}" r="4" fill="white"/>`).join('')}</g>`
  return `<div class="monthlyChart" dir="ltr">
 <svg viewBox="0 0 590 155" preserveAspectRatio="none" fill="none" aria-hidden="true">
 ${[12, 56, 100, 144].map((v) => `<path d="M16 ${v}h558" stroke="#ebe7dd"/>`).join('')}
 <path d="M8 ${y(r.x.reserve)}h574" stroke="#975415" stroke-width="2" stroke-dasharray="6 5"/>
 ${
   series
     .filter((p) => p !== chosen)
     .map(plot)
     .join('') + plot(chosen)
 }
 </svg><div class="monthNames" style="--cols:${r.months + 1}">${chosen.monthly.map((m, i) => `<button type="button" data-act="book-${i}" style="--column:${i + 1}" aria-label="${month(i)} · ${kd(m.low)}" title="${month(i, true)} · ${kd(m.low)}">${month(i)}</button>`).join('')}</div></div>`
}
function figures(r, p) {
  return `<button type="button" class="caseTile line-${p.variant}" data-act="inspect-${p.variant}" ${pressed(p.variant === r.selected)}>
 <span><i></i>${pathName(r, p)}</span>
 <strong>${cash(p.low)}</strong>
 <small class="${p.feasible ? 'good' : 'amber'}">${p.feasible ? icon('tick') : icon('alert')}${p.feasible ? t('Reserve intact', 'الاحتياطي محفوظ') : t('Short by ', 'نقص ') + cash(p.missing)}</small>
 </button>`
}
function ledger(r, p) {
  return `<section class="auditCompany panel"><h2>${icon('book')}${pathName(r, p)} · ${t('Monthly cash ledger', 'السجل الشهري')}</h2>
 <p>${t('Choose a month to trace every receipt and payment. The low includes opening cash and all movements within the month.', 'اختر شهرًا لتتبّع كل حركة. أدنى رصيد يشمل رصيد البداية وكل حركة خلال الشهر.')}</p>
 <div class="ledgerLabels">${[t('Month', 'الشهر'), t('Collected', 'المحصّل'), t('Spent', 'المصروف'), t('Lowest', 'الأدنى'), t('Closing', 'الختامي')].map((x) => `<b>${x}</b>`).join('')}</div>
 ${p.monthly
   .map(
     (
       m,
       i
     ) => `<details id="entries-${i}"><summary><span>${month(i)} ${icon('down')}</span>${[m.incoming, m.spending, m.low, m.close].map((v, j) => `<span class="${j === 2 && v < r.x.reserve ? 'amber' : ''}">${cash(v)}</span>`).join('')}</summary>
 <div class="eventTable">
 ${item(label().opening, cash(m.opening))}
 ${m.events.map((e) => `<div class="ledgerEvent"><span>${pretty(e.date)} · ${label()[e.key]}</span><span>${e.value > 0 ? '+' : ''}${cash(e.value)}</span><b>${cash(e.balance)}</b></div>`).join('')}
 </div></details>`
   )
   .join('')}
 <small>${t('This cash simulation includes only the events shown. Negative balances represent unfunded payments. Payments beyond the selected period are excluded.', 'المحاكاة تشمل الحركات المعروضة فقط. الرصيد السالب يعني مدفوعات بلا تمويل. الدفعات بعد نهاية الفترة غير محسوبة.')}</small></section>`
}
function brief(r, question) {
  const { x, kind, months } = r,
    l = label(),
    note = summary(r)
  const text = [
    'LŌ | ' + t('Fictional fintech · Cash review', 'شركة تقنية مالية افتراضية · مراجعة السيولة'),
    l[kind] + ' · ' + month(0) + ' – ' + month(months - 1) + ' ' + year() + ' · ' + l[r.shock],
    ...(kind === 'custom' ? [question] : []),
    caption(r),
    '',
    note.headline,
    note.body,
    note.limit,
    note.detail,
    '',
    ...baseKeys.map((k) => l[k] + ' · ' + kd(x[k])),
    ...scenarioKeys[kind].map((k) => {
      const key = k.replace('Pay', '')
      return (
        l[key] +
        (key !== k ? t(' salary', ' راتب') : '') +
        ' · ' +
        (k.endsWith('Month')
          ? month(x[k] - 1, true)
          : k === 'priority'
            ? l[teams[x.priority]]
            : k === 'wave'
              ? month(x[k] - 1)
              : integerFields[k]
                ? digits(x[k]) + (k === 'burden' ? '%' : '')
                : kd(x[k]))
      )
    }),
    '',
    ...(kind === 'hire' ? [waveSummary(r), ''] : []),
    ...variants(r).flatMap((p) => [
      pathName(r, p),
      t('Lowest cash', 'أدنى رصيد') + ' · ' + kd(p.low) + ' · ' + pretty(p.lowest.date, true),
      t('Reserve shortfall', 'نقص الاحتياطي') + ' · ' + kd(p.missing),
      t('Closing cash', 'الرصيد الختامي') + ' · ' + kd(p.close),
      t('Extra spend in period', 'المصروف الإضافي خلال الفترة') + ' · ' + kd(p.cost),
      '',
    ]),
    t(
      'Illustration only. Payments outside the period are excluded. No action has been taken.',
      'مثال افتراضي يقتصر على فترة العرض. لم يتم تنفيذ أي إجراء.'
    ),
  ].join('\n')
  return `<a class="link" download="LO-${kind}-${months}m-${r.shock}.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(text)}">${icon('download')}${t('Download decision brief', 'تنزيل ملخص القرار')}</a>`
}
function results(b, configured) {
  const r = compareCompany(b.x, b.kind, b.months, b.shock),
    note = summary(r)
  const l = label()
  const chosen = variants(r).find((p) => p.variant === b.selected) || r.choice || r.now
  r.selected = chosen.variant
  const title =
    r.kind === 'custom'
      ? '<bdi dir="auto">' + esc(b.question) + '</bdi>'
      : r.kind === 'hire'
        ? t(
            `Can we afford ${digits(r.staff.full.n)} new hires?`,
            `هل نقدر نضيف ${digits(r.staff.full.n)} للفريق؟`
          )
        : l[r.kind]
  return `<main class="business report">
 <div class="caseNav">${back()}${btn('newQuestion', t('New question', 'سؤال جديد'), 'plus', 'link')}${change()}</div>
 ${viewTitle(b, title, caption(r), btn('editScenario', r.kind === 'hire' ? t('Edit teams', 'تعديل الفرق') : t('Edit plan', 'عدّل الخطة'), 'sliders', 'border') + btn('editBase', t('Company costs', 'تكاليف الشركة'), 'wallet', 'border'))}
 <div class="caseTools"><div class="horizon">${(r.kind === 'custom' && Math.max(b.x.startMonth, b.x.compareMonth) > 6 ? [12] : [6, 12]).map((n) => btn('period-' + n, digits(n) + t(' months', n === 6 ? ' أشهر' : ' شهرًا'), '', '', pressed(b.months === n))).join('')}</div>
 <div class="shockButtons">${stresses.map((k) => btn('shock-' + k, l[k], '', '', pressed(k === b.shock))).join('')}</div></div>
 <div class="caseBody">
 <section class="bizGraph panel">
 <div class="spread"><h2>${t('Lowest cash each month', 'أدنى رصيد كل شهر')}</h2><small>${year()} · KD</small></div>
 <div class="caseTiles">${variants(r)
   .map((p) => figures(r, p))
   .join('')}</div>
 ${chart(r, chosen)}
 <div class="spread chartFoot"><span>${t('Reserve', 'الاحتياطي')} · ${cash(r.x.reserve)}</span><small>${t('Tap a month for payments', 'اضغط على الشهر للدفعات')}</small></div>
 <div class="caseMetrics">
 ${item(t('Lowest on', 'أدنى رصيد يوم'), pretty(chosen.lowest.date))}
 ${item(t('Closing cash', 'رصيد النهاية'), cash(chosen.close))}
 ${item(t('Extra spend', 'تكلفة إضافية'), cash(chosen.cost))}
 </div>
 </section>
 <aside class="bizInsight">
 <div class="quickEyebrow">${icon('spark')}${b.answer?.explanation ? t('LŌ · AI explanation', 'لو · تفسير الذكاء الاصطناعي') : b.answer?.operation ? t('LŌ · AI-selected test', 'لو · اختبار اختاره الذكاء الاصطناعي') : t('LŌ · Cash check', 'لو · فحص السيولة')}</div>
 <h2>${note.headline}</h2><p>${note.body}</p>
 ${b.answer ? narrative(b.answer, b.answer.error ? '' : pathName(r, { variant: b.answer.plan, start: b.answer.start })) : ''}
 ${note.detail || note.limit ? `<div class="cashWhy">${note.detail || note.limit}</div>` : ''}
 <div class="stressPick">
 ${b.picker === 'rules' ? sweepReport(b) : ''}
 ${b.shock === 'normal' ? btn('smartShock', t('Find the biggest risk', 'اختبر أكبر خطر') + next(), '', 'stressCTA') : btn('restoreCompany', t('Restore original forecast', 'استرجع التوقع الأصلي'), 'reset', 'stressCTA')}
 <small>${b.picker === 'ai' ? t('AI selected this test. Calculations ran locally.', 'اختار الذكاء الاصطناعي الاختبار والحسابات محلية.') : t('Local simulation · Fictional data', 'محاكاة محلية · بيانات افتراضية')}</small>
 ${configured ? `<details><summary>${t('Optional AI stress test', 'اختبار بالذكاء الاصطناعي اختياري')}</summary><small>${t('Free AI models receive the case type and three risk flags only. No financial amounts.', 'نرسل للنماذج المجانية نوع القرار وثلاث إشارات للمخاطر فقط بدون مبالغ.')}</small>${btn('aiShock', t('Let AI choose one test', 'خلّ الذكاء الاصطناعي يختار اختبار'), 'spark', 'stressCTA')}</details>` : ''}
 <span role="status" id="companyStatus"></span>
 </div></aside></div>
 <div class="auditCols">
 <section class="panel costsPanel"><h2>${l[r.kind]}</h2>${breakdown(r)}
 ${note.limit ? `<small>${note.limit}</small>` : ''}
 ${brief(r, promptText(b))}</section>
 ${ledger(r, chosen)}
 </div></main>`
}

function sweepReport(b) {
  const ref = compareCompany(b.x, b.kind, b.months)
  const { plan, lows, worst } = stressSweep(ref)
  return `<details class="sweepReport" open><summary>${t('Three separate tests', 'ثلاثة اختبارات مستقلة')} · ${pathName(ref, plan)}</summary>
 ${lows.map((o) => item(label()[o.shock] + (o.shock === worst.shock ? ' ◆' : ''), cash(o.low))).join('')}
 <small>${t('Lowest cash before revising the plan. The dashboard now shows the worst test.', 'أدنى رصيد قبل تعديل الخطة. نعرض الآن نتيجة أشد اختبار.')}</small></details>`
}
export const newCompany = () => ({
  question: '',
  x: { ...companySeed },
  kind: null,
  months: 6,
  shock: 'normal',
})
function openEditor(b, k, overrides = {}) {
  b.edit = k
  const keys = k === 'base' ? baseKeys : scenarioKeys[k]
  b.fields = Object.fromEntries(
    keys.map((key) => {
      const value = overrides[key] ?? (integerFields[key] ? String(b.x[key]) : decimal(b.x[key]))
      return [
        key,
        ['wave', 'priority', 'startMonth', 'compareMonth'].includes(key) ? value : digits(value),
      ]
    })
  )
}
function startReport(b, kind) {
  b.kind = kind
  b.pending = false
  b.shock = 'normal'
  b.picker = ''
  b.selected = ''
}
export function openAgentDraft(b, agent) {
  const { kind, fields, focus } = agent
  const draft = { ...fields }
  if (kind === 'hire') {
    for (const k of teams) if (draft[k] === undefined && !b.preset) draft[k] = '0'
  }
  if (kind === 'custom') {
    for (const k of scenarioKeys.custom.slice(2)) draft[k] ??= ''
    const start = Number(draft.startMonth || 1)
    draft.startMonth = String(start)
    draft.compareMonth ??= String(start <= 9 ? start + 3 : start === 12 ? 9 : 12)
  }
  b.failure = ''
  b.pending = true
  b.agent = agent
  openEditor(b, kind, draft)
  if (
    scenarioKeys[kind].includes(focus) &&
    !b.preset &&
    fields[focus] === undefined &&
    !integerFields[focus]
  )
    b.fields[focus] = ''
}
export function reviewQuestion(b, redraw, force) {
  b.agent = null
  b.failure = ''
  try {
    const { kind, fields } = questionDraft(promptText(b), force)
    if (b.preset && !force) startReport(b, b.preset)
    else {
      b.pending = true
      openEditor(b, kind, fields)
    }
  } catch (err) {
    document.getElementById('askError').textContent =
      err.message === 'empty'
        ? t('Type a decision or choose an example below.', 'اكتب قرار أو اختر مثال من تحت.')
        : t(
            'Use fictional details only. Remove sensitive information.',
            'اكتب بيانات افتراضية فقط واحذف المعلومات الحساسة.'
          )
    document.getElementById('companyQuestion').focus()
    return
  }
  redraw()
}
export function storeCompany(b) {
  const next = { ...b.x }
  try {
    for (const [key, raw] of Object.entries(b.fields)) {
      const val = normalize(raw).trim()
      if (integerFields[key]) {
        check(/^\d{1,3}$/.test(val))
        next[key] = Number(val)
      } else next[key] = fils(b.edit === 'custom' && !val ? '0' : val)
    }
    validateCompany(next, b.edit)
  } catch (e) {
    document.querySelector('#companyError').textContent =
      e.message === 'sameMonth'
        ? t('Choose two different months.', 'اختر شهرين مختلفين.')
        : e.message === 'cashFlow'
          ? t('Enter at least one cost or receipt.', 'أدخل مبلغًا واحدًا على الأقل.')
          : b.edit === 'custom'
            ? t(
                'Use positive KD amounts with up to three decimal places.',
                'أدخل مبالغ موجبة بالدينار حتى ثلاث خانات عشرية.'
              )
            : e.message === 'headcount'
              ? t('Add at least one new hire.', 'أضف موظفًا واحدًا على الأقل.')
              : t(
                  'Check the amounts and limits. Use whole counts and a percentage from 0 to 100.',
                  'راجع المبالغ والحدود. اكتب الأعداد صحيحة والنسبة بين 0 و100.'
                )
    return false
  }
  b.answer = null
  b.x = next
  if (b.pending) startReport(b, b.edit)
  if (b.kind === 'custom' && Math.max(next.startMonth, next.compareMonth) > 6) b.months = 12
  b.edit = null
  b.picker = ''
  b.selected = ''
  return true
}

let revision = 0
export async function companyAction(b, id, redraw, render) {
  if (id.startsWith('book-')) {
    const details = document.getElementById('entries-' + id.slice(5))
    details.open = true
    details.querySelector('summary').focus({ preventScroll: true })
    details.scrollIntoView({ block: 'center' })
    return
  }
  b.controller?.abort()
  b.controller = null
  if (!id.startsWith('inspect-') && !['bizCancel', 'editBase', 'editScenario'].includes(id))
    b.answer = null
  if (id === 'bizCancel' || id === 'businessBack' || id === 'newQuestion' || id.startsWith('case-'))
    b.agent = null
  if (id === 'bizCancel') {
    b.edit = null
    b.pending = false
  } else if (id === 'businessBack' || id === 'newQuestion') {
    b.kind = null
    b.showHistory = false
    if (id === 'newQuestion') {
      b.question = ''
      b.preset = null
    }
  } else if (id === 'toggleHistory') {
    b.showHistory = !b.showHistory
    document.getElementById('companyData').hidden = !b.showHistory
    document
      .querySelector('[data-act=toggleHistory]')
      .setAttribute('aria-expanded', String(b.showHistory))
    if (b.showHistory) document.getElementById('companyData').scrollIntoView({ block: 'nearest' })
    return
  } else if (id === 'editBase' || id === 'editScenario') {
    openEditor(b, id === 'editBase' ? 'base' : b.kind)
  } else if (id.startsWith('case-')) {
    b.preset = id.slice(5)
    b.question = ''
    const input = document.getElementById('companyQuestion')
    input.value = promptText(b)
    document.getElementById('askError').textContent = ''
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
    return
  } else if (id.startsWith('inspect-')) {
    b.selected = id.slice(8)
    render()
    return
  } else {
    if (id.startsWith('period-')) {
      b.months = Number(id.slice(7))
      if (b.picker === 'rules') b.shock = stressSweep(compareCompany(b.x, b.kind, b.months)).worst.shock
    } else if (id.startsWith('shock-') || id === 'restoreCompany') {
      b.shock = id === 'restoreCompany' ? 'normal' : id.slice(6)
      b.picker = ''
    } else if (id === 'smartShock' || id === 'aiShock') {
      const original = compareCompany(b.x, b.kind, b.months)
      if (id === 'smartShock') {
        b.shock = stressSweep(original).worst.shock
        b.picker = 'rules'
      } else {
        const c = (b.controller = new AbortController()),
          token = ++revision
        const status = document.querySelector('#companyStatus')
        status.textContent = t('Choosing a test…', 'جارٍ اختيار اختبار…')
        const button = document.querySelector('[data-act=aiShock]')
        button.disabled = true
        try {
          const data = await post('company', { revision: token, ...riskFlags(original) }, c.signal)
          if (c.signal.aborted || !button.isConnected) return
          check(data.revision === token && stresses.slice(1).includes(data.operation))
          b.shock = data.operation
          b.picker = 'ai'
        } catch {
          if (!c.signal.aborted)
            status.textContent = t(
              'AI unavailable. Choose a test above. Your plan is unchanged.',
              'تعذّر الاتصال. اختر اختبارًا بالأعلى. لم تتغير خطتك.'
            )
          return
        } finally {
          button.disabled = false
        }
      }
    } else return
    // Keep an explicitly inspected plan in view when the visitor changes a risk.
    if (b.selected === 'delayed' || id === 'smartShock' || id === 'aiShock') b.selected = ''
    render()
    const insight = document.querySelector('.bizInsight h2')
    document.querySelector('#status').textContent = label()[b.shock] + ' · ' + insight.innerText
    if (id === 'smartShock' || id === 'aiShock') insight.scrollIntoView({ block: 'nearest' })
    return
  }
  redraw()
}
