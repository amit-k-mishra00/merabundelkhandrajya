'use strict'
const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const menu = $('#menu')
const nav = $('#nav')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? 'मेन्यू बंद करें' : 'मेन्यू खोलें')
  nav.classList.toggle('open',open)
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => { if(!menu.contains(e.target))toggleMenu(false) })
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()} })
const links = $$('#nav a')
const anchors = links.map(a=>a.hash && a.getAttribute('href').startsWith('#') ? $(a.hash) : null)
let previous,scheduled
function updateNav(){
  scheduled=false
  const active=anchors.filter(el=>el && el.getBoundingClientRect().top<innerHeight*.4).pop()||anchors.find(Boolean)
  if(!active || previous===active)return
  previous=active
  links.forEach(link=>{
    if(link.hash==='#'+active.id)link.setAttribute('aria-current','location')
    else if(link.getAttribute('href').startsWith('#')) link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateNav)}},{passive:true})
updateNav()

// A schematic of district headquarters, with small offsets for readable labels.
const districts=[
  ['जालौन',235,40,'उरई'],['हमीरपुर',371,86],['झाँसी',126,149],['महोबा',334,181],['बाँदा',467,144],['चित्रकूट',589,162,'कर्वी'],['ललितपुर',93,319],
  ['दतिया',98,99],['निवाड़ी',186,196],['टीकमगढ़',206,276],['छतरपुर',307,239],['पन्ना',443,272],['दमोह',321,392],['सागर',178,400]
]
const groups = ['उत्तर प्रदेश','मध्य प्रदेश'].map(label=>{
  const opt = document.createElement('optgroup')
  opt.label=label
  $('#district').append(opt)
  return opt
})
const districtSymbols=districts.map(([name,x,y,city],i)=>{
  const state=Number(i>=7)
  groups[state].append(new Option(name,name))
  const tone=state?'#29201c':'#cb3d08'
  return '<g transform="translate('+x+','+y+')"><title>'+name+' · '+groups[state].label+'</title><circle r="12" fill="'+tone+'" opacity=".14"/><circle r="6" fill="'+tone+'"/><text y="37" text-anchor="middle" style="font:700 21px Noto,sans-serif;fill:#211711;paint-order:stroke;stroke:#f9efda;stroke-width:6px">'+(city||name)+'</text></g>'
}).join('')
$('#locator').innerHTML='<svg class="map" viewBox="0 0 660 465" aria-hidden="true"><defs><pattern id="dots" width="11" height="11" patternUnits="userSpaceOnUse"><circle r="1.05" cx="5" cy="5" fill="#8a6748" opacity=".22"/></pattern><radialGradient id="spot"><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="fade"><rect width="660" height="465" fill="url(#spot)"/></mask></defs><rect width="660" height="465" fill="url(#dots)" mask="url(#fade)"/><path d="M560 78V22m-10 20 10-20 10 20" stroke="#7d5534" stroke-width="2" fill="none"/><text x="582" y="44" font-size="18" fill="#65452e">उत्तर</text>'+districtSymbols+'</svg>'

let timer
function notify(message){
  const toast=$('.toast')
  const target=$('dialog[open]')||document.body
  if(toast.parentNode!==target)target.append(toast)
  toast.textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>{toast.textContent=''},2900)
}
async function copy(value){
  try{await navigator.clipboard.writeText(value)}
  catch{
    const box=document.createElement('textarea')
    box.value=value
    box.style.cssText='position:fixed;top:0;opacity:0'
    ;($('dialog[open]')||document.body).append(box)
    box.select()
    let success=false
    try{success=document.execCommand('copy')}catch{}
    box.remove()
    if(!success){window.prompt('कॉपी करने के लिए टेक्स्ट चुनें',value);return}
  }
  notify('कॉपी हो गया')
}
$('#copy-song').onclick=()=>copy('बुन्देलखण्ड पुकारे\nबुंदेलखण्ड जनता पार्टी\n\n'+$$('#lyrics div').map(verse=>verse.innerText.trim()).join('\n\n'))
const url=location.protocol==='file:' ? '' : location.origin+location.pathname
const publishedSite='http://merabundelkhand.qd.je/'
const posterPath='assets/bundelkhand-story-poster.jpg'
const posterTags='#BundelkhandRajya #अपनाराज्य #BundelkhandSwarajya'
const message='अपनी माटी, अपना राज्य! एक संकल्प अपने स्वराज्य के निर्माण का!\nबुंदेलखण्ड जनता पार्टी'
const shareText=message+'\n'+publishedSite+'\n'+posterTags
function whatsappHref(){
  return 'https://wa.me/?text='+encodeURIComponent(shareText)
}
function bindWhatsApp(){
  $$('#whatsapp, .js-whatsapp').forEach(link=>{
    link.href=whatsappHref()
    link.setAttribute('data-home-share','1')
  })
}
bindWhatsApp()
$('#copy-link').onclick=()=>copy(shareText)
let storyFile=null
async function prepareStory(){
  if(storyFile)return storyFile
  try{
    const res=await fetch(posterPath)
    if(!res.ok)throw new Error('poster')
    const blob=await res.blob()
    storyFile=new File([blob],'Bundelkhand-Janta-Party-Story.jpg',{type:blob.type||'image/jpeg'})
    const preview=$('#story-preview')
    const download=$('#story-download')
    if(preview)preview.src=posterPath
    if(download){
      download.href=posterPath
      download.download='Bundelkhand-Janta-Party-Story.jpg'
    }
    return storyFile
  }catch{
    notify('पोस्टर लोड नहीं हुआ। फिर कोशिश करें।')
    return null
  }
}
function downloadStory(){
  const download=$('#story-download')
  if(!download||!download.href)return
  download.click()
}
function isPhoneShare(){
  return matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}
