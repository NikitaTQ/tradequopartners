#!/usr/bin/env python3
"""Build the translated pages (landing, partner programs, partner terms, partner tools) in every language.

    tools/i18n/<page>.html           templates ({{key}} = text, {{@key}} = attribute value,
                                     {{> name}} = tools/i18n/partials/name.html,
                                     {{faq:prefix:N}} = N FAQ cards from prefix.1.q / prefix.1.a …)
    tools/i18n/strings/<code>.json   landing copy + shared chrome (header, fan menu, footer); en.json is the master
    tools/i18n/strings/<page>/<code>.json   copy of the other pages (overrides/extends the above)
    tools/i18n/languages.json        URL path, hreflang, switcher name, direction, script
    tools/i18n/font-files.json       font subsets for Arabic / Thai (TQ Exo covers Latin, Cyrillic, Vietnamese)

Writes site/[<lang>/][<slug>/]index.html for every page and language,
site/embeds/i18n.js (captions for the 3D embeds) and site/sitemap.xml, then runs
stamp-assets.py. Missing keys fall back to English and are reported.

    python3 tools/build-i18n.py
"""
import html
import json
import os
import re
import runpy
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
I18N = os.path.join(ROOT, 'tools', 'i18n')
DOMAIN = 'https://tradequopartners.com'

