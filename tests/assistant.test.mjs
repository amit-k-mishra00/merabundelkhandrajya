import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import handler from '../api/guide.js'
function response(){return {setHeader(){}, status(code){this.code=code;return this},json(data){this.data=data;return this}}}
test('capability flag, validation and source-bearing responses',async()=>{
 const saved=process.env.OPENAI_API_KEY, original=globalThis.fetch
 try{
  delete process.env.OPENAI_API_KEY
  const get=response();await handler({method:'GET',headers:{}},get)
  assert.deepEqual(get.data,{enabled:false})
  process.env.OPENAI_API_KEY='mock-test-key'
  const call=async body=>{const res=response();await handler({method:'POST',headers:{'content-type':'application/json'},body},res);return res}
  assert.equal((await call({question:' '})).code,400)
  globalThis.fetch=async(url,request)=>{
    assert.equal(url,'https://api.openai.com/v1/responses')
    const args=JSON.parse(request.body);assert.equal(args.tools[0].type,'web_search');assert.ok(args.input.length)
    assert.match(args.instructions,/You MUST answer India questions/)
    assert.match(args.instructions,/out of scope/)
    assert.match(args.instructions,/Bundelkhand Rajya Nirman/)
    assert.match(args.instructions,/FIRST-CLASS TOPIC/)
    assert.match(args.instructions,/STARTING LINE/)
    assert.match(args.instructions,/1956 में पुनर्गठन के बाद बुन्देलखण्ड दो प्रदेशों में बँट गया/)
    assert.match(args.instructions,/Do not hijack/)
    assert.match(args.instructions,/Article 3/)
    assert.match(args.instructions,/Ken-Betwa/)
    assert.match(args.instructions,/21 Nov 2011/)
    assert.match(args.instructions,/Vindhya Pradesh/)
    assert.match(args.instructions,/States Reorganisation Act, 1956/)
    assert.match(args.instructions,/do not invent a Republic-era state legally named Bundelkhand/)
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:'उत्तर',annotations:[{type:'url_citation',url:'https://sansad.in/',title:'संसद',start_index:0,end_index:5}]}]}]})
  }
  const res=await call({question:'राज्य कैसे बनता है?'});assert.equal(res.code,200);assert.equal(res.data.sources[0][1],'https://sansad.in/');assert.match(res.data.text,/उत्तर/)
 }finally{globalThis.fetch=original;if(saved===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=saved}
})
test('site knowledge covers India civic facts and Bundelkhand notes',()=>{
 const root=join(dirname(fileURLToPath(import.meta.url)),'..')
 const knowledge=readFileSync(join(root,'public/knowledge.js'),'utf8')
 const page=readFileSync(join(root,'public/index.html'),'utf8')
 const client=readFileSync(join(root,'public/guide.js'),'utf8')
 assert.match(knowledge,/civicEntries/)
 assert.match(knowledge,/movementEntries/)
 assert.match(knowledge,/28 राज्य/)
 assert.match(knowledge,/15 अगस्त 1947/)
 assert.match(knowledge,/regionNotes/)
 assert.match(knowledge,/केन–बेतवा/)
 assert.match(knowledge,/आल्हा/)
 assert.match(knowledge,/₹7,266/)
 assert.match(knowledge,/बुन्देलखण्ड राज्य निर्माण/)
 assert.match(knowledge,/अनुच्छेद 3/)
 assert.match(knowledge,/नहीं। अलग बुन्देलखण्ड राज्य क़ानून से अस्तित्व में नहीं है/)
 assert.match(knowledge,/1 नवम्बर 1956/)
 assert.match(knowledge,/विंध्य प्रदेश मध्य प्रदेश में मिला/)
 assert.match(knowledge,/राज्य पुनर्गठन अधिनियम, 1956/)
 assert.match(knowledge,/reorg1956/)
 assert.match(knowledge,/id:'rooprekha'/)
 assert.match(knowledge,/1956 में पुनर्गठन के बाद बुन्देलखण्ड दो प्रदेशों में बँट गया — राज्य निर्माण की कहानी यहीं से शुरू होती है।/)
 assert.match(page,/1956 में पुनर्गठन के बाद बुन्देलखण्ड दो प्रदेशों में बँट गया — राज्य निर्माण की कहानी यहीं से शुरू होती है।/)
 assert.match(page,/history-start/)
 assert.match(page,/सवाल पूछिए — 1956 से शुरू/)
 assert.match(page,/1956 में क्या हुआ/)
 assert.match(page,/क्या 1956 में बुन्देलखण्ड राज्य हटा दिया गया/)
 assert.match(page,/बुन्देलखण्ड राज्य निर्माण क्या है/)
 assert.match(page,/अनुच्छेद 3 क्या कहता है/)
 assert.match(client,/kind==='india'/)
 assert.match(client,/kind==='nirman'/)
 assert.match(client,/civicEntries/)
 assert.match(client,/movementEntries/)
 assert.match(client,/nirmanLike/)
 assert.match(client,/movement.rooprekha/)
 assert.match(client,/indiaOnly/)
})

test('API rejects whitespace-only keys and malformed provider answers',async()=>{
 const saved=process.env.OPENAI_API_KEY, original=globalThis.fetch
 try{
  process.env.OPENAI_API_KEY='   '
  const get=response();await handler({method:'GET',headers:{}},get)
  assert.deepEqual(get.data,{enabled:false})

  process.env.OPENAI_API_KEY='mock-test-key'
  globalThis.fetch=async()=>Response.json({output:[]})
  const post=response();await handler({method:'POST',headers:{'content-type':'application/json'},body:{question:'राजधानी'}},post)
  assert.equal(post.code,502);assert.deepEqual(post.data,{error:'empty'})
 }finally{
  globalThis.fetch=original
  if(saved===undefined)delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY=saved
 }
})

test('guide routes India capital questions to capital knowledge',()=>{
 const root=join(dirname(fileURLToPath(import.meta.url)),'..')
 const client=readFileSync(join(root,'public/guide.js'),'utf8')
 assert.match(client,/if\(indiaOnly\(s\).*civic\.capitals/)
 assert.doesNotMatch(client,/civic\.states,score:100/)
})

test('introduction keeps the original article and awareness message on separate slides',()=>{
 const root=join(dirname(fileURLToPath(import.meta.url)), '..')
 const page=readFileSync(join(root,'public/index.html'),'utf8')
 const client=readFileSync(join(root,'public/app.js'),'utf8')
 assert.match(page,/class="intro-slide active"/)
 assert.match(page,/पेज 2: जागरूकता संदेश/)
 assert.match(page,/intro-counter/)
 assert.match(page,/हर आदमी के हृदय/)
 assert.match(page,/देश की आज़ादी के 80 वर्ष बाद/)
 assert.match(page,/बुन्देलखण्ड राज्य निर्माण के लिए जन-जन को जागरूक करना है/)
 assert.match(client,/intro-prev/)
 assert.match(client,/intro-next/)
})

test('guide routes cricket World Cup questions to India facts',()=>{
 const root=join(dirname(fileURLToPath(import.meta.url)), '..')
 const knowledge=readFileSync(join(root,'public/knowledge.js'),'utf8')
 const client=readFileSync(join(root,'public/guide.js'),'utf8')
 assert.match(knowledge,/id:'cricket'/)
 assert.match(knowledge,/1983/)
 assert.match(knowledge,/2011/)
 assert.match(knowledge,/2007/)
 assert.match(knowledge,/2024/)
 assert.match(client,/civic\.cricket/)
 assert.match(client,/world\.\?cup/)
})
