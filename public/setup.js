import { profileHome, profileForm } from './profiles.js'
import { agentNotice, askLabel, loading, personalReview } from './decisionAgent.js'
import { normalize } from './core.js'
import { fromHistory } from './history.js'
import { stories, personalIdeas } from './twinSetup.js'
export { setupDraft, buildTwin } from './twinSetup.js'
import { project } from './planning.js'
import { illustration } from './scene.js'
import { progress } from './quick.js'
import { t, btn, cash, digits, esc, icon, pretty, pressed, when } from './ui.js'

function welcome() {
  const path = (id, art, title, description, label, flow) =>
    btn(
      id,
      illustration(art) +
        `<span class="pathDetails"><strong>${title}</strong><span>${description}</span><small class="pathFlow">${flow}</small><b>${icon('spark')}${label}${icon('next')}</b></span>`,
      '',
      'twinPath'
    )
  return `<main class="welcome">
    <h1>${t('Test a decision before you commit', 'أي قرار تبي تجرّب؟')}</h1>
    <p>${t('Pick a demo, review three months of fictional history, then test your own decision.', 'اختر توأمك المالي. بنجهّز لك سجلًا افتراضيًا لثلاثة أشهر تقدر تراجعه.')}</p>
    <div class="twinPaths">
    ${path('generate', 'wallet', t('Personal', 'قرار شخصي'), t('Can I buy a laptop and still cover my bills?', 'أقدر أشتري لابتوب وأغطي التزاماتي؟'), t('Try personal demo', 'جرّب كفرد'), t('Flow: history · budget · purchase test', 'المسار: السجل · الميزانية · تجربة الشراء'))}
    ${path('company', 'company', t('Company', 'قرار شركة'), t('Can we grow the team and still cover payroll?', 'نقدر نوسّع الفريق ونغطّي الرواتب؟'), t('Try company demo', 'جرّب كشركة'), t('Flow: starting cash · company decision · reserve result', 'المسار: السيولة · قرار الشركة · أثر الاحتياطي'))}
    </div>
    ${btn('tour', t('30-second guided tour', 'جولة في 30 ثانية') + icon('next'), 'clock', 'link tourLink')}
    <div class="personalSetup"><span>${t('Set up your own twin', 'إعداد توأمك المالي')}</span>
    ${btn('manualSetup', t('Personal setup', 'إعداد شخصي'), 'sliders', 'link')}
    ${btn('setupCompany', t('Company setup', 'إعداد شركة'), 'bank', 'link')}
    ${btn('import', t('Try a CSV sample', 'جرّب ملف CSV'), 'file', 'link')}</div>
  </main>`
}

function past({ id, rows }, balance) {
  const { bill, pay } = stories()[id]
  let running = rows[0].value
  return `<section class="past">
    <div class="quickEyebrow">${icon('time')}${t('Fictional history · Sep–Nov 2026', 'سجل افتراضي · سبتمبر إلى نوفمبر 2026')}</div>
    <h1>${t('Where did the money go?', 'وين راحت الفلوس؟')}</h1>
    <div class="storyTabs" role="group" aria-label="${t('Choose a history', 'اختر سجلًا')}">
      ${Object.entries(stories())
        .map(([k, v]) => btn('story-' + k, v.title, '', '', pressed(id === k)))
        .join('')}
    </div>
    <div class="pastBook">
    <div class="spread">${t('Balance on 1 Sep', 'الرصيد في 1 سبتمبر')}<b>${cash(running)}</b></div>
    <table><thead><tr><th scope="col">${t('Month', 'الشهر')}</th><th scope="col">${bill}<small>${t('18th', 'يوم 18')}</small></th><th scope="col">${pay}<small>${t('25th', 'يوم 25')}</small></th><th scope="col">${t('Balance', 'الرصيد')}</th></tr></thead>
    <tbody>${[1, 3, 5]
      .map((i) => {
        const fee = rows[i],
          income = rows[i + 1]
        running += fee.value + income.value
        return `<tr><th scope="row">${t(['Sep', 'Oct', 'Nov'][(i - 1) / 2], ['سبتمبر', 'أكتوبر', 'نوفمبر'][(i - 1) / 2])}</th><td>${cash(fee.value)}</td><td>+${cash(income.value)}</td><td><b>${cash(running)}</b></td></tr>`
      })
      .join('')}</tbody></table>
    <div class="spread balanceNow"><span>${t('Available on 14 Dec', 'المتاح في 14 ديسمبر')}</span><strong>${cash(balance)}</strong></div>
    </div>
    <small>${t('No other transactions between 30 Nov and 14 Dec.', 'ما فيه حركات ثانية بين 30 نوفمبر و14 ديسمبر.')}</small>
  </section>`
}

