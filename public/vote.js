'use strict'
/* IIFE: app.js already declares function notify, which would abort this file on the home page. */
;(() => {
const VOICE_KEY = 'bjp-voice-choice'
const JOIN_KEY = 'bjp-join'
const MISSED_KEY = 'bjp-missed-call'

const campaignUrl = () => location.protocol === 'file:' ? '' : location.origin + location.pathname
const campaignLine = 'अपनी माटी, अपना राज्य! मिस्ड कॉल या समर्थन करें से बुन्देलखण्ड राज्य निर्माण आंदोलन में जुड़ें।'
const campaignHash = '#BundelkhandRajya #अपनाराज्य #BundelkhandSwarajya'

function tallyLine(counts) {
  if (!counts || !counts.total) return ''
  return 'अभी ' + counts.total + ' लोगों ने समर्थन किया है।'
}

window.Prachar = {
  counts: { yes: 0, no: 0, later: 0, total: 0 },
  text() {
    const url = campaignUrl()
    return [campaignLine, tallyLine(this.counts), 'यह अभियान समर्थन है, चुनाव आयोग का मतदान नहीं।', url, campaignHash].filter(Boolean).join('\n')
  },
  caption() {
    return this.text()
  },
  whatsapp() {
    return 'https://wa.me/?text=' + encodeURIComponent(this.text())
  },
  facebook() {
    const url = campaignUrl() || 'https://bundelkhandswarajya.in/'
    return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)
  },
  twitter() {
    return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(this.text())
  },
  telegram() {
    const url = campaignUrl()
    return 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(campaignLine)
  },
  linkedin() {
    const url = campaignUrl() || 'https://bundelkhandswarajya.in/'
    return 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)
  }
}

