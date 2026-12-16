import { t, esc, pretty, btn, ico, icon, cash, kd, digits, when, dayName } from './ui.js'
import { dateField, amt, evidence } from './assumptions.js'
import { dateAt, indexOfDay, fils } from './core.js'
import { training, score } from './replay.js'
import { labels } from './copy.js'
export function phoneEditor(s) {
  return `<form id="phoneTerms" novalidate><div class="tag">${t('Separate fictional purchase · KD', 'عملية شراء افتراضية منفصلة · د.ك')}</div>
 <div class="pair">${amt('opening', t('Available cash', 'المتاح'), s.opening)}${amt('reserve', t('Reserve', 'الاحتياطي'), s.reserve)}
 ${amt('price', t('Phone price', 'سعر الهاتف'), s.price)}${dateField('buy', t('Purchase date', 'موعد الشراء'), dateAt(s.buy))}
 ${amt('bill', t('Bill', 'الفاتورة'), s.bill)}${dateField('billDay', t('Due date', 'تاريخ الاستحقاق'), dateAt(s.billDay))}
 ${amt('income', t('Income', 'الدخل'), s.income)}${dateField('incomeDay', t('Expected date', 'التاريخ المتوقع'), dateAt(s.incomeDay))}</div>
 <small>${t('Test the day after income clears. Only events in the selected range count.', 'نجرّب اليوم التالي لوصول الدخل. نحسب فقط الحركات خلال الفترة المحددة.')}</small>
 <p id="formError" role="alert" class="amber"></p>${btn('savePhone', t('Apply to the simulation', 'طبّق التغيير على المحاكاة'), 'check', 'primary')}</form>`
}
export function phoneValues(form) {
  const f = new FormData(form)
  return Object.fromEntries(
    [...f].map(([name, value]) => [
      name,
      ['buy', 'billDay', 'incomeDay'].includes(name) ? indexOfDay(value) : fils(value),
    ])
  )
}
export const phoneDraft = (s, r) =>
  r.plan
    ? t(
        `Plan to buy the phone for ${kd(s.price)} on ${pretty(dateAt(r.plan.buy), true)} if the scheduled cash flows hold. Check available cash before buying.`,
        `خطة شراء الهاتف بمبلغ ${kd(s.price)} بتاريخ ${pretty(dateAt(r.plan.buy), true)} إذا تمت الدفعات حسب الجدول. تأكد من الرصيد قبل الشراء.`
      )
    : t(
        'Hold off on the phone. Review the purchase date when income is confirmed.',
        'أجّل شراء الهاتف وراجع الموعد بعد تأكيد الدخل.'
      )
