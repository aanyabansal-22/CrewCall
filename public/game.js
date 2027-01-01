(()=>{
markPage('challenge')
const el=id=>document.getElementById(id)
let deck,rounds,last=-1,pool=[]
try{pool=JSON.parse(sessionStorage.getItem('briefs')||'[]');last=Number(sessionStorage.getItem('lastBrief')??-1)}catch{}
function shuffle(a){
 for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 return a
}
function deal(){
 if(!pool.length){
  pool=shuffle([0,1,2,3,4,5])
  if(pool[0]===last)pool.push(pool.shift())
 }
 last=pool.shift()
 try{sessionStorage.setItem('briefs',JSON.stringify(pool));sessionStorage.setItem('lastBrief',last)}catch{}
 deck=makeDeck(last)
 rounds=deck.rounds
 el('story').textContent=deck.title
 el('lines').replaceChildren()
 deck.lines.forEach(t=>add(el('lines'),'li',t))
}
const add=(parent,tag,text)=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node}
deal()
let index=0,score=0,locked=false
const points=()=>el('points').textContent='Score   '+score+' / 3'
function show(){
 el('retry')?.remove();el('prize')?.remove();el('party')?.remove()
 locked=false
 const role=index,[,title,choices]=rounds[index]
 el('face').innerHTML=portrait(role,true)
 el('face').style.background=['#ff8067','#ae9eff','#ffd369'][role]
 el('counter').textContent=['Researcher','Solver','Critic'][role]+'   ·   '+(index+1)+' of 3'
 if(!index)el('dots').replaceChildren()
 if(!index)rounds.forEach(()=>add(el('dots'),'i',''))
 el('dots').children[index].classList.add('on')
 el('prompt').textContent=title
 el('picks').replaceChildren()
 el('feedback').textContent=''
 el('advance').hidden=true
 for(const li of el('lines').children)li.className=''
 shuffle([...choices]).forEach((choice,i)=>{const b=add(el('picks'),'button',choice);b.onclick=()=>check(i)})
 points()
}
async function check(i){
 if(locked)return
 locked=true
 const [q,,options,answer,why]=rounds[index]
 const buttons=[...el('picks').children]
 const choices=buttons.map(b=>b.textContent),key=choices.indexOf(options[0])
 buttons.forEach(b=>b.disabled=true)
 el('feedback').textContent='Checking with the crew…'
 try{
 const res=await fetch('/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'auto',q,doc:deck.lines.join('\n')}),signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error()
 const r=JSON.parse((await res.text()).trim().split('\n').pop()).result
 if(r.answer!==answer)throw Error()
 const ok=i===key
 if(ok)score++
 points()
 buttons[key].className='right'
 buttons[key].textContent='✓  '+choices[key]
 if(!ok){buttons[i].className='wrong';buttons[i].textContent='×  '+choices[i]}
 for(const ref of r.refs)el('lines').children[ref.line-1].className='found'
 el('feedback').textContent=(ok?'Correct! ':'Not quite. ')+why
 const last=index===2
 if(score===3)el('feedback').textContent+=' You got all three right!'
 const next=el('advance')
 next.textContent=last?'New brief ↻':'Next question →'
 next.hidden=false
 next.onclick=()=>{if(last){score=0;index=0;deal()}else index++;show();el('prompt').focus()}
 if(last&&score<3){
  const retry=document.createElement('button')
  retry.id='retry';retry.textContent='Retry this brief'
  retry.onclick=()=>{score=0;index=0;show();el('prompt').focus()}
  next.after(retry)
 }
 next.focus({preventScroll:true})
 requestAnimationFrame(()=>{if(locked)window.rewardRound(index,ok,score)})
 }catch{el('feedback').textContent='Couldn’t check that answer. Pick an option to retry.';locked=false;buttons.forEach(b=>b.disabled=false)}
}
show()
})()
