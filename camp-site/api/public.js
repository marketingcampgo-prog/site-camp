const {DEFAULTS,db,dbOn,send,wrap}=require('../lib/core');
module.exports=wrap(['GET'],async(req,res)=>{
 let site=DEFAULTS;
 try{if(dbOn()){const s=await db.get('site');if(s&&s.config)site={config:s.config,vagas:Array.isArray(s.vagas)?s.vagas:[]}}}catch(e){console.error('public:',e.message)}
 send(res,200,{config:site.config,vagas:site.vagas.filter(v=>v.ativa!==false)},{'Cache-Control':'public, s-maxage=5, stale-while-revalidate=30'})});
