import { dateAt } from './core.js'
import { project } from './planning.js'
import { fromHistory, parseCSV } from './history.js'
import { presets } from './examples.js'
import { t, btn, icon, cash, groupedCash, digits, when, pretty, pressed } from './ui.js'
import { companySeed, compareCompany, collected, operating } from './company.js'
import { illustration } from './scene.js'

const goods = {
  headphones: [90000, () => t('Headphones', 'سماعات')],
  laptop: [150000, () => t('Laptop', 'لابتوب')],
  trip: [200000, () => t('Trip', 'رحلة')],
}
export const sampleName = (key) => goods[key][1]()

// The demo always uses its own sample, including when replayed from an edited overview.
export function example(key) {
  const sample = fromHistory(parseCSV(presets.mariam), 'mariam')
  const item = {
    type: 'cost',
    kind: 'cost',
    repeat: 'once',
    name: key,
    sample: key,
    amount: goods[key][0],
    date: dateAt(3),
  }
  const { before, after: early } = project(sample, [item])
  const events = before.days.flatMap((d) => d.events)
  const fee = events.find((e) => e.value < 0)
  const income = events.find((e) => e.value > 0)
  const laterItem = { ...item, date: dateAt(income.day + 1) }
  const { after: late } = project(sample, [laterItem])
  return { sample, item, early, late, laterItem, fee, income }
}

export function progress(
  step,
  steps = [t('Choose', 'اختر'), t('See the impact', 'شاهد الأثر'), t('Compare', 'قارن')]
) {
  return `<ol class="quickSteps" aria-label="${t('Steps', 'الخطوات')}">${steps
    .map(
      (label, i) =>
        `<li ${step === i ? 'aria-current="step"' : ''} class="${i < step ? 'done' : ''}"><span>${i < step ? icon('check') : digits(i + 1)}</span>${label}</li>`
    )
    .join('')}</ol>`
}

function choose(key) {
  return `<div role="group" aria-label="${t('Choose a purchase', 'اختر عملية شراء')}" class="quickOptions">
  ${Object.entries(goods)
    .map(([id, [amount, label]]) =>
      btn('pick-' + id, `<span>${label()}</span><b>${cash(amount)}</b>`, id, '', pressed(key === id))
    )
    .join('')}</div>`
}

function budget({ sample, fee, income, item }) {
  return `<aside class="quickCard budget">
    ${illustration(item.sample)}
    <div class="quickStats">
    <div class="quickCardHead"><b>${t('Starting budget', 'ميزانية البداية')}</b><small>${t('Mariam’s sample', 'مثال مريم')}</small></div>
    <div class="spread"><span>${icon('wallet')}${t('Starting balance', 'رصيد البداية')}</span><b>${cash(sample.opening)}</b></div>
    <div class="spread"><span>${icon('book')}${t('Course fee', 'رسوم الدورة')} · ${when(fee.day)}</span><b>${cash(fee.value)}</b></div>
    <div class="spread"><span>${icon('flow')}${t('Income', 'الدخل')} · ${when(income.day)}</span><b>+${cash(income.value)}</b></div>
    </div>
  </aside>`
}

function schedule(run, data) {
  const { item, fee, income } = data
  return `<aside class="quickCard schedule">
    <div class="quickCardHead"><b>${t('Cash timeline', 'تسلسل الرصيد')}</b><small>${t('Each row shows a date, event and balance after it.', 'كل صف يوضح التاريخ والحركة والرصيد بعدها.')}</small></div>
    <div class="lowLabel">${icon(run.feasible ? 'shield' : 'alert')}${t('Lowest balance in 30 days', 'أدنى رصيد خلال 30 يومًا')}</div>
    <strong>${cash(run.low)}</strong>
    <div class="spread timelineLabels"><span>${t('December', 'ديسمبر')} ${digits(2026)}</span><span>${t('Balance after event', 'الرصيد بعدها')}</span></div>
    <ol>${run.days
      .flatMap((d) => d.events)
      .map((e) => {
        const name =
          e.id === 'opening'
            ? t('Starting balance', 'رصيد البداية')
            : e.id === fee.id
              ? t('Course fee', 'رسوم الدورة')
              : e.id === income.id
                ? t('Income', 'الدخل')
                : sampleName(item.sample)
        return `<li class="${e === run.lowest ? 'lowest' : ''}"><span>${when(e.day)}</span><span>${name}${e.value ? `<small>${e.value > 0 ? '+' : ''}${cash(e.value)}</small>` : ''}</span><b>${cash(e.balance)}</b></li>`
      })
      .join('')}</ol>
  </aside>`
}