const instagramWebHref='https://www.instagram.com/'
function instagramStoryCameraHref(){
  const ua=navigator.userAgent||''
  if(/Android/i.test(ua)){
    return 'intent://story-camera/#Intent;scheme=instagram;package=com.instagram.android;end'
  }
  if(/iPhone|iPad|iPod/i.test(ua)){
    return 'instagram://story-camera'
  }
  return ''
}
function setStoryOpenControl(){
  const open=$('#story-open-ig')
  if(!open)return
  const camera=instagramStoryCameraHref()
  open.hidden=false
  open.href=camera||instagramWebHref
  if(camera)open.removeAttribute('target')
  else open.target='_blank'
  open.rel='noopener'
}
function openInstagramStoryCamera(){
  const href=instagramStoryCameraHref()
  if(!href)return false
  const link=document.createElement('a')
  link.href=href
  link.rel='noopener'
  link.style.display='none'
  document.body.append(link)
  link.click()
  link.remove()
  return true
}
if(navigator.share){
  $('#share-device').hidden=false
  $('#share-device').onclick=async()=>{
    const file=await prepareStory()
    try{
      if(file && navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],text:shareText,title:'बुंदेलखण्ड जनता पार्टी'})
      }else{
        await navigator.share({title:'बुंदेलखण्ड जनता पार्टी',text:shareText})
      }
    }catch(e){if(e.name!=='AbortError')notify('पोस्टर डाउनलोड कर सकते हैं।')}
  }
}
async function openInstagramStory(){
  const file=await prepareStory()
  if(!file)return
  const shareBox=$('#share-box')
  if(shareBox?.open)shareBox.close()
  const storyBox=$('#story-box')
  if(storyBox?.showModal)storyBox.showModal()
  const note=$('#story-share-note')
  setStoryOpenControl()
  if(isPhoneShare()){
    const canShareFile=!!(navigator.share && navigator.canShare?.({files:[file]}))
    if(canShareFile){
      try{
        await navigator.share({files:[file],title:'बुंदेलखण्ड जनता पार्टी'})
        if(note)note.textContent='शेयर शीट से Instagram चुनें। पोस्टर स्टोरी में जोड़कर खुद पुष्टि करें।'
        notify('Instagram चुनें और स्टोरी जोड़कर पुष्टि करें।')
        return
      }catch(err){
        if(err && err.name==='AbortError')return
      }
    }
    downloadStory()
    const opened=openInstagramStoryCamera()
    if(note)note.textContent=opened
      ? 'पोस्टर तैयार है। Instagram स्टोरी कैमरा खुला — पोस्टर जोड़कर पुष्टि करें।'
      : 'पोस्टर तैयार है। Instagram ऐप में स्टोरी बनाएँ, यही पोस्टर जोड़ें और पुष्टि करें।'
    notify(opened?'स्टोरी कैमरा खुला। पोस्टर जोड़कर पुष्टि करें।':'पोस्टर तैयार है। Instagram में स्टोरी जोड़ें।')
    return
  }
  downloadStory()
  window.open(instagramWebHref,'_blank','noopener')
  if(note)note.textContent='पोस्टर तैयार है। Instagram खुला — स्टोरी आप जोड़कर पुष्टि करें। नीचे Instagram खोलें भी दबा सकते हैं।'
  notify('पोस्टर तैयार है। Instagram खुला — स्टोरी आप जोड़ें।')
}
$$('.js-instagram-story').forEach(btn=>btn.addEventListener('click',openInstagramStory))
setStoryOpenControl()
prepareStory()

