import { t, dayName, ar, number, digits, kd, pretty } from './ui.js'

// Plot the close unless a bill pushed the balance below the day's starting cash.
export const plotted = (d) => (d.low < d.start ? d.low : d.close)

// Keep every daily minimum, even when the chart is narrower than the series.
export function draw(el, { a, b, reserve, day, replay = false, wide = false, animate = false }) {
  const mobile = el.clientWidth < 540,
    W = Math.max(260, el.clientWidth),
    H = wide ? 350 : Math.max(165, el.clientHeight)
  const n = a.days.length,
    week = n === 7
  // On receipt-only dates the carried balance is also an intra-day low. Plot the
  // close for normal days, retaining a dip when a bill precedes a later inflow.
  const values = (run) => run.days.map((d) => (replay ? d.close : plotted(d)))
  const A = values(a),
    B = b ? values(b) : []
  const low = Math.min(...A, ...B, 0),
    high = Math.max(...A, ...B, reserve, 1000)
  const raw = (high - low) / 4,
    mag = 10 ** Math.floor(Math.log10(raw)),
    step = Math.ceil(raw / mag) * mag
  const label = (v) => (Math.abs(v) >= 10000000 ? digits(+(v / 1000000).toFixed(1)) + 'k' : number(v))
  const left = mobile ? 33 : 44,
    right = W - (mobile ? 21 : 30),
    base = H - 48
  const x = (i) => left + ((right - left) * i) / (n - 1),
    y = (v) => 13 + ((high - v) * (base - 21)) / (high - low)
  const ry = y(reserve),
    u = x(day)
  const lines = []
  for (let v = Math.ceil(low / step) * step; v <= high + step * 0.15; v += step) {
    if (y(v) < 8 || Math.abs(y(v) - ry) < 16) continue
    lines.push(
      `<path d="M${left} ${y(v)}H${right}" class="gridline"/><text x="${left - 9}" y="${y(v) + 4}" text-anchor="end">${label(v)}</text>`
    )
  }
  const poly = (arr) =>
    arr.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(2) + ' ' + y(v).toFixed(2)).join(' ')
  const dots = (arr, color, round) =>
    arr
      .map((v, i) => {
        if (!week && i !== day) return ''
        const r = i === day ? 6 : mobile ? 3 : 4
        return `<g transform="translate(${x(i)} ${y(v)})" stroke="${color}" stroke-width="2.3" fill="white">${i === day ? `<circle r="12" fill="${color}" opacity=".15" stroke="none"/>` : ''}${round ? `<circle r="${r}" ${i === day ? 'stroke="white" fill="' + color + '"' : ''}/>` : `<rect x="-${r * 0.85}" y="-${r * 0.85}" width="${1.7 * r}" height="${1.7 * r}" transform="rotate(45)" ${i === day ? 'stroke="white" fill="' + color + '"' : ''}/>`}</g>`
      })
      .join('')
  const tick = week
    ? [0, 1, 2, 3, 4, 5, 6]
    : Array.from({ length: mobile ? 4 : 6 }, (_, i) => Math.round((i * (n - 1)) / (mobile ? 3 : 5)))
  const focusW = week ? Math.min(52, ((right - left) / 6) * 0.9) : 17
  const m = 'var(--green)',
    c = 'var(--ochre)',
    grad = wide ? 'detail-fill' : 'fill'
  // Separate text elements keep WebKit from reordering Arabic weekdays
  // and numeric dates across SVG tspan lines.
  const tickLabel = (i, content, y, kind) =>
    `<text text-anchor="middle" class="${kind}${week && i === day ? ' current' : ''}" style="font-size:${mobile ? (ar ? Math.max(8, Math.min(10, focusW / 3.3)) : 10) : 12}px" y="${y}">${content}</text>`
  const text = `${pretty(a.days[day].date, true)} · ${kd(A[day])}${b ? ' / ' + kd(B[day]) : ''}`
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" dir="ltr" aria-hidden="true">
 <defs>
 <linearGradient id="${grad}" x2="0" y2="1"><stop stop-color="#31816d" stop-opacity=".14"/><stop offset="1" stop-color="#31816d" stop-opacity=".02"/></linearGradient>
 </defs>
 ${lines.join('')}
 <rect x="${u - focusW / 2}" y="0" width="${focusW}" height="${base + 7}" fill="#f4edda" rx="8"/>
 <path d="M${u} 3V${base + 6}" stroke="#aa7d36" stroke-dasharray="3 4" opacity=".75"/>
 <path d="M${left} ${ry}H${right}" stroke="#74817b" stroke-width="1.4" stroke-dasharray="2 5"/>
 ${b ? `<path fill="url(#${grad})" d="${poly(B)}L${right} ${base + 4}H${left}Z"/><path class="curve alternative" stroke="${m}" d="${poly(B)}"/>` : ''}
 <path class="curve" stroke="${c}" stroke-dasharray="6 6" d="${poly(A)}"/>
 ${dots(A, c, false)}${b ? dots(B, m, true) : ''}
 <text x="${left - 8}" y="${ry + 4}" text-anchor="end" class="threshold">${label(reserve)}</text>
 ${tick
   .map(
     (i) => `<g transform="translate(${x(i)} ${H - 23})">
 ${i === day ? `<rect x="-${focusW / 2}" y="-15" width="${focusW}" height="38" rx="9" fill="var(--green)" opacity="${week ? 1 : 0}"/>` : ''}
 ${week ? tickLabel(i, dayName(i, true), 0, 'weekday') + tickLabel(i, digits(Number(a.days[i].date.slice(-2))), 15, 'monthday') : tickLabel(i, pretty(a.days[i].date), 8, 'axisdate')}</g>`
   )
   .join('')}
 </svg>`
  const changed = B.findIndex((value, i) => value !== A[i])
  if (animate && changed >= 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cut = Math.max(0, W - x(Math.max(0, changed - 1)))
    el.querySelector('.alternative').animate(
      [{ clipPath: `inset(0 ${cut}px 0 0)` }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 320, easing: 'ease-out' }
    )
  }
  el.setAttribute('role', 'slider')
  el.tabIndex = 0
  el.setAttribute('aria-valuemin', 1)
  el.setAttribute('aria-valuemax', n)
  el.setAttribute('aria-valuenow', day + 1)
  el.setAttribute('aria-valuetext', text)
  el.setAttribute(
    'aria-label',
    t('Choose day with left and right arrows', 'اختر اليوم بالسهمين الأيمن والأيسر')
  )
  const nearest = (e) => {
    const offset = e.clientX - el.getBoundingClientRect().left - left
    return Math.max(0, Math.min(n - 1, Math.round((offset * (n - 1)) / (right - left))))
  }
  const tip = document.createElement('div')
  tip.className = 'tooltip'
  tip.setAttribute('aria-hidden', 'true')
  tip.dir = ar ? 'rtl' : 'ltr'
  el.append(tip)
  let hovered = -1
  const hide = () => {
    tip.hidden = true
    hovered = -1
  }
  hide()
  el.onpointerleave = hide
  el.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return
    const i = nearest(e)
    if (hovered === i) return
    hovered = i
    tip.innerHTML = `<b>${pretty(a.days[i].date, true)}</b>
      <span class="bad">◆ <bdi>${kd(A[i])}</bdi></span>
      ${b ? `<span class="good">● <bdi>${kd(B[i])}</bdi></span>` : ''}`
    tip.hidden = false
    tip.style.left = (x(i) < W / 2 ? x(i) + 12 : x(i) - tip.offsetWidth - 12) + 'px'
    tip.style.top = Math.max(0, Math.min(base - tip.offsetHeight, y(A[i]) - tip.offsetHeight / 2)) + 'px'
  }
  el.onpointerdown = (e) => {
    hide()
    el.focus({ preventScroll: true })
    el.setPointerCapture(e.pointerId)
  }
  el.onpointerup = (e) => {
    if (el.hasPointerCapture(e.pointerId)) el.selectDay(nearest(e))
  }
  el.onkeydown = (e) => {
    if (e.key === 'Escape') hide()
    const i = {
      ArrowLeft: day - 1,
      ArrowRight: day + 1,
      Home: 0,
      End: n - 1,
      PageDown: day + 7,
      PageUp: day - 7,
    }[e.key]
    if (i != null) {
      e.preventDefault()
      el.selectDay(Math.min(n - 1, Math.max(0, i)))
    }
  }
}