/** Indian mobile: 10 digits starting 6–9 (optional +91 / 0). */
function normalizeIndianMobile(raw) {
  let d = String(raw || '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  if (/^[6-9]\d{9}$/.test(d)) return d
  return null
}

function formatDisplayNumber(digits) {
  if (!digits) return '—'
  return digits.replace(/(\d{5})(\d{5})/, '$1 $2')
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

if (typeof window.notify !== 'function') {
  let notifyTimer
  window.notify = function notify(message) {
    const toast = document.querySelector('.toast')
    if (!toast) return
    const target = document.querySelector('dialog[open]') || document.body
    if (toast.parentNode !== target) target.append(toast)
    toast.textContent = message
    clearTimeout(notifyTimer)
    notifyTimer = setTimeout(() => { toast.textContent = '' }, 2900)
  }
}
const notify = window.notify

let tallyTarget = 0
let tallyAnimated = false
let tallyRaf = 0

function animateTallyTo(target, { fromZero = false } = {}) {
  const el = document.getElementById('tally-total')
  if (!el) return
  const end = Math.max(0, target | 0)
  tallyTarget = end
  if (tallyRaf) cancelAnimationFrame(tallyRaf)

  if (prefersReducedMotion() || end <= 0) {
    el.textContent = String(end)
    tallyAnimated = true
    return
  }

  const startVal = fromZero ? 0 : (parseInt(el.textContent, 10) || 0)
  if (startVal === end && tallyAnimated && !fromZero) {
    el.textContent = String(end)
    return
  }

  const duration = fromZero ? Math.min(1600, 600 + end * 40) : 500
  const startTime = performance.now()
  el.textContent = String(startVal)

  function frame(now) {
    const t = Math.min(1, (now - startTime) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    el.textContent = String(Math.round(startVal + (end - startVal) * eased))
    if (t < 1) tallyRaf = requestAnimationFrame(frame)
    else {
      tallyRaf = 0
      tallyAnimated = true
      el.textContent = String(end)
    }
  }
  tallyRaf = requestAnimationFrame(frame)
}

function wireTallyCountUp() {
  const section = document.getElementById('voice')
  if (!section || tallyAnimated) {
    if (tallyTarget > 0) animateTallyTo(tallyTarget, { fromZero: true })
    return
  }
  const run = () => animateTallyTo(tallyTarget, { fromZero: true })
  if (typeof IntersectionObserver !== 'function') {
    run()
    return
  }
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return
    io.disconnect()
    run()
  }, { threshold: 0.25 })
  io.observe(section)
}

function setTally(counts, { animate = false, fromZero = false } = {}) {
  const total = (counts && (counts.total != null ? counts.total : counts.yes)) | 0
  window.Prachar.counts = {
    yes: total,
    no: (counts && counts.no) | 0,
    later: (counts && counts.later) | 0,
    total
  }
  tallyTarget = total
  const live = document.getElementById('tally-live')
  if (live) live.textContent = total ? total + ' लोगों ने समर्थन किया है' : 'वेब से भी समर्थन कर सकते हैं'

  if (animate) animateTallyTo(total, { fromZero })
  else if (!tallyAnimated) {
    const el = document.getElementById('tally-total')
    if (el) el.textContent = '0'
  } else {
    animateTallyTo(total, { fromZero: false })
  }
  refreshPracharLinks()
}

function refreshPracharLinks() {
  const wa = document.getElementById('whatsapp')
  const fb = document.getElementById('facebook')
  const tw = document.getElementById('twitter')
  const tg = document.getElementById('telegram')
  const li = document.getElementById('linkedin')
  if (wa && wa.getAttribute('data-home-share') !== '1') wa.href = window.Prachar.whatsapp()
  if (fb) fb.href = window.Prachar.facebook()
  if (tw) tw.href = window.Prachar.twitter()
  if (tg) tg.href = window.Prachar.telegram()
  if (li) li.href = window.Prachar.linkedin()
  document.querySelectorAll('[data-prachar=wa]').forEach(a => { a.href = window.Prachar.whatsapp() })
  document.querySelectorAll('[data-prachar=fb]').forEach(a => { a.href = window.Prachar.facebook() })
}

function isSupportedChoice(choice) {
  return choice === 'yes' || choice === 'support'
}

function markVoted(choice) {
  const form = document.getElementById('voice-form')
  const done = document.getElementById('voice-done')
  const spread = document.getElementById('vote-spread')
  if (form) form.hidden = true
  if (done) {
    done.hidden = false
    const yours = document.getElementById('voice-yours')
    if (yours) {
      yours.textContent = isSupportedChoice(choice)
        ? 'आपका समर्थन दर्ज हो चुका है'
        : 'आपकी प्रतिक्रिया दर्ज हो चुकी है'
    }
  }
  if (spread) spread.hidden = !isSupportedChoice(choice)
  const btn = document.getElementById('voice-support')
  if (btn) btn.setAttribute('aria-pressed', String(isSupportedChoice(choice)))
}

function focusMobileField(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.classList.add('voice-field-error')
  el.focus()
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

async function loadTally() {
  try {
    const res = await fetch('/api/vote', { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('vote')
    const data = await res.json()
    setTally(data, { animate: false })
    wireTallyCountUp()
    const saved = localStorage.getItem(VOICE_KEY)
    if (saved) markVoted(saved)
    else if (data.already && data.yours) {
      localStorage.setItem(VOICE_KEY, data.yours)
      markVoted(data.yours)
    }
  } catch {
    const saved = localStorage.getItem(VOICE_KEY)
    if (saved) markVoted(saved)
    const live = document.getElementById('tally-live')
    if (live && !window.Prachar.counts.total) live.textContent = 'गिनती बाद में जुड़ जाएगी'
  }
}

async function castSupport() {
  if (localStorage.getItem(VOICE_KEY)) {
    markVoted(localStorage.getItem(VOICE_KEY))
    notify('इस ब्राउज़र से समर्थन पहले दर्ज हो चुका है')
    return
  }
  const mobileEl = document.getElementById('voice-mobile')
  const mobile = normalizeIndianMobile(mobileEl?.value || '')
  if (!mobile) {
    notify('पहले अपना 10 अंकों का मोबाइल लिखें, फिर समर्थन करें')
    focusMobileField('voice-mobile')
    return
  }
  if (mobileEl) mobileEl.classList.remove('voice-field-error')
  const name = (document.getElementById('voice-name') || {}).value || ''
  const district = (document.getElementById('voice-district') || {}).value || ''
  try {
    const res = await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ choice: 'yes', mobile, name: String(name).trim(), district })
    })
    const data = await res.json()
    if (data.error === 'mobile') {
      notify('मोबाइल सही नहीं — 10 अंक, 6–9 से शुरू')
      focusMobileField('voice-mobile')
      return
    }
    if (data.total != null || data.yes != null) setTally(data, { animate: true, fromZero: false })
    const picked = data.yours || 'yes'
    localStorage.setItem(VOICE_KEY, picked)
    markVoted(picked)
    if (data.already) notify('इस डिवाइस से समर्थन पहले आ चुका है')
    else notify('समर्थन दर्ज। अब बाँटें')
  } catch {
    notify('नेटवर्क त्रुटि — मोबाइल के साथ फिर कोशिश करें')
  }
}

