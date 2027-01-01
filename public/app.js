(()=>{
const $=id=>document.getElementById(id)
const names=['Researcher','Solver','Critic'],colors=['#ff735b','#a69aff','#ffd364']
const sampleNotes=__NOTES__
const examples=[
 {q:'Stage time?',label:'How long is our pitch?',desc:'Find a fact in the notes',icon:'⌕'},
 {q:'Who does what?',label:'Who does what?',desc:'Pull the team roles together',icon:'≡'},
 {q:'180 ÷ 3',label:'180 ÷ 3',desc:'Solve a quick calculation',icon:'÷'},
 {q:'Are we still in Room 12?',label:'Are we still in Room 12?',desc:'Catch a change in the notes',icon:'↻'},
 {q:'Who are the judges?',label:'Who are the judges?',desc:'See what happens if a fact is missing',icon:'?'}
]
const teams=[{mode:'solo',local:'Single',label:'Solver only',hint:'One agent does the work.'},{mode:'full',local:'Fixed',label:'All three',hint:'Every agent runs.'},{mode:'auto',local:'Adaptive',label:'Adaptive',hint:'Only the agents needed run.'}]
let page='play',custom=false,selected=2,last=null,job=0,busy=false,ai=null,logs=[],modelAvailable=false,geminiAvailable=false
const add=(parent,tag,text='',className='')=>{const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;parent.append(el);return el}
const elapsed=ms=>ms<.1?'<0.1 ms':ms.toFixed(1)+' ms'
const outcome=r=>r.answer|| (r.verdict==='Conflicting notes'?'Your notes disagree.':'Not in these notes.')
const review=r=>({ 'Room changed':'The Critic caught the old room number.', 'Exact quote checked':'The quote matches the notes.', 'No matching evidence':'The answer is not in the notes.', 'Conflicting notes':'The notes contain conflicting information.', 'Calculation repeated':'The Critic repeated the calculation.', 'No separate check':'No separate check was performed.', 'Mismatch':'The answer did not pass the check.', 'Could not verify':'Could not verify the answer.' }[r.verdict]||r.verdict)
function setType(own){
 custom=own;$('sampleChoices').value=own?'own':String(selected);$('ownFields').hidden=!own;$('q').required=own;$('addNotes').hidden=own
}
function setPage(next,rerun=true){
 page=next==='bench'?'bench':next==='history'?'history':'play';markPage(page)
 if(page==='history')document.title='History | Team TeraByte'
 $('labLayout').hidden=page==='history';$('history').hidden=page!=='history'
 $('labTitle').textContent=page==='bench'?'Compare Answers':page==='history'?'History':'Ask a Question'
 $('labIntro').textContent=page==='bench'?'See how one agent, all three agents and our adaptive team handle the same question.':page==='history'?'Your recent questions and results.':'Ask about your notes. See which agents help and why.'
 $('resultTitle').textContent=page==='bench'?'Comparison':'Answer'
 $('go').textContent=page==='bench'?'Compare three approaches':'Get answer'
 $('labLayout').classList.toggle('compareLayout',page==='bench')
 if(rerun&&page!=='history')empty()
}
function empty(){
 job++;busy=false;lock(false);$('out').replaceChildren()
 const placeholder=add($('out'),'div','','emptyResult')
 const face=add(placeholder,'div','','emptyFaces');face.innerHTML=names.map((_,i)=>portrait(i,true)).join('')
 add(placeholder,'h3',page==='bench'?'One question, three approaches':'The crew is ready')
 add(placeholder,'p',page==='bench'?'Choose a question and select Compare three approaches.':'Choose a question and select Get answer.')
 $('runStatus').textContent=''
}
function lock(flag){busy=flag;['sampleChoices','addNotes','q','source','file','useExample','privateMode','enable','useGemini','go'].forEach(id=>{if($(id))$(id).disabled=flag})}
function sample(i){selected=i;setType(false);return run({sample:i,q:examples[i].q,doc:sampleNotes,private:false})}
examples.forEach((ex,i)=>{const option=add($('sampleChoices'),'option',ex.label);option.value=String(i)})
const own=add($('sampleChoices'),'option','Ask my own question or upload notes');own.value='own'
$('sampleChoices').onchange=()=>{const v=$('sampleChoices').value;last=null;if(v==='own'){setType(true);$('q').focus()}else{selected=Number(v);setType(false)}empty()}
$('addNotes').onclick=()=>{setType(true);last=null;empty();$('q').focus()}
fetch('/api/arena').then(r=>r.ok?r.json():Promise.reject()).then(info=>{geminiAvailable=info.geminiAvailable===true;$('geminiOption').hidden=!geminiAvailable;$('geminiHint').hidden=!geminiAvailable;$('useGemini').checked=geminiAvailable}).catch(()=>{geminiAvailable=false;$('geminiOption').hidden=true;$('geminiHint').hidden=true})
const feedback=$('feedback');new MutationObserver(()=>{feedback.hidden=!feedback.textContent}).observe(feedback,{childList:true,subtree:true,characterData:true})
$('useExample').onclick=()=>{$('q').value='Where is the workshop?';$('source').value='The workshop starts at 10 AM in Lab 5. Bring your laptop and charger.';$('feedback').textContent='Example ready. Run it to see the answer.'}
for(const field of ['q','source'])$(field).addEventListener('input',()=>{last=null})
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;setType(true);try{if(f.size>128000||!/[.](txt|md)$/i.test(f.name))throw Error();const text=await f.text();if(text.length>32000||text.includes('\0'))throw Error();$('source').value=text;$('feedback').textContent='Notes attached.'}catch{$('feedback').textContent='Choose a TXT or Markdown file with up to 32,000 characters.'}}
$('privateMode').onchange=()=>{$('privacy').hidden=$('privateMode').checked;$('privacy').textContent='Questions and notes are sent to the server when you run them. Avoid sensitive information.';$('modelOption').hidden=!$('privateMode').checked||!modelAvailable;$('useGemini').disabled=$('privateMode').checked;$('geminiHint').hidden=$('privateMode').checked||!geminiAvailable}
;(async()=>{try{const s=await globalThis.LanguageModel.availability();modelAvailable=s!=='unavailable';$('modelOption').hidden=!modelAvailable||!$('privateMode').checked}catch{}})()
$('enable').onclick=async()=>{if(ai){ai=null;$('enable').textContent='Enable browser AI';$('modelStatus').textContent='';return}lock(true);try{$('modelStatus').textContent='Preparing model…';const session=await LanguageModel.create();session.destroy();ai=async msg=>{let s=await LanguageModel.create();try{const text=await s.prompt(msg);return {text,tokens:Number.isFinite(s.contextUsage)?s.contextUsage:null}}finally{s.destroy()}};$('enable').textContent='Disable browser AI';$('modelStatus').textContent='Ready'}catch{$('modelStatus').textContent='Browser AI is unavailable.'}finally{lock(false)}}
$('ask').onsubmit=e=>{e.preventDefault();if(!custom){sample(selected);return}const q=$('q').value.trim(),doc=$('source').value.trim();if(!q)return;if(!doc&&calculate(q)===null&&!($('privateMode').checked&&ai)){$('feedback').textContent='Add notes for this question, or try a calculation.';return}$('feedback').textContent='';run({q,doc,private:$('privateMode').checked})}
function roleStrip(parent,route=[],running=-1,waiting=false){
 const strip=add(parent,'div','','roleStrip')
 names.forEach((n,i)=>{const used=route.includes(i);const item=add(strip,'div','','roleChip'+(used?' used':waiting?' waiting':' skipped'));item.style.setProperty('--tone',colors[i]);const img=add(item,'div','','roleAvatar');img.innerHTML=portrait(i,true);const text=add(item,'span');add(text,'strong',n);add(text,'small',i===running?'Working…':waiting?'Waiting':used?'Used':'Skipped')})
 return strip
}
function evidence(parent,r,title='From your notes'){
 const part=add(parent,'section','','answerEvidence');add(part,'h3',title)
 if(r.math){add(part,'p','No notes needed for this calculation.');return}
 if(!r.refs.length){add(part,'p','The Researcher found no matching passage. Try words that appear in your notes, or attach a TXT/MD file.');return}
 r.refs.forEach(ref=>{const quote=add(part,'blockquote');add(quote,'small',(r.private?'Passage ':'Line ')+ref.line);add(quote,'p',ref.text)})
}
function sourceUsage(parent,r){
 if(r.math)return
 if(r.handed!=null){const box=add(parent,'div','','noteUsage');add(box,'small','Notes read by the Solver');add(box,'strong',r.handed+' of '+r.total+' characters');const meter=add(box,'meter');meter.min=0;meter.max=Math.max(1,r.total);meter.value=r.handed;meter.setAttribute('aria-label','Notes read by the Solver')}
}
function facts(parent,r,showModel=true){
 const metrics=add(parent,'div','','resultFacts');add(metrics,'span',elapsed(r.elapsed)+' · '+(r.private?'in this browser':'total time'))
 if(!r.private&&r.correct!=null)add(metrics,'span',r.correct?'Matches sample answer':'Differs from sample answer')
 if(showModel||r.calls)add(metrics,'span',r.calls?((r.tokens??'Unknown')+' model tokens'):'No AI model used')
}
async function executeTask(task,team,report){
 const t=performance.now()
 if(task.private){
  const r=await execute(task.q,task.doc,team.local,ai,report)
  return {answer:r.answer.replace(/\[\d+\] /g,''),refs:r.evidence.map(e=>({line:e.id,text:e.text})),trace:r.trace,verdict:r.review||'No separate check',math:calculate(task.q)!==null,elapsed:r.ms,calls:r.calls,tokens:r.tokens,private:true,correct:null}
 }
 const payload=task.sample!=null?{sample:task.sample,mode:team.mode,model:geminiAvailable&&$('useGemini').checked}:{q:task.q,doc:task.doc,mode:team.mode,model:geminiAvailable&&$('useGemini').checked}
 const res=await fetch('/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error(res.status===429?'Gemini is busy. Wait a minute and try again.':res.status===503?'Gemini is not configured on this server.':res.status===403?'Gemini request was blocked by the server. Reload and try again.':'Could not process this question. Try again.')
 const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();let buffer='',result,route=[]
 while(true){const part=await reader.read();if(part.done)break;buffer+=part.value;const lines=buffer.split('\n');buffer=lines.pop()
 for(const line of lines){if(!line.trim())continue;const e=JSON.parse(line);if(e.error)throw Error('The run could not finish. Try again.');if(e.result)result=e.result;else if(e.start!=null){route.push(e.start);report(e.start,[],route)}}}
 if(!result)throw Error('No result received. Try again.')
 return {...result,elapsed:performance.now()-t,total:task.doc.length}
}
function commonAnswer(parent,r,title){
 const box=add(parent,'div','','answerLead');add(box,'small',title);add(box,'h3',outcome(r));return box
}
function showAsk(parent,r,task){
 const box=add(parent,'div','','answerLead');add(box,'h3',outcome(r))
 if(r.answer&&r.trace.some(t=>t.i===2))add(box,'p',review(r),'verdictLine')
 add(parent,'h3','Agent activity','workHeading');roleStrip(parent,r.trace.map(t=>t.i))
 if(!r.math)evidence(parent,r)
 const metadata=add(parent,'div','','runMeta')
 if(!r.math&&r.handed!=null)add(metadata,'span',r.handed?'Solver received '+r.handed+' of '+r.total+' note characters':'No matching lines reached the Solver ('+r.total+' note characters searched)')
 add(metadata,'span',elapsed(r.elapsed))
 add(metadata,'span',r.calls?'Gemini · '+(r.tokens??'unknown')+' tokens':r.private?'Browser tools · no language model':'Server tools · no language model')
 const b=add(parent,'button','Compare this question','textAction');b.onclick=()=>{location.hash='bench';setPage('bench',false);run(task);window.scrollTo(0,0)}
}
function showCompare(parent,runs,task){
 const saved=runs[1].trace.length-runs[2].trace.length
 const lead=add(parent,'div','','compareSummary')
 add(lead,'strong',saved?'Adaptive skipped '+saved+' unnecessary '+(saved===1?'agent':'agents')+'.':'Adaptive used all three agents for this question.')
 const same=runs.every(r=>r.answer===runs[0].answer)
 if(same)add(lead,'p','All three returned the same '+(runs[0].answer?'answer.':'result.'))
 const wrap=add(parent,'div','','comparisonTableWrap'),table=add(wrap,'table','','comparisonTable')
 const head=add(add(table,'thead'),'tr');add(head,'th','')
 ;['One agent','All three','Adaptive'].forEach((name,i)=>{const th=add(head,'th',name,i===2?'adaptiveCell':'');th.scope='col';add(th,'small',['Solver only','Always all three','Our approach'][i])})
 const body=add(table,'tbody')
 function row(label,render){const tr=add(body,'tr');add(tr,'th',label).scope='row';runs.forEach((r,i)=>{const cell=add(tr,'td','',i===2?'adaptiveCell':'');render(cell,r,i)})}
 if(same){const tr=add(body,'tr');add(tr,'th','Answer').scope='row';const cell=add(tr,'td','','sharedAnswer');cell.colSpan=3;add(cell,'strong',outcome(runs[2]))}else row('Answer',(c,r)=>add(c,'strong',outcome(r)))
 row('Agents used',(c,r)=>{add(c,'strong',r.trace.length+' / 3');const icons=add(c,'div','','miniCrew');names.forEach((name,i)=>{const used=r.trace.some(t=>t.i===i),face=add(icons,'span','',used?'active':'inactive');face.style.setProperty('--tone',colors[i]);face.innerHTML=portrait(i,true);face.title=name+(used?' used':' skipped');face.setAttribute('aria-label',face.title)})})
 row('Time',(c,r)=>add(c,'span',elapsed(r.elapsed)))
 row('Checked?',(c,r)=>add(c,'span',r.trace.some(t=>t.i===2)?review(r):'No separate check'))
 if(!runs.every(r=>r.math))row('Notes sent to Solver',(c,r)=>add(c,'span',r.handed==null?'Not measured':r.handed+' characters'))
 if(runs.every(r=>r.correct!=null))row('Matches expected answer?',(c,r)=>add(c,'span',r.correct?'Correct':'Different'))
 if(runs.some(r=>r.calls))row('Model tokens',(c,r)=>add(c,'span',r.calls?(r.tokens??'Unknown'):'No model call'))
 if(runs.some(r=>r.cost!=null))row('Estimated API cost',(c,r)=>add(c,'span',r.cost==null?'—':'$'+r.cost.toFixed(6)))
 if(!runs[2].math)evidence(parent,runs[2],'Evidence used by Adaptive')
 if(!same&&!runs[2].math)runs.slice(0,2).forEach((r,i)=>{if(JSON.stringify(r.refs)!==JSON.stringify(runs[2].refs))evidence(parent,r,'Evidence used by '+['One agent','All three'][i])})
 add(parent,'p',task.private?'Measured in your browser. '+(runs.some(r=>r.calls)?'Model calls were made.':'No language model used.'):runs.some(r=>r.calls)?'Measured round-trip time includes network delay. Gemini ranks evidence passages; the Solver quotes them and the Critic checks the source.':'Time includes network delay; no language model is used.','resultNote')
}
async function run(task){
 const id=++job;last={...task};setType(task.sample==null);lock(true);$('out').replaceChildren();$('runStatus').textContent='Working…'
 const compare=page==='bench',waiting=add($('out'),'div','','waitingArea');add(waiting,'h3',compare?'Running three teams…':'Finding an answer…');let strip=roleStrip(waiting,[],-1,true)
 try{
 const runTeam=team=>executeTask(task,team,(i,t,route)=>{if(id!==job||compare)return;strip.remove();strip=roleStrip(waiting,route,i,true)})
 const runs=compare?await Promise.all(teams.map(runTeam)):[await runTeam(teams[2])]
 if(id!==job)return
 $('out').replaceChildren();compare?showCompare($('out'),runs,task):showAsk($('out'),runs[0],task);$('runStatus').textContent='Complete'
 logs.unshift({task,compare,result:outcome(runs.at(-1))});logs=logs.slice(0,20);drawHistory()
 }catch(e){if(id!==job)return;$('out').replaceChildren();add($('out'),'p',e.message||'Something went wrong. Try again.');const retry=add($('out'),'button','Try again','primary');retry.onclick=()=>run(task);$('runStatus').textContent='Could not finish'}
 finally{if(id===job)lock(false)}
}
function drawHistory(){const box=$('logs');box.replaceChildren();if(!logs.length){box.textContent='Your questions will appear here.';return}logs.forEach(entry=>{const b=add(box,'button','','historyRow');add(b,'strong',entry.task.q);add(b,'small',entry.result);b.onclick=()=>{if(entry.task.sample!=null)selected=entry.task.sample;else{$('q').value=entry.task.q;$('source').value=entry.task.doc;$('privateMode').checked=entry.task.private;$('privateMode').onchange()}setPage(entry.compare?'bench':'play',false);location.hash=page;run(entry.task)}})}
$('erase').onclick=()=>{logs=[];drawHistory()}
$('sideHistory').onclick=()=>{if(location.hash!=='#history')location.hash='history';setPage('history',false);drawHistory()}
window.openArena=()=>setPage('bench')
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1),next=h==='history'?'history':h==='bench'?'bench':'play';if(next!==page){setPage(next);if(next==='history')drawHistory()}})
const initial=new URLSearchParams(location.search).get('case');selected=initial!==null&&examples[Number(initial)]?Number(initial):2
setPage(location.hash==='#history'?'history':location.hash==='#bench'?'bench':'play',false);setType(false);empty();if(initial!==null)sample(selected)
if(page==='history')drawHistory()
})()
