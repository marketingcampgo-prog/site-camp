const {fail,checkPw,setPw,str,send,bodyOf,wrap,requireAuth}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{
 requireAuth(req,true);const b=bodyOf(req);
 if(!(await checkPw(b.atual)))throw fail(400,'Senha atual incorreta.');
 if(str(b.nova,100).length<8)throw fail(400,'A nova senha precisa ter 8 caracteres ou mais.');
 await setPw(String(b.nova));send(res,200,{ok:true})});
