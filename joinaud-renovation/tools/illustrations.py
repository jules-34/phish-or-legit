"""Génère les images d'illustration avant/après (SVG) de la section Réalisations.
Ce sont des dessins fictifs, à remplacer par les vraies photos de chantier."""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "site/assets/img/realisations"
W, H = 800, 600
VP = (400, 270)  # point de fuite


def svg(body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'<defs>{defs}</defs>{body}</svg>')


def poly(pts, fill, extra=""):
    return f'<polygon points="{" ".join(f"{x},{y}" for x, y in pts)}" fill="{fill}" {extra}/>'


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


# Pièce en perspective : mur du fond, sol, plafond, murs latéraux
BW = [(190, 120), (610, 120), (610, 420), (190, 420)]
FLOOR = [(0, 600), (800, 600), (610, 420), (190, 420)]
CEIL = [(0, 0), (800, 0), (610, 120), (190, 120)]
LWALL = [(0, 0), (190, 120), (190, 420), (0, 600)]
RWALL = [(800, 0), (610, 120), (610, 420), (800, 600)]


def room(back, floor, ceil, left, right, defs=""):
    return poly(ceil, ceil_fill(ceil)) if False else (
        poly(CEIL, ceil) + poly(LWALL, left) + poly(RWALL, right) + poly(FLOOR, floor) + poly(BW, back))


def ceil_fill(_):
    return "#fff"


def floor_planks(color, n=14):
    """Lames de parquet : lignes qui convergent vers le point de fuite."""
    out = []
    for i in range(1, n):
        x = i * W / n
        bx = 190 + (610 - 190) * i / n
        out.append(f'<line x1="{x:.1f}" y1="600" x2="{bx:.1f}" y2="420" stroke="{color}" stroke-width="1.4"/>')
    # joints transversaux
    for k, y in enumerate([440, 466, 500, 545]):
        t = (y - 420) / 180
        x0, x1 = 190 - 190 * t, 610 + 190 * t
        for i in range(n):
            if (i + k) % 3 == 0:
                xa = x0 + (x1 - x0) * i / n
                xb = x0 + (x1 - x0) * (i + 1) / n
                out.append(f'<line x1="{xa:.1f}" y1="{y}" x2="{xb:.1f}" y2="{y}" stroke="{color}" stroke-width="1.2"/>')
    return "".join(out)


def window(x, y, w, h, glass, frame, panes=True):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{frame}" rx="3"/>'
    s += f'<rect x="{x+8}" y="{y+8}" width="{w-16}" height="{h-16}" fill="{glass}"/>'
    if panes:
        s += f'<rect x="{x+w/2-3}" y="{y+8}" width="6" height="{h-16}" fill="{frame}"/>'
        s += f'<rect x="{x+8}" y="{y+h/2-3}" width="{w-16}" height="6" fill="{frame}"/>'
    s += f'<rect x="{x-8}" y="{y+h}" width="{w+16}" height="8" fill="{frame}" rx="2"/>'
    return s


GRAD = """
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff"/><stop offset="1" stop-color="#eef8ff"/></linearGradient>
<linearGradient id="skyDim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb3c2"/><stop offset="1" stop-color="#cfd8de"/></linearGradient>
<radialGradient id="light" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="gloom" cx=".5" cy=".4" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
<linearGradient id="oak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6b88d"/><stop offset="1" stop-color="#c49a66"/></linearGradient>
<linearGradient id="concrete" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a39f98"/><stop offset="1" stop-color="#8a857e"/></linearGradient>
<pattern id="wallpaper" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#c9b27c"/><path d="M14 4c4 4 4 8 0 10c-4-2-4-6 0-10zM0 18c4 4 4 8 0 10M28 18c-4 4-4 8 0 10" fill="#b0955a"/></pattern>
<pattern id="wallpaperL" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="skewY(32)"><rect width="20" height="20" fill="#b9a26c"/><path d="M10 3c3 3 3 6 0 8c-3-2-3-5 0-8z" fill="#9f8550"/></pattern>
<pattern id="wallpaperR" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="skewY(-32)"><rect width="20" height="20" fill="#b9a26c"/><path d="M10 3c3 3 3 6 0 8c-3-2-3-5 0-8z" fill="#9f8550"/></pattern>
<pattern id="oldtile" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#d9c7a0"/><rect width="30" height="30" fill="none" stroke="#b9a57c" stroke-width="2"/></pattern>
<pattern id="newtile" width="70" height="140" patternUnits="userSpaceOnUse"><rect width="70" height="140" fill="#cfd3d6"/><rect width="70" height="140" fill="none" stroke="#bfc4c8" stroke-width="1.5"/></pattern>
<linearGradient id="glassG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f6ff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#cfeaff" stop-opacity=".5"/></linearGradient>
"""


