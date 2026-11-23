const {DEFAULTS,db,cleanConfig,cleanVagas,send,bodyOf,wrap,requireAuth}=require('../lib/core');
module.exports=wrap(['GET','PUT'],async(req,res)=>{
 const s=requireAuth(req,req.method==='PUT');
 if(req.method==='GET'){const d=(await db.get('site'))||DEFAULTS;return send(res,200,{config:d.config,vagas:d.vagas||[],csrf:s.c})}
 const b=bodyOf(req),config=cleanConfig(b.config),vagas=cleanVagas(b.vagas);
 await db.set('site',{config,vagas});send(res,200,{ok:true,config,vagas})});
