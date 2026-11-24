const {DEFAULTS,db,dbOn,send,wrap}=require('../lib/core');
module.exports=wrap(['GET'],async(req,res)=>{
 let s=DEFAULTS;
 try{if(dbOn()){const d=await db.get('site');if(d&&d.config)s=d}}catch(e){console.error('public:',e.message)}
 send(res,200,{config:s.config,banners:(s.banners||[]).filter(b=>b.ativo!==false),vagas:(s.vagas||[]).filter(v=>v.ativa!==false)},{'Cache-Control':'public, s-maxage=5, stale-while-revalidate=30'})});
