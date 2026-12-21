'use strict'

/** UI + animation only — geometry in /data/*.geojson */
;(function initBundelkhandMap () {
  const root = document.getElementById('bundelkhand-map')
  if (!root) return

  const stage = root.querySelector('.bk-map-stage')
  const panel = root.querySelector('.bk-map-panel')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) stage.classList.add('reduce-motion')

  const DATA = {
    states: 'data/india-states-lite.geojson?v=17',
    districts: 'data/bundelkhand-districts.geojson?v=17',
    meta: 'data/map-districts-meta.json?v=17'
  }

  const DEFAULT_PANEL = {
    title: 'प्रस्तावित बुंदेलखंड क्षेत्र',
    state: 'उत्तर प्रदेश + मध्य प्रदेश',
    body: 'यह नक्शा मौजूदा ज़िलों को दिखाता है — अलग राज्य अभी बना नहीं है। अंतिम सीमा संवैधानिक प्रक्रिया में तय होगी।'
  }

  function setPanel ({ title, state, body }) {
    panel.replaceChildren(
      el('h3', title),
      el('p', state, 'state-tag'),
      el('p', body)
    )
  }
  setPanel(DEFAULT_PANEL)

  function el (tag, text, cls) {
    const node = document.createElement(tag)
    if (text) node.textContent = text
    if (cls) node.className = cls
    return node
  }

  function expandBounds (b, pad) {
    const [minX, minY, maxX, maxY] = b
    return [minX - pad, minY - pad, maxX + pad, maxY + pad]
  }

  function featureBounds (geom) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    const visit = ring => {
      for (const [x, y] of ring) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
    if (geom.type === 'Polygon') geom.coordinates.forEach(visit)
    else if (geom.type === 'MultiPolygon') geom.coordinates.forEach(poly => poly.forEach(visit))
    return [minX, minY, maxX, maxY]
  }

  function boundsUnion (a, b) {
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]
  }

  function makeProjector (bounds, width, height, padding) {
    const [minX, minY, maxX, maxY] = bounds
    const w = maxX - minX || 1
    const h = maxY - minY || 1
    const innerW = width - padding * 2
    const innerH = height - padding * 2
    const scale = Math.min(innerW / w, innerH / h)
    const offX = padding + (innerW - w * scale) / 2
    const offY = padding + (innerH - h * scale) / 2
    return ([lon, lat]) => [
      offX + (lon - minX) * scale,
      offY + (maxY - lat) * scale
    ]
  }

  function pathFromGeom (geom, project) {
    const part = ring => {
      const pts = ring.map((c, i) => {
        const [x, y] = project(c)
        return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)
      })
      return pts.join(' ') + ' Z'
    }
    if (geom.type === 'Polygon') return geom.coordinates.map(part).join(' ')
    if (geom.type === 'MultiPolygon') {
      return geom.coordinates.map(poly => poly.map(part).join(' ')).join(' ')
    }
    return ''
  }

  function centroid (geom) {
    const ring = geom.type === 'Polygon' ? geom.coordinates[0] : geom.coordinates[0][0]
    let sx = 0; let sy = 0
    for (const [x, y] of ring) { sx += x; sy += y }
    return [sx / ring.length, sy / ring.length]
  }

  let svg, viewport, stateLayer, districtLayer, labelLayer, glowPath
  let indiaBounds, regionBounds
  let projectIndia, projectRegion
  let districtNodes = new Map()
  let animToken = 0
  let currentTransform = { x: 0, y: 0, k: 1 }
  let userInteracted = false
  let activeDistrictId = null

  function labelNode (id) {
    return labelLayer?.querySelector(`.bk-map-label[data-id="${id}"]`)
  }

  function syncLabels ({ hoverId } = {}) {
    if (!labelLayer) return
    labelLayer.querySelectorAll('.bk-map-label').forEach(t => {
      const id = t.getAttribute('data-id')
      const on = id === hoverId || id === activeDistrictId
      t.classList.toggle('is-on', on)
    })
  }

  const VIEW_W = 960
  const VIEW_H = 720

  function applyTransform (t, animate) {
    currentTransform = t
    const str = `translate(${t.x} ${t.y}) scale(${t.k})`
    viewport.setAttribute('transform', str)
    if (animate && !reduceMotion) {
      viewport.style.transition = 'transform 1.35s cubic-bezier(.22,.85,.25,1)'
      const clear = () => { viewport.style.transition = '' }
      viewport.addEventListener('transitionend', clear, { once: true })
    }
  }

  function fitTransform (bounds, padding, kBoost = 1) {
    const proj = makeProjector(bounds, VIEW_W, VIEW_H, padding)
    const corners = [
      proj([bounds[0], bounds[1]]),
      proj([bounds[2], bounds[3]])
    ]
    const minX = Math.min(corners[0][0], corners[1][0])
    const maxX = Math.max(corners[0][0], corners[1][0])
    const minY = Math.min(corners[0][1], corners[1][1])
    const maxY = Math.max(corners[0][1], corners[1][1])
    const bw = maxX - minX
    const bh = maxY - minY
    const k = Math.min(VIEW_W / bw, VIEW_H / bh) * kBoost
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    return { k, x: VIEW_W / 2 - cx * k, y: VIEW_H / 2 - cy * k }
  }

  function buildSvg (stateFc, districtFc) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', `0 0 ${VIEW_W} ${VIEW_H}`)
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', 'भारत से प्रस्तावित बुंदेलखंड क्षेत्र तक ज़ूम नक्शा')

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    defs.innerHTML = '<filter id="bk-soft-glow"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    svg.appendChild(defs)

    viewport = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    viewport.setAttribute('class', 'bk-viewport')
    stateLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    districtLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    labelLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    glowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')

    indiaBounds = [Infinity, Infinity, -Infinity, -Infinity]
    stateFc.features.forEach(f => {
      indiaBounds = boundsUnion(indiaBounds, featureBounds(f.geometry))
    })
    indiaBounds = expandBounds(indiaBounds, 1.2)
    projectIndia = makeProjector(indiaBounds, VIEW_W, VIEW_H, 28)

    regionBounds = districtFc.bounds || districtFc.features.reduce((b, f) => boundsUnion(b, featureBounds(f.geometry)), [Infinity, Infinity, -Infinity, -Infinity])
    regionBounds = expandBounds(regionBounds, 0.15)
    projectRegion = makeProjector(regionBounds, VIEW_W, VIEW_H, 36)

    stateFc.features.forEach(f => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      p.setAttribute('class', 'state-path')
      p.setAttribute('d', pathFromGeom(f.geometry, projectIndia))
      p.setAttribute('tabindex', '-1')
      stateLayer.appendChild(p)
    })

    let glowD = ''
    districtFc.features.forEach(f => {
      const id = f.properties.id
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('class', 'district-path')
      path.setAttribute('data-id', id)
      path.setAttribute('data-state', f.properties.stateCode || '')
      path.setAttribute('d', pathFromGeom(f.geometry, projectIndia))
      path.setAttribute('tabindex', '0')
      path.setAttribute('role', 'button')
      path.setAttribute('aria-label', `${f.properties.name} · ${f.properties.state}`)
      districtLayer.appendChild(path)
      districtNodes.set(id, { path, props: f.properties, geom: f.geometry })
      glowD += pathFromGeom(f.geometry, projectIndia) + ' '

      const [lon, lat] = centroid(f.geometry)
      const [x, y] = projectIndia([lon, lat])
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      text.setAttribute('class', 'bk-map-label')
      text.setAttribute('data-id', id)
      text.setAttribute('x', x)
      text.setAttribute('y', y)
      text.setAttribute('text-anchor', 'middle')
      text.textContent = f.properties.label || f.properties.name
      labelLayer.appendChild(text)
    })

    glowPath.setAttribute('class', 'region-glow')
    glowPath.setAttribute('d', glowD)
    glowPath.setAttribute('opacity', '0')
    glowPath.setAttribute('fill', 'none')
    glowPath.setAttribute('stroke', '#ff641f')
    glowPath.setAttribute('stroke-width', '2.2')
    glowPath.setAttribute('stroke-linejoin', 'round')
    glowPath.style.vectorEffect = 'non-scaling-stroke'
    stage.classList.add('is-overview')

    viewport.append(stateLayer, glowPath, districtLayer, labelLayer)
    svg.appendChild(viewport)
    stage.insertBefore(svg, stage.querySelector('.bk-map-toolbar'))
  }

  function placeInfo (props) {
    let extra = ''
    if (typeof placeEntries !== 'undefined' && typeof districts !== 'undefined') {
      const i = districts.findIndex(d => d[0] === props.name)
      if (i >= 0 && placeEntries[i]) extra = placeEntries[i][1]
    }
    setPanel({
      title: props.name,
      state: props.state + ' · प्रस्तावित क्षेत्र का ज़िला',
      body: extra || 'इस ज़िले की अधिक जानकारी #region अनुभाग और इतिहास पृष्ठ पर मिलेगी।'
    })
  }

  function selectDistrict (id, fromMap) {
    activeDistrictId = id
    districtNodes.forEach(({ path }, key) => {
      path.classList.toggle('is-active', key === id)
    })
    syncLabels()
    const node = districtNodes.get(id)
    if (node) {
      placeInfo(node.props)
      if (fromMap && typeof selectPlace === 'function' && typeof districts !== 'undefined') {
        const i = districts.findIndex(d => d[0] === node.props.name)
        if (i >= 0) selectPlace(i)
      }
      const placeSel = document.getElementById('place')
      if (fromMap && placeSel && typeof districts !== 'undefined') {
        const i = districts.findIndex(d => d[0] === node.props.name)
        if (i >= 0) placeSel.selectedIndex = i
      }
    }
  }

  function hookDistrictEvents () {
    districtNodes.forEach(({ path }, id) => {
      path.addEventListener('click', () => { userInteracted = true; selectDistrict(id, true) })
      path.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); userInteracted = true; selectDistrict(id, true) }
      })
      path.addEventListener('mouseenter', () => syncLabels({ hoverId: id }))
      path.addEventListener('mouseleave', () => syncLabels())
      path.addEventListener('focus', () => syncLabels({ hoverId: id }))
      path.addEventListener('blur', () => syncLabels())
    })
  }

  function wait (ms) {
    return new Promise(r => setTimeout(r, ms))
  }

  async function runSequence () {
    const token = ++animToken
    userInteracted = false
    stage.classList.remove('is-final', 'is-revealed')
    activeDistrictId = null
    districtNodes.forEach(({ path }) => path.classList.remove('is-seq', 'is-active'))
    syncLabels()
    glowPath.setAttribute('opacity', '0')
    glowPath.classList.remove('is-on')
    stateLayer.querySelectorAll('.state-path').forEach(p => { p.style.opacity = '0' })
    setPanel(DEFAULT_PANEL)

    const indiaT = fitTransform(indiaBounds, 28, 1)
    applyTransform(indiaT, !reduceMotion)

    if (reduceMotion) {
      stateLayer.querySelectorAll('.state-path').forEach(p => { p.style.opacity = '1' })
      glowPath.setAttribute('opacity', '1')
      glowPath.classList.add('is-on')
      stage.classList.add('is-revealed')
      const regionT = fitTransform(regionBounds, 36, 1.04)
      applyTransform(regionT, false)
      districtNodes.forEach(({ path }) => path.classList.add('is-active'))
      stage.classList.add('is-final')
      syncLabels()
      return
    }

    await wait(400)
    if (token !== animToken) return
    stateLayer.querySelectorAll('.state-path').forEach((p, i) => {
      setTimeout(() => { p.style.opacity = '1' }, i * 8)
    })

    await wait(900)
    if (token !== animToken) return
    setPanel({ title: 'प्रस्तावित बुंदेलखंड क्षेत्र', state: 'राज्य निर्माण की माँग', body: 'नारंगी = उत्तर प्रदेश, आसमानी = मध्य प्रदेश — यह मौजूदा राज्य नहीं, प्रस्तावित ज़िलों का क्षेत्र है।' })
    glowPath.setAttribute('opacity', '1')
    glowPath.classList.add('is-on')
    try {
      const len = glowPath.getTotalLength?.() || 2400
      glowPath.style.strokeDasharray = String(len)
      glowPath.style.strokeDashoffset = String(len)
      glowPath.getBoundingClientRect()
      glowPath.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.22,.85,.25,1)'
      glowPath.style.strokeDashoffset = '0'
    } catch { /* stroke draw optional */ }
    stage.classList.add('is-revealed')

    await wait(1600)
    if (token !== animToken) return
    const regionT = fitTransform(regionBounds, 36, 1.06)
    applyTransform(regionT, true)

    await wait(1500)
    if (token !== animToken) return

    const ordered = []
    if (typeof districts !== 'undefined') {
      for (const d of districts) {
        const hit = [...districtNodes.values()].find(n => n.props.name === d[0])
        if (hit) ordered.push(hit)
      }
    } else ordered.push(...districtNodes.values())

    for (const { path, props } of ordered) {
      if (token !== animToken || userInteracted) break
      path.classList.add('is-seq')
      selectDistrict(props.id, false)
      await wait(620)
      path.classList.remove('is-seq')
    }

    if (token !== animToken) return
    stage.classList.add('is-final')
    activeDistrictId = null
    districtNodes.forEach(({ path }) => path.classList.remove('is-active'))
    syncLabels()
  }

  function zoomBy (factor) {
    const t = { ...currentTransform }
    t.k = Math.min(8, Math.max(0.6, t.k * factor))
    applyTransform(t, !reduceMotion)
  }

  function resetIndia () {
    applyTransform(fitTransform(indiaBounds, 28, 1), !reduceMotion)
    stage.classList.remove('is-final')
    activeDistrictId = null
    districtNodes.forEach(({ path }) => path.classList.remove('is-active', 'is-seq'))
    syncLabels()
    setPanel(DEFAULT_PANEL)
  }

  function toggleFullscreen () {
    if (!document.fullscreenElement) stage.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  // Pan / pinch
  let pointers = new Map()
  let panStart = null

  function onPointerDown (e) {
    if (e.target.closest('.bk-map-toolbar')) return
    stage.querySelector('svg')?.classList.add('is-panning')
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1) panStart = { ...currentTransform, px: e.clientX, py: e.clientY }
    e.target.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove (e) {
    if (!pointers.has(e.pointerId)) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1 && panStart) {
      const dx = e.clientX - panStart.px
      const dy = e.clientY - panStart.py
      applyTransform({ x: panStart.x + dx, y: panStart.y + dy, k: panStart.k }, false)
    }
  }

  function onPointerUp (e) {
    pointers.delete(e.pointerId)
    if (!pointers.size) {
      panStart = null
      stage.querySelector('svg')?.classList.remove('is-panning')
    }
  }

  stage.addEventListener('wheel', e => {
    e.preventDefault()
    userInteracted = true
    zoomBy(e.deltaY < 0 ? 1.08 : 0.92)
  }, { passive: false })

  stage.addEventListener('pointerdown', onPointerDown)
  stage.addEventListener('pointermove', onPointerMove)
  stage.addEventListener('pointerup', onPointerUp)
  stage.addEventListener('pointercancel', onPointerUp)

  root.querySelector('[data-map="play"]')?.addEventListener('click', () => { ensureLoaded().then(() => runSequence()).catch(() => {}) })
  root.querySelector('[data-map="reset"]')?.addEventListener('click', () => {
    ensureLoaded().then(() => { resetIndia(); runSequence() }).catch(() => {})
  })
  root.querySelector('[data-map="zoom-in"]')?.addEventListener('click', () => zoomBy(1.2))
  root.querySelector('[data-map="zoom-out"]')?.addEventListener('click', () => zoomBy(1 / 1.2))
  root.querySelector('[data-map="fullscreen"]')?.addEventListener('click', toggleFullscreen)

  root.addEventListener('keydown', e => {
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1.15) }
    if (e.key === '-') { e.preventDefault(); zoomBy(1 / 1.15) }
    if (e.key === '0') resetIndia()
    if (e.key === 'f' || e.key === 'F') toggleFullscreen()
  })

  let loadPromise = null
  async function ensureLoaded () {
    if (loadPromise) return loadPromise
    loadPromise = (async () => {
      const [states, districts] = await Promise.all([
        fetch(DATA.states).then(r => { if (!r.ok) throw new Error('states ' + r.status); return r.json() }),
        fetch(DATA.districts).then(r => { if (!r.ok) throw new Error('districts ' + r.status); return r.json() })
      ])
      buildSvg(states, districts)
      hookDistrictEvents()
      applyTransform(fitTransform(indiaBounds, 28, 1), false)
    })().catch(err => {
      loadPromise = null
      console.error('Bundelkhand map failed to load', err)
      setPanel({ title: 'नक्शा लोड नहीं हुआ', state: '', body: 'कृपया पृष्ठ रीफ़्रेश करें या बाद में कोशिश करें।' })
      throw err
    })
    return loadPromise
  }

  async function loadAndStart () {
    try {
      await ensureLoaded()
      runSequence()
    } catch { /* panel updated */ }
  }

  document.getElementById('place')?.addEventListener('change', e => {
    const name = e.target.value
    if (!name) return
    const hit = [...districtNodes.values()].find(n => n.props.name === name)
    if (hit) selectDistrict(hit.props.id, false)
  })

  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      loadAndStart()
      io.disconnect()
    }
  }, { rootMargin: '120px', threshold: 0.12 })
  io.observe(root)
})()