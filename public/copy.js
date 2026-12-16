import { t, ar, kd, dayName, digits, cash } from './ui.js'
export function labels() {
  return {
    opening: t('Available at opening', 'الرصيد الافتتاحي'),
    advance: t('Rent advance', 'عربون الإيجار'),
    early: t('Rent from early friends', 'حصص الأصدقاء المبكرة'),
    late: t('Late rent after bills', 'حصص متأخرة بعد الفواتير'),
    extra: t('Temporary contributions', 'مساهمات مؤقتة'),
    rent: t('Remaining rent', 'باقي الإيجار'),
    deposit: t('Refundable deposit', 'تأمين مسترد'),
    refund: t('Full deposit return', 'استرداد التأمين بالكامل'),
    repay: t('Return contributions', 'رد المساهمات'),
    course: t('Course fee', 'رسوم الدورة'),
    income: t('Monthly top-up', 'تعبئة شهرية'),
    expense: t('One-time expense', 'مصروف لمرة واحدة'),
    books: t('Books', 'كتب'),
    cost: t('Monthly expense', 'مصروف شهري'),
    phone: t('Phone', 'هاتف'),
    bill: t('Bill', 'فاتورة'),
    salary: t('Salary', 'راتب'),
    client: t('Client payment', 'دفعة عميل'),
    studio: t('Studio rent', 'إيجار استوديو'),
    housing: t('Rent', 'إيجار'),
    allowance: t('Allowance', 'مكافأة'),
    transport: t('Transport', 'المواصلات'),
  }
}
export function source(k) {
  return {
    opening: t('Opening assumption', 'افتراض البداية'),
    scenario: t('Booking terms', 'شروط الحجز'),
    confirmed: t('Confirmed assumption', 'افتراض مؤكد'),
    pattern: t('History pattern', 'نمط سابق'),
    expected: t('Expected · unpaid', 'متوقّع · لم يصل'),
    proposed: t('Proposed · unpaid', 'مقترح · لم يصل'),
    stress: t('Reality Check', 'اختبار الواقع'),
    conditional: t('Full refund assumed', 'بافتراض الاسترداد الكامل'),
    delayed: t('Delayed income', 'دخل مؤجّل'),
    preset: t('Demo assumption', 'افتراض تجريبي'),
    observed: t('Fictional record', 'سجل افتراضي'),
  }[k]
}
export function draft(s, r) {
  const p = r.plan
  if (!p)
    return t(
      'Could we revisit the chalet booking date before anyone pays? Let’s agree on a new date first.',
      'يا جماعة، نقدر نغيّر موعد حجز الشاليه؟ خلّنا نتفق على موعد يديد قبل لا أحد يدفع.'
    )
  const early = 5 - p.late,
    amt = kd(r.share + p.extra),
    rent = kd(r.share),
    extra = kd(p.extra),
    late = dayName(s.lateDay)
  if (ar) {
    const count = ['', 'واحد منكم', 'اثنين منكم', 'ثلاثة منكم', 'أربعة منكم', 'الخمسة'][early]
    return (
      'يا جماعة، ' +
      (early === 1
        ? `يصير واحد منكم يحوّل ${amt} قبل نهاية الأربعاء؟ `
        : early
          ? `يصير ${count} يحوّلون ${amt} لكل واحد قبل نهاية الأربعاء؟ `
          : '') +
      (p.extra ? `${rent} للإيجار و${extra} للتأمين. ` : '') +
      (p.late === 1
        ? `والخامس يحوّل ${rent} يوم ${late}. `
        : p.late
          ? (early ? 'والباقي' : 'الكل') + ` يحوّلون ${rent} لكل واحد يوم ${late}. `
          : '') +
      (p.extra ? `إذا رجع التأمين كامل يوم الأحد، أرد ${extra} لكل واحد ساهم فيه. ` : '') +
      'يناسبكم؟'
    )
  }
  return (
    (early
      ? `Can ${['', 'one', 'two', 'three', 'four', 'all five'][early]} of you pay ${amt}${early === 1 ? '' : ' each'} by Wednesday evening? `
      : '') +
    (p.extra ? `That’s ${rent} for rent and ${extra} toward the deposit. ` : '') +
    (p.late
      ? (early
          ? p.late === 1
            ? 'The fifth can'
            : 'The other ' + p.late + ' can'
          : 'Can all five of you') +
        ` pay ${rent}${p.late === 1 ? '' : ' each'} on ${late}${early ? '.' : '?'} `
      : '') +
    (p.extra
      ? `If the deposit comes back in full on Sunday, I’ll return ${extra} to each contributor. `
      : '') +
    'Does that work?'
  )
}
export function suggestion(s, r) {
  const p = r.plan
  if (!p && (r.operation === 'stop' || (r.operation === 'revisit' && r.allowed.includes('earlier'))))
    return t(
      'No schedule change tested. Revisit the booking date or use the manual comparison.',
      'ما اختبرنا تغيير المواعيد. راجع تاريخ الحجز أو جرّب المقارنة اليدوية.'
    )
  if (!p)
    return t(
      'Revisit the booking date. The permitted contributions cannot protect your reserve.',
      'راجع موعد الحجز. المساهمات المسموحة ما تكفي لحماية الاحتياطي.'
    )
  if (r.operation === 'stop' && p.extra)
    return t(
      `At the cap, ${cash(p.extra)} per early friend works. Minimum not tested.`,
      `مساهمة ${cash(p.extra)} لكل شخص مبكر عند الحد الأعلى تكفي. ما اختبرنا الحد الأدنى.`
    )
  const early = 5 - p.late
  const moved = s.late - p.late
  const switchRequest = r.proposal
    ? t(
        `Ask ${moved} ${moved === 1 ? 'friend' : 'friends'} to switch to Wednesday. `,
        `اطلب من ${digits(moved)} الدفع الأربعاء بدل التأخير. `
      )
    : ''
  if (!p.extra)
    return (
      switchRequest +
      t(
        'No extra contribution needed. Rent shares alone protect the reserve.',
        'ما تحتاج مساهمة إضافية. حصص الإيجار تكفي لحماية الاحتياطي.'
      )
    )
  const add =
    early === 1
      ? t(
          `Ask one friend to add <strong>${cash(p.extra)}</strong> by Wednesday.`,
          `اطلب من شخص واحد يضيف <strong>${cash(p.extra)}</strong> بحلول الأربعاء.`
        )
      : t(
          `Ask ${early} friends to add <strong>${cash(p.extra)} each</strong> by Wednesday.`,
          `اطلب من ${digits(early)} من الربع يضيفون <strong>${cash(p.extra)} لكل واحد</strong> بحلول الأربعاء.`
        )
  return (
    switchRequest + add + t(' Return it only after a full refund.', ' ردّها بس إذا رجع التأمين كامل.')
  )
}
