'use strict'
/* Bundelkhand Places Reel — unique photos only; branded cards otherwise (no recycled landmarks) */
;(() => {
  const INTERVAL_MS = 4500
  const VIDEO_HOLD_MS = 9000
  const FADE_MS = 900
  const DATA_URL = 'data/famous-places.json'

  /**
   * Strict 1:1 photo ownership for the reel.
   * Never assign the same file to two different places.
   */
  const PHOTO_OWNER = {
    'assets/fort-dusk.webp': 'jhansi',
    'assets/orchha-aerial.jpg': 'niwari',
    'assets/heritage.webp': 'niwari',
    'assets/betwa.webp': 'hamirpur',
    'assets/places/jalaun-kalpi-paper.jpg': 'jalaun',
    'assets/places/mahoba-kiratsagar.jpg': 'mahoba',
    'assets/places/banda-kalinjar.jpg': 'banda',
    'assets/places/chitrakoot-ramghat.jpg': 'chitrakoot',
    'assets/places/lalitpur-deogarh.jpg': 'lalitpur',
    'assets/places/datia-palace.jpg': 'datia',
    'assets/places/tikamgarh-kundeshwar.jpg': 'tikamgarh',
    'assets/places/chhatarpur-khajuraho.jpg': 'chhatarpur',
    'assets/places/panna-ken-forest.jpg': 'panna',
    'assets/places/damoh-singorgarh.jpg': 'damoh',
    'assets/places/sagar-lakha-banjara.jpg': 'sagar'
  }

  const COVER_VIDEO = {
    mode: 'video',
    src: 'assets/jagrookta-opt.mp4',
    srcFallback: 'assets/jagrookta-opt.mp4',
    poster: 'assets/cracked-earth.webp',
    titleHi: 'माटी बोलती है',
    placeHi: 'जागरूकता फ़िल्म',
    district: 'बुन्देलखण्ड',
    state: 'जनआंदोलन',
    famousFor: 'मौन वीडियो · आवाज़ नीचे चलाएँ',
    ken: 'kb-zoom-in'
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (s, r = document) => r.querySelector(s)

  function primaryFamous (district) {
    const i = district.reel?.primaryFamousIndex ?? 0
    return district.famous?.[i] || district.famous?.[0] || { titleHi: district.nameHi, note: '' }
  }

  function assertUniquePhoto (src, districtId, used) {
    if (!src) return false
    const owner = PHOTO_OWNER[src]
    if (owner && owner !== districtId) {
      console.warn('[places-reel] blocked mis-owned photo', src, 'for', districtId, 'owner=', owner)
      return false
    }
    if (used.has(src)) {
      console.warn('[places-reel] blocked duplicate photo', src, 'for', districtId)
      return false
    }
    used.add(src)
    return true
  }

  function buildSlides (data) {
    const byId = Object.fromEntries((data.districts || []).map(d => [d.id, d]))
    const photoSlides = []
    const usedPhotos = new Set()

    ;(data.districts || []).forEach(d => {
      const famous = primaryFamous(d)
      const reel = d.reel || {}
      const src = reel.src
      if (!src) {
        console.warn('[places-reel] missing photo for', d.id)
        return
      }
      if (!assertUniquePhoto(src, d.id, usedPhotos)) return
      photoSlides.push({
        mode: 'photo',
        src,
        titleHi: famous.titleHi,
        placeHi: d.nameHi,
        district: d.nameHi,
        state: d.state,
        famousFor: famous.titleHi,
        ken: reel.ken || 'kb-zoom-in',
        note: famous.note || ''
      })
    })

    ;(data.extraPhotoSlides || []).forEach(extra => {
      const d = byId[extra.districtId]
      if (!d || !extra.src) return
      if (!assertUniquePhoto(extra.src, d.id, usedPhotos)) return
      const famous = d.famous?.[extra.famousIndex] || primaryFamous(d)
      photoSlides.push({
        mode: 'photo',
        src: extra.src,
        titleHi: famous.titleHi,
        placeHi: d.nameHi,
        district: d.nameHi,
        state: d.state,
        famousFor: famous.titleHi,
        ken: extra.ken || 'kb-zoom-in',
        note: famous.note || ''
      })
    })

    /* Video first, then unique full-bleed photos only — no name-only cards */
    return [COVER_VIDEO].concat(photoSlides)
  }

  function makePhotoSlide (slide, i) {
    const fig = document.createElement('figure')
    fig.className = 'places-reel-slide' + (i === 0 ? ' is-active' : '')
    fig.setAttribute('aria-hidden', i === 0 ? 'false' : 'true')
    fig.dataset.index = String(i)
    fig.dataset.mode = 'photo'

    const img = document.createElement('img')
    img.className = 'places-reel-img ' + (slide.ken || 'kb-zoom-in')
    img.src = slide.src
    img.alt = slide.titleHi + ' · ' + slide.district
    img.width = 1920
    img.height = 1080
    img.decoding = 'async'
    if (i === 0) {
      img.fetchPriority = 'high'
      img.loading = 'eager'
    } else {
      img.loading = 'lazy'
    }
    fig.appendChild(img)
    return fig
  }

  function makeVideoSlide (slide, i) {
    const fig = document.createElement('figure')
    fig.className = 'places-reel-slide places-reel-slide--video' + (i === 0 ? ' is-active' : '')
    fig.setAttribute('aria-hidden', i === 0 ? 'false' : 'true')
    fig.dataset.index = String(i)
    fig.dataset.mode = 'video'

    const video = document.createElement('video')
    video.className = 'places-reel-img places-reel-video'
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.loop = true
    video.preload = i === 0 ? 'auto' : 'metadata'
    video.poster = slide.poster || 'assets/cracked-earth.webp'
    video.setAttribute('aria-label', slide.titleHi + ' — मौन वीडियो')
    video.setAttribute('disablepictureinpicture', '')

    const s1 = document.createElement('source')
    s1.src = slide.src
    s1.type = 'video/mp4'
    video.appendChild(s1)
    if (slide.srcFallback) {
      const s2 = document.createElement('source')
      s2.src = slide.srcFallback
      s2.type = 'video/mp4'
      video.appendChild(s2)
    }

    fig.appendChild(video)
    return fig
  }

  function makeCardSlide (slide, i) {
    const fig = document.createElement('figure')
    fig.className = 'places-reel-slide places-reel-slide--card' + (i === 0 ? ' is-active' : '')
    fig.setAttribute('aria-hidden', i === 0 ? 'false' : 'true')
    fig.dataset.index = String(i)
    fig.dataset.mode = 'card'
    fig.dataset.tone = String((slide.tone || 0) % 6)

    /* Branded atmosphere only — never a recycled landmark photo */
    const backdrop = document.createElement('div')
    backdrop.className = 'places-reel-card-backdrop'
    backdrop.setAttribute('aria-hidden', 'true')

    const panel = document.createElement('div')
    panel.className = 'places-reel-card-panel'

    const mark = document.createElement('img')
    mark.className = 'places-reel-card-mark'
    mark.src = 'assets/mark.svg?v=18'
    mark.alt = ''
    mark.width = 56
    mark.height = 56
    mark.decoding = 'async'
    mark.loading = i === 0 ? 'eager' : 'lazy'

    const state = document.createElement('p')
    state.className = 'places-reel-card-state'
    state.textContent = (slide.state || '') + ' · ज़िला ' + (slide.district || '')

    const name = document.createElement('h3')
    name.className = 'places-reel-card-name'
    name.textContent = slide.district

    const famous = document.createElement('p')
    famous.className = 'places-reel-card-famous'
    famous.textContent = slide.famousFor || slide.titleHi || ''

    panel.append(mark, state, name, famous)
    fig.append(backdrop, panel)
    return fig
  }

  function makeSlide (slide, i) {
    if (slide.mode === 'video') return makeVideoSlide(slide, i)
    if (slide.mode === 'photo') return makePhotoSlide(slide, i)
    return makeCardSlide(slide, i)
  }

  function pauseSlideMedia (node) {
    const video = node?.querySelector('video')
    if (video) video.pause()
  }

  function playSlideMedia (node) {
    const video = node?.querySelector('video')
    if (!video || reduce) return
    video.muted = true
    const p = video.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
  }

  function initReel (root, slides) {
    if (!slides.length) return

    const track = $('[data-places-track]', root)
    const dotsWrap = $('[data-places-dots]', root)
    const titleEl = $('[data-places-title]', root)
    const placeEl = $('[data-places-place]', root)
    const prevBtn = $('[data-places-prev]', root)
    const nextBtn = $('[data-places-next]', root)
    if (!track || !dotsWrap) return

    let index = 0
    let timer = 0
    let paused = false
    const nodes = []
    const dots = []

    slides.forEach((slide, i) => {
      const fig = makeSlide(slide, i)
      track.appendChild(fig)
      nodes.push(fig)

      const dot = document.createElement('button')
      dot.type = 'button'
      dot.className = 'places-reel-dot' + (i === 0 ? ' is-active' : '')
      dot.setAttribute('role', 'tab')
      dot.setAttribute('aria-label', slide.titleHi + ', ' + slide.district)
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false')
      dot.addEventListener('click', () => go(i, true))
      dotsWrap.appendChild(dot)
      dots.push(dot)
    })

    function setCaption (slide) {
      if (titleEl) titleEl.textContent = slide.titleHi
      if (placeEl) {
        placeEl.textContent = slide.district + (slide.state ? ' · ' + slide.state : '') +
          (slide.famousFor ? ' · ' + slide.famousFor : '')
      }
    }

    function holdMs (slide) {
      return slide.mode === 'video' ? VIDEO_HOLD_MS : INTERVAL_MS
    }

    function schedule () {
      if (reduce) return
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (paused || document.hidden) {
          schedule()
          return
        }
        go(index + 1, false)
      }, holdMs(slides[index]))
    }

    function go (next, user) {
      const n = ((next % nodes.length) + nodes.length) % nodes.length
      if (n === index && !user) return
      pauseSlideMedia(nodes[index])
      nodes[index].classList.remove('is-active')
      nodes[index].setAttribute('aria-hidden', 'true')
      dots[index].classList.remove('is-active')
      dots[index].setAttribute('aria-selected', 'false')
      index = n
      nodes[index].classList.add('is-active')
      nodes[index].setAttribute('aria-hidden', 'false')
      dots[index].classList.add('is-active')
      dots[index].setAttribute('aria-selected', 'true')
      const animTarget = nodes[index].querySelector('.places-reel-img:not(video)')
      if (animTarget && !reduce) {
        animTarget.style.animation = 'none'
        void animTarget.offsetWidth
        animTarget.style.animation = ''
      }
      setCaption(slides[index])
      playSlideMedia(nodes[index])
      if (user || !reduce) schedule()
    }

    function pause () {
      paused = true
      root.classList.add('is-paused')
      pauseSlideMedia(nodes[index])
    }

    function resume () {
      paused = false
      root.classList.remove('is-paused')
      playSlideMedia(nodes[index])
      schedule()
    }

    setCaption(slides[0])
    playSlideMedia(nodes[0])
    prevBtn?.addEventListener('click', () => go(index - 1, true))
    nextBtn?.addEventListener('click', () => go(index + 1, true))
    root.addEventListener('mouseenter', pause)
    root.addEventListener('mouseleave', resume)
    root.addEventListener('focusin', pause)
    root.addEventListener('focusout', e => {
      if (!root.contains(e.relatedTarget)) resume()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause()
      else if (!root.matches(':hover')) resume()
    })

    root.style.setProperty('--places-fade', FADE_MS + 'ms')
    root.style.setProperty('--places-interval', INTERVAL_MS + 'ms')
    root.dataset.slideCount = String(slides.length)

    if (reduce) {
      root.classList.add('is-reduced')
      return
    }
    schedule()
  }

  async function boot () {
    const root = $('#places-reel')
    if (!root) return
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' })
      if (!res.ok) throw new Error('famous-places fetch ' + res.status)
      const data = await res.json()
      initReel(root, buildSlides(data))
    } catch (err) {
      console.warn('[places-reel]', err)
      /* Fallback: only unique owned photos — no recycled backgrounds */
      initReel(root, [
        COVER_VIDEO,
        {
          mode: 'photo',
          src: 'assets/fort-dusk.webp',
          titleHi: 'झाँसी का किला',
          placeHi: 'झाँसी',
          district: 'झाँसी',
          state: 'उत्तर प्रदेश',
          famousFor: 'झाँसी का किला',
          ken: 'kb-zoom-in'
        },
        {
          mode: 'photo',
          src: 'assets/orchha-aerial.jpg',
          titleHi: 'ओरछा राजमहल',
          placeHi: 'निवाड़ी',
          district: 'निवाड़ी',
          state: 'मध्य प्रदेश',
          famousFor: 'ओरछा',
          ken: 'kb-zoom-out'
        },
        {
          mode: 'card',
          tone: 0,
          titleHi: 'कालपी का हाथ का काग़ज़',
          placeHi: 'जालौन',
          district: 'जालौन',
          state: 'उत्तर प्रदेश',
          famousFor: 'कालपी का हाथ का काग़ज़'
        }
      ])
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
