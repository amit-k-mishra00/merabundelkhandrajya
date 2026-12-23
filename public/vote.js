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
  if (wa) wa.href = window.Prachar.whatsapp()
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

function renderPollBars(poll, container) {
  const lang = uiLang()
  const total = poll.total | 0
  container.replaceChildren()

  const stats = document.createElement('div')
  stats.className = 'poll-stats-row'
  const yesN = (poll.counts && poll.counts.yes) | 0
  const noN = (poll.counts && poll.counts.no) | 0
  const laterN = ((poll.counts && (poll.counts.later || poll.counts.abstain)) | 0)
  ;[
    [lang === 'en' ? 'Yes' : 'हाँ', yesN],
    [lang === 'en' ? 'No' : 'नहीं', noN],
    [lang === 'en' ? 'No comment' : 'कोई टिप्पणी नहीं', laterN]
  ].forEach(([label, n]) => {
    const cell = document.createElement('div')
    cell.className = 'poll-stat'
    cell.innerHTML = '<strong>' + (total ? Math.round((n / total) * 100) : 0) + '%</strong><span>' + label + ' · ' + n + '</span>'
    stats.append(cell)
  })
  if (total) container.append(stats)

  const head = document.createElement('div')
  head.className = 'poll-dash-head'
  const status = document.createElement('span')
  status.className = 'poll-status' + (poll.status === 'closed' ? ' is-closed' : '')
  status.textContent = poll.status === 'closed'
    ? (lang === 'en' ? 'Closed' : 'बंद')
    : (lang === 'en' ? 'Ongoing' : 'चालू')
  const totalEl = document.createElement('span')
  totalEl.textContent = (lang === 'en' ? 'Responses: ' : 'प्रतिक्रियाएँ: ') + total
  head.append(status, totalEl)
  container.append(head)

  poll.options.forEach(opt => {
    const n = (poll.counts && poll.counts[opt.id]) | 0
    const pct = total ? Math.round((n / total) * 100) : 0
    const fillClass = opt.id === 'yes' ? 'is-yes' : opt.id === 'no' ? 'is-no' : 'is-later'
    const row = document.createElement('div')
    row.className = 'poll-bar-row'
    row.innerHTML =
      '<span>' + pickText(opt, lang) + ' · <strong>' + n + '</strong> (' + pct + '%)</span>' +
      '<div class="poll-bar-track" aria-hidden="true"><div class="poll-bar-fill ' + fillClass + '" style="width:' + pct + '%"></div></div>'
    container.append(row)
  })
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

  if (isStatehood) {
    const frame = document.createElement('p')
    frame.className = 'poll-frame'
    frame.textContent = lang === 'en'
      ? 'Click Yes / No / No comment — button click shows your stand on the aandolan (not voice).'
      : 'Yes / No / No comment बटन पर क्लिक करें — क्लिक से आंदोलन पर अपनी राय दर्ज होती है (आवाज़ रिकॉर्डिंग नहीं)।'
    el.append(frame)
  }

  if (poll.disclaimer) {
    const d = document.createElement('p')
    d.className = 'poll-disclaimer'
    d.textContent = pickText(poll.disclaimer, lang)
    el.append(d)
  }

  const countsBox = document.createElement('div')
  countsBox.className = 'poll-counts'
  countsBox.hidden = !poll.total
  renderPollBars(poll, countsBox)

  if (saved || closed) {
    const done = document.createElement('p')
    done.className = 'poll-done-msg' + (saved === 'yes' && isStatehood ? ' poll-done-support' : '')
    if (closed) {
      done.textContent = lang === 'en' ? 'This poll is closed.' : 'यह सर्वे बंद है।'
    } else if (saved === 'yes' && isStatehood) {
      done.textContent = lang === 'en'
        ? 'Thank you — your support for Bundelkhand Swarajya aandolan is recorded.'
        : 'धन्यवाद — बुंदेलखण्ड स्वराज्य आंदोलन में आपका समर्थन दर्ज हो गया।'
    } else if (saved === 'no') {
      done.textContent = lang === 'en' ? 'Your “No” response is recorded.' : 'आपका “No” विकल्प दर्ज हो गया।'
    } else if (saved === 'later') {
      done.textContent = lang === 'en' ? '“No comment” recorded.' : '“No comment” दर्ज हो गया।'
    } else {
      done.textContent = lang === 'en' ? 'Your response is recorded.' : 'आपकी राय दर्ज हो चुकी है।'
    }
    el.append(done)
    if (poll.total) el.append(countsBox)
    return
  }

  const form = document.createElement('form')
  form.className = 'poll-form'
  form.noValidate = true

  const opts = document.createElement('div')
  opts.className = 'poll-options'
  opts.setAttribute('role', 'group')
  opts.setAttribute('aria-label', lang === 'en' ? 'Your stance' : 'आपकी राय')
  let picked = ''
  poll.options.forEach(opt => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'poll-opt' + (opt.id === 'yes' ? ' poll-opt-yes' : opt.id === 'no' ? ' poll-opt-no' : ' poll-opt-later')
    btn.textContent = pickText(opt, lang)
    btn.dataset.choice = opt.id
    btn.addEventListener('click', () => {
      picked = opt.id
      opts.querySelectorAll('.poll-opt').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      const hint = form.querySelector('.poll-choice-hint')
      if (hint) {
        hint.textContent = opt.id === 'yes'
          ? (lang === 'en'
            ? 'Yes = you support the Bundelkhand Swarajya aandolan. Enter mobile to record support.'
            : 'Yes = आप बुंदेलखण्ड स्वराज्य आंदोलन का समर्थन करते हैं। समर्थन दर्ज करने के लिए मोबाइल लिखें।')
          : (lang === 'en'
            ? 'Your choice will be recorded with your mobile number.'
            : 'आपकी पसंद मोबाइल नंबर के साथ दर्ज होगी।')
      }
    })
    opts.append(btn)
  })
  form.append(opts)

  const choiceHint = document.createElement('p')
  choiceHint.className = 'poll-choice-hint'
  choiceHint.textContent = lang === 'en'
    ? 'Select Yes, No, or No comment, then enter mobile.'
    : 'Yes, No या No comment चुनें, फिर मोबाइल लिखें।'
  form.append(choiceHint)

  const meta = document.createElement('div')
  meta.className = 'poll-meta'
  meta.innerHTML =
    '<label>' + (lang === 'en' ? 'Mobile number' : 'मोबाइल नंबर') + ' <small>' +
    (lang === 'en' ? 'required · supporter contact' : 'ज़रूरी · समर्थक संपर्क') + '</small>' +
    '<input type="tel" class="poll-mobile" inputmode="numeric" autocomplete="tel" maxlength="14" required placeholder="10 अंक · 6–9 से शुरू"></label>'
  meta.innerHTML +=
    '<label>' + (lang === 'en' ? 'Name' : 'नाम') + ' <small>' +
    (lang === 'en' ? 'optional' : 'वैकल्पिक') + '</small>' +
    '<input type="text" class="poll-name" maxlength="60" autocomplete="name"></label>'
  form.append(meta)

  const submit = document.createElement('button')
  submit.type = 'submit'
  submit.className = 'btn poll-submit'
  submit.textContent = lang === 'en' ? 'Record my stance' : 'राय दर्ज करें'
  form.append(submit)

  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (!picked) {
      notify(lang === 'en' ? 'Pick Yes, No, or No comment first' : 'पहले Yes / No / No comment चुनें')
      return
    }
    const mobile = normalizeIndianMobile(form.querySelector('.poll-mobile')?.value || '')
    if (!mobile) {
      notify(lang === 'en' ? 'Enter valid 10-digit mobile' : 'सही 10 अंकों का मोबाइल लिखें')
      form.querySelector('.poll-mobile')?.focus()
      return
    }
    const name = String(form.querySelector('.poll-name')?.value || '').trim()
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollId, choice: picked, mobile, name })
      })
      const data = await res.json()
      if (data.error === 'mobile') {
        notify(lang === 'en' ? 'Invalid mobile' : 'मोबाइल सही नहीं')
        return
      }
      if (data.error === 'closed') {
        notify(lang === 'en' ? 'Poll closed' : 'सर्वे बंद')
        renderPollWidget(el, data.poll || poll, { compact })
        return
      }
      if (data.id) {
        const yours = data.yours || picked
        localStorage.setItem(pollStorageKey(pollId), yours)
        try {
          localStorage.setItem('bjp-supporter-mobile', mobile)
          if (name) localStorage.setItem('bjp-supporter-name', name)
        } catch { /* ignore */ }
        if (yours === 'yes' && isStatehood) {
          notify(data.already
            ? (lang === 'en' ? 'Support already recorded' : 'समर्थन पहले दर्ज है')
            : (lang === 'en' ? 'Support recorded — Jai Bundelkhand!' : 'समर्थन दर्ज — जय बुंदेलखण्ड!'))
        } else {
          notify(data.already
            ? (lang === 'en' ? 'Already recorded' : 'पहले दर्ज हो चुका है')
            : (lang === 'en' ? 'Response saved' : 'राय दर्ज — धन्यवाद'))
        }
        renderPollWidget(el, data, { compact })
        if (typeof loadTally === 'function' && isStatehood) loadTally()
      }
    } catch {
      notify(lang === 'en' ? 'Network error' : 'नेटवर्क त्रुटि')
    }
  })

  el.append(form)
  if (poll.total) el.append(countsBox)
}

