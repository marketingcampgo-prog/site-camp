const {cookie,send,wrap,requireAuth}=require('../lib/core');
module.exports=wrap(['POST'],async(req,res)=>{requireAuth(req,true);send(res,200,{ok:true},{'Set-Cookie':cookie(req,'',0)})});