function campaignMissedCallNumber() {
  const media = window.partyMedia || {}
  const raw = window.SUPPORT_MISSED_CALL_NUMBER
    || media.SUPPORT_MISSED_CALL_NUMBER
    || media.missedCallNumber
    || ''
  return normalizeIndianMobile(raw) || String(raw || '').replace(/\D/g, '')
}

function wireMissedCall() {
  const digits = campaignMissedCallNumber()
  const display = document.getElementById('missed-call-display')
  const tel = document.getElementById('missed-call-tel')
  const copyBtn = document.getElementById('missed-call-copy')
  const form = document.getElementById('missed-call-form')
  const done = document.getElementById('missed-call-done')

  if (display) display.textContent = digits ? formatDisplayNumber(digits) : 'नंबर settings.js में सेट करें'
  if (tel) {
    if (digits) {
      tel.href = 'tel:+91' + digits
      tel.setAttribute('aria-label', 'मिस्ड कॉल करें ' + digits)
    } else {
      tel.href = '#missed-call'
      tel.addEventListener('click', e => {
        e.preventDefault()
        notify('पहले public/settings.js में missedCallNumber सेट करें')
      })
    }
  }
  copyBtn?.addEventListener('click', async () => {
    if (!digits) {
      notify('अभियान नंबर अभी सेट नहीं है')
      return
    }
    try {
      await navigator.clipboard.writeText(digits)
      notify('नंबर कॉपी हो गया — मिस्ड कॉल दें')
    } catch {
      if (typeof copy === 'function') copy(digits)
      else notify(digits)
    }
  })

  if (localStorage.getItem(MISSED_KEY)) {
    if (form) form.hidden = true
    if (done) done.hidden = false
  }

  form?.addEventListener('submit', async e => {
    e.preventDefault()
    if (localStorage.getItem(MISSED_KEY)) {
      if (form) form.hidden = true
      if (done) done.hidden = false
      notify('इस ब्राउज़र से मिस्ड कॉल समर्थन पहले दर्ज है')
      return
    }
    const phoneEl = document.getElementById('missed-call-phone')
    const phone = normalizeIndianMobile(phoneEl?.value || '')
    if (!phone) {
      notify('जिस नंबर से कॉल की, वही 10 अंक लिखें (6–9 से शुरू)')
      focusMobileField('missed-call-phone')
      return
    }
    phoneEl?.classList.remove('voice-field-error')
    const name = String((document.getElementById('missed-call-name') || {}).value || '').trim()
    try {
      const res = await fetch('/api/missed-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, source: 'missed-call' })
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        notify(data.message || 'नंबर सही नहीं — दोबारा लिखें')
        focusMobileField('missed-call-phone')
        return
      }
      localStorage.setItem(MISSED_KEY, phone.slice(-4))
      if (form) form.hidden = true
      if (done) done.hidden = false
      notify(data.already ? 'यह नंबर पहले जुड़ चुका है' : 'मिस्ड कॉल समर्थन दर्ज — धन्यवाद')
    } catch {
      notify('नेटवर्क त्रुटि — बाद में फिर कोशिश करें')
    }
  })
}

function fillDistrictSelect(select) {
  if (!select || select.options.length > 1) return
  const source = document.getElementById('district')
  if (!source) return
  Array.from(source.querySelectorAll('optgroup')).forEach(g => select.append(g.cloneNode(true)))
}

async function joinMovement(e) {
  e.preventDefault()
  const name = document.getElementById('join-name').value.trim()
  const district = document.getElementById('join-district').value
  const role = document.getElementById('join-role').value
  const contact = document.getElementById('join-contact').value.trim()
  if (!name) return
  const row = { kind: 'legacy', name, district, role, contact }
  const btn = e.target.querySelector('[type=submit]')
  if (btn) btn.disabled = true
  try {
    const res = await fetch('/api/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row)
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) {
      notify('दर्ज नहीं हो सका — फिर कोशिश करें')
      if (btn) btn.disabled = false
      return
    }
    try {
      const prev = JSON.parse(localStorage.getItem(JOIN_KEY) || '[]')
      prev.push({ ...row, at: new Date().toISOString() })
      localStorage.setItem(JOIN_KEY, JSON.stringify(prev))
    } catch {}
    document.getElementById('join-form').hidden = true
    document.getElementById('join-done').hidden = false
    notify('आप जुड़ गए। प्रचार शुरू करें')
  } catch {
    notify('नेटवर्क त्रुटि — बाद में फिर कोशिश करें')
    if (btn) btn.disabled = false
  }
}

