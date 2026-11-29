"""Export the approved Jaro atlas without redrawing it; generate the JV app icons."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'

def brand_icon(size):
    scale = 4
    image = Image.new('RGBA', (size * scale, size * scale), (8, 16, 28, 255))
    draw = ImageDraw.Draw(image)
    def line(points, color, width=13):
        p = [(round(x / 192 * size * scale), round(y / 192 * size * scale)) for x, y in points]
        draw.line(p, fill=color, width=round(width / 192 * size * scale), joint='curve')
    pad = round(7 / 192 * size * scale)
    draw.rounded_rectangle((pad, pad, size * scale-pad-1, size * scale-pad-1), radius=round(size * scale*.22), outline='#a78bfa', width=max(1, round(5/192*size*scale)))
    line([(42,109),(42,119),(48,133),(62,139),(77,133),(83,119),(83,53),(66,53)], '#67e8f9')
    line([(103,53),(126,138),(150,53)], '#c4b5fd')
    return image.resize((size,size), Image.Resampling.LANCZOS)

brand_icon(192).save(PUBLIC / 'favicon-192.png')
brand_icon(180).save(PUBLIC / 'apple-touch-icon.png')
brand_icon(64).save(PUBLIC / 'favicon.ico', sizes=[(16,16),(32,32),(48,48),(64,64)])
atlas = Image.open(ROOT / '.codex-tools' / 'jaro-spritesheet.png').convert('RGBA')
assert atlas.size == (1536, 2288), 'Expected the approved v2 atlas.'
target = PUBLIC / 'companion'
target.mkdir(exist_ok=True)
atlas.save(target / 'jaro.webp', format='WEBP', quality=94, method=6)
print('Exported Jaro atlas:', (target / 'jaro.webp').stat().st_size, 'bytes')
