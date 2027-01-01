(()=>{
const panel=document.getElementById('role')
if(panel) ['Researcher','Solver','Critic'].forEach((name,i)=>{
const b=document.getElementById('art').children[i]
b.onclick=()=>{
byId('roleFace').innerHTML=portrait(i,true)
byId('roleFace').style.setProperty('--roleTint',tints[i])
panel.querySelector('h2').textContent=name
panel.querySelector('p').textContent=['“Which line?” I look for the words in your question and nearby ideas, like room and venue.','“Give me the numbers.” I do the maths or quote the lines we found.','“Show me proof.” I check the wording and flag room changes. A quote can still be wrong if the notes are wrong.'][i]
panel.showModal()
}

})
const byId=id=>document.getElementById(id)
const cast=['Researcher','Solver','Critic'],tints=['#ff806a','#b5a5ff','#ffda73']
const sampleText=__NOTES__
const questions=['Stage time?','Who does what?','180 seconds ÷ 3','Are we still in Room 12?','Who are the judges?']
const modes=['solo','full','auto'],titles=['Solver only','All three','Adaptive']
const cards=panel?[...byId('art').children]:[]
function add(p,tag,text,cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;p.append(e);return e
}
const badges=cards.map((c,i)=>{
 const hint=add(c,'span',['Find a line','Work it out','Check a claim'][i],'roleHint')
 hint.setAttribute('aria-hidden','true')
 return add(c,'span','','badge')
})
let selected=0,job
function status(i,s){
 cards[i].classList.toggle('resting',s==='Skipped'||s==='Waiting')
 badges[i].textContent=s
 cards[i].setAttribute('aria-label',cast[i]+' · '+s+' · About this role')
}
function explain(r){
 if(r.math)return 'The Solver can calculate this without searching the notes or asking for a review.'
 if(r.verdict==='Conflicting notes')return 'The lines disagree. The Solver held back and the Critic flagged the conflict.'
 if(r.verdict==='Room changed')return 'The Critic spotted that the room in the question was the old location.'
 if(!r.answer)return 'The Researcher found no matching passage. The Critic flagged the gap.'
 if(r.trace.length===2)return 'The Researcher selected the lines. The Solver used them without a separate review.'

 return 'The Researcher found the passage, the Solver quoted it and the Critic checked the wording.'
}
function response(r){return r.answer||(r.verdict==='Conflicting notes'?'The notes disagree.':'No clear answer in these notes.')}
function focusResult(r){
 if(panel){
 byId('instant').textContent=response(r)+(selected===2?' seconds each':'')
 byId('routeLink').textContent='Compare this answer'
 byId('stamp').textContent=r.verdict==='No matching evidence'?'NOT IN YOUR NOTES':r.verdict==='No separate check'?(r.math?'Calculation':'No separate review'):r.verdict
 byId('stamp').classList.toggle('missing',!r.answer)
 byId('reason').textContent=[
  'Line 5 sets the time limit. The Critic checked the wording against the notes.',
  'Lines 2 to 4 list the assignments. The Solver pulled them together without a separate review.',
  'Three speakers share three minutes. The Solver divides 180 by 3 without opening the notes.',
  'The Critic flagged Room 12 as the old venue. Lab 3 is the new one.',
  'The notes name three teammates, but none of them is listed as a judge.'
 ][selected] || explain(r)
 byId('asked').textContent=r.trace.length===1?'1 agent used':r.trace.length+' agents used'
 for(const [i,name] of cast.entries()){
  const used=r.trace.some(step=>step.i===i)
  const who=add(byId('roster'),'span',name,used?'ran':'satOut')
  add(who,'small',used?['Searched',r.math?'Calculated':r.answer?'Answered':'No answer','Reviewed'][i]:'Skipped')
  who.style.setProperty('--agent',tints[i])
  who.insertAdjacentHTML('afterbegin',portrait(i,true))
 }
 Array.from(byId('noteLines').children).forEach((li,i)=>li.classList.toggle('sourceLine',r.refs.some(ref=>ref.line===i+1)))
 return
 }
 byId('why').textContent=explain(r)
 const source=byId('quotes');source.replaceChildren()
 for(const ref of r.refs){
 const line=add(source,'div','');add(line,'small','L'+ref.line+' ');add(line,'mark',ref.text)
 }
 const d=add(source,'details','');add(d,'summary',selected===null?'Inspect submitted notes':'Read all sample notes')
 const text=selected===null?last.doc:sampleText
 text.split('\n').forEach((s,i)=>add(d,'div',(i+1)+'   '+s))
}
let last
const labels=['Researcher','Solver','Critic']
function lane(m){
 const row=add(byId('lanes'),'article','','lane '+m)
 add(row,'h3',titles[modes.indexOf(m)])
 const track=add(row,'div','','track')
 const dots=labels.map((name,i)=>{const d=add(track,'span',name);d.style.setProperty('--tone',tints[i]);return d})
 const state=add(row,'p','Request sent','laneAnswer')
 return {row,dots,state}
}
async function start(m,data,signal){
 const {row,dots,state}=panel?{}:lane(m)
 const t=performance.now()
 try{
 const res=await fetch('/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,mode:m}),signal:AbortSignal.any([signal,AbortSignal.timeout(20000)])})
 if(!res.ok)throw Error()
 const reader=res.body.pipeThrough(new TextDecoderStream()).getReader()
 let buffer='',r
 while(true){
 const part=await reader.read();if(part.done)break
 buffer+=part.value
 const lines=buffer.split('\n');buffer=lines.pop()
 for(const line of lines){
 const e=JSON.parse(line)
 if(signal.aborted)return
 if(e.error)throw Error()
 if(e.result){r=e.result;continue}
 const i=e.start??e.done
 if(!panel){dots[i].className='used';dots[i].setAttribute('aria-label',labels[i]+' used')
 state.textContent=labels[i]+(e.start!=null?' working':' finished')}
 if(panel&&m==='auto'){
 status(i,e.start!=null?'Working':'Done')
 if(e.start!=null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)cards[i].animate([{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],{duration:320})
 }
 }}
 if(signal.aborted)return
 if(!r)throw Error()
 const elapsed=performance.now()-t
 if(!panel){row.dataset.answer=r.answer;row.dataset.count=r.trace.length;row.dataset.verdict=r.verdict;row.dataset.handed=r.handed}
 if(panel){cards.forEach((_,i)=>{if(!r.trace.some(s=>s.i===i))status(i,'Skipped')});focusResult(r);return}
 dots.forEach((d,i)=>{if(!d.classList.contains('used')){d.setAttribute('aria-label',labels[i]+' skipped');d.hidden=true}})
 state.textContent=response(r)
 add(row,'b',r.verdict==='No separate check'?'No second check':r.verdict==='Exact quote checked'?'Quote matches the notes':r.verdict,'verdict')
 const d=add(byId('traces'),'div','','runDetails')
 add(d,'h3',titles[modes.indexOf(m)])
 const info=add(d,'div','','metrics')
 const time=add(row,'span',elapsed.toFixed(1)+' ms','timing')
 explainMetric(time,'Time','From sending this question to receiving the complete answer, including network delay. The three requests start together.')
 const quotes=add(info,'span',r.refs.length?r.matched+'/'+r.refs.length+' quotes':'No quotes')
 explainMetric(quotes,'Quotes','How many selected passages appear word for word in the answer. A match checks wording only.')
 const key=add(info,'span',r.correct===null?'No answer key':r.correct?'Matches the answer key':'Differs from the answer key')
 explainMetric(key,'Answer key','Examples have expected answers and line numbers. Your own questions have no answer key.')
 const total=(data.doc??sampleText).length
 if(!r.math&&total){
 const meter=add(d,'div','','handoff')
 add(meter,'span',r.handed+' of '+total+' note characters sent to the Solver')
 const bar=add(meter,'meter','');bar.max=total;bar.value=r.handed
 bar.setAttribute('aria-label','Note characters sent to Solver')
 }

 for(const {i,access} of r.trace)add(d,'p',labels[i]+' · '+access)
 add(d,'p',r.calls+' model calls · '+r.tokens+' model tokens · $'+r.cost+' model fee')
 if(m==='auto'){
 cards.forEach((_,i)=>{if(!r.trace.some(s=>s.i===i))status(i,'Skipped')})
 focusResult(r)
 }
 }catch{
 if(signal.aborted)return
 if(!panel){state.textContent='Request failed. Try again.';return}
 if(m==='auto'){
 byId('asked').textContent='Connection problem';byId('instant').textContent='Couldn’t load the answer. Pick a question to retry.'
 byId('routeLink').textContent='Try Compare Answers'
 cards.forEach((_,i)=>status(i,'Unavailable'))
 }
 }
}
function run(data,all){
 job?.abort();job=new AbortController()
 const current=job
 last=data;selected=data.sample??null
 if(panel){
 const dest='lab.html?case='+selected+'#bench'
 byId('routeLink').href=dest
 byId('instant').textContent='Checking…'
 byId('stamp').classList.remove('missing')
 byId('asked').textContent='Finding an answer'
 for(const id of ['roster','reason','stamp'])byId(id).replaceChildren()
 for(const li of byId('noteLines').children)li.classList.remove('sourceLine')
 byId('routeLink').textContent=''
 }else{
 byId('current').textContent=selected===null?data.q:questions[selected]

 for(const id of ['quotes','lanes','why','traces'])byId(id).replaceChildren()
 byId('live').textContent=all?'Comparing three runs…':'Running Adaptive…'
 }
 if(!panel){byId('cases').value=selected===null?'custom':String(selected);byId('evidence').hidden=selected===2||(selected===null&&!data.doc.trim());byId('evidence').open=false}
 if(panel)Array.from(byId('quick').children).forEach((b,k)=>b.setAttribute('aria-pressed',String(selected===k)))
 cards.forEach((_,i)=>status(i,'Waiting'))
 Promise.all((all?modes:['auto']).map(m=>start(m,data,current.signal))).then(()=>{
 if(!panel&&current===job){
 const rows=[...byId('lanes').children]
 const live=byId('live')
 live.replaceChildren()
 if(rows.some(row=>!row.dataset.count)){live.textContent='A comparison failed. Try again.';return}
 const same=new Set(rows.map(row=>row.dataset.answer)).size===1
 const answer=rows[0].dataset.answer
 if(same){
 rows.forEach(row=>row.querySelector('.laneAnswer').hidden=true)
 add(live,'small',answer?'Same answer in all three runs':'No clear answer')
 if(answer)add(live,'div',answer+(selected===2?' seconds':''),'common')
 }else add(live,'div','The answers differ. Compare them below.')
 const auto=rows[2].dataset
 let difference='All three agents helped check the answer against the notes.'
 if(!answer&&same)difference=byId('why').textContent
 else if(auto.count==='1')difference='The Solver handled the calculation alone. Adaptive skipped the other two agents.'
 else if(auto.count==='2')difference='Adaptive used the Researcher and Solver, skipping a separate review.'
 else if(auto.verdict==='Room changed')difference='Only the teams with a Critic flagged the old room separately.'
 else if(+auto.handed<+rows[0].dataset.handed)difference='With a Researcher, the Solver read '+auto.handed+' characters of notes instead of '+rows[0].dataset.handed+'.'
 add(live,'p',difference)
 const counts=add(live,'div','','compareCounts')
 const modesLabel=['Solver only','All three','Adaptive']
 rows.forEach((row,i)=>{
  const item=add(counts,'div','','countItem')
  add(item,'span',modesLabel[i])
  add(item,'strong',row.dataset.count+' / 3')
  add(item,'small','agents used')
 })
 const saved=Number(rows[1].dataset.count)-Number(auto.count)
 add(live,'p',saved?('Adaptive skipped '+saved+' of the fixed team’s 3 agent calls on this run.'):'Adaptive used the full team on this run.','callNote')

 }
 })
}
questions.forEach((q,i)=>{
 if(panel){
 const icon=['M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM12 6V12L16 15','M14 8A4 4 0 1 1 6 8A4 4 0 1 1 14 8ZM2 20C2 12 18 12 18 20M17 5Q22 8 17 11M19 15Q22 16 22 20','M5 2H19V22H5ZM8 6H16V9H8ZM9 13H9.2M15 13H15.2M9 17H9.2M15 17H15.2','M4 20H20M6 20V3H18V20M14 12H14.5','M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12ZM9 9C9 5 15 5 15 9C15 12 12 11 12 14M12 17H12.1'][i]
 const btn=add(byId('quick'),'button',q)
 btn.insertAdjacentHTML('afterbegin','<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>')
 btn.onclick=()=>run({sample:i},false)
 }
 else add(byId('cases'),'option',q).value=String(i)
})
if(panel){
 if(location.hash==='#arena'||location.hash==='#custom'){location.replace('lab.html#bench');return}
 sampleText.split('\n').forEach(t=>add(byId('noteLines'),'li',t))
 byId('noteBtn').onclick=()=>byId('notesDialog').showModal()
 document.querySelectorAll('.skills button').forEach((b,i)=>{
  b.onclick=()=>cards[i].click()
  const badge=document.createElement('span')
  badge.className='featureFace'
  badge.setAttribute('aria-hidden','true')
  badge.innerHTML=portrait(i,true)
  b.append(badge)
 })
 const featureArea=document.querySelector('.featureCards')
 if(featureArea&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){
    featureArea.classList.add('arrived')
    observer.disconnect()
   }
  },{threshold:.18})
  observer.observe(featureArea)
 }
 run({sample:3},false);return
}
const customOption=add(byId('cases'),'option','Your question')
customOption.value='custom';customOption.hidden=true;customOption.disabled=true
byId('cases').onchange=e=>run({sample:Number(e.target.value)},true)
window.openArena=()=>{
 const k=Number(new URLSearchParams(location.search).get('case')??3)
 if(!last)run({sample:Number.isInteger(k)&&questions[k]?k:0},true)
}
byId('raceBtn').onclick=()=>run(last,true)
byId('own').onsubmit=e=>{e.preventDefault();const q=byId('query').value.trim();if(q){customOption.textContent=q;const text=byId('docsText').value;byId('technical').open=false;run({q,doc:text},true);byId('cases').scrollIntoView({block:'center'})}}
byId('docsText').oninput=()=>byId('pick').setCustomValidity('')
byId('pick').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{if(f.size>128000)throw Error();const text=await f.text();if(text.length>32000||text.includes('\0'))throw Error();byId('docsText').value=text;e.target.setCustomValidity('')}
 catch{e.target.setCustomValidity('Choose a text file with up to 32,000 characters.');e.target.reportValidity()}
}
})()
