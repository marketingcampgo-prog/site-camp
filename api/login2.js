/* Etapa 2: código de 6 dígitos do aplicativo autenticador. Cria a sessão. */
const crypto=require('crypto');
const {fail,unsign,dec,enc,verifyTotp,mkPw,loadUsers,saveUsers,envAdmin,limitCheck,limitHit,limitClear,newSession,cookie,send,bodyOf,wrap}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{
 const f=await limitCheck(req),b=bodyOf(req),t=unsign(b.ticket);
 if(!t)throw fail(401,'Login expirado. Entre novamente.');
 const users=await loadUsers();let u,step;
 if(t.p==='login'){u=users.find(x=>x.id===t.u);if(!u||!u.totp)throw fail(401,'Login expirado. Entre novamente.');
  step=verifyTotp(dec(u.totp.enc),b.codigo,u.totp.last);if(!step){await limitHit(req,f);throw fail(401,'Código inválido ou já utilizado.')}
  u.totp.last=step}
 else if(t.p==='setup'){const secret=dec(t.s);step=verifyTotp(secret,b.codigo,0);if(!step){await limitHit(req,f);throw fail(401,'Código inválido. Confira a hora do celular e tente de novo.')}
  if(t.u==='env'){if(users.length)throw fail(409,'O administrador inicial já foi criado.');const e=envAdmin();
   if(!e.senha||e.usuario!==t.n)throw fail(401,'Login expirado. Entre novamente.');
   u={id:crypto.randomBytes(8).toString('hex'),usuario:e.usuario,role:'admin',pw:mkPw(e.senha),totp:{enc:enc(secret),last:step},criado:new Date().toISOString()};users.push(u)}
  else{u=users.find(x=>x.id===t.u);if(!u)throw fail(401,'Login expirado. Entre novamente.');if(u.totp)throw fail(409,'O 2FA deste usuário já está configurado.');u.totp={enc:enc(secret),last:step}}}
 else throw fail(401,'Login expirado. Entre novamente.');
 await saveUsers(users);await limitClear(req,f);
 send(res,200,{ok:true},{'Set-Cookie':cookie(req,newSession(u.id),28800)})});