# Pages built from templates. slug '' is the landing; the others live under it, per language.
PAGES = [
    {'id': 'landing', 'template': 'landing.html', 'slug': '', 'h2Preload': True},   # the first screen's steps and card heading are in the H2 face: preloaded with the H1 one (PageSpeed: 0.4 s waiting for it)
    {'id': 'programs', 'template': 'programs.html', 'slug': 'programs', 'css': 'partner', 'h2Preload': True},   # the program cards' names (first screen) are in the H2 face: it is preloaded too, so they are set in it from the first paint
    {'id': 'commission', 'template': 'commission.html', 'slug': 'partner-terms', 'css': 'partner'},   # was commission-plan (netlify.toml redirects)
    # IB Tools: its table of contents (fan, FAB) is TOC['ibtools'] below. ('display': 'h2' preloads the H2 face instead
    # of the H1 one, for a page whose display text is section-heading type, as with the earlier devices-film hero)
    {'id': 'ibtools', 'template': 'ibtools.html', 'slug': 'ib-tools', 'css': 'partner'},
    # For influencers (November 2026; public and in the header since 15 December 2026): built only in the languages that
    # have strings/influencers/<lang>.json (English for now); the other languages' menus link to the English page.
    {'id': 'influencers', 'template': 'influencers.html', 'slug': 'for-influencers', 'css': ['partner', 'influencers']},   # partner.css: the closing call,
    # Partner Network (November 2026; public and in the header since 15 December 2026): the program's own page, English
    # only for now, like the one above (README: Страница Partner Network). Its table of contents is TOC['network'].
    {'id': 'network', 'template': 'network.html', 'slug': 'partner-network', 'css': ['partner', 'network'], 'display': 'h2'},
    # White Label (21 December 2026): EnterTrade's white-label solutions (a brokerage, an academy, private communities), in
    # every language; public and in the menu since 26 December 2026. Its contents: TOC['whitelabel'].
    {'id': 'whitelabel', 'template': 'whitelabel.html', 'slug': 'white-label', 'css': ['partner', 'whitelabel'], 'h2Preload': True},
    # A trial page, in English only (owner, 27 December 2026): how the glass sphere of the owner's concept behaves as a first
    # screen, on Partner Terms' content. No links to it, noindex, not in the sitemap ('private'). To remove: this line,
    # tools/i18n/testorb.html, strings/testorb/, site/assets/testorb/, site/assets/css/testorb.css, site/test-orb/.
    {'id': 'testorb', 'template': 'testorb.html', 'slug': 'test-orb', 'private': True, 'css': ['partner', 'testorb']},
]
# The site navigation (owner's design, 26 December 2026): "Programs" opens the four programs, each with its icon and a line
# on what it is, and under them "Compare all programs" (the Programs page); beside it Partner Terms and IB Tools. The home
# page is the Introducing Broker's. (page id, path under the language root, label, line under it, icon)
PROGRAMS = [
    ('landing', '', 'menu.ib', 'menu.ib.d', 'ib'),
    ('network', 'partner-network/', 'fan.network', 'menu.net.d', 'net'),
    ('influencers', 'for-influencers/', 'fan.influencers', 'menu.inf.d', 'inf'),
    ('whitelabel', 'white-label/', 'menu.wl', 'menu.wl.d', 'wl'),
]
COMPARE = ('programs', 'programs/', 'menu.all')
NAV = [
    ('commission', 'partner-terms/', 'fan.commission'),
    ('ibtools', 'ib-tools/', 'fan.ibtools'),
]
# Each page's table of contents: the fan bottom right on desktop, the red menu on phones (section id, label).
TOC = {
    'landing': [('signup', 'nav.cta'), ('reviews', 'toc.reviews'), ('calculator', 'nav.calc'), ('how', 'nav.how'), ('dashboard', 'nav.perks'), ('faq', 'nav.faq')],
    'programs': [('programs', 'pp.nav.programs'), ('who', 'toc.who'), ('benefits', 'pp.nav.benefits'), ('why', 'pp.nav.why'), ('how', 'nav.how'), ('questions', 'nav.faq')],
    'commission': [('earnings', 'toc.earnings'), ('calculator', 'nav.calc'), ('payouts', 'cp.nav.payouts'), ('join', 'nav.cta'), ('perks', 'nav.perks'), ('how', 'nav.how'), ('questions', 'nav.faq')],
    # Partner Network (private): its blocks in order; labels net.toc.*
    'network': [('start', 'net.toc.start'), ('pays', 'net.toc.pays'), ('why', 'net.toc.why'), ('find', 'net.toc.find'), ('move', 'net.toc.move'), ('branches', 'net.toc.br'), ('how', 'nav.how'), ('questions', 'nav.faq')],
    # IB Tools (November 2026): its blocks in order (the closing call is not listed, as on the other pages); labels ib.toc.*
    'whitelabel': [('start', 'wl.toc.start'), ('launch', 'wl.toc.launch'), ('packages', 'wl.toc.pack'), ('addons', 'wl.toc.add'), ('steps', 'wl.toc.steps'), ('questions', 'nav.faq'), ('demo', 'wl.toc.demo')],
    'ibtools': [('desk', 'ib.toc.desk'), ('flow', 'ib.toc.act'), ('insights', 'ib.toc.ins'), ('network', 'ib.toc.net'), ('copy', 'ib.toc.cp'), ('outlooks', 'ib.toc.sig'), ('premium', 'ib.toc.tv'), ('questions', 'nav.faq')],
}
languages = json.load(open(os.path.join(I18N, 'languages.json'), encoding='utf-8'))
fonts = json.load(open(os.path.join(I18N, 'font-files.json'), encoding='utf-8'))
partials = {f[:-5]: open(os.path.join(I18N, 'partials', f), encoding='utf-8').read()
            for f in os.listdir(os.path.join(I18N, 'partials')) if f.endswith('.html')}


def load_strings(sub=''):
    out = {}
    for lang in languages:
        path = os.path.join(I18N, 'strings', sub, lang['code'] + '.json')
        if os.path.exists(path):
            out[lang['code']] = json.load(open(path, encoding='utf-8'))
    return out


strings = load_strings()
EN = strings['en']

# ---- inline tokens allowed in copy ---------------------------------------------
PAIRED = {
    'red': ('<span style="color: #e7131b;">', '</span>'),
    'line': ('<span class="tq-line">', '</span>'),   # one sentence of a heading (a block of its own where the CSS says so)
    'lots': ('<span data-inv-lots>', '</span>'),
    'rate': ('<span data-inv-rate>', '</span>'),
    'hl': ('<span class="tq-hs__hl" data-hl="2">', '</span>'),   # the first screen's lit word (step 02)
    'big': ('<span class="tq-hs__big" data-hl="3">', '</span>'),   # the first screen's big figure (step 03)
    'run': ('<span class="tq-hs__run">', '</span>'),   # the desktops' step 03 phrase the running line goes under (up to its figure)
    'la': ('<span class="tq-hm__la">', '</span>'),   # the phones' first screen: the H1's first line (with the figure)
    'lb': ('<span class="tq-hm__lb">', '</span>'),   # ... and its second, larger line
}
SINGLE = {
    'br': '<br>',
    'brd': '<br class="br-desk">',
    'year': '<span data-inv-money="" data-mul="12"></span>',
    'day': '<span data-inv-money="" data-mul="0.0333333333"></span>',
}
TOKEN = re.compile(r'<(/?)([a-z]+)(/?)>')