async function openInstagramPrachar() {
  const caption = window.Prachar.caption()
  try { await navigator.clipboard.writeText(caption) } catch { copy(caption) }
  const poster = document.getElementById('poster')
  if (poster?.showModal) {
    poster.showModal()
    document.getElementById('district')?.dispatchEvent(new Event('change'))
  }
  notify('कैप्शन कॉपी हुआ। पोस्टर डाउनलोड कर स्टोरी पर डालें')
  const file = await posterFile()
  if (file && navigator.share && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: caption, title: 'बुन्देलखण्ड राज्य निर्माण' }) } catch {}
  }
}

async function posterFile() {
  const img = document.getElementById('preview')
  if (!img?.src) return null
  try {
    const res = await fetch(img.src)
    const blob = await res.blob()
    return new File([blob], 'bundelkhand-rajya.jpg', { type: blob.type || 'image/jpeg' })
  } catch {
    return null
  }
}

const POLL_KEY = id => 'bjp-poll-' + id
const POLL_SCOPE_KEY = 'bjp-poll-scope'

const POLL_DISCLAIMER = {
  hi: 'यह जनमत सर्वेक्षण केवल सार्वजनिक राय जानने के उद्देश्य से है। यह आधिकारिक चुनावी मतदान नहीं है।',
  en: 'This is a public opinion survey only. It is not an official election vote.'
}

const POLL_CATALOG = {
  statehood: {
    id: 'statehood',
    category: 'featured',
    status: 'open',
    closesAt: '2027-12-31T23:59:59.000Z',
    question: {
      hi: 'क्या आप बुंदेलखंड राज्य निर्माण के पक्ष में हैं?',
      en: 'Do you support the formation of Bundelkhand state?'
    },
    options: [
      { id: 'yes', hi: 'हाँ — राज्य निर्माण का समर्थन', en: 'Yes — I support statehood' },
      { id: 'no', hi: 'नहीं', en: 'No' },
      { id: 'later', hi: 'कोई टिप्पणी नहीं', en: 'No comment' }
    ]
  },
  development: {
    id: 'development',
    category: 'development',
    status: 'open',
    closesAt: '2027-06-30T23:59:59.000Z',
    question: {
      hi: 'बुंदेलखंड के विकास में आपकी सबसे बड़ी प्राथमिकता क्या है?',
      en: 'What is your top development priority for Bundelkhand?'
    },
    options: [
      { id: 'water', hi: 'पानी और सिंचाई', en: 'Water and irrigation' },
      { id: 'jobs', hi: 'रोज़गार और पलायन रोकथाम', en: 'Jobs and stopping migration' },
      { id: 'roads', hi: 'सड़क और बुनियादी ढाँचा', en: 'Roads and infrastructure' },
      { id: 'health', hi: 'शिक्षा और स्वास्थ्य', en: 'Education and health' }
    ]
  },
  local: {
    id: 'local',
    category: 'local',
    status: 'open',
    closesAt: '2027-03-31T23:59:59.000Z',
    question: {
      hi: 'आपके गाँव/शहर में सबसे जरूरी सुधार कौन सा है?',
      en: 'Which local improvement is most needed in your area?'
    },
    options: [
      { id: 'drinking', hi: 'पेयजल', en: 'Drinking water' },
      { id: 'clinic', hi: 'स्वास्थ्य केंद्र', en: 'Health centre' },
      { id: 'school', hi: 'स्कूल / कॉलेज', en: 'School / college' },
      { id: 'market', hi: 'बाज़ार और आजीविका', en: 'Markets and livelihoods' }
    ]
  },
  archive_awareness: {
    id: 'archive_awareness',
    category: 'previous',
    status: 'closed',
    closesAt: '2025-12-31T23:59:59.000Z',
    question: {
      hi: 'क्या आपने बुंदेलखंड राज्य निर्माण अभियान के बारे में पहले सुना था?',
      en: 'Had you heard about the Bundelkhand statehood campaign before?'
    },
    options: [
      { id: 'yes', hi: 'हाँ', en: 'Yes' },
      { id: 'no', hi: 'नहीं', en: 'No' },
      { id: 'partial', hi: 'कुछ जानकारी थी', en: 'Some information' }
    ]
  }
}

