'use strict'
/* function (not const) — safe to coexist with app.js which also defines $ / $$ */
function $(s){ return document.querySelector(s) }
function $$(s){ return [...document.querySelectorAll(s)] }

const I18N = {
  hi: {
    brandTag: 'बुंदेलखंड राज्य निर्माण का जनआंदोलन',
    navHome: 'मुख्यपृष्ठ',
    navAbout: 'हमारे बारे में',
    navState: 'राज्य निर्माण',
    navIssues: 'मुद्दे और समाधान',
    navParticipate: 'जनभागीदारी',
    navMedia: 'मीडिया',
    navPolls: 'जनमत एवं मतदान',
    navContact: 'संपर्क',
    joinShort: 'जुड़ें',
    joinFull: 'आंदोलन से जुड़ें',
    share: 'प्रचार',
    search: 'खोज',
    searchTitle: 'साइट खोजें',
    searchPlaceholder: 'अनुभाग या पेज खोजें…',
    searchHint: 'Enter दबाएँ या सूची से चुनें',
    menuOpen: 'मेन्यू खोलें',
    menuClose: 'मेन्यू बंद करें',
    langBtn: 'EN',
    intro: 'परिचय',
    pledge: 'संकल्प',
    why: 'राज्य क्यों?',
    history: 'इतिहास',
    manifesto: 'घोषणा पत्र',
    whyArticle: 'राज्य क्यों?',
    articles: 'आलेख',
    benefits: 'राज्य निर्माण के लाभ',
    path: 'संवैधानिक रास्ता',
    region: 'ज़िले',
    jagrook: 'जागरूकता',
    muhar: 'माटी मुहर',
    voice: 'समर्थन',
    janmat: 'जनमत सर्वे',
    song: 'जनगीत',
    social: 'सोशल प्रचार',
    faq: 'सवाल-जवाब',
    join: 'आंदोलन से जुड़ें',
    allPolls: 'सभी सर्वे'
  },
  en: {
    brandTag: 'People’s movement for Bundelkhand statehood',
    navHome: 'Home',
    navAbout: 'About us',
    navState: 'Statehood',
    navIssues: 'Issues & solutions',
    navParticipate: 'Participation',
    navMedia: 'Media',
    navPolls: 'Opinion polls',
    navContact: 'Contact',
    joinShort: 'Join',
    joinFull: 'Join movement',
    share: 'Share',
    search: 'Search',
    searchTitle: 'Search site',
    searchPlaceholder: 'Find a section or page…',
    searchHint: 'Press Enter or pick from the list',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    langBtn: 'HI',
    intro: 'Introduction',
    pledge: 'Pledge',
    why: 'Why a state?',
    history: 'History',
    manifesto: 'Manifesto',
    whyArticle: 'Why a state?',
    articles: 'Articles',
    benefits: 'Benefits of statehood',
    path: 'Constitutional path',
    region: 'Districts',
    jagrook: 'Awareness',
    muhar: 'Maati Muhar',
    voice: 'Support',
    janmat: 'Opinion polls',
    song: 'Campaign song',
    social: 'Social share',
    faq: 'FAQ',
    join: 'Join the movement',
    allPolls: 'All polls'
  }
}

const LANG_KEY = 'bjp-ui-lang'
const home = document.body.classList.contains('page-home')
const base = home ? '' : 'index.html'

function href(hash) {
  if (!hash) return home ? '#home' : 'index.html'
  if (hash.startsWith('http') || hash.endsWith('.html')) return hash
  return home ? hash : 'index.html' + hash
}

/** @type {{labelKey:string,url:string,keywords:string[]}[]} */
function searchIndex() {
  return [
    { labelKey: 'navHome', url: href('#home'), keywords: ['home', 'hero', 'मुख्य'] },
    { labelKey: 'intro', url: href('#introduction'), keywords: ['introduction', 'parichay'] },
    { labelKey: 'why', url: href('#why'), keywords: ['water', 'पानी', 'issues'] },
    { labelKey: 'jagrook', url: href('#jagrook'), keywords: ['film', 'video'] },
    { labelKey: 'janmat', url: 'janmat.html', keywords: ['poll', 'vote', 'survey', 'मत'] },
    { labelKey: 'voice', url: href('#voice'), keywords: ['missed', 'support', 'समर्थन'] },
    { labelKey: 'muhar', url: href('#muhar'), keywords: ['stamp', 'story'] },
    { labelKey: 'history', url: 'itihaas.html', keywords: ['timeline', 'इतिहास'] },
    { labelKey: 'articles', url: 'rajya-kyon.html', keywords: ['alekh', 'articles', 'आलेख', 'लेख', 'विक्रम तोमर'] },
    { labelKey: 'whyArticle', url: 'rajya-kyon.html', keywords: ['kyon', 'why', 'पलायन', 'राज्य क्यों'] },
    { labelKey: 'benefits', url: 'labh.html', keywords: ['labh', 'benefits', 'लाभ'] },
    { labelKey: 'manifesto', url: 'ghoshna.html', keywords: ['ghoshna'] },
    { labelKey: 'pledge', url: href('#pledge'), keywords: ['poster'] },
    { labelKey: 'region', url: href('#region'), keywords: ['map', 'district'] },
    { labelKey: 'path', url: href('#path'), keywords: ['article', 'constitution'] },
    { labelKey: 'song', url: href('#song'), keywords: ['audio', 'lyrics'] },
    { labelKey: 'join', url: href('#participate'), keywords: ['volunteer', 'cadre', 'participation'] },
    { labelKey: 'faq', url: href('#answers'), keywords: ['question'] },
    { labelKey: 'social', url: href('#muhar'), keywords: ['whatsapp', 'instagram'] }
  ]
}

