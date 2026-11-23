'use strict';
const crypto=require('crypto');
/* Conteúdo padrão: usado se o banco estiver vazio ou fora do ar */
const DEFAULTS={config:{prazoInscricao:'30/09/2026',telefone:'(62) 3225-2331',whatsappVendas:'556281970461',whatsappGeral:'5562982177536',instagram:'https://www.instagram.com/camp_go/',facebook:'https://www.facebook.com/CampGoiania/?locale=pt_BR',inscricaoUrl:''},
 vagas:[{id:1,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Administrativo',area:'Administrativo',local:'Goiânia, GO',carga:'4h/dia · Seg a Sex',link:'',ativa:false},
 {id:2,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Comercial',area:'Comercial',local:'Goiânia, GO',carga:'4h/dia · Seg a Sex',link:'',ativa:false},
 {id:3,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Logística',area:'Logística',local:'Goiânia, GO',carga:'6h/dia · Seg a Sex',link:'',ativa:false}]};
const fail=(code,msg)=>Object.assign(new Error(msg),{code,known:true});
/* ---- Supabase (REST) ---- */
const conf=()=>{const u=process.env.SUPABASE_URL,k=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;return u&&k?{u:u.replace(/\/+$/,''),k}:null};
const dbOn=()=>!!conf();
async function sb(method,qs,body,extra){const c=conf();if(!c)throw fail(503,'Banco de dados não configurado (variáveis SUPABASE_URL e SUPABASE_SECRET_KEY).');
 const h=Object.assign({apikey:c.k,'Content-Type':'application/json'},extra);
 if(/^eyJ/.test(c.k))h.Authorization='Bearer '+c.k; /* chave legada (JWT); as novas sb_secret_ vão só no apikey */
 const r=await fetch(c.u+'/rest/v1/site_data'+qs,{method,headers:h,body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw fail(502,'Erro ao acessar o banco de dados ('+r.status+'). Confira as chaves do Supabase e se a tabela foi criada.');
 return method==='GET'?r.json():null}
const db={
 get:async k=>{const r=await sb('GET','?key=eq.'+encodeURIComponent(k)+'&select=value');return r[0]?r[0].value:null},
 set:(k,v)=>sb('POST','?on_conflict=key',{key:k,value:v,updated_at:new Date().toISOString()},{Prefer:'resolution=merge-duplicates,return=minimal'}),
 del:k=>sb('DELETE','?key=eq.'+encodeURIComponent(k),null,{Prefer:'return=minimal'})};
/* ---- sessão por cookie assinado (sem estado no servidor) ---- */
const secret=()=>process.env.SESSION_SECRET||'';
const mac=d=>crypto.createHmac('sha256',secret()).update(d).digest('base64url');
const needSecret=()=>{if(secret().length<16)throw fail(503,'Configure a variável SESSION_SECRET (mínimo 16 caracteres).')};
function newSession(){needSecret();const d=Buffer.from(JSON.stringify({e:Date.now()+8*3600e3,c:crypto.randomBytes(16).toString('hex')})).toString('base64url');return d+'.'+mac(d)}
function getSession(req){if(secret().length<16)return null;const m=/(?:^|;\s*)camp_s=([\w-]+)\.([\w-]+)/.exec(req.headers.cookie||'');if(!m)return null;
 const a=Buffer.from(m[2]),b=Buffer.from(mac(m[1]));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
 try{const p=JSON.parse(Buffer.from(m[1],'base64url').toString());return p.e>Date.now()?p:null}catch(e){return null}}
const cookie=(req,v,age)=>'camp_s='+v+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+((process.env.VERCEL||req.headers['x-forwarded-proto']==='https')?'; Secure':'');
/* ---- senha ---- */
const hp=(pw,salt)=>crypto.scryptSync(String(pw),salt,64);
const sha=s=>crypto.createHash('sha256').update(String(s)).digest();
async function checkPw(pw){const a=await db.get('auth');
 if(a){const h=hp(pw,Buffer.from(a.salt,'hex')),e=Buffer.from(a.hash,'hex');return h.length===e.length&&crypto.timingSafeEqual(h,e)}
 const init=process.env.ADMIN_PASSWORD;return !!init&&crypto.timingSafeEqual(sha(pw),sha(init))}
async function setPw(pw){const s=crypto.randomBytes(16);await db.set('auth',{salt:s.toString('hex'),hash:hp(pw,s).toString('hex')})}
/* ---- validação ---- */
const str=(v,n)=>String(v==null?'':v).trim().slice(0,n);
const url=(v,k)=>{v=str(v,500);if(v===''||/^https?:\/\/[^\s]+$/i.test(v))return v;throw fail(400,'Link inválido: '+k+' (use https://...)')};
const wapp=(v,k)=>{v=str(v,25).replace(/\D/g,'');if(/^\d{10,15}$/.test(v))return v;throw fail(400,'WhatsApp inválido: '+k+' (somente números, com 55 + DDD, ex.: 5562999999999)')};
function cleanConfig(c){c=c||{};return{prazoInscricao:str(c.prazoInscricao,40),telefone:str(c.telefone,30),whatsappVendas:wapp(c.whatsappVendas,'vendas'),whatsappGeral:wapp(c.whatsappGeral,'geral'),
 instagram:url(c.instagram,'Instagram'),facebook:url(c.facebook,'Facebook'),inscricaoUrl:url(c.inscricaoUrl,'formulário de inscrição')}}
function cleanVagas(a){if(!Array.isArray(a)||a.length>200)throw fail(400,'Lista de vagas inválida');
 return a.map((v,i)=>({id:Number(v.id)||Date.now()+i,empresa:str(v.empresa,120),titulo:str(v.titulo,120),area:str(v.area,60),local:str(v.local,100),carga:str(v.carga,80),link:url(v.link,'link da vaga '+(i+1)),ativa:v.ativa!==false}))}
/* ---- http ---- */
function send(res,code,obj,h){res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');for(const k in h||{})res.setHeader(k,h[k]);res.end(JSON.stringify(obj))}
const bodyOf=req=>{const b=req.body;if(typeof b==='string'){try{return JSON.parse(b||'{}')}catch(e){throw fail(400,'JSON inválido')}}return b||{}};
const ipOf=req=>String(req.headers['x-forwarded-for']||req.socket&&req.socket.remoteAddress||'?').split(',')[0].trim();
const wrap=(allowed,fn)=>async(req,res)=>{try{if(!allowed.includes(req.method))return send(res,405,{erro:'Método não permitido'});await fn(req,res)}
 catch(e){if(!e.known)console.error(e);send(res,e.known?e.code:500,{erro:e.known?e.message:'Erro interno'})}};
function requireAuth(req,mutating){const s=getSession(req);if(!s)throw fail(401,'Faça login.');if(mutating&&req.headers['x-csrf-token']!==s.c)throw fail(403,'Sessão expirada. Recarregue a página.');return s}
module.exports={DEFAULTS,fail,db,dbOn,newSession,getSession,cookie,checkPw,setPw,cleanConfig,cleanVagas,send,bodyOf,ipOf,wrap,requireAuth,str,sha};
