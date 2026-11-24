#!/usr/bin/env python3
"""Gera as páginas estáticas de public/ (navbar, rodapé, SEO). Uso: python3 tools/build.py"""
import os, re, json, datetime
from PIL import Image, ImageDraw, ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PUB=os.path.join(ROOT,'public')
SITE='https://www.campgo.org.br'; TODAY=datetime.date.today().isoformat()
IG='https://www.instagram.com/camp_go/'; FB='https://www.facebook.com/CampGoiania/?locale=pt_BR'
def S(p,sw=2): return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
USER=S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.6-7 8-7s8 2.5 8 7"/>'); CASE=S('<rect x="2.5" y="7.5" width="19" height="12.5" rx="2"/><path d="M8.5 7.5V5.5a2 2 0 012-2h3a2 2 0 012 2v2M2.5 13.5h19"/>')
BARS=S('<path d="M4 20V10M12 20V4M20 20v-7"/>'); PIN=S('<path d="M12 21s-7-4.6-7-10a7 7 0 0114 0c0 5.4-7 10-7 10Z"/><circle cx="12" cy="11" r="2.4"/>')
DOC=S('<path d="M4 19V6a2 2 0 012-2h9l5 5v10a2 2 0 01-2 2H6a2 2 0 01-2-2Z"/><path d="M14 4v5h5"/>'); PPL=S('<circle cx="8" cy="8" r="3"/><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5"/><circle cx="18" cy="9" r="2.4"/><path d="M14.5 20c0-2.6 1.6-4.2 4-4.2s4 1.6 4 4.2"/>')
SHD=S('<path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6Z"/><path d="M9 12l2 2 4-4"/>'); CIR=S('<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>')
NET=S('<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v4l6 6M18 8v4l-6 6"/>'); STAR=S('<path d="M12 3l2.5 6.5L21 11l-6.5 2.5L12 21l-2.5-7.5L3 11l6.5-1.5z"/>')
FAM=S('<path d="M4 21v-6a4 4 0 014-4h8a4 4 0 014 4v6M8 11V7a4 4 0 118 0v4"/>'); PH=S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>')
WA=S('<path d="M12 3a9 9 0 00-7.8 13.5L3 21l4.6-1.2A9 9 0 1012 3z"/><path d="M9.2 8.6c.3 2.4 2.6 4.7 5.2 5.1l1.2-1.3-1.9-1-.9.7c-.8-.3-1.7-1.2-2-2l.7-.9-1-1.9z"/>')
HEART=S('<path d="M12 21C7 17 3 13.5 3 9a5 5 0 019-3 5 5 0 019 3c0 4.5-4 8-9 12Z"/>'); BULB=S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',1.7); MEGA=S('<path d="M3 11v2a1 1 0 001 1h2l7 4V6L6 10H4a1 1 0 00-1 1zM17 9a4 4 0 010 6"/>',1.7)
CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
SOC=(f'<a href="{IG}" target="_blank" rel="noopener" aria-label="Instagram do CAMP Goiânia"><svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM17.5 6a1 1 0 110 2 1 1 0 010-2z"/></svg></a>'
     f'<a href="{FB}" target="_blank" rel="noopener" aria-label="Facebook do CAMP Goiânia"><svg viewBox="0 0 24 24"><path d="M14 8V6.2c0-.8.2-1.2 1.3-1.2H17V2h-2.7C11.4 2 10 3.7 10 6v2H7.5v3H10v11h4V11h2.6l.4-3H14z"/></svg></a>')
def dim(n):
    w,h=Image.open(os.path.join(PUB,'assets',n+'.jpg')).size; return f'width="{w}" height="{h}"'
def img(n,alt,lazy=True,cls=''): return f'<img src="/assets/{n}.jpg" alt="{alt}" {dim(n)}{" loading=\"lazy\"" if lazy else ""}{" class=\""+cls+"\"" if cls else ""}>'
# ---------- imagem de compartilhamento ----------
def make_og():
    im=Image.open(os.path.join(PUB,'assets','p1.jpg')).convert('RGB'); W,H=1200,630; r=max(W/im.width,H/im.height)
    im=im.resize((int(im.width*r)+1,int(im.height*r)+1)); l=(im.width-W)//2; t=(im.height-H)//2; im=im.crop((l,t,l+W,t+H))
    ov=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(ov)
    for x in range(W): d.line([(x,0),(x,H)],fill=(20,20,79,int(235*max(0,1-x/W*1.25))))
    im=Image.alpha_composite(im.convert('RGBA'),ov).convert('RGB'); d=ImageDraw.Draw(im)
    def F(s,b=True):
        for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
            if os.path.exists(p): return ImageFont.truetype(p,s)
        return ImageFont.load_default()
    d.text((70,150),'Jovem Aprendiz',font=F(76),fill=(255,255,255)); d.text((70,245),'em Goiânia',font=F(76),fill=(233,190,107))
    d.text((70,380),'Seja aprendiz ou contrate com o CAMP',font=F(34,False),fill=(220,224,245)); d.text((70,540),'CAMP Goiânia · há 53 anos',font=F(30),fill=(255,255,255))
    im.save(os.path.join(PUB,'assets','og.jpg'),'JPEG',quality=84,optimize=True)
