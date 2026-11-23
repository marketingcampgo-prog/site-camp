const crypto=require('crypto');
const {db,fail,newSession,cookie,checkPw,send,bodyOf,ipOf,wrap}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{
 const k='fail:'+crypto.createHash('sha256').update(ipOf(req)).digest('hex').slice(0,32);
 const f=(await db.get(k))||{n:0,until:0};
 if(f.until>Date.now())throw fail(429,'Muitas tentativas. Aguarde 15 minutos.');
 const ok=await checkPw(bodyOf(req).senha);
 if(!ok){f.n++;if(f.n>=5){f.until=Date.now()+15*60e3;f.n=0}await db.set(k,f);throw fail(401,'Senha incorreta.')}
 if(f.n||f.until)await db.del(k);
 send(res,200,{ok:true},{'Set-Cookie':cookie(req,newSession(),28800)})});
