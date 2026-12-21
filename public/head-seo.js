/* Fills canonical and social URLs from the live domain, so one build works on any host. */
(function () {
  if (!location.origin || location.protocol === 'file:') return
  var page = location.origin + location.pathname
  var image = location.origin + '/assets/orchha-aerial.jpg'

  var canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = page

  function meta(attr, key) {
    var node = document.querySelector('meta[' + attr + '="' + key + '"]')
    if (!node) {
      node = document.createElement('meta')
      node.setAttribute(attr, key)
      document.head.appendChild(node)
    }
    return node
  }

  function absolute(node) {
    var value = node.getAttribute('content') || ''
    if (!value) return ''
    if (value.charAt(0) === '/') return location.origin + value
    return value
  }

  meta('property', 'og:url').setAttribute('content', page)
  meta('property', 'og:type').setAttribute('content', meta('property', 'og:type').getAttribute('content') || 'website')
  meta('property', 'og:locale').setAttribute('content', 'hi_IN')
  meta('property', 'og:site_name').setAttribute('content', 'बुंदेलखण्ड स्वराज्य')

  var ogImage = meta('property', 'og:image')
  ogImage.setAttribute('content', absolute(ogImage) || image)
  var twImage = meta('name', 'twitter:image')
  twImage.setAttribute('content', absolute(twImage) || ogImage.getAttribute('content'))
  if (!meta('name', 'twitter:card').getAttribute('content')) {
    meta('name', 'twitter:card').setAttribute('content', 'summary_large_image')
  }
})()
