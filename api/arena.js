import arena from '../worker/index.mjs'
export default {fetch(request){return arena.fetch(request,process.env)}}
