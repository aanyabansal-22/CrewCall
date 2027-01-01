import http from 'node:http'
import api from './dist/server/index.js'
try{process.loadEnvFile?.('.env')}catch(error){if(error.code!=='ENOENT')throw error}
http.createServer(async(req,res)=>{
 try{
 const host=req.headers.host||'localhost'
 const r=await api.fetch(new Request(new URL(req.url,'http://'+host),{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})}),process.env)
 if(!r.ok)console.warn('[CrewCall]',req.method,req.url,'HTTP',r.status)
 res.writeHead(r.status,Object.fromEntries(r.headers))
 for await(const part of r.body)res.write(part)
 res.end()
 }catch(error){console.error('[CrewCall] request failed:',error);res.writeHead(500);res.end()}
}).listen(Number(option('--port') || process.env.PORT || 8787), option('--host') || '127.0.0.1')
function option(flag){const i=process.argv.indexOf(flag);return i>=0?process.argv[i+1]:undefined}
