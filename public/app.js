'use strict'
/* function (not const) so this can load after app-nav.js without "Identifier '$' has already been declared" */
function $(s){ return document.querySelector(s) }
function $$(s){ return [...document.querySelectorAll(s)] }
/* Mobile menu + chrome: app-nav.js */
const links = $$('#nav a').filter(a => a.hash && a.hash.startsWith('#') && $(a.hash))
const anchors = links.map(a => $(a.hash))
let previous,scheduled
function updateNav(){
  scheduled=false
  if(!anchors.length)return
  const active=anchors.filter(el=>el.getBoundingClientRect().top<innerHeight*.4).pop()||anchors[0]
  if(previous===active)return
  previous=active
  links.forEach(link=>{
    if(link.hash==='#'+active.id)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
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
$('#copy-song').onclick=()=>copy('बुन्देलखण्ड पुकारे\nबुंदेलखण्ड स्वराज्य\n\n'+$$('#lyrics div').map(verse=>verse.innerText.trim()).join('\n\n'))
const url=location.protocol==='file:' ? '' : location.origin+location.pathname
const message='अपनी माटी, अपना राज्य! समर्थन करें दबाकर बुन्देलखण्ड राज्य निर्माण आंदोलन में जुड़ें।'
$('#copy-link').onclick=()=>copy(url)
if(navigator.share){
  $('#share-device').hidden=false
  $('#share-device').onclick=async()=>{
    const text=window.Prachar?window.Prachar.text():message+'\n'+url
    try{await navigator.share({title:document.title,text,url})}
    catch(e){if(e.name!=='AbortError')notify('आप लिंक कॉपी कर सकते हैं।')}
  }
}

const canvas=document.createElement('canvas')
canvas.width=1080
canvas.height=1350
let lastBlob, renderId=0
const ctx=canvas.getContext('2d')
const download=$('#download')
const posterArt=new Image()
let readySrc=''
async function drawPoster(){
  const current=++renderId
  download.removeAttribute('href')
  const district=$('#district').value
  const artMap=window.BK_DISTRICT_ART||{}
  const artFile=artMap[district]||'rally.webp'
  const artSrc='assets/'+artFile
  try{
    if(readySrc!==artSrc){
      posterArt.src=artSrc
      await Promise.all([posterArt.decode(),document.fonts.load('700 90px Eczar','बुन्देलखण्ड'),document.fonts.load('700 42px Noto','अधिकार')])
      readySrc=artSrc
    }
  }catch{readySrc='';notify('चित्र लोड नहीं हुआ। दोबारा प्रयास करें।');return}
  if(current!==renderId)return
  const cream='#fff1d7',orange='#ff641f',navy='#0B1F33',emerald='#0F6B4C'
  ctx.fillStyle=navy
  ctx.fillRect(0,0,1080,1350)
  /* Cover-draw district photo uniquely per district */
  const iw=posterArt.naturalWidth||1417,ih=posterArt.naturalHeight||809
  const targetH=640,scale=Math.max(1080/iw,targetH/ih)
  const dw=iw*scale,dh=ih*scale
  ctx.drawImage(posterArt,(1080-dw)/2,0,dw,dh)
  const shade=ctx.createLinearGradient(0,420,0,640)
  shade.addColorStop(0,'rgba(11,31,51,0)');shade.addColorStop(1,navy)
  ctx.fillStyle=shade
  ctx.fillRect(0,420,1080,220)
  /* Accent bar — saffron / green brand */
  ctx.fillStyle=orange;ctx.fillRect(0,0,1080,10)
  ctx.fillStyle=emerald;ctx.fillRect(0,10,1080,6)
  ctx.textAlign='center'
  function line(t,y,size,color=cream,family='Eczar'){
    ctx.font='700 '+size+'px '+family+', sans-serif'
    ctx.fillStyle=color
    ctx.fillText(t,540,y,1000)
  }
  const hiTagline={
    'झाँसी':'वीरभूमि · किला और गौरव',
    'निवाड़ी':'ओरछा · बेतवा किनारे',
    'महोबा':'आल्हा-ऊदल की धरा',
    'चित्रकूट':'श्रद्धा और वनस्थली',
    'पन्ना':'हीरा और जंगल',
    'सागर':'लाखा बंजारा · शिक्षा नगर',
    'छतरपुर':'खजुराहो द्वार',
    'बाँदा':'कालिंजर की पहाड़ियाँ',
    'जालौन':'कालपी काग़ज़ · खेती',
    'हमीरपुर':'केन–बेतवा · सिंचाई',
    'ललितपुर':'देवगढ़ शिल्प',
    'दतिया':'सात मंज़िला महल',
    'टीकमगढ़':'कुण्डेश्वर · केशव',
    'दमोह':'सिंगौरगढ़ स्मृति'
  }
  line(district?district+' की आवाज़':'बुन्देलखण्ड की आवाज़',690,48,orange,'Noto')
  if(district&&hiTagline[district]) line(hiTagline[district],748,34,cream,'Noto')
  line('अपनी माटी, अपना राज्य!',840,92)
  line('बुन्देलखण्ड राज्य हमारा गौरव, हमारा अभिमान,',938,40,cream,'Noto')
  line('हमारा हक अधिकार, हमारा विकास एवं हमारी पहचान है!',1000,40,cream,'Noto')
  line(district?district+' · Bundelkhand Swarajya':'Bundelkhand Swarajya',1080,44,orange,'Noto')
  ctx.fillStyle=orange;ctx.fillRect(80,1120,920,4)
  line('बुंदेलखण्ड स्वराज्य',1210,64)
  line('Discover · Support · Share',1268,34,cream,'Noto')
  line('एक संकल्प अपने स्वराज्य के निर्माण का!',1320,30,cream,'Noto')
  canvas.toBlob(blob=>{
    if(current!==renderId)return
    if(!blob){notify('चित्र तैयार नहीं हुआ। फिर से कोशिश करें।');return}
    if(lastBlob)URL.revokeObjectURL(lastBlob)
    lastBlob=URL.createObjectURL(blob)
    $('#preview').src=lastBlob
    download.href=lastBlob
    download.download='Bundelkhand-Swarajya-'+(district||'Sankalp')+'.jpg'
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
  if(!root||!frames.length||!dots||!toggle)return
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
if (!url) {
  $('#copy-link').hidden=true
  $('#share-box .fine').textContent='वेबसाइट का लिंक साझा करने के लिए प्रकाशित पेज खोलें।'
}
