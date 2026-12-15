#!/usr/bin/env python3
"""The stop words in every language (15 December 2026): the English ones (trade, traders, trading, signals, CFDs,
leverage, MT4, MT5, crypto) and their own words in each of the site's languages (取引, 交易, 거래, giao dịch, işlem,
tranzacție, transaksi, Handel …). Scans every strings file; prints each hit; exit 1 if any.
    python3 tools/check-stopwords.py
"""
import json, glob, re, os, sys
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'i18n', 'strings')
P={
 'all': r'(?i)\btrad(e|es|ed|er|ers|ing)\b|\bsignals?\b|\bcfds?\b|\bleverage\b|\bmt[45]\b|\bcrypto\w*',
 'es': r'(?i)\btrading\b|\btraders?\b|\boper(ar|ación|aciones|ador|adores|a con|as con)\b|\bnegocia(r|ción|ciones)\b|\bseñal(es)?\b|apalancamiento|\bcripto\w*',
 'pt': r'(?i)\btrading\b|\btraders?\b|\boper(ar|ação|ações|ador|adores)\b|\bnegocia(r|ção|ções)\b|\bsina(l|is)\b|alavancagem|\bcripto\w*',
 'fr': r'(?i)\btrading\b|\btraders?\b|\bnégoci\w*|\bsigna(l|ux)\b|\blevier\b|\bcrypto\w*',
 'it': r'(?i)\btrading\b|\btraders?\b|\bnegozia\w*|\bsegnal[ei]\b|\bleva\b|\bcripto\w*',
 'de': r'(?i)\btrading\b|\btrader\w*|\bhandel\w*|\bhändler\w*|\bsignal\w*|\bhebel\w*|\bkrypto\w*',
 'pl': r'(?i)\btrading\w*|\btrader\w*|\bhandl?\w*|\bsygnał\w*|\bdźwigni\w*|\bkrypto\w*',
 'ro': r'(?i)\btrading\b|\btrader\w*|\btranzac\w*|\bsemnal\w*|\blevier\w*|\bcripto\w*',
 'tr': r'(?i)\btrading\b|\btrader\w*|\bişlem\w*|alım satım|alım-satım|\bsinyal\w*|\bkaldıraç\w*|\bkripto\w*',
 'uk': r'(?i)трейд\w*|торг\w*|сигнал\w*|плеч\w*|крипт\w*',
 'vi': r'(?i)giao dịch|tín hiệu|đòn bẩy|tiền điện tử|\btrading\b|\btraders?\b',
 'id': r'(?i)\btrading\b|\btraders?\b|perdagangan|berdagang|\bsinyal\b|\bleverage\b|\bkripto\b|\btransaksi\b',
 'th': r'เทรด|ซื้อขาย|การค้า|สัญญาณ|เลเวอเรจ|คริปโต',
 'ar': r'تداول|متداول|إشار|رافعة|كريبتو|مشفرة|مشفّرة',
 'ja': r'トレード|トレーダー|取引|シグナル|レバレッジ|暗号資産|仮想通貨',
 'ko': r'트레이딩|트레이더|거래|시그널|신호|레버리지|암호화폐',
 'zh-hans': r'交易|信号|杠杆|加密货币',
 'zh-hant': r'交易|訊號|信號|槓桿|加密貨幣',
}
hits=[]
for f in sorted(glob.glob(ROOT+'/**/*.json', recursive=True)):
    code=os.path.basename(f)[:-5]
    if code=='languages': continue
    d=json.load(open(f))
    pats=[P['all']]+([P[code]] if code in P else [])
    for k,v in d.items():
        if not isinstance(v,str): continue
        t=re.sub(r'TradeQuo|TRADEQUO|TradingView','',v)
        for pat in pats:
            m=re.findall(pat,t)
            if re.search(pat,t):
                hits.append((os.path.relpath(f,ROOT),k,re.search(pat,t).group(0),v)); break
for h in hits: print(' | '.join(h)[:260])
print('TOTAL', len(hits), file=sys.stderr)
sys.exit(1 if hits else 0)