def sofa():
    return ('<ellipse cx="400" cy="512" rx="190" ry="16" fill="#000" opacity=".12"/>'
            '<rect x="240" y="420" width="320" height="70" rx="18" fill="#4b5563"/>'
            '<rect x="225" y="450" width="350" height="58" rx="16" fill="#5b6574"/>'
            '<rect x="215" y="440" width="44" height="70" rx="14" fill="#4b5563"/>'
            '<rect x="541" y="440" width="44" height="70" rx="14" fill="#4b5563"/>'
            '<rect x="270" y="432" width="120" height="34" rx="12" fill="#f66706" opacity=".85"/>'
            '<rect x="410" y="432" width="120" height="34" rx="12" fill="#e5e7eb"/>')


def plant(x, y):
    return (f'<ellipse cx="{x}" cy="{y+4}" rx="34" ry="7" fill="#000" opacity=".15"/>'
            f'<path d="M{x-24} {y-46}h48l-6 46h-36z" fill="#efe9df"/>'
            f'<path d="M{x} {y-46}c-30-30-40-70-20-100c10 30 20 50 20 100zM{x} {y-46}c30-34 44-60 30-96c-14 28-24 54-30 96zM{x} {y-46}c-6-40 0-80 10-110c8 40 4 76-10 110z" fill="#4d7c4f"/>')


def spots():
    return "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*0.4}" fill="#fffbe8"/>'
                   f'<ellipse cx="{x}" cy="{y}" rx="{r*2.6}" ry="{r*1.1}" fill="#fff8d6" opacity=".35"/>'
                   for x, y, r in [(250, 50, 9), (400, 72, 8), (550, 50, 9), (320, 98, 6), (480, 98, 6)])


def cracks(color="#6b5a3a"):
    return (f'<path d="M260 140l14 30-8 22 16 34-6 20" fill="none" stroke="{color}" stroke-width="2"/>'
            f'<path d="M560 300l-18 26 6 18-14 30" fill="none" stroke="{color}" stroke-width="2"/>')


def debris():
    s = ""
    import random
    rnd = random.Random(7)
    for _ in range(26):
        x, y = rnd.uniform(60, 740), rnd.uniform(440, 590)
        r = rnd.uniform(3, 10) * (y - 380) / 200
        s += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r*1.6:.1f}" ry="{r:.1f}" fill="{rnd.choice(["#77716a", "#bdb6aa", "#5e5a55"])}"/>'
    return s


# ---------------------------------------------------------------- Salon
def salon_avant():
    b = room("url(#wallpaper)", "url(#concrete)", "#d8d2c4", "url(#wallpaperL)", "url(#wallpaperR)")
    # papier peint arraché, plâtre à nu
    b += '<path d="M200 300c40-20 70 10 110-10s50 30 80 20l-10 110H200z" fill="#cfc8bb"/>'
    b += '<path d="M480 150c30 10 60-10 120 5v90c-40-10-70 20-120 0z" fill="#d4cdbf"/>'
    b += '<path d="M40 200l90 40-10 120-80 60z" fill="#c8c1b3"/>'
    b += window(330, 170, 140, 150, "url(#skyDim)", "#8b7355")
    b += cracks()
    # fils électriques qui pendent
    b += '<path d="M400 108c0 40 10 60-4 90" stroke="#222" stroke-width="3" fill="none"/><circle cx="396" cy="204" r="9" fill="#f3e9b5"/>'
    b += '<path d="M620 250c-20 30 10 50-10 90M640 260c10 40-20 60 0 100" stroke="#333" stroke-width="2.5" fill="none"/>'
    b += '<rect x="606" y="238" width="22" height="26" fill="#ddd6c6" stroke="#666"/>'
    b += debris()
    # escabeau
    b += '<path d="M150 560l40-210 40 210M162 500h56M172 445h36M181 395h20" stroke="#9aa3ab" stroke-width="7" fill="none" stroke-linecap="round"/>'
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#gloom)"/>'
    return svg(b, GRAD)


