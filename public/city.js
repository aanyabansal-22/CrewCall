(()=>{
let seed=18,rand=()=>((seed=seed*16807%2147483647)/2147483647)
let scene='<circle cx="979" cy="267" r="228" fill="#f5a48e" opacity=".56"/><path d="M0 470L685 0H810L0 505M1290 510L1000 0H1080L1320 510" fill="#d5c3ff" opacity=".09"/>'
for(let j=0;j<74;j++){
let x=rand()*1440,y=rand()*390,r=j%6?1:4
scene+='<path transform="translate('+x+' '+y+')" fill="#fff0db" opacity=".8" d="M0 -'+r*2+'L1 -1L'+r*1.5+' 0L1 1L0 '+r*2+'L-1 1L-'+r*1.5+' 0L-1 -1Z"/>'
}
for(let layer=0;layer<3;layer++){
for(let x=-10;x<1440;){
let w=Math.floor(36+rand()*62),y=Math.floor(460+layer*68-rand()*138-100*Math.pow(Math.abs(x-630)/800,3)),c=['#514775','#373455','#1a1a2b'][layer]
scene+='<path fill="'+c+'" d="M'+x+' 660V'+y+'h8v-11h'+(w-20)+'v11h12V660Z"/>'
if(rand()<.32)scene+='<path stroke="'+c+'" stroke-width="3" d="M'+(x+20)+' '+y+'v-55"/><circle cx="'+(x+20)+'" cy="'+(y-55)+'" r="3" fill="#ff7860"/>'
for(let u=x+8;u<x+w-7;u+=13)for(let v=y+10;v<660;v+=17)if(rand()<.28)scene+='<rect x="'+u+'" y="'+v+'" width="6" height="8" fill="'+(rand()<.6?'#ffb67e':'#b3abff')+'" opacity=".5"/>'
x+=w-1
}}
document.querySelector('.city').innerHTML='<svg viewBox="0 0 1440 660" preserveAspectRatio="none" width="100%" height="100%">'+scene+'</svg>'
})()
