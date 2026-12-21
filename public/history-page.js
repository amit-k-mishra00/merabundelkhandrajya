'use strict'
/* IIFE: app-nav.js already declares global const $ — redeclaring here aborts the whole file (empty #events). */
;(() => {
  const $ = s => document.querySelector(s)
  const element = (tag, text = '', cls = '') => {
    const el = document.createElement(tag)
    el.textContent = text
    el.className = cls
    return el
  }
  function sourceLink (label, url) {
    const a = element('a', label, 'ref')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    return a
  }
  if (typeof historyEntries === 'undefined' || typeof eraNames === 'undefined') {
    console.error('history-page: knowledge.js historyEntries/eraNames missing')
    return
  }
  const eventsRoot = document.getElementById('events')
  const erasRoot = document.getElementById('eras')
  if (!eventsRoot || !erasRoot) return

  const historyPanels = historyEntries.map(([era, date, title, body, url], i) => {
    const d = element('details')
    d.id = 'event-' + i
    d.className = 'history-node'
    const head = element('summary')
    const portrait = element('span', String(i + 1).padStart(2, '0'), 'history-portrait')
    head.append(portrait, element('small', date), element('span', title))
    d.append(head, element('p', body), sourceLink('मूल स्रोत पढ़ें', url))
    eventsRoot.append(d)
    return d
  })

  const epochButtons = eraNames.map((name, i) => {
    const b = element('button', name)
    b.type = 'button'
    b.onclick = () => selectEra(i)
    erasRoot.append(b)
    return b
  })

  function selectEra (era, selected = historyEntries.findIndex(item => item[0] === era)) {
    epochButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === era)))
    historyPanels.forEach((d, i) => {
      d.hidden = historyEntries[i][0] !== era
      d.open = i === selected
    })
  }
  selectEra(2, 10)
  if (/^#event-\d+$/.test(location.hash)) {
    const i = Number(location.hash.slice(7))
    if (historyEntries[i]) {
      selectEra(historyEntries[i][0], i)
      historyPanels[i].scrollIntoView({ block: 'center' })
    }
  }

  /* Progressive timeline draw + keyboard-friendly expand */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mark = () => {
    eventsRoot.classList.add('is-drawn')
    historyPanels.forEach((d, i) => {
      setTimeout(() => d.classList.add('is-in'), reduce ? 0 : i * 35)
    })
  }
  if (reduce || !('IntersectionObserver' in window)) mark()
  else {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { mark(); io.disconnect() }
    }, { threshold: 0.12 })
    io.observe(eventsRoot)
  }
})()
