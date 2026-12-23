(function () {
  var cfg = window.BJP_SITE_LOCK || {}
  var expected = String(cfg.key || '').trim()
  var enabled = cfg.enabled === true && expected.length > 0
  var storageKey = 'bjp-site-unlocked'
  var html = document.documentElement

  function readUnlocked() {
    try { return sessionStorage.getItem(storageKey) === '1' } catch (e) { return false }
  }

  function markUnlocked() {
    try { sessionStorage.setItem(storageKey, '1') } catch (e) {}
  }

  function announceUnlocked() {
    try { document.dispatchEvent(new CustomEvent('bjp-site-unlocked')) } catch (e) {}
  }

  if (!enabled || readUnlocked()) {
    html.classList.remove('site-lock-pending')
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', announceUnlocked)
    } else {
      announceUnlocked()
    }
    return
  }

  html.classList.add('site-lock-pending')

  function unlock() {
    markUnlocked()
    html.classList.remove('site-lock-pending')
    var gate = document.getElementById('site-lock')
    if (gate) gate.remove()
    if (document.body) {
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el.getAttribute('data-site-lock-hidden') === '1') {
          el.removeAttribute('aria-hidden')
          el.removeAttribute('data-site-lock-hidden')
        }
      })
    }
    announceUnlocked()
  }

  function showError(node, message) {
    node.textContent = message
    node.hidden = false
  }

  function mount() {
    if (!document.body || document.getElementById('site-lock')) return
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el.id !== 'site-lock' && el.getAttribute('aria-hidden') !== 'true') {
        el.setAttribute('aria-hidden', 'true')
        el.setAttribute('data-site-lock-hidden', '1')
      }
    })

    var gate = document.createElement('div')
    gate.id = 'site-lock'
    gate.setAttribute('role', 'dialog')
    gate.setAttribute('aria-modal', 'true')
    gate.setAttribute('aria-labelledby', 'site-lock-title')
    gate.removeAttribute('aria-hidden')
    gate.innerHTML =
      '<div class="site-lock-card">' +
        '<div class="site-lock-brand">' +
          '<img src="assets/mark.svg" alt="" width="52" height="52">' +
          '<span><strong>बुंदेलखण्ड जनता पार्टी</strong><small lang="en">Bundelkhand Janta Party</small></span>' +
        '</div>' +
        '<p class="site-lock-kicker">वेबसाइट बंद है</p>' +
        '<h1 id="site-lock-title">कुंजी डालें</h1>' +
        '<p class="site-lock-lead">यह वेबसाइट बंद है। आगे देखने के लिए कुंजी डालें।</p>' +
        '<form id="site-lock-form" autocomplete="off">' +
          '<label for="site-lock-key">कुंजी</label>' +
          '<input id="site-lock-key" name="key" type="password" inputmode="numeric" autocomplete="off" spellcheck="false" required>' +
          '<p class="site-lock-error" id="site-lock-error" role="alert" hidden></p>' +
          '<button type="submit">खोलें</button>' +
        '</form>' +
      '</div>'

    document.body.appendChild(gate)

    var form = document.getElementById('site-lock-form')
    var input = document.getElementById('site-lock-key')
    var error = document.getElementById('site-lock-error')

    form.addEventListener('submit', function (event) {
      event.preventDefault()
      var entered = String(input.value || '').trim()
      if (entered === expected) {
        unlock()
        return
      }
      showError(error, 'कुंजी गलत है। फिर कोशिश करें।')
      input.value = ''
      input.focus()
    })

    input.addEventListener('input', function () {
      error.hidden = true
      error.textContent = ''
    })

    input.focus()
  }

  if (document.body) mount()
  else document.addEventListener('DOMContentLoaded', mount)
})()
