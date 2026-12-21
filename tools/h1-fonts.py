#!/usr/bin/env python3
"""Display faces for the headings (the site's font scheme: Syncopate 700 for the H1 and the section headings,
Inter for the rest).

Syncopate has Latin letters only, and no Romanian Ș, so the other languages get a look-alike wide display face.
Every file is a Google Fonts subset holding only the characters of the headings (the `text=` parameter, capitals
where the CSS sets capitals). Two files per face, both in site/assets/fonts/h1/:
  <face>.woff2      the H1s (class tq-h1) — small, preloaded on every page;
  <face>-h2.woff2   the section headings (class tq-h2) — loaded when one is drawn.
The headings are found in the templates (tools/i18n/*.html, partials, site/404.html) by their class (on a heading, or
on any element that is drawn in a heading face, like the IB Tools hero's caption list; class tq-hface puts an element's
text in the H2 file too, like the home page's three steps); their text is
the strings of each language (English where a translation is missing) plus any literal text in the markup.
Run this again whenever a heading changes in any language: it fetches the subsets anew and stops if a face lacks
a letter.

    python3 tools/h1-fonts.py

Needs network access and fontTools (pip install fonttools). All faces are SIL Open Font License.
"""
import glob, html, json, os, re, subprocess, sys, tempfile, unicodedata, urllib.parse

from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I18N = os.path.join(ROOT, 'tools', 'i18n')
OUT = os.path.join(ROOT, 'site', 'assets', 'fonts', 'h1')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

# file stem: (Google family, weight, languages, capitals?) — keep in step with the html:lang() rules in site.css; a
# weight may be a pair, (the H1 file's, the H2 file's): Exo 2's H1s are 800 (owner, 22 Dec 2026: Exo 2 in place of
# Syncopate and Unbounded); Latin languages and those with Cyrillic or Vietnamese letters get separate files
FACES = {
    'exo2':            ('Exo 2', (800, 700), ['en', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'tr', 'id'], True),
    'exo2-u':          ('Exo 2', (800, 700), ['uk', 'vi', 'ro'], True),
    'reem-kufi':       ('Reem Kufi', 700, ['ar'], False),
    'prompt':          ('Prompt', 700, ['th'], False),
    'dela-gothic-one': ('Dela Gothic One', 400, ['ja'], False),
    'black-han-sans':  ('Black Han Sans', 400, ['ko'], False),
    'zcool-qingke-sc': ('ZCOOL QingKe HuangYou', 400, ['zh-hans'], False),
    'noto-sans-tc':    ('Noto Sans TC', 900, ['zh-hant'], False),   # ZCOOL QingKe lacks 眾
}
ALWAYS = '0123456789%+?!'
CAPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'   # the capital faces (Exo 2) also hold every Latin capital: English words set in them outside the headings (the form's button, scene labels)
TEMPLATES = glob.glob(os.path.join(I18N, '*.html')) + glob.glob(os.path.join(I18N, 'partials', '*.html')) + [os.path.join(ROOT, 'site', '404.html')]


def headings(cls):
    """(file, inner markup) of every heading with this class"""
    out = []
    for f in TEMPLATES:
        src = open(f, encoding='utf-8').read()
        src = re.sub(r'<style.*?</style>', '', src, flags=re.S)
        for m in re.finditer(r'<([a-z][a-z0-9]*)\b[^>]*\bclass="[^"]*\b%s\b[^"]*"[^>]*>(.*?)</\1>' % cls, src, re.S):
            out.append((f, m.group(2)))
    return out


def strings(lang):
    d = {}
    for f in [os.path.join(I18N, 'strings', 'en.json')] + glob.glob(os.path.join(I18N, 'strings', '*', 'en.json')):
        d.update(json.load(open(f, encoding='utf-8')))
    for f in [os.path.join(I18N, 'strings', lang + '.json')] + glob.glob(os.path.join(I18N, 'strings', '*', lang + '.json')):
        if os.path.exists(f):
            d.update(json.load(open(f, encoding='utf-8')))
    return d


def text_of(cls, lang):
    S, text = strings(lang), ''
    for f, inner in headings(cls):
        if f.endswith('404.html') and lang != 'en':
            continue   # the 404 page is English only
        own = os.path.join(I18N, 'strings', os.path.basename(f)[:-5])
        if os.path.isdir(own) and not os.path.exists(os.path.join(own, lang + '.json')):
            continue   # a page not yet in this language (White Label is English only) adds no letters to its files
        t = re.sub(r'{{\s*([\w.-]+)\s*}}', lambda m: S.get(m.group(1), ''), inner)
        text += ' ' + html.unescape(re.sub(r'<[^>]+>', '', t))
    return text


def fetch(url):
    return subprocess.run(['curl', '-fsS', '-A', UA, url], check=True, capture_output=True).stdout


def subset(family, weight, chars):
    css = fetch('https://fonts.googleapis.com/css2?family=%s:wght@%d&text=%s&display=swap'
                % (family.replace(' ', '+'), weight, urllib.parse.quote(chars))).decode()
    data = b''.join(fetch(u) for u in re.findall(r'url\((https://[^)]+)\)', css)[:1])
    with tempfile.NamedTemporaryFile(suffix='.woff2') as tmp:
        tmp.write(data)
        tmp.flush()
        cmap = TTFont(tmp.name).getBestCmap() or {}
    # spaces and the invisible format marks (a zero-width space marks where a CJK name may break) need no glyph
    return data, ''.join(c for c in chars if ord(c) not in cmap and not c.isspace() and unicodedata.category(c) != 'Cf')


def main():
    os.makedirs(OUT, exist_ok=True)
    bad = False
    for stem, (family, weight, langs, caps) in FACES.items():
        for cls, name in (('tq-h1', stem + '.woff2'), ('tq-h2', stem + '-h2.woff2')):
            text = ''.join(text_of(cls, l) for l in langs)
            if cls == 'tq-h1':   # the H1 file also draws the home page's phone H1 (in the H1 weight)
                text += ''.join(text_of('tq-hm__h1', l) for l in langs)
            if cls == 'tq-h2':   # the H2 file also draws anything set in the heading face by class (the home steps, the comparison's labels)
                text += ''.join(text_of(c, l) for c in ('tq-hface', 'tq-cmp__oh', 'tq-cmp__th') for l in langs)
            w = weight[0 if cls == 'tq-h1' else 1] if isinstance(weight, tuple) else weight
            if caps:
                text = text.upper() + ('İ' if 'tr' in langs else '')   # CSS capitalises a Turkish i as İ
            # always the digits and a few signs as well: CSS sizes some headings in `ch` (the width of "0"), which falls
            # back to another measure when the face has no "0" (a heading's box then narrower, its words on more lines)
            chars = ''.join(sorted((set(text) | set(ALWAYS) | (set(CAPS) if caps else set())) - {'\n', '\t'}))
            data, missing = subset(family, w, chars)
            if missing:
                bad = True
                print('%-24s %-22s MISSING %s (not written)' % (name, family, missing))
                continue
            with open(os.path.join(OUT, name), 'wb') as f:
                f.write(data)
            print('%-24s %-22s %6d bytes, %3d characters (%s)' % (name, family, len(data), len(chars), ' '.join(langs)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