def salon_apres():
    b = room("#f4f1ec", "url(#oak)", "#fbfaf8", "#ebe7e0", "#e6e1d9")
    b += floor_planks("#b48a57")
    b += '<polygon points="190,420 610,420 610,414 190,414" fill="#ddd7cd"/>'  # plinthe
    b += window(320, 160, 160, 170, "url(#sky)", "#ffffff")
    b += '<path d="M330 330l-120 270h380l-110-270z" fill="#fff" opacity=".18"/>'  # lumière au sol
    b += spots()
    b += '<rect x="626" y="300" width="20" height="26" rx="3" fill="#fff" stroke="#d6d1c8"/>'  # prise
    b += poly([(56, 176), (144, 198), (144, 312), (56, 326)], "#ffffff", 'stroke="#d6d1c8" stroke-width="2"')
    b += poly([(66, 190), (134, 207), (134, 300), (66, 312)], "#f66706")
    b += '<path d="M66 290l30-40 20 22 18-30v58l-68 12z" fill="#1f1f1f" opacity=".85"/>'
    b += '<ellipse cx="400" cy="540" rx="250" ry="40" fill="#e9e2d6"/>'  # tapis
    b += sofa() + plant(680, 520)
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#light)"/>'
    return svg(b, GRAD)


# ---------------------------------------------------------- Salle de bain
def sdb_avant():
    b = room("#d8cdb5", "#9c8f7a", "#d4cfc4", "#c9bfa8", "#c4b9a1")
    b += '<rect x="190" y="230" width="420" height="190" fill="url(#oldtile)"/>'
    b += '<polygon points="0,260 190,230 190,420 0,600" fill="url(#oldtile)" opacity=".85"/>'
    b += '<polygon points="800,260 610,230 610,420 800,600" fill="url(#oldtile)" opacity=".8"/>'
    # carreaux cassés et joints sales
    b += '<path d="M300 260h30v30h-30zM450 320h30v30h-30z" fill="#8f826b"/><path d="M520 240l12 22-8 18" stroke="#6d6250" stroke-width="2" fill="none"/>'
    b += window(350, 135, 100, 80, "url(#skyDim)", "#9a8b70")
    # baignoire rose
    b += '<ellipse cx="400" cy="470" rx="230" ry="14" fill="#000" opacity=".15"/>'
    b += '<path d="M200 380h400v30c0 40-30 60-70 60H270c-40 0-70-20-70-60z" fill="#e8b4b8"/>'
    b += '<rect x="190" y="370" width="420" height="16" rx="8" fill="#f1c6c9"/>'
    b += '<path d="M560 330v-30h20" stroke="#9aa0a6" stroke-width="6" fill="none"/>'
    # lavabo + tuyaux apparents
    b += '<path d="M650 330h90l-10 40h-70z" fill="#f2efe6"/><rect x="688" y="370" width="10" height="120" fill="#e9e4d8"/>'
    b += '<path d="M700 490v60M720 440c0 30 30 40 30 120" stroke="#8a8f94" stroke-width="7" fill="none"/>'
    b += '<path d="M60 300v260" stroke="#8a8f94" stroke-width="8"/><path d="M60 330h40" stroke="#8a8f94" stroke-width="8"/>'
    b += '<ellipse cx="420" cy="430" rx="40" ry="10" fill="#7d6f55" opacity=".35"/>'
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#gloom)"/>'
    return svg(b, GRAD)


