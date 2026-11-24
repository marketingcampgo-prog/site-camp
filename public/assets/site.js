/* Valores padrão (usados só se a API estiver fora do ar). Edite pelo /admin */
const CONFIG={whatsappVendas:'556281970461',whatsappGeral:'5562982177536',telefone:'(62) 3225-2331',inscricaoUrl:'',prazoInscricao:'30/09/2026',
 instagram:'https://www.instagram.com/camp_go/',facebook:'https://www.facebook.com/CampGoiania/?locale=pt_BR'};
let VAGAS=[],BANNERS=[];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https?:\/\/|mailto:|tel:)/i.test((u||'').trim())?u.trim():'';
const safeLink=u=>/^https?:\/\//i.test((u||'').trim())||/^\/[\w\-./#?=&%]*$/.test((u||'').trim())?u.trim():'';
const wa=(n,m)=>'https://wa.me/'+n+(m?'?text='+encodeURIComponent(m):'');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function loadData(){try{const r=await fetch('/api/public',{cache:'no-store'});if(r.ok){const j=await r.json();Object.assign(CONFIG,j.config||{});if(Array.isArray(j.vagas))VAGAS=j.vagas;if(Array.isArray(j.banners))BANNERS=j.banners}}catch(e){}}
const I={pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-7-10a7 7 0 0114 0c0 5.4-7 10-7 10Z"/><circle cx="12" cy="11" r="2.4"/></svg>',clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'};
function vagaCard(v,i){const u=safeUrl(v.link);
 return '<article class="vcard rv" style="--d:'+(i%3)*.08+'s"><span class="vtag">'+esc(v.area||'Vaga')+'</span><h3>'+esc(v.titulo)+'</h3><p class="co">'+esc(v.empresa)+'</p><ul class="vmeta"><li>'+I.pin+esc(v.local)+'</li><li>'+I.clock+esc(v.carga)+'</li></ul>'+
 (u?'<a class="btn outline" href="'+esc(u)+'" target="_blank" rel="noopener">Candidatar-se</a>':'<span class="btn outline disabled">Candidatura em breve</span>')+'</article>'}
function renderVagas(){const box=document.getElementById('vagas-list');if(!box)return;
 const l=VAGAS.filter(v=>v.ativa!==false).slice(0,+box.dataset.limit||99);
 box.innerHTML=l.length?l.map(vagaCard).join(''):'<p class="empty">Nenhuma vaga de jovem aprendiz divulgada no momento. Volte em breve ou <a href="/criar-curriculo"><b>crie seu currículo grátis</b></a>.</p>';observe(box)}
const ICO={instagram:['Instagram','<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM17.5 6a1 1 0 110 2 1 1 0 010-2z"/></svg>'],
 facebook:['Facebook','<svg viewBox="0 0 24 24"><path d="M14 8V6.2c0-.8.2-1.2 1.3-1.2H17V2h-2.7C11.4 2 10 3.7 10 6v2H7.5v3H10v11h4V11h2.6l.4-3H14z"/></svg>']};
/* ---------- carrossel de banners ---------- */
function renderBanners(){const sec=document.getElementById('banners');if(!sec)return;
 if(!BANNERS.length){sec.remove();return}
 const c=sec.querySelector('.bnc'),n=BANNERS.length;c.classList.remove('ld');
 const arrow=d=>'<button class="bar-b '+(d<0?'pv':'nx')+'" aria-label="'+(d<0?'Banner anterior':'Próximo banner')+'"><svg viewBox="0 0 24 24"><path d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg></button>';
 c.setAttribute('role','region');c.setAttribute('aria-roledescription','carrossel');c.setAttribute('aria-label','Destaques');
 c.innerHTML=BANNERS.map((b,i)=>{const pic='<picture>'+(b.mobile?'<source media="(max-width:700px)" srcset="'+esc(b.mobile)+'">':'')+'<img src="'+esc(b.desktop)+'" alt="'+esc(b.alt)+'" decoding="async" '+(i?'loading="lazy"':'fetchpriority="high"')+'></picture>';
  const l=safeLink(b.link);return '<div class="bs'+(i?'':' on')+'" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' de '+n+'">'+(l?'<a href="'+esc(l)+'"'+(/^https?:/.test(l)&&!l.includes(location.host)?' target="_blank" rel="noopener"':'')+'>'+pic+'</a>':pic)+'</div>'}).join('')+
  (n>1?arrow(-1)+arrow(1)+'<div class="dots">'+BANNERS.map((_,i)=>'<button aria-label="Ir para o banner '+(i+1)+'"'+(i?'':' class="on"')+'></button>').join('')+'</div>':'');
 if(n<2)return;
 const S=[...c.querySelectorAll('.bs')],D=[...c.querySelectorAll('.dots button')];let k=0,t=null,pause=false;
 const go=i=>{k=(i+n)%n;S.forEach((s,j)=>s.classList.toggle('on',j===k));D.forEach((d,j)=>d.classList.toggle('on',j===k))};
 const tick=()=>{if(!pause&&!document.hidden)go(k+1)};
 const start=()=>{if(!reduce){clearInterval(t);t=setInterval(tick,6000)}};
 c.querySelector('.pv').onclick=()=>{go(k-1);start()};c.querySelector('.nx').onclick=()=>{go(k+1);start()};D.forEach((d,j)=>d.onclick=()=>{go(j);start()});
 c.addEventListener('mouseenter',()=>pause=true);c.addEventListener('mouseleave',()=>pause=false);
 c.addEventListener('focusin',()=>pause=true);c.addEventListener('focusout',()=>pause=false);
 let x0=null;c.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
 c.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){go(k+(dx<0?1:-1));start()}});
 start()}
