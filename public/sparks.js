;(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const inks=['#ff8067','#b4a3ff','#ffcf58']
function pop(parent,x,y,n,win=false){
 if(reduce.matches)return
 for(let k=0;k<n;k++){
  const piece=document.createElement('i')
  piece.className='paperBit '+(k%5===0?'starBit':'')
  piece.style.cssText='left:'+x+'px;top:'+y+'px;background:'+inks[k%3]
  parent.append(piece)
  const dx=(Math.random()-.5)*(win?Math.min(innerWidth,860):110)
  const h=win?80+Math.random()*180:12+Math.random()*27
  const fall=win?innerHeight*.72:44
  const turn=Math.random()*640-320
  const frames=Array.from({length:26},(_,j)=>{
   const t=j/25
   return {transform:'translate('+dx*t+'px,'+(-4*h*t*(1-t)+fall*t*t)+'px) rotate('+(turn*t)+'deg) rotateY('+(720*t)+'deg)',opacity:Math.min(1,(1-t)*4)}
  })
  const a=piece.animate(frames,{duration:(win?1400:560)*(1+Math.random()*.45),fill:'both'})
  a.onfinish=a.oncancel=()=>piece.remove()
 }
}
window.rewardRound=(index,correct,score)=>{
 const dot=document.querySelectorAll('#dots i')[index]
 dot.classList.add(correct?'earned':'miss')
 const face=document.getElementById('face')
 if(!reduce.matches)face.animate(correct?[{transform:'rotate(-6deg)'},{transform:'translateY(-9px) rotate(7deg)'},{transform:'rotate(-6deg)'}]:[{translate:'-3px'},{translate:'3px'},{translate:'0'}],{duration:340})
 if(index!==2)return
 const prize=document.createElement('div')
 prize.id='prize'
 const labels=['A fresh start','One down, two to go','So close!','Perfect round!']
 const hints=['Look for the exact words in the notes. Try again together.','You found one. Give the other two another go.','Just one slipped by. Try for all three!','Everyone in the frame!']
 const eyes=['M61 205L83 219M83 205L61 219M122 205L144 219M144 205L122 219','M60 215H84M122 215H144','M60 212Q72 191 84 212M133 202V217','M58 215Q71 187 85 215M119 215Q133 187 147 215']
 const expression='<g fill="none" stroke="#fff9e9" stroke-width="8" stroke-linecap="round"><path d="'+eyes[score]+'"/>'+(score===3?'<path stroke-width="5" d="M91 227Q102 240 113 227"/>':'')+'</g>'
 const crew=[0,1,2].map(i=>{
  let art=portrait(i,true).replace(/<g class="eyes".*?<\/g>/,expression)
  // The Critic has a neutral mouth below its visor. Remove it in the smiling photo.
  if(i===2&&score===3)art=art.replace('<path d="M81 279L112 272"/>','')
  return art
 }).join('')
 prize.className='result'+score
 prize.setAttribute('role','status')
 prize.innerHTML='<div class="snapshot" aria-hidden="true">'+crew+'</div><div class="caption"><strong>'+labels[score]+'</strong><b>'+score+'/3</b></div><p>'+hints[score]+'</p>'
 const next=document.getElementById('advance')
 next.before(prize)
 prize.scrollIntoView({block:'nearest',behavior:'instant'})
 next.scrollIntoView({block:'nearest',behavior:'instant'})
 if(reduce.matches||score!==3)return
 const layer=document.createElement('div')
 layer.id='party'
 layer.setAttribute('aria-hidden','true')
 document.body.append(layer)
 const r=prize.getBoundingClientRect()
 pop(layer,r.left+r.width/2,r.top,85,true)
 setTimeout(()=>layer.remove(),2300)
}
})()
