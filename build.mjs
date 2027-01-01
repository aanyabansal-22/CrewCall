import fs from 'node:fs'
const out='dist/server'
fs.mkdirSync(out,{recursive:true})
if(fs.existsSync('.openai/hosting.json')){
 fs.mkdirSync('dist/.openai',{recursive:true})
 fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
}
const assets=Object.fromEntries(fs.readdirSync('public').map(f=>['/'+f,fs.readFileSync('public/'+f,'utf8')]))
const fonts=[["DM","DMSans_400Regular",400],["DM","DMSans_700Bold",700],["Space","SpaceGrotesk_700Bold",700]]
assets["/studio.css"]=fonts.map(([name,file,w])=>"@font-face{font-family:"+name+";src:url(data:font/woff;base64,"+fs.readFileSync("fonts/"+file+".woff").toString("base64")+") format('woff');font-weight:"+w+";font-display:swap}").join("")+assets["/studio.css"]
for(const family of ['dm-sans','space-grotesk']){
 assets['/'+family+'-license.txt']=fs.readFileSync('fonts/'+family+'-license.txt','utf8')
}
const code=fs.readFileSync("worker/index.mjs","utf8")
for(const file of ["/crew.js","/app.js"])assets[file]=assets[file].replace("__NOTES__",code.match(/^const sample=(.*)$/m)[1])
const {portrait}=await import('./public/portraits.js')
assets['/portraits.js']=assets['/portraits.js'].replace('export {portrait}','')
const faces=[0,1,2].map(i=>portrait(i,true)).join('')
const cast=['Researcher','Solver','Critic'].map((name,i)=>
 '<button type="button" style="--c:'+['#ff735b','#a69aff','#ffd364'][i]+'">'+portrait(i)+'<b>'+name+'</b></button>').join('')
const gameHeader=assets['/lab.html'].split('<main>')[0]
 .replaceAll('href="#','href="lab.html#')
 .replace('id="sideNotes"',`onclick="location.href='lab.html#docs'"`)
 .replace('id="sideHistory"',`onclick="location.href='lab.html#history'"`)
assets['/challenge.html']=gameHeader+assets['/game.html']+assets['/index.html'].slice(assets['/index.html'].indexOf('<!-- site-footer -->')).replace('src="crew.js"','src="game.js"')
delete assets['/game.html']
assets['/game.js']=assets['/decks.js']+'\n'+assets['/game.js']
for(const page of ['/index.html','/lab.html','/challenge.html']){
 // Deliver the layout, character art and controls in the first response.
 assets[page]=assets[page].replace('<!-- site-footer -->',()=>fs.readFileSync('footer.html','utf8'))
 .replaceAll('<div class="faces" aria-hidden="true"></div>',()=>'<div class="faces" aria-hidden="true">'+faces+'</div>')
 .replace('<div class=art id=art></div>',()=>'<div class=art id=art>'+cast+'</div>')
 .replace(/<link rel="?stylesheet"? href="([a-z]+.css)">/g,(_,name)=>'<style>'+assets['/'+name]+'</style>')
 .replace('<script defer src="glow.js"></script>','')
 .replace('</html>','<script src="glow.js"></script><script src="sparks.js"></script></html>')
 .replace(/<script src="([a-z]+.js)"><\/script>/g,(_,name)=>'<script>'+assets['/'+name]+'</script>')
}
fs.mkdirSync('dist/static',{recursive:true})
for(const [name,contents] of Object.entries(assets))fs.writeFileSync('dist/static'+name,contents)
fs.writeFileSync(out+'/index.js',fs.readFileSync('worker/index.mjs','utf8')+'\nconst files='+JSON.stringify(assets)+'\n'+asset.toString())
function asset(path){
 if(path==='/')path='/index.html'
 const type={txt:'text/plain',html:'text/html',css:'text/css',js:'application/javascript',svg:'image/svg+xml'}[path.split('.').pop()]
 return Object.hasOwn(files,path)?new Response(files[path],{headers:{'cache-control':'no-store','content-type':type+'; charset=utf-8'}}):new Response('Not found',{status:404})
}
