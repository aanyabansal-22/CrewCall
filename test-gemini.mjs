// Run locally. The key stays in process memory and is sent only to Google's API.
import {createInterface} from 'node:readline/promises'
import {Writable} from 'node:stream'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import worker from './worker/index.mjs'
try{process.loadEnvFile?.('.env')}catch(error){if(error.code!=='ENOENT')throw error}
const muted=new Writable({write(_chunk,_encoding,done){done()}})
let key=process.env.GEMINI_API_KEY
if(!key){
 if(!process.stdin.isTTY){console.error('Open a terminal and run node test-gemini.mjs');process.exit(1)}
 process.stdout.write('Paste Gemini API key (hidden), then press Enter: ')
 const rl=createInterface({input:process.stdin,output:muted,terminal:true})
 key=(await rl.question('')).trim();rl.close();console.log()
}
if(!key){console.error('No key entered.');process.exit(1)}
try{
 const list=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',{headers:{'x-goog-api-key':key},signal:AbortSignal.timeout(15000)})
 if(!list.ok)throw new Error('Google rejected the model list request (HTTP '+list.status+'). Check the key and project access in AI Studio.')
 const names=(await list.json()).models?.filter(m=>m.supportedGenerationMethods?.includes('generateContent')).map(m=>m.name.replace(/^models\//,''))??[]
 const model=process.env.MODEL||['gemini-3.1-flash-lite','gemini-3-flash-preview','gemini-helium','gemini-3.7-flash','gemini-3.6-flash'].find(m=>names.includes(m))||names.find(m=>/^gemini-.*flash/.test(m)&&!/image|audio|tts|live/.test(m))
 if(!model)throw new Error('No compatible Flash model found. Set MODEL to a text model listed in your AI Studio account.')
 const arenaToken=randomBytes(32).toString('hex')
 const q='Where is the pitch?',doc='Pitch room: Lab 5\nBring your laptop.'
 const start=performance.now()
 const env={GEMINI_API_KEY:key,MODEL:model,ARENA_TOKEN:arenaToken}
 async function run(mode,enabled){
  const response=await worker.fetch(new Request('http://localhost/api/arena',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+arenaToken},body:JSON.stringify({q,doc,mode,model:enabled})}),env)
  if(!response.ok)throw new Error('CrewCall '+mode+' request failed (HTTP '+response.status+').')
  const events=(await response.text()).trim().split('\n').map(JSON.parse)
  if(events.some(event=>event.error))throw new Error('CrewCall '+mode+' run returned an agent error.')
  return events.find(event=>event.result)?.result
 }
 const results=[]
 for(const mode of ['solo','full','auto']){
  const live=await run(mode,true)
  assert(live&&live.calls===1&&live.answer.includes('Lab 5'),mode+' Gemini-on check failed')
  const local=await run(mode,false)
  assert(local&&local.calls===0&&local.answer.includes('Lab 5'),mode+' Gemini-off check failed')
  assert.equal(live.trace.length,mode==='solo'?1:3)
  results.push({mode,live,local})
 }
 console.log('Live Gemini on/off checks PASSED for solo, full and auto')
 console.log('Model:',model)
 if(!process.env.MODEL)console.log('To enable Gemini in the browser, add MODEL='+model+' to your local .env and restart dev.')
 for(const {mode,live,local} of results)console.log(mode+': Gemini on '+live.tokens+' tokens / '+live.trace.length+' agents; Gemini off 0 model calls / '+local.trace.length+' agents')
 console.log('Elapsed:',Math.round(performance.now()-start)+' ms total')
 console.log('Cost: not estimated (pricing not configured)')
}catch(e){console.error(e.message);process.exitCode=1}
