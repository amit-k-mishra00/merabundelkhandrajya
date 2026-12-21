'use strict'
const element=(tag,text='',cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;return el}
function sourceLink(label,url){const a=element('a',label,'ref');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const historyPanels=historyEntries.map(([era,date,title,body,url],i)=>{
  const d=element('details'); d.id='event-'+i; d.className='history-node'
  const head=element('summary')
  const portrait=element('span',String(i+1).padStart(2,'0'),'history-portrait')
  head.append(portrait,element('small',date),element('span',title))
  d.append(head,element('p',body),sourceLink('मूल स्रोत पढ़ें',url));$('#events').append(d);return d
})
const epochButtons=eraNames.map((name,i)=>{
  const b=element('button',name);b.type='button';b.onclick=()=>selectEra(i);$('#eras').append(b);return b
})
function selectEra(era,selected=historyEntries.findIndex(item=>item[0]===era)){
  epochButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===era)))
  historyPanels.forEach((d,i)=>{d.hidden=historyEntries[i][0]!==era;d.open=i===selected})
}
selectEra(2,10)
function jumpHistory(i){selectEra(historyEntries[i][0],i);historyPanels[i].scrollIntoView({block:'center'})}
if(/^#event-\d+$/.test(location.hash)){const i=Number(location.hash.slice(7));if(historyEntries[i])jumpHistory(i)}
;(()=>{
  const eventsRoot=document.getElementById('events')
  if(!eventsRoot)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const mark=()=>{eventsRoot.classList.add('is-drawn');historyPanels.forEach((d,i)=>setTimeout(()=>d.classList.add('is-in'),reduce?0:i*35))}
  if(reduce||!('IntersectionObserver' in window))mark()
  else{const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){mark();io.disconnect()}},{threshold:.12});io.observe(eventsRoot)}
})()
for(const select of [$('#place'),$('#letter-place')])for(const g of groups)select.append(g.cloneNode(true))
const markers=$$('.map g')
function selectPlace(i){
  $('#place').selectedIndex=i
  const [title,desc,q,url]=placeEntries[i]
  $('#local').replaceChildren(element('h3',title),element('p',desc),sourceLink('ज़िले का परिचय',url),element('p','स्थानीय सवाल · '+q,'q'))
  markers.forEach((m,j)=>m.setAttribute('aria-pressed',String(i===j)))
}
$('.map').removeAttribute('aria-hidden')
markers.forEach((m,i)=>{m.setAttribute('role','button');m.setAttribute('tabindex','0');m.setAttribute('aria-label',districts[i][0]+' ज़िला');m.onclick=()=>selectPlace(i);m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPlace(i)}}})
$('#place').onchange=e=>selectPlace(e.target.selectedIndex);selectPlace(2)
$('#local-poster').addEventListener('click',()=>{$('#district').value=$('#place').value},true)
const questions=[
['ज़िले का स्थानीय सवाल',''],['रोज़गार','इस वित्तीय वर्ष में ज़िले में कितने लोगों को स्थानीय काम और कौशल प्रशिक्षण मिला? कृपया मज़दूरी और आवेदन केन्द्र का ब्योरा दीजिए।'],['पेयजल','जलापूर्ति के तय दिन, पिछली जल जाँच के नतीजे और खराब नलों की मरम्मत की समयसीमा बताइए।'],['सड़क और स्वास्थ्य','बरसात में एम्बुलेंस पहुँचने का रास्ता और सड़क मरम्मत की लागत व समयसीमा बताइए।'],['सिंचाई','नहर के आख़िरी छोर तक पानी पहुँचने की समयसारणी और शिकायत दर्ज करने का तरीका बताइए।'],['राज्य निर्माण','सीमा, बजट, साझा नदियों और प्रतिनिधित्व पर ज़िले में खुली जनसुनवाई आयोजित करने और लोगों की राय सार्वजनिक करने का अनुरोध है।']]
questions.forEach(([label],i)=>$('#subject').append(new Option(label,i)))
function letter(){
  const area=$('#letter-place'), topic=$('#subject').selectedIndex, extra=$('#note-text').value.trim()
  $('#letter-text').textContent=['दिनांक '+new Date().toLocaleDateString('hi-IN',{timeZone:'Asia/Kolkata'}),'सेवा में,\nमाननीय '+$('#recipient').value+', ज़िला '+area.value,'विषय — '+questions[topic][0],extra,topic===0?placeEntries[area.selectedIndex][2]:questions[topic][1],'कृपया संबंधित बजट, काम की स्थिति और अगले कदम की जानकारी लिखित रूप में दें।','धन्यवाद।\nनाम ____________________\nगाँव / वार्ड ____________________'].filter(Boolean).join('\n\n')
}
$$('[data-popup="letter"]').forEach(b=>b.addEventListener('click',()=>{$('#letter-place').value=$('#place').value;letter()},true))
$('#draft').oninput=letter;$('#draft').onchange=letter;$('#draft').onsubmit=e=>e.preventDefault()
$('#letter').addEventListener('close',()=>{$('#draft').reset();$('#letter-text').textContent=''})
$('#copy-letter').onclick=()=>copy($('#letter-text').textContent)
$('#save-letter').onclick=()=>{const a=element('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',$('#letter-text').textContent],{type:'text/plain;charset=utf-8'}));a.download='Patra-'+$('#letter-place').value+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
