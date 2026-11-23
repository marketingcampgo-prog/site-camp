/* Valores padrão (usados só se a API estiver fora do ar). Edite pelo /admin.html */
const CONFIG={whatsappVendas:'556281970461',whatsappGeral:'5562982177536',telefone:'(62) 3225-2331',inscricaoUrl:'',prazoInscricao:'30/09/2026',
 instagram:'https://www.instagram.com/camp_go/',facebook:'https://www.facebook.com/CampGoiania/?locale=pt_BR'};
let VAGAS=[];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https?:\/\/|mailto:|tel:)/i.test((u||'').trim())?u.trim():'';
const wa=(n,m)=>'https://wa.me/'+n+(m?'?text='+encodeURIComponent(m):'');
async function loadData(){try{const r=await fetch('api/public',{cache:'no-store'});if(r.ok){const j=await r.json();Object.assign(CONFIG,j.config||{});if(Array.isArray(j.vagas))VAGAS=j.vagas}}catch(e){}}
const I={pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-7-10a7 7 0 0114 0c0 5.4-7 10-7 10Z"/><circle cx="12" cy="11" r="2.4"/></svg>',clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'};
function vagaCard(v){const u=safeUrl(v.link);
 return '<article class="vcard"><span class="vtag">'+esc(v.area||'Vaga')+'</span><h3>'+esc(v.titulo)+'</h3><p class="co">'+esc(v.empresa)+'</p><ul class="vmeta"><li>'+I.pin+esc(v.local)+'</li><li>'+I.clock+esc(v.carga)+'</li></ul>'+
 (u?'<a class="btn outline" href="'+esc(u)+'" target="_blank" rel="noopener">Candidatar-se</a>':'<span class="btn outline disabled">Candidatura em breve</span>')+'</article>'}
function renderVagas(){const box=document.getElementById('vagas-list');if(!box)return;
 const l=VAGAS.filter(v=>v.ativa!==false).slice(0,+box.dataset.limit||99);
 box.innerHTML=l.length?l.map(vagaCard).join(''):'<p class="empty">Nenhuma vaga divulgada no momento. Volte em breve!</p>'}
const ICO={instagram:['Instagram','<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM17.5 6a1 1 0 110 2 1 1 0 010-2z"/></svg>'],
 facebook:['Facebook','<svg viewBox="0 0 24 24"><path d="M14 8V6.2c0-.8.2-1.2 1.3-1.2H17V2h-2.7C11.4 2 10 3.7 10 6v2H7.5v3H10v11h4V11h2.6l.4-3H14z"/></svg>']};
function buildNav(){const el=document.getElementById('site-nav');if(!el)return;
 const p=(location.pathname.split('/').pop()||'index.html');const on=f=>p===f?' class="on"':'';
 const bulb='<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg>';
 const mega='<svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 001 1h2l7 4V6L6 10H4a1 1 0 00-1 1zM17 9a4 4 0 010 6"/></svg>';
 el.className='nav no-print';
 el.innerHTML='<div class="bar"><a class="logo" href="index.html"><img src="assets/logo.svg" alt="CAMP Goiânia"></a>'+
 '<button class="burger" aria-label="Abrir menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'+
 '<div class="menu" id="menu"><ul><li><a href="index.html"'+on('index.html')+'>Início</a></li><li><a href="historia.html"'+on('historia.html')+'>História</a></li>'+
 '<li class="has-mega"><a href="#" class="mt" aria-haspopup="true" aria-expanded="false">Programas <svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></a><div class="mega"><div class="mcol"><h3>'+bulb+'Programas e Projetos</h3><a href="jovem-aprendiz.html">Jovem Aprendiz</a><a href="scfv.html">Serviço de Convivência e Fortalecimento de Vínculos</a><a href="melhor-idade.html">Melhor Idade</a></div><div class="mside"><h3>'+mega+'Acesso rápido</h3><a href="scfv.html#inscricao">Inscrições abertas</a><a href="vagas.html">Vagas de Jovem Aprendiz</a><a href="curriculo.html">Criar currículo</a></div></div></li>'+
 '<li><a href="contato.html"'+on('contato.html')+'>Contato</a></li></ul><div class="social"></div>'+
 '<div class="ctas"><a class="btn" href="scfv.html#inscricao">Inscrições Abertas</a><a class="btn" href="contrate-um-aprendiz.html">Contrate um Aprendiz</a></div></div></div>';
 const menu=el.querySelector('.menu'),bg=el.querySelector('.burger'),hm=el.querySelector('.has-mega'),mt=el.querySelector('.mt');
 bg.onclick=()=>{const o=menu.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
 mt.onclick=e=>{e.preventDefault();const o=hm.classList.toggle('open');mt.setAttribute('aria-expanded',o)};
 document.addEventListener('click',e=>{if(!hm.contains(e.target))hm.classList.remove('open')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){hm.classList.remove('open');menu.classList.remove('open')}});
 el.querySelectorAll('.menu a:not(.mt)').forEach(a=>a.addEventListener('click',()=>menu.classList.remove('open')))}
function fill(){
 const s=document.querySelector('#site-nav .social');
 if(s)s.innerHTML=['instagram','facebook'].filter(k=>safeUrl(CONFIG[k])).map(k=>'<a href="'+esc(CONFIG[k])+'" target="_blank" rel="noopener" aria-label="'+ICO[k][0]+'">'+ICO[k][1]+'</a>').join('');
 renderVagas();
 document.querySelectorAll('[data-cfg]').forEach(e=>e.textContent=CONFIG[e.dataset.cfg]||'');
 document.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(CONFIG['whatsapp'+a.dataset.wa],a.dataset.msg||'');a.target='_blank';a.rel='noopener'});
 document.querySelectorAll('[data-inscricao]').forEach(a=>{const u=safeUrl(CONFIG.inscricaoUrl);a.href=u||wa(CONFIG.whatsappGeral,'Olá! Quero me inscrever no Curso Gratuito de Inserção ao Mundo do Trabalho (SCFV).');a.target='_blank';a.rel='noopener'});
 document.querySelectorAll('a[href^="tel:"][data-tel]').forEach(a=>a.href='tel:+55'+CONFIG.telefone.replace(/\D/g,''))}
document.addEventListener('DOMContentLoaded',async()=>{buildNav();
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const t=b.dataset.copy,o=b.textContent;
  const ok=()=>{b.textContent='Chave copiada ✓';setTimeout(()=>b.textContent=o,2200)};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();ok()}});
 const box=document.getElementById('vagas-list');if(box)box.innerHTML='<p class="empty">Carregando vagas…</p>';
 await loadData();fill()});
