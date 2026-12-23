(function () {
  var seenKey = 'bjp-harbole-opening-seen-v3'
  var lines = [
    { at: 0.55, text: 'हमने सुनी कहानी थी, खूब लड़ी मर्दानी, वह तो झाँसी वाली रानी थी' },
    { at: 7.62, text: 'अब वही बुन्देलखण्ड अपना अस्तित्व खो रहा है' },
    { at: 12.97, text: 'इसके लिए जागो और अपने लिए लड़ो' },
    { at: 17.19, text: 'राजनीति का शिकार मत हो' }
  ]
  var html = document.documentElement
  var started = false
  var closed = false
  var lineIndex = -1
  var video = null
  var root = null

  function readSeen() {
    try { return sessionStorage.getItem(seenKey) === '1' } catch (e) { return false }
  }

  function markSeen() {
    try { sessionStorage.setItem(seenKey, '1') } catch (e) {}
  }

  function lockPending() {
    return html.classList.contains('site-lock-pending')
  }

  function stopOtherSound() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    } catch (e) {}
    var extras = document.querySelectorAll('audio')
    var i
    for (i = 0; i < extras.length; i++) {
      try { extras[i].pause() } catch (e) {}
    }
  }

  function setKicker(time) {
    var node = document.getElementById('opening-film-kicker')
    if (!node) return
    node.textContent = time >= 6.8 ? 'झाँसी की रानी लक्ष्मीबाई' : 'हरबोले कह रहे हैं'
  }

  function setLine(index) {
    var node = document.getElementById('opening-film-line')
    if (!node || index < 0 || index >= lines.length || index === lineIndex) return
    lineIndex = index
    node.classList.remove('is-in')
    node.textContent = lines[index].text
    void node.offsetWidth
    node.classList.add('is-in')
  }

  function showContinue() {
    var btn = document.getElementById('opening-film-continue')
    if (btn) btn.hidden = false
  }

  function showSoundButton(show) {
    var soundBtn = document.getElementById('opening-film-sound')
    if (soundBtn) soundBtn.hidden = !show
  }

  function syncCaptions() {
    if (closed || !video) return
    var t = video.currentTime || 0
    var i
    var current = 0
    for (i = 0; i < lines.length; i++) {
      if (t >= lines[i].at) current = i
    }
    setLine(current)
    setKicker(t)
    if (video.ended || t >= 21.2) showContinue()
  }

  function playVideo(withSound) {
    if (!video) return
    stopOtherSound()
    video.muted = !withSound
    video.volume = 1
    var playPromise = video.play()
    if (playPromise && playPromise.then) {
      playPromise.then(function () {
        showSoundButton(!withSound)
      }).catch(function () {
        if (withSound) {
          playVideo(false)
          showSoundButton(true)
        }
      })
    }
  }

  function enableSound() {
    playVideo(true)
  }

  function closeFilm() {
    if (closed) return
    closed = true
    stopOtherSound()
    if (video) {
      try { video.pause() } catch (e) {}
    }
    markSeen()
    html.classList.remove('opening-film-open')
    if (root && root.parentNode) root.parentNode.removeChild(root)
    document.removeEventListener('keydown', onKey)
  }

  function onKey(event) {
    if (event.key === 'Escape') closeFilm()
  }

  function mount() {
    if (root || !document.body) return
    root = document.createElement('div')
    root.id = 'opening-film'
    root.setAttribute('role', 'dialog')
    root.setAttribute('aria-modal', 'true')
    root.setAttribute('aria-labelledby', 'opening-film-line')
    root.innerHTML =
      '<div class="opening-film-stage">' +
        '<video id="opening-film-video" playsinline preload="auto" poster="assets/harbole-opening.jpg">' +
          '<source src="assets/harbole-opening.mp4?v=song3" type="video/mp4">' +
        '</video>' +
        '<div class="opening-film-fallback" id="opening-film-fallback" hidden></div>' +
        '<div class="opening-film-shade"></div>' +
      '</div>' +
      '<div class="opening-film-top">' +
        '<div class="opening-film-brand">' +
          '<img src="assets/mark.svg" alt="" width="42" height="42">' +
          '<span><strong>बुन्देली हरबोले</strong><small>बुन्देलखण्ड की पुकार</small></span>' +
        '</div>' +
        '<button type="button" class="opening-film-skip" id="opening-film-skip">छोड़ें</button>' +
      '</div>' +
      '<div class="opening-film-copy">' +
        '<p class="opening-film-kicker" id="opening-film-kicker">हरबोले कह रहे हैं</p>' +
        '<p class="opening-film-line" id="opening-film-line">हमने सुनी कहानी थी, खूब लड़ी मर्दानी, वह तो झाँसी वाली रानी थी</p>' +
        '<div class="opening-film-actions">' +
          '<button type="button" class="opening-film-sound" id="opening-film-sound" hidden>आवाज़ चालू करें</button>' +
          '<button type="button" class="opening-film-continue" id="opening-film-continue" hidden>आगे बढ़ें</button>' +
        '</div>' +
      '</div>'

    document.body.appendChild(root)
    html.classList.add('opening-film-open')

    video = document.getElementById('opening-film-video')
    var fallback = document.getElementById('opening-film-fallback')

    document.getElementById('opening-film-skip').addEventListener('click', closeFilm)
    document.getElementById('opening-film-continue').addEventListener('click', closeFilm)
    document.getElementById('opening-film-sound').addEventListener('click', enableSound)
    document.addEventListener('keydown', onKey)

    if (video) {
      video.addEventListener('error', function () {
        video.hidden = true
        if (fallback) fallback.hidden = false
      })
      video.addEventListener('timeupdate', syncCaptions)
      video.addEventListener('ended', function () {
        setLine(lines.length - 1)
        setKicker(21)
        showContinue()
      })
    }

    setLine(0)
    setKicker(0)
    playVideo(true)
    document.getElementById('opening-film-skip').focus()
  }

  function start() {
    if (started || closed || readSeen() || lockPending()) return
    started = true
    if (document.body) mount()
    else document.addEventListener('DOMContentLoaded', mount)
  }

  document.addEventListener('bjp-site-unlocked', start)

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start)
  } else {
    start()
  }
})()
