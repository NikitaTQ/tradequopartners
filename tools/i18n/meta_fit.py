"""Search-result lengths of the pages' <title> and meta description (technical audit, 24 December 2026; White Label
left out for now). A title over its length loses its " | TradeQuo Partners" (the brand stays in the pages' JSON-LD
site name, which Google shows above the title), then, if still over, its " · …" part; a description over its length
is cut after its last whole sentence that fits. Lengths: Latin, Cyrillic, Arabic, Thai, Vietnamese — title 65,
description 165; Chinese, Japanese, Korean — title 40, description 110 (their characters are about twice as wide).
Usage: python3 tools/i18n/meta_fit.py        (prints what it would change)
       python3 tools/i18n/meta_fit.py --write"""
import json, os, re, sys

D = os.path.join(os.path.dirname(__file__), 'strings')
LANGS = ['en', 'es', 'pt', 'de', 'fr', 'it', 'tr', 'pl', 'ro', 'uk', 'vi', 'id', 'th', 'ar', 'ja', 'ko', 'zh-hans', 'zh-hant']
PAGES = [('', 'meta'), ('programs', 'pp.meta'), ('network', 'net.meta'), ('commission', 'cp.meta'), ('ibtools', 'ib.meta')]
CJK = {'ja', 'ko', 'zh-hans', 'zh-hant'}
SUFFIX = re.compile(r'\s*[|｜]\s*TradeQuo Partners\s*$')

def fit_title(t, mx):
    if len(t) <= mx: return t
    t = SUFFIX.sub('', t)
    if len(t) > mx: t = re.sub(r'\s*·\s*[^—–-]*?(?=\s*[—–-])', '', t, count=1)   # "IB Tools · for partners — …" -> "IB Tools — …"
    return t

def fit_desc(d, mx):
    if len(d) <= mx: return d
    ends = [m.end() for m in re.finditer(r'[.!?。！？](?=\s|$)|[。！？]', d)]
    ok = [e for e in ends if e <= mx]
    return d[:ok[-1]].strip() if ok else d

def main(write):
    for sub, pre in PAGES:
        for l in LANGS:
            f = os.path.join(D, sub, l + '.json') if sub else os.path.join(D, l + '.json')
            s = json.load(open(f, encoding='utf-8'))
            tmx, dmx = (40, 110) if l in CJK else (65, 165)
            changed = False
            for k, fn, mx in ((pre + '.title', fit_title, tmx), (pre + '.description', fit_desc, dmx)):
                v = s.get(k)
                if v is None: continue
                n = fn(v, mx)
                if n != v:
                    flag = '' if len(n) <= mx else '   !! STILL OVER'
                    print(f'{sub or "home"}/{l} {k.split(".")[-1]} {len(v)}->{len(n)}: {n}{flag}')
                    s[k] = n; changed = True
            if changed and write:
                open(f, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=2) + '\n')

if __name__ == '__main__':
    main('--write' in sys.argv)
