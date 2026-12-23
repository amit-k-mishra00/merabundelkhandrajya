'use strict'
/* IIFE: avoid redeclaring global const $ / $$ already set by app.js (which would abort this file). */
;(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => [...document.querySelectorAll(s)]

  const showReveals = () => {
    $$('.reveal').forEach(el => el.classList.add('is-in'))
  }

  /* Entrance — one short fade/rise when in view (opt-in via html.js-reveal) */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal')
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' })
    $$('.reveal').forEach(el => io.observe(el))
    /* Failsafe: never leave campaign sections permanently invisible if IO misses */
    setTimeout(showReveals, 1800)
  } else {
    showReveals()
  }

  const isSubpage = document.body.classList.contains('page-sub')
  const url = location.protocol === 'file:' ? '' : location.href.split('#')[0]
  const shareText = 'जागें और जगाएँ। समर्थन करें दबाकर बुन्देलखण्ड राज्य निर्माण आंदोलन में जुड़ें। यह जागरूकता है, किसी सरकार के विरुद्ध नहीं।'
  let toastTimer
  function notify(message) {
    const toast = $('.toast')
    if (!toast) return
    toast.textContent = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toast.textContent = '' }, 2800)
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value) }
    catch {
      const box = document.createElement('textarea')
      box.value = value
      box.style.cssText = 'position:fixed;top:0;opacity:0'
      document.body.append(box)
      box.select()
      try { document.execCommand('copy') } catch {}
      box.remove()
    }
    notify('कॉपी हो गया')
  }

  if (isSubpage) {
    const wa = $('#whatsapp')
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareText + '\n' + url)
    const fb = $('#facebook')
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url || 'https://bundelkhandswarajya.in/')
    const tw = $('#twitter')
    if (tw) tw.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText)
    const li = $('#linkedin')
    if (li) li.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url || 'https://bundelkhandswarajya.in/')
    const copyBtn = $('#copy-link')
    if (copyBtn) copyBtn.onclick = () => copy(url)
    $$('[data-popup]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dialog = document.getElementById(btn.getAttribute('data-popup'))
        if (dialog?.showModal) dialog.showModal()
      })
    })
    $$('dialog .close').forEach(btn => {
      btn.addEventListener('click', () => btn.closest('dialog')?.close())
    })
  }

  const STAMP = 'assets/jai-bundelkhand-muhar.jpg?v=9'
  const stampCaption = () =>
    'जय जय बुंदेलखण्ड · माटी मुहर लगाओ · जागें और जगाएँ · #BundelkhandRajya\n' + (url || location.href)

  async function stampFile() {
    const res = await fetch(STAMP)
    const blob = await res.blob()
    return new File([blob], 'jai-bundelkhand-muhar.jpg', { type: blob.type || 'image/jpeg' })
  }

  async function downloadStamp() {
    const file = await stampFile()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = 'Jai-Jai-Bundelkhand-Maati-Muhar.jpg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }

  async function shareStory(platform) {
    const text = stampCaption()
    const label = platform === 'facebook' ? 'Facebook' : 'Instagram'
    try {
      const file = await stampFile()
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, title: 'माटी मुहर · ' + label + ' स्टोरी' })
        notify(label + ' — शेयर शीट से Stories चुनें')
        return
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return
    }
    try { await downloadStamp() } catch {}
    try { await navigator.clipboard.writeText(text) } catch { copy(text) }
    notify(label + ' स्टोरी: मुहर सेव + कैप्शन कॉपी · ऐप खोलें → स्टोरी → फोटो जोड़ें')
    if (platform === 'facebook') {
      const page = url || 'https://bundelkhandswarajya.in/'
      window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(page), '_blank', 'noopener')
    }
  }

  $('#save-stamp')?.addEventListener('click', async () => {
    try {
      await downloadStamp()
      notify('माटी मुहर सेव हो गई')
    } catch {
      notify('डाउनलोड नहीं हो सका')
    }
  })

  $('#share-stamp')?.addEventListener('click', async () => {
    const text = stampCaption()
    try {
      const file = await stampFile()
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, title: 'माटी मुहर' })
        return
      }
    } catch {}
    if (navigator.share) {
      try { await navigator.share({ text, title: 'माटी मुहर' }); return } catch {}
    }
    copy(text)
  })

  $$('[data-story]').forEach(btn => {
    btn.addEventListener('click', () => shareStory(btn.getAttribute('data-story') || 'instagram'))
  })

  /* Film playback handled by premium-fx custom player (no autoplay sound) */
})()
