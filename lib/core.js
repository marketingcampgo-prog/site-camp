'use strict';
const crypto=require('crypto');
const DEFAULTS={config:{prazoInscricao:'30/09/2026',telefone:'(62) 3225-2331',whatsappVendas:'556281970461',whatsappGeral:'5562982177536',instagram:'https://www.instagram.com/camp_go/',facebook:'https://www.facebook.com/CampGoiania/?locale=pt_BR',inscricaoUrl:''},
 banners:[],
 vagas:[{id:1,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Administrativo',area:'Administrativo',local:'Goiânia, GO',carga:'4h/dia · Seg a Sex',link:'',ativa:false},
 {id:2,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Comercial',area:'Comercial',local:'Goiânia, GO',carga:'4h/dia · Seg a Sex',link:'',ativa:false},
 {id:3,empresa:'Empresa parceira (exemplo)',titulo:'Jovem Aprendiz Logística',area:'Logística',local:'Goiânia, GO',carga:'6h/dia · Seg a Sex',link:'',ativa:false}]};
const fail=(code,msg)=>Object.assign(new Error(msg),{code,known:true});
/* ---------- Supabase REST ---------- */
const conf=()=>{const u=process.env.SUPABASE_URL,k=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;return u&&k?{u:u.replace(/\/+$/,''),k}:null};
const dbOn=()=>!!conf();
const hdr=(c,extra)=>{const h=Object.assign({apikey:c.k},extra);if(/^eyJ/.test(c.k))h.Authorization='Bearer '+c.k;return h};
async function sb(method,qs,body,extra){const c=conf();if(!c)throw fail(503,'Banco de dados não configurado (variáveis SUPABASE_URL e SUPABASE_SECRET_KEY).');
 const r=await fetch(c.u+'/rest/v1/site_data'+qs,{method,headers:hdr(c,Object.assign({'Content-Type':'application/json'},extra)),body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw fail(502,'Erro ao acessar o banco de dados ('+r.status+'). Confira as chaves do Supabase e se o schema.sql foi executado.');
 return method==='GET'?r.json():null}
const db={get:async k=>{const r=await sb('GET','?key=eq.'+encodeURIComponent(k)+'&select=value');return r[0]?r[0].value:null},
 set:(k,v)=>sb('POST','?on_conflict=key',{key:k,value:v,updated_at:new Date().toISOString()},{Prefer:'resolution=merge-duplicates,return=minimal'}),
 del:k=>sb('DELETE','?key=eq.'+encodeURIComponent(k),null,{Prefer:'return=minimal'})};
const IMG={'image/jpeg':['.jpg',b=>b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF],'image/png':['.png',b=>b[0]===0x89&&b.toString('latin1',1,4)==='PNG'],'image/webp':['.webp',b=>b.toString('latin1',0,4)==='RIFF'&&b.toString('latin1',8,12)==='WEBP']};
async function uploadImage(buf,mime){const c=conf();if(!c)throw fail(503,'Banco de dados não configurado.');const t=IMG[mime];
 if(!t||!t[1](buf))throw fail(400,'Imagem inválida (use JPG, PNG ou WebP).');if(buf.length>3*1024*1024)throw fail(400,'Imagem acima de 3 MB.');
 const name=crypto.randomBytes(12).toString('hex')+t[0];
 const r=await fetch(c.u+'/storage/v1/object/banners/'+name,{method:'POST',headers:hdr(c,{'Content-Type':mime,'x-upsert':'false','cache-control':'max-age=31536000'}),body:buf});
 if(!r.ok)throw fail(502,'Falha ao enviar a imagem ('+r.status+'). Confira se o bucket público "banners" existe (rode o schema.sql).');
 return c.u+'/storage/v1/object/public/banners/'+name}
/* ---------- segredos, tickets e cookies assinados ---------- */
const secret=()=>process.env.SESSION_SECRET||'';
const needSecret=()=>{if(secret().length<16)throw fail(503,'Configure a variável SESSION_SECRET (mínimo 16 caracteres).')};
const mac=d=>crypto.createHmac('sha256',secret()).update(d).digest('base64url');
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
function sign(o,ttl){needSecret();const d=b64(Object.assign({e:Date.now()+ttl},o));return d+'.'+mac(d)}
function unsign(tok){if(secret().length<16||typeof tok!=='string')return null;const m=/^([\w-]+)\.([\w-]+)$/.exec(tok);if(!m)return null;
 const a=Buffer.from(m[2]),b=Buffer.from(mac(m[1]));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
 try{const p=JSON.parse(Buffer.from(m[1],'base64url').toString());return p.e>Date.now()?p:null}catch(e){return null}}
const cookie=(req,v,age)=>'camp_s='+v+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+((process.env.VERCEL||req.headers['x-forwarded-proto']==='https')?'; Secure':'');
const ekey=()=>crypto.createHash('sha256').update('totp:'+secret()).digest();
function enc(t){needSecret();const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',ekey(),iv),ct=Buffer.concat([c.update(t,'utf8'),c.final()]);return [iv,c.getAuthTag(),ct].map(x=>x.toString('base64url')).join('.')}
function dec(s){try{const [iv,tag,ct]=s.split('.').map(x=>Buffer.from(x,'base64url')),d=crypto.createDecipheriv('aes-256-gcm',ekey(),iv);d.setAuthTag(tag);return Buffer.concat([d.update(ct),d.final()]).toString('utf8')}catch(e){throw fail(500,'Não foi possível ler o segredo do 2FA (o SESSION_SECRET foi alterado?). Peça a um administrador para redefinir seu 2FA.')}}
/* ---------- TOTP (RFC 6238) ---------- */
const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32e(buf){let bits='',o='';for(const x of buf)bits+=x.toString(2).padStart(8,'0');for(let i=0;i<bits.length;i+=5)o+=B32[parseInt(bits.slice(i,i+5).padEnd(5,'0'),2)];return o}
function b32d(s){let bits='';for(const c of s.replace(/=+$/,''))bits+=B32.indexOf(c).toString(2).padStart(5,'0');const o=[];for(let i=0;i+8<=bits.length;i+=8)o.push(parseInt(bits.slice(i,i+8),2));return Buffer.from(o)}
function hotp(key,counter){const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(counter));const h=crypto.createHmac('sha1',key).update(b).digest(),o=h[19]&15;
 return String(((h[o]&0x7f)<<24|h[o+1]<<16|h[o+2]<<8|h[o+3])%1e6).padStart(6,'0')}
function verifyTotp(secretB32,code,last,now){code=String(code||'').replace(/\D/g,'');if(code.length!==6)return 0;const key=b32d(secretB32),t=Math.floor((now||Date.now())/30000);
 for(const d of [-1,0,1]){const s=t+d;if(s>(last||0)&&crypto.timingSafeEqual(Buffer.from(hotp(key,s)),Buffer.from(code)))return s}return 0}
const newSecret=()=>b32e(crypto.randomBytes(20));
const otpUri=(user,sec)=>'otpauth://totp/'+encodeURIComponent('CAMP Goiânia:'+user)+'?secret='+sec+'&issuer='+encodeURIComponent('CAMP Goiânia')+'&algorithm=SHA1&digits=6&period=30';
/* ---------- senhas e usuários ---------- */
const hp=(pw,salt)=>crypto.scryptSync(String(pw),salt,64);
const mkPw=pw=>{const s=crypto.randomBytes(16);return{salt:s.toString('hex'),hash:hp(pw,s).toString('hex')}};
const chkPw=(rec,pw)=>{const h=hp(pw,Buffer.from(rec.salt,'hex')),e=Buffer.from(rec.hash,'hex');return h.length===e.length&&crypto.timingSafeEqual(h,e)};
const sha=s=>crypto.createHash('sha256').update(String(s)).digest();
const normUser=s=>String(s||'').trim().toLowerCase();
const loadUsers=async()=>(await db.get('users'))||[];
const saveUsers=u=>db.set('users',u);
const envAdmin=()=>({usuario:normUser(process.env.ADMIN_USER||'admin'),senha:process.env.ADMIN_PASSWORD||''});
const ROLES=['admin','vagas'];
const DUMMY=crypto.randomBytes(16);
/* ---------- limite de tentativas (por IP) ---------- */
const ipOf=req=>String(req.headers['x-forwarded-for']||(req.socket&&req.socket.remoteAddress)||'?').split(',')[0].trim();
const limKey=req=>'fail:'+crypto.createHash('sha256').update(ipOf(req)).digest('hex').slice(0,32);
async function limitCheck(req){const f=(await db.get(limKey(req)))||{n:0,until:0};if(f.until>Date.now())throw fail(429,'Muitas tentativas. Aguarde 15 minutos.');return f}
async function limitHit(req,f){f.n++;if(f.n>=5){f.until=Date.now()+15*60e3;f.n=0}await db.set(limKey(req),f)}
const limitClear=async(req,f)=>{if(f.n||f.until)await db.del(limKey(req))};
/* ---------- validação ---------- */
const str=(v,n)=>String(v==null?'':v).trim().slice(0,n);
const url=(v,k)=>{v=str(v,500);if(v===''||/^https?:\/\/[^\s]+$/i.test(v))return v;throw fail(400,'Link inválido: '+k+' (use https://...)')};
const link=(v,k)=>{v=str(v,500);if(v===''||/^https?:\/\/[^\s]+$/i.test(v)||/^\/[\w\-./#?=&%]*$/.test(v))return v;throw fail(400,'Link inválido: '+k)};
const img=(v,k)=>{v=str(v,500);const c=conf();if(v===''||/^https:\/\/[^\s]+$/i.test(v)||(c&&v.startsWith(c.u+'/storage/v1/object/public/')))return v;throw fail(400,'Endereço de imagem inválido: '+k+' (use https://)')};
const wapp=(v,k)=>{v=str(v,25).replace(/\D/g,'');if(/^\d{10,15}$/.test(v))return v;throw fail(400,'WhatsApp inválido: '+k+' (somente números, com 55 + DDD, ex.: 5562999999999)')};
const cleanConfig=c=>{c=c||{};return{prazoInscricao:str(c.prazoInscricao,40),telefone:str(c.telefone,30),whatsappVendas:wapp(c.whatsappVendas,'vendas'),whatsappGeral:wapp(c.whatsappGeral,'geral'),
 instagram:url(c.instagram,'Instagram'),facebook:url(c.facebook,'Facebook'),inscricaoUrl:url(c.inscricaoUrl,'formulário de inscrição')}};
const cleanVagas=a=>{if(!Array.isArray(a)||a.length>200)throw fail(400,'Lista de vagas inválida');
 return a.map((v,i)=>({id:Number(v.id)||Date.now()+i,empresa:str(v.empresa,120),titulo:str(v.titulo,120),area:str(v.area,60),local:str(v.local,100),carga:str(v.carga,80),link:url(v.link,'link da vaga '+(i+1)),ativa:v.ativa!==false}))};
const cleanBanners=a=>{if(!Array.isArray(a)||a.length>20)throw fail(400,'Lista de banners inválida (máximo 20)');
 return a.map((b,i)=>{const o={id:Number(b.id)||Date.now()+i,desktop:img(b.desktop,'banner '+(i+1)+' (desktop)'),mobile:img(b.mobile,'banner '+(i+1)+' (celular)'),alt:str(b.alt,200),link:link(b.link,'link do banner '+(i+1)),ativo:b.ativo!==false};
  if(!o.desktop)throw fail(400,'O banner '+(i+1)+' precisa de uma imagem para desktop.');return o})};
/* ---------- http ---------- */
function send(res,code,obj,h){res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');for(const k in h||{})res.setHeader(k,h[k]);res.end(JSON.stringify(obj))}
const bodyOf=req=>{const b=req.body;if(typeof b==='string'){try{return JSON.parse(b||'{}')}catch(e){throw fail(400,'JSON inválido')}}return b||{}};
const wrap=(allowed,fn)=>async(req,res)=>{try{if(!allowed.includes(req.method))return send(res,405,{erro:'Método não permitido'});await fn(req,res)}
 catch(e){if(!e.known)console.error(e);send(res,e.known?e.code:500,{erro:e.known?e.message:'Erro interno'})}};
/* sessão: cookie assinado {u,e,c}; o perfil vem SEMPRE do banco (remover/alterar usuário vale na hora) */
async function auth(req,o){o=o||{};needSecret();const m=/(?:^|;\s*)camp_s=([\w.-]+)/.exec(req.headers.cookie||''),p=m&&unsign(m[1]);
 if(!p||!p.u)throw fail(401,'Faça login.');
 const user=(await loadUsers()).find(x=>x.id===p.u);if(!user)throw fail(401,'Faça login.');
 if(o.mutating&&req.headers['x-csrf-token']!==p.c)throw fail(403,'Sessão expirada. Recarregue a página.');
 if(o.role&&user.role!==o.role)throw fail(403,'Você não tem permissão para isto.');
 return{user,csrf:p.c}}
const newSession=uid=>sign({u:uid,c:crypto.randomBytes(16).toString('hex')},8*3600e3);
module.exports={DEFAULTS,fail,db,dbOn,uploadImage,sign,unsign,cookie,enc,dec,verifyTotp,newSecret,otpUri,hotp,b32d,mkPw,chkPw,sha,normUser,loadUsers,saveUsers,envAdmin,ROLES,DUMMY,hp,
 limitCheck,limitHit,limitClear,str,cleanConfig,cleanVagas,cleanBanners,send,bodyOf,wrap,auth,newSession};