export function phoneHero(s, returnHome = false) {
  return `<section class="hero alternate"><div class="intro"><div class="row">${btn('chalet', returnHome ? t('Back to overview', 'العودة للنظرة العامة') : t('Back to chalet', 'العودة للشاليه'), 'prev', 'link')}<span class="demo">${t('Separate demo', 'تجربة منفصلة')}</span></div>
 <h1>${t('When can I buy the phone?', 'متى أقدر أشتري الهاتف؟')}</h1>
 <div class="context"><span>${icon('wallet')}${cash(s.opening)} ${t('available', 'متاح')}</span><span>${icon('phone')}${cash(s.price)} ${t('phone', 'الهاتف')}</span></div></div>
 <div class="actions">${btn('note', t('Test a change', 'جرّب تغيير'), 'spark', 'primary')}${btn('phoneEdit', t('Assumptions', 'الافتراضات'), 'sliders', 'border')}</div></section>`
}
export function phoneTips(s, r) {
  return `<div class="stress"><h3>${icon('calendar')}${t('Purchase timing', 'موعد الشراء')}</h3>
 <p>${t('Bill', 'الفاتورة')} · ${when(s.billDay)} · ${cash(s.bill)}</p>
 <p>${t('Expected income', 'دخل متوقّع')} · ${when(s.incomeDay)} · ${cash(s.income)}</p>
 <p>${t('Lowest available cash', 'أقل رصيد متاح')} · <span class="bad">${cash(r.front.low)}</span> / <span class="good">${r.alternative ? cash(r.shared.low) : '—'}</span></p></div>
 <div class="tip">${icon('bulb')}<div>${r.plan ? t(`Buying on <strong>${when(r.plan.buy)}</strong> protects the reserve under these assumptions.`, `الشراء بتاريخ <strong>${when(r.plan.buy)}</strong> يحمي الاحتياطي حسب الافتراضات.`) : t('No tested date protects the reserve in this range. Revisit the purchase.', 'ما في موعد مجرّب يحمي الاحتياطي بهالفترة. راجع الشراء.')}${!r.alternative ? ' ' + t('No later date tested.', 'ما اختبرنا تاريخ لاحق.') : ''}</div></div>
 ${btn('draft', t('Review purchase plan', 'راجع خطة الشراء'), 'file', 'primary')}`
}
export function replayView(predicted, actual, i) {
  const a = predicted.days[i],
    b = actual?.days[i],
    m = actual && score(predicted, actual)
  const title = t('June 2026', 'يونيو 2026')
  const metrics = (r) =>
    `<p>${t('Low', 'الأدنى')} <b>${cash(r.low)}</b></p><p>${t('Close', 'الإغلاق')} <b>${cash(r.close)}</b></p><p>${t('First breach', 'أول مخالفة')} <b>${r.breach ? pretty(r.breach.date) : t('None', 'لا يوجد')}</b></p>`
  return `<section class="hero alternate"><div><div class="tag">${t('Backtest · Independent fictional profile', 'اختبار سابق · ملف افتراضي مستقل')}</div>
 <h1>${t('Did the forecast hold up?', 'هل صدق التوقع؟')}</h1>
 <p>${t('January–May history · Forecast frozen on 31 May 2026', 'سجل يناير إلى مايو · ثبّتنا التوقع في 31 مايو 2026')}</p></div>
 ${btn('twin', t('Return to my twin', 'العودة لتوأمي'), 'prev', 'border')}</section>
 <div class="mainrow replay"><section class="panel timeline">
 <div class="spread"><h2>${icon('chart')}${title}</h2><span class="badge">${actual ? t('June revealed', 'تم كشف يونيو') : t('June hidden', 'يونيو مخفي')}</span></div>
 <div class="legend"><span class="key bad"><i></i>${t('Forecast close', 'الإغلاق المتوقع')}</span>${actual ? `<span class="key good"><i></i>${t('Actual close', 'الإغلاق الفعلي')}</span>` : ''}
 <span class="key reserve"><i></i>${t('Reserve', 'الاحتياطي')} ${cash(30000)}</span></div>
 <div class="graph" dir="ltr"></div>
 <div class="spread daybar">${ico('prev', t('Previous', 'السابق'), 'prev', i === 0 ? 'hidden' : '')}<h3>${pretty(a.date, true)}</h3>${ico('next', t('Next', 'التالي'), 'next', i === 29 ? 'hidden' : '')}</div>
 <div class="pair">${[a, b].map((d, j) => `<article><strong class="${j ? 'good' : 'bad'}">${d ? cash(d.close) : t('Hidden', 'مخفي')}</strong><small>${d ? d.events.map((e) => labels()[e.key] + ' ' + (e.key === 'opening' ? '' : cash(e.value))).join(' · ') || t('No events', 'لا حركات') : t('Actual close', 'الإغلاق الفعلي')}</small></article>`).join('')}</div>
 </section>
 <section class="panel results"><h2>${icon('time')}${t('The withheld month', 'الشهر المخفي')}</h2>
 <p>${t('Opening', 'البداية')} · ${cash(200000)}</p>
 <div class="pair"><article><strong class="bad">${t('Forecast', 'التوقع')}</strong>${metrics(predicted)}</article>
 <article><strong class="good">${t('Actual', 'الفعلي')}</strong>${actual ? metrics(actual) : `<p>${t('Hidden until reveal', 'مخفي حتى الكشف')}</p>`}</article></div>
 ${
   actual
     ? `<div class="info"><strong class="amber">${t(`Reserve missed by ${cash(actual.missing)} on 18 June`, `نقص الاحتياطي ${cash(actual.missing)} في 18 يونيو`)}</strong><p>${t('Allowance arrived on the 19th instead of the 15th. The month-end forecast was exact, yet it missed a shortage.', 'المكافأة وصلت يوم 19 بدل 15. توقع نهاية الشهر كان دقيق، لكن فاتنا نقص الرصيد.')}</p></div>
 <p>${t('Mean absolute daily error', 'متوسط الخطأ المطلق اليومي')} · <b>${cash(m.mae)}</b></p>
 <small>${t('15–18 June', '15 إلى 18 يونيو')} · ${cash(m.errors[14])} ${t('per day, zero on the other 26 days. One fictional month cannot establish real-world accuracy.', 'يوميًا وصفر في 26 يوم ثاني. شهر افتراضي واحد ما يثبت الدقة بالواقع.')}</small>`
     : `<p>${t('Three consecutive matches suggest a monthly payment. What happens if a payment moves?', 'ثلاث دفعات شهرية متطابقة تقترح تكرار شهري. شنو يصير لو تغيّر الموعد؟')}</p>`
 }
 ${btn(actual ? 'hideJune' : 'reveal', actual ? t('Hide June again', 'إخفاء يونيو من جديد') : t('Reveal June', 'اكشف يونيو'), 'calendar', actual ? 'border' : 'primary')}</section></div>
 <section class="panel below">${evidence(training())}<details><summary>${t('Daily closing ledger and errors', 'الإغلاقات اليومية والأخطاء')}</summary>
 <div class="scroll"><table><thead><tr>${[t('June', 'يونيو'), t('Forecast', 'توقع'), t('Actual', 'فعلي'), t('Absolute error', 'الخطأ المطلق')].map((x) => `<th>${x}</th>`).join('')}</tr></thead>
 <tbody>${predicted.days.map((d, j) => `<tr class="${m && j === 17 ? 'amber' : ''}"><td>${btn('jump-' + j, pretty(d.date), '', 'link')}</td><td>${cash(d.close)}</td><td>${m ? cash(actual.days[j].close) : '—'}</td><td>${m ? cash(m.errors[j]) : '—'}</td></tr>`).join('')}</tbody></table></div></details></section>`
}
export function bankPanel(step) {
  return `<div class="tag">${t('Future preview only. No bank is connected. This preview uses fictional data.', 'تصوّر مستقبلي فقط. ما في اتصال بأي بنك. نستخدم بيانات افتراضية.')}</div>
 <div class="progress">${[0, 1, 2, 3].map((i) => `<i class="${i <= step ? 'filled' : ''}"></i>`).join('')}</div>
 ${
   [
     `<h3>${t('Choose a sample account', 'اختر حساب تجريبي')}</h3>${btn('bankNext', t('Everyday account · Fictional', 'حساب يومي · افتراضي') + ' · ' + cash(230000), 'wallet', 'option')}`,
     `<h3>${t('Proposed read-only access', 'صلاحية مقترحة للقراءة فقط')}</h3><article class="info">${t('Read a fictional balance and dated transactions for planning. No payments, credentials or control of the account. Disconnect at any time.', 'قراءة الرصيد الافتراضي والحركات المؤرخة للتخطيط. بدون دفع أو كلمات سر أو تحكم بالحساب. تقدر تفصل بأي وقت.')}</article>${btn('bankNext', t('Simulate permission', 'محاكاة الإذن'), 'shield', 'primary')}`,
     `<h3>${t('Sample balance', 'الرصيد التجريبي')} · ${cash(230000)}</h3><p>${t('Refresh to simulate one new transaction.', 'حدّث لمحاكاة حركة جديدة.')}</p>${btn('bankNext', t('Refresh sample', 'تحديث العينة'), 'time', 'primary')}`,
     `<h3>${t('Sample update', 'تحديث تجريبي')}</h3><div class="info">${t('14 Dec · Café', '14 ديسمبر · مقهى')} · ${cash(-2500)}<p>${t('Updated balance', 'الرصيد المحدّث')} · ${cash(230000 - 2500)}</p></div>`,
     `<h3>${t('Simulation disconnected', 'تم فصل المحاكاة')}</h3><p>${t('Your twin is unchanged.', 'توأمك ما تغير.')}</p>${btn('close', t('Return', 'عودة'), 'prev', 'primary')}`,
   ][step]
 }
 ${[2, 3].includes(step) ? btn('disconnect', t('Disconnect preview', 'فصل التصوّر'), 'close', 'border') : ''}
 <small>${t('Possible future services include optional planning, cash-flow warnings and a bank-branded experience. Institutional licensing is an untested idea. No partnership is implied.', 'خدمات محتملة تشمل التخطيط الاختياري وتنبيهات السيولة وتجربة بهوية البنك. الترخيص للمؤسسات فرضية غير مختبرة وما في شراكة معلنة.')}</small>`
}