const canvas=document.createElement('canvas')
canvas.width=1080
canvas.height=1350
let lastBlob, renderId=0
const ctx=canvas.getContext('2d')
const download=$('#download')
const posterArt=new Image()
let ready
async function drawPoster(){
  const current=++renderId
  download.removeAttribute('href')
  if(!ready){
    posterArt.src='assets/movement.webp'
    ready=Promise.all([posterArt.decode(),document.fonts.load('700 90px Eczar','बुन्देलखण्ड'),document.fonts.load('700 42px Noto','अधिकार')])
  }
  try{await ready}catch{ready=null;notify('चित्र लोड नहीं हुआ। दोबारा प्रयास करें।');return}
  const district=$('#district').value
  const cream='#fff1d7',orange='#ff641f'
  ctx.fillStyle='#191310'
  ctx.fillRect(0,0,1080,1350)
  ctx.drawImage(posterArt,525,0,1417,809,0,0,1080,617)
  const shade=ctx.createLinearGradient(0,490,0,620)
  shade.addColorStop(0,'rgba(25,19,16,0)');shade.addColorStop(1,'#191310')
  ctx.fillStyle=shade
  ctx.fillRect(0,490,1080,132)
  ctx.textAlign='center'
  function line(t,y,size,color=cream,family='Eczar'){
    ctx.font='700 '+size+'px '+family+', sans-serif'
    ctx.fillStyle=color
    ctx.fillText(t,540,y,1000)
  }
  line(district?district+' की आवाज़':'बुन्देलखण्ड की आवाज़',654,46,orange,'Noto')
  line('अपनी माटी, अपना राज्य!',800,98)
  line('बुन्देलखण्ड राज्य हमारा गौरव, हमारा अभिमान,',898,42,cream,'Noto')
  line('हमारा हक अधिकार, हमारा विकास एवं हमारी पहचान है!',964,42,cream,'Noto')
  line('जो सपना नही एक दिन हकीकत होगा!',1045,50,orange)
  ctx.fillStyle=orange;ctx.fillRect(80,1094,920,4)
  line('बुंदेलखण्ड जनता पार्टी',1196,68)
  line('Bundelkhand Janta Party',1251,37,orange,'Arial')
  line('एक संकल्प अपने स्वराज्य के निर्माण का!',1313,32,cream,'Noto')
  canvas.toBlob(blob=>{
    if(current!==renderId)return
    if(!blob){notify('चित्र तैयार नहीं हुआ। फिर से कोशिश करें।');return}
    if(lastBlob)URL.revokeObjectURL(lastBlob)
    lastBlob=URL.createObjectURL(blob)
    $('#preview').src=lastBlob
    download.href=lastBlob
    download.download='Bundelkhand-Janta-Party-'+(district||'Sankalp')+'.jpg'
  },'image/jpeg',.94)
}
$('#district').onchange=drawPoster
$$('[data-popup]').forEach(trigger=>trigger.onclick=()=>{
  const popup=document.getElementById(trigger.dataset.popup)
  popup.showModal()
  if(popup.id==='poster')drawPoster()
})
$$('dialog').forEach(popup=>{
  popup.querySelector('.close').onclick=()=>popup.close()
  popup.addEventListener('click',e=>{
    const r=popup.getBoundingClientRect()
    if(e.target===popup&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))popup.close()
  })
  popup.addEventListener('close',()=>{$('.toast').textContent=''})
})