function uiLang() {
  const l = document.documentElement.lang
  return l === 'en' ? 'en' : 'hi'
}

function pickText(obj, lang) {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.hi || obj.en || ''
}

function pollStorageKey(pollId) {
  return POLL_KEY(pollId)
}

function pollStatus(meta) {
  if (!meta) return 'closed'
  if (meta.status === 'closed') return 'closed'
  if (meta.closesAt && Date.now() > Date.parse(meta.closesAt)) return 'closed'
  return 'open'
}

function localPoll(pollId) {
  const meta = POLL_CATALOG[pollId]
  if (!meta) return null
  return {
    id: meta.id,
    category: meta.category,
    status: pollStatus(meta),
    closesAt: meta.closesAt || null,
    question: meta.question,
    options: meta.options,
    counts: {},
    total: 0,
    shared: false,
    disclaimer: POLL_DISCLAIMER
  }
}

function localPollList() {
  return {
    polls: Object.keys(POLL_CATALOG).map(localPoll),
    shared: false,
    disclaimer: POLL_DISCLAIMER
  }
}

async function readJsonResponse(res) {
  const type = String(res.headers.get('content-type') || '')
  if (!type.includes('application/json')) throw new Error('not-json')
  return res.json()
}

async function fetchSharedPoll(pollId) {
  const res = await fetch('/api/vote?poll=' + encodeURIComponent(pollId), { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('poll')
  const poll = await readJsonResponse(res)
  if (!poll || poll.id !== pollId) throw new Error('poll')
  poll.shared = true
  return poll
}

async function fetchSharedList() {
  const res = await fetch('/api/vote?list=1', { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('list')
  const data = await readJsonResponse(res)
  if (!data || !Array.isArray(data.polls)) throw new Error('list')
  data.shared = true
  data.polls = data.polls.map(p => ({ ...p, shared: true }))
  return data
}

function optionLabel(poll, choice, lang) {
  const opt = (poll.options || []).find(o => o.id === choice)
  return opt ? pickText(opt, lang) : choice
}

function renderPollBars(poll, container) {
  const lang = uiLang()
  const total = poll.total | 0
  container.replaceChildren()

  const head = document.createElement('div')
  head.className = 'poll-dash-head'
  const status = document.createElement('span')
  status.className = 'poll-status' + (poll.status === 'closed' ? ' is-closed' : '')
  status.textContent = poll.status === 'closed'
    ? (lang === 'en' ? 'Closed' : 'बंद')
    : (lang === 'en' ? 'Open' : 'चालू')
  const totalEl = document.createElement('span')
  totalEl.textContent = (lang === 'en' ? 'Recorded responses: ' : 'दर्ज प्रतिक्रियाएँ: ') + total
  head.append(status, totalEl)
  container.append(head)

  if (!total) {
    const empty = document.createElement('p')
    empty.className = 'poll-empty-count'
    empty.textContent = lang === 'en'
      ? 'No shared responses have been recorded yet.'
      : 'अभी कोई साझा प्रतिक्रिया दर्ज नहीं हुई है।'
    container.append(empty)
    return
  }

  poll.options.forEach(opt => {
    const n = (poll.counts && poll.counts[opt.id]) | 0
    const pct = total ? Math.round((n / total) * 100) : 0
    const fillClass = opt.id === 'yes' ? 'is-yes' : opt.id === 'no' ? 'is-no' : 'is-later'
    const row = document.createElement('div')
    row.className = 'poll-bar-row'
    const label = document.createElement('span')
    label.innerHTML = pickText(opt, lang) + ' · <strong>' + n + '</strong> (' + pct + '%)'
    const track = document.createElement('div')
    track.className = 'poll-bar-track'
    track.setAttribute('aria-hidden', 'true')
    const fill = document.createElement('div')
    fill.className = 'poll-bar-fill ' + fillClass
    fill.style.width = pct + '%'
    track.append(fill)
    row.append(label, track)
    container.append(row)
  })
}

function appendCountNote(el, poll, lang) {
  const note = document.createElement('p')
  note.className = 'poll-count-note'
  if (poll.shared) {
    note.textContent = lang === 'en'
      ? 'These totals come from votes saved on this server.'
      : 'यह गिनती इसी सर्वर पर दर्ज वोटों से है।'
  } else {
    note.textContent = lang === 'en'
      ? 'Your choice is saved in this browser. A shared public total is not available on this published site.'
      : 'आपकी राय इस ब्राउज़र में दर्ज है। इस प्रकाशित साइट पर साझा सार्वजनिक गिनती उपलब्ध नहीं है।'
  }
  el.append(note)
}

function renderPollWidget(el, poll, { compact = false } = {}) {
  const lang = uiLang()
  const pollId = poll.id
  const saved = localStorage.getItem(pollStorageKey(pollId))
  const closed = poll.status === 'closed'
  const isStatehood = pollId === 'statehood'

  el.classList.add('poll-widget')
  el.replaceChildren()

  const q = document.createElement('h3')
  q.textContent = pickText(poll.question, lang)
  el.append(q)

  if (!saved && !closed) {
    const frame = document.createElement('p')
    frame.className = 'poll-frame'
    frame.textContent = lang === 'en'
      ? 'Choose one option, then record your opinion. This is not an Election Commission vote.'
      : 'एक विकल्प चुनें, फिर राय दर्ज करें। यह चुनाव आयोग का मतदान नहीं है।'
    el.append(frame)
  }

  const countsBox = document.createElement('div')
  countsBox.className = 'poll-counts'
  if (poll.shared) renderPollBars(poll, countsBox)

  if (saved || closed) {
    const done = document.createElement('div')
    done.className = 'poll-done'
    const doneTitle = document.createElement('p')
    doneTitle.className = 'poll-done-msg' + (saved === 'yes' && isStatehood ? ' poll-done-support' : '')
    if (closed && !saved) {
      doneTitle.textContent = lang === 'en' ? 'This poll is closed.' : 'यह सर्वे बंद है।'
    } else if (saved) {
      doneTitle.textContent = lang === 'en' ? 'Your opinion is recorded.' : 'आपकी राय दर्ज हो चुकी है।'
    } else {
      doneTitle.textContent = lang === 'en' ? 'This poll is closed.' : 'यह सर्वे बंद है।'
    }
    done.append(doneTitle)
    if (saved) {
      const yours = document.createElement('p')
      yours.className = 'poll-yours'
      yours.textContent = (lang === 'en' ? 'Your choice: ' : 'आपका विकल्प: ') + optionLabel(poll, saved, lang)
      done.append(yours)
    }
    el.append(done)
    if (poll.shared) el.append(countsBox)
    appendCountNote(el, poll, lang)
    return
  }

  const form = document.createElement('form')
  form.className = 'poll-form'
  form.noValidate = true

  const opts = document.createElement('div')
  opts.className = 'poll-options'
  opts.setAttribute('role', 'group')
  opts.setAttribute('aria-label', lang === 'en' ? 'Your opinion' : 'आपकी राय')
  let picked = ''
  poll.options.forEach(opt => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'poll-opt' + (opt.id === 'yes' ? ' poll-opt-yes' : opt.id === 'no' ? ' poll-opt-no' : ' poll-opt-later')
    btn.dataset.choice = opt.id
    btn.setAttribute('aria-pressed', 'false')
    const mark = document.createElement('span')
    mark.className = 'poll-opt-mark'
    mark.setAttribute('aria-hidden', 'true')
    const text = document.createElement('span')
    text.textContent = pickText(opt, lang)
    btn.append(mark, text)
    btn.addEventListener('click', () => {
      picked = opt.id
      opts.querySelectorAll('.poll-opt').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      const hint = form.querySelector('.poll-choice-hint')
      if (hint) {
        hint.textContent = lang === 'en'
          ? 'Selected: ' + pickText(opt, lang) + '. Press Record to save.'
          : 'चयन: ' + pickText(opt, lang) + '। दर्ज करने के लिए बटन दबाएँ।'
      }
    })
    opts.append(btn)
  })
  form.append(opts)

  const choiceHint = document.createElement('p')
  choiceHint.className = 'poll-choice-hint'
  choiceHint.textContent = lang === 'en'
    ? 'Select one option, then record your opinion.'
    : 'एक विकल्प चुनें, फिर राय दर्ज करें।'
  form.append(choiceHint)

  const meta = document.createElement('div')
  meta.className = 'poll-meta'
  const nameLabel = document.createElement('label')
  nameLabel.innerHTML = (lang === 'en' ? 'Name' : 'नाम') + ' <small>' + (lang === 'en' ? 'optional' : 'वैकल्पिक') + '</small>'
  const nameInput = document.createElement('input')
  nameInput.type = 'text'
  nameInput.className = 'poll-name'
  nameInput.maxLength = 60
  nameInput.autocomplete = 'name'
  nameLabel.append(nameInput)
  meta.append(nameLabel)

  const mobileLabel = document.createElement('label')
  mobileLabel.innerHTML = (lang === 'en' ? 'Mobile number' : 'मोबाइल नंबर') + ' <small>' + (lang === 'en' ? 'optional' : 'वैकल्पिक') + '</small>'
  const mobileInput = document.createElement('input')
  mobileInput.type = 'tel'
  mobileInput.className = 'poll-mobile'
  mobileInput.inputMode = 'numeric'
  mobileInput.autocomplete = 'tel'
  mobileInput.maxLength = 14
  mobileInput.placeholder = lang === 'en' ? '10 digits, starting 6–9' : '10 अंक · 6–9 से शुरू'
  mobileLabel.append(mobileInput)
  meta.append(mobileLabel)
  form.append(meta)

  const submit = document.createElement('button')
  submit.type = 'submit'
  submit.className = 'btn poll-submit'
  submit.textContent = lang === 'en' ? 'Record my opinion' : 'राय दर्ज करें'
  form.append(submit)

  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (!picked) {
      notify(lang === 'en' ? 'Choose one option first' : 'पहले एक विकल्प चुनें')
      return
    }
    const rawMobile = String(form.querySelector('.poll-mobile')?.value || '').trim()
    const mobile = rawMobile ? normalizeIndianMobile(rawMobile) : ''
    if (rawMobile && !mobile) {
      notify(lang === 'en' ? 'Enter a valid 10-digit mobile, or leave it blank' : 'सही 10 अंकों का मोबाइल लिखें, या खाली छोड़ दें')
      form.querySelector('.poll-mobile')?.focus()
      return
    }
    const name = String(form.querySelector('.poll-name')?.value || '').trim()
    submit.disabled = true
    try {
      let data = null
      let shared = false
      try {
        const res = await fetch('/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ pollId, choice: picked, mobile: mobile || undefined, name })
        })
        data = await readJsonResponse(res)
        if (data.error === 'mobile') {
          notify(lang === 'en' ? 'Invalid mobile' : 'मोबाइल सही नहीं')
          submit.disabled = false
          return
        }
        if (data.error === 'closed') {
          notify(lang === 'en' ? 'Poll closed' : 'सर्वे बंद')
          renderPollWidget(el, { ...(data.poll || poll), shared: true }, { compact })
          return
        }
        if (!data.id) throw new Error('vote')
        shared = true
      } catch {
        const local = localPoll(pollId) || poll
        if (local.status === 'closed') {
          notify(lang === 'en' ? 'Poll closed' : 'सर्वे बंद')
          renderPollWidget(el, local, { compact })
          return
        }
        data = { ...local, yours: picked, already: false, shared: false }
        shared = false
      }

      const yours = data.yours || picked
      localStorage.setItem(pollStorageKey(pollId), yours)
      localStorage.setItem(POLL_SCOPE_KEY, shared ? 'shared' : 'local')
      try {
        if (mobile) localStorage.setItem('bjp-supporter-mobile', mobile)
        if (name) localStorage.setItem('bjp-supporter-name', name)
      } catch { /* ignore */ }
      notify(data.already
        ? (lang === 'en' ? 'Already recorded' : 'पहले दर्ज हो चुका है')
        : (lang === 'en' ? 'Opinion recorded' : 'राय दर्ज — धन्यवाद'))
      renderPollWidget(el, { ...data, shared }, { compact })
      if (typeof loadTally === 'function' && isStatehood && shared) loadTally()
    } catch {
      notify(lang === 'en' ? 'Could not record the opinion' : 'राय दर्ज नहीं हो सकी')
      submit.disabled = false
    }
  })

  el.append(form)
  if (poll.shared) el.append(countsBox)
  else appendCountNote(el, poll, lang)
}

