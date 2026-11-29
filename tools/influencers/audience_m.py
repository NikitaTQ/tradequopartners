"""/for-influencers/ "Wherever your audience is" on phones (owner's design Audience_Space_Mobile, 29 November 2026): its
pictures, from the design's bundle (audience-m-src/): the TradeQuo planet for each platform (500 x 322) and the five
creators' avatars (100 x 100). Pablo's and Kingdom's avatars there carry the words "Crypto Pablo" / "CRYPTO KINGDOM",
which may not be on the site: those two are cut instead from the YouTube creators scene (creators-src/youtube.webp,
where the two show without a caption: the photo inside its glass ring, radius 42 round its centre), as the scene's
phone card does (portrait.py). Writes site/assets/influencers/asm-{planet-*,ava-*}.webp.
    python3 tools/influencers/audience_m.py"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'audience-m-src')
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')

for p in ('youtube', 'telegram', 'instagram'):
    Image.open(os.path.join(SRC, 'planet-%s.webp' % p)).convert('RGB').save(os.path.join(OUT, 'asm-planet-%s.webp' % p), quality=86, method=6)
for n in ('catalyst', 'dominguero', 'milionario'):
    Image.open(os.path.join(SRC, 'ava-%s.webp' % n)).convert('RGB').save(os.path.join(OUT, 'asm-ava-%s.webp' % n), quality=88, method=6)
yt = Image.open(os.path.join(HERE, 'creators-src', 'youtube.webp')).convert('RGB')
for n, (cx, cy) in (('pablo', (1069, 375)), ('kingdom', (1353, 539))):
    r = 42
    yt.crop((cx - r, cy - r, cx + r, cy + r)).resize((100, 100), Image.LANCZOS).save(os.path.join(OUT, 'asm-ava-%s.webp' % n), quality=88, method=6)
print('ok')
