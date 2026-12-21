'use strict'
;(()=>{
const mode=$('#mode'), question=$('#question'), log=$('#messages'), form=$('#ask')
const sources={
 india:'https://www.cgihambantota.gov.in/page/fact-sheet-india/',
 law:'https://www.indiacode.nic.in/bitstream/123456789/16124/1/the_constitution_of_india.pdf?fm=pdf#page=23',
 package:historyEntries[11][4]
}
const index=[]
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/़/g,'').replace(/न्(?=[तथदध])/g,'ं').replace(/ण्(?=[टठडढ])/g,'ं').replace(/[०-९]/g,d=>String('०१२३४५६७८९'.indexOf(d))).replace(/[^\p{L}\p{M}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim()
const stop=new Set(normalize('the and what is of in how tell me about hai ka ke kaun ki hai ko hai do राज्य भारत बुन्देलखण्ड बुंदेलखंड के की का में है हैं क्या और कब बताएँ बताओ पर से लिए एक किस था थे हुआ होते बारे कहाँ').split(' '))
function fact(title,body,terms,links,nav,kind){
  const words=new Set(normalize(title+' '+terms).split(' ').filter(w=>!stop.has(w)))
  const item={title,body,words,links,nav,kind};index.push(item);return item
}
const intro=fact('बुन्देलखण्ड का परिचय','1956 में पुनर्गठन के बाद बुन्देलखण्ड दो प्रदेशों में बँट गया — राज्य निर्माण की कहानी यहीं से शुरू होती है। यह उत्तर प्रदेश और मध्य प्रदेश में फैला ऐतिहासिक अंचल है। झाँसी, महोबा, खजुराहो और ओरछा प्रमुख केन्द्र हैं। अलग राज्य एक राजनीतिक माँग है — क़ानून से बना राज्य नहीं।','location parichay kahan परिचय kya hai क्या है रूपरेखा',[['1956 · राज्य पुनर्गठन',historyEntries[10][4]]],'history','region')
const districtList=fact('बुन्देलखण्ड के ज़िले','इस पन्ने पर 2009 के पैकेज के क्षेत्र को निवाड़ी (2018) के गठन के बाद 14 ज़िलों से समझाया गया है।\nउत्तर प्रदेश — '+districts.slice(0,7).map(d=>d[0]).join(', ')+'।\nमध्य प्रदेश — '+districts.slice(7).map(d=>d[0]).join(', ')+'।\nअंतिम राज्य-सीमा सार्वजनिक चर्चा और क़ानूनी प्रक्रिया का विषय है।','जिले जिलों कितने jile zile districts list निवाड़ी',[['2009 का पैकेज',sources.package],['निवाड़ी का गठन',historyEntries[14][4]]],'region','region')
const demand=fact('अलग राज्य की माँग क्यों है?','समर्थकों का तर्क है कि अपनी विधानसभा और बजट से पानी, खेती और रोज़गार के निर्णय क्षेत्र के पास आएँगे। लोग एक ही सरकार से काम का हिसाब माँग सकेंगे। मौजूदा व्यवस्था में भी नल, सड़क और नहर के काम हो सकते हैं; तर्क यह है कि एक बजट के सामने जवाब माँगना आसान होगा। नतीजे बजट बँटवारे, माप और खर्च पर भी निर्भर करेंगे।','why kyon kyun kyu zaruri मांग माँग demand जरूरी',[['लोकसभा में माँग',historyEntries[16][4]]],'path','region')
const status=fact('राज्य बनने की तारीख','अलग बुन्देलखण्ड राज्य अभी बना नहीं है और इन दस्तावेज़ों में बनने की कोई निश्चित तारीख नहीं है। 14 मार्च 2023 को गृह मंत्रालय ने उस दिन कोई नया राज्य बनाने का प्रस्ताव विचाराधीन नहीं बताया। 2 फ़रवरी 2024 को हमीरपुर के सांसद ने लोकसभा में माँग रखी — यह एक सांसद की माँग है, पारित क़ानून नहीं।','status date kab banega तारीख कब बनेगा बनुका',[['2023 का सरकारी जवाब',historyEntries[15][4]],['2024 की कार्यवाही',historyEntries[16][4]]],'history','region')
const capital=fact('प्रस्तावित राजधानी','अलग बुन्देलखण्ड राज्य की सीमा और राजधानी तय होनी बाकी हैं। झाँसी अक्सर चर्चा में आती है, पर यह तयशुदा राजधानी नहीं। माँग है कि पहुँच, पानी, ज़मीन और लागत पर ज़िला स्तर पर सुनवाई हो।','राजधानी rajdhani capital', [['प्रस्ताव का संसदीय संदर्भ',historyEntries[15][4]]],'region','region')
const process=fact('नया राज्य कैसे बनता है?','संविधान का अनुच्छेद 3 संसद को क़ानून बनाकर नया राज्य बनाने, सीमा या नाम बदलने की शक्ति देता है। प्रभावित राज्यों की विधानसभाओं से विचार माँगे जाते हैं। तय अवधि बीतने पर राष्ट्रपति की सिफ़ारिश से विधेयक किसी भी सदन में पेश हो सकता है। दोनों सदनों से पारित विधेयक को राष्ट्रपति की स्वीकृति (अनुच्छेद 111) मिलती है। अनुच्छेद 4 ऐसे क़ानून के पूरक संशोधन की बात करता है।','article 3 अनुच्छेद 4 111 संविधान प्रक्रिया kaise kanoon नया राज्य',[['भारत का संविधान',sources.law]],'path','region')
const past=fact('बुन्देलखण्ड का इतिहास','देवगढ़ का गुप्तकालीन मंदिर, चन्देलों का खजुराहो, बुन्देलों की ओरछा और 1857 की झाँसी इस अंचल के पड़ाव हैं। महोबा आल्हा-ऊदल और तालाबों से जाना जाता है। ब्रिटिश काल में बुन्देलखण्ड एजेन्सी रियासतों का समूह थी। 1948 में बुन्देलखण्ड-बघेलखण्ड की रियासतें विंध्य प्रदेश बनीं; 1 नवम्बर 1956 को राज्य पुनर्गठन अधिनियम से विंध्य प्रदेश मध्य प्रदेश में मिला। सांस्कृतिक क्षेत्र आज भी उत्तर प्रदेश और मध्य प्रदेश में फैला है।','history itihas itihaas इतिहास विरासत चन्देल बुन्देला 1956 विंध्य',[['खजुराहो · यूनेस्को',historyEntries[1][4]],['1956 · राज्य पुनर्गठन',historyEntries[10][4]]],'history','region')
const civic={}
civicEntries.forEach(c=>{
  civic[c.id]=fact(c.title,c.body,c.terms,c.url?[['स्रोत',c.url]]:[], '', 'india')
})
const movement={}
movementEntries.forEach(n=>{
  movement[n.id]=fact(n.title,n.body,n.terms,n.url&&/^https?:\/\//.test(n.url)?[['स्रोत',n.url]]:[], n.nav||'', 'nirman')
})
const notes={}
regionNotes.forEach(n=>{
  notes[n.id]=fact(n.title,n.body,n.terms,n.url&&/^https?:\/\//.test(n.url)?[['स्रोत',n.url]]:[], n.nav||'', 'region')
})
historyEntries.forEach(([era,date,title,body,url,keys],i)=>fact(date+' · '+title,body,keys,[['इतिहास का स्रोत',url]],'event-'+i,'region'))
placeEntries.forEach(([title,info,,url,terms],i)=>fact(districts[i][0]+' · '+title,info,terms,[['ज़िले का स्रोत',url]],'place-'+i,'region'))
$$('.ground .record,.records > .record').forEach((el,i)=>{const a=el.querySelector('a');if(!a)return;fact(el.querySelector('strong').textContent,el.querySelector('p').textContent,['काम रोजगार रोज़गार नौकरी पलायन migration rojgar jobs rozgar palayan','पानी नल पेयजल water pani','सड़क एम्बुलेंस इलाज sadak road','नहर खेत सिंचाई kisan किसान','सूखा drought','पैकेज budget','केन बेतवा ken betwa','ken betwa project केन बेतवा'][i]||'',[['रिपोर्ट पढ़ें',a.href]],'why','region')})
const indiaLike=s=>/(india|bharat|भारत|संविधान|constitution|स्वतंत्रता|आजादी|आज़ादी|गणतंत्र|लोकसभा|राज्यसभा|राष्ट्रपति|प्रधानमंत्री|केन्द्रशासित|union territor|गंगा|यमुना|गोदावरी|नर्मदा|कावेरी|ब्रह्मपुत्र)/.test(normalize(s))
const areaLike=s=>/बुंदेल|bundel|bundal/.test(normalize(s))
const nirmanLike=s=>/(राज्य निर्माण|राज्\w* निर्माण|nirman|andolan|आंदोलन|अलग राज्य|स्वराज्य|संकल्प|statehood|bundelkhand state)/.test(normalize(s))
const indiaOnly=s=>!areaLike(s)&&!nirmanLike(s)&&indiaLike(s)
const originFor=item=>item.kind==='nirman'?'राज्य निर्माण · साइट संग्रह':item.kind==='india'?'भारत · नागरिक ज्ञान · साइट संग्रह':'वेबसाइट के स्रोत · संबंधित जानकारी'
const quickLook=(q)=>{
 const s=normalize(q)
 const area=areaLike(s)
 const movementAsk=nirmanLike(s)||area
 const special=[
 [movement.rooprekha,/(रूपरेखा|कहानी कहाँ|कहाँ से शुरू|राज्य निर्माण क्या|rooprekha)/],
 [movement.reorg1956,/(1956|विंध्य प्रदेश|vindhya|राज्य पुनर्गठन|हटा दिया|मिटा दिया|पहले राज्य|pehle rajya|एजेन्सी|bundelkhand agency|दो दरबार)/],
 [movement.nirman,/(राज्य निर्माण|nirman|आंदोलन|andolan|स्वराज्य|statehood)/],
 [movement.nirmanWhy,/(राज्य.*(क्यों|क्यो|जरूरी)|मांग क्यों|माँग क्यों|पानी.?पलायन|पलायन से राज्य|rajya.*(kyu|kyon|kyun)|why.*state)/],
 [movement.nirmanPath,/(article 3|अनुच्छेद 3|अनुच्छेद 3 क्या|राज्य कैसे|rajya kaise|state kaise|नया राज्य कैसे|कैसे बनेगा)/],
 [movement.nirmanDistricts,/(कौन से जिले|कितने जिले|जिलों की सूची|kitne (jil|zil)|districts|कौन कौन से जिले|जिले कौन|राज्य निर्माण में कौन)/],
 [movement.nirmanStatus,s=>movementAsk&&/(कब बनेगा|kab banega|बन चुका|बन गया|exists|already a state)/.test(s)],
 [movement.nirmanPledge,/(संकल्प|sankalp|pledge)/],
 [movement.nirmanChange,/(क्या बदल|अलग राज्य से क्या|क्या होगा अगर)/],
 [movement.nirmanBudget,s=>movementAsk&&/(विधानसभा|अपना बजट|जनसुनवाई|सीमा)/.test(s)],
 [demand,/(राज्य.*(क्यों|क्यो|जरूरी)|मांग क्यों|माँग क्यों)/],
 [past,/(बुंदेल.*इतिहास|bundelkhand.*(history|iti?haas|itihas)|history of bundelkhand)/],
 [notes.proposal2011,/(2011|चार राज्यों|विधानसभा का प्रस्ताव|mayawati|मायावती)/],
 [notes.kenbetwa,/(केन.?बेतवा|ken.?betwa|नदी जोड़|river linking)/],
 [notes.package,s=>/(7266|पैकेज|bundelkhand package)/.test(s)||(area&&/2009/.test(s))],
 [notes.culture,/(आल्हा|alha|दिवारी|diwari|कालपी|kalpi)/],
 [notes.song,/(जनगीत|पुकारे|pukare|गीत के बोल)/],
 [notes.migration,s=>area&&/(पलायन|migration|रोज़गार|रोजगार|नौकरी)/.test(s)],
 [notes.water,s=>area&&/(पेयजल|पीने का पानी|नल)/.test(s)],
 [notes.farming,s=>area&&/(किसान|खेती|सिंचाई|नहर)/.test(s)],
 [civic.states,/(कितने राज्य|how many states|28 राज्य|राज्यों की संख्या|केन्द्रशासित)/],
 [civic.independence,/(स्वतंत्रता|आजादी|आज़ादी|15 अगस्त|independence day|गणतंत्र|republic day|26 जनवरी)/],
 [civic.constitution,s=>!movementAsk&&/(संविधान|constitution|मौलिक अधिकार|fundamental rights)/.test(s)],
 [civic.government,s=>!movementAsk&&/(राष्ट्रपति|प्रधानमंत्री|president|prime minister|लोकसभा|राज्यसभा)/.test(s)],
 [civic.rivers,/(गंगा|यमुना|गोदावरी|नर्मदा|कावेरी|ब्रह्मपुत्र|नदियाँ|rivers of india|गंगोत्री)/],
 [civic.languages,/(भाषाएँ|languages|आठवीं अनुसूची|scheduled languages)/],
 [civic.cricket,/(विश्व.?कप|vishwa.?cup|world.?cup|क्रिकेट.?कप|cricket.*(cup|जीता|winner|won)|india.*(cup|world|क्रिकेट))/],
 [civic.capitals,s=>indiaOnly(s)&&/(राजधानी|capital of|की राजधानी)/.test(s)]
 ]
 if(area&&/(rajdhani|capital|राजधानी)/.test(s))return [{item:capital,score:100}]
 if(indiaOnly(s)&&/(capital|राजधानी)/.test(s)&&/(india|bharat|भारत)/.test(s))return [{item:civic.capitals,score:100}]
 for(const [item,test] of special){
  if(!item)continue
  if(test instanceof RegExp?test.test(s):test(s))return [{item,score:100}]
 }
 if(/^(बुंदेलखंड|bundelkhand)( क्या है| कहा है| कहां है| kya hai| kahan hai| के बारे में बताओ)?$/.test(s))return [{item:intro,score:100}]
 const words=s.split(' ').filter(w=>w.length>1&&!stop.has(w))
 const ranked=index.map(item=>{
  let score=words.reduce((acc,w)=>acc+(item.words.has(w)?(/^\d{4}$/.test(w)?12:5):0),0)
  if(movementAsk&&item.kind==='nirman')score+=10
  if(movementAsk&&item.kind==='india')score-=8
  if(area&&item.kind==='india')score-=6
  if(indiaOnly(s)&&item.kind==='india')score+=8
  if(indiaOnly(s)&&item.kind==='nirman')score-=12
  return {item,score}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)
 return ranked
}
function addLine(t,c){const el=element('div',t,c);log.append(el);return el}
function draw(box,item,origin){
 box.replaceChildren(element('small',origin),element('h3',item.title),element('p',item.body))
 for(const [label,url] of item.links||[])if(/^https?:\/\//.test(url))box.append(sourceLink(label,url))
 if(item.nav){const b=element('button','पन्ने पर देखें','answer-link');box.append(b);b.onclick=()=>{
  $('#guide').close()
  if(item.nav.startsWith('event-'))return jumpHistory(Number(item.nav.slice(6)))
  if(item.nav.startsWith('place-')){selectPlace(Number(item.nav.slice(6)));$('#region').scrollIntoView();return}
  document.getElementById(item.nav)?.scrollIntoView()
 }}
 const b=element('button','कॉपी करें','answer-link');b.onclick=()=>copy(item.body);box.append(b)
}
const privacy={local:'तुरंत जवाब आपके डिवाइस पर साइट के संग्रह से बनता है।',wiki:'खोजने पर आपका सवाल विकिपीडिया को भेजा जाएगा।',ai:'सवाल और पिछली बातचीत का संक्षिप्त संदर्भ OpenAI को जाएगा। स्रोत भी जाँचें।'}
const refresh=()=>$('#notice').textContent=privacy[mode.value]
mode.onchange=refresh;refresh()
let controller=null, checked=false, thread=[]
const endpoint=document.querySelector('meta[name="guide-api"]')?.content
$('#ask-ai').addEventListener('click',async()=>{
 if(checked||!endpoint||location.protocol==='file:')return
 checked=true
 try{const r=await fetch(endpoint,{signal:AbortSignal.timeout(4000)});if(r.ok&&(await r.json()).enabled){mode.append(new Option('AI और वेब खोज','ai'));mode.value='ai';refresh()}}catch{}
})
function suggestion(box,q,kind){
 const b=element('button',kind==='ai'?'AI व वेब से जवाब लें':'विकिपीडिया पर खोजें','more')
 box.append(b);b.onclick=()=>{mode.value=kind;refresh();ask(q)}
}
async function wiki(q,signal){
 const lang=/[\u0900-\u097f]/.test(q)?'hi':'en'
 const query=q.replace(/(के बारे में|बताइए|बताओ|क्या है|बताएं|what is|tell me about|kya hai|ke bare me)/gi,' ').trim()||q
 const params=new URLSearchParams({action:'query',format:'json',origin:'*',formatversion:'2',generator:'search',gsrsearch:query,gsrlimit:'3',prop:'extracts',exintro:'1',explaintext:'1',exchars:'620',exlimit:'3'})
 const response=await fetch('https://'+lang+'.wikipedia.org/w/api.php?'+params,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('offline')
 const articles=((await response.json()).query?.pages||[]).sort((a,b)=>a.index-b.index)
 const article=articles.find(a=>a.extract)
 if(!article)throw Error('empty')
 return {title:article.title,body:article.extract,links:[[article.title+' · मूल लेख','https://'+lang+'.wikipedia.org/?curid='+article.pageid],['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']]}
}
async function ask(q){
 if(!q||controller)return
 const kind=mode.value, task=new AbortController()
 controller=task;const timer=setTimeout(()=>task.abort(),kind==='ai'?54000:9000)
 addLine(q,'bubble');const box=addLine('खोज जारी है…','answer');log.scrollTop=log.scrollHeight
 question.value='';form.querySelector('.btn').disabled=true
 try{
  if(kind==='local'){
   const hits=quickLook(q)
   if(hits.length){draw(box,hits[0].item,originFor(hits[0].item))
    if(hits[1]&&hits[1].score>=Math.max(8,hits[0].score*0.8)){const alt=element('button','यह भी पढ़ें · '+hits[1].item.title,'more');alt.onclick=()=>draw(box,hits[1].item,originFor(hits[1].item));box.append(alt)}
   }else{
    const miss=nirmanLike(q)||areaLike(q)?'राज्य निर्माण के इस सवाल का जवाब संग्रह में नहीं मिला। विकिपीडिया या AI से अनुच्छेद 3 और क्षेत्र की माँग खोजें।':indiaLike(q)?'इस भारत-सवाल का संक्षिप्त जवाब संग्रह में नहीं है। विकिपीडिया या AI चुनें — भारत के राज्य, संविधान और इतिहास पूछे जा सकते हैं।':'स्थानीय संग्रह में जवाब नहीं मिला। राज्य निर्माण, बुन्देलखण्ड या भारत का सवाल विकिपीडिया/AI से खोजें।'
    box.textContent=miss
   }
   suggestion(box,q,mode.querySelector('[value="ai"]')?'ai':'wiki')
  }else if(kind==='wiki'){
   const item=await wiki(q,task.signal);if(controller!==task)return;draw(box,item,'विकिपीडिया · लेख का अंश')
  }else{
   const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,history:thread.slice(-4)}),signal:task.signal})
   if(!response.ok)throw Error(String(response.status))
   const data=await response.json();if(controller!==task)return
   if(!data||typeof data.text!=='string'||!data.text.trim())throw Error('empty')
   const sources=Array.isArray(data.sources)?data.sources.filter(s=>Array.isArray(s)&&s.length===2&&typeof s[0]==='string'&&/^https?:\/\//.test(s[1])):[]
   draw(box,{title:'जवाब',body:data.text,links:sources},'AI और वेब खोज')
   thread.push({role:'user',content:q},{role:'assistant',content:data.text.slice(0,900)})
  }
 }catch(error){
  if(controller!==task)return
  box.textContent=error.message==='429'?'सवालों की सीमा पूरी हुई। थोड़ी देर बाद प्रयास करें।':'ऑनलाइन जवाब अभी उपलब्ध नहीं है। मूल स्रोत पर खोज जारी रखें।'
  box.append(element('br'),sourceLink('विकिपीडिया खोज खोलें','https://'+(/[\u0900-\u097f]/.test(q)?'hi':'en')+'.wikipedia.org/w/index.php?search='+encodeURIComponent(q)))
 }finally{clearTimeout(timer);if(controller===task){controller=null;form.querySelector('.btn').disabled=false;log.scrollTop=log.scrollHeight}}
}
function clear(){controller?.abort();controller=null;thread=[];log.querySelectorAll('.bubble,.answer').forEach(n=>n.remove());question.value='';form.querySelector('.btn').disabled=false}
$('#clear-chat').onclick=clear;$('#guide').addEventListener('close',clear)
form.onsubmit=e=>{e.preventDefault();ask(question.value.trim())}
$$('#suggest button').forEach(b=>b.onclick=()=>ask(b.textContent))
})()