# Thai has no spaces; the browser breaks lines with a dictionary that doesn't know
# market loanwords, so it can split them (ของส|เปรด). A word joiner between their
# base letters keeps them whole (never before a combining vowel/tone mark).
THAI_KEEP = ['คอมมิชชั่น', 'พาร์ทเนอร์', 'เทรดเดอร์', 'สเปรด', 'รีเบท', 'ล็อต', 'ทริป', 'เทรด']


def keep_thai(text):
    import unicodedata
    for w in THAI_KEEP:
        joined = ''.join(('\u2060' + c) if i and unicodedata.category(c) != 'Mn' else c for i, c in enumerate(w))
        text = text.replace(w, joined)
    return text


def render_text(value):
    out, pos = [], 0
    for m in TOKEN.finditer(value):
        out.append(html.escape(value[pos:m.start()], quote=False))
        closing, name, selfclosing = m.group(1), m.group(2), m.group(3)
        if selfclosing and name in SINGLE:
            out.append(SINGLE[name])
        elif name in PAIRED:
            out.append(PAIRED[name][1 if closing else 0])
        else:
            raise ValueError('unknown token %r in %r' % (m.group(0), value))
        pos = m.end()
    out.append(html.escape(value[pos:], quote=False))
    return ''.join(out)


def render_attr(value):
    return html.escape(TOKEN.sub('', value), quote=True)


# ---- per-language extras ----------------------------------------------------------
def face(family, f, root, weight=None):
    return ("@font-face { font-family: '%s'; font-style: normal; font-weight: %s; font-display: swap; "
            "src: url(%sassets/fonts/intl/%s) format('woff2'); unicode-range: %s; }"
            % (family, weight or f['weight'], root, f['file'], f['range']))


# the H1 face of each language (site.css .tq-h1, tools/h1-fonts.py); Exo 2 (its Latin file) for the rest
H1_FACE = {'uk': 'exo2-u', 'vi': 'exo2-u', 'ro': 'exo2-u', 'ar': 'reem-kufi', 'th': 'prompt', 'ja': 'dela-gothic-one',
           'ko': 'black-han-sans', 'zh-hans': 'zcool-qingke-sc', 'zh-hant': 'noto-sans-tc'}


def h1_preload(code, root, suffix=''):
    return '\n<link rel="preload" href="%sassets/fonts/h1/%s%s.woff2" as="font" type="font/woff2" crossorigin>' % (root, H1_FACE.get(code, 'exo2'), suffix)


def font_css(script, root):
    """Fonts and type rules for scripts TQ Exo doesn't cover. TQ Exo itself has Latin, Cyrillic and Vietnamese
    (site.css); Arabic and Thai get IBM Plex Sans Arabic / Noto Sans Thai declared as 'TQ Exo' for their unicode
    ranges, so every rule that says TQ Exo draws them; CJK uses the system's faces."""
    rules, preload = [], []
    by = lambda font, subset=None: [f for f in fonts if f['font'] == font and (subset is None or f['subset'] == subset)]
    if script == 'cyrillic':
        preload = ['exo2-cyrillic.woff2']
    elif script == 'vietnamese':
        preload = ['exo2-vietnamese.woff2']
    elif script == 'arabic':
        rules += [face('TQ Exo', f, root) for f in by('IBM-Plex-Sans-Arabic')]
        preload = ['intl/' + f['file'] for f in by('IBM-Plex-Sans-Arabic') if f['weight'] in ('400', '700')]
    elif script == 'thai':
        thai = by('Noto-Sans-Thai', 'thai')[0]
        rules.append(face('TQ Exo', thai, root))
        preload = ['intl/' + thai['file']]
    if script in ('arabic', 'thai', 'cjk'):
        # tracking breaks Arabic joining and crowds CJK/Thai; tight Latin leading clips their glyphs.
        # SVG text is left alone: it is only the fixed Latin lettering round the stamps.
        rules.append('*:not(svg *) { letter-spacing: 0 !important; }')
        rules.append('h1, h2 { line-height: 1.2 !important; }')
    if script == 'cjk':
        rules.append('h1, h2, h3, p { line-break: strict; }')
        rules.append('html:lang(ko) * { word-break: keep-all; }')   # Korean wraps between words, not syllables
    css = '\n<style id="i18n-fonts">\n' + '\n'.join(rules) + '\n</style>' if rules else ''
    pre = ''.join('\n<link rel="preload" href="%sassets/fonts/%s" as="font" type="font/woff2" crossorigin>' % (root, f) for f in preload)
    return css, pre