make_og()
# ---------- navbar / rodapé ----------
def nav(active):
    on=lambda s:' class="on" aria-current="page"' if active==s else ''
    return f'''<a class="skip" href="#main">Ir para o conteúdo</a>
<header class="nav no-print" id="nav"><div class="bar">
<a class="logo" href="/inicio" aria-label="CAMP Goiânia - página inicial"><img src="/assets/logo.svg" alt="CAMP Goiânia" width="170" height="52"></a>
<button class="burger" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button><div class="ov"></div>
<nav class="menu" id="menu" aria-label="Principal"><ul>
<li><a href="/inicio"{on('home')}>Início</a></li><li><a href="/historia"{on('hist')}>História</a></li>
<li class="has-mega"><a href="#" class="mt" aria-haspopup="true" aria-expanded="false">Programas {CHEV}</a><div class="mega">
<div class="mcol"><h3>{BULB}Programas e Projetos</h3>
<a href="/jovem-aprendiz"><i>{USER}</i><span><b>Jovem Aprendiz</b><small>Formação e primeiro emprego</small></span></a>
<a href="/scfv"><i>{PPL}</i><span><b>Serviço de Convivência e Fortalecimento de Vínculos</b><small>Curso gratuito para jovens de 15 a 17 anos</small></span></a>
<a href="/melhor-idade"><i>{HEART}</i><span><b>Melhor Idade</b><small>Oficinas, autonomia e bem-estar</small></span></a></div>
<div class="mside"><h3>{MEGA}Acesso rápido</h3><a href="/scfv#inscricao">Inscrições abertas</a><a href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</a><a href="/criar-curriculo">Criar currículo grátis</a><a href="/contratar-jovem-aprendiz">Contratar jovem aprendiz</a></div></div></li>
<li><a href="/contato"{on('cont')}>Contato</a></li></ul>
<div class="social" data-social>{SOC}</div>
<div class="ctas"><a class="btn" href="/scfv#inscricao"><i class="dot"></i>Inscrições Abertas</a><a class="btn" href="/contratar-jovem-aprendiz">Contrate um Aprendiz</a></div></nav></div></header>'''
def footer(): return f'''<footer class="foot no-print"><div class="w"><div class="fg">
<div><img src="/assets/logo.svg" alt="CAMP Goiânia" width="170" height="52"><p>Círculo de Apoio à Aprendizagem Profissional de Goiânia. Há 53 anos preparando jovens para o primeiro emprego e transformando vidas em Goiânia.</p><div class="social" data-social style="margin-top:16px">{SOC}</div></div>
<div><h3>Para jovens</h3><a href="/jovem-aprendiz">Como ser jovem aprendiz</a><a href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</a><a href="/criar-curriculo">Criar currículo grátis</a><a href="/scfv">Curso gratuito (SCFV)</a></div>
<div><h3>Para empresas</h3><a href="/contratar-jovem-aprendiz">Contratar jovem aprendiz</a><a href="/historia">Quem somos</a><a href="/melhor-idade">Melhor Idade</a><a href="/contato#parceria">Seja parceiro</a></div>
<div><h3>Contato</h3><address>R. 57, Paulo Henrique de Andrade, 47<br>St. Central, Goiânia, GO, 74045-060</address><a data-tel href="tel:+556232252331"><span data-cfg="telefone">(62) 3225-2331</span></a><a data-wa="Geral" href="https://wa.me/5562982177536">WhatsApp</a><a href="/inicio#doacao">Doe via Pix</a></div></div>
<div class="fb"><span>© <span data-year>2026</span> CAMP Goiânia · CNPJ 01.283.274/0001-06</span><span>Aprendizagem profissional em Goiânia desde 1973</span></div></div></footer>'''
# ---------- SEO ----------
ORG={"@context":"https://schema.org","@type":"NGO","@id":SITE+"/#org","name":"CAMP Goiânia","alternateName":"Círculo de Apoio à Aprendizagem Profissional de Goiânia","url":SITE+"/inicio","logo":SITE+"/assets/logo.svg","image":SITE+"/assets/og.jpg",
 "description":"Há 53 anos o CAMP Goiânia prepara jovens para o primeiro emprego como jovem aprendiz e apoia empresas que querem contratar jovem aprendiz em Goiânia.","telephone":"+55-62-3225-2331","taxID":"01.283.274/0001-06","foundingDate":"1973-06-01",
 "address":{"@type":"PostalAddress","streetAddress":"R. 57, Paulo Henrique de Andrade, 47 - St. Central","addressLocality":"Goiânia","addressRegion":"GO","postalCode":"74045-060","addressCountry":"BR"},"areaServed":{"@type":"City","name":"Goiânia"},"sameAs":[IG,FB]}
