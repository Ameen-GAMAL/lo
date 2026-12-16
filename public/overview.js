import { project, laterPurchase, stress } from './planning.js'
import { t, btn, icon, kd, esc, cash, pretty, digits, pressed } from './ui.js'
import { dateAt, decimal, fils, indexOfDay, occurrences, WINDOWS, isIncomeRule } from './core.js'
import { labels, source } from './copy.js'
import { draw } from './chart.js'
import { sampleName } from './quick.js'

const choices = () => [
  [
    'cost',
    'card',
    t('One-time purchase', 'شراء لمرة واحدة'),
    t('Travel, tuition or a new laptop', 'سفر، دراسة أو لابتوب جديد'),
    75,
  ],
  [
    'monthly',
    'calendar',
    t('Recurring bill', 'التزام متكرر'),
    t('Rent, subscriptions or installments', 'إيجار، اشتراكات أو أقساط'),
    15,
  ],
  [
    'save',
    'wallet',
    t('Savings goal', 'هدف ادخار'),
    t('Set money aside over time', 'خصص مبلغاً كل شهر'),
    25,
  ],
  [
    'income',
    'flow',
    t('Extra income', 'دخل إضافي'),
    t('A raise, freelance work or a bonus', 'زيادة أو عمل حر أو مكافأة'),
    50,
  ],
  [
    'adjust',
    'sliders',
    t('Income change', 'تغيير الدخل'),
    t('Raise, pay cut or pause', 'زيادة أو خفض أو توقف الدخل'),
  ],
  [
    'delay',
    'clock',
    t('Delayed income', 'تأخر الدخل'),
    t('Move an expected payment', 'غيّر موعد دفعة متوقعة'),
  ],
  [
    'twin',
    'users',
    t('Shared booking', 'حجز جماعي'),
    t('Split the chalet deposit', 'تقاسم تأمين الشاليه'),
  ],
  [
    'weekly',
    'book',
    t('Weekly spending', 'مصروف أسبوعي'),
    t('Food, fuel or transport', 'الطعام أو الوقود أو المواصلات'),
    10,
  ],
  [
    'purchase',
    'phone',
    t('Buy now or wait?', 'أشتري أو أنتظر؟'),
    t('Separate phone example', 'مثال مستقل لشراء هاتف'),
  ],
]
const option = (k) => choices().find((x) => x[0] === k)
const nameOf = (x) => (x.sample ? sampleName(x.sample) : x.custom ? x.name : option(x.type)[2])
const cadence = () => ({
  once: t('Once', 'مرة واحدة'),
  weekly: t('Weekly', 'أسبوعي'),
  monthly: t('Monthly', 'شهري'),
})
const label = (e) => labels()[e.key] || e.label || t('Payment', 'دفعة')
const fmt = (i) => pretty(dateAt(i), true)
export function workspace() {
  let items = [],
    history = [],
    days = 30,
    day = 0,
    current,
    index,
    type,
    result
  function update(s) {
    result = project(s, items, days)
    day = Math.min(day, days - 1)
  }
  function open(s, k, i = -1) {
    update(s)
    index = i
    type = i < 0 ? k : items[i].type
    current = items[i]
  }
  function form() {
    const x = current
    const adjust = type === 'adjust',
      delay = type === 'delay',
      save = type === 'save'
    const receipts = result.receipts.filter((e) => adjust || e.day < 364)
    if ((delay || adjust) && !receipts.length)
      return `<p>${t('Add an expected income in commitments before moving a receipt.', 'أضف دخلاً متوقعاً في الالتزامات قبل تأجيله.')}</p>${btn('assumptions', t('Edit commitments', 'تعديل الالتزامات'), 'sliders', 'border')}${x ? btn('planRemove', t('Remove decision', 'حذف القرار'), 'close', 'border') : ''}`
    const amount = (id, title, n) =>
      `<label>${title}<input dir="ltr" inputmode="decimal" name="${id}" value="${n == null ? '' : digits(decimal(n))}"></label>`
    const kind = x?.kind || (['monthly', 'custom'].includes(type) ? 'cost' : type)
    const first = receipts[0]
    const date = x?.date || dateAt(delay ? Math.min(364, first.day + 7) : save ? 12 : 3)
    const repeat =
      x?.repeat ||
      (type === 'weekly' ? 'weekly' : ['monthly', 'save'].includes(type) ? 'monthly' : 'once')
    return `<form id="decision">
    <small>${t('Fictional data only. This comparison stays in your tab.', 'بيانات افتراضية فقط. تبقى المحاكاة في هذا التبويب.')}</small>
    <label>${t('Decision name', 'اسم القرار')}<input name="name" dir="auto" maxlength="55" value="${esc(x ? nameOf(x) : option(type)?.[2] || '')}" placeholder="${t('e.g. Weekend trip', 'مثلاً رحلة نهاية الأسبوع')}"></label>
    ${
      adjust
        ? `<label>${t('Change this income and later repeats', 'غيّر هذه الدفعة والدفعات التالية')}<select name="receipt">${receipts.map((e) => `<option value="${esc(e.id)}" ${x?.receipt === e.id ? 'selected' : ''}>${esc(label(e))} · ${fmt(e.day)} · ${digits(decimal(e.value))}</option>`).join('')}</select></label>${amount('amount', t('New amount in KD · zero to stop', 'المبلغ الجديد بالدينار · صفر للإيقاف'), x?.amount ?? first.value)}`
        : delay
          ? `<label>${t('Expected income to move', 'الدخل المراد تأجيله')}<select name="receipt">${receipts.map((e) => `<option value="${esc(e.id)}" ${x?.receipt === e.id ? 'selected' : ''}>${esc(label(e))} · ${fmt(e.day)} · ${digits(decimal(e.value))}</option>`).join('')}</select></label>`
          : `${type === 'custom' ? `<label>${t('Money direction', 'نوع الحركة')}<select name="kind"><option value="cost">${t('Expense', 'مصروف')}</option><option value="income" ${kind === 'income' ? 'selected' : ''}>${t('Income', 'دخل')}</option></select></label>` : ''}
      ${save ? amount('target', t('Target · KD', 'الهدف · د.ك'), x?.target ?? 150000) : ''}
      ${amount('amount', save ? t('Transfer each time · KD', 'قيمة كل تحويل · د.ك') : t('Amount · KD', 'المبلغ · د.ك'), x?.amount ?? (option(type) ? option(type)[4] * 1000 : null))}
      <label>${t('Frequency', 'التكرار')}<select name="repeat">${Object.entries(cadence())
        .map(([k, v]) => `<option value="${k}" ${repeat === k ? 'selected' : ''}>${v}</option>`)
        .join('')}</select></label>`
    }
    ${adjust ? '' : `<label>${delay ? t('New receipt date', 'موعد الاستلام الجديد') : t('First date', 'أول تاريخ')}<input name="date" type="date" dir="ltr" min="${dateAt(0)}" max="${dateAt(364)}" value="${date}"></label>`}
    ${!delay && !adjust ? `<label class="endRule">${t('Last date for repeats (optional)', 'نهاية التكرار (اختياري)')}<input type="date" name="until" dir="ltr" min="${dateAt(0)}" max="${dateAt(364)}" value="${x?.until || ''}"></label>` : ''}
    <small>${adjust ? t('Replaces each remaining payment in the same series.', 'يستبدل قيمة كل دفعة متبقية في نفس السلسلة.') : delay ? t('The original receipt is removed. Choose a later date.', 'نلغي الدفعة الأصلية. اختر تاريخاً لاحقاً.') : t('Bills and savings come before income. Monthly repeats use the last day in shorter months.', 'تُحسب المصاريف والادخار قبل الدخل. نعتمد آخر يوم في الأشهر الأقصر.')}${save ? t(' Transfers stop at the target.', ' تتوقف التحويلات عند بلوغ الهدف.') : ''}</small>
    <p id="planError" class="amber" role="alert"></p>
    ${btn('planSave', t('Compare plans', 'قارن الخطتين'), 'chart', 'primary')}
    ${x ? btn('planRemove', t('Remove decision', 'حذف القرار'), 'close', 'border') : ''}
  </form>`
  }
  function save(s, form) {
    const f = new FormData(form),
      name = f.get('name').trim()
    if (!name) throw Error('name')
    const item = {
      type,
      name,
      custom: name !== option(type)?.[2],
      date: f.get('date'),
      kind: f.get('kind') || (['monthly', 'weekly'].includes(type) ? 'cost' : type),
    }
    if (type === 'adjust') {
      item.receipt = f.get('receipt')
      item.date = dateAt(result.receipts.find((e) => e.id === item.receipt).day)
      item.repeat = 'monthly'
      item.amount = fils(f.get('amount'))
    } else if (type === 'delay') item.receipt = f.get('receipt')
    else {
      item.amount = fils(f.get('amount'))
      item.repeat = f.get('repeat')
      if (item.repeat !== 'once') item.until = f.get('until')
      if (type === 'save') item.target = fils(f.get('target'))
    }
    commit(proposal(s, item, index))
  }
  function proposal(s, item, i = -1) {
    const next = items.slice()
    const at = i < 0 ? next.length : i
    next[at] = item
    const n = WINDOWS.find(
      (n) => n >= days && dateAt(n - 1) >= item.date && (item.kind !== 'save' || n === 365)
    )
    const year = project(s, next, 365)
    const calculated = n === 365 ? year : project(s, next, n)
    if (calculated.details[at].invalid) throw Error('date')
    return { next, at, n, calculated }
  }
  function commit({ next, n, calculated }) {
    history.push({ items, days, day })
    items = next
    days = n
    day = (calculated.after.breach || calculated.after.lowest).day
  }
  function previewNote(s, r) {
    update(s)
    const type = { expense: 'cost', cost: 'monthly', income: 'adjust', delay: 'delay', extra: 'income' }[
      r.intent
    ]
    if (!type) throw Error('unsupported')
    const item = {
      type,
      name: type,
      date: r.date,
      quote: r.quote,
      repeat: ['expense', 'extra'].includes(r.intent) ? 'once' : 'monthly',
      kind: type === 'monthly' ? 'cost' : type,
    }
    if (type !== 'delay') item.amount = fils(r.amount)
    if (type === 'delay' || type === 'adjust') {
      const matches = result.receipts.filter(isIncomeRule)
      const first = matches.find((e) => type === 'delay' || dateAt(e.day) === r.date)
      if (!first || new Set(matches.map((e) => e.ruleId)).size !== 1) throw Error('unclear')
      item.receipt = first.id
      item.original = first
    }
    const draft = proposal(s, item)
    draft.later = laterPurchase(s, draft.next, draft.n, draft.at, draft.calculated)
    return draft
  }
  function applyNote(p, live, op) {
    Object.assign(p.next[p.at], { live, op })
    commit(p)
  }
  function impact({ n, calculated, later }) {
    const { after } = calculated
    const event = after.lowest
    const cause =
      event.item == null && event.value < 0 ? ' · ' + esc(label(event)) + ' ' + cash(event.value) : ''
    const title = after.gap
      ? t(`You’d be ${cash(after.gap)} short.`, `ينقصك ${cash(after.gap)}.`)
      : after.feasible
        ? t('Your reserve stays intact.', 'احتياطيك يظل محفوظ.')
        : t(
            `You’d dip ${cash(after.missing)} below your reserve.`,
            `ينخفض رصيدك عن الاحتياطي بمقدار ${cash(after.missing)}.`
          )
    const option = later
      ? t(
          `Buying on <b>${pretty(later.date)}</b> instead keeps at least <b>${cash(later.low)}</b> in your account.`,
          `لو اشتريت يوم <b>${pretty(later.date)}</b>، ما ينزل رصيدك عن <b>${cash(later.low)}</b>.`
        )
      : ''
    return `<section class="decisionImpact" tabindex="-1">
      <small>${t(`LŌ forecast · ${n} days`, `توقعات لو · ${digits(n)} يوم`)}</small>
      <h3>${title}</h3>
      <div>${t('Lowest balance', 'أدنى رصيد')} <b>${cash(after.low)}</b> · ${pretty(event.date)}${cause}</div>
      ${option ? '<p>' + option + '</p>' : ''}
    </section>`
  }
  function description(item) {
    const date = pretty(item.date, true)
    if (item.kind === 'delay')
      return (
        t('Move expected income', 'تأجيل الدخل المتوقع') +
        ' · ' +
        cash(item.original.value) +
        ' · ' +
        fmt(item.original.day) +
        ' → ' +
        date
      )
    if (item.kind === 'adjust')
      return (
        t('Replace each scheduled income from', 'تغيير قيمة الدخل الشهري من') +
        ' ' +
        date +
        ' · ' +
        cash(item.original.value) +
        ' → ' +
        cash(item.amount)
      )
    const monthly = item.repeat === 'monthly'
    const first = monthly
      ? occurrences(
          { day: Number(item.date.slice(-2)), from: item.date, clamp: true },
          dateAt(0),
          405
        ).slice(0, 2)
      : [item.date]
    return (
      (monthly ? t('Monthly bill', 'فاتورة شهرية') : t('One-time expense', 'مصروف لمرة واحدة')) +
      ' · ' +
      cash(item.amount) +
      ' · ' +
      first.map((d) => pretty(d, true)).join(' / ') +
      (monthly && Number(item.date.slice(-2)) > 28
        ? ' ' + t('Shorter months use the last day.', 'نعتمد آخر يوم في الأشهر الأقصر.')
        : '')
    )
  }
  function audit() {
    const path = (run, title) => {
      const row = run.days[day]
      return `<article class="info"><h3>${title}</h3>
      <p class="spread">${t('Start', 'البداية')} <b>${cash(row.start)}</b></p>
      ${row.events
        .filter((e) => e.id !== 'opening')
        .map(
          (e, i) =>
            `<p>${digits(i + 1)}. ${esc(e.item != null ? nameOf(items[e.item]) : label(e))} · ${cash(e.value)}<br><small>${e.item != null || e.adjusted ? t('Test decision', 'قرار تجريبي') : source(e.source)}${e.rows ? ' · ' + t('Rows ', 'صفوف ') + digits(e.rows.join(', ')) : ''}</small> → <b>${cash(e.balance)}</b></p>`
        )
        .join('')}
      <p class="spread">${t('Daily low', 'أدنى رصيد')} <b>${cash(row.low)}</b></p>
      <p class="spread">${t('Close', 'الإغلاق')} <b>${cash(row.close)}</b></p></article>`
    }
    return `<label>${t('Inspect date', 'اختر التاريخ')}<input type="date" id="inspectPlan" min="${dateAt(0)}" max="${dateAt(days - 1)}" value="${dateAt(day)}"></label>
    ${path(result.before, t('Current plan', 'الخطة الحالية'))}${items.length ? path(result.after, t('With changes', 'بعد التغييرات')) : ''}
    ${btn('assumptions', t('Edit commitments', 'تعديل الالتزامات'), 'sliders', 'border')}`
  }
  function challenge(s) {
    const { expense, delay, both, next } = stress(s, result.after)
    const row = (title, run) =>
      `<article class="info"><h3>${title}</h3><p>${t('Lowest balance', 'أدنى رصيد')} · ${cash(run.low)} · ${fmt(run.lowest.day)}</p><p>${t('Funding gap', 'عجز')} · ${cash(run.gap)}<br>${t('Reserve gap', 'نقص الاحتياطي')} · ${cash(run.missing)}</p></article>`
    return `<small>${t('Temporary tests only. Your plan stays unchanged.', 'اختبارات مؤقتة لا تغيّر خطتك.')}</small>
    ${row(t('Your plan', 'خطتك'), result.after)}
    ${row(t('Unexpected KD 25 expense today', 'مصروف مفاجئ 25 د.ك اليوم'), expense)}
    ${next ? row(t('First income delayed by 7 days', 'تأخير أول دخل 7 أيام') + ' · ' + cash(next.value) + ' · ' + fmt(next.day) + ' → ' + fmt(next.day + 7), delay) + row(t('Both at once', 'الحالتان معاً'), both) : t('No scheduled income in this period.', 'لا يوجد دخل مجدول خلال الفترة.')}`
  }
  function summary() {
    const r = result.after
    return [
      t('Fictional plan', 'خطة افتراضية') + ' · ' + fmt(0) + ' – ' + fmt(days - 1),
      ...items.map(
        (x, i) =>
          nameOf(x) +
          ' · ' +
          (result.details[i].invalid
            ? t('Inactive', 'غير نشط')
            : x.kind === 'delay'
              ? fmt(result.details[i].original.day) + ' → ' + pretty(x.date, true)
              : cadence()[x.repeat] + ' · ' + pretty(x.date, true) + ' · ' + kd(x.amount))
      ),
      t('Closing balance', 'رصيد الإغلاق') + ' · ' + kd(r.close),
      t('Lowest balance', 'أدنى رصيد') + ' · ' + kd(r.low) + ' · ' + fmt(r.lowest.day),
      t('Reserve gap', 'نقص الاحتياطي') + ' · ' + kd(r.missing),
      t('Based only on scheduled amounts.', 'حسب المبالغ المجدولة فقط.'),
    ].join('\n')
  }
  function action(id, s) {
    if (id.startsWith('shift-')) {
      const i = Number(id.slice(6)),
        move = laterPurchase(s, items, days, i, result)
      if (move) {
        const { quote, live, op, ...item } = items[i]
        commit(proposal(s, { ...item, date: move.date }, i))
      }
    }
    if (id === 'planRemove') {
      history.push({ items, days, day })
      items = items.filter((_, i) => i !== index)
    }
    if (id === 'planUndo' && history.length) {
      ;({ items, days, day } = history.pop())
      update(s)
      return
    }
    if (id === 'planClear') {
      history.push({ items, days, day })
      items = []
    }
    if (id.startsWith('window-')) days = Number(id.split('-')[1])
    update(s)
    day = (result.after.breach || result.after.lowest).day
  }
  function paint(el, render) {
    el.selectDay = (i) => {
      day = i
      render(true)
    }
    draw(el, {
      a: result.before,
      b: items.length ? result.after : null,
      reserve: result.reserve,
      day,
      replay: true,
    })
  }
  function ledger() {
    const { after } = result
    const line = (e) =>
      `<div class="spread"><span>${esc(e.item != null ? nameOf(items[e.item]) : label(e))}</span><b>${cash(e.value)}</b></div>`
    return `<details class="daily"><summary>${t('Scheduled payments', 'الدفعات المجدولة')}</summary>${
      after.days
        .filter((d) => d.events.some((e) => e.value))
        .map(
          (d) =>
            `<article><small>${pretty(d.date, true)}</small>${d.events
              .filter((e) => e.value)
              .map(line)
              .join('')}</article>`
        )
        .join('') || t('No payments in this period.', 'لا توجد دفعات خلال الفترة.')
    }</details>`
  }

  function page(s, name, saved) {
    update(s)
    result.reserve = s.reserve
    const { before, after, details } = result
    const active = items.length > 0
    const sample = items.length === 1 && items[0].sample
    const card = (style, title, n, sub) =>
      `<article class="amount ${style}"><span>${title}</span><strong class="${decimal(n).length >= 7 ? 'tiny' : ''}">${cash(n)}</strong><small>${sub}</small></article>`
    const tiles = choices()
      .map(([k, ic, title, sub]) =>
        btn(
          ['twin', 'purchase'].includes(k) ? k : 'idea-' + k,
          `<span><b>${title}</b><small>${sub}</small></span>` + icon('next'),
          ic,
          'idea'
        )
      )
      .join('')
    const ideas = `<section class="ideas" id="ideas"><div class="spread"><h2>${active ? t('Add another decision', 'أضف قراراً آخر') : t('What would you like to try?', 'شنو حاب تجرّب؟')}</h2>${btn('quickDemo', t('Quick demo', 'تجربة سريعة'), 'time', 'link')}</div><div class="ideasGrid">${tiles}${btn('idea-custom', t('Custom decision', 'قرار مخصص'), 'plus', 'idea custom')}</div></section>`
    const plans = items
      .map((x, i) => {
        const d = details[i]
        if (d.invalid)
          return btn(
            'editIdea-' + i,
            esc(nameOf(x)) +
              ' · ' +
              t('Income changed. Edit to reapply.', 'تغير الدخل. عدّل لإعادة التطبيق.'),
            'alert',
            'planned amber'
          )
        const move = x.op === 'stop' ? null : laterPurchase(s, items, days, i, result)
        const info =
          x.kind === 'adjust'
            ? t('New payment', 'الدفعة الجديدة') + ' · ' + cash(x.amount) + ' · ' + fmt(d.original.day)
            : x.kind === 'delay'
              ? fmt(d.original.day) + ' → ' + pretty(x.date, true)
              : cadence()[x.repeat] +
                ' · ' +
                pretty(x.date, true) +
                (x.until ? ' – ' + pretty(x.until, true) : '') +
                ' · ' +
                digits(d.count) +
                ' ' +
                t(d.count === 1 ? 'payment' : 'payments', d.count === 1 ? 'دفعة' : 'دفعات') +
                ' · ' +
                cash(d.net)
        return (
          '<div class="decisionRow">' +
          btn(
            'editIdea-' + i,
            `<span><b dir="auto">${esc(nameOf(x))}</b><small>${info}</small>
    ${x.kind === 'save' ? `<small>${t('Set aside', 'المدخر')} ${cash(-d.net)} / ${cash(x.target)} · ${d.goal != null ? fmt(d.goal) : t('Target not reached', 'لم تصل للهدف')}</small>` : ''}
    ${x.kind === 'delay' ? '<small>' + cash(d.original.value) + '</small>' : ''}
    ${!d.count && d.net === 0 ? '<small class="amber">' + t('Outside this period', 'خارج الفترة') + '</small>' : ''}</span>` +
              icon('sliders'),
            '',
            'planned'
          ) +
          (x.quote
            ? `<details class="evidence"><summary>${x.live ? t('Live AI', 'ذكاء اصطناعي مباشر') : t('Offline reading', 'قراءة محلية')} · ${t('Reviewed note', 'ملاحظة تمت مراجعتها')}</summary><blockquote dir="auto">${esc(x.quote)}</blockquote></details>`
            : '') +
          (move
            ? btn(
                'shift-' + i,
                t('Try ', 'جرّب ') +
                  pretty(move.date, true) +
                  ' · ' +
                  t('low ', 'أدنى رصيد ') +
                  cash(move.low),
                'calendar',
                'link'
              )
            : x.kind === 'cost' && x.repeat === 'once' && x.op !== 'stop' && !after.feasible && d.count
              ? `<small>${t('Moving this purchase alone cannot protect the reserve in this period.', 'تأجيل هذه العملية وحدها لا يحمي الاحتياطي خلال الفترة.')}</small>`
              : '') +
          '</div>'
        )
      })
      .join('')
    const heading = sample
      ? sampleName(sample) + ' · ' + pretty(items[0].date)
      : t('Your financial overview', 'نظرتك المالية')
    return `<section class="hero homeHead"><div>${btn('leaveSpace', saved ? t('My home', 'الرئيسية') : t('Demos & setup', 'التجارب والإعدادات'), 'prev', 'link')}<h1>${heading}</h1><p>${name} · ${fmt(0)} – ${fmt(days - 1)}</p></div>
  <div class="actions">${btn('note', t('Test a note', 'جرّب ملاحظة'), 'spark', 'border')}${btn('assumptions', t('Commitments', 'الالتزامات'), 'sliders', 'border')}${btn('newDecision', t('New decision', 'قرار جديد'), 'plus', 'primary')}</div></section>
  <div class="amounts totals">
    ${card('bad', active ? t('Current plan · closing balance', 'الخطة الحالية · الرصيد النهائي') : t('Starting balance', 'الرصيد الافتتاحي'), active ? before.close : s.opening, active ? t('Lowest balance', 'أدنى رصيد') + ' · ' + cash(before.low) : t('Minimum reserve', 'الحد الاحتياطي') + ' · ' + cash(s.reserve))}
    ${card('good', active ? t('With changes · closing balance', 'بعد التغييرات · الرصيد النهائي') : t('Projected balance', 'الرصيد المتوقع'), after.close, active ? t('Change', 'الفرق') + ' · ' + cash(after.close - before.close) : t('After scheduled payments', 'بعد الدفعات المجدولة'))}
  </div>
  ${!active ? ideas : ''}
  <div class="overviewGrid" id="forecast">
  <section class="panel timeline">
    <div class="spread titleline"><h2>${t('Cash flow', 'التدفق النقدي')}</h2><div class="switch windows">${WINDOWS.map((n, i) => btn('window-' + n, [t('1 week', 'أسبوع'), t('1 month', 'شهر'), t('3 months', '3 أشهر'), t('1 year', 'سنة')][i], '', '', pressed(days === n))).join('')}</div></div>
    <div class="legend">${active ? `<span class="key bad"><i></i>${t('Current plan', 'الخطة الحالية')}</span>` : ''}<span class="key ${active ? 'good' : 'bad'}"><i></i>${active ? t('With changes', 'بعد التغييرات') : t('Current plan', 'الخطة الحالية')}</span><span class="key reserve"><i></i>${t('Reserve', 'الاحتياطي')} ${cash(s.reserve)}</span></div>
    <div class="graph" dir="ltr"></div>
    <div class="spread planDate"><b>${fmt(day)}</b><span>${active ? cash(before.days[day].close) + ' / ' : ''}${cash(after.days[day].close)}</span></div>
    <small>${t('Daily closes. The reserve check also counts dips before income arrives.', 'رصيد الإغلاق اليومي. نفحص أيضاً أي نقص قبل وصول الدخل.')}</small>
    ${btn('audit', t('Show math', 'عرض الحسابات') + icon('next'), '', 'link')}
    ${ledger()}
  </section>
  <section class="panel planNotes">
    <h2>${icon(after.feasible ? 'protect' : 'alert')}${after.feasible ? t('Reserve protected', 'الاحتياطي محمي') : t('Reserve at risk', 'الاحتياطي معرّض للخطر')}</h2>
    <p>${t('Lowest balance', 'أدنى رصيد')} · <b>${cash(after.low)}</b> · ${fmt(after.lowest.day)}</p>
    <p>${after.feasible ? t('Maximum extra spending today while keeping your reserve', 'أقصى مصروف إضافي اليوم مع الحفاظ على الاحتياطي') + ' · ' + cash(after.low - s.reserve) : t('First breach', 'أول نقص') + ' · ' + fmt(after.breach.day) + '<br>' + t('Extra starting cash needed to keep your reserve', 'المبلغ الإضافي المطلوب في البداية للحفاظ على الاحتياطي') + ' · ' + cash(after.missing)}</p>
    ${active ? `<h3>${t('Your decisions', 'قراراتك')}</h3>${plans}<div class="spread">${btn('planClear', t('Clear changes', 'مسح التغييرات'), 'reset', 'link')}${btn('jumpIdeas', t('Add another', 'أضف قراراً'), 'plus', 'link')}</div>` : btn('assumptions', t('Review your assumptions', 'راجع افتراضاتك'), 'sliders', 'border')}
    ${btn('challenge', t('Reality check', 'اختبار الواقع'), 'sliders', 'border')}
    ${active ? btn('draft', t('Review plan', 'مراجعة الخطة'), 'file', 'primary') : ''}
    ${history.length ? btn('planUndo', t('Undo last decision edit', 'تراجع عن آخر تعديل'), 'undo', 'link') : ''}
    <small>${t('Only scheduled transactions are included. The shared booking and phone demos run separately.', 'نحسب الحركات المجدولة فقط. تجربة الحجز والهاتف منفصلتان.')}</small>
  </section></div>
  ${active ? ideas : ''}
  <div class="footer">${btn('create', t('Create twin', 'إنشاء توأم'), 'plus', 'link')}<span>${t('Fictional money · Changes clear on refresh', 'أموال افتراضية · التغييرات تنمسح عند التحديث')}</span></div>`
  }
  return {
    page,
    addSample: (s, item) => commit(proposal(s, item)),
    paint,
    previewNote,
    impact,
    applyNote,
    description,
    audit,
    challenge,
    summary,
    selectDate: (date) => {
      const i = indexOfDay(date)
      if (Number.isInteger(i) && i >= 0 && i < days) day = i
    },
    action,
    save,
    open,
    form,
    title: () => option(type)?.[2] || t('Custom decision', 'قرار مخصص'),
  }
}