def url_of(lang, slug=''):
    return DOMAIN + '/' + ''.join(part + '/' for part in (lang['path'], slug) if part)


def root_of(lang, slug=''):
    """Relative path from a page back to the site root."""
    return '../' * ((1 if lang['path'] else 0) + (1 if slug else 0))


def href_from(cur, target, slug=''):
    return (root_of(cur, slug) + ''.join(part + '/' for part in (target['path'], slug) if part)) or './'


# the languages each page is built in (filled as the pages are built): a language menu on a page that a language does not
# have (the English-only private pages) leads to that language's home page instead of a missing page
BUILT = {}


def lang_href(cur, target, slug=''):
    tslug = slug if (not slug or target['code'] in BUILT.get(slug, ())) else ''
    return (root_of(cur, slug) + ''.join(part + '/' for part in (target['path'], tslug) if part)) or './'


SHORT = {'zh-hans': '简体', 'zh-hant': '繁體'}


def switcher(cur, s, slug='', page_id='landing', home=''):
    items = []
    for t in languages:
        current = ' aria-current="true"' if t['code'] == cur['code'] else ''
        items.append('<li><a href="%s" hreflang="%s" lang="%s"%s>%s</a></li>'
                     % (lang_href(cur, t, slug), t['hreflang'], t.get('html', t['code']), current, html.escape(t['name'])))
    # Browser auto-translate stays allowed; this switch lets a visitor turn it off (landing.js startLang).
    items.append('<li class="tq-lang__opt"><button type="button" role="switch" aria-checked="true" data-translate-toggle>'
                 '<span>%s</span><span class="tq-lang__switch" aria-hidden="true"></span></button></li>'
                 % html.escape(s('lang.translate'), quote=False))
    code = SHORT.get(cur['code'], cur['code'].upper())
    return ('<div class="tq-lang" data-lang>'
            '<button type="button" class="tq-lang__btn" aria-haspopup="true" aria-expanded="false" aria-label="%s: %s">'
            '<svg class="tq-lang__globe" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'
            '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z"></path></svg>'
            '<span class="tq-lang__code">%s</span>'
            '<svg class="tq-lang__chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>'
            '</button>'
            '<ul class="tq-lang__menu" hidden>%s</ul></div>'
            % (render_attr(s('lang.label')), html.escape(cur['name']), html.escape(code), ''.join(items)))


# phones: the language sheet (partials/mnav.html): a round flag per language (assets/lang/flags.webp, one 96px circle
# each, in the order of languages.json: GB, SA, CN, HK, FR, DE, ID, IT, JP, KR, PL, PT, RO, ES, TH, TR, UA, VN; from
# flag-icons, MIT) and the English name, so that the search finds a language by either name
EN_NAME = {'en': 'English', 'ar': 'Arabic', 'zh-hans': 'Chinese Simplified', 'zh-hant': 'Chinese Traditional', 'fr': 'French',
           'de': 'German', 'id': 'Indonesian', 'it': 'Italian', 'ja': 'Japanese', 'ko': 'Korean', 'pl': 'Polish',
           'pt': 'Portuguese', 'ro': 'Romanian', 'es': 'Spanish', 'th': 'Thai', 'tr': 'Turkish', 'uk': 'Ukrainian',
           'vi': 'Vietnamese'}


