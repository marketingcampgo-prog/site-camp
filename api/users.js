/* Gestão de usuários (somente administrador) */
const crypto=require('crypto');
const {fail,mkPw,normUser,loadUsers,saveUsers,ROLES,str,send,bodyOf,wrap,auth}=require('../lib/core');
const pub=u=>({id:u.id,usuario:u.usuario,role:u.role,tfa:!!u.totp,criado:u.criado});
module.exports=wrap(['GET','POST','PUT','DELETE'],async(req,res)=>{
 const {user}=await auth(req,{mutating:req.method!=='GET',role:'admin'}),users=await loadUsers();
 if(req.method==='GET')return send(res,200,{usuarios:users.map(pub)});
 if(req.method==='POST'){const b=bodyOf(req),nome=normUser(b.usuario);
  if(!/^[a-z0-9._@-]{3,60}$/.test(nome))throw fail(400,'Usuário inválido: use 3 a 60 caracteres (letras, números, . _ @ -).');
  if(users.some(x=>x.usuario===nome))throw fail(400,'Já existe um usuário com esse nome.');
  if(str(b.senha,100).length<8)throw fail(400,'A senha inicial precisa ter 8 caracteres ou mais.');
  if(!ROLES.includes(b.role))throw fail(400,'Perfil inválido.');
  users.push({id:crypto.randomBytes(8).toString('hex'),usuario:nome,role:b.role,pw:mkPw(String(b.senha)),totp:null,criado:new Date().toISOString()});
  await saveUsers(users);return send(res,200,{usuarios:users.map(pub)})}
 if(req.method==='PUT'){const b=bodyOf(req),u=users.find(x=>x.id===b.id);if(!u)throw fail(404,'Usuário não encontrado.');
  if(b.role!==undefined){if(!ROLES.includes(b.role))throw fail(400,'Perfil inválido.');
   if(u.role==='admin'&&b.role!=='admin'&&users.filter(x=>x.role==='admin').length<2)throw fail(400,'Mantenha pelo menos um administrador.');u.role=b.role}
  if(b.senha){if(str(b.senha,100).length<8)throw fail(400,'A senha precisa ter 8 caracteres ou mais.');u.pw=mkPw(String(b.senha))}
  if(b.reset2fa)u.totp=null;
  await saveUsers(users);return send(res,200,{usuarios:users.map(pub)})}
 const id=new URL(req.url,'http://x').searchParams.get('id'),u=users.find(x=>x.id===id);
 if(!u)throw fail(404,'Usuário não encontrado.');if(u.id===user.id)throw fail(400,'Você não pode excluir o seu próprio usuário.');
 if(u.role==='admin'&&users.filter(x=>x.role==='admin').length<2)throw fail(400,'Mantenha pelo menos um administrador.');
 await saveUsers(users.filter(x=>x.id!==id));send(res,200,{usuarios:users.filter(x=>x.id!==id).map(pub)})});
