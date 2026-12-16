import { START, check, dateAt, decimal, fils, normalize, within } from './core.js'
import { fromHistory, parseCSV } from './history.js'
import { presets } from './examples.js'
import { project } from './planning.js'
import { t } from './ui.js'
import { examples } from './review.js'

// Each suggestion is an editable question, never a posted transaction.
export function personalIdeas(id) {
  const [laptop, monthly, , delay] = examples(false, true)
  if (id === 'salary')
    return [
      [
        t('Phone', 'هاتف'),
        'phone',
        t('Buy a phone for KD 360 on Thursday', 'الخميس بشتري هاتف بـ 360 د.ك'),
      ],
      [
        t('Gym membership', 'اشتراك نادي'),
        'calendar',
        t('Monthly gym cost KD 35 from 2026-12-18', 'مصروف شهري للنادي 35 د.ك من 2026-12-18'),
      ],
      [t('Late salary', 'تأخر الراتب'), 'clock', delay],
    ]
  if (id === 'freelance')
    return [
      [
        t('Equipment', 'معدات'),
        'laptop',
        t('Buy equipment for KD 300 on Thursday', 'الخميس بشتري معدات بـ 300 د.ك'),
      ],
      [t('Late invoice', 'تأخر التحصيل'), 'clock', delay],
      [
        t('Software', 'برامج'),
        'file',
        t('Monthly software cost KD 20 from 2026-12-18', 'مصروف شهري للبرامج 20 د.ك من 2026-12-18'),
      ],
    ]
  return [
    [t('Laptop', 'لابتوب'), 'laptop', laptop],
    [
      t('Headphones', 'سماعات'),
      'headphones',
      t('Buy headphones for KD 90 on Friday', 'الجمعة بشتري سماعات بـ 90 د.ك'),
    ],
    [t('Monthly bill', 'فاتورة شهرية'), 'calendar', monthly],
  ]
}

export const stories = () => ({
  student: {
    title: t('Student', 'طالب'),
    bill: t('Course fee', 'رسوم دورة'),
    pay: t('Allowance', 'مكافأة'),
    reserve: 30,
  },
  salary: {
    title: t('Employee', 'موظف'),
    bill: t('Rent', 'إيجار'),
    pay: t('Salary', 'راتب'),
    reserve: 100,
  },
  freelance: {
    title: t('Freelancer', 'عمل حر'),
    bill: t('Studio rent', 'إيجار استوديو'),
    pay: t('Client payment', 'دفعة عميل'),
    reserve: 50,
  },
})

function historyFor(id) {
  if (id === 'student') return parseCSV(presets.mariam)
  const [initial, cost, income, bill, pay] =
    id === 'salary'
      ? [340, 300, [400, 400, 400], 'Rent', 'Salary']
      : [230, 85, [140, 90, 200], 'Studio rent', 'Client payment']
  const lines = ['date,label,amount_kd', '2026-09-01,Opening,' + initial]
  income.forEach((amount, i) => {
    const month = '2026-' + String(i + 9).padStart(2, '0')
    lines.push(`${month}-18,${bill},-${cost}`, `${month}-25,${pay},${amount}`)
  })
  return parseCSV(lines.join('\n'))
}

// Past transactions stay intact when a visitor changes a future estimate.
export function setupDraft(id) {
  if (id === 'manual')
    return { id, fields: { balance: '', reserve: '', bill: '', pay: '', billDay: '18', payDay: '25' } }
  const rows = historyFor(id)
  const income = rows.filter((e) => e.value > 0 && e.norm !== 'opening')
  const fields = {
    reserve: String(stories()[id].reserve),
    bill: decimal(-rows[1].value),
    pay: decimal(Math.min(...income.map((e) => e.value))),
  }
  return { id, rows, fields }
}

export function buildTwin({ id, fields, rows }) {
  const manual = id === 'manual'
  if (manual)
    rows = parseCSV('date,label,amount_kd\n' + dateAt(-1) + ',Opening,' + decimal(fils(fields.balance)))
  const s = fromHistory(rows)
  s.reserve = fils(fields.reserve.trim() || '0')
  for (const name of ['bill', 'pay']) {
    const positive = name === 'pay'
    const amount = fils(fields[name].trim() || (manual ? '0' : ''))
    if (manual) {
      if (!amount) continue
      const raw = normalize(fields[name + 'Day']).trim()
      check(/^\d{1,2}$/.test(raw), 'date')
      const day = Number(raw)
      within(day, 1, 31)
      s.rules.push({
        id: name,
        key: positive ? 'income' : 'cost',
        day,
        from: START,
        positive,
        clamp: true,
        value: positive ? amount : -amount,
        source: 'confirmed',
      })
    } else {
      const rule = s.rules.find((r) => r.positive === positive)
      rule.value = positive ? amount : -amount
      rule.source = 'confirmed'
      rule.key = positive
        ? { student: 'allowance', salary: 'salary', freelance: 'client' }[id]
        : { student: 'course', salary: 'housing', freelance: 'studio' }[id]
    }
  }
  project(s)
  return { s, rows }
}