def sdb_apres():
    b = room("url(#newtile)", "#bcc1c5", "#fafafa", "#e3e6e8", "#dde0e3")
    b += '<polygon points="0,0 190,120 190,420 0,600" fill="url(#newtile)" opacity=".55"/>'
    b += floor_planks("#aab0b5", 8)
    b += window(350, 130, 100, 80, "url(#sky)", "#ffffff", panes=False)
    # douche à l'italienne : receveur, paroi vitrée, colonne
    b += '<polygon points="190,420 400,420 330,500 60,500" fill="#9ea5ab"/>'
    b += '<rect x="250" y="150" width="8" height="200" fill="#2b2b2b"/><path d="M254 150h50" stroke="#2b2b2b" stroke-width="8"/><ellipse cx="306" cy="156" rx="26" ry="7" fill="#2b2b2b"/>'
    b += '<path d="M392 140v290l-60 80V200z" fill="url(#glassG)" stroke="#2b2b2b" stroke-width="3"/>'
    # meuble vasque suspendu + miroir + LED
    b += '<rect x="470" y="190" width="120" height="110" rx="10" fill="#e9f3f8" stroke="#cfd6db" stroke-width="3"/>'
    b += '<rect x="474" y="304" width="112" height="6" fill="#fff6d8" opacity=".9"/>'
    b += '<ellipse cx="530" cy="430" rx="80" ry="8" fill="#000" opacity=".1"/>'
    b += '<rect x="450" y="320" width="160" height="20" rx="4" fill="#b98b5b"/>'
    b += '<rect x="455" y="340" width="150" height="60" rx="4" fill="#ffffff"/><path d="M530 345v50" stroke="#e5e5e5" stroke-width="2"/>'
    b += '<ellipse cx="530" cy="318" rx="44" ry="7" fill="#fff"/><path d="M530 300v-16h14" stroke="#2b2b2b" stroke-width="4" fill="none"/>'
    b += plant(700, 540)
    b += spots()
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#light)"/>'
    return svg(b, GRAD)


# -------------------------------------------------------------- Combles
GABLE = [(260, 430), (260, 380), (400, 130), (540, 380), (540, 430)]
LSLOPE = [(400, 130), (400, 0), (0, 0), (0, 566), (260, 380)]
RSLOPE = [(400, 130), (400, 0), (800, 0), (800, 566), (540, 380)]
LKNEE = [(260, 380), (0, 566), (0, 600), (101, 600), (260, 430)]
RKNEE = [(540, 380), (800, 566), (800, 600), (699, 600), (540, 430)]
AFLOOR = [(101, 600), (260, 430), (540, 430), (699, 600)]


def attic(gable, lslope, rslope, knee, floor):
    return (poly(LSLOPE, lslope) + poly(RSLOPE, rslope) + poly(LKNEE, knee) + poly(RKNEE, knee)
            + poly(AFLOOR, floor) + poly(GABLE, gable))


def rafters():
    s = ""
    for t in [0.18, 0.4, 0.62, 0.84]:
        # chevrons gauche : de la faîtière vers le bas de pente, avancent vers l'observateur
        a = lerp((400, 130), (400, 0), t)
        b = lerp((260, 380), (0, 566), t)
        s += f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]:.0f}" y2="{b[1]:.0f}" stroke="#7a5532" stroke-width="{10+t*18:.0f}"/>'
        a2 = (800 - a[0], a[1]); b2 = (800 - b[0], b[1])
        s += f'<line x1="{a2[0]}" y1="{a2[1]}" x2="{b2[0]:.0f}" y2="{b2[1]:.0f}" stroke="#6e4c2c" stroke-width="{10+t*18:.0f}"/>'
    s += '<line x1="400" y1="130" x2="400" y2="0" stroke="#5e4026" stroke-width="16"/>'
    return s