function tourSwitch(company) {
  return `<div class="storyTabs tourTabs" role="group" aria-label="${t('Demo type', 'نوع التجربة')}">
    ${btn('tourPersonal', t('Personal', 'شخصي'), 'wallet', '', pressed(!company))}
    ${btn('tourBusiness', t('Company', 'شركة'), 'bank', '', pressed(company))}
  </div>`
}

function companyTour(kind, step) {
  const r = compareCompany(companySeed, kind)
  const { x, now, alternative, staff } = r,
    money = groupedCash
  const options = [
    ['hire', 'users', t('Hiring', 'التوظيف')],
    ['software', 'file', t('Software', 'البرامج')],
    ['branch', 'house', t('Branch', 'فرع جديد')],
  ]
  const [first, second, detail, trade] = {
    hire: [
      t('Hire in January', 'التوظيف في يناير'),
      t('Hire in stages', 'التوظيف على دفعتين'),
      t(
        `Add ${staff.full.n} people in January for ${money(staff.full.total)} a month plus ${money(staff.full.setup)} in setup costs.`,
        `نعيّن ${staff.full.n} أشخاص في يناير بتكلفة شهرية ${money(staff.full.total)} وتجهيزات ${money(staff.full.setup)}.`
      ),
      t(
        `Start with ${staff.first.n} hires in January and add the rest in April. Once everyone joins, costs exceed receipts by ${money(-alternative.net)} a month.`,
        `نعيّن ${staff.first.n} في يناير والباقي في أبريل. بعد اكتمال الفريق تتجاوز التكاليف التحصيلات بمبلغ ${money(-alternative.net)} شهريًا.`
      ),
    ],
    software: [
      t('Pay upfront', 'الدفع مقدّمًا'),
      t('Pay monthly', 'الدفع شهريًا'),
      t(
        `Pay ${money(x.annual)} in January for a year of software, or pay ${money(x.subscription)} each month.`,
        `ندفع ${money(x.annual)} في يناير لسنة كاملة من البرامج، أو ${money(x.subscription)} شهريًا.`
      ),
      t(
        `Paying monthly leaves more cash for payroll but costs ${money(12 * x.subscription - x.annual)} more over the full year.`,
        `الدفع الشهري يترك سيولة أكبر للرواتب لكنه يزيد تكلفة السنة بمبلغ ${money(12 * x.subscription - x.annual)}.`
      ),
    ],
    branch: [
      t('Open in January', 'افتتاح في يناير'),
      t('Open in April', 'افتتاح في أبريل'),
      t(
        `A new branch needs ${money(x.fitout)} upfront and ${money(x.running)} a month. Collections start in month three.`,
        `نحتاج ${money(x.fitout)} لتجهيز الفرع و${money(x.running)} شهريًا. يبدأ التحصيل في الشهر الثالث.`
      ),
      t(
        'Waiting until April lets cash build up, but pushes the first sales receipts from March to June.',
        'الانتظار إلى أبريل يسمح بتجميع سيولة لكنه يؤخر أول تحصيل من مارس إلى يونيو.'
      ),
    ],
  }[kind]
  const plan = step === 2 ? alternative : now
  const row = (label, value) => `<div class="spread"><span>${label}</span><b>${money(value)}</b></div>`
  const budget = `<aside class="quickCard budget">${illustration('company')}<div class="quickStats">
    <div class="quickCardHead"><b>${t('Company baseline', 'وضع الشركة الأساسي')}</b><small>${t('Before the change', 'قبل التغيير')}</small></div>
    ${row(t('Opening cash', 'رصيد البداية'), x.opening)}
    ${row(t('Monthly collections', 'التحصيل الشهري'), collected(x))}
    ${row(t('Monthly costs', 'التكاليف الشهرية'), -operating(x))}
    ${row(t('Reserve target', 'الاحتياطي المستهدف'), x.reserve)}</div></aside>`
  const report = `<aside class="quickCard schedule tourReport">
    <div class="quickCardHead"><b>${step === 2 ? t('Alternative plan', 'الخطة البديلة') : t('Current plan', 'الخطة الحالية')}</b><small>${step === 2 ? second : first}</small></div>
    <div class="lowLabel">${icon(plan.feasible ? 'shield' : 'alert')}${t('Lowest cash', 'أدنى رصيد')} · ${pretty(plan.lowest.date)}</div>
    <strong>${money(plan.low)}</strong>
    <div class="quickStats">${row(t('Reserve target', 'الاحتياطي المستهدف'), x.reserve)}
    ${row(plan.feasible ? t('Above reserve', 'فوق الاحتياطي') : t('Reserve gap', 'نقص الاحتياطي'), Math.abs(plan.low - x.reserve))}
    ${row(t('June closing cash', 'رصيد نهاية يونيو'), plan.close)}</div></aside>`
  const title =
    step === 0
      ? t('Which decision would you test?', 'شنو القرار اللي تبي تجرّبه؟')
      : plan.feasible
        ? t('The reserve holds.', 'الاحتياطي محفوظ.')
        : t('Cash dips below reserve.', 'الرصيد ينزل تحت الاحتياطي.')
  return `<main class="quickMain tourCompany"><section class="quickText">
    ${step === 0 ? tourSwitch(true) : ''}
    <div class="quickEyebrow">${icon('bank')}${t('Fictional company · Jan–Jun 2027', 'شركة افتراضية · يناير إلى يونيو 2027')}</div>
    <h1>${title}</h1>
    <p>${step === 2 ? trade : detail}</p>
    ${
      step === 0
        ? `<div class="quickOptions">${options.map(([k, ic, label]) => btn('tourOption-' + k, label, ic, '', pressed(k === kind))).join('')}</div>`
        : step === 1
          ? `<div class="quickHint">${icon('calendar')}<span>${t(`The company ends June with ${money(now.close)}, but needs another ${money(now.missing)} on ${pretty(now.lowest.date)} to protect the reserve.`, `ينتهي يونيو برصيد ${money(now.close)} لكننا نحتاج ${money(now.missing)} إضافية يوم ${pretty(now.lowest.date)} لحماية الاحتياطي.`)}</span></div>`
          : `<div class="quickCompare"><b>${t('Lowest cash by plan', 'أدنى رصيد لكل خطة')}</b><div><span>${first}<strong>${money(now.low)}</strong></span>${icon('next')}<span>${second}<strong>${money(alternative.low)}</strong></span></div></div>`
    }
    </section>${step ? report : budget}
    <div class="quickActions">${step ? btn('demoBack', t('Back', 'رجوع'), 'prev', 'border') : ''}
    ${btn('demoNext', [first, second, t('Explore the comparison', 'استكشف المقارنة')][step] + icon('next'), '', 'primary')}
    ${step === 2 ? btn('again', t('Try another decision', 'جرّب قرارًا آخر'), 'reset', 'link') : ''}</div></main>`
}

