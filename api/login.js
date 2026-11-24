/* Etapa 1: usuário + senha. Depois pede o código do 2FA (ou o cadastro do 2FA no primeiro acesso). */
const {fail,sign,enc,newSecret,otpUri,chkPw,sha,hp,DUMMY,normUser,loadUsers,envAdmin,limitCheck,limitHit,limitClear,send,bodyOf,wrap}=require('../lib/core');
const crypto=require('crypto');
module.exports=wrap(['POST'],async(req,res)=>{
 const f=await limitCheck(req),b=bodyOf(req),nome=normUser(b.usuario),senha=String(b.senha||'');
 const users=await loadUsers(),u=users.find(x=>x.usuario===nome);let ok=false,boot=false;
 if(u)ok=chkPw(u.pw,senha);
 else{hp(senha,DUMMY);const e=envAdmin();if(users.length===0&&e.senha&&nome===e.usuario&&crypto.timingSafeEqual(sha(senha),sha(e.senha))){ok=true;boot=true}}
 if(!ok){await limitHit(req,f);throw fail(401,'Usuário ou senha incorretos.')}
 await limitClear(req,f);
 if(u&&u.totp)return send(res,200,{etapa:'codigo',ticket:sign({u:u.id,p:'login'},10*60e3)});
 const secret=newSecret();
 send(res,200,{etapa:'configurar',ticket:sign({u:boot?'env':u.id,n:nome,p:'setup',s:enc(secret)},10*60e3),secret,uri:otpUri(nome,secret)})});
