const {fail,uploadImage,send,bodyOf,wrap,auth}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{
 await auth(req,{mutating:true,role:'admin'});const b=bodyOf(req);
 if(typeof b.dados!=='string'||b.dados.length>4.4e6)throw fail(400,'Imagem inválida ou grande demais.');
 send(res,200,{url:await uploadImage(Buffer.from(b.dados,'base64'),String(b.tipo||''))})});