def lang_sheet_items(cur, slug=''):
    items = []
    for i, t in enumerate(languages):
        current = ' aria-current="true"' if t['code'] == cur['code'] else ''
        key = ' '.join((t['name'], EN_NAME[t['code']], t['code'], t['hreflang']))
        items.append('<li data-k="%s"><a class="tq-lsheet__l" href="%s" hreflang="%s" lang="%s"%s>'
                     '<span class="tq-lsheet__f" style="--f: %d" aria-hidden="true"></span><span class="tq-lsheet__n">%s</span></a></li>'
                     % (html.escape(key), lang_href(cur, t, slug), t['hreflang'], t.get('html', t['code']), current, i, html.escape(t['name'])))
    return '\n          '.join(items)


def nav_attrs(home, page_id, pid, path):
    """a menu link's address; the page you are on is marked (and takes you back to its top)"""
    return 'href="#" aria-current="page" data-to-top' if pid == page_id else 'href="%s" data-page-link' % nav_href(home, pid, path)


def program_links(home, page_id, s, cls):
    """the four programs (icon, name, line) and "Compare all programs", for the header's panel and the phones' menu"""
    out = []
    for pid, path, key, line, icon in PROGRAMS:
        pic = ('<span class="tq-pi tq-pi--ib" aria-hidden="true">87<b>%</b></span>' if icon == 'ib' else
               '<svg class="tq-pi" aria-hidden="true"><use href="#tq-i-' + icon + '"></use></svg>')
        out.append('<li><a class="%s__a" %s>%s<span class="tq-pi__t"><b>%s</b><span>%s</span></span></a></li>'
                   % (cls, nav_attrs(home, page_id, pid, path), pic, html.escape(s(key)), html.escape(s(line))))
    pid, path, key = COMPARE
    out.append('<li class="%s__all"><a %s>%s<svg width="16" height="12" viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 7h17M12.5 1.5 18 7l-5.5 5.5"></path></svg></a></li>'
               % (cls, nav_attrs(home, page_id, pid, path), html.escape(s(key))))
    return ''.join(out)


def mnav_links(home, page_id, s):
    """phones: "Programs", open from the start (owner), with the four programs, then the other pages, numbered"""
    out = ['<li class="tq-mnav__grp"><button type="button" class="tq-mnav__a" aria-expanded="true" aria-controls="tq-mnav-p" data-mnav-grp>'
           '<span class="tq-mnav__n">01</span><span class="tq-mnav__t">%s</span><i class="tq-mnav__pm" aria-hidden="true"></i></button>'
           '<div class="tq-mnav__sub" id="tq-mnav-p"><ul>%s</ul></div></li>'
           % (html.escape(s('menu.programs')), program_links(home, page_id, s, 'tq-mp'))]
    for i, (pid, path, key) in enumerate(NAV):
        out.append('<li><a class="tq-mnav__a" %s><span class="tq-mnav__n">%02d</span><span class="tq-mnav__t">%s</span></a></li>'
                   % (nav_attrs(home, page_id, pid, path), i + 2, html.escape(s(key))))
    return '\n      '.join(out)


def fan_menu(page_id):
    """Veil + fan of this page's sections + knob (partials/fan.html, fan-blade.html): its table of contents."""
    toc = TOC.get(page_id, ())
    blades = []
    for i, (sid, key) in enumerate(toc):
        blades.append(partials['fan-blade']
                      .replace('{{i}}', str(i)).replace('{{ri}}', str(len(toc) - 1 - i))
                      .replace('{{href}}', '#' + sid).replace('{{num}}', '%02d' % (i + 1)).replace('{{key}}', key))
    return partials['fan'].replace('{{fanBlades}}', ''.join(blades)).replace('{{fanCount}}', str(len(toc)))


def page_href(home, path):
    return (home + path) or './'


# the languages each page is built in, known before any is built (every page's menu links every page): a page with its
# own strings folder exists in the languages it has files for, the others in all
def _page_langs(p):
    d = os.path.join(I18N, 'strings', p['id'])
    if p['id'] == 'landing' or not os.path.isdir(d):
        return {l['code'] for l in languages}
    return {f[:-5] for f in os.listdir(d) if f.endswith('.json')}


