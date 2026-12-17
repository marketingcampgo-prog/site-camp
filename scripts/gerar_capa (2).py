#!/usr/bin/env python3
"""Gera a capa (1200x630 PNG) de uma vaga de jovem aprendiz do CAMP Goiânia.

Uso:
  python3 scripts/gerar_capa.py --titulo "Jovem Aprendiz Administrativo" --empresa "Empresa X" \
      --area Administrativo --local "Goiânia, GO" --carga "4h/dia · Seg a Sex" --saida capa.png

Requer: Pillow (pip install pillow). Fontes em scripts/fonts (licença OFL).
"""
import argparse
import os
import sys
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
W, H = 1200, 630
AZUL, VINHO, PESSEGO = (34, 77, 99), (27, 66, 88), (207, 226, 236)


def fonte(nome, tam):
    return ImageFont.truetype(os.path.join(AQUI, "fonts", nome), tam)


def quebrar(draw, texto, fnt, largura, max_linhas):
    palavras, linhas, atual = texto.split(), [], ""
    for p in palavras:
        teste = (atual + " " + p).strip()
        if draw.textlength(teste, font=fnt) <= largura:
            atual = teste
        else:
            if atual:
                linhas.append(atual)
            atual = p
    if atual:
        linhas.append(atual)
    if len(linhas) > max_linhas:
        linhas = linhas[:max_linhas]
        while draw.textlength(linhas[-1] + "…", font=fnt) > largura and len(linhas[-1]) > 1:
            linhas[-1] = linhas[-1][:-1]
        linhas[-1] = linhas[-1].rstrip() + "…"
    return linhas


def chip(draw, x, y, texto, fnt):
    larg = draw.textlength(texto, font=fnt) + 44
    draw.rounded_rectangle((x, y, x + larg, y + 52), radius=26, fill=(58, 104, 128), outline=(120, 160, 180), width=2)
    draw.text((x + 22, y + 12), texto, font=fnt, fill="white")
    return x + larg + 14


def gerar(titulo, empresa, area, local, carga, saida):
    img = Image.new("RGB", (W, H), AZUL)
    cam = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(cam)
    # formas suaves de fundo (sem degradê)
    d.ellipse((760, -220, 1380, 400), fill=(255, 255, 255, 14))
    d.ellipse((900, 330, 1400, 830), fill=(255, 229, 214, 22))
    d.rectangle((0, 0, 16, H), fill=VINHO + (255,))
    img = Image.alpha_composite(img.convert("RGBA"), cam)
    d = ImageDraw.Draw(img)

    # logo
    logo_path = os.path.join(RAIZ, "public", "assets", "logo-branco.png")
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert("RGBA")
        alt = 64
        logo = logo.resize((int(logo.width * alt / logo.height), alt), Image.LANCZOS)
        img.alpha_composite(logo, (64, 52))

    f_tag, f_tit, f_emp, f_chip = fonte("OpenSans_600SemiBold.ttf", 26), fonte("Quicksand_700Bold.ttf", 76), fonte("OpenSans_600SemiBold.ttf", 34), fonte("OpenSans_600SemiBold.ttf", 25)
    d.text((64, 160), "VAGA DE JOVEM APRENDIZ", font=f_tag, fill=PESSEGO, spacing=4)
    y = 206
    for linha in quebrar(d, titulo, f_tit, 1000, 3 if len(titulo) > 28 else 2):
        d.text((64, y), linha, font=f_tit, fill="white")
        y += 88
    d.text((64, y + 8), empresa, font=f_emp, fill=(214, 227, 234))

    x = 64
    for t in [area, local, carga]:
        if t:
            x = chip(d, x, H - 112, t, f_chip)
    d.text((W - 64, H - 100), "campgo.org.br", font=f_chip, fill=PESSEGO, anchor="ra")
    img.convert("RGB").save(saida, "PNG")


def main():
    ap = argparse.ArgumentParser()
    for a in ("titulo", "empresa", "area", "local", "carga"):
        ap.add_argument("--" + a, default="")
    ap.add_argument("--saida", required=True)
    a = ap.parse_args()
    if not a.titulo.strip():
        sys.exit("Informe --titulo")
    gerar(a.titulo.strip(), a.empresa.strip(), a.area.strip(), a.local.strip(), a.carga.strip(), a.saida)
    print(a.saida)


if __name__ == "__main__":
    main()
