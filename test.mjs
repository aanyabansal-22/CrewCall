import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync('worker/index.mjs','utf8')
const mod=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {retrieve,check,extract,cases,sample}').toString('base64'))
const {retrieve,extract,check,sample,cases}=mod
for(const [q,expected,lines] of cases){
 if(q.includes('÷'))continue
 const refs=retrieve(q,sample)
 assert.deepEqual(refs.map(r=>r.line),lines)
 assert.equal(extract(q,refs),expected)
}
assert.equal(check('Where is the pitch?','',retrieve('Where is the pitch?','Room 1\nRoom 2')),'Conflicting notes')
assert.equal(check('venue','fake',[{text:'Lab 1'}]),'Could not verify')
assert.deepEqual(retrieve('When is the workshop schedule?','The workshop starts at 10 AM in Lab 5. Bring your laptop.').map(r=>r.line),[1])
assert.deepEqual(retrieve('Who is the instructor?','The workshop starts at 10 AM in Lab 5. Bring your laptop.'),[])
console.log('Retrieval, line numbers, conflicts, rejected quote OK')
async function call(b,env={},auth=''){
 const r=await mod.default.fetch(new Request('https://local/api/arena',{method:'POST',headers:{'content-type':'application/json',Authorization:auth},body:JSON.stringify(b)}),env)
 if(!r.ok)return r.status
 return (await r.text()).trim().split('\n').map(s=>JSON.parse(s))
}
for(const mode of ['auto','solo','full'])for(let k=0;k<5;k++){
 const events=await call({sample:k,mode}),r=events.pop().result
 assert.equal(r.correct,true)
 assert.equal(r.trace.length,mode==='auto'?[3,2,1,3,3][k]:mode==='full'?3:1)
 assert.deepEqual(events.map(e=>e.start??e.done),r.trace.flatMap(t=>[t.i,t.i]))
}
const secret='PRIVATE_UNRELATED_LINE'
const task={q:'Where is the pitch?',mode:'auto',doc:'Room 24\n'+secret}
assert(!JSON.stringify(await call(task)).includes(secret))
assert.equal(await call({...task,mode:'x'}),400)
assert.equal(await call({...task,model:true}),503)
assert.equal(await call({...task,doc:'x'.repeat(32001)}),400)
assert.deepEqual(await (await mod.default.fetch(new Request('https://local/api/arena'))).json(),{geminiAvailable:false})
const env={OPENAI_API_KEY:'test',MODEL:'test',INPUT_USD_M:'1',OUTPUT_USD_M:'2',ARENA_TOKEN:'test'}
globalThis.fetch=async (_,o)=>{assert(!o.body.includes(secret));return Response.json({choices:[{message:{content:'[0]'}}],usage:{prompt_tokens:10,completion_tokens:5,total_tokens:15}})}
const paid=await call({...task,model:true},env,'Bearer test')
assert.equal(paid.at(-1).result.tokens,15);assert.equal(paid.at(-1).result.cost,0.00002)
const geminiEnv={GEMINI_API_KEY:'gemini-test',MODEL:'gemini-test',ARENA_TOKEN:'test'}
globalThis.fetch=async(url,o)=>{
 assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions')
 assert.equal(o.headers.Authorization,'Bearer gemini-test')
 assert(!o.body.includes(secret))
 assert.equal(JSON.parse(o.body).max_tokens,1024)
 return Response.json({choices:[{message:{content:'[0]'}}],usage:{prompt_tokens:12,completion_tokens:6,total_tokens:18}})
}
assert.equal(await call({...task,model:true},geminiEnv,'Bearer wrong'),403)
const g=await call({...task,model:true},geminiEnv,'Bearer test')
assert.equal(g.at(-1).result.tokens,18)
assert.equal(g.at(-1).result.calls,1)
assert.equal(g.at(-1).result.cost,null)
assert.equal(g.at(-1).result.model,'gemini-test')
assert.deepEqual(await (await mod.default.fetch(new Request('https://local/api/arena'),geminiEnv)).json(),{geminiAvailable:true})
const browserEnv={GEMINI_API_KEY:'gemini-test',MODEL:'gemini-test',ARENA_TOKEN:'browser-test'}
const forwardedHeaders={'content-type':'application/json',origin:'http://127.0.0.1:8787','cf-connecting-ip':'origin-regression'}
const body=JSON.stringify({...task,model:true})
const wrongOriginRequest=new Request('http://localhost:8787/api/arena',{method:'POST',headers:forwardedHeaders,body})
assert.equal((await mod.default.fetch(wrongOriginRequest,browserEnv)).status,403)
const matchingOriginRequest=new Request('http://127.0.0.1:8787/api/arena',{method:'POST',headers:forwardedHeaders,body})
assert.equal((await mod.default.fetch(matchingOriginRequest,browserEnv)).status,200)
assert(readFileSync('dev.mjs','utf8').includes("new URL(req.url,'http://'+host)"))
for(const mode of ['solo','full','auto']){
 const on=await call({...task,mode,model:true},browserEnv,'Bearer browser-test')
 assert.equal(on.at(-1).result.calls,1)
 assert.equal(on.at(-1).result.model,'gemini-test')
 const off=await call({...task,mode,model:false},browserEnv)
 assert.equal(off.at(-1).result.calls,0)
}
for(let i=0;i<9;i++){
 const res=await mod.default.fetch(new Request('https://local/api/arena',{method:'POST',headers:{'content-type':'application/json',origin:'https://local'},body:JSON.stringify({...task,model:true})}),browserEnv)
 assert.equal(res.status,200)
}
const limited=await mod.default.fetch(new Request('https://local/api/arena',{method:'POST',headers:{'content-type':'application/json',origin:'https://local'},body:JSON.stringify({...task,model:true})}),browserEnv)
assert.equal(limited.status,429)
console.log('Origin forwarding regression, Gemini on/off for all three modes, and rate limit OK')
console.log('Gemini adapter: authentication, scoped evidence and usage mocks OK')
globalThis.fetch=async()=>new Response(null,{status:503})
assert.equal((await call({...task,model:true},env,'Bearer test')).at(-1).error,true)
console.log('15 route checks, private line, validation, mock billing and outage OK')
const built=(await import('./dist/server/index.js')).default
for(const path of ['/','/lab.html','/crew.js','/arena.css','/portraits.js']){
 const resp=await built.fetch(new Request('http://localhost'+path))
 assert.equal(resp.status,200)
 const body=await resp.text()
 if(path.endsWith('.js'))new Function(body)
 assert(!body.includes('__NOTES__'))
}
const compare=await Promise.all(['solo','auto','full'].map(mode=>call({mode,q:'Where is the pitch?',doc:'Pitch room: Lab 2\nFood: Pizza'})))
assert(compare[0].at(-1).result.handed>compare[1].at(-1).result.handed)
assert(compare.every(r=>r.at(-1).result.answer==='Pitch room: Lab 2'))
console.log('Built assets, custom comparison and scoped handoff OK')
for(const path of ['/','/lab.html']){
 const html=await (await built.fetch(new Request('http://localhost'+path))).text()
 assert.equal((html.match(/<a data-page=/g)||[]).length,path==='/lab.html'?5:4)
 const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
 new Function(scripts.join('\n;\n'))
 assert(html.includes('window.openArena'))
}
console.log('Both pages load matching scripts and all navigation items')
for(const path of ['/','/lab.html']){
 const page=await (await built.fetch(new Request('https://local'+path))).text()
 assert.equal(page.match(/<footer /g).length,1)
 for(const name of ['Aanya Bansal','Srijan Jain','Tushar Goyal'])assert(page.includes(name+'</span></li>'))
 const credit=page.slice(page.indexOf('<footer')).split('</footer>')[0].replace(/<[^>]*>/g,'')
 assert(credit.includes('© 2026 Team TeraByte'))
 assert.equal(credit.split('Team TeraByte').length,2)
 assert(!page.includes("Where do my notes go?")&&!page.includes("castInfo"))
}
console.log('Direct team credits and removed popups OK')
for(const path of ['/','/lab.html']){
 const html=await(await built.fetch(new Request('https://local'+path))).text()
 assert(!html.includes('<script src=')&&!html.includes('<link rel='))
 const main=html.split('<main>')[1].split('</main>')[0]
 assert(/<h1(?:\s[^>]*)?>/.test(main))
 assert((main.match(/<svg/g)||[]).length>=3)
 if(path==='/')assert(main.includes('Researcher')&&main.includes('Solver')&&main.includes('Critic'))
 else assert(main.includes('Ask a Question')&&html.includes('Compare Answers')&&main.includes('id="sampleChoices"'))
}
console.log('Both documents include their content, artwork, styles and scripts')
const roles=await call({mode:'auto',q:'Who does what?',doc:'Aman is testing the app.\nOur pitch is in Lab 3.\nNeha is presenting the demo.'})
assert.deepEqual(roles.at(-1).result.refs.map(r=>r.line),[1,3])
const changed=(await call({mode:'auto',sample:3})).at(-1).result
assert.equal(changed.verdict,'Room changed')
assert.equal(changed.handed,38)
console.log('Role extraction, room warning and selected note length OK')
const homepage=await (await built.fetch(new Request('https://local/'))).text()
assert(homepage.includes('Sample questions') && homepage.includes('View sample notes'))
assert(homepage.includes('data:font/woff;base64,'))
assert(!homepage.includes('undefined</style>'))
assert.equal((await built.fetch(new Request('https://local/sizecheck.html'))).status,404)
const engine=readFileSync('public/engine.js','utf8')
const local=await import('data:text/javascript;base64,'+Buffer.from(engine+'\nexport {execute}').toString('base64'))
const localNotes='Our workshop is in Lab 7.\nNeha is bringing snacks.'
for(const [q,agents] of [['Where is the workshop?',3],['180 ÷ 3',1],['Summarise the notes',2]]){
 const result=await local.execute(q,localNotes,'Adaptive',null)
 assert.equal(result.trace.length,agents)
 if(agents===3)assert.deepEqual(result.evidence.map(e=>e.text),['Our workshop is in Lab 7.'])
}
console.log('Homepage, embedded fonts and all three browser routes OK')
const labPage=await (await built.fetch(new Request('https://local/lab.html'))).text()
assert(homepage.includes('class="doodles"') && homepage.includes('One question.<br>'))
assert(homepage.includes('id="pitch"') && !homepage.includes('--rail:234px'))
assert(labPage.includes('id="sideHistory"') && labPage.includes('id="historyNav"') && labPage.includes('--rail:234px'))
assert(readFileSync('public/desk.css','utf8').includes('.workspace .headerTools #sideHistory{display:none!important}'))
assert(labPage.includes('<span>History</span>'))
assert(labPage.includes('id="addNotes"')&&labPage.includes('id="file"')&&labPage.includes('id="geminiOption"'))
assert(labPage.includes('Use Gemini to rank note matches')&&labPage.includes('On: Gemini ranks local matches. Off: CrewCall uses local search.')&&!labPage.includes('geminiInfo'))
assert(readFileSync('public/app.js','utf8').includes('r.cost!=null')&&!readFileSync('public/app.js','utf8').includes('cost not configured'))
assert.equal((labPage.match(/id="history"/g)||[]).length,1)
assert(!labPage.includes('id="sideNotes"'))
assert(labPage.includes('Notes are sent to the server. Avoid sensitive information.'))
assert(readFileSync('public/app.js','utf8').includes("$('privacy').hidden=$('privateMode').checked"))
assert(readFileSync('public/app.js','utf8').includes('Time includes network delay; no language model is used.'))
console.log('Comic homepage, workspace sidebar, privacy and timing copy OK')
const quiz=await (await built.fetch(new Request('https://local/challenge.html'))).text()
assert(quiz.includes('Beat the Crew') && !quiz.includes('__NOTES__'))
new Function([...quiz.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n'))
for(const sample of [3,2,4])assert((await call({mode:'auto',sample})).at(-1).result.correct)
const makeDeck=new Function(readFileSync('public/decks.js','utf8')+';return makeDeck')()
for(let id=0;id<6;id++){
 const {lines,rounds}=makeDeck(id)
 for(const [q,,options,answer] of rounds){
  assert.equal(new Set(options).size,3)
  assert.equal((await call({mode:'auto',q,doc:lines.join('\n')})).at(-1).result.answer,answer,q)
 }
}
console.log('All 18 challenge answers matched')
assert(quiz.includes('class="workspace"') && quiz.includes('href="lab.html#play"') && quiz.includes('href="lab.html#bench"'))
assert(!quiz.includes('class="flyer"'))

const workshop='The workshop starts at 10 AM in Lab 5. Bring your laptop and charger.'
const location=(await call({mode:'auto',q:'Where is the workshop?',doc:workshop})).at(-1).result
assert(location.answer.includes('Lab 5'))
assert.equal(location.refs[0].text,'The workshop starts at 10 AM in Lab 5.')
assert.deepEqual(location.trace.map(x=>x.i),[0,1,2])
const absent=(await call({mode:'auto',q:'Who is the instructor?',doc:workshop})).at(-1).result
assert.equal(absent.answer,'')
assert.equal(absent.verdict,'No matching evidence')
console.log('Custom workshop note, evidence and missing-information checks OK')

assert(labPage.includes('id="sampleChoices"') && labPage.includes('Process notes privately on this device'))
assert(!labPage.includes('Agent settings') && !labPage.includes('View source') && !labPage.includes('Run details'))
console.log('Beginner workspace: sample choices, custom notes and inline results')
