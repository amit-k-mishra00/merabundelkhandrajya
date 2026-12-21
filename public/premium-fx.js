'use strict'
/* Hero reveal, custom video player, timeline draw, stamp, chart bars */
;(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]

  /* ——— Hero word reveal + ready class ——— */
  function wrapWords (node, startIndex) {
    let i = startIndex
    const nodes = [...node.childNodes]
    nodes.forEach(child => {
      if (child.nodeType === 3) {
        const text = child.textContent
        if (!text) return
        const frag = document.createDocumentFragment()
        text.split(/(\s+)/).forEach(part => {
          if (!part) return
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part))
            return
          }
          const span = document.createElement('span')
          span.className = 'hw'
          span.style.setProperty('--i', String(i++))
          span.textContent = part
          frag.appendChild(span)
        })
        node.replaceChild(frag, child)
      } else if (child.nodeType === 1) {
        i = wrapWords(child, i)
      }
    })
    return i
  }

  function initHero () {
    const hero = $('.state-hero.is-cinematic')
    if (!hero) return
    const title = $('[data-hero-reveal]', hero)
    if (title && !reduce) wrapWords(title, 0)
    const arm = () => {
      if (hero.classList.contains('is-ready')) return
      hero.classList.add('is-ready')
    }
    /* rAF can stall in background/hidden tabs — arm immediately + fallbacks */
    arm()
    requestAnimationFrame(arm)
    window.setTimeout(arm, 80)
    window.setTimeout(() => {
      hero.querySelectorAll('[data-hero-ctas],[data-hero-fade],[data-hero-kicker],.hero-mini-map')
        .forEach(el => {
          el.style.animation = 'none'
          el.style.setProperty('opacity', '1', 'important')
          el.style.setProperty('transform', 'none', 'important')
        })
    }, reduce ? 0 : 1400)
  }

  function initImpactStrip () {
    const strip = $('.impact-strip')
    if (!strip) return
    if (reduce || !('IntersectionObserver' in window)) {
      strip.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        strip.classList.add('is-in')
        io.disconnect()
      }
    }, { threshold: 0.2 })
    io.observe(strip)
  }

  function initFeaturedFilm () {
    const btn = $('[data-play-jagrook]')
    if (!btn) return
    btn.addEventListener('click', () => {
      const target = $('#jagrook') || $('#jagrook-film')
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      const video = $('#jagrook-film')
      const frame = video?.closest('.bk-player, .film-frame')
      window.setTimeout(() => {
        if (!video) return
        video.muted = false
        video.play().catch(() => {})
        frame?.classList.add('is-playing')
      }, reduce ? 0 : 450)
    })
  }

  /* ——— Custom video player ——— */
  function fmt (t) {
    if (!Number.isFinite(t)) return '0:00'
    const m = Math.floor(t / 60)
    const s = Math.floor(t % 60)
    return m + ':' + String(s).padStart(2, '0')
  }

  function enhancePlayer (root) {
    const video = root.querySelector('video')
    if (!video || root.dataset.enhanced) return
    root.dataset.enhanced = '1'
    video.removeAttribute('autoplay')
    video.removeAttribute('loop')
    video.controls = false
    video.preload = 'metadata'
    video.muted = false

    const posterSrc = video.getAttribute('poster') || ''
    const bar = document.createElement('div')
    bar.className = 'bk-player-bar'
    bar.innerHTML = `
      <button type="button" class="bk-play" aria-label="चलाएँ">▶</button>
      <input class="bk-player-seek" type="range" min="0" max="1000" value="0" aria-label="समय">
      <span class="bk-player-time">0:00</span>
      <button type="button" class="bk-mute" aria-label="आवाज़">🔊</button>
      <button type="button" class="bk-fs" aria-label="पूर्ण स्क्रीन">⛶</button>`

    const big = document.createElement('button')
    big.type = 'button'
    big.className = 'bk-player-big'
    big.setAttribute('aria-label', 'वीडियो चलाएँ')
    big.innerHTML = '<span>▶</span>'

    let poster
    if (posterSrc) {
      poster = document.createElement('img')
      poster.className = 'bk-player-poster'
      poster.src = posterSrc
      poster.alt = ''
      root.appendChild(poster)
    }
    root.classList.add('bk-player')
    root.append(big, bar)

    const playBtn = bar.querySelector('.bk-play')
    const seek = bar.querySelector('.bk-player-seek')
    const timeEl = bar.querySelector('.bk-player-time')
    const muteBtn = bar.querySelector('.bk-mute')
    const fsBtn = bar.querySelector('.bk-fs')

    function syncPlay () {
      const on = !video.paused
      root.classList.toggle('is-playing', on)
      playBtn.textContent = on ? '❚❚' : '▶'
      playBtn.setAttribute('aria-label', on ? 'रोकें' : 'चलाएँ')
    }
    function toggle () {
      if (video.paused) video.play().catch(() => {})
      else video.pause()
    }
    big.addEventListener('click', toggle)
    playBtn.addEventListener('click', toggle)
    video.addEventListener('play', syncPlay)
    video.addEventListener('pause', syncPlay)
    video.addEventListener('ended', () => {
      root.classList.remove('is-playing')
      syncPlay()
    })
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return
      seek.value = String(Math.round((video.currentTime / video.duration) * 1000))
      timeEl.textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration)
    })
    video.addEventListener('loadedmetadata', () => {
      timeEl.textContent = '0:00 / ' + fmt(video.duration)
    })
    seek.addEventListener('input', () => {
      if (!video.duration) return
      video.currentTime = (Number(seek.value) / 1000) * video.duration
    })
    muteBtn.addEventListener('click', () => {
      video.muted = !video.muted
      muteBtn.textContent = video.muted ? '🔇' : '🔊'
    })
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) root.requestFullscreen?.()
      else document.exitFullscreen?.()
    })

    /* Pause when offscreen */
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting && !video.paused) video.pause()
      }, { threshold: 0.2 })
      io.observe(root)
    }
  }

  function initPlayers () {
    $$('.film-frame, [data-bk-player]').forEach(enhancePlayer)
  }

  /* ——— Timeline draw ——— */
  function initTimeline () {
    const events = $('#events')
    if (!events) return
    const mark = () => {
      events.classList.add('is-drawn')
      $$('details', events).forEach((d, i) => {
        setTimeout(() => d.classList.add('is-in'), reduce ? 0 : i * 40)
      })
    }
    if (reduce || !('IntersectionObserver' in window)) {
      mark()
      return
    }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        mark()
        io.disconnect()
      }
    }, { threshold: 0.12 })
    io.observe(events)
  }

  /* ——— Verified data bars ——— */
  function initBars () {
    $$('.data-bars').forEach(box => {
      if (reduce) {
        box.classList.add('is-in')
        return
      }
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        })
      }, { threshold: 0.25 })
      io.observe(box)
    })
  }

  /* ——— Maati Muhar stamp impress on view ——— */
  function initStamp () {
    const seal = $('.muhar-seal')
    if (!seal) return
    if (reduce) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seal.classList.add('is-impress')
      io.disconnect()
    }, { threshold: 0.4 })
    io.observe(seal)
  }

  /* Prefer compressed awareness video when present */
  function preferOptVideo () {
    const v = $('#jagrook-film')
    if (!v) return
    const src = v.querySelector('source')
    if (!src) return
    if (src.src.includes('jagrookta-opt')) return
    const opt = 'assets/jagrookta-opt.mp4'
    fetch(opt, { method: 'HEAD' }).then(r => {
      if (r.ok) {
        src.src = opt
        v.load()
      }
    }).catch(() => {})
  }

  /* Motion pause: no floating cover overlay — OS prefers-reduced-motion is the a11y path */
  function initMotionPause () {
    /* Intentionally no UI: .motion-pause sat on the hero photo and cluttered the cover */
  }

  function initStagger () {
    const nodes = ['.participation-cards', '.issues']
    nodes.forEach(sel => {
      const el = $(sel)
      if (!el) return
      if (reduce) { el.classList.add('is-stagger'); return }
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-stagger')
          io.unobserve(e.target)
        })
      }, { threshold: 0.15 })
      io.observe(el)
    })
  }

  function initPrintManifesto () {
    $('#print-manifesto')?.addEventListener('click', () => window.print())
  }

  initHero()
  initImpactStrip()
  initFeaturedFilm()
  preferOptVideo()
  initPlayers()
  initTimeline()
  initBars()
  initStamp()
  initMotionPause()
  initStagger()
  initPrintManifesto()
})()