function setupFields(draft, editing) {
  const { fields, id, rows } = draft
  const manual = id === 'manual'
  const story = stories()[id]
  const amount = (name, title, placeholder = '') =>
    `<label>${title}<input dir="ltr" name="${name}" inputmode="decimal" autocomplete="off" value="${esc(digits(normalize(fields[name])))}" placeholder="${placeholder}"></label>`
  const recurring = (name, title) =>
    `<div class="setupPair">${amount(name, title, t('Optional', 'اختياري'))}${amount(name + 'Day', t('Day of month', 'يوم الشهر'))}</div>`
  const balance = manual ? null : fromHistory(rows).opening
  return `<main class="startGrid reviewSetup">
    ${
      manual
        ? `<section class="quickText"><div class="quickEyebrow">${icon('sliders')}${t('Manual setup · KD', 'إعداد يدوي · د.ك')}</div>
    <h1>${t('Start with one number.', 'ابدأ برقم واحد.')}</h1>
    <p>${t('Enter a fictional balance for 14 December 2026. Add monthly income or a bill if needed.', 'أدخل رصيدًا افتراضيًا ليوم 14 ديسمبر 2026. تقدر تضيف دخلًا أو فاتورة شهرية.')}</p>
    ${editing ? '' : `<p>${t('Choose Save setup on the next screen to make this your home page.', 'اختر حفظ الإعدادات في الشاشة التالية لتظهر لك صفحتك الشخصية عند العودة.')}</p>`}</section>`
        : past(draft, balance)
    }
    <form id="buildTwin" class="setupForm">
    <h2>${t('Your forecast', 'توقعاتك')}<small>${t('Amounts in KD', 'المبالغ بالدينار')}</small></h2>
    ${
      manual
        ? `<div class="setupPair">${amount('balance', t('Available balance', 'الرصيد المتاح'))}${amount('reserve', t('Keep aside', 'مبلغ احتياطي'), '0')}</div>
      ${recurring('bill', t('Monthly bill', 'فاتورة شهرية'))}
      ${recurring('pay', t('Monthly income', 'دخل شهري'))}
      <small>${t('Use days 1–31. Shorter months use their last day. Leave optional amounts blank to skip them.', 'اختر من 1 إلى 31. نعتمد آخر يوم بالشهور القصيرة. اترك المبلغ الاختياري فارغًا لتجاهله.')}</small>`
        : `<p>${t('What should repeat each month? Change any estimate or enter zero to skip it.', 'شنو يتكرر كل شهر؟ عدّل أي مبلغ أو اكتب صفر لاستبعاده.')}</p>
      <div class="setupPair">${amount('bill', story.bill + t(' · 18th', ' · يوم 18'))}${amount('pay', story.pay + t(' · 25th', ' · يوم 25'))}</div>
      <small>${rows[2].value === rows[4].value ? t('Both amounts repeated for three months.', 'تكرّر المبلغان لثلاثة أشهر.') : t('Income varied. We suggested the lowest payment of the three.', 'الدخل متغيّر، فاقترحنا أقل دفعة من الثلاث.')}</small>
      ${amount('reserve', t('How much do you want to keep aside?', 'كم تبي تخلّي كاحتياطي؟'), '0')}`
    }
    <div role="alert" class="amber" id="setupError"></div>
    <div class="setupActions">${btn('setupBack', t('Back', 'رجوع'), 'prev', 'border')}<button type="submit" class="primary">${editing ? t('Review changes', 'راجع التعديلات') : t('Create my twin', 'أنشئ توأمي')}${icon('next')}</button></div>
    </form></main>`
}