PAGE_LANGS = {p['id']: _page_langs(p) for p in PAGES}
NAV_LANG = {'code': 'en', 'path': ''}   # the language being built (set in the render loop)


def nav_href(home, pid, path):
    """a menu link: to this language's page, or, for a page this language does not have (Partner Network and For
    Influencers are English only), to the English one"""
    if NAV_LANG['code'] in PAGE_LANGS.get(pid, ()):
        return page_href(home, path)
    return ((home + ('../' if NAV_LANG['path'] else '')) + path) or './'


def site_nav(home, page_id, s):
    """The header's row: "Programs" with its panel (landing.js startProgMenu), then the other pages. Tablets, and wherever
    the row does not fit: one button, "Menu", whose panel holds the other pages too (.tq-pm__more)."""
    here = page_id == COMPARE[0] or any(page_id == p[0] for p in PROGRAMS)
    out = ['<div class="tq-pm" data-pm><button type="button" class="tq-nav-link tq-pm__b%s" aria-expanded="false" aria-controls="tq-pm-p">'
           '<svg class="tq-pm__m" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"></path><path d="M4 12h16"></path><path d="M4 17h16"></path></svg>'
           '<span class="tq-pm__lp">%s</span><span class="tq-pm__lm">%s</span>'
           '<svg class="tq-pm__v" width="10" height="7" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.5 1.5 4.5 4.5 4.5-4.5"></path></svg></button>'
           '<div class="tq-pm__p" id="tq-pm-p"><ul>%s%s</ul></div></div>'
           % (' is-here' if here else '', html.escape(s('menu.programs')), html.escape(s('fab.aria')), program_links(home, page_id, s, 'tq-pm'),
              ''.join('<li class="tq-pm__more"><a %s>%s</a></li>' % (nav_attrs(home, page_id, pid, path), html.escape(s(key))) for pid, path, key in NAV))]
    for pid, path, key in NAV:
        out.append('<a class="hv-red tq-nav-link" %s>%s</a>' % (nav_attrs(home, page_id, pid, path), html.escape(s(key))))
    return '\n        '.join(out)


def fab_links(page_id):
    """Below 1140px: the red menu bottom right is this page's table of contents (the pages are in the header menu)."""
    return '\n      '.join('<a class="tq-fab-link" href="#%s" data-toc-link style="--i: %d;">{{%s}}</a>' % (sid, i, key)
                           for i, (sid, key) in enumerate(TOC.get(page_id, ())))


FAQ_MACRO = re.compile(r'\{\{faq:([A-Za-z0-9_.-]+):(\d+)\}\}')


def faq_cards(prefix, count):
    out = []
    for i in range(1, count + 1):
        first = i == 1
        card = partials['faq-card']
        for k, v in {'{{q}}': '{{%s.%d.q}}' % (prefix, i), '{{a}}': '{{%s.%d.a}}' % (prefix, i),
                     '{{nn}}': '%02d' % i, '{{id}}': prefix.replace('.', '-') + '-%d' % i,
                     '{{open}}': 'true' if first else 'false', '{{rows}}': '1fr' if first else '0fr',
                     '{{rot}}': '180' if first else '0', '{{edge}}': '1' if first else '0'}.items():
            card = card.replace(k, v)
        out.append(card)
    return ''.join(out)


def expand(template):
    for _ in range(3):   # partials may include partials
        template = re.sub(r'\{\{> ([a-z0-9-]+)\}\}', lambda m: partials[m.group(1)], template)
    return FAQ_MACRO.sub(lambda m: faq_cards(m.group(1), int(m.group(2))), template)


