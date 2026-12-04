"""Génère apercu.html : la page d'accueil en un seul fichier (CSS, JS, polices et images intégrés),
pratique pour la prévisualiser ou l'envoyer. Le site de production reste dans site/."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
MIME = {".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml"}


def data_uri(path: Path) -> str:
    return f"data:{MIME[path.suffix]};base64," + base64.b64encode(path.read_bytes()).decode()


html = (SITE / "index.html").read_text(encoding="utf-8")
css = (SITE / "assets/css/style.css").read_text(encoding="utf-8")
js = (SITE / "assets/js/main.js").read_text(encoding="utf-8")

# Polices intégrées dans la feuille de style
css = re.sub(r'url\("\.\./fonts/([^"]+)"\)',
             lambda m: f'url("{data_uri(SITE / "assets/fonts" / m.group(1))}")', css)

html = re.sub(r'\s*<link rel="preload"[^>]*>', "", html)
html = html.replace('<link rel="stylesheet" href="assets/css/style.css">', f"<style>\n{css}\n</style>")
html = html.replace('<script src="assets/js/main.js" defer></script>', f"<script>\n{js}\n</script>")
html = re.sub(r'\s*<source srcset="assets/img/[^"]+" type="image/webp">', "", html)

html = re.sub(r'assets/img/realisations/([\w-]+\.(?:svg|webp))',
              lambda m: data_uri(SITE / "assets/img/realisations" / m.group(1)), html)
logo = data_uri(SITE / "assets/img/logo-jnd.webp")
html = html.replace("assets/img/logo-jnd.png", logo)
html = html.replace("assets/img/favicon-32.png", data_uri(SITE / "assets/img/favicon-32.png"))
html = html.replace("assets/img/favicon-192.png", data_uri(SITE / "assets/img/favicon-192.png"))

(ROOT / "apercu.html").write_text(html, encoding="utf-8")
print(f"apercu.html : {len(html) // 1024} Ko")
