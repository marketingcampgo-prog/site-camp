const {fail,chkPw,mkPw,loadUsers,saveUsers,str,send,bodyOf,wrap,auth}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{
 const {user}=await auth(req,{mutating:true}),b=bodyOf(req);
 if(!chkPw(user.pw,String(b.atual||'')))throw fail(400,'Senha atual incorreta.');
 if(str(b.nova,100).length<8)throw fail(400,'A nova senha precisa ter 8 caracteres ou mais.');
 const users=await loadUsers();users.find(x=>x.id===user.id).pw=mkPw(String(b.nova));await saveUsers(users);send(res,200,{ok:true})});