/* ---------- animações ao rolar ---------- */
let io=null;
function observe(root){const els=(root||document).querySelectorAll('.rv:not(.in)');
 if(!('IntersectionObserver' in window)||reduce){els.forEach(e=>e.classList.add('in'));return}
 io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.dataset.to)count(e.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
 els.forEach(e=>{if(e.parentElement&&!e.style.getPropertyValue('--d')){const sib=[...e.parentElement.children].filter(x=>x.classList.contains('rv'));const i=sib.indexOf(e);if(sib.length>1)e.style.setProperty('--d',Math.min(i,6)*.08+'s')}io.observe(e)})}
function count(el){const to=+el.dataset.to,p=el.dataset.p||'',s=el.dataset.s||'';if(reduce){el.textContent=p+to+s;return}
 const t0=performance.now(),d=1400;(function f(t){const k=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=p+v+s;if(k<1)requestAnimationFrame(f)})(t0)}
/* ---------- preenchimento dinâmico ---------- */
function fill(){
 document.querySelectorAll('[data-social]').forEach(s=>s.innerHTML=['instagram','facebook'].filter(k=>safeUrl(CONFIG[k])).map(k=>'<a href="'+esc(CONFIG[k])+'" target="_blank" rel="noopener" aria-label="'+ICO[k][0]+' do CAMP Goiânia">'+ICO[k][1]+'</a>').join(''));
 renderVagas();renderBanners();
 document.querySelectorAll('[data-cfg]').forEach(e=>e.textContent=CONFIG[e.dataset.cfg]||'');
 document.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(CONFIG['whatsapp'+a.dataset.wa],a.dataset.msg||'');a.target='_blank';a.rel='noopener'});
 document.querySelectorAll('[data-inscricao]').forEach(a=>{const u=safeUrl(CONFIG.inscricaoUrl);a.href=u||wa(CONFIG.whatsappGeral,'Olá! Quero me inscrever no Curso Gratuito de Inserção ao Mundo do Trabalho (SCFV).');a.target='_blank';a.rel='noopener'});
 document.querySelectorAll('[data-tel]').forEach(a=>a.href='tel:+55'+CONFIG.telefone.replace(/\D/g,''))}
/* ---------- navbar ---------- */
function initNav(){const nav=document.getElementById('nav');if(!nav)return;
 const menu=nav.querySelector('.menu'),bg=nav.querySelector('.burger'),ov=nav.querySelector('.ov'),hm=nav.querySelector('.has-mega'),mt=nav.querySelector('.mt');
 const sc=()=>nav.classList.toggle('sc',scrollY>20);sc();addEventListener('scroll',sc,{passive:true});
 const setMenu=o=>{menu.classList.toggle('open',o);ov.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');document.body.style.overflow=o?'hidden':''};
 bg.onclick=()=>setMenu(!menu.classList.contains('open'));ov.onclick=()=>setMenu(false);
 mt.onclick=e=>{e.preventDefault();const o=hm.classList.toggle('open');mt.setAttribute('aria-expanded',o)};
 document.addEventListener('click',e=>{if(!hm.contains(e.target)){hm.classList.remove('open');mt.setAttribute('aria-expanded','false')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){hm.classList.remove('open');setMenu(false)}});
 nav.querySelectorAll('.menu a:not(.mt)').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 matchMedia('(min-width:1101px)').addEventListener('change',e=>{if(e.matches)setMenu(false)})}
document.addEventListener('DOMContentLoaded',async()=>{initNav();observe();
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const t=b.dataset.copy,o=b.textContent;
  const ok=()=>{b.textContent='Chave copiada ✓';setTimeout(()=>b.textContent=o,2200)};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();ok()}});
 document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
 const box=document.getElementById('vagas-list');if(box)box.innerHTML='<p class="empty">Carregando vagas…</p>';
 await loadData();fill()});
