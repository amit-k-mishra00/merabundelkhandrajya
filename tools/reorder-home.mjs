import fs from 'node:fs'

const path = new URL('../public/index.html', import.meta.url)
const html = fs.readFileSync(path, 'utf8')
const mainStart = html.indexOf('<main>')
const mainEnd = html.indexOf('</main>') + 7
const main = html.slice(mainStart, mainEnd)

const order = [
  'home',
  'mission-strip',
  'introduction',
  'why',
  'jagrook',
  'janmat',
  'voice',
  'muhar',
  'social-band',
  'history',
  'pledge',
  'region',
  'path',
  'song',
  'join',
  'answers'
]

function grab(id) {
  if (id === 'mission-strip') {
    const m = main.match(/<section class="mission-strip"[\s\S]*?<\/section>/)
    return m ? m[0] : null
  }
  if (id === 'social-band') {
    const m = main.match(/<section class="social-band"[\s\S]*?<\/section>/)
    return m ? m[0] : null
  }
  if (id === 'home') {
    const m = main.match(/<section class="state-hero" id="home"[\s\S]*?<\/section>/)
    return m ? m[0] : null
  }
  if (id === 'janmat') {
    const m = main.match(/<section id="janmat"[\s\S]*?<\/section>/)
    return m ? m[0] : null
  }
  const m = main.match(new RegExp('<section[^>]*id="' + id + '"[\\s\\S]*?<\\/section>', 'i'))
  return m ? m[0] : null
}

const ads = [...main.matchAll(/<aside class="sponsor[\s\S]*?<\/aside>/g)].map(x => x[0])
const chunks = []
for (const id of order) {
  const g = grab(id)
  if (g) chunks.push(g)
  else console.warn('missing', id)
}

let inner = chunks.join('\n\n')

const janmatSection = `<section id="janmat" class="section-janmat" aria-labelledby="janmat-title">
<div class="wrap">
<div class="eyebrow">जनमत · सार्वजनिक राय</div>
<h2 id="janmat-title">आपकी <em>राय</em> दर्ज करें</h2>
<p class="janmat-lead">यह चुनाव आयोग का मतदान नहीं — केवल जनराय। नतीजे सर्वर पर दर्ज होने के बाद ही दिखेंगे।</p>
<div class="janmat-feature" data-poll-widget="statehood"></div>
<a class="btn secondary janmat-more" href="janmat.html" data-i18n="allPolls">सभी सर्वे देखें →</a>
</div>
</section>`

if (!inner.includes('id="janmat"')) {
  const vi = inner.indexOf('<section id="voice"')
  if (vi >= 0) inner = inner.slice(0, vi) + janmatSection + '\n\n' + inner.slice(vi)
  else inner += '\n\n' + janmatSection
}

if (ads[0]) {
  const pi = inner.indexOf('<section id="region"')
  if (pi > 0) inner = inner.slice(0, pi) + ads[0] + '\n' + inner.slice(pi)
}
if (ads[1]) {
  const ji = inner.indexOf('<section id="answers"')
  if (ji > 0) inner = inner.slice(0, ji) + ads[1] + '\n' + inner.slice(ji)
}

const newMain = '<main>\n' + inner + '\n</main>'
const out = html.slice(0, mainStart) + newMain + html.slice(mainEnd)
fs.writeFileSync(path, out)
console.log('done')