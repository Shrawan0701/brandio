"""Export Brandio's existing logo for browser, installed-app and social icons.

Run manually with Python and Pillow when public/brandio-logo.png changes.
"""
from hashlib import sha256
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
SOURCE = PUBLIC / 'brandio-logo.png'
VERSION = sha256(SOURCE.read_bytes()).hexdigest()[:10]
ICONS = PUBLIC / 'icons'
ICONS.mkdir(exist_ok=True)
logo = Image.open(SOURCE).convert('RGB')

def export(name, size, inset=0):
    image = Image.new('RGB', (size, size), '#050617')
    inner = round(size * (1 - 2 * inset))
    resized = logo.resize((inner, inner), Image.Resampling.LANCZOS)
    image.paste(resized, ((size-inner)//2, (size-inner)//2))
    path = f'/icons/brandio-{VERSION}-{name}.png'
    image.save(PUBLIC / path.lstrip('/'), optimize=True)
    return path

paths = {str(size): export(str(size), size) for size in (32, 180, 192, 512)}
paths['maskable512'] = export('maskable512', 512, .08)
for name, key in [('favicon-192x192.png', '192'), ('favicon-512x512.png', '512'), ('apple-touch-icon.png', '180')]:
    (PUBLIC / name).write_bytes((PUBLIC / paths[key].lstrip('/')).read_bytes())

manifest = {
    'id': '/', 'name': 'Brandio', 'short_name': 'Brandio',
    'description': 'Manage creator brand deals, contracts, deliverables and payments.',
    'lang': 'en', 'start_url': '/', 'scope': '/', 'display': 'standalone',
    'background_color': '#ffffff', 'theme_color': '#020617',
    'icons': [
        {'src': paths['192'], 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
        {'src': paths['512'], 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
        {'src': paths['maskable512'], 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}
(PUBLIC / 'site.webmanifest').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')

card = Image.new('RGB', (1200, 630), '#090b19')
card.paste(logo.resize((360, 360), Image.Resampling.LANCZOS), (60, 135))
draw = ImageDraw.Draw(card)
def font(size, bold=False):
    candidates = [Path('C:/Windows/Fonts') / ('segoeuib.ttf' if bold else 'segoeui.ttf'), Path('/usr/share/fonts/truetype/dejavu') / ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')]
    for path in candidates:
        if path.is_file(): return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size=size)
draw.text((465, 115), 'Brandio', font=font(34, True), fill='#b9b2ff')
draw.multiline_text((465, 205), 'Brand deals.\nOne workspace.', font=font(62, True), fill='white', spacing=10)
draw.text((465, 405), 'Contracts, deliverables and payments.', font=font(26), fill='#c2c6d4')
draw.text((465, 477), 'www.brandio.world', font=font(25), fill='#b9b2ff')
card.save(PUBLIC / 'og-image.png', optimize=True)

(ROOT / 'src/seo/icons.js').write_text('export const ICONS = ' + json.dumps({'version': VERSION, **paths}, indent=2) + ';\n', encoding='utf-8')
print(f'Exported logo icons, manifest and 1200x630 social card ({VERSION}).')
