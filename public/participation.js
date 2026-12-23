'use strict'
;(() => {
  const SOCIAL_ORDER = ['instagram', 'facebook', 'youtube', 'x', 'linkedin', 'whatsapp']
  const SYMBOL = { instagram: '#ig', facebook: '#fb', youtube: '#yt', whatsapp: '#wa', x: '#x', linkedin: '#in' }

  function settings() {
    return window.partyMedia || {}
  }

  function siteUrl() {
    const cfg = settings().siteUrl
    if (cfg && /^https?:\/\//i.test(cfg)) return cfg.replace(/\/$/, '')
    if (location.protocol === 'file:') return ''
    return (location.origin + location.pathname).split('#')[0]
  }

  function shareText() {
    const base = window.Prachar?.text?.() || 'बुंदेलखंड राज्य निर्माण आंदोलन — आंदोलन से जुड़ें।'
    return base
  }

  function validSocialUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url.trim())
  }

  function getSocialEntries() {
    const social = settings().social || {}
    return SOCIAL_ORDER.map(id => {
      const item = social[id] || {}
      const url = validSocialUrl(item.url) ? item.url.trim() : ''
      return {
        id,
        url,
        name: item.name || id,
        description: item.description || '',
        symbol: SYMBOL[id] || '#share',
        available: Boolean(url)
      }
    })
  }

  function svgUse(href) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('aria-hidden', 'true')
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use')
    u.setAttribute('href', href)
    s.append(u)
    return s
  }

  function renderHeaderSocial(container) {
    if (!container) return
    container.replaceChildren()
    getSocialEntries().forEach(entry => {
      if (entry.available) {
        const a = document.createElement('a')
        a.href = entry.url
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.setAttribute('aria-label', entry.name)
        a.dataset.network = entry.id
        a.append(svgUse(entry.symbol))
        container.append(a)
      } else {
        const span = document.createElement('span')
        span.className = 'social-off'
        span.dataset.network = entry.id
        span.title = 'लिंक जल्द उपलब्ध'
        span.setAttribute('aria-label', entry.name + ' — उपलब्ध नहीं')
        span.append(svgUse(entry.symbol))
        container.append(span)
      }
    })
  }

  function renderNavSocial(container) {
    if (!container) return
    container.replaceChildren()
    getSocialEntries().forEach(entry => {
      let el
      if (entry.available) {
        el = document.createElement('a')
        el.href = entry.url
        el.target = '_blank'
        el.rel = 'noopener noreferrer'
      } else {
        el = document.createElement('span')
        el.className = 'social-off'
      }
      el.dataset.network = entry.id
      el.append(svgUse(entry.symbol), document.createTextNode(entry.name))
      container.append(el)
    })
  }

  function renderSocialCards(root) {
    if (!root) return
    root.replaceChildren()
    getSocialEntries().forEach(entry => {
      const card = document.createElement(entry.available ? 'a' : 'div')
      card.className = 'social-card' + (entry.available ? '' : ' is-disabled')
      if (entry.available) {
        card.href = entry.url
        card.target = '_blank'
        card.rel = 'noopener noreferrer'
      }
      const ico = document.createElement('div')
      ico.className = 'ico'
      ico.append(svgUse(entry.symbol))
      const body = document.createElement('div')
      const h = document.createElement('h3')
      h.textContent = entry.name
      const p = document.createElement('p')
      p.textContent = entry.description || (entry.available ? 'फ़ॉलो करें' : 'आधिकारिक लिंक अभी सेट नहीं है।')
      body.append(h, p)
      const action = document.createElement('span')
      action.className = 'action'
      action.textContent = entry.id === 'whatsapp' ? 'जुड़ें' : 'फ़ॉलो करें'
      card.append(ico, body, action)
      root.append(card)
    })
  }

  const DISTRICT_LIST = {
    'उत्तर प्रदेश': ['जालौन', 'हमीरपुर', 'झाँसी', 'महोबा', 'बाँदा', 'चित्रकूट', 'ललितपुर'],
    'मध्य प्रदेश': ['दतिया', 'निवाड़ी', 'टीकमगढ़', 'छतरपुर', 'पन्ना', 'दमोह', 'सागर']
  }

  function fillDistrict(select) {
    if (!select || select.options.length > 1) return
    const source = document.getElementById('district') || document.getElementById('join-district')
    if (source) {
      Array.from(source.querySelectorAll('optgroup')).forEach(g => select.append(g.cloneNode(true)))
    }
    if (select.options.length > 1) return
    Object.entries(DISTRICT_LIST).forEach(([label, names]) => {
      const g = document.createElement('optgroup')
      g.label = label
      names.forEach(n => g.append(new Option(n, n)))
      select.append(g)
    })
  }

  const MODAL_HTML = `
<dialog id="participation" class="participation-dialog" aria-labelledby="participation-title">
<button class="close" type="button" data-participation-close aria-label="बंद करें"><svg aria-hidden="true"><use href="#close"/></svg></button>
<div class="participation-shell">
<div class="participation-head">
<h2 id="participation-title">बुंदेलखंड राज्य निर्माण आंदोलन से जुड़ें</h2>
<p>अपनी इच्छा और सुविधा के अनुसार आंदोलन से जुड़ने का माध्यम चुनें।</p>
</div>
<div class="participation-tabs" role="tablist" aria-label="भागीदारी के माध्यम">
<button type="button" role="tab" id="tab-register" aria-controls="panel-register" aria-selected="true">वेबसाइट से जुड़ें</button>
<button type="button" role="tab" id="tab-volunteer" aria-controls="panel-volunteer" aria-selected="false">स्वयंसेवक बनें</button>
<button type="button" role="tab" id="tab-social" aria-controls="panel-social" aria-selected="false">सोशल मीडिया</button>
</div>
<div class="participation-body">
<section class="participation-panel" id="panel-register" role="tabpanel" aria-labelledby="tab-register">
<form id="form-supporter" class="participation-form">
<label class="hp" aria-hidden="true">खाली छोड़ें<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
<label>नाम <input name="name" required maxlength="80" autocomplete="name"></label>
<div class="form-row">
<label>मोबाइल <input name="mobile" required maxlength="14" inputmode="tel" autocomplete="tel"></label>
<label>ईमेल <small>वैकल्पिक</small> <input name="email" type="email" maxlength="120" autocomplete="email"></label>
</div>
<div class="form-row">
<label>ज़िला <select name="district"><option value="">चुनें</option></select></label>
<label>शहर / गाँव <input name="city" maxlength="80" autocomplete="address-level2"></label>
</div>
<label>भागीदारी प्रकार
<select name="preference" required>
<option value="general">सामान्य समर्थक</option>
<option value="volunteer">स्वयंसेवक</option>
<option value="event">इवेंट / रैली</option>
<option value="suggestions">जन सुझाव</option>
<option value="digital">डिजिटल प्रचार</option>
</select></label>
<label class="consent"><input type="checkbox" name="consent" required value="1"> मैं सहमत हूँ कि मेरा विवरण केवल आंदोलन से संपर्क हेतु सुरक्षित रूप से उपयोग होगा। <a href="#answers" class="inline">गोपनीयता</a></label>
<p class="fine">विवरण सर्वर पर सुरक्षित दर्ज होते हैं; सार्वजनिक रूप से नहीं दिखाए जाते।</p>
<button type="submit" class="btn">जुड़ने की पुष्टि करें</button>
</form>
<div id="done-supporter" class="participation-done" hidden>
<strong>धन्यवाद!</strong>
<p>आपका समर्थन दर्ज हो गया। अब आंदोलन को साझा करें।</p>
</div>
</section>
<section class="participation-panel" id="panel-volunteer" role="tabpanel" aria-labelledby="tab-volunteer" hidden>
<form id="form-volunteer" class="participation-form">
<label class="hp" aria-hidden="true">खाली छोड़ें<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
<label>नाम <input name="name" required maxlength="80" autocomplete="name"></label>
<div class="form-row">
<label>मोबाइल <input name="mobile" required maxlength="14" inputmode="tel" autocomplete="tel"></label>
<label>ईमेल <small>वैकल्पिक</small> <input name="email" type="email" maxlength="120" autocomplete="email"></label>
</div>
<label>ज़िला <select name="district"><option value="">चुनें</option></select></label>
<label>रुचि का क्षेत्र
<select name="interest" required>
<option value="digital">डिजिटल / सोशल</option>
<option value="event">इवेंट / रैली</option>
<option value="awareness">जागरूकता / गाँव बैठक</option>
<option value="documentation">दस्तावेज़ / लेखन</option>
<option value="community">समुदाय संपर्क</option>
<option value="other">अन्य</option>
</select></label>
<label>उपलब्ध समय <input name="availableTime" maxlength="120" placeholder="जैसे: शाम 5–8, रविवार"></label>
<label>संपर्क का पसंदीदा तरीका <input name="preferredMethod" maxlength="80" placeholder="कॉल, WhatsApp, ईमेल…"></label>
<label class="consent"><input type="checkbox" name="consent" required value="1"> स्वयंसेवक रूप में मेरा विवरण टीम से साझा करने की सहमति है।</label>
<button type="submit" class="btn">स्वयंसेवक के रूप में दर्ज करें</button>
</form>
<div id="done-volunteer" class="participation-done" hidden>
<strong>स्वागत है!</strong>
<p>स्वयंसेवक पंजीकरण दर्ज हो गया। टीम शीघ्र संपर्क करेगी।</p>
</div>
</section>
<section class="participation-panel" id="panel-social" role="tabpanel" aria-labelledby="tab-social" hidden>
<div class="social-cards" data-social-cards></div>
<div class="share-movement">
<h3>आंदोलन को साझा करें</h3>
<p>अपने मित्रों और परिवार तक संदेश पहुँचाएँ।</p>
<div class="share-btns">
<button type="button" data-share-native hidden><svg aria-hidden="true"><use href="#share"/></svg>शेयर</button>
<a data-share-wa href="#" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>WhatsApp</a>
<a data-share-fb href="#" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#fb"/></svg>Facebook</a>
<button type="button" data-share-ig>Instagram</button>
<button type="button" data-share-yt>YouTube</button>
<a data-share-x href="#" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#x"/></svg>X</a>
<a data-share-li href="#" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#in"/></svg>LinkedIn</a>
<button type="button" data-share-copy><svg aria-hidden="true"><use href="#copy"/></svg>लिंक कॉपी</button>
</div>
</div>
</section>
</div>
</div>
</dialog>`

  function ensureModal() {
    let dlg = document.getElementById('participation')
    if (!dlg) {
      const wrap = document.createElement('div')
      wrap.innerHTML = MODAL_HTML.trim()
      dlg = wrap.firstElementChild
      document.body.append(dlg)
    }
    return dlg
  }

  function setTab(tabId) {
    const dlg = document.getElementById('participation')
    if (!dlg) return
    const tabs = {
      register: ['tab-register', 'panel-register'],
      volunteer: ['tab-volunteer', 'panel-volunteer'],
      social: ['tab-social', 'panel-social']
    }
    const pick = tabs[tabId] || tabs.register
    dlg.querySelectorAll('[role=tab]').forEach(t => {
      const on = t.id === pick[0]
      t.setAttribute('aria-selected', on ? 'true' : 'false')
    })
    dlg.querySelectorAll('.participation-panel').forEach(p => {
      p.hidden = p.id !== pick[1]
    })
    if (tabId === 'social') renderSocialCards(dlg.querySelector('[data-social-cards]'))
  }

  function openParticipation(tab = 'register') {
    const dlg = ensureModal()
    setTab(tab)
    wireModalOnce(dlg)
    if (dlg.showModal) dlg.showModal()
    else dlg.setAttribute('open', '')
  }

  function closeParticipation() {
    document.getElementById('participation')?.close?.()
  }

  let wired = false
  function wireModalOnce(dlg) {
    if (wired) return
    wired = true

    fillDistrict(dlg.querySelector('#form-supporter select[name=district]'))
    fillDistrict(dlg.querySelector('#form-volunteer select[name=district]'))

    dlg.querySelectorAll('[role=tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.id === 'tab-register') setTab('register')
        else if (btn.id === 'tab-volunteer') setTab('volunteer')
        else setTab('social')
      })
    })

    dlg.querySelector('[data-participation-close]')?.addEventListener('click', closeParticipation)
    dlg.addEventListener('click', e => { if (e.target === dlg) closeParticipation() })

    dlg.querySelector('#form-supporter')?.addEventListener('submit', e => submitForm(e, 'supporter'))
    dlg.querySelector('#form-volunteer')?.addEventListener('submit', e => submitForm(e, 'volunteer'))

    const native = dlg.querySelector('[data-share-native]')
    if (navigator.share) {
      native.hidden = false
      native.addEventListener('click', async () => {
        const url = siteUrl()
        try {
          await navigator.share({ title: 'बुंदेलखंड राज्य निर्माण', text: shareText(), url: url || undefined })
        } catch (err) {
          if (err?.name !== 'AbortError') window.notify?.('शेयर उपलब्ध नहीं')
        }
      })
    }

    const url = siteUrl() || 'https://bundelkhandswarajya.in/'
    const wa = dlg.querySelector('[data-share-wa]')
    const fb = dlg.querySelector('[data-share-fb]')
    const x = dlg.querySelector('[data-share-x]')
    const li = dlg.querySelector('[data-share-li]')
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareText())
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)
    if (x) x.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText())
    if (li) li.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)
    dlg.querySelector('[data-share-ig]')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(shareText() + (url ? '\n' + url : '')) } catch {}
      window.notify?.('कैप्शन कॉपी हो गया — Instagram में पेस्ट करें')
    })
    dlg.querySelector('[data-share-yt]')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(shareText() + (url ? '\n' + url : '')) } catch {}
      window.notify?.('लिंक कॉपी हो गया — YouTube पर विवरण में पेस्ट करें')
    })

    dlg.querySelector('[data-share-copy]')?.addEventListener('click', async () => {
      const link = siteUrl()
      if (!link) {
        window.notify?.('लिंक उपलब्ध नहीं')
        return
      }
      try {
        await navigator.clipboard.writeText(link)
        window.notify?.('लिंक कॉपी हो गया')
      } catch {
        window.notify?.('कॉपी नहीं हो सका')
      }
    })
  }

  async function submitForm(e, kind) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const payload = Object.fromEntries(fd.entries())
    payload.kind = kind
    payload.consent = form.querySelector('[name=consent]')?.checked === true

    const btn = form.querySelector('[type=submit]')
    btn.disabled = true
  try {
      const res = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        const err = data.error || 'submit'
        const msg =
          err === 'mobile' ? 'वैध 10 अंकों का मोबाइल दर्ज करें' :
          err === 'consent' ? 'कृपया सहमति दें' :
          err === 'email' ? 'ईमेल ठीक नहीं है' :
          err === 'rate_limit' ? 'बहुत अधिक अनुरोध — थोड़ी देर बाद कोशिश करें' :
          'दर्ज नहीं हो सका — फिर कोशिश करें'
        window.notify?.(msg)
        btn.disabled = false
        return
      }
      form.hidden = true
      const doneId = kind === 'volunteer' ? 'done-volunteer' : 'done-supporter'
      document.getElementById(doneId)?.removeAttribute('hidden')
      window.notify?.(data.already ? 'आप पहले से जुड़ चुके हैं' : 'सफलतापूर्वक दर्ज')
    } catch {
      window.notify?.('नेटवर्क त्रुटि')
      btn.disabled = false
    }
  }

  function wireTriggers() {
    document.querySelectorAll('[data-open-participation]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault()
        const tab = el.getAttribute('data-participation-tab') || 'register'
        openParticipation(tab)
      })
    })
  }

  if (typeof window.notify !== 'function') {
    let notifyTimer
    window.notify = function notify(message) {
      let toast = document.querySelector('.toast')
      if (!toast) {
        toast = document.createElement('div')
        toast.className = 'toast'
        toast.setAttribute('aria-live', 'polite')
        document.body.append(toast)
      }
      toast.textContent = message
      clearTimeout(notifyTimer)
      notifyTimer = setTimeout(() => { toast.textContent = '' }, 2800)
    }
  }

  function init() {
    document.querySelectorAll('[data-social-header], [data-social-follow]').forEach(renderHeaderSocial)
    document.querySelectorAll('[data-social-nav]').forEach(renderNavSocial)
    wireTriggers()

    if (location.hash === '#participate' || location.hash === '#join-modal') {
      openParticipation('register')
    }

    window.openParticipation = openParticipation
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()