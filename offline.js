// Optional distribution build. Running the app or financial tests needs no packages.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import './samples.js'
const read = (name) => readFileSync('public/' + name)
const uri = (name, mime) => 'data:' + mime + ';base64,' + read(name).toString('base64')
let html = read('index.html').toString()
let css = read('style.css')
  .toString()
  .replace(/url\(([^)]+)\)/g, (_, src) => {
    const file = src.replace(/['"]/g, '')
    return 'url("' + uri(file, file.endsWith('.svg') ? 'image/svg+xml' : 'font/woff2') + '")'
  })
const js = (
  await build({
    entryPoints: ['public/app.js'],
    write: false,
    bundle: true,
    format: 'iife',
    minify: true,
    target: 'es2022',
    charset: 'utf8',
  })
).outputFiles[0].text
html = html
  .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="' + uri('mark.svg', 'image/svg+xml') + '">')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/[ \t]*<script[^>]*><\/script>/, '')
  .replace(
    '<head>',
    `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">`
  )
  .replace('</body>', () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script></body>')
html = html.replace(
  '<head>',
  () =>
    '<head><meta name="mariam" content="' +
    uri('samples/mariam.csv', 'text/csv') +
    '"><meta name="faisal" content="' +
    uri('samples/faisal.csv', 'text/csv') +
    '">'
)
html +=
  '\n<!-- Embedded font licenses\n' +
  ['inter', 'noto-sans-arabic']
    .map((id) =>
      read('fonts/' + id + '-LICENSE.txt')
        .toString()
        .replaceAll('--', '—')
    )
    .join('\n') +
  '\n-->\n'
mkdirSync('dist', { recursive: true })
writeFileSync('dist/LO-offline.html', html)