def combles_avant():
    b = attic("#8d6b4a", "#b0563a", "#9f4c33", "#7c6248", "#9a7b58")
    # dessous des tuiles
    for i in range(1, 9):
        y0 = 566 * i / 9
        b += f'<line x1="0" y1="{y0:.0f}" x2="{400-140*i/9:.0f}" y2="{130+250*i/9:.0f}" stroke="#7e3a26" stroke-width="2" opacity=".6"/>'
        b += f'<line x1="800" y1="{y0:.0f}" x2="{400+140*i/9:.0f}" y2="{130+250*i/9:.0f}" stroke="#70321f" stroke-width="2" opacity=".6"/>'
    b += rafters()
    # vieille laine affaissée
    b += '<path d="M0 560c40-30 90-10 130-40s60 10 120-30l10 50-160 60H0z" fill="#d8c27a" opacity=".85"/>'
    b += '<path d="M800 560c-40-30-90-10-130-40s-60 10-120-30l-10 50 160 60h100z" fill="#cdb46a" opacity=".8"/>'
    # plancher brut
    for i in range(1, 7):
        b += f'<line x1="{101+598*i/7:.0f}" y1="600" x2="{260+280*i/7:.0f}" y2="430" stroke="#6f5538" stroke-width="2"/>'
    b += '<path d="M400 130v90" stroke="#222" stroke-width="2"/><circle cx="400" cy="226" r="8" fill="#ffe9a6"/>'
    b += '<circle cx="400" cy="226" r="40" fill="#ffe9a6" opacity=".15"/>'
    b += debris()
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#gloom)"/>'
    return svg(b, GRAD)


def combles_apres():
    b = attic("#f7f4ef", "#ebe6de", "#e2dcd2", "#d9d2c6", "url(#oak)")
    b += '<path d="M400 130v-130M260 380L0 566M540 380l260 186M260 430L101 600M540 430l159 170" stroke="#cfc7ba" stroke-width="2"/>'
    b += poly(GABLE, "none", 'stroke="#d6cfc3" stroke-width="2"')
    for i in range(1, 12):
        b += f'<line x1="{101+598*i/12:.0f}" y1="600" x2="{260+280*i/12:.0f}" y2="430" stroke="#b48a57" stroke-width="1.4"/>'
    # fenêtre de toit sur la pente gauche
    b += '<polygon points="120,250 230,200 250,300 140,360" fill="#fff"/><polygon points="132,256 224,214 240,296 148,346" fill="url(#sky)"/>'
    b += '<path d="M140 360l-40 240h240l-80-210z" fill="#fff" opacity=".22"/>'
    # spots dans les rampants
    for x, y in [(300, 120), (500, 120), (220, 260), (580, 260)]:
        b += f'<ellipse cx="{x}" cy="{y}" rx="8" ry="5" fill="#fffbe8"/><ellipse cx="{x}" cy="{y}" rx="22" ry="12" fill="#fff8d6" opacity=".35"/>'
    # lit
    b += '<ellipse cx="400" cy="525" rx="170" ry="14" fill="#000" opacity=".12"/>'
    b += '<rect x="290" y="355" width="220" height="70" rx="8" fill="#c49a66"/>'
    b += '<rect x="250" y="420" width="300" height="90" rx="10" fill="#fff"/>'
    b += '<rect x="250" y="455" width="300" height="55" rx="10" fill="#f66706" opacity=".85"/>'
    b += '<rect x="290" y="405" width="90" height="30" rx="10" fill="#e5e7eb"/><rect x="420" y="405" width="90" height="30" rx="10" fill="#e5e7eb"/>'
    b += plant(640, 560)
    b += '<rect x="0" y="0" width="800" height="600" fill="url(#light)"/>'
    return svg(b, GRAD)


for name, fn in {"salon-avant": salon_avant, "salon-apres": salon_apres, "sdb-avant": sdb_avant,
                 "sdb-apres": sdb_apres, "combles-avant": combles_avant, "combles-apres": combles_apres}.items():
    (OUT / f"{name}.svg").write_text(fn(), encoding="utf-8")
    print(name, len(fn()) // 1024, "Ko")