async function loadPollInto(el) {
  const pollId = el.getAttribute('data-poll-widget')
  if (!pollId) return
  const compact = el.closest('.janmat-feature') != null
  try {
    const poll = await fetchSharedPoll(pollId)
    renderPollWidget(el, poll, { compact })
  } catch {
    const poll = localPoll(pollId)
    if (!poll) {
      el.textContent = uiLang() === 'en' ? 'Poll unavailable' : 'सर्वे अभी उपलब्ध नहीं है'
      return
    }
    renderPollWidget(el, poll, { compact })
  }
}

function wirePollWidgets() {
  document.querySelectorAll('[data-poll-widget]').forEach(el => loadPollInto(el))
}

function renderPollList(root, data) {
  const lang = uiLang()
  const groups = [
    { key: 'featured', title: lang === 'en' ? 'Featured poll' : 'मुख्य सर्वे' },
    { key: 'development', title: lang === 'en' ? 'Development priorities' : 'विकास प्राथमिकताएँ' },
    { key: 'local', title: lang === 'en' ? 'Local issues' : 'स्थानीय मुद्दे' },
    { key: 'previous', title: lang === 'en' ? 'Previous polls' : 'पिछले सर्वे' }
  ]
  root.replaceChildren()
  const scope = document.createElement('p')
  scope.className = 'janmat-scope-note'
  scope.textContent = data.shared
    ? (lang === 'en'
      ? 'Shared totals below are counted from votes saved on this server.'
      : 'नीचे की साझा गिनती इसी सर्वर पर दर्ज वोटों से है।')
    : (lang === 'en'
      ? 'You can record your opinion here. A shared public total cannot be stored on this published site, so no totals are shown.'
      : 'आप यहाँ अपनी राय दर्ज कर सकते हैं। इस प्रकाशित साइट पर साझा सार्वजनिक गिनती नहीं रखी जा सकती, इसलिए कोई कुल आँकड़ा नहीं दिखाया गया है।')
  root.append(scope)

  groups.forEach(g => {
    const polls = (data.polls || []).filter(p => {
      if (g.key === 'previous') return p.status === 'closed' || p.category === 'previous'
      return p.category === g.key
    })
    if (!polls.length) return
    const sec = document.createElement('section')
    sec.className = 'janmat-group'
    const heading = document.createElement('h2')
    heading.textContent = g.title
    sec.append(heading)
    const grid = document.createElement('div')
    grid.className = 'janmat-grid' + (polls.length === 1 ? ' is-single' : '')
    polls.forEach(p => {
      const card = document.createElement('article')
      card.className = 'janmat-card'
      card.id = 'poll-' + p.id
      const widget = document.createElement('div')
      widget.setAttribute('data-poll-widget', p.id)
      card.append(widget)
      grid.append(card)
      renderPollWidget(widget, p, { compact: false })
    })
    sec.append(grid)
    root.append(sec)
  })
  restoreHashTarget()
}