# ---- render --------------------------------------------------------------------------
missing_report = {}
PAGES = [p for p in PAGES if os.path.exists(os.path.join(I18N, p['template']))]
for page in PAGES:
    template = expand(open(os.path.join(I18N, page['template']), encoding='utf-8').read())
    page_strings = load_strings(page['id']) if page['id'] != 'landing' else {}
    page_en = page_strings.get('en', {})
    page['built'] = [t for t in languages if t['code'] in strings and (page['id'] == 'landing' or t['code'] in page_strings)]
    BUILT[page['slug']] = {t['code'] for t in page['built']}
    slug = page['slug']
    for lang in page['built']:
        code = lang['code']
        NAV_LANG.update(code=code, path=lang['path'])
        S = dict(strings[code], **page_strings.get(code, {}))
        missing = [k for k in list(EN) + list(page_en) if k not in S]
        if missing:
            missing_report[(page['id'], code)] = missing

        swap = {'dock.l': 'dock.r', 'dock.r': 'dock.l'} if lang.get('dir') == 'rtl' else {}

        def s(key, S=S):
            key = swap.get(key, key)   # RTL: the split CTA keeps its LTR mechanics, so its halves swap places
            for source in (S, page_en, EN):
                if key in source:
                    return source[key]
            raise KeyError(key)

        root = root_of(lang, slug)
        home = '../' if slug else ''
        faces, preload = font_css(lang.get('script'), root)
        if code in ('tr', 'pl', 'ro'):   # their letters (ş ğ İ, ą ę ł, ă ș ț) are in TQ Exo's Latin-extended file: fetched
            # with the page, so the first screen's lines are measured and broken with them (technical audit, December 2026)
            preload += '\n<link rel="preload" href="%sassets/fonts/exo2-latin-ext.woff2" as="font" type="font/woff2" crossorigin>' % root
        hreflang = '\n'.join('<link rel="alternate" hreflang="%s" href="%s">' % (t['hreflang'], url_of(t, slug)) for t in page['built'])
        hreflang += '\n<link rel="alternate" hreflang="x-default" href="%s">' % url_of(languages[0], slug)
        own_form = next((h for h in ('#join', '#demo') if 'id="%s"' % h[1:] in template), '' if slug else '#signup')
        system = {
            'lang': lang.get('html', code), 'code': code, 'dir': lang.get('dir', 'ltr'), 'root': root, 'home': home or './',
            'canonical': url_of(lang, slug), 'hreflang': hreflang, 'ogLocale': lang['ogLocale'],
            'fontFaces': faces, 'fontPreload': preload + h1_preload(lang['code'], root, '-h2' if page.get('display') == 'h2' else '') + (h1_preload(lang['code'], root, '-h2') if page.get('h2Preload') else ''), 'langSwitcher': switcher(lang, s, slug, page['id'], home),
            'mnavLinks': mnav_links(home, page['id'], s), 'lsheetItems': lang_sheet_items(lang, slug), 'langCount': str(len(languages)),
            'langCode': html.escape(SHORT.get(code, code.upper())), 'langName': html.escape(lang['name']),
            'embedQuery': '' if code == 'en' else '?lang=' + code,
            # "become a partner" links: to this page's own form (the home's #signup, the mini form's #join, White Label's
            # #demo; owner, 25 Dec 2026), from a page without one to the home's
            'signupHref': own_form or home + '#signup',
            'signupNav': '' if own_form else ' data-page-link',
            'pageCss': ''.join('\n<link rel="stylesheet" href="%sassets/css/%s.css" data-inline>' % (root, c)
                               for c in ([page['css']] if isinstance(page.get('css'), str) else page.get('css') or [])),
        }

        def fill(m):
            attr, key = m.group(1) == '@', m.group(2)
            if key in system:
                return system[key]
            if attr:
                return render_attr(s(key))
            text = s(key)
            return render_text(keep_thai(text) if lang.get('script') == 'thai' else text)

        out = (template.replace('{{fanMenu}}', fan_menu(page['id'])).replace('{{siteNav}}', site_nav(home, page['id'], s))
               .replace('{{fabLinks}}', fab_links(page['id'])))
        # {{json:prefix}}: the strings under a prefix as JSON, for a page's scripts that draw words themselves (the
        # network page's scenes: <script type="application/json" id="tq-t">), '<' escaped for a script element
        out = re.sub(r'\{\{json:([A-Za-z0-9_.-]+)\}\}', lambda m: json.dumps(
            {k: s(k) for k in sorted(set(page_en) | set(EN)) if k.startswith(m.group(1))}, ensure_ascii=False).replace('<', '\\u003c'), out)
        out = re.sub(r'\{\{(@?)([A-Za-z0-9_.-]+)\}\}', fill, out)
        # the tab title: no Thai word joiners there (they keep Thai words whole when lines wrap; a title does not wrap)
        out = re.sub(r'<title>(.*?)</title>', lambda m: '<title>' + m.group(1).replace('\u2060', '') + '</title>', out, count=1, flags=re.S)
        assert '{{' not in out, out[out.index('{{'):][:80]
        # every button inside a page's blocks leads to that page's own form (owner, 25 Dec 2026); the home's "Estimate your
        # earnings" leads to its calculator, as it says, and the one on Programs to the home's too (owner, the same day)
        body = out[out.index('<main'):out.index('</main>')] if '<main' in out else ''
        stray = [h for h in re.findall(r'<a\b[^>]*?\shref="([^"]*)"', body) if h not in (own_form, '#apply') and not (slug in ('', 'programs') and h == (home if slug else '') + '#calculator')]
        assert not stray, (page['id'], code, stray)
        out_dir = os.path.join(SITE, lang['path'], slug)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(out)
        print('built', os.path.relpath(os.path.join(out_dir, 'index.html'), ROOT))