export function quickPage({ key, step, replay, tour, company }) {
  const data = example(key)
  const { sample, early, late, income, fee } = data
  const later = when(income.day + 1)
  const now = when(3)
  const left = cash(early.days[3].close)
  const reserve = cash(sample.reserve)
  const title = [
    t('Can you afford it this week?', 'تقدر تشتريه هالأسبوع؟'),
    early.gap
      ? t(`You’d be ${cash(early.gap)} short.`, `ينقصك ${cash(early.gap)}.`)
      : t('Your bills are covered.', 'تقدر تغطي مصاريفك.'),
    early.feasible
      ? t('Both dates work.', 'الموعدان مناسبان.')
      : t('You can cover both.', 'تقدر تغطي الاثنين.'),
  ][step]
  const detail = [
    t(
      'Use Mariam’s sample budget. Pick a purchase for Thursday and see if you can still pay Friday’s bill.',
      'جرّب بميزانية مريم الافتراضية. اختر اللي تبي تشتريه الخميس وشوف إذا تقدر تدفع فاتورة الجمعة.'
    ),
    t(
      `You’d have ${left} after buying on Thursday. Friday’s ${cash(-fee.value)} course fee would bring your balance to <b>${cash(early.low)}</b>.`,
      `بعد الشراء يوم الخميس يبقى معك ${left}. يوم الجمعة تدفع ${cash(-fee.value)} رسوم الدورة ويصير رصيدك <b>${cash(early.low)}</b>.`
    ),
    t(
      `You end the month with <b>${cash(late.close)}</b> either way. Buying after payday keeps your balance above your ${reserve} reserve the whole time.`,
      `في الحالتين ينتهي الشهر ومعك <b>${cash(late.close)}</b>. إذا اشتريت بعد وصول الدخل، يظل رصيدك فوق احتياطيك البالغ ${reserve} طول الشهر.`
    ),
  ][step]
  const content =
    step === 0
      ? choose(key)
      : step === 1
        ? `<div class="quickHint">${icon('calendar')}<span>${t(`You expect ${cash(income.value)} on ${when(income.day)}. What if you bought it the next day?`, `تتوقع وصول ${cash(income.value)} يوم ${when(income.day)}. شنو يتغيّر لو اشتريت في اليوم التالي؟`)}</span></div>`
        : `<div class="quickCompare"><b>${t('Lowest balance by purchase date', 'أدنى رصيد حسب تاريخ الشراء')}</b><div><span>${now}<strong>${cash(early.low)}</strong></span>${icon('next')}<span>${later}<strong>${cash(late.low)}</strong></span></div></div>`
  const action = [
    t('Test this purchase', 'جرّب الشراء'),
    t(`Try ${later}`, `جرّب ${later}`),
    replay ? t('Return to overview', 'العودة للنظرة العامة') : t('Open this plan', 'افتح هذه الخطة'),
  ][step]
  const steps = company
    ? [t('Pick', 'اختيار'), t('Review plan', 'الخطة'), t('Compare plans', 'المقارنة')]
    : [t('Pick', 'اختيار'), t('Track cash', 'الرصيد'), t('Compare dates', 'التواريخ')]
  return `<div class="quick">
    <header class="quickBar">
      <div class="quickLogo" dir="ltr">LŌ <i>|</i> <span lang="ar">لو</span></div>
      ${progress(step, steps)}
      <div class="quickTools">${btn('lang', t('العربية', 'English'), 'globe', 'quickLang')}
      ${tour ? btn('leaveSpace', t('Exit tour', 'إنهاء الجولة'), 'prev', 'link') : btn('skipDemo', t('Skip to overview', 'النظرة العامة') + icon('next'), '', 'link')}</div>
    </header>
    ${
      company
        ? companyTour(company, step)
        : `<main class="quickMain">
      <section class="quickText">
        ${tour && !step ? tourSwitch(false) : ''}
        <div class="quickEyebrow">${icon(step === 0 ? 'clock' : step === 1 ? 'flow' : 'protect')}${[t('30-second demo', 'تجربة في 30 ثانية'), t('Buying on ', 'الشراء يوم ') + now, t('Buying on ', 'الشراء يوم ') + later][step]}</div>
        <h1 tabindex="-1">${title}</h1>
        <p>${detail}</p>
        ${content}
      </section>
      ${step === 0 ? budget(data) : schedule(step === 1 ? early : late, data)}
      <div class="quickActions">
      ${step ? btn('demoBack', t('Back', 'رجوع'), 'prev', 'border') : ''}
      ${btn('demoNext', action + icon('next'), '', 'primary')}
      ${step === 2 ? btn('again', t('Try another purchase', 'جرّب شراءً آخر'), 'reset', 'link') : ''}
      </div>
    </main>`
    }
    <footer>${icon('shield')}${t('Offline demo · Fictional money · No payments', 'تجربة محلية · أموال افتراضية · بدون دفع')}</footer>
  </div>`
}