function ask(state, s, configured) {
  const ideas = personalIdeas(state.draft?.id)
  const { before } = project(s)
  const flows = before.days.flatMap((d) => d.events).filter((e) => e.value)
  const sum = (positive) => flows.reduce((a, e) => a + (e.value > 0 === positive ? e.value : 0), 0)
  const stat = (ic, label, value) =>
    `<div class="spread"><span>${icon(ic)}${label}</span><b>${cash(value)}</b></div>`
  return `<main class="startGrid askGrid">
  <section class="quickText">
    <div class="quickEyebrow">${icon('tick')}${state.savedName ? esc(state.savedName) : t('Your twin is ready', 'توأمك جاهز')}</div>
    <h1>${t('What are you thinking of doing?', 'شنو القرار المالي اللي في بالك؟')}</h1>
    <p>${t('Add an amount and a date, or choose an example to edit.', 'اكتب المبلغ والتاريخ أو اختر مثالًا وعدّله.')}</p>
    <form id="askTwin">
      <label class="sr" for="firstDecision">${t('Your financial decision', 'قرارك المالي')}</label>
      <textarea id="firstDecision" dir="auto" rows="2" maxlength="450" required placeholder="${esc(ideas[0][2])}">${esc(state.text || '')}</textarea>
      <div class="decisionPicks">${ideas.map(([title, ic], i) => btn('suggest-' + i, title, ic, 'chip')).join('')}</div>
      <small>${t('Weekdays refer to 14–20 Dec 2026. Use YYYY-MM-DD for other dates.', 'أيام الأسبوع من 14 إلى 20 ديسمبر 2026. للتواريخ الثانية اكتب السنة ثم الشهر ثم اليوم بالشرطات.')}</small>
      <small>${agentNotice(configured)}</small>
      ${state.failure ? `<p role="alert" class="amber">${esc(state.failure)}</p>` : ''}
      <div class="setupActions"><button class="primary" type="submit">${configured ? askLabel() : icon('spark') + t('Test my decision', 'جرّب قراري')}</button>
      ${configured ? btn('askLocal', t('Use offline rules', 'احسب محليًا'), 'offline', 'border') : ''}</div>
    </form>
    ${btn('goOverview', t('Explore all decisions', 'استكشف كل القرارات') + icon('next'), '', 'link')}
  </section>
  <aside class="quickCard previewBudget">
    <div class="quickEyebrow">${icon('calendar')}${t('Next 30 days · 14 Dec – 12 Jan', '30 يومًا · 14 ديسمبر إلى 12 يناير')}</div>
    <div class="quickStats">
      ${stat('wallet', t('Starting balance', 'رصيد البداية'), s.opening)}
      ${stat('flow', t('Expected income', 'الدخل المتوقع'), sum(true))}
      ${stat('card', t('Scheduled costs', 'المصاريف المجدولة'), sum(false))}
      ${stat('protect', t('Keep aside', 'الاحتياطي'), s.reserve)}
    </div>
    <div class="spread projected">${t('Projected balance', 'الرصيد المتوقع')}<strong>${cash(before.close)}</strong></div>
    ${btn('editSetup', t('Review my setup', 'راجع الإعدادات'), 'sliders', 'link')}
  </aside></main>`
}

import { companyPage } from './companyView.js'
export function setupPage(state, s, configured, profiles = {}) {
  const b = state.business
  const canSave =
    !state.dashboard &&
    !state.saving &&
    !state.working &&
    !state.agent &&
    (b ? !b.edit && !b.kind : state.step === 2 && state.draft)
  const controls =
    (profiles.active && !state.dashboard && !state.working && !state.saving
      ? btn('profileHome', t('My home', 'الرئيسية'), 'house', 'link')
      : '') +
    (canSave
      ? btn(
          'saveSetup',
          state.savedName ? t('Update profile', 'تحديث الملف') : t('Save setup', 'حفظ الإعدادات'),
          'protect',
          'link'
        )
      : '')
  const step = state.business ? (state.business.kind ? 2 : 1) : state.step
  return `<div class="quick setup">
    <header class="quickBar ${state.dashboard || state.saving ? 'noSteps' : ''}">
      <div class="quickLogo" dir="ltr">LŌ <i>|</i> <span lang="ar">لو</span></div>
      ${state.dashboard || state.saving ? '' : progress(step, state.business ? [t('Start', 'ابدأ'), t('Ask', 'اسأل'), t('Compare', 'قارن')] : [t('Start', 'ابدأ'), t('Review', 'راجع'), t('Decide', 'قرّر')])}
      <div class="quickTools">${!state.working && !state.saving && !state.agent && ((b && !b.kind) || (!b && step === 2)) ? btn('exitCompany', t('Change twin', 'تغيير التوأم'), 'twin', 'link') : ''}${btn('lang', t('العربية', 'English'), 'globe', 'quickLang')}</div>
    </header>
    ${controls ? '<div class="loControls">' + controls + '</div>' : ''}
    ${state.dashboard ? profileHome(profiles) : state.saving ? profileForm(state, profiles) : state.working ? loading(state.working) : state.agent ? personalReview(state.agent, s) : state.business ? companyPage(state.business, configured) : step === 0 ? welcome() : step === 1 ? setupFields(state.draft, state.editing) : ask(state, s, configured)}
    <footer>${icon('shield')}${t('Fictional data only · No bank connection · Only saved setups persist', 'بيانات افتراضية فقط · لا يوجد ربط بنكي · تبقى الإعدادات المحفوظة فقط')}</footer>
  </div>`
}