async function loadPollInto(el) {
  const pollId = el.getAttribute('data-poll-widget')
  if (!pollId) return
  try {
    const res = await fetch('/api/vote?poll=' + encodeURIComponent(pollId), { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('poll')
    const poll = await res.json()
    const compact = el.closest('.janmat-feature') != null
    renderPollWidget(el, poll, { compact })
  } catch {
    el.textContent = uiLang() === 'en' ? 'Poll unavailable' : 'सर्वे अभी लोड नहीं हो सका'
  }
}

function wirePollWidgets() {
  document.querySelectorAll('[data-poll-widget]').forEach(el => loadPollInto(el))
}

async function loadPollListPage() {
  const root = document.getElementById('janmat-polls')
  if (!root) return
  try {
    const res = await fetch('/api/vote?list=1', { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('list')
    const data = await res.json()
    const lang = uiLang()
    const groups = [
      { key: 'featured', title: lang === 'en' ? 'Featured' : 'विशेष सर्वे' },
      { key: 'development', title: lang === 'en' ? 'Development priorities' : 'विकास प्राथमिकताएँ' },
      { key: 'local', title: lang === 'en' ? 'Local issues' : 'स्थानीय मुद्दे' },
      { key: 'previous', title: lang === 'en' ? 'Previous polls & results' : 'पिछले सर्वे व परिणाम' }
    ]
    root.replaceChildren()
    if (data.disclaimer) {
      const note = document.createElement('p')
      note.className = 'janmat-page-note'
      note.textContent = pickText(data.disclaimer, lang)
      root.append(note)
    }
    groups.forEach(g => {
      const polls = (data.polls || []).filter(p => {
        if (g.key === 'previous') return p.status === 'closed' || p.category === 'previous'
        return p.category === g.key
      })
      if (!polls.length) return
      const sec = document.createElement('section')
      sec.className = 'janmat-group'
      sec.innerHTML = '<h2>' + g.title + '</h2>'
      const grid = document.createElement('div')
      grid.className = 'janmat-grid'
      polls.forEach(p => {
        const card = document.createElement('article')
        card.className = 'janmat-card'
        const widget = document.createElement('div')
        widget.setAttribute('data-poll-widget', p.id)
        card.append(widget)
        grid.append(card)
      })
      sec.append(grid)
      root.append(sec)
    })
    wirePollWidgets()
    restoreHashTarget()
    setTimeout(restoreHashTarget, 900)
  } catch {
    root.textContent = uiLang() === 'en' ? 'Could not load polls.' : 'सर्वे लोड नहीं हो सके।'
    restoreHashTarget()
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
