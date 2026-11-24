/* GET/PUT do conteúdo. admin: tudo. vagas: somente as vagas. */
const {DEFAULTS,db,cleanConfig,cleanVagas,cleanBanners,send,bodyOf,wrap,auth}=require('../lib/core');
module.exports=wrap(['GET','PUT'],async(req,res)=>{
 const {user,csrf}=await auth(req,{mutating:req.method==='PUT'});
 const cur=(await db.get('site'))||DEFAULTS,isAdmin=user.role==='admin';
 if(req.method==='GET')return send(res,200,Object.assign({usuario:user.usuario,role:user.role,csrf,vagas:cur.vagas||[]},isAdmin?{config:cur.config,banners:cur.banners||[]}:{}));
 const b=bodyOf(req),vagas=cleanVagas(b.vagas);
 const next={config:isAdmin?cleanConfig(b.config):cur.config,banners:isAdmin?cleanBanners(b.banners):(cur.banners||[]),vagas};
 await db.set('site',next);
 send(res,200,Object.assign({ok:true,vagas},isAdmin?{config:next.config,banners:next.banners}:{}))});
