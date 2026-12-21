'use strict'
;(() => {
  /* REF2: sticky section index + current section spy */
  const SECTIONS = [
    { id: 'introduction', n: '01', label: 'परिचय' },
    { id: 'pledge', n: '02', label: 'संकल्प' },
    { id: 'history', n: '03', label: 'पहचान' },
    { id: 'map-showcase', n: '04', label: 'क्षेत्र' },
    { id: 'region', n: '05', label: 'ज़िले' },
    { id: 'events-home', n: '06', label: 'समयरेखा', alias: 'history' },
    { id: 'why', n: '07', label: 'मुद्दे' },
    { id: 'priorities', n: '08', label: 'प्राथमिकताएँ' },
    { id: 'jagrook', n: '09', label: 'जागरूकता' },
    { id: 'participate', n: '10', label: 'भागीदारी' },
    { id: 'janmat', n: '11', label: 'जनमत' },
    { id: 'voice', n: '12', label: 'समर्थन' },
    { id: 'films', n: '13', label: 'मीडिया' },
    { id: 'muhar', n: '14', label: 'माटी मुहर' },
    { id: 'path', n: '15', label: 'रास्ता' },
    { id: 'join', n: '16', label: 'जुड़ें' }
  ]

  function applySecNumbers () {
    const map = {
      home: '00',
      introduction: '01',
      pledge: '02',
      history: '03',
      'map-showcase': '04',
      region: '05',
      why: '07',
      priorities: '08',
      jagrook: '09',
      participate: '10',
      janmat: '11',
      voice: '12',
      films: '13',
      muhar: '14',
      path: '15',
      join: '16',
      song: '13b',
      answers: '16b'
    }
    Object.entries(map).forEach(([id, n]) => {
      const el = document.getElementById(id)
      if (el) el.setAttribute('data-sec', n)
    })
  }

  function buildSectionIndex () {
    /* Village-friendly home uses .page-tabs instead of a long 01–16 chip rail */
    document.querySelectorAll('.section-index').forEach(el => el.remove())
  }

  /* Transparent header over cinematic hero */
  function heroHeader () {
    const head = document.querySelector('header.site-head')
    const hero = document.getElementById('home')
    if (!head || !hero || !document.body.classList.contains('page-home')) return
    const sync = () => {
      const past = window.scrollY > Math.max(40, hero.offsetHeight * 0.55)
      head.classList.toggle('is-over-hero', !past)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
  }

  /* REF7: district-unique art — matches places reel photo ownership */
  const DISTRICT_ART = {
    'झाँसी': 'fort-dusk.webp',
    'जालौन': 'places/jalaun-kalpi-paper.jpg',
    'हमीरपुर': 'betwa.webp',
    'महोबा': 'places/mahoba-kiratsagar.jpg',
    'बाँदा': 'places/banda-kalinjar.jpg',
    'चित्रकूट': 'places/chitrakoot-ramghat.jpg',
    'ललितपुर': 'places/lalitpur-deogarh.jpg',
    'दतिया': 'places/datia-palace.jpg',
    'निवाड़ी': 'orchha-aerial.jpg',
    'टीकमगढ़': 'places/tikamgarh-kundeshwar.jpg',
    'छतरपुर': 'places/chhatarpur-khajuraho.jpg',
    'पन्ना': 'places/panna-ken-forest.jpg',
    'दमोह': 'places/damoh-singorgarh.jpg',
    'सागर': 'places/sagar-lakha-banjara.jpg'
  }
  window.BK_DISTRICT_ART = DISTRICT_ART

  applySecNumbers()
  buildSectionIndex()
  heroHeader()
})()
