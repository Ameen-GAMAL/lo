import { decimal, dateAt, normalize } from './core.js'
export let ar = false
export function language(a) {
  ar = a
  document.documentElement.lang = a ? 'ar' : 'en'
  document.documentElement.dir = a ? 'rtl' : 'ltr'
}
export const t = (en, arabic) => (ar ? arabic : en)
export const esc = (s) =>
  normalize(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const digits = normalize
export const number = (n) => digits(decimal(n).replace('-', '−'))
export const kd = (n) => t('KD ' + number(n), number(n) + ' د.ك')
function groupedNumber(n) {
  const [whole, frac] = number(n).split('.')
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (frac ? '.' + frac : '')
}
export function groupedKD(n) {
  const amount = groupedNumber(n)
  return t('KD ' + amount, amount + ' د.ك')
}
export const groupedCash = (n) =>
  ar
    ? `<bdi dir="rtl"><bdi dir="ltr">${groupedNumber(n)}</bdi> د.ك</bdi>`
    : `<bdi dir="ltr">${groupedKD(n)}</bdi>`
export const cash = (n) =>
  ar
    ? '<bdi dir="rtl"><bdi dir="ltr">' + number(n) + '</bdi> د.ك</bdi>'
    : '<bdi dir="ltr">' + kd(n) + '</bdi>'
export const dayName = (i, short = false) =>
  new Intl.DateTimeFormat(t('en-GB', 'ar-KW-u-nu-latn'), {
    weekday: short && !ar ? 'short' : 'long',
    timeZone: 'UTC',
  }).format(new Date(dateAt(i)))
export function pretty(date, long = false) {
  return new Intl.DateTimeFormat(t('en-GB', 'ar-KW-u-nu-latn'), {
    day: 'numeric',
    month: long ? 'long' : 'short',
    year: long ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(new Date(date))
}
export const when = (i) => pretty(dateAt(i))
const icons = {
  headphones:
    'M3 15v-3a9 9 0 0 1 18 0v3M3 14a2 2 0 0 1 2-2h3v9H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-3v9h3a2 2 0 0 0 2-2z',
  laptop: 'M4 16V6q0-1 1-1h14q1 0 1 1v10zM4 16l-2 3h20l-2-3',
  trip: 'M4 8q0-2 2-2h12q2 0 2 2v10q0 2-2 2H6q-2 0-2-2zM9 6V3h6v3M8 6v14m8-14v14M7 20v1m10-1v1',
  flow: 'M3 20V15M8 20V12M13 20V15M18 20V9M2 11l6-5 5 4 8-8M15 2h6v6',
  card: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-3 6-6 3 3-6z',
  diagonal: 'M6 18 18 6M7 6h11v11',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  protect: 'M12 2c3 2 6 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3ZM8 12l3 3 5-6',
  tick: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
  reset: 'M4 10a8.5 8.5 0 1 1 1 7M3 4v6h6',
  twin: 'M12 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2',
  time: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
  bank: 'M2 8l10-5 10 5v1H2zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
  plus: 'M5 12h14M12 5v14',
  down: 'm6 9 6 6 6-6',
  next: 'm9 5 7 7-7 7',
  prev: 'm15 5-7 7 7 7',
  close: 'M6 6l12 12M6 18 18 6',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18',
  sliders:
    'M3 7h10m4 0h4M3 17h4m4 0h10M13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  undo: 'M4 10h11a6 6 0 0 1 0 12h-4M9 5l-5 5 5 5',
  wallet: 'M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v14a2 2 0 0 0 2 2h15v-5M21 10h-5a2 2 0 0 0 0 5h5z',
  users:
    'M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M2 21v-2a5 5 0 0 1 5-4h4a5 5 0 0 1 5 4v2m0-17a4 4 0 0 1 0 8m2 3a5 5 0 0 1 4 5v1',
  house: 'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4',
  chart: 'M3 18l6-7 4 3 8-10m-5 0h5v5',
  check: 'm5 12 5 5 9-10',
  shield: 'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6zM8 12l3 3 5-6',
  alert: 'M12 8v5m0 3v.1M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0',
  message: 'M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 1-2zM7 9h10M7 13h6',
  spark: 'M10 3c0 7-2 9-8 10 6 1 8 3 8 9 1-6 3-8 9-9-6-1-8-3-9-10M19 2v6m-3-3h6',
  copy: 'M9 8h12v13H9zM5 16H3V3h12v2',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1M11 18h2',
  file: 'M14 2H5v20h14V7zM14 2v6h5M9 12h6M9 16h6',
  download: 'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
  offline: 'M3 3l18 18M2 8l2-1m4-2q8-2 14 3M5 12q2-2 4-2m5 0q3 0 5 2M8 16q4-3 8 0M12 20h.1',
  bulb: 'M9 21h6M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8z',
  expand: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
}
export function icon(k) {
  return k
    ? `<svg class="icon ${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
    : ''
}
export const btn = (id, label, ic = '', cls = '', attrs = '') =>
  `<button type="button" data-act="${id}" class="${cls}" ${attrs}>${icon(ic)}${label}</button>`
export const ico = (id, label, ic, cls = '') =>
  btn(id, '', ic, 'square ' + cls, `aria-label="${esc(label)}" title="${esc(label)}"`)
export const pressed = (b) => 'aria-pressed="' + b + '"'
