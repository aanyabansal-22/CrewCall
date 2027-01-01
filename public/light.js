(()=>{
const root=document.documentElement
let saved
try{saved=localStorage.getItem('tb-theme')}catch{}
let light=saved==='light'
function apply(){
root.classList.toggle('day',light)
const b=document.getElementById('themeSwitch')
if(!b)return
b.setAttribute('aria-checked',String(!light))
b.title=light?'Switch to dark mode':'Switch to light mode'
}
apply()
document.addEventListener('DOMContentLoaded',()=>{
 const b=document.getElementById('themeSwitch')
 b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g class="sun"><circle cx="12" cy="12" r="4.6" fill="#ffcf62"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6L20 4"/></g>
 <g class="moon"><path fill="#c5baff" d="M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2a9.2 9.2 0 1 0 11.1 11.1Z"/><path d="M17 3v6m-3-3h6"/></g></svg>`
 b.onclick=()=>{light=!light;saved=light?'light':'dark';apply();try{localStorage.setItem('tb-theme',saved)}catch{}}
 apply()
})

window.addEventListener('pageshow',()=>{try{saved=localStorage.getItem('tb-theme');light=saved==='light';apply()}catch{}})
})()