function currentLang() {
  const stored = localStorage.getItem(LANG_KEY)
  if (stored === 'en' || stored === 'hi') return stored
  return document.documentElement.lang === 'en' ? 'en' : 'hi'
}

function applyLang(lang) {
  const pack = I18N[lang] || I18N.hi
  document.documentElement.lang = lang
  localStorage.setItem(LANG_KEY, lang)
  $$('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n')
    if (pack[key] != null) el.textContent = pack[key]
  })
  $$('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder')
    if (pack[key] != null) el.placeholder = pack[key]
  })
  $$('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria')
    if (pack[key] != null) el.setAttribute('aria-label', pack[key])
  })
  const langBtn = $('#lang-toggle')
  if (langBtn && pack.langBtn) langBtn.textContent = pack.langBtn
  document.dispatchEvent(new CustomEvent('bjp-lang-change', { detail: { lang } }))
  const searchDlg = $('#site-search-dialog')
  if (searchDlg) rebuildSearchResults($('#site-search-input')?.value || '')
}

function rebuildSearchResults(query) {
  const list = $('#site-search-results')
  if (!list) return
  const lang = currentLang()
  const pack = I18N[lang]
  const q = String(query || '').trim().toLowerCase()
  const items = searchIndex().filter(item => {
    if (!q) return true
    const label = (pack[item.labelKey] || item.labelKey).toLowerCase()
    return label.includes(q) || item.keywords.some(k => k.toLowerCase().includes(q))
  })
  list.replaceChildren()
  items.forEach(item => {
    const a = document.createElement('a')
    a.href = item.url
    a.textContent = pack[item.labelKey] || item.labelKey
    a.className = 'search-hit'
    list.append(a)
  })
}

function wireSearch() {
  const dlg = $('#site-search-dialog')
  const openBtn = $('#site-search-open')
  const input = $('#site-search-input')
  if (!dlg || !openBtn) return
  openBtn.addEventListener('click', () => {
    rebuildSearchResults('')
    dlg.showModal()
    input?.focus()
  })
  input?.addEventListener('input', () => rebuildSearchResults(input.value))
  input?.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return
    const first = $('#site-search-results a')
    if (first) {
      dlg.close()
      location.href = first.href
    }
  })
  dlg.querySelector('.close')?.addEventListener('click', () => dlg.close())
}

function toggleMenu(open) {
  const menu = $('#menu')
  const nav = $('#nav')
  if (!menu || !nav) return
  const lang = currentLang()
  const pack = I18N[lang]
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? pack.menuClose : pack.menuOpen)
  nav.classList.toggle('open', open)
}

function wireMenu() {
  const menu = $('#menu')
  const nav = $('#nav')
  if (!menu || !nav) return
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
  document.addEventListener('click', e => {
    if (!nav.classList.contains('open')) return
    if (nav.contains(e.target) || menu.contains(e.target)) return
    toggleMenu(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false)
      menu.focus()
    }
  })
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => toggleMenu(false))
  })
}

function wireDropdowns() {
  const nav = $('#nav')
  if (!nav) return
  $$('.nav-drop', nav).forEach(drop => {
    const summary = drop.querySelector('summary')
    summary?.addEventListener('click', e => {
      if (innerWidth > 1280) return
      e.preventDefault()
      const open = drop.hasAttribute('open')
      $$('.nav-drop', nav).forEach(d => { if (d !== drop) d.removeAttribute('open') })
      if (!open) drop.setAttribute('open', '')
      else drop.removeAttribute('open')
    })
  })
}

function wireLang() {
  const btn = $('#lang-toggle')
  btn?.addEventListener('click', () => {
    applyLang(currentLang() === 'hi' ? 'en' : 'hi')
  })
}

function initNavChrome() {
  applyLang(currentLang())
  wireMenu()
  wireDropdowns()
  wireSearch()
  wireLang()
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNavChrome)
else initNavChrome()