// Mobile photo stories. Only phones fetch the extra photographs.
;(()=>{
  const screen=matchMedia('(max-width:730px)')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const root=$('#stories')
  const frames=$$('.frame')
  const dots=$('.story-dots')
  const toggle=$('.story-toggle')
  let current=0, paused=motion.matches, visible=false, timer, start=null
  let animations=[]
  function load(i){
    const frame=frames[i]
    if(frame.querySelector('img'))return
    const img=new Image()
    img.alt=''
    img.decoding='async'
    img.src='assets/'+frame.dataset.image+'.webp'
    frame.prepend(img)
  }
  function schedule(){
    clearTimeout(timer)
    if(screen.matches && visible && !paused && !document.hidden && !$('dialog[open]') && !start){
      timer=setTimeout(()=>show(current+1,1),5900)
    }
  }
  function show(index,direction){
    const next=(index+frames.length)%frames.length
    if(current!==next){
      const old=frames[current], active=frames[next]
      load(next)
      animations.forEach(a=>a.cancel())
      animations=[]
      old.classList.remove('active')
      old.setAttribute('aria-hidden','true')
      active.classList.add('active')
      active.removeAttribute('aria-hidden')
      if(!motion.matches && active.animate){
        const options={duration:635,easing:'cubic-bezier(.57,.04,.24,1)'}
        const shift=x=>({transform:'translateX('+x+'%)',visibility:'visible'})
        animations=[old.animate([shift(0),shift(-direction*100)],options),
          active.animate([shift(direction*100),shift(0)],options)]
      }
      current=next
      load((current+1)%frames.length)
    }
    Array.from(dots.children).forEach((dot,i)=>dot.setAttribute('aria-current',String(i===current)))
    schedule()
  }
  function playback(value){
    paused=value
    toggle.setAttribute('aria-label',paused?'तस्वीरें चलाएँ':'तस्वीरें रोकें')
    toggle.querySelector('path').setAttribute('d',paused?'M7 5 18 12 7 19Z':'M8 5v14M16 5v14')
    schedule()
  }
  frames.forEach((frame,i)=>{
    const dot=document.createElement('button')
    dot.setAttribute('aria-label',frame.dataset.label)
    dot.onclick=()=>show(i,i>current?1:-1)
    dots.append(dot)
  })
  toggle.onclick=()=>playback(!paused)
  root.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const delta=e.key==='ArrowRight'?1:-1
      show(current+delta,delta)
      dots.children[current].focus({preventScroll:true})
    }
  })
  const track=$('.frames')
  track.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return
    start={x:e.clientX,y:e.clientY}
    track.setPointerCapture(e.pointerId)
    schedule()
  })
  track.addEventListener('pointerup',e=>{
    if(!start||!e.isPrimary)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    start=null
    if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)){
      const delta=dx<0?1:-1
      show(current+delta,delta)
    }else schedule()
  })
  track.addEventListener('pointercancel',()=>{start=null;schedule()})
  function resize(){
    $('#home').classList.toggle('with-stories',screen.matches)
    if(screen.matches){
      load(current)
      load((current+1)%frames.length)
      show(current,1)
    }else clearTimeout(timer)
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting
      schedule()
    },{threshold:.12}).observe(root)
  }else visible=true
  motion.addEventListener('change',()=>playback(motion.matches))
  screen.addEventListener('change',resize)
  document.addEventListener('visibilitychange',schedule)
  $$('dialog').forEach(dialog=>new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']}))
  playback(paused)
  resize()
})()
;(()=>{
  const slider=$('.introduction-slider')
  if(!slider)return
  const slides=$$('.intro-slide')
  const dots=$('.intro-dots')
  const counter=$('.intro-counter')
  let current=0
  function show(index){
    current=(index+slides.length)%slides.length
    slides.forEach((slide,i)=>{
      slide.classList.toggle('active',i===current)
      slide.setAttribute('aria-hidden',i===current?'false':'true')
    })
    Array.from(dots.children).forEach((dot,i)=>dot.setAttribute('aria-current',String(i===current)))
    if(counter)counter.querySelector('strong').textContent=String(current+1).padStart(2,'0')
  }
  slides.forEach((slide,i)=>{
    const dot=document.createElement('button')
    dot.type='button'
    dot.setAttribute('aria-label','पेज '+(i+1))
    dot.onclick=()=>show(i)
    dots.append(dot)
  })
  $('.intro-prev').onclick=()=>show(current-1)
  $('.intro-next').onclick=()=>show(current+1)
  let touchStart=null
  slider.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')touchStart=e.clientX
  })
  slider.addEventListener('pointerup',e=>{
    if(touchStart===null)return
    const distance=e.clientX-touchStart
    touchStart=null
    if(Math.abs(distance)>48)show(current+(distance<0?1:-1))
  })
  slider.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')show(current-1)
    if(e.key==='ArrowRight')show(current+1)
  })
  show(0)
})()
bindWhatsApp()
if (!url) {
  $('#share-box .fine').textContent='स्टोरी में शेयर करने पर पोस्टर तैयार होता है। लिंक और हैशटैग चित्र पर लिखे हैं। Instagram खुलता है; स्टोरी आप खुद जोड़कर पुष्टि करते हैं।'
}