def ld(*o): return ''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False,separators=(',',':'))+'</script>' for x in o)
def bc(*items): return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":SITE+p} for i,(n,p) in enumerate(items)]}
def faq_ld(items): return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in items]}
def faq(items): return '<div class="faq">'+''.join(f'<details class="rv"><summary>{q}</summary><p>{a}</p></details>' for q,a in items)+'</div>'
PAGES=[]
def head(title,desc,path,extra=''):
    url=SITE+path; t=title.replace('"','&quot;'); d=desc.replace('"','&quot;')
    return f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{d}"><link rel="canonical" href="{url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#14144F"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="CAMP Goiânia">
<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{SITE}/assets/og.jpg">
<link rel="icon" href="/assets/logo.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css"><script>document.documentElement.className+=' js'</script><noscript><style>.rv{{opacity:1!important;transform:none!important}}</style></noscript>{extra}</head>
'''
def page(slug,path,title,desc,body,active='',schema=()):
    html=head(title,desc,path,ld(ORG,*schema))+f'<body class="site">{nav(active)}\n<main id="main">\n{body}\n</main>\n{footer()}\n<script src="/assets/site.js" defer></script>\n</body></html>\n'
    open(os.path.join(PUB,slug+'.html'),'w',encoding='utf-8').write(html)
    if slug!='404': PAGES.append((path,TODAY))
def phero(crumbs,h1,p,cta=''):
    c=' / '.join(f'<a href="{u}">{n}</a>' for n,u in crumbs[:-1])+(' / ' if len(crumbs)>1 else '')+crumbs[-1][0]
    return f'<header class="phero"><div class="w"><div class="crumb">{c}</div><h1>{h1}</h1><p>{p}</p>{cta}</div></header>'
def sec(cls,inner,extra=''): return f'<section class="sec {cls}" {extra}><div class="w">{inner}</div></section>\n'
def cards(items): return ''.join(f'<div class="card rv"><div class="ic {c}">{i}</div><h3>{t}</h3><p>{p}</p></div>' for i,c,t,p in items)
PILARES=[(SHD,'c1','Garantia e Defesa de Direitos','Atuação alinhada ao Sistema de Garantia de Direitos para assegurar proteção integral e cidadania plena aos nossos atendidos.'),
(BARS,'c3','Desenvolvimento Profissional e Pessoal','Estímulo contínuo ao aprendizado prático e teórico, valorizando o potencial, os talentos e os objetivos de cada jovem.'),
(CIR,'c2','Parcerias e Sustentabilidade Social','Articulação constante com a comunidade e o setor privado para fortalecer ações comunitárias duradouras.'),
(FAM,'c5','Acolhimento e Suporte Familiar','Valorização da estrutura familiar como pilar essencial no processo de crescimento e autonomia do aprendiz.'),
(NET,'c1','Atuação Articulada e Comunitária','Conexão estratégica com órgãos públicos e entidades sociais para criar uma rede ampla de proteção.'),
(STAR,'c3','Equidade e Direitos Humanos','Compromisso inegociável com a igualdade de oportunidades, diversidade, respeito às gerações e justiça social.')]
HIST3=[(DOC,'c4','Nossa história','Fundado em 1º de junho de 1973 como Círculo de Amigos do Menor Patrulheiro, fomos pioneiros na capital goiana ao abrir as portas do primeiro emprego com dignidade para centenas de jovens.'),
(PPL,'c3','Público de Impacto','Direcionamos nossas ações ao acolhimento e desenvolvimento integral de adolescentes, jovens, núcleos familiares e pessoas idosas em situação de vulnerabilidade social.'),
(SHD,'c1','Compromisso Social','Garantimos formação cidadã e ética profissional pautadas na legislação vigente, capacitando novos aprendizes para construírem suas próprias trajetórias.')]
PROGS=[('/jovem-aprendiz','p1','Jovem Aprendiz: formação e primeiro emprego','Pioneiro na capital, o CAMP Goiânia capacita e insere jovens como aprendizes administrativos, aliando teoria e prática nos termos da Lei da Aprendizagem (Lei nº 10.097/00).','Como ser jovem aprendiz →','Aprendizagem Profissional'),
('/melhor-idade','p3','Iniciativas para a Terceira Idade','Estimulamos a autonomia e o bem-estar dos idosos por meio de oficinas práticas, como informática e culinária, focando em qualidade de vida e contínuo aprendizado.','Conheça o programa →','Melhor Idade'),
('/scfv','p4','Inclusão e Desenvolvimento Social','Oferecemos cursos, oficinas e palestras para jovens, famílias e idosos em situação de vulnerabilidade, promovendo empoderamento e transformação social.','Conheça o programa →','Convivência e Vínculos')]
FAQ_JA=[('Quem pode ser jovem aprendiz?','Jovens a partir de 14 anos e com menos de 24 que estejam matriculados na escola ou já tenham concluído o ensino médio. Para pessoas com deficiência não há limite máximo de idade.'),
('Quanto ganha um jovem aprendiz?','O jovem aprendiz recebe, no mínimo, o salário mínimo-hora, proporcional às horas trabalhadas, salvo condição mais favorável prevista em convenção coletiva ou no contrato.'),
('Qual é a jornada de trabalho do jovem aprendiz?','Até 6 horas diárias. Para quem já concluiu o ensino fundamental, a jornada pode chegar a 8 horas, desde que inclua as horas de aprendizagem teórica.'),
('Quanto tempo dura o contrato de jovem aprendiz?','No máximo 2 anos, por ser um contrato especial por prazo determinado. A regra não se aplica a pessoas com deficiência.'),
('Como me tornar jovem aprendiz pelo CAMP Goiânia?','Crie seu currículo gratuitamente, acompanhe as vagas de jovem aprendiz abertas e fale com o CAMP pelo WhatsApp ou na sede, no Setor Central, em Goiânia.')]
FAQ_HIRE=[('Minha empresa é obrigada a contratar jovem aprendiz?','Estabelecimentos de médio e grande porte devem manter aprendizes em número equivalente a 5% a 15% das funções que demandam formação profissional (CLT, art. 429). Microempresas e empresas de pequeno porte são dispensadas, mas podem contratar.'),
('Qual é o prazo do contrato de aprendizagem?','Até 2 anos. É um contrato especial por prazo determinado, que combina formação teórica e prática.'),
('Qual é a alíquota de FGTS do jovem aprendiz?','A alíquota do FGTS no contrato de aprendizagem é de 2% da remuneração.'),
('O que acontece quando o contrato termina?','O contrato se encerra no prazo previsto, sem aviso prévio e sem a multa de 40% do FGTS. A empresa pode efetivar o jovem em um contrato comum, se desejar.'),
('Como o CAMP Goiânia ajuda a contratar jovem aprendiz?','O CAMP Goiânia capacita e insere jovens como aprendizes administrativos, aliando teoria e prática nos termos da Lei da Aprendizagem. Fale com nosso time pelo WhatsApp para começar.')]
MSG_HIRE='Olá! Gostaria de contratar jovens aprendizes através do CAMP Goiânia.'
# ================= INÍCIO =================
home=f'''<section class="bn" id="banners" aria-label="Destaques"><div class="w"><div class="bnc ld"></div></div></section>
<section class="quick"><div class="w g4">
<a class="qt rv" href="/jovem-aprendiz"><div class="ic c1">{USER}</div><div><h3>Adolescente</h3><p>Deseja ser um Jovem Aprendiz?</p></div></a>
<a class="qt rv" href="/contratar-jovem-aprendiz"><div class="ic c2">{CASE}</div><div><h3>Empresário</h3><p>Precisa de Jovem Aprendiz?</p></div></a>
<a class="qt rv" href="/scfv#inscricao"><div class="ic c3">{BARS}</div><div><h3>Inscrições SCFV</h3><p>Curso gratuito, 15 a 17 anos</p></div></a>
<a class="qt rv" href="/vagas-jovem-aprendiz"><div class="ic c4">{PIN}</div><div><h3>Vagas abertas</h3><p>Oportunidades de aprendizagem</p></div></a></div></section>
<section class="sec intro"><div class="w tc"><p class="eb rv">CAMP Goiânia · há 53 anos</p><h1 class="t big rv">Jovem Aprendiz em Goiânia: seja aprendiz ou contrate</h1>
<p class="lead rv">Quer se tornar jovem aprendiz? Crie seu currículo, acompanhe as vagas e comece sua carreira com formação e acolhimento. Quer contratar jovem aprendiz? Conheça os benefícios da Lei da Aprendizagem e conte com o CAMP Goiânia.</p>
<div class="acts rv" style="margin-top:26px"><a class="btn" href="/jovem-aprendiz">Quero ser jovem aprendiz →</a><a class="btn outline" href="/contratar-jovem-aprendiz">Quero contratar jovem aprendiz</a></div></div></section>
'''
home+=sec('','<div class="head tc"><p class="eb rv">Programas</p><h2 class="t rv">O que oferecemos aos jovens e à comunidade</h2><p class="lead rv">Três frentes que se completam: trabalho, convivência e cuidado, com foco na aprendizagem profissional em Goiânia.</p></div><div class="g3 xl">'+''.join(f'<article class="pcard rv"><div class="im">{img(im,alt)}</div><div class="b"><span class="kk">{k}</span><h3>{t}</h3><p>{d}</p><a class="btn" href="{h}">{b}</a></div></article>' for h,im,t,d,b,k in [(a,b,c,d,e,f) for a,b,c,d,e,f in PROGS] for alt in [t])+'</div>','id="programas"')
home+='''<section class="sec bg-acc" id="scfv"><div class="w"><div class="scfv-card rv"><div><p class="eb">Inscrições Abertas!</p><h2>Inscrições para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV</h2>
<p>Nossas Inscrições para o SCFV - Serviço de Convivência e Fortalecimento de Vínculos - Paulo Henrique de Andrade estão abertas até o dia <span data-cfg="prazoInscricao">30/09/2026</span> com Inscrições Online para o período Matutino e Vespertino. Os requisitos mínimos são ter entre 15 a 17 anos de idade e estar matriculado no ensino público.</p>
<div class="acts"><a class="btn" href="/scfv#inscricao">Inscreva-se agora →</a><a class="btn outline" href="/scfv">Saiba mais</a></div></div>
<div class="facts"><div><b>Prazo</b><span data-cfg="prazoInscricao">30/09/2026</span></div><div><b>Períodos</b><span>Matutino e Vespertino</span></div><div><b>Requisitos</b><span>15 a 17 anos · ensino público</span></div></div></div></div></section>
'''
home+=sec('bg-mint','<div class="head"><p class="eb rv">Oportunidades</p><h2 class="t rv">Vagas de Jovem Aprendiz abertas</h2><p class="lead rv">Confira as vagas de jovem aprendiz anunciadas pelas empresas parceiras do CAMP Goiânia.</p></div><div class="g3" id="vagas-list" data-limit="3"></div><p style="margin-top:32px"><a class="btn" href="/vagas-jovem-aprendiz">Ver todas as vagas →</a></p>','id="vagas"')
home+=sec('bg-lav','<div class="head tc"><p class="eb rv">Círculo de Apoio à Aprendizagem Profissional</p><h2 class="t rv">53 anos trabalhando pela juventude</h2></div><div class="g3">'+cards(HIST3)+'</div><p class="tc rv" style="margin-top:36px"><a class="btn outline" href="/historia">Conheça mais sobre o CAMP →</a></p>')
home+=sec('','<div class="head tc"><p class="eb rv">Pilares</p><h2 class="t rv">Fundamentais</h2></div><div class="g3">'+cards(PILARES)+'</div>')
home+=f'''<section class="sec bg-soft"><div class="w split"><div class="rv"><p class="eb">Alianças que Geram Oportunidades</p><h2 class="t">Redes de Transformação</h2><p class="lead">No CAMP Goiânia, impulsionamos o futuro por meio do trabalho conjunto. Unimos forças com organizações e empresas comprometidas com a formação profissional e o protagonismo juvenil, expandindo caminhos e transformando realidades no mercado e na sociedade.</p><a class="btn" href="/contato#parceria">Seja também um parceiro</a></div>{img('p2','Jovens participando de atividade do CAMP Goiânia')}</div></section>
<section class="sec bg-acc cv" id="curriculo"><div class="w"><div class="cvcard rv"><div><h3>Com dificuldades de fazer seu currículo?</h3><p>Use a ferramenta gratuita do CAMP Goiânia para criar seu currículo de jovem aprendiz em poucos minutos e aumentar suas chances no mercado de trabalho.</p></div><a class="btn" href="/criar-curriculo">Criar currículo →</a></div></div></section>
<section class="sec" id="doacao"><div class="w pix"><div class="rv"><p class="eb">Faça uma doação</p><h2 class="t">Nos ajude a crescer!</h2><p class="lead">Sua contribuição sustenta os programas de aprendizagem, convivência e oficinas do CAMP Goiânia.</p></div>
<div class="pixcard rv"><img src="/assets/pix-qr.svg" alt="QR Code Pix do CAMP Goiânia" width="220" height="220" loading="lazy"><div class="lab">Chave Pix (CNPJ)</div><div class="key">01.283.274/0001-06</div><p style="font-size:13px">CAMP Goiânia</p><button class="btn" data-copy="01.283.274/0001-06">Copiar chave Pix</button></div></div></section>
'''
page('inicio','/inicio','Jovem Aprendiz em Goiânia: Seja Aprendiz ou Contrate | CAMP','Quer ser jovem aprendiz ou contratar jovem aprendiz em Goiânia? O CAMP oferece formação, vagas, currículo grátis e apoio às empresas há 53 anos.',home,'home',
 [{"@context":"https://schema.org","@type":"WebSite","name":"CAMP Goiânia","url":SITE+"/inicio","inLanguage":"pt-BR"}])
# ================= HISTÓRIA =================
h=phero([('Início','/inicio'),('História','/historia')],'53 anos trabalhando pela juventude','Círculo de Apoio à Aprendizagem Profissional de Goiânia: pioneiros no primeiro emprego com dignidade em Goiânia.')
h+=sec('',f'<div class="split"><div class="rv"><p class="eb">Nossa história</p><h2 class="t">Pioneiros no primeiro emprego com dignidade</h2><p class="lead">Fundado em 1º de junho de 1973 como Círculo de Amigos do Menor Patrulheiro, fomos pioneiros na capital goiana ao abrir as portas do primeiro emprego com dignidade para centenas de jovens.</p><a class="btn" href="/jovem-aprendiz">Conheça o programa Jovem Aprendiz</a></div>{img("p4","Jovens aprendizes do CAMP Goiânia")}</div>')
h+='<section class="stats"><div class="w g4"><div class="rv" data-to="50" data-p="+" data-s=" mil"><b>+50 mil</b></div></div></section>'
h=h.replace('<div class="rv" data-to="50" data-p="+" data-s=" mil"><b>+50 mil</b></div>',
 ''.join(f'<div><b class="rv" data-to="{n}" data-p="{p}" data-s="{s}">{p}{n}{s}</b><span>{l}</span></div>' for n,p,s,l in [(50,'+',' mil','Famílias atendidas em vulnerabilidade'),(500,'+','','Aprendizes contratados'),(5,'+',' mil','Atendimentos do Serviço Social'),(53,'','','Anos de história')]))
h+=sec('bg-lav','<div class="g3">'+cards(HIST3[1:]+[(NET,'c4','Parcerias','Articulação constante com a comunidade e o setor privado para fortalecer ações comunitárias duradouras.')])+'</div>')
h+=sec('','<div class="head tc"><p class="eb">Pilares</p><h2 class="t">Fundamentais</h2></div><div class="g3">'+cards(PILARES)+'</div>')
page('historia','/historia','História do CAMP Goiânia: 53 anos de Jovem Aprendiz','Conheça a história do CAMP Goiânia, fundado em 1973 como Círculo de Amigos do Menor Patrulheiro, pioneiro em Goiânia no primeiro emprego e na aprendizagem profissional.',h,'hist',[bc(('Início','/inicio'),('História','/historia'))])
# ================= JOVEM APRENDIZ =================
j=phero([('Início','/inicio'),('Jovem Aprendiz','/jovem-aprendiz')],'Como ser Jovem Aprendiz em Goiânia','Formação teórica e prática para o primeiro emprego, nos termos da Lei da Aprendizagem (Lei nº 10.097/00).','<div class="acts"><a class="btn" href="/vagas-jovem-aprendiz">Ver vagas de jovem aprendiz →</a><a class="btn outline" href="/criar-curriculo">Criar currículo grátis</a></div>')
j+=sec('',f'''<div class="split"><div class="rv"><p class="eb">Programa Jovem Aprendiz</p><h2 class="t">Seu primeiro emprego com formação</h2><p class="lead">Pioneiro na capital, o CAMP Goiânia capacita e insere jovens como aprendizes administrativos, aliando teoria e prática nos termos da Lei da Aprendizagem (Lei nº 10.097/00).</p>
<ul class="list"><li>Formação teórica e prática para o primeiro emprego</li><li>Para jovens a partir de 14 anos e menores de 24</li><li>Empresas parceiras em Goiânia</li></ul>
<div class="acts" style="margin-top:26px"><a class="btn" href="/vagas-jovem-aprendiz">Ver vagas abertas →</a><a class="btn outline" href="/criar-curriculo">Criar currículo grátis</a></div></div>{img("p1","Jovens aprendizes estudando em grupo no CAMP Goiânia",False)}</div>''')
j+=sec('bg-soft','<div class="prose"><p class="eb">Passo a passo</p><h2 class="t">Como se tornar jovem aprendiz</h2><ol class="steps"><li><span><b>Crie seu currículo.</b> Use a <a href="/criar-curriculo"><b>ferramenta gratuita de currículo</b></a> do CAMP e gere um PDF em poucos minutos.</span></li><li><span><b>Acompanhe as vagas.</b> Veja as <a href="/vagas-jovem-aprendiz"><b>vagas de jovem aprendiz</b></a> divulgadas pelas empresas parceiras e candidate-se.</span></li><li><span><b>Fale com o CAMP.</b> Tire dúvidas pelo <a data-wa="Geral" data-msg="Olá! Quero ser jovem aprendiz. Pode me orientar?" href="https://wa.me/5562982177536"><b>WhatsApp</b></a> ou na sede, no Setor Central, em Goiânia.</span></li></ol></div>')
j+=sec('','<div class="head tc"><p class="eb">Dúvidas frequentes</p><h2 class="t">Perguntas sobre ser jovem aprendiz</h2></div>'+faq(FAQ_JA)+'<p class="note tc">Informações de caráter geral, conforme a Lei da Aprendizagem. Em caso de dúvida, fale com o CAMP.</p>')
j+=f'<section class="cta-band"><div class="w"><h2>Pronto para começar sua carreira?</h2><p>Crie seu currículo grátis e acompanhe as vagas de jovem aprendiz em Goiânia.</p><a class="btn" href="/criar-curriculo">Criar currículo grátis →</a></div></section>'
page('jovem-aprendiz','/jovem-aprendiz','Como ser Jovem Aprendiz em Goiânia | Programa CAMP','Quer ser jovem aprendiz em Goiânia? Veja quem pode participar, como se candidatar às vagas e tire dúvidas sobre o contrato de aprendizagem com o CAMP Goiânia.',j,'prog',[bc(('Início','/inicio'),('Jovem Aprendiz','/jovem-aprendiz')),faq_ld(FAQ_JA)])
# ================= CONTRATAR =================
BEN=[(SHD,'c1','Cumpra a cota legal','Empresas de médio e grande porte devem contratar aprendizes entre 5% e 15% das funções que exigem formação profissional (CLT, art. 429).'),
(CASE,'c4','FGTS reduzido','A alíquota de FGTS do contrato de aprendizagem é de 2%, menor que a dos demais contratos.'),
(DOC,'c3','Contrato com prazo definido','Duração de até 2 anos, com encerramento previsto, sem aviso prévio ou multa de 40% do FGTS ao término do prazo.'),
(BARS,'c5','Formação sob medida','O jovem aprende a teoria e pratica na rotina da sua empresa, desenvolvendo as habilidades que o seu negócio precisa.'),
(STAR,'c2','Renovação de talentos','Uma porta para identificar novos talentos e, se fizer sentido, efetivar quem se destaca.'),
(PPL,'c1','Responsabilidade social','Impacto direto em jovens e famílias de Goiânia, fortalecendo a imagem da sua empresa na comunidade.')]
c=phero([('Início','/inicio'),('Contratar Jovem Aprendiz','/contratar-jovem-aprendiz')],'Contratar jovem aprendiz em Goiânia: benefícios e cota','Cumpra a Lei da Aprendizagem, forme novos talentos e gere impacto social com o apoio do CAMP Goiânia.','<div class="acts"><a class="btn" data-wa="Vendas" data-msg="'+MSG_HIRE+'" href="https://wa.me/556281970461">'+WA.replace('<svg','<svg width=20 height=20',1)+' Falar no WhatsApp</a><a class="btn outline" href="#cota">Como funciona a cota</a></div>')
c+=sec('','<div class="head tc"><p class="eb rv">Por que contratar</p><h2 class="t rv">Vantagens de contratar jovem aprendiz</h2></div><div class="g3">'+cards(BEN)+'</div><p class="note tc">As informações têm caráter geral e podem variar conforme o porte e a atividade da empresa. Consulte seu setor jurídico ou contábil.</p>')
c+=sec('bg-soft','<div class="prose" id="cota"><p class="eb">Lei da Aprendizagem</p><h2 class="t">Cota de aprendizes: quantos jovens aprendizes contratar?</h2><p>A Lei da Aprendizagem (Lei nº 10.097/2000) e a CLT (art. 429) determinam que empresas de médio e grande porte contratem jovens aprendizes em número equivalente a, no mínimo, 5% e, no máximo, 15% dos trabalhadores cujas funções demandem formação profissional.</p><p>Microempresas e empresas de pequeno porte não são obrigadas a contratar, mas podem aderir ao programa e aproveitar os benefícios. Contratar jovem aprendiz também é uma forma de formar profissionais alinhados à realidade da sua empresa.</p><p>Veja também <a href="/jovem-aprendiz"><b>como funciona o programa Jovem Aprendiz</b></a> e as <a href="/vagas-jovem-aprendiz"><b>vagas já divulgadas</b></a> pelas empresas parceiras do CAMP Goiânia.</p></div>')
c+=sec('','<div class="head tc"><p class="eb">Dúvidas frequentes</p><h2 class="t">Perguntas sobre contratar jovem aprendiz</h2></div>'+faq(FAQ_HIRE))
c+=f'<section class="cta-band"><div class="w"><h2>Vamos conversar sobre a sua vaga de jovem aprendiz?</h2><p>Fale com o time do CAMP pelo WhatsApp e descubra como contratar jovens aprendizes para a sua empresa.</p><a class="btn" data-wa="Vendas" data-msg="{MSG_HIRE}" href="https://wa.me/556281970461?text=Ol%C3%A1!%20Gostaria%20de%20contratar%20jovens%20aprendizes%20atrav%C3%A9s%20do%20CAMP%20Goi%C3%A2nia.">{WA.replace("<svg","<svg width=20 height=20",1)} Falar no WhatsApp</a></div></section>'
page('contratar-jovem-aprendiz','/contratar-jovem-aprendiz','Contratar Jovem Aprendiz em Goiânia: Benefícios e Cota | CAMP','Quer contratar jovem aprendiz em Goiânia? Conheça a cota de 5% a 15%, o FGTS de 2% e os benefícios da Lei da Aprendizagem com o apoio do CAMP.',c,'',[bc(('Início','/inicio'),('Contratar Jovem Aprendiz','/contratar-jovem-aprendiz')),faq_ld(FAQ_HIRE)])
# ================= VAGAS =================
v=phero([('Início','/inicio'),('Vagas de Jovem Aprendiz','/vagas-jovem-aprendiz')],'Vagas de Jovem Aprendiz em Goiânia','Confira as vagas de jovem aprendiz anunciadas pelas empresas parceiras do CAMP Goiânia.')
v+=sec('bg-mint','<div class="g3" id="vagas-list"></div><p class="note">Ainda não tem currículo? <a href="/criar-curriculo"><b>Crie o seu gratuitamente</b></a>. Quer entender o programa? Veja <a href="/jovem-aprendiz"><b>como ser jovem aprendiz</b></a>.</p>')
v+=sec('','<div class="prose"><h2>Como se candidatar a uma vaga de jovem aprendiz</h2><ol class="steps"><li><span>Crie seu currículo grátis na página <a href="/criar-curriculo"><b>Criar currículo</b></a>.</span></li><li><span>Escolha a vaga e clique em <b>Candidatar-se</b>.</span></li><li><span>Tire dúvidas com o CAMP pelo <a data-wa="Geral" data-msg="Olá! Tenho dúvidas sobre as vagas de jovem aprendiz." href="https://wa.me/5562982177536"><b>WhatsApp</b></a>.</span></li></ol></div>')
page('vagas-jovem-aprendiz','/vagas-jovem-aprendiz','Vagas de Jovem Aprendiz em Goiânia | CAMP Goiânia','Veja as vagas de jovem aprendiz abertas em Goiânia, divulgadas por empresas parceiras do CAMP. Crie seu currículo grátis e candidate-se.',v,'',[bc(('Início','/inicio'),('Vagas de Jovem Aprendiz','/vagas-jovem-aprendiz'))])
# ================= SCFV =================
def facts(): return '<div class="facts"><div><b>Prazo</b><span data-cfg="prazoInscricao">30/09/2026</span></div><div><b>Períodos</b><span>Matutino e Vespertino</span></div><div><b>Requisitos</b><span>15 a 17 anos · ensino público</span></div></div>'
s=phero([('Início','/inicio'),('SCFV','/scfv')],'Serviço de Convivência e Fortalecimento de Vínculos','Curso Gratuito de Inserção ao Mundo do Trabalho para jovens de 15 a 17 anos em Goiânia.')
s+=sec('',f'''<div class="split"><div class="rv"><p class="eb">Curso gratuito</p><h2 class="t">Inserção ao Mundo do Trabalho</h2><p class="lead">O SCFV Paulo Henrique de Andrade oferece o Curso Gratuito de Inserção ao Mundo do Trabalho para adolescentes de 15 a 17 anos matriculados no ensino público.</p>
<ul class="list"><li>Para adolescentes de 15 a 17 anos</li><li>Estar matriculado no ensino público</li><li>Períodos Matutino e Vespertino</li><li>Inscrições online</li></ul><div class="acts" style="margin-top:26px"><a class="btn" href="#inscricao">Inscreva-se agora →</a><a class="btn outline" href="/jovem-aprendiz">Conheça o Jovem Aprendiz</a></div></div>{img("p4","Adolescentes do curso gratuito do CAMP Goiânia",False)}</div>''')
s+=f'''<section class="sec bg-acc" id="inscricao"><div class="w"><div class="scfv-card rv"><div><p class="eb">Inscrições Abertas!</p><h2>Inscrições para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV</h2><p>Nossas Inscrições para o SCFV - Serviço de Convivência e Fortalecimento de Vínculos - Paulo Henrique de Andrade estão abertas até o dia <span data-cfg="prazoInscricao">30/09/2026</span> com Inscrições Online para o período Matutino e Vespertino. Os requisitos mínimos são ter entre 15 a 17 anos de idade e estar matriculado no ensino público.</p><div class="acts"><a class="btn" data-inscricao href="#">Inscreva-se agora →</a></div></div>{facts()}</div></div></section>'''
page('scfv','/scfv','Curso Gratuito para Jovens de 15 a 17 Anos em Goiânia | SCFV','Inscrições abertas para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV, no CAMP Goiânia: jovens de 15 a 17 anos do ensino público.',s,'prog',[bc(('Início','/inicio'),('SCFV','/scfv'))])
# ================= MELHOR IDADE =================
m=phero([('Início','/inicio'),('Melhor Idade','/melhor-idade')],'Melhor Idade: iniciativas para a Terceira Idade','Oficinas práticas, autonomia e bem-estar para a pessoa idosa em Goiânia.')
m+=sec('',f'''<div class="split"><div class="rv"><p class="eb">Programa</p><h2 class="t">Qualidade de vida e aprendizado contínuo</h2><p class="lead">Estimulamos a autonomia e o bem-estar dos idosos por meio de oficinas práticas, como informática e culinária, focando em qualidade de vida e contínuo aprendizado.</p>
<ul class="list"><li>Oficinas práticas de informática e culinária</li><li>Foco em qualidade de vida e autonomia</li><li>Aprendizado contínuo</li></ul><div class="acts" style="margin-top:26px"><a class="btn" data-wa="Geral" data-msg="Olá! Gostaria de saber mais sobre as iniciativas para a Terceira Idade do CAMP." href="https://wa.me/5562982177536">Fale com o CAMP →</a></div></div>{img("p3","Participante das oficinas da Melhor Idade do CAMP Goiânia",False)}</div>''')
page('melhor-idade','/melhor-idade','Melhor Idade: Oficinas para a Terceira Idade em Goiânia | CAMP','Oficinas de informática e culinária e ações de bem-estar para a pessoa idosa no CAMP Goiânia. Autonomia, convivência e aprendizado contínuo.',m,'prog',[bc(('Início','/inicio'),('Melhor Idade','/melhor-idade'))])
# ================= CONTATO =================
MAPS='https://www.google.com/maps/search/?api=1&query=R.+57+Paulo+Henrique+de+Andrade+47+Setor+Central+Goi%C3%A2nia'
k=phero([('Início','/inicio'),('Contato','/contato')],'Fale com o CAMP Goiânia','Jovem aprendiz, empresas, famílias e parceiros: estamos prontos para atender você em Goiânia.')
k+=sec('',f'''<div class="g3"><div class="card rv"><div class="ic c3">{PH}</div><h3>Telefone</h3><p style="margin-bottom:16px"><span data-cfg="telefone">(62) 3225-2331</span></p><a class="btn outline" data-tel href="tel:+556232252331">Ligar agora</a></div>
<div class="card rv"><div class="ic c5">{WA}</div><h3>WhatsApp</h3><p style="margin-bottom:16px">(62) 9 8217-7536</p><a class="btn outline" data-wa="Geral" data-msg="Olá! Gostaria de falar com o CAMP Goiânia." href="https://wa.me/5562982177536">Chamar no WhatsApp</a></div>
<div class="card rv"><div class="ic c1">{PIN}</div><h3>Endereço</h3><p style="margin-bottom:16px">R. 57, Paulo Henrique de Andrade, 47<br>St. Central, Goiânia, GO, 74045-060</p><a class="btn outline" href="{MAPS}" target="_blank" rel="noopener">Abrir no Maps</a></div></div>
<div class="card rv" id="parceria" style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap"><div><h3>Quer ser parceiro do CAMP?</h3><p>Empresas e instituições comprometidas com a formação profissional e o protagonismo juvenil.</p></div><a class="btn" data-wa="Vendas" data-msg="Olá! Gostaria de ser parceiro do CAMP Goiânia." href="https://wa.me/556281970461">Seja também um parceiro</a></div><p class="note">CNPJ 01.283.274/0001-06</p>''')
page('contato','/contato','Contato CAMP Goiânia: Telefone, WhatsApp e Endereço','Fale com o CAMP Goiânia sobre jovem aprendiz, vagas, cursos gratuitos e parcerias. Telefone, WhatsApp e endereço no Setor Central, Goiânia.',k,'cont',[bc(('Início','/inicio'),('Contato','/contato'))])
# ================= 404 =================
page('404','/404','Página não encontrada | CAMP Goiânia','Página não encontrada.',sec('tc','<h1 class="t big">Página não encontrada</h1><p class="lead">O endereço que você acessou não existe. Veja as páginas principais:</p><div class="acts" style="margin-top:24px"><a class="btn" href="/inicio">Ir para o início</a><a class="btn outline" href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</a></div>'),'')
# ================= CURRÍCULO (ferramenta Tailwind) =================
src=open(os.path.join(ROOT,'tools','curriculo.src.html'),encoding='utf-8').read()
src=re.sub(r'<title>.*?</title>',f'<title>Criar Currículo Jovem Aprendiz Grátis | CAMP Goiânia</title><meta name="description" content="Crie seu currículo grátis em PDF para concorrer a vagas de jovem aprendiz em Goiânia. Ferramenta gratuita do CAMP Goiânia."><link rel="canonical" href="{SITE}/criar-curriculo"><meta name="robots" content="index,follow"><meta property="og:title" content="Criar Currículo Jovem Aprendiz Grátis | CAMP Goiânia"><meta property="og:description" content="Gere seu currículo em PDF e concorra às vagas de jovem aprendiz em Goiânia."><meta property="og:image" content="{SITE}/assets/og.jpg"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><link rel="icon" href="/assets/logo.svg" type="image/svg+xml">',src,1,flags=re.S)
src=src.replace('<link rel="stylesheet" href="assets/nav.css">','<link rel="stylesheet" href="/assets/style.css">'+ld(ORG,bc(('Início','/inicio'),('Criar currículo','/criar-curriculo'))))
src=src.replace('<div id="site-nav"></div>',nav(''),1).replace('<script src="assets/site.js"></script>',footer()+'\n<script src="/assets/site.js" defer></script>')
src=src.replace('<body class="bg-gray-100 min-h-screen">','<body class="bg-gray-100 min-h-screen">',1)
open(os.path.join(PUB,'criar-curriculo.html'),'w',encoding='utf-8').write(src); PAGES.append(('/criar-curriculo',TODAY))
# ================= robots / sitemap =================
pri={'/inicio':'1.0','/jovem-aprendiz':'0.9','/contratar-jovem-aprendiz':'0.9','/vagas-jovem-aprendiz':'0.9'}
open(os.path.join(PUB,'sitemap.xml'),'w',encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{SITE}{p}</loc><lastmod>{d}</lastmod><priority>{pri.get(p,"0.6")}</priority></url>\n' for p,d in PAGES)+'</urlset>\n')
open(os.path.join(PUB,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: {SITE}/sitemap.xml\n')
for old in ('index.html','contrate-um-aprendiz.html','vagas.html','curriculo.html'):
    p=os.path.join(PUB,old)
    if os.path.exists(p): os.remove(p)
print('páginas geradas:',len(PAGES))
