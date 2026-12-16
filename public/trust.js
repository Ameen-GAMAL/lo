import { simulate } from './core.js'
import { t, cash, btn, digits, dayName, when } from './ui.js'

export function agreement(s, result) {
  const p = result.proposal
  if (!p) return ''
  return `<section class="proposal">
  <h3>${t('If the group agrees', 'إذا وافقت المجموعة')}</h3>
  <p>${t(`Move ${s.late - p.late} from ${dayName(s.lateDay)} to Wednesday. Each of the ${5 - p.late} early friends pays ${cash(result.share)} rent and ${cash(p.extra)} temporarily.`, `يتغيّر موعد ${digits(s.late - p.late)} من ${dayName(s.lateDay)} إلى الأربعاء. كل واحد من ${digits(5 - p.late)} يدفع ${cash(result.share)} إيجار و${cash(p.extra)} مؤقتًا.`)}</p>
  <div class="pair">
   <div><small>${t('Low at current cap', 'أدنى رصيد عند الحد')}</small><strong class="bad">${cash(result.shared.low)}</strong></div>
   <div><small>${t('Low if agreed', 'الأدنى بعد الموافقة')}</small><strong class="good">${cash(p.low)}</strong></div>
  </div>
  <details><summary>${t('Verify the proposed week', 'راجع الأسبوع المقترح')}</summary>
   <div class="scroll"><table>
    <thead><tr><th>${t('Day', 'اليوم')}</th><th>${t('Low', 'الأدنى')}</th><th>${t('Close', 'الإغلاق')}</th></tr></thead>
    <tbody>${p.days
      .slice(0, 7)
      .map(
        (d, i) => `<tr><td>${dayName(i, true)}</td><td>${cash(d.low)}</td><td>${cash(d.close)}</td></tr>`
      )
      .join('')}</tbody>
   </table></div>
   <p>${t('Every event checked through', 'تم فحص كل حركة لغاية')} ${when(p.days.length - 1)}.</p>
  </details>
 </section>`
}
// The summary is a local comparison, never a model-selected operation.
export function stressTable(s) {
  const rows = [0, 1, 2]
    .map((late) => {
      const r = simulate({ ...s, late }),
        p = r.plan
      return `<tr><th scope="row">${btn('try-' + late, t(`Try ${late}`, `جرّب ${digits(late)}`), '', 'link')}</th>
    <td>${cash(r.front.days[4].low)}<br><span class="good">${cash(r.shared.days[4].low)}</span></td>
    <td>${cash(r.shared.gap)}<br>${cash(r.shared.missing)}</td>
    <td>${p ? (r.proposal ? t(`Move ${late - p.late} earlier`, `تقديم ${digits(late - p.late)}`) + '<br>' : '') + digits(5 - p.late) + ' × ' + cash(p.extra) : t('Revisit dates', 'راجع المواعيد')}</td>
    </tr>`
    })
    .join('')
  return `<details class="stressTable rule"><summary>${t('Reality Check · Compare three delays', 'اختبار الواقع · قارن 3 حالات تأخير')}</summary>
 <small>${t(`Late friends pay on ${dayName(s.lateDay)} after bills. Gaps cover the entire shared path. Changes require agreement.`, `المتأخرون يدفعون يوم ${dayName(s.lateDay)} بعد الفواتير. العجز والنقص محسوبان على كامل مسار المشاركة. يلزم الاتفاق على التغييرات.`)}</small>
 <div class="scroll"><table><thead><tr>
 <th>${t('Late', 'تأخير')}</th><th>${t('Friday low', 'أدنى الجمعة')}<br>${t('Alone / shared', 'وحدي / معًا')}</th>
 <th>${t('Funding gap', 'العجز')}<br>${t('Reserve gap', 'نقص الاحتياطي')}</th><th>${t('Minimum extra', 'أقل مساهمة')}</th>
 </tr></thead><tbody>${rows}</tbody></table></div>
 <small>${t('These examples are not probabilities.', 'هذي أمثلة فقط وما تمثّل احتمالات.')}</small></details>`
}
