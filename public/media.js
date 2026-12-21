'use strict'
;(() => {
  const settings = window.partyMedia || {}
  const audio = document.querySelector('#track')
  const input = document.querySelector('#local-song')
  const status = document.querySelector('#audio-note')
  let objectURL
  function useSong(src) {
    audio.src = src
    audio.hidden = false
    audio.volume = 0.35
  }
  if (settings.song) useSong(settings.song)
  input.addEventListener('change', () => {
    const file = input.files[0]
    if (!file) return
    if (objectURL) URL.revokeObjectURL(objectURL)
    objectURL = URL.createObjectURL(file)
    useSong(objectURL)
    status.textContent = file.name
    audio.play().catch(() => { status.textContent = 'सुनने के लिए प्ले दबाएँ।' })
  })
  audio.addEventListener('error', () => { status.textContent = 'रिकॉर्डिंग खुल नहीं पाई। दूसरी ऑडियो फ़ाइल चुनें।' })
  for (const slot of document.querySelectorAll('[data-ad]')) {
    const banner = settings.ads?.[slot.dataset.ad]
    if (!banner?.image || !banner.label || !/^https?:\/\//i.test(banner.link)) continue
    const link = document.createElement('a')
    link.href = banner.link
    link.rel = 'sponsored noopener noreferrer'
    link.target = '_blank'
    const img = document.createElement('img')
    img.loading = 'lazy'
    img.src = banner.image
    img.alt = banner.label
    const label = document.createElement('small')
    label.textContent = 'विज्ञापन'
    link.append(img)
    slot.append(label, link)
    slot.hidden = false
  }
})()
