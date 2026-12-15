#!/usr/bin/env python3
"""Stop words in every language (December 2026).

The English stop words (trade, traders, trading, signals, CFDs, leverage, MT4, MT5, MetaTrader, crypto) and their own
words in each language of the site (取引, 交易, 成交, 거래, 매매, giao dịch, işlem, tranzacție, transaksi, Handel,
транзакція …). The English word "transaction" is checked too: in many languages it is the same word as "trade"
(取引, 交易, 거래, giao dịch, işlem), so the site says "order" / "volume" instead, in every language.
Also words a reviewer found that mean trading in context: 相場 (ja), obrót (pl), "intervenir sur les marchés" (fr),
the roots segnal- (it), negoci- (es, pt), صرف (ar, read as currency exchange), kinh doanh (vi).

Scans every strings file, every page template, and the built site (HTML, scripts, styles, sitemap); prints each hit;
exit 1 if any.
    python3 tools/check-stopwords.py
"""
import json, glob, re, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
STRINGS = os.path.join(HERE, 'i18n', 'strings')

# English words, in any language's text. Latin-letter lookarounds instead of \b, so "MT5で" or "CFD交易" are caught too.
EN = (r'(?i)(?<![a-z])(?:trad(?:e|es|ed|er|ers|ing)|signals?|cfds?|leverage|mt[45]|metatrader|transactions?)'
      r'(?![a-z])|crypto')
P = {
    'es': r'(?i)(?<![a-z])(?:oper(?:ar|ación|aciones|ador|adores|ativa)|negocia(?:r|ción|ciones)|transacci(?:ón|ones)'
          r'|comerci(?:ar|ante|antes)|señal(?:es)?|negocios?)(?![a-z])|apalanc|cripto',
    'pt': r'(?i)(?<![a-z])(?:oper(?:ar|ação|ações|ador|adores)|negocia(?:r|ção|ções)|transaç(?:ão|ões)|comerciantes?'
          r'|sina(?:l|is)|negócios?)(?![a-z])|alavanc|cripto',
    'fr': r'(?i)(?<![a-z])(?:traders?|négoci\w*|transactions?|opérations?|signa(?:l|ux)|levier)(?![a-z])|crypto|interv\w* sur les marchés',
    'it': r'(?i)(?<![a-z])(?:traders?|negozia\w*|transazion[ei]|operazion[ei]|leva)(?![a-z])|segnal|cripto',
    'de': r'(?i)(?<![a-zäöü])(?:trader\w*|handel\w*|händler\w*|transaktion\w*|signal\w*|hebel\w*)|krypto',
    'pl': r'(?i)(?<![a-ząćęłńóśźż])(?:trader\w*|hand(?:el|l)\w*|transakcj\w*|sygnał\w*|dźwigni\w*|obr[oó]t\w*)|krypto',
    'ro': r'(?i)(?<![a-zăâîșț])(?:trader\w*|tranzac\w*|semnal\w*|levier\w*)|cripto',
    'tr': r'(?i)(?<![a-zçğıöşü])(?:trader\w*|işlem\w*|ticaret\w*|tüccar\w*|sinyal\w*|kaldıraç\w*)|alım[ -]satım|kripto',
    'uk': r'(?i)трейд|торг|сигнал|плеч|крипт|транзакц|угод',
    'vi': r'(?i)giao dịch|tín hiệu|đòn bẩy|tiền điện tử|tiền mã hóa|tiền số|mua bán|kinh doanh',
    'id': r'(?i)(?<![a-z])(?:perdagangan|berdagang|sinyal|transaksi)(?![a-z])|jual beli|kripto',
    'th': r'เทรด|ซื้อขาย|การค้า|สัญญาณ|เลเวอเรจ|คริปโต|ธุรกรรม',
    'ar': r'تداول|متداول|إشار|رافعة|كريبتو|مشفر|مشفّر|معامل|صفق|تجار|تاجر|عملات رقمية|ميتاتريدر|صرف',
    'ja': r'トレード|トレーダー|トレーディング|取引|取り引き|売買|約定|シグナル|信号|レバレッジ|暗号資産|仮想通貨|トランザクション|メタトレーダー|相場',
    'ko': r'트레이딩|트레이더|트레이드|거래|매매|체결|시그널|신호|레버리지|암호화폐|가상화폐|트랜잭션',
    'zh-hans': r'交易|成交|买卖|操盘|贸易|信号|杠杆|加密货币|数字货币|虚拟货币',
    'zh-hant': r'交易|成交|買賣|操盤|貿易|訊號|信號|槓桿|加密貨幣|數位貨幣|虛擬貨幣',
}
LANGS = set(P) | {'en'}
BRAND = re.compile(r'(?i)tradequo\w*|tradingview')


def find(text, pats):
    text = BRAND.sub('', text)
    for pat in pats:
        m = re.search(pat, text)
        if m:
            return m.group(0)
    return None


hits = []

# 1. Strings files: English words + the file's own language.
for f in sorted(glob.glob(STRINGS + '/**/*.json', recursive=True)):
    code = os.path.basename(f)[:-5]
    if code == 'languages':
        continue
    pats = [EN] + ([P[code]] if code in P else [])
    for k, v in json.load(open(f)).items():
        if isinstance(v, str):
            w = find(v, pats)
            if w:
                hits.append(('strings/' + os.path.relpath(f, STRINGS), k, w, re.sub(r'<[^>]+>', '', v)[:160]))

# 2. Templates and the built site: English words everywhere, plus the page's own language.
files = glob.glob(os.path.join(HERE, 'i18n', '*.html')) + glob.glob(os.path.join(HERE, 'i18n', 'partials', '*.html'))
files += [os.path.join(HERE, 'pages.json')]
for ext in ('html', 'js', 'css', 'json', 'xml', 'svg', 'txt', 'webmanifest'):
    files += glob.glob(os.path.join(REPO, 'site', '**', '*.' + ext), recursive=True)
files += glob.glob(os.path.join(REPO, 'netlify', '**', '*.js'), recursive=True) + [os.path.join(REPO, 'netlify.toml')]
for f in sorted(set(files)):
    rel = os.path.relpath(f, REPO)
    if not os.path.exists(f) or rel.startswith('site/vendor/'):
        continue
    parts = rel.split('/')
    lang = parts[1] if len(parts) > 2 and parts[0] == 'site' and parts[1] in LANGS else 'en'
    if rel.startswith(('site/assets/', 'netlify', 'tools/')):
        pats = [EN]                           # code: English words only (native text lives in the strings files)
    else:
        pats = [EN] + ([P[lang]] if lang in P else [])
    text = open(f, encoding='utf-8', errors='ignore').read()
    text = re.sub(r'data:[a-z/+.-]+;base64,[A-Za-z0-9+/=]+', '', text)   # embedded images and fonts
    for n, line in enumerate(text.split('\n'), 1):
        w = find(line, pats)
        if w:
            clean = BRAND.sub('', line)
            i = clean.find(w)
            hits.append((rel + ':' + str(n), '', w, clean[max(0, i - 60):i + 60].strip()))

for h in hits:
    print(' | '.join(h)[:260])
print('TOTAL', len(hits), file=sys.stderr)
sys.exit(1 if hits else 0)
