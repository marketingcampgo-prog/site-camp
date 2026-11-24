const {cookie,send,wrap,auth}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{await auth(req,{mutating:true});send(res,200,{ok:true},{'Set-Cookie':cookie(req,'',0)})});