# ---- strings the embeds draw themselves ---------------------------------------------
embed = {}
for lang in languages:
    S = strings.get(lang['code'])
    if not S:
        continue
    embed[lang['code']] = {k[len('embed.'):]: S.get(k, EN[k]) for k in EN if k.startswith('embed.')}
    embed[lang['code']]['_script'] = lang.get('script', 'latin')
    embed[lang['code']]['_dir'] = lang.get('dir', 'ltr')
    css = font_css(lang.get('script'), '../')[0].replace('<style id="i18n-fonts">', '').replace('</style>', '').strip()
    embed[lang['code']]['_fonts'] = css
with open(os.path.join(SITE, 'embeds', 'i18n.js'), 'w', encoding='utf-8') as f:
    f.write('/* Generated by tools/build-i18n.py — captions the 3D embeds draw themselves. */\n')
    f.write('window.TQ_I18N = ' + json.dumps(embed, ensure_ascii=False, indent=1) + ';\n')

# ---- sitemap ---------------------------------------------------------------------------
urls = ''
for page in PAGES:
    if page.get('private'):
        continue
    alts = ''.join('\n    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (t['hreflang'], url_of(t, page['slug'])) for t in page['built'])
    alts += '\n    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url_of(languages[0], page['slug'])   # as the pages' own head
    urls += ''.join('\n  <url>\n    <loc>%s</loc>%s\n  </url>' % (url_of(l, page['slug']), alts) for l in page['built'])
with open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">%s\n</urlset>\n' % urls)

for (page_id, code), keys in missing_report.items():
    print('WARNING %s/%s: %d keys fall back to English: %s' % (page_id, code, len(keys), ', '.join(keys[:8])), file=sys.stderr)

# ---- the pages' shared script, minified (PageSpeed, December 2026: ~10 KB less to send) -------------------------------
# The source stays assets/js/landing.js (edit that); the pages load landing.min.js, written here by esbuild
# (cd tools && npm install). Without esbuild the .min.js is a plain copy and the build says so.
def minify_js(name):
    import shutil, subprocess
    src, out = (os.path.join(SITE, 'assets', 'js', name + ext) for ext in ('.js', '.min.js'))
    code = ("const{transformSync}=require(%s);const fs=require('fs');"
            "fs.writeFileSync(process.argv[2],transformSync(fs.readFileSync(process.argv[1],'utf8'),{minify:true,legalComments:'none'}).code)"
            % json.dumps(os.path.join(ROOT, 'tools', 'node_modules', 'esbuild')))
    try:
        subprocess.run(['node', '-e', code, src, out], check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError):
        shutil.copyfile(src, out)
        print('WARNING: esbuild not found (cd tools && npm install): %s.min.js is an unminified copy' % name)


minify_js('landing')
runpy.run_path(os.path.join(ROOT, 'tools', 'stamp-assets.py'))
