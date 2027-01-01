const el=id=>document.getElementById(id)
function clock(left){
 const n=Math.max(0,Math.ceil(left/1000))
 return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
}
let end
function tick(){
 const left=end-Date.now()
 el('timer').querySelector('time').textContent=clock(left)
 el('panic').textContent=left>0?'We’re outside Room 12. Nobody’s here.':'Pitch time! You can still ask questions.'
}
function reset(){end=Date.now()+600000;tick()}
reset();setInterval(tick,500);el('timer').onclick=reset
el('prompts').querySelectorAll('button').forEach(b=>b.onclick=()=>{el('question').value=b.textContent;el('ask').requestSubmit()})
el('ask').onsubmit=e=>{e.preventDefault();let q=el('question').value.trim();if(q)run(q)}
const roles=['Researcher','Solver','Critic'],sample='Pitch room: Lab 3\nPitch time: 2:30 pm\nPresenter: Neha\nHDMI adapter: Aman\nDuration: 3 minutes'
const profiles=[['Isha','Underlines everything','“Which line?”'],['Neha','Times every rehearsal','“I’ve got this.”'],['Aman','Checks twice','“Show me proof.”']]
function add(parent,tag,text){
 let a=document.createElement(tag);a.textContent=text;parent.append(a);return a
}
const cards=roles.map((role,i)=>{
 let b=add(el('cast'),'div','');b.innerHTML=portrait(i,true)
 add(b,'b',role);let name=add(b,'span','');add(b,'em','Asleep')
 let row=add(el('profiles'),'fieldset','');add(row,'legend',role)
 let info=add(row,'p','')
 profiles[i].forEach((v,j)=>{
 const id='tbprofile'+i+j,input=add(row,'input','')
 input.maxLength=45;input.placeholder=['Name','Habit','Catchphrase'][j];input.setAttribute('aria-label',role+' '+['name','habit','catchphrase'][j])
 try{profiles[i][j]=localStorage.getItem(id)||v}catch{}
 input.value=profiles[i][j]
 function update(){profiles[i][j]=input.value.trim()||v;name.textContent=profiles[i][0];info.textContent=profiles[i].slice(1).join(' · ');b.title=info.textContent}
 update();input.oninput=()=>{update();try{localStorage.setItem(id,input.value)}catch{}}
 })
 return b
})
const notes=el('notes')
notes.value=sample
function draw(refs=[]){
 el('lines').replaceChildren()
 notes.value.split('\n').forEach((s,i)=>{
 const row=add(el('lines'),refs.some(r=>r.line===i+1&&r.text===s)?'mark':'div','')
 add(row,'small',String(i+1).padStart(2,'0'));add(row,'span',s)
 })
}
draw()
let busy=false
function clearRun(){
 el('result').replaceChildren();el('compare').hidden=true
 cards.forEach(c=>{c.className='';c.querySelector('em').textContent='Asleep'})
 draw()
}
function edit(){
 notes.hidden=!notes.hidden;el('lines').hidden=!notes.hidden
 el('edit').textContent=notes.hidden?'Edit notes ✎':'Done ✓'
 el('label').textContent=notes.hidden?(notes.value===sample?'SAMPLE NOTES':'YOUR NOTES'):'One label: value per line'
 clearRun();if(!notes.hidden)notes.focus()
}
el('edit').onclick=edit
async function request(q,doc,mode,report){
 const start=performance.now()
 const response=await fetch('/api/pitch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,notes:doc,mode})})
 if(!response.ok)throw Error()
 const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
 let pending='',result
 while(true){
 const {done,value}=await reader.read()
 if(done)break
 const lines=(pending+value).split('\n');pending=lines.pop()
 for(const line of lines){
 let event=JSON.parse(line)
 if(event.result)result=event.result
 else report?.(event)
 }}
 if(!result)throw Error()
 return {...result,ms:performance.now()-start}
}
function report(e){
 const i=e.start??e.done,c=cards[i]
 if(e.start!==undefined){
 c.className='awake'
 c.querySelector('em').textContent=['Searching','Solving','Checking'][i]
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)c.animate([{translate:'0 0'},{translate:'0 -7px'},{translate:'0 0'}],{duration:290})
 }else{
 if(e.evidence)draw(e.evidence)
 c.querySelector('em').textContent=i===0?e.evidence.length+(e.evidence.length===1?' line':' lines'):i===1?'Done':'Reviewed'
 }}
function lock(v){
 busy=v
 document.querySelectorAll('#desk button,#question').forEach(b=>{if(b.id!=='timer')b.disabled=v})
}
function answer(r){
 return r.answer||(r.stamp==='CONFLICTING NOTES'?'Two or more lines match. Check them before you pitch.':'I couldn’t find a clear answer. Try the exact label from your notes.')
}
async function run(q){
 if(busy)return
 if(!notes.hidden)edit()
 clearRun();lock(true)
 const doc=notes.value,out=el('result')
 out.textContent='Reading your question…'
 try{
 const r=await request(q,doc,'auto',report)
 out.replaceChildren()
 add(out,'strong',answer(r))
 if(r.stamp)add(out,'b',r.stamp).className='stamp '+(r.stamp==='CHECKED'?'yes':'')
 add(out,'p',r.trace.map(i=>roles[i]).join(' → ')+(r.evidence.length?' · Line '+r.evidence.map(e=>e.line).join(', '):''))
 const btn=add(out,'button','Compare 1 vs 3 agents →')
 btn.onclick=async()=>{
 if(busy)return
 lock(true)
 const box=el('compare');box.hidden=false;box.textContent='Timing both answers…'
 try{
 const pair=await Promise.all(['solo','full'].map(m=>request(q,doc,m)))
 box.replaceChildren();add(box,'h2',q)
 pair.forEach((a,i)=>{
 const row=add(box,'article','')
 add(row,'b',(i?'3 agents':'Solver alone')+' · '+a.ms.toFixed(1)+' ms')
 add(row,'p',answer(a));add(row,'small',a.stamp||'No separate check')
 })
 add(box,'p','One run each, including network time. Both use the same notes and rules.')
 box.scrollIntoView({block:'nearest'})
 }catch{box.textContent='Comparison failed. Please try again.'}finally{lock(false)}
 }
 }catch{clearRun();out.textContent='Couldn’t reach the pitch desk. Please retry.'}
 finally{lock(false)}
}
