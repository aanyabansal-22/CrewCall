(()=>{
 const pet=document.getElementById('pet')
 const enabled=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
 let prev,frame,event
 function clear(){
  cancelAnimationFrame(frame);frame=0
  prev?.classList.remove('lit');prev=null
  pet.style.display='none'
  document.querySelectorAll('.eyes').forEach(el=>el.removeAttribute('transform'))
 }
 function paint(){
  frame=0
  const {clientX:x,clientY:y,target}=event
  if(!target.isConnected||!enabled.matches)return clear()
  const hit=target.closest('a,button:not(:disabled),summary,.step')
  if(prev!==hit){prev?.classList.remove('lit');prev=hit;hit?.classList.add('lit')}
  if(hit){
   const r=hit.getBoundingClientRect()
   hit.style.setProperty('--x',(x-r.left)+'px')
   hit.style.setProperty('--y',(y-r.top)+'px')
  }
  const color=hit?.style.getPropertyValue('--c')||'#ff735b'
  pet.style.setProperty('--spark',color)
  pet.classList.toggle('engaged',!!hit)
  Object.assign(pet.style,{display:target.closest('textarea,input,dialog')?'none':'block',background:color,left:(x+(x>innerWidth-65?-52:17))+'px',top:(y+(y>innerHeight-55?-44:17))+'px'})
  for(const eyes of document.querySelectorAll('.eyes')){
   const r=eyes.parentNode.getBoundingClientRect()
   if(!r.width||r.bottom<0||r.top>innerHeight)continue
   const dx=Math.tanh((x-r.left-r.width/2)/170)*11,dy=Math.tanh((y-r.top-r.height/2)/160)*9
   eyes.setAttribute('transform','translate('+dx+' '+dy+')')
  }
 }
 document.addEventListener('pointermove',e=>{
  if(!enabled.matches||e.pointerType==='touch')return
  event=e
  if(!frame)frame=requestAnimationFrame(paint)
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',clear)
 window.addEventListener('blur',clear)
 window.addEventListener('scroll',clear,{passive:true})
 enabled.addEventListener('change',clear)
})()