async function loadPollListPage() {
  const root = document.getElementById('janmat-polls')
  if (!root) return
  try {
    const data = await fetchSharedList()
    renderPollList(root, data)
  } catch {
    renderPollList(root, localPollList())
  }
}

function restoreHashTarget() {
  const id = decodeURIComponent((location.hash || '').replace(/^#/, ''))
  if (!id) return
  document.getElementById(id)?.scrollIntoView({ block: 'start' })
}

function wireVoice() {
  fillDistrictSelect(document.getElementById('voice-district'))
  fillDistrictSelect(document.getElementById('join-district'))
  document.getElementById('voice-support')?.addEventListener('click', castSupport)
  document.getElementById('join-form')?.addEventListener('submit', joinMovement)
  document.getElementById('copy-caption')?.addEventListener('click', () => copy(window.Prachar.caption()))
  document.getElementById('instagram')?.addEventListener('click', openInstagramPrachar)
  document.querySelectorAll('[data-prachar=ig]').forEach(btn => btn.addEventListener('click', openInstagramPrachar))
  wireMissedCall()
  loadTally()
  refreshPracharLinks()
  wirePollWidgets()
  loadPollListPage()
}

document.addEventListener('bjp-lang-change', () => {
  document.querySelectorAll('[data-poll-widget]').forEach(el => loadPollInto(el))
})

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireVoice)
else wireVoice()
})()
