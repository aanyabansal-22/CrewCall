// Draw the skyline at build time. Use one responsive scene for both workspaces.
export function skyline(){
 let seed=302
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let sky='',city=''
 for(let i=0;i<55;i++){
  const x=Math.floor(rand()*1600),y=Math.floor(rand()*300)
  sky+='<path transform="translate('+x+' '+y+') scale('+(i%7===0?1:.35)+')" d="M-4 0Q0 0 0-7Q0 0 4 0Q0 0 0 7Q0 0-4 0" fill="var(--glint)"/>'
 }
 for(let j=0;j<3;j++){
  for(let x=-15;x<1600;){
   const w=Math.floor(30+rand()*65),y=Math.floor(342+90*j-rand()*135-Math.pow(Math.abs(x-800)/800,3)*92)
   city+='<g transform="translate('+x+' '+y+')" fill="var(--layer'+j+')"><path d="M0 620V0h'+w+'v620Z"/><path fill="#282442" opacity=".16" d="M0 0h'+Math.round(w*.25)+'v620H0Z"/>'
   if(rand()<.56)city+='<path d="M5 0v-9h'+(w-18)+'V0Z"/>'
   if(rand()<.33)city+='<path d="M11 0v-44" stroke="var(--layer'+j+')" stroke-width="2"/><circle cx="11" cy="-44" r="2.2" fill="#ff745c"/>'
   const panes=['','']
   for(let a=7;a<w-6;a+=12)for(let b=10;b<565-y;b+=17)if(rand()<.36)panes[+(rand()<.4)]+='M'+a+' '+b+'h5v7h-5z'
   city+='<path d="'+panes[0]+'" fill="var(--window)"/><path d="'+panes[1]+'" fill="#fff3ca" opacity=".4"/></g>'
   x+=w-2
  }
 }
 return `<div class="panorama" aria-hidden="true"><i></i><svg viewBox="0 0 1600 560" preserveAspectRatio="none">
 <defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#322653" opacity=".18"/></pattern>
 <g id="car"><path fill="var(--train)" d="M0 0v-21q0-6 6-6h78q5 0 5 6V0Z"/><path stroke="#ff7c62" stroke-width="4" d="M0-6h89"/><path fill="var(--glass)" d="M5-22h14v10H5zM23-22h14v10H23zM50-22h14v10H50zM68-22h14v10H68z"/></g></defs>
 ${sky}
 <path fill="var(--cloud)" d="M-40 130h342l-90-9-12-8-56 3q-42-43-92-3l-92 11ZM1323 162h338v-14l-82-13-59 12-90 4Z"/>
 <path d="M10 98l140-43m-104 40 80-24" stroke="var(--cloud)" stroke-width="2"/>
 <path d="M141 56l32-9-11 12-5-3-8 5 3-6Z" fill="#ff795e"/>
 <path d="M0 185l96 32 140-31 190 63 600 12 285-71 143 43 146-49v400H0Z" fill="var(--layer0)" opacity=".42"/>
 ${city}
 <path fill="url(#dots)" d="M0 272h1600v288H0Z"/>
 <g transform="translate(0 451)"><path fill="var(--rail)" d="M0 0h1600v13H0ZM0 18h1600v4H0Z"/>
 ${Array.from({length:10},(_,i)=>'<path transform="translate('+(i*175+32)+' 12)" fill="var(--rail)" d="M-33 0h66L9 19v65H-9V19Z"/>').join('')}
 <use href="#car" x="-8"/><use href="#car" x="83"/><path d="M174 0v-27h40q12 0 26 24v3Z" fill="var(--train)"/><path d="M180-22h16v10h-16ZM205-22h10l12 13h-22Z" fill="var(--glass)"/><path d="M174-6h60" stroke="#ff795e" stroke-width="4"/>
 </g></svg></div>`
}
