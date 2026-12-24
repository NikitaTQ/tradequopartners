# TradeQuo Partners: сайт

Статический многоязычный сайт партнёрской программы (tradequopartners.com). Netlify публикует папку `site/` как есть, без сборки на сервере. Страницы собираются локально из шаблонов `tools/i18n/` скриптом на Python; собранные страницы коммитятся вместе с исходниками.

## Что где лежит

```
site/                          то, что публикуется
  index.html  programs/  partner-network/  for-influencers/  partner-terms/  ib-tools/
                               английские страницы (собираются, руками не править)
  ar/ de/ … zh-hant/           те же шесть страниц на остальных 17 языках
  white-label/                 White Label (пока только английский, в меню нет)
  404.html                     страница 404 (написана руками, сборка её не трогает)
  assets/css/                  site.css (все страницы), partner.css, network.css, influencers.css
  assets/js/                   landing.js (общая логика всех страниц) и скрипты отдельных блоков
  assets/fonts/                свои копии шрифтов (к Google Fonts сайт не обращается)
  assets/<папка>/              картинки; большинство режут инструменты из tools/<имя>/
  embeds/                      3D-блоки (iframe) и исходник ролика; i18n.js — их подписи (генерируется)
  vendor/                      three@0.184.0 и react@18.3.1 — свои копии, без CDN
  sitemap.xml (генерируется), robots.txt, og.png, favicon.svg, favicon-32.png, apple-touch-icon.png
netlify.toml                   публикация, заголовки, редиректы
netlify/edge-functions/utm.js  единственная серверная функция: /api/utm
tools/
  i18n/                        шаблоны страниц, partials/, strings/, languages.json, font-files.json
  build-i18n.py                сборка всех страниц на всех языках
  stamp-assets.py  h1-fonts.py  check-strings.py  check-stopwords.py
  ghl/                         Custom CSS форм GoHighLevel (вставляется в GHL руками)
  <имя>/                       инструменты, которые режут картинки из макетов (см. разделы страниц)
  package.json                 Node-инструменты: встройки, ролик, заглушки, схема сети IB Tools
```

## Локальный просмотр

```
cd site && python3 -m http.server 8000
```

Откройте http://localhost:8000. Двойным кликом по `index.html` не открыть: встройкам нужен сервер. Локально нет `/api/utm` (UTM-cookie пишет только скрипт страницы). Формы GoHighLevel грузятся с серверов GHL, нужен интернет.

## Сборка и проверки

Правьте шаблоны (`tools/i18n/*.html`, `partials/`) и строки (`strings/`), а не готовые страницы в `site/`: сборка их перезаписывает.

- **`python3 tools/build-i18n.py`** — после любой правки шаблонов, partials или строк. Пишет `site/[<язык>/][<страница>/]index.html`, `site/embeds/i18n.js`, `site/sitemap.xml`, в конце сам запускает `stamp-assets.py`. Ключ, которого нет в переводе, берётся из английского, сборка печатает предупреждение.
- **`python3 tools/stamp-assets.py`** — после правки файлов в `site/assets/` или `site/embeds/`, если сборку не запускали:
  - ставит метку `?v=<хэш>` на ссылки на файлы (в том числе в `srcset`, `data-src-*`, на шрифты и их preload). `assets/`, `embeds/`, `vendor/` браузеры кэшируют на год, без метки посетитель увидит старое. В `vendor/` метки нет: версия в имени папки;
  - встраивает CSS в каждую страницу (`<link … data-inline>`: `site.css` и CSS страницы) без комментариев и только с правилами, которые на ней могут сработать (`used_css`: правило остаётся, если все классы хотя бы одного его селектора есть в разметке страницы или в скриптах, которые она грузит). Класс, который навешивает скрипт, не загружаемый страницей, впишите в разметку, иначе его правило выпадет;
  - встраивает шрифт H1 языка страницы как data URI (`inline_h1_font`).
  - Встроенный CSS без отступов и переносов строк (`squeeze`).
  - Поэтому правка `site.css` / `partner.css` попадает в страницы только после `stamp-assets.py` или сборки.
- **Общий скрипт страниц:** правьте `site/assets/js/landing.js`, страницы грузят `landing.min.js` — его пишет сборка (`minify_js` в `build-i18n.py`, esbuild из `tools/node_modules`). Без esbuild сборка кладёт несжатую копию и предупреждает: поставьте `cd tools && npm install`. После правки `landing.js` всегда запускайте сборку.
- **`python3 tools/h1-fonts.py`** — после изменения любого заголовка на любом языке (элементы с классами `tq-h1`, `tq-h2`, `tq-hface`, включая `site/404.html`). Заново скачивает урезанные шрифты заголовков в `site/assets/fonts/h1/` и останавливается, если в шрифте не хватает буквы. В файлах всегда есть `0–9 % + ? !` (`ALWAYS`). Нужны интернет и `fonttools`. Потом — сборка.
- **`python3 tools/check-strings.py`** — сверяет все переводы с `en.json` (все папки строк): ключи, метки, `{подстановки}`, числа, длину надписей в тесных местах.
- **`python3 tools/check-stopwords.py`** — стоп-слова во всех языках: строки, шаблоны, готовый сайт, скрипты, стили, `sitemap.xml`, `netlify/`. Код выхода 1, если что-то нашлось. Запускать при любом новом тексте.
- `python3 tools/build-pages.py` — только для снятых концепт-страниц (см. «Открытые вопросы»), сейчас не нужен.
- Node-инструменты: `cd tools && npm install` (esbuild, react, three, playwright). Python-инструменты картинок: numpy, Pillow, часть — opencv-python-headless и scipy.

## Публикация (GitHub → Netlify)

- Сайт подключён к репозиторию на GitHub: пуш в основную ветку Netlify выкатывает сам. Настройки — в `netlify.toml`: публикуется `site/`, команды сборки нет. Поэтому перед коммитом страницы должны быть собраны.
- Если после пуша сайт не обновился: Netlify → **Deploys → Trigger deploy → Deploy site** (или **Clear cache and deploy site**).
- Без GitHub: перетащить папку `site/` на https://app.netlify.com/drop.
- Домен: Netlify → **Domain management → Add a domain** → `tradequopartners.com`; затем либо NS-серверы Netlify у регистратора, либо `A @ → 75.2.60.5` и `CNAME www → <имя-сайта>.netlify.app`. HTTPS Netlify включает сам.
- `netlify.toml`:
  - заголовки безопасности на всё (`nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, HSTS только для этого домена, `Permissions-Policy` запрещает камеру, микрофон, геолокацию, платежи, USB);
  - кэш на год для `/assets/*`, `/vendor/*`, `/embeds/*`; `/embeds/*` — `noindex`;
  - `/assets/fonts/ghl/*` — `Access-Control-Allow-Origin: *`: эти шрифты грузят формы GHL со своего домена;
  - редиректы: `/academy/`, `/dashboard/`, `/marketing-hub/`, `/success-stories/` → `/programs/` (302); `/commission-plans/` → `/partner-terms/`; `/marketing-tools/` и `/partner-tools/` (на всех языках) → `/programs/` того же языка; `/commission-plan/` → `/partner-terms/` того же языка (301).
- `netlify/edge-functions/utm.js` Netlify находит сам, адрес задан в самом файле (`config.path = '/api/utm'`).

## Языки и тексты

18 языков (`tools/i18n/languages.json`: адрес, название, направление, письменность): английский в корне, остальные в папках `/ar/` (справа налево), `/zh-hans/`, `/zh-hant/`, `/fr/`, `/de/`, `/id/`, `/it/`, `/ja/`, `/ko/`, `/pl/`, `/pt/`, `/ro/`, `/es/`, `/th/`, `/tr/`, `/uk/`, `/vi/`. Все шесть страниц собираются на всех 18 языках: страница выходит на тех языках, для которых есть файл её строк.

- `strings/<язык>.json` — главная и общие части: шапка и меню (`fan.*`, `nav.*`, `lang.*`, `toc.*`), сравнение (`cmp.*`), How it works (`how.*`), калькулятор (`calc.*`, `inv.*`), подписи встроек (`embed.*` → `site/embeds/i18n.js`). Главный файл — `en.json`.
- `strings/<страница>/<язык>.json`: `programs/` (`pp.*`), `commission/` (`cp.*`), `ibtools/` (`ib.*`), `network/` (`net.*` и копии `ib.*` блоков с IB Tools), `influencers/` (`inf.*`).
- `tools/i18n/TRANSLATION_BRIEF.md` — бриф переводчикам: тон, глоссарий, длина.
- В начале `tools/build-i18n.py`: `PAGES` — страницы, `NAV` — меню шапки, `TOC` — оглавление каждой страницы.

Синтаксис шаблонов:
- `{{ключ}}` — текст, `{{@ключ}}` — значение атрибута, `{{> имя}}` — кусок из `partials/`, `{{faq:префикс:N}}` — N карточек FAQ, `{{json:префикс}}` — все строки с этим началом как JSON (для скриптов, которые рисуют слова сами: `net.js.*` на Partner Network).
- Системные: `{{lang}}`, `{{code}}`, `{{dir}}`, `{{root}}`, `{{home}}`, `{{embedQuery}}` (`?lang=` для встроек), `{{signupHref}}` / `{{signupNav}}` (на главной — к форме, с других страниц — на форму главной), `{{siteNav}}`, `{{langSwitcher}}`, `{{fanMenu}}`, `{{fabLinks}}`, `{{mnavLinks}}`, `{{lsheetItems}}`.
- Метки внутри строк: `<red>…</red>` (красным), `<line>`, `<hl>`, `<big>`, `<la>`, `<lb>` (первый экран главной), `<lots>`, `<rate>` (чек калькулятора); одиночные `<br/>`, `<brd/>` (перенос только на компьютере), `<year/>`, `<day/>`. Неизвестная метка останавливает сборку.
- Тайский: длинные заимствованные слова склеиваются невидимым символом (`THAI_KEEP`), чтобы браузер их не рвал.

Как поменять текст:
1. Поправить ключ в `en.json` и в каждом переводе.
2. `python3 tools/check-strings.py` и `python3 tools/check-stopwords.py`.
3. Если менялся заголовок — `python3 tools/h1-fonts.py`.
4. `python3 tools/build-i18n.py`.

## Правила

### Шрифты: Inter + Exo 2

- **Exo 2** — заголовки (с 22 декабря 2026 вместо Syncopate и Unbounded): `.tq-h1` (`clamp(22px, 3.1vw, 44px)`, начертание 800) и `.tq-h2` (`clamp(20px, 2.1vw, 30px)`, 700), заглавными, разрядка .15em. Слово шире своего места уменьшается (`data-fitw`). Один шрифт для всех латинских языков, украинского и вьетнамского: файлы `exo2*.woff2` (en, es, pt, de, fr, it, tr, pl, id) и `exo2-u*.woff2` (uk, vi, ro). Файл H1 — Exo 2 800, объявлен как 700 (`TQ H1 Exo`), поэтому правила начертаний не менялись. Ролик на главной пока со старым шрифтом.
- **Inter** (вариативный, 300–700) — всё остальное: текст, кнопки, подписи, цифры в 3D-блоках. Inter 800 объявлен отдельным именем `TQ Inter 800`. Отдельно стоящие цифры — `tabular-nums`.
- Других шрифтов на сайте нет. Шрифты из макетов (DM Sans, Fragment Mono, Raleway и др.) на страницах заменяются на Inter.
- Заголовки в других письменностях — свои шрифты (`H1_FACE` в `build-i18n.py`, переменные `--h1f` / `--h2f` в `site.css`): Reem Kufi — ar; Prompt — th; Dela Gothic One — ja; Black Han Sans — ko; ZCOOL QingKe HuangYou — zh-hans; Noto Sans TC — zh-hant. В ar, th и CJK без заглавных и разрядки, H1 крупнее в 1,45 раза, H2 — в 1,3.
- Файлы заголовков: `site/assets/fonts/h1/<шрифт>.woff2` (буквы H1, подгружается заранее) и `<шрифт>-h2.woff2` (буквы H2). `font-display: block`; пока шрифт не пришёл, строки ломаются по «подменному» `TQ Head Stand-in` (системный Arial Bold, подогнанный под ширину Exo 2: 92%, кириллица 94,5%), поэтому заголовок не прыгает. Кроме букв заголовков в файлы всегда входят цифры и латинские заглавные A–Z (английские слова в этом шрифте вне заголовков: кнопка формы, подписи сцен). Нарезать заново: `python3 tools/h1-fonts.py`.
- Текст арабского и тайского — IBM Plex Sans Arabic и Noto Sans Thai под именем `'Inter'` (`font_css`, файлы `site/assets/fonts/intl/`); CJK — системные шрифты. tr, pl, ro подгружают Inter latin-ext, uk — кириллицу, vi — вьетнамский.

### Формулировки

- Не «traders», а **clients** — во всех текстах, подписях и мета-описаниях.
- Нет слов **trade / trades / traded / trading** и **transaction**. Вместо них: order (ордер, заказ), volume (объём), «market engagement», активность клиентов.
- Нет **signals, CFD, leverage, MT4, MT5 / MetaTrader, crypto**. Вместо сигналов — «Expert Analysis», «market outlook(s)», «analysis group».
- Программа в текстах называется **«TradeQuo Partners»** (капсом — TRADEQUO PARTNERS); просто «TradeQuo» — когда речь о брокере («Why TradeQuo»).
- Цитаты сторонних отзывов — дословно, по-английски на всех языках, не правятся.
- Не писать условий, которых на сайте нет (например, ставок по уровням сети). Ссылок на tradequo.com на сайте нет.
- Названия продуктов не переводятся: IB Desk, PartnerShield, Strategy Connect, Market Outlook, TradingView Premium. Слова, нарисованные на картинках макетов (экраны телефонов и т. п.), остаются английскими.

### Стоп-слова (проверяет `tools/check-stopwords.py`)

- **Английские — в тексте любого языка:** trade, trades, traded, trader, traders, trading, signal(s), CFD(s), leverage, MT4, MT5, MetaTrader, transaction(s), crypto. Исключения — только названия TradeQuo… и TradingView.
- **Свои слова каждого языка:**
  - es: operar, operación, operador, negociar, negociación, transacción, comerciar, comerciante, señal, negocio, apalanc-, cripto
  - pt: operar, operação, operador, negociar, negociação, transação, comerciante, sinal / sinais, negócio, alavanc-, cripto
  - fr: trader, négoci-, transaction, opération, signal / signaux, levier, crypto, «intervenir sur les marchés»
  - it: trader, negozia-, transazione, operazione, leva, segnal-, cripto
  - de: Trader-, Handel-, Händler-, Transaktion-, Signal-, Hebel-, Krypto
  - pl: trader-, handel / handl-, transakcj-, sygnał-, dźwigni-, obrót, krypto
  - ro: trader-, tranzac-, semnal-, levier-, cripto
  - tr: trader-, işlem-, ticaret-, tüccar-, sinyal-, kaldıraç-, alım satım, kripto
  - uk: трейд, торг, сигнал, плеч, крипт, транзакц, угод
  - vi: giao dịch, tín hiệu, đòn bẩy, tiền điện tử, tiền mã hóa, tiền số, mua bán, kinh doanh
  - id: perdagangan, berdagang, sinyal, transaksi, jual beli, kripto
  - th: เทรด, ซื้อขาย, การค้า, สัญญาณ, เลเวอเรจ, คริปโต, ธุรกรรม
  - ar: تداول، متداول، إشار، رافعة، كريبتو، مشفر، معامل، صفق، تجار، تاجر، عملات رقمية، ميتاتريدر، صرف
  - ja: トレード, トレーダー, トレーディング, 取引, 取り引き, 売買, 約定, シグナル, 信号, レバレッジ, 暗号資産, 仮想通貨, トランザクション, メタトレーダー, 相場
  - ko: 트레이딩, 트레이더, 트레이드, 거래, 매매, 체결, 시그널, 신호, 레버리지, 암호화폐, 가상화폐, 트랜잭션
  - zh-hans: 交易, 成交, 买卖, 操盘, 贸易, 信号, 杠杆, 加密货币, 数字货币, 虚拟货币
  - zh-hant: 交易, 成交, 買賣, 操盤, 貿易, 訊號, 信號, 槓桿, 加密貨幣, 數位貨幣, 虛擬貨幣
- В коде (`site/assets/`, `netlify/`) ищутся английские слова, в том числе в комментариях, именах и цветах (`#cfd…` читается как «cfd»).

### Отступы и размеры блоков

- **Все блоки, кроме первых экранов, на компьютере (от 1100 px) — 85%** (владелец 22.12.2026: «размер как на White Label, но на 15% меньше, единый для всех»). `site.css`: `[data-screen-label]:not([data-hero]):not([data-fullsize]) { zoom: .85 }` — уменьшается всё в блоке, и слова, фон остаётся во всю ширину. Первые экраны помечены `data-hero` (7 страниц), закреплённая сцена Infinite Flow на главной — `data-fullsize` (заполняет окно); числа главной (`#signup [data-numbers]`) внутри первого экрана тоже 85%. Мини-формы GHL (`.tq-mini`) возвращены к 100% (`zoom: 1/.85`), чтобы в форме ничего не менялось. Скрипты, которые переводят размеры со страницы в стили, читают их в пикселях самого блока (`currentCSSZoom`, `offsetWidth/Height`): линия How it works, подгонка блоков `startBlockStd`, орбита Influencers, IB Tools (передача стратегий, линза чёрной дыры), строки карточек программ. Телефоны и планшеты — 100%, без изменений.
  - **Нижний предел мелкого текста в блоках 85%** (владелец 22.12.2026, все страницы и языки, компьютер от 1100 px): на экране текст для чтения не меньше 14 px, мелкие подписи и номера не меньше 12 px, бейджи капсом не меньше 10 px. `landing.js`: `startTextFloor` и список `FLOOR` (селекторы по группам) — только поднимает, учитывает все уменьшения над словом (`zoomAt`: 85% блока и зум картинки `[data-cb]`, внутри неё размер пишется через `--cbk`); подписи в две строки (`[data-sub2]`, `.tp-sub`, `.tp-final__sub`, `.tp-dome-copy__sub`) держит `startTwoLine` (тот же порог 14 px). Не тронуты картинки-макеты: экраны телефонов (IB Tools, Influencers, White Label), чек калькулятора, лента Outlook, счёт TradingView, подписи 3D-сети, калькулятор-чемодан, звёзды и инициалы отзывов; кнопка-ремень Trips (`.inf-belt__t`, 11,2 px) — в длинных языках шире не помещается. Проверено: 7 страниц × 18 языков на 1100 и 1440 — ничего не обрезано и не вылезает. 24.12.2026: сначала все замеры, потом все записи (раньше чтение и запись чередовались, и PageSpeed на компьютере показывал «принудительную компоновку»); результат тот же, проверено на 10 страницах.
  - **Один блок — один экран (владелец 24.12.2026, на всех страницах: `<main data-rhythm>` во всех шаблонах)**: в `site.css` у каждого обычного блока верхнего уровня (не первый экран, не `data-fullsize`, не закрывающие `.tp-night-sec`, `#reach`, `#star`) `min-height` = 90% окна под шапкой 64 px, но не больше 1000 px на экране (деление на .85 — зум блока масштабирует и единицы окна), содержимое по центру (`align-content: center`). `startBlockStd` (landing.js) меряет блок без этого минимума, поэтому размер содержимого не меняется. For Influencers: отступ блоков поровну сверху и снизу (было 0 сверху и два снизу), иначе содержимое стояло бы выше середины. Главная: «The program in numbers» (внутри секции первого экрана) поднят на 110 px макета, где волны гаснут, и начинается у нижнего края окна; он тоже на экран, нижний отступ секции убран. Телефоны и планшеты не затронуты (от 1100 px). Первый экран (`[data-rhythm] > [data-hero]`) не ниже окна под шапкой (`100svh − 88px`, он начинается в 88 px), содержимое по центру — короткий первый экран For Influencers, Partner Terms, White Label больше не показывает следующий блок (IB Tools: высоту первого экрана задаёт его скрипт, до окна не хватает ~45 px).
  - **Меньше перекладок (PageSpeed, 24.12.2026)**: `afterFonts(f)` в landing.js — повторный запуск подгонок после шрифтов только если шрифты ещё грузятся (иначе `fonts.ready` уже выполнен и запускал бы их второй раз сразу); подгонка блоков `startBlockStd` запоминает ответ (`el._cbFit`) и не ищет заново, если ширина и высота блока не изменились. На главной 109 → 71 перекладка. Картинки: `tools/img/variants.py` — уменьшенные копии тёмного логотипа (`logo-partners-dark-360/480.webp`, в подвале, сравнении и чеке калькулятора через `srcset` + `sizes`) и шестиугольников цифр (`numbers/hex-N-321/482.webp`), `hero6m/87.avif` пересжат (34,5 → 28 КБ).
- Между блоками всех страниц одно расстояние `--tq-gap` (начало `site.css`): 128px на телефонах (до 640px), от 641px — `clamp(102px, 14vw, 202px)`. Каждый блок держит половину (`--tq-half`) над своим содержимым и под ним, от последнего блока до подвала — половина. То же число повторено в `ib-hole.js` (`capTop`). Новым секциям свои отступы не нужны: `.tp-sec` / `.tp-night-sec` (`partner.css`) или `var(--tq-half)` уже их дают.
- Два стандарта размера блоков на компьютере (от 901px; телефоны, планшеты и первые экраны не затронуты):
  1. **Текст с одной стороны, картинка с другой** (FAQ тоже): переменные `--sp-*` — ширина `--sp-w`, колонки текста и картинки .46 / .54, заголовок `--sp-h2` (9,4% колонки текста), текст `--sp-p` (3,4%), картинка не больше `--sp-vw` × `--sp-vh`, интерфейс — до `--sp-hmax` в высоту.
  2. **Заголовок сверху, картинка по центру:** весь блок высотой около `--cb-h` = `min(40vw + 240px, 893px)`. Картинка помечается `data-cb="<насколько может уменьшиться>"` (0.5 для картинок, 0.75–0.8 для интерфейса с мелким текстом), `startBlockStd` в `landing.js` уменьшает её через `zoom`, пока блок не войдёт.
- Подгонка 21.12.2026 под IB Tools: Partner Programs — над сравнением половина промежутка, а не целый (`.pf .tq-cmp-sec`, от 900px); Partner Network — `<net-chain>` с `data-cb="0.6"` (блок 1008 → 815px); общий блок сравнения `partials/compare.html` — `data-cb="0.7"` (Partner Terms «More than commission» 869 → 834px). For Influencers уже по стандарту («How it works» выше на 55px — меньше 60% чат не уменьшается, иначе не прочитать).
- Подзаголовки — в две ровные строки: `startTwoLine` (`[data-sub2]`, `.tp-sub`, `.tp-final__sub`, `.tp-dome-copy__sub`); `<brd/>` задаёт перенос на компьютере.
- На телефонах зона нажатия не меньше 44px (раздел «Phones: tap areas» в `site.css`).
- Анимации и 3D работают, только пока блок на экране. При «уменьшить движение» всё стоит, показан конечный кадр.

## Общие части страниц

- **Шапка** (`.tq-head`, липкая; при прокрутке компактнее, на время переворота Infinite Flow уезжает вверх — `startStickyHead`): логотип TRADEQUO PARTNERS — `site/assets/head/logo-partners.webp` (в 2 раза больше своего размера на экране, для компьютеров) и для телефонов `logo-partners-m.webp` (в 3 раза) ← `python3 tools/head-logo/make.py` (из `tools/head-logo/design.webp`); полоса и кнопки — `assets/head/bar.webp`, `lang.webp`, `cta.webp`. Меню — `NAV`: Home, Partner Programs, Partner Network, Influencers, Partner Terms, IB Tools; текущая страница отмечена. Скрипт `partials/navfit.html` меряет шапку: если ряд не помещается, ставит `html.tq-navmenu`, и страницы уходят в меню кнопки языка (ниже 1140px — всегда).
- **Телефоны (до 640px):** `partials/mnav.html` — кнопка ☰ слева, меню на весь экран (`.tq-mnav`), круглая кнопка языка справа внизу (`.tq-lfab`) и окно языков снизу (`.tq-lsheet`: поиск, флаги из спрайта `assets/lang/flags.webp` в порядке `languages.json`); поведение — `startPhoneNav`.
- **Оглавление страницы** (`TOC`): на компьютере — веер справа внизу (`partials/fan.html`, `fan-blade.html`), ниже 1140px — красная кнопка (`{{fabLinks}}`, `startFab`), на телефонах его нет.
- **Логотип в других местах** ← `python3 tools/head-logo/lockups.py`: `assets/logo-partners-dark.png` (светлый фон: 404, «Move your network»; в подвале, сравнении и чеке калькулятора — его уменьшенная копия `logo-partners-dark.webp`, 720 px, 14 КБ вместо 40), `logo-partners-light.png` (тёмный фон: плашка TradeQuo × TradingView на IB Tools, гравировка Infinite Flow), `logo-partners-metal.webp` (финальный кадр ролика). `site/og.png` ← `python3 tools/og/lockup.py` (из `tools/og/og-src.png`).
- **Общие блоки:** How it works (`partials/how.html`, `how.*`, линию ведёт `startHowLine`; шаг, до которого линия ещё не дошла, без `data-on`: слова серые, но читаемые — контраст для проверок, иконка бледная); сравнение «Other programs vs TradeQuo» (`partials/compare.html`, `cmp.*`; карточка и иконки `assets/compare/*.webp` ← `python3 tools/compare/make.py`); FAQ (`partials/faq-card.html`, стекло `.tq-glass`); финальный тёмный блок `.tp-night-sec`; стеклянная кнопка `.tq-gbtn` (`assets/cta/glass-dark.webp` ← `python3 tools/cta-glass/make.py`).
- **Автоперевод браузера** разрешён; переключатель «Auto-translate» в меню языков запоминает выбор (`localStorage` `tqNoTranslate`), скрипт в `partials/head.html` тогда ставит `translate="no"`.
- **Переходы между страницами** — обычные ссылки; `transition.js` подгружает следующую страницу заранее при наведении, касании или фокусе на `a[data-page-link]`.

## Главная (`/`)

Шаблон `tools/i18n/landing.html`, строки `strings/<язык>.json`, стили `site.css`, скрипт `landing.js`. Блоки по порядку:

1. **`#signup`** — первый экран и стеклянная карточка с формой (`#apply`), см. ниже. Под ними «The program in numbers» (`[data-numbers]`, `.tq-num`): шесть стеклянных шестиугольников `assets/numbers/hex-1…6.webp` и кнопка «Estimate your earnings» `assets/numbers/cta.webp` (к калькулятору) ← `python3 tools/numbers/hex.py` (из `tools/numbers/design.webp`). Цифры — в разметке, подписи — `embed.crys.*`. 3 в ряд, на телефонах 2; на узких экранах кнопку уменьшает `startNumbersCta`.
2. Лента уведомлений `[data-toasts]` — выключена (`hidden`), см. «Открытые вопросы».
3. **`#reviews`** «Rated where clients talk» — пять карточек (разметка и цитаты прямо в `landing.html`): TopBrokers, Trustpilot, Myfxbook, DailyForex, FastBull. Стекло карточки — 9-slice `assets/reviews/card-glass.webp` ← `python3 tools/reviews/card.py` (из `cards-design.webp`); логотипы — `assets/reviews/`. От 1180px пять в ряд, уже — ряд листается пальцем и мышью (`startReviewsRow`).
4. **`#calculator`** — `partials/calc-open.html`, `calc-body.html`, `calc-close.html`, заголовок `calc.title`. Картинки `assets/calc/printer.webp` (чек, 9-slice), `knob.webp`, `button.webp` ← `python3 tools/calc/receipt.py` (из `tools/calc/design.webp`); стили — раздел «Payout calculator» в `site.css`. Расчёт (`startCalculator`): лоты на клиента × клиенты × $7.50 (`RATE`); день — 1/30 месяца, год — 12 месяцев (`PER`). Число «$7.50» в тексте — строка `inv.rebateCalc`; если ставка меняется, правьте оба места и суммы в примерах на Partner Terms. Тот же калькулятор стоит на Partner Terms.
5. **`#how`** — три шага (общий блок).
6. **`#film`** — ролик видеофайлом: `assets/film/tradequo-film-1080.mp4`, `-1440.mp4` (для крупных экранов), `-1080.webm`, заглушка `tradequo-film-poster.webp`; кнопки плеера и зерно поверх — `startFilm`. На телефонах (до 640px) блока нет. Как обновить — в «Встройки».
   - 24.12.2026: под роликом кнопка «Become a partner ↗» по макету владельца (`.tq-film-cta` → `#signup`, текст `nav.cta` на всех языках): чёрная карточка, белые слова и стрелка, под ними тонкая дуга (SVG) от глянцевого красного шарика, красная переходит в белую и гаснет; при наведении стрелка сдвигается, шарик светится ярче; в арабском стрелка зеркальная. Блок видео на телефонах скрыт — кнопка вместе с ним. Код цвета `#fbfcfd` (influencers.css) и точка растяжки `#d0cfd3` сдвинуты на шаг: в них было «cfd».
- **Ещё три кнопки «Become a partner» по макетам владельца (24.12.2026)**, стили в конце `site.css`, текст `nav.cta` живой, `.tq-cta-row` по центру под блоком; картинки ← `tools/ctas/make.py` (исходники макетов там же): главная, под отзывами — три красные звезды (`assets/ctas/stars.webp`, увеличены ×2 нейросетью, белое убрано), подчёркнутые слова, черта переходит в стрелку `↗` (`.tq-stars-cta`); Partner Network, под радаром — тёмная стеклянная плашка (`ctas/radar-pill.webp` + `-1x`, слова стёрты по пикселям), циферблат нарисован поверх кодом: кольца, две точки, красный луч вращается (`tqRadarSweep`, 3,2 с) (`.tq-radar-cta`); Partner Terms, под выплатами — слова и линия из 4 стеклянных шариков: красная искра бежит от первого к последнему, шарики загораются по очереди и остаются красными, потом все гаснут, по кругу 6 с (`.tq-dots-cta`, `tqDot1…4`, `tqDotsRun`, `tqDotsFill`). При «меньше движения» — без анимаций (шарики красные). На узких телефонах звёзды и текст уменьшаются по ширине; проверено на 18 языках (1440 и iPhone SE).
- **Телефоны: блок в один экран (владелец 24.12.2026, начато с главной)**: «Everything you need to grow» — шесть карточек в одну ленту, листается вбок с привязкой к карточке, следующая выглядывает (`[data-fan] [data-fan-stage]` во `@media (max-width: 640px)`), нажатие-увеличение там выключено; под лентой точки (`.tq-fan-dots`, `startFanDots` в landing.js). Блок 1210 → ~440 px. Дальше по плану: «Who it's for», «How it works» и «Incentive trips» на For Influencers, «Paid every day», «TradingView Premium».
7. **Infinite Flow → «Everything you need to grow»** (`[data-flip-track]`, `startFlip`): встройка `embeds/infinite-flow.html` переворачивается в тёмную панель с веером из шести карточек (`offer.title`, `perk2.N.*`); картинки `assets/perks2/*.webp` ← `python3 tools/perks-v2/make.py` (тот же скрипт кладёт картинки карточек в ролик, `embeds/tradequo-film.html`). Кнопка `.tq-dock` (`dock.*`). Якорь оглавления — `#dashboard`.
8. **`#faq`** — пять вопросов (`faq.*`), слева стеклянный логотип — статичная картинка `assets/faq-logo.webp`.
9. **`#reach`** — финальный призыв (`reach.*`) на звёздном небе (`startStars`), кнопки к форме и к калькулятору.

### Первый экран главной

- **Компьютеры (от 1100px), `.tq-hs` слева и карточка справа (владелец, 23.12.2026: на большом экране акцент на процессе):**
  - H1 «How our partner program works» (`hs.h1`) в виде подписи с красной чертой; три шага шрифтом заголовков: 01 `hs.s1` + значок ссылки и `hs.pill`, 02 `hs.s2` (слово в `<hl>`), 03 `hs.s3` (фраза до цифры в `<run>`, цифра в `<big>`) + `hs.s3b`. Турецкий шаг 03 — «En fazla %87 spread geliri kazanın.».
  - Бегущая линия (владелец, 23.12.2026), круг 6 с, по 2 с на шаг: под «INVITE CLIENTS» (`.tq-hs__run`) бежит красная линия, слова чуть увеличиваются (×1.035) и краснеют (значок ссылки — вместе с ними); затем то же со словом шага 02 (`.tq-hs__hl`), затем с фразой шага 03 до «87%» включительно (`<run>`); и снова (`tqRunZ1–3`, `tqRunL1–3`, `tqRunC1`). «87%» красная всегда. Как только посетитель в форме (фокус ушёл в окно GHL или в карточку), анимация останавливается (`.tq-hs.is-still`, скрипт после карточки). При «уменьшить движение» линии нет, слово шага 02 и цифра красные.
  - Размеры — в пикселях макета: `--u` = min(ширина страницы, 1440px) / 1774; размер шагов × `--hsk` (.74; ar, th и CJK — .8). Шире 1440px шаги и карточка остаются размером как на 1440.
  - Подпись карточки `card.note` на компьютере вдвое крупнее (max(22px, 37u), в две строки, часы в начале). Окошко формы не бывает ниже заглушки (413px), кроме экрана «спасибо».
  - Первый кадр без пустот: стекло карточки и кнопка заглушки запрашиваются сразу (preload); у карточки нет анимации появления.
  - Фон — два слоя у краёв экрана: складки слева `assets/hero4/bg-l.webp` ← `python3 tools/hero4/make.py` (из `tools/hero4/design.webp`) и рябь справа `assets/hero5/bg-r.webp` ← `python3 tools/hero5/bg.py` (из `tools/hero5/design.webp`); низ уходит в белый.
  - Карточка: стекло `assets/hero5/card.webp` ← `python3 tools/hero5/card.py` (9-slice, тень рисует CSS), ширина `--cw` = max(400px, 640u). Заголовок `card.title`, форма GHL, под ней `card.note` («We’ll get in touch within 2 minutes», значок часов).. В арабском карточка тоже справа.
- **Телефоны и планшеты (до 1100px), `.tq-hm`:**
  - Макет: `tools/hero6m/design.webp` (владелец, 23.12.2026). Метка `hm.label`; H1 `hm.h1` по центру в четырёх красных уголках на всю ширину (фон `.tq-hm__h1` из 8 градиентов): строка `<la>`, под ней на своей строке красная кристальная «87%» (`assets/hero6m/87.avif` 35 КБ, запасной `87.webp` 78 КБ для браузеров без AVIF через `image-set`; для турецкого `87-tr.*` ← `python3 tools/hero6m/cut87.py`, вырезана из макета вместе с отражением; заранее не запрашивается: на медленном телефоне это задерживало шрифты и первую отрисовку на 0,2 с), строка `<lb>` с красной точкой. Турецкий H1 — «En fazla %87 / spread geliri.» (суффикс «’ye» нельзя отрывать от числа).
  - Шаги: 01 `hs.s1` + красный значок ссылки и `hs.pill` (без стеклянной плашки), 02 `hm.s2` + `hm.s2b`, 03 `hm.s3` (без красного). Линий между шагами нет. Кнопка `.tq-hm__cta` (`nav.cta`) → `#apply`.
  - Бегущая линия как на компьютере (владелец, 23.12.2026), круг 6 с, по 2 с на шаг: под «INVITE CLIENTS» бежит красная линия, слова краснеют и чуть увеличиваются (×1.035); затем то же со словом шага 02 (`<run>` в `hm.s2`: engage / participan / aktiv…), затем с «daily» шага 03 (`<run>` в `hm.s3`); и снова (`tqRunZ1–3`, `tqRunL1–3`, общие с компьютером). Линий под шагами нет (владелец, 23.12.2026). Каждые 9 с блик по «87%» и тусклый красный свет по кнопке.
  - Телефоны (до 640px): низ кнопки всегда не ближе 8px к верху кнопки языка (её значок EN: окно − 86px − safe-area). Лишняя высота делится на три: над меткой, между уголками и шагами, под кнопкой. Планшеты: весь блок вместе по центру.
  - Высота окна: `--vh0` = min(`--tq-vh`, 100svh); `--tq-vh` = min(innerHeight, высота области для закреплённых элементов — её меряет пустой fixed-блок, второй раз сразу после первого экрана). В некоторых браузерах innerHeight больше видимой области (нижняя панель браузера: телефон владельца, 23.12.2026) — тогда кнопка уезжала под кнопку языка.
  - Масштаб `--d`: по ширине (ширина − 32px) / 874, по высоте — чтобы всё от верха первого экрана до низа кнопки вошло (`--hu` 1237 единиц макета; `--hk` 1.023 у th, ar, ja, ko, zh; низ — `--tq-fab`), не больше .62px.
  - Высота окна `--tq-vh` берётся при открытии и меняется только при смене ширины (поворот): экранная клавиатура не сжимает первый экран.
  - Фон: складки `hero4/bg-l.webp` слева внизу, рябь `hero5/bg-r.webp` в правом верхнем углу.
  - Карточка с формой — под первым экраном, ширина `min(560px, ширина − 32px)`, до 520px на 12,5% меньше, заголовок по центру.
  - Скрипт после секции: ссылки `#apply` и `…#signup` на экранах до 1100px плавно ведут к карточке (0,9–1,3 с, карточка встаёт в 12px под шапкой; касание или колесо останавливает; при «уменьшить движение» — сразу). Внутри первой секции страница сразу встаёт у карточки, а секция `#signup` доезжает до места CSS-переходом `transform`: его рисует сам браузер, поэтому движение плавное и на занятом телефоне (прокрутка скриптом по кадрам на телефонах дёргалась). Из других мест страницы — прокрутка скриптом, как раньше.
- В каждый момент видим один H1 (второй скрыт CSS).

### Форма заявки на главной (GoHighLevel «TQP-IB»)

Форма — CRM GoHighLevel в iframe (`https://api.leadconnectorhq.com/widget/form/oATPdPZdtyA4pG1R67Oi`, `data-form-name="TQP-IB "`), её скрипт `https://link.msgsndr.com/js/form_embed.js` подгоняет высоту окна. Поля, проверка, экран «спасибо», заявки и автоматизации — в GHL; форма одна на все 18 языков. Её вид задаёт Custom CSS в GHL (`tools/ghl/tqp-ib.css`, см. ниже). Всё на сайте — в `#signup` в `landing.html` (загрузчик — `<script>` сразу после iframe) и в `site.css`.

- **Ранняя загрузка:** первыми в `<head>` главной — `preconnect` к `link.msgsndr.com`, `preload` `form_embed.js`, `dns-prefetch` к `stcdn.leadconnectorhq.com` (к `api.leadconnectorhq.com` предподключения нет: окно формы открывает своё соединение, страничное не использовалось). Затем самая крупная картинка первого экрана с высоким приоритетом: складки `hero4/bg-l.webp` на экранах до 1100px, вихрь `hero5/bg-r.webp` шире. Оба файла Exo 2 (H1 и H2) подгружаются заранее (`h2Preload` у главной в `build-i18n.py`). Адрес формы ставится загрузчиком сразу, как браузер дочитал до него.
- **UTM:** к адресу формы добавляются `utm_*` из cookie `tq_utm` и из адреса страницы (адрес страницы важнее).
- **Место под форму:** рамка `[data-ghl-box]` сразу высотой формы: `H0` = 455px (406px на экранах до 520px, где CSS в GHL уменьшает форму) или высота с прошлого визита из `localStorage` `tq_ghl_h4` (только если она в пределах 60px от `H0`). Окно сдвинуто вверх на `CUT_T` = 26px и обрезано снизу на `CUT_B` = 16px: CSS в GHL оставляет над полями 26px, под кнопкой 36px, на сайте под кнопкой остаётся 20px для её свечения.
- **Заглушки** `.tq-ghl-skel` — копия формы: подписи и подсказки полей (тексты в `data-t` у `<i>`, `<b>`, `<u>` в `landing.html`), иконки, красная кнопка `assets/ghl/apply-545.webp`. Если в GHL поменяли подписи или подсказки, поменяйте их и здесь; если поменялась высота формы — `H0` в загрузчике.
- **Окно скрыто**, пока загрузчик не поставил `.is-ready` (`#signup [data-ghl-box]:not(.is-ready) iframe { opacity: 0 !important }`): скрипт GHL сам делает окно видимым раньше времени.
- **Когда показывается:** скрипт GHL сменил высоту окна, высота похожа на форму в нашем оформлении (±45px от `H0` или от запомненной) и держится 250 мс; тогда — сразу, если страница формы загрузилась, иначе через 450 мс. Если оформление так и не пришло — через 1,5 с после первой смены высоты; в любом случае не позже 4 с. Заглушки и форма меняются за один кадр.
- **Защита от старого CSS (`TALL` = 2000):** высота 2000px и больше и высота меньше 200px до показа не считаются формой. Старая версия CSS в GHL растягивала форму на 2600px, пока выбиралась страна; проверка оставлена на случай, если в GHL вставлена старая версия.
- **После показа** карточка плавно следует за высотой формы (не ниже 60px). Если высота меньше 0,7 × `H0` (экран «спасибо»), карточка получает `.is-sent`: без `min-height` и без строки `card.note`. Высота формы, продержавшаяся 1,2 с, запоминается (если в пределах 90px от `H0`).
- **Сигнал остальной странице:** по `load` окна ставится `html[data-ghl-loaded]` и событие `tq:ghl`. После него (не позже 4 с) `landing.js` начинает греть Infinite Flow, чтобы 3D не отнимал канал у формы. На сенсорных экранах ни одна 3D-сцена не стартует, пока `#signup` на экране.

## Partner Programs (`/programs/`)

Шаблон `programs.html`, строки `strings/programs/<язык>.json` (`pp.*`), стили `partner.css`.

1. **`#programs`** — H1 и три стеклянные карточки программ (Introducing Broker, Partner Network, White Label): `partials/prog-cards.html`; скрипт внутри натягивает текстуры `assets/programs/glass-1…3.webp` по рядам карточки до первой отрисовки. Текстуры вшиты в partial как data URI: после их замены — `python3 tools/programs/glass-inline.py`, потом сборка. Кнопки — `.tq-gbtn` (тёмное стекло). Подгонка текста — `startFitWide`, на телефонах карточки листаются (`startProgSwiper`), подзаголовок короче (`pp.hero.subShort`).
2. **`#who`** «Who it's for» — карточка с «барабанами» фраз (`pf-dr`, `startWhoFlow`, `pp.who.*`, `pp.dr.*`), матовый металл `assets/programs/brushed.webp` ← `python3 tools/who-metal/make.py`.
3. **`#benefits`** — сравнение (общий блок), заголовок `pp.ben.title`.
4. **`#why`** «A broker clients trust» — купол `embeds/trust-dome.html` (заглушка `assets/posters/trust-dome.webp` ← `cd tools && node render-program-posters.mjs`), четыре цифры `[data-stat]` (`embed.crys.*`), подписи рисков у купола `embed.dome.r1–r4`; кнопки «Join 30K+ partners» (`.tp-c3d`, `startCta3d`, `pp.cta.join`) и «Read the reviews» (→ отзывы на главной).
5. How it works. 6. **`#questions`** — `pp.faq.1–5`. 7. Финальный блок.

## Partner Network (`/partner-network/`)

Шаблон `network.html`, строки `strings/network/<язык>.json` (`net.*`; слова, которые рисуют сцены, — `net.js.*`, страница кладёт их в `<script id="tq-t">`), стили `network.css` + `partner.css`.

1. **`#start`** — хиро: холст `<logo-zoom>` (`assets/js/logo-zoom.js`, исходник макета — `tools/network/logo-zoom-design.js`), знак `assets/network/logo-mark.webp`. Кнопка «Become a partner» по макету владельца (22.12.2026): тёмная глянцевая капсула, слева красная «сеть» из трёх шаров (inline SVG `.nh__mol`, выступает над капсулой), справа красный шар с плюсом (`.nh__add`); стороны логические — в арабском зеркально. На телефоне части меньше, и кнопка поднята над кнопкой языка (отступ снизу 82 px), проверено на 18 языках при 320 px.
   - Стеклянные кнопки по макетам владельца (22.12.2026): в `#pays` под схемой «Start earning · paid daily, every tier» (три стеклянные капсулы, красная бусина, красный шар со стрелкой), в `#move` под таймером (`.nm__go`, своя строка сетки после часов; владелец 22.12.2026: сначала слова, потом таймер, потом кнопка) «Move my network • 2 min» (капсула с красной кромкой, ручка из шести точек). Картинки без слов (`assets/network/cta-earn.webp`, `cta-move.webp` и зеркальные `-rtl` для арабского ← `tools/network/cta/cut.py` из `earn-design.webp`, `move-design.webp`) — фоном в три части (`border-image`: края как есть, середина тянется под слова); слова живые, на 18 языках (`net.pay.cta1/2`, `net.move.cta1/2`). Размер — `--s`; скрипт внизу `network.html` уменьшает кнопку целиком под ширину блока, а если слова стали бы мельче 13 px, прячет часть после точки (`.is-short`). Обе ведут к форме.
2. **`#why`** — сравнение (общий блок).
3. **`#pays`** «One network. Every tier pays.» — `<net-chain>` (`assets/js/net-chain.js`), слои `assets/network/chain/*.webp` ← `python3 tools/network/chain_scene.py` (из `tools/network/chain-src/`). Пять сцен; имена и суммы — демонстрационные.
4. **`#find`** — радар `<net-radar>` (`assets/js/net-radar.js`), слои `assets/network/radar/base.webp`, `sweep.webp`, `hub.webp` и `radar.json` ← `python3 tools/network/radar_scene.py` (из `tools/network/radar-src/design.webp`). Грузится за 600px до блока.
5. **`#move`** — перенос сети, 3D: `<net-move>` (`assets/js/net-move.js`, three.js из `vendor/three@0.184.0`, грузится за 400px до блока), знак `assets/network/move/tq-mark.webp`; исходник макета — `tools/network/move-src/`.
6. **`#branches`** — Network insights с IB Tools (`ib-insights.js`, `ib.ins.*`).
7. How it works. 8. **`#questions`** — `net.faq.1–7`. 9. Финальный блок.

## For Influencers (`/for-influencers/`)

Шаблон `influencers.html`, строки `strings/influencers/<язык>.json` (`inf.*`), стили `influencers.css` + `partner.css`, скрипт `orbit.js`. Оглавления у страницы нет. Картинки — в `site/assets/influencers/`, инструменты — в `tools/influencers/`.

1. **`#hero`** — картинка `hero-{666,998,1331}.webp` ← `hero_v2.py` (из `hero-design-v2.webp`); кнопка-клавиша `.inf-btn--key`.
   - 24.12.2026: на компьютере (от 1100 px) первый экран на всё окно, содержимое крупнее на 12% (`zoom: 1.12` у `.inf-hero__in`) и выше: свободное место делится 1 сверху к 4 снизу (`::before` / `::after` во flex-колонке) — от шапки до заголовка на треть меньше (244 → 163 px на 1903×899). Проверено на 18 языках при 1100, 1280, 1440: ничего не вылезает.
2. **`#platforms`** «Wherever your audience is» — сцена с орбитой, три платформы (Instagram, Telegram, YouTube): `orbit-<платформа>-{1100,1774}.webp` и `orbit-*-ext-*.webp` ← `creators.py` (картинку YouTube готовит `youtube.py`). На телефонах (до 640px) вместо сцены — карточка `asm-*.webp` ← `audience_m.py`. Кнопка «Accept invitation» — `btn-accept-{700,1270}.webp` ← `accept_btn.py`.
3. **`#numbers`** «Three numbers» — стеклянные строки `nums-row.webp` и красный металл цифр `nums-red.webp` ← `nums_glass.py`; ∞ — маска `nums-loop-*.svg`.
4. **Калькулятор:** на телефонах `#calc-phone` (стеклянный чемодан, `calc-*.webp` ← `calc_case.py`), с 641px `#calc` (металлический кейс со стеклянной крышкой, `case2-*.webp` ← `case2.py`). Расчёт в `orbit.js`: клиенты × `LOTS` (130 лотов в месяц) × `RATE` ($7.50).
5. **`#how`** «So simple it fits in a DM» — анимация переписки (`orbit.js`), картинки `dm-*.webp`.
6. **`#trips`** Incentive trips — `trips-{520,780,1040}.webp` ← `trips.py` (из `trips-design-2.webp`); вода в «ON US.» — `nums-water-*.webp`.
7. **`#questions`** — `inf.faq.1–6`.
8. Финальный блок (`.inf-final`, только на телефонах).
9. **`#star`** «Next star» — `star-band-*.webp`, `star-scene-console-770.webp`, для телефонов `star-footer-m-*.webp` и `star-console-680.webp` ← `star_black.py`. `star_scene.py`, `star_footer.py`, `star_planet.py` — прежние дизайны, пишут в те же файлы: не запускать.
   - 24.12.2026 (владелец: переход из FAQ в ночь «без красоты», нужен как на главной из тёмного в FAQ): от 641 px над картинкой полоса `--fade` (220–380 px): плавный переход из фона FAQ `#f3f2f7` в ночь картинки `#020204` (21 точка, ease-in-out, `.inf-star::before`), красное свечение на линии, где начинается ночь (`.inf-star::after`, мягкий эллипс 60% ширины, `1.5 × --fade` в высоту), звёзды над полосой — холст `[data-star-sky]` (orbit.js: на компьютере серые на светлом и белые на тёмном, яркие — четырёхлучевые искры, как на главной). Картинка начинается сразу с полной ночи. Низ так же (владелец: «нижняя граница не очень»): низ картинки гаснет в ночь фона под ней, дальше такая же плавная полоса `--fade` из ночи в белый страницы (фон `.inf-star`), слабое красное свечение на линии, свои звёзды — второй холст `data-star-sky="foot"` (белые на ночи, серые на светлом). Телефоны без изменений.

## Partner Terms (`/partner-terms/`)

Шаблон `commission.html`, строки `strings/commission/<язык>.json` (`cp.*`), стили `partner.css`, скрипты `plan.js`, `ghl-mini.js`.

1. **`#earnings`** — H1 `cp.earn.h1` и три карточки-примера (Content creator, Group owners, Education business). Суммы записаны в разметке и не пересчитываются: клиенты × лоты × $7.50, день — 1/30 месяца, год — 12 месяцев. Наклон, выбор и свайпер на узких экранах — `plan.js`.
2. **`#calculator`** — тот же калькулятор, что на главной, заголовок `cp.hero.h1`.
3. **`#payouts`** «Paid every day. No fees.» — четыре шага (`cp.pay.*`), подсветка по очереди раз в 1,9 с (`[data-stepper]`, `startSteppers`).
4. **`#perks`** — «More than commission» и сравнение (общий блок).
5. **`#join`** — мини-форма GHL (см. ниже), заголовок и строка `cp.join.*`.
6. How it works. 7. **`#questions`** — `cp.faq.1–6`. 8. Финальный блок.

## IB Tools (`/ib-tools/`)

Шаблон `ibtools.html`, строки `strings/ibtools/<язык>.json` (`ib.*`), стили `partner.css`, скрипты `ib-copy.js`, `ib-insights.js`, `ib-hole.js`. Фон страницы — серый блоков (`.tq-ibpage`).

1. **`#desk`** — хиро: H1, кнопка «Become a partner» (`.tq-rglass`) и сравнение «Other programs vs Our IB program»: картинка `assets/ib/hero-vs.webp` (телефон — `hero-vs-m.webp`) с живыми словами поверх (`ib.win.*`, `ib.top.*`). Пересборка картинок: `cd tools/ib-hero && python3 erase.py && python3 compose.py`, затем `python3 glow.py` (ровное красное свечение на картинке для телефона), `python3 lockup.py` (логотип), `python3 inline-vs.py` (лёгкая копия как data URI в `partner.css`, метки `TQ-VS-LQ`), потом сборка.
2. **`#network`** — сеть Sub-IB: статичный SVG `partials/ib-net-svg.html` и `ib-net-svg-m.html` ← `cd tools && node build-ib-net.mjs`; кнопка-таймер «Start» (`startStartTimer`).
3. **`#flow`** — «чёрная дыра» на canvas (`ib-hole.js`), подписи `ib.hole.c1–c5` (через `data-c*`), на компьютере с мышью — WebGL-линза.
4. **`#insights`** — Network + clients (`ib-insights.js`, `ib.ins.*`; имена и суммы — демо).
5. **`#copy`** — копирование стратегий: `partials/ib-copy.html`, `ib-copy.js`, руки `assets/ib/hand-provider.webp`, `hand-client.webp`, лента `copy-ribbon.webp`; сцена закреплена на время прокрутки.
6. **`#outlooks`** — канал рыночных обзоров (статичный, `ib.sig.*`), значки `assets/ib/ch-telegram.webp`, `ch-whatsapp.webp`, `tv-mark.webp`, `ch-xmp.svg`.
7. **`#premium`** — TradingView Premium (`ib.tv.*`): `assets/marketing/tradingview.webp`, `tradingview-app.webp`, объёмный «0» `assets/ib/tv-zero.webp`, логотип `logo-partners-light.png`.
8. **`#questions`** — `faq.1–5` (те же, что на главной). 9. Финальный блок (`ib.end.*`).

## White Label (`/white-label/`)

Отдельный лендинг про white-label решения EnterTrade. Пока **только английский** (строки есть только в `strings/whitelabel/en.json`, `wl.*`), **в меню не добавлен** (в `NAV` его нет; в sitemap есть). Шаблон `whitelabel.html`, стили `partner.css` + `whitelabel.css`, скрипты: свой встроенный (имя бренда и вкладки), `landing.min.js`, `ghl-mini.js`. Цены — «по запросу». Названия провайдеров copy investing не показываем (только картинка, без цифр доходности). `tools/h1-fonts.py` не берёт в файлы шрифтов других языков заголовки страниц, у которых нет строк на этом языке. Размеры блоков на компьютере — по стандарту IB Tools (21.12.2026, конец `whitelabel.css`): над и под содержимым каждого блока `--tq-half`, ширина содержимого `--sp-w` × 1.06, высота около `--cb-h`, заголовки `--sp-h2`, текст `--sp-p`; блоки по макетам (launch, Lite/Pro, add-ons, steps) уменьшены целиком до этих размеров, первый экран не тронут. Стеклянных лент на картинках нет (владелец, 21.12.2026): с первого экрана и с плиты они убраны, волокна между блоками тоже нет. Фоны Lite/Pro и шагов растворяются в белом (#fdfdfd) сверху и снизу — без резких границ между блоками.

1. **`#start`** — хиро (23.12.2026): слева H1 в три строки, текст, пара кнопок `.wl-gbtn--hero` / `.wl-gbtn--see` (`btn-pair-demo.webp` длинная, `btn-pair-see.webp` короткая, ← `tools/whitelabel/pairbtn.py`), три цифры. Справа стеклянная полка владельца (`assets/whitelabel/shelf.webp` ← `tools/whitelabel/shelf.py` из `shelf-design.webp`: буквы вывески и три «Fantastic» на табличках стёрты). Имя бренда живое: вывеска `.wl-shelf__sign` (объёмный тёмный текст, наклон −3,26° по штанге) и три `.wl-shelf__by` (красные) берут имя из поля над полкой (`[data-wl-input]` → `[data-wl-brand]`; всё поле — ввод с карандашом и подсказкой «Type your brand name», пустое поле = «YourBrand» из `data-def`); `data-wl-fit` — сколько места есть (в % ширины полки), длинное имя уменьшается, а не обрезается. Места в процентах картинки (вывеска центр 42,87 %, основание 13,05 % высоты — буквы стоят на красной штанге; таблички слева 23,86 %, строки 34,46 / 57,64 / 80,12 %). Компьютер: полка с полем `left 1054u, top 14u, width 630u` (поднята на 40u, низ полки на уровне цифр слева; блок на 40u ниже — `height 832u`), поля слева и справа равны. Уже 1100 px: текст, под ним поле и полка (до 520 px). Старые карточка портала и бирка на хиро убраны (`card.webp`, `tag-hang.webp` удалены; `tag.webp` остался у демо).
2. **`#launch`** — «What do you want to launch?» по макету владельца (21.12.2026, `tools/whitelabel/launch-design.webp`, зелёный заменён на наш красный): слева заголовок, строка, три вкладки с иконками (Brokerage / Academy / Communities, `wl-t1–3` / `wl-p1–3`) и список; справа стеклянная плита — картинка `assets/whitelabel/launch.webp` (x 760–1751 макета; `python3 tools/whitelabel/launch.py` перекрашивает и очищает лицевую сторону → `launch-1x.png`, затем апскейл ×2 → `launch-2x.png`, затем `slab.py` закрашивает ленту справа от плиты). На плите живой экран выбранной вкладки (`.wl-scr[data-scr]`: дашборд, академия, чат бота) с именем бренда, наклон как в макете (`skewY(-1.6deg)`). Раскладка в пикселях макета (`--u`), уже 1100 px — текст, под ним плита. Пол под плитой тает с трёх сторон — слева, снизу и справа (маска `.wl-launch__viz`, 22.12.2026: без резкого края там, где кончается картинка).
   - 24.12.2026: во вкладке Brokerage тоже кнопка «Request a demo» (`btn-demo-cap.webp`, как в Academy и Communities), под ней ссылка «Compare Lite and Pro →» (`.wl-panel__go`).
3. **`#packages`** — «Lite or Pro?» по макету владельца (21.12.2026): светло-серый фон, заголовок хромом (`LITE or PRO`, `?` красный, `wl.pack.or`), таблица `wl.pack.r1–r10`: колонки «Component» и Lite на белой карточке, Pro — приподнятая тёмная карточка с красным свечением (обе рисует `whitelabel.css`: `.wl-table::before` / `::after`, белая часть — 63.25% ширины). Кнопки — стеклянные по макету владельца (22.12.2026): «Discuss Lite» светлая с ромбом, «Discuss Pro» тёмная со стеклянной стопкой и чертой под словами (бирюза макета стала красной); картинки со словами внутри (страница только на английском), имя ссылки — `alt` (23.12.2026: слова «Discuss Lite» / «Discuss Pro» — живой текст `.wl-gbtn__t` поверх стекла, в картинках стёрты, т.к. запечённые выглядели пиксельными; для обычных экранов `srcset` с `btn-lite-1x.webp` / `btn-pro-1x.webp` (четверть макета); `assets/whitelabel/btn-lite.webp`, `btn-pro.webp` ← `tools/whitelabel/buttons.py` из `discuss-design.webp`: вырезаны с чёрного, у светлой чёрное в стекле кромки стало светло-серым). На телефоне название строки над парой ячеек Lite | Pro.
   - 23.12.2026 (владелец: «выглядит как эксель»): таблица заменена двумя карточками тарифов `.wl-plans` > `.wl-plan--lite` (белая) / `.wl-plan--pro` (тёмная, приподнята `::before`, красное свечение). В карточках только строки, где тарифы отличаются (r1–r5, r9, r10): значок, подпись капсом `.wl-plan__k`, значение `.wl-plan__v`; строки ровно друг напротив друга — общая сетка с `subgrid`. Значки: галочка в круге (Lite серая, Pro красная со свечением), «Shared» — кольцо с точкой, «—» — чёрточка и «Not included» (`wl.pack.no`). Одинаковое в обоих (ликвидность, графики, платежи) — полоса чипов `.wl-both` «In both plans» (`wl.pack.both`) под карточками. Кнопки Discuss внизу карточек. Телефон: карточки друг под другом. Строка `wl.pack.col` удалена; в нижнем пределе текста `.wl-tr` заменены на `.wl-plan__*` / `.wl-both__*`.
4. **`#addons`** — «Everything your brand runs on.» по макету владельца (21.12.2026, `tools/whitelabel/addons-design.webp`): заголовок и строка рядом, под линией четыре колонки (Client toolkit, Copy investing, Affiliate plans, A-FBI anti-fraud): иллюстрация из макета (`assets/whitelabel/add-1..4.webp`: `python3 tools/whitelabel/addons.py` → апскейл ×2 → `cut.py`, края растворены в белом #fdfdfd) и текст, между текстами тонкие линии; внизу «Connected out of the box» и список сервисов. Без названий провайдеров copy investing и без цифр доходности. Внизу блока, по центру под строкой сервисов (`.wl-add__go`; владелец 22.12.2026: кнопка всегда внизу блока) — стеклянная кнопка «Build your stack · toolkit included · add the rest» (`btn-stack.webp` ← `buttons.py` из `stack-design.webp`, слова в картинке, `alt` — `wl.add.cta`), ведёт к демо.
   - 24.12.2026: метки пунктов — значки разного вида, чтобы сразу было видно, что это: Included — тёмная с галочкой (`.wl-acc__k--inc`), Pro · optional — красная с ромбом (`--pro`), Add-on — пунктирная рамка с плюсом (`--add`).
   - 23.12.2026, новый макет владельца: заголовок в одну строку (не крупнее места рядом с кнопкой: `min(--sp-h2, (100cqw − 330px) / 19.3)`), под ним подзаголовок, справа кнопка «Build your stack» (`btn-stack.webp`, слова стёрты в `buttons.py`, текст живой `.wl-gbtn__t`, `btn-stack-1x.webp` для обычных экранов); слева картинка открытого пункта (`add-1…4.webp` сменяются плавно), справа аккордеон `.wl-acc` из 4 пунктов: название, красная метка, плюс/минус, текст раскрывается (`grid-template-rows` 0fr→1fr). Открыт всегда один пункт (по умолчанию первый); повторный клик закрывает его, картинка остаётся. Скрипт — в конце `whitelabel.html`. Тексты: `wl.add.h` в одну строку, `wl.add.sub` и `wl.add.4p` как в макете. Нижней кнопки больше нет. Телефон и планшет: заголовок, текст, кнопка, картинка, аккордеон друг под другом.
   - 23.12.2026: «Connected out of the box» по макету владельца (`tools/whitelabel/int-design.png`): серая линия — красный шарик `.wl-ball` — слова капсом вразрядку — шарик — линия; под ними 6 сервисов: значок (вырезан из макета, чёрный на прозрачном, ×2 — `assets/whitelabel/int-*.webp` ← `tools/whitelabel/intlogos.py`) и название живым текстом; по просьбе владельца без акцента: значки 60 % от макета (`opacity .85`), названия Inter 700, `#3a3a3e`, не меньше 14 px, разнесены на всю ширину. Размеры в пикселях макета (`--k` = ширина ряда / 1669, `container-type`). До 900 px — сетка в 3 колонки, телефон — в 2.
5. **`#steps`** — запуск за ~2 недели по макету владельца (`tools/whitelabel/steps-design.webp`): заголовок в одну строку, пять стеклянных кружков с номерами на тонкой линии (05 — красное стекло, всё CSS), под ними шаги; внизу одна стеклянная панель «кто что делает» с иконками (ваша команда / EnterTrade). На телефоне шаги друг под другом, линия идёт вниз через кружки. Анимация по шагам (скрипт внизу шаблона, `.is-anim` / `--p` / `.is-on` / `.is-done`): красная линия бежит к следующему кружку, он загорается красным стеклом, пройденные остаются с красным номером; после 05 пауза и заново. Только пока блок на экране; при «уменьшить движение» — статичная картинка (05 красный).
6. **`#questions`** — FAQ `wl.faq.1–6`.
7. **`#demo`** — «Book a 30-minute demo» + мини-форма GHL «TQP-IB - Mini» (`.tq-mini`, та же, что на Partner Terms). Под текстом слева — стеклянная кнопка «Request my demo · 30 min» (`btn-demo-30.webp`, ведёт к форме `#demo-form`), под ней та же бирка `tag.webp` (`.wl-demo__tag`, покачивается); в одну колонку (до 900 px) бирка меньше, справа под кнопкой. Потом — подвал.
   - 24.12.2026 (владелец: «выглядит уродливо»): блок собран в одну светлую панель (рамка, тень, слабое красное свечение за формой); заголовок в две строки (`wl.demo.title` с `<br/>`, колонки 1.15 / .85); кнопка «Request my demo · 30 min» убрана — рядом форма со своей кнопкой (`btn-demo-30.webp` удалён, строка `wl.demo.cta` тоже); бирка `tag.webp` висит на верхнем углу формы (`.wl-demo__side`, `rotate 14deg` + `wlSway`), на телефоне меньше.
   - Кнопки демо по макетам владельца (22.12.2026, бирюза стала красной, слова в картинках — страница только на английском; `tools/whitelabel/demobtns.py`, исходники `demo-*-design.webp`, `plan-design.webp`): на первом экране — пара по макету владельца 23.12.2026 (`tools/whitelabel/pairbtn.py` из `pair-design.webp`, разрезана по зазору на `btn-pair-demo.webp` и `btn-pair-see.webp`): тёмная «Request a demo» с биркой кончается остриём, которое входит в выемку светлой «See what you can launch» (к `#launch`); зазор чуть шире, чем в макете (около 60 px макета вместо 36); длины поменяны местами (владелец 23.12.2026: демо — длинная, вставлен прямой участок по обе стороны слов; вторая — короткая, слова уменьшены до 63%), высота та же; размеры в % ряда, ряд на компьютере 700 px макета (чуть шире слов, до карточки), на планшете до 688 px; колонка слов поверх карточки (`z-index: 2`: прозрачный край карточки заходит под кнопки); кнопка демо поверх и кликается только по своей форме (`clip-path`); на телефоне — одна под другой, у нижней прозрачная полоса слева уведена за край. Прежние `btn-demo-hero.webp` и `btn-see.webp` (из `demobtns.py`, `seebtn.py`) с сайта убраны; в `#launch` у Academy и Communities вместо ссылки — красная с шапочкой (`btn-demo-cap.webp`); под шагами `#steps` — «Plan my launch» с ракетой (`btn-plan.webp`); у формы — «Request my demo · 30 min» (`btn-demo-30.webp`). Старая красная кнопка `.wl-cta` удалена.

## Custom CSS форм в GoHighLevel

Вид форм внутри их окон сайт поменять не может — его задаёт CSS, который вставляется в GHL: форма → **Advanced → Custom CSS → Save**. CSS меняет только вид; поля, скрытые UTM-поля, отправка, автоматизации и уведомления не затрагиваются. Шрифты форм отдаёт сайт: `site/assets/fonts/ghl/inter-latin.woff2` и `syncopate-caps.woff2` (исходник — `tools/ghl/syncopate-caps.woff2`); `@import` GHL выбрасывает.

- **`tools/ghl/tqp-ib.css` → форма «TQP-IB» (главная).**
  - Подписи над полями, светлое стекло полей с иконками, телефон с флагом и кодом страны, красная стеклянная кнопка «APPLY NOW» (`https://tradequopartners.com/assets/ghl/apply-545.webp` ← `python3 tools/hero5/apply_button.py`).
  - Сверху 26px, снизу 36px пустого места (их обрезает загрузчик сайта).
  - Первая догадка GHL о стране (США, «+1») скрыта, пока не придёт страна посетителя; через 3 с США считается страной посетителя.
  - Экран «спасибо» без своего фона (текст лежит на стекле карточки); картинка в нём — PNG с прозрачным фоном.
  - Окно до 380px шириной (телефоны до 520px): всё × 0,875, высота формы ~406px вместо 455; текст в полях не меньше 16px (иначе iPhone приближает поле).
  - Ещё в GHL: фон формы прозрачный, без рамки и тени, ширина 100%, отступы 0, шрифт Inter.
  - Файл с комментариями ~24 КБ — GHL такой объём не принимает. Вставляйте копию без комментариев и лишних пробелов (~18 КБ).
  - Шрифт кнопки и заголовков форм — Exo 2 700, заглавные: `https://tradequopartners.com/assets/fonts/ghl/exo2-caps.woff2`. Старый `syncopate-caps.woff2` оставлен, пока в GHL не вставлен новый CSS обеих форм; потом его можно удалить.
- **`tools/ghl/mini-form.css` → форма «TQP-IB - Mini».**
  - Прозрачная форма на тёмной стеклянной карточке сайта: поля — стекло, кнопка — красное стекло `https://tradequopartners.com/assets/cta/glass-red.webp` (← `tools/cta-glass/make.py`), Exo 2 на кнопке и экране «спасибо».
  - Ещё в GHL: Styles → Colors & Background — фон прозрачный; Advanced → Form — рамка, скругление, тень 0; Layout — ширина 600, отступы 24, margin 0.
  - В Preview GHL форма на белом и белого текста не видно — смотреть на сайте.
- CSS в GHL ссылается на файлы сайта по полным адресам (часть — с `?v=1`). Файлы `assets/` браузеры кэшируют на год, поэтому новая версия картинки или шрифта — это новый файл или новый `?v=` в CSS, и CSS заново вставляется в GHL.

### Мини-формы

Короткая форма «TQP-IB - Mini» (id `SWdgmgN5VI6OTZJv7JWT`) — копия TQP-IB, сейчас стоит в блоке `#join` на Partner Terms.

- Разметка: `<div class="tq-mini" data-ghl-mini="<id формы>" data-ghl-name="<имя>">` с заглушками внутри; скрипт `assets/js/ghl-mini.js`; карточка — `.tq-mini` в `site.css`. Чтобы поставить форму в другое место, достаточно такого блока и подключения скрипта.
- Окно вставляется заранее: когда страница загрузилась и браузер свободен, или когда до блока 2500px. Форма сменяет заглушки, когда GHL выставил ей высоту и она продержалась 0,15 с (не позже 5 с). Высота запоминается в `localStorage` `tq_ghl_mini_<id>`.
- UTM — как у формы на главной (cookie `tq_utm` и адрес страницы).
- Форма — дубликат, поэтому её нужно добавить в триггер воркфлоу «Form Submitted» в GHL (Form is → TQP-IB - Mini), иначе заявки с неё не запустят цепочку.

## Аналитика (GA4) и UTM

- **GA4:** поток `G-1511781LJF` через контейнер Google Tag Manager `GTM-TGRVX9N8` (своего `gtag('config')` нет — иначе просмотры считались бы дважды). Код — `tools/i18n/partials/ga.html`, первым в `partials/head.html` (все страницы, все языки); в `site/404.html` вставлена та же копия.
  - `gtm.js` грузится после загрузки страницы (или через 2,5 с), форма GHL — раньше него; события до этого ждут в `dataLayer`.
  - Consent Mode v2: для ЕС/ЕЭЗ, Великобритании и Швейцарии хранение для аналитики и рекламы по умолчанию запрещено, для остальных разрешено. Баннера согласия нет; когда появится, он вызывает `gtag('consent','update',{…:'granted'})`.
  - События: `cta_click` (кнопки и ссылки к форме: `cta_text`, `cta_location`, `link_url`), `language_switch` (`language`), `generate_lead` (сообщение из окна GHL со словами submit / submitted / submission / thank you; `form_name` — `data-form-name` окна). Все сообщения из окон GHL копятся в `window.tqGhlMessages` (до 50): после тестовой заявки `copy(tqGhlMessages)` в консоли показывает, какое из них — отправка.
  - **Meta pixel `Lead`** (23.12.2026, по просьбе рекламщиков): в том же месте, что `generate_lead` (`partials/ga.html`) — когда форма GHL сообщает об отправке, один раз на форму за визит; плюс отправка любой обычной `<form>` страницы (их сниппет; своих форм на сайте сейчас нет). Сниппет «как есть» не работал бы: формы GHL — во фрейме другого сайта, их `submit` до страницы не доходит. Сам пиксель (`fbq` и PageView) ставит контейнер GTM после загрузки страницы — пока его нет, `Lead` ждёт до 10 с. Если в настройках формы GHL тоже включено событие Facebook при отправке, лиды задвоятся — там его выключить.
  - Если в Realtime пусто: в Tag Manager у контейнера должен быть Google tag с `G-1511781LJF`, и контейнер опубликован.
- **UTM — 30 дней:** метки `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` из адреса любой страницы сохраняются в cookie `tq_utm` (`max-age=2592000`, `path=/`). Новая ссылка с метками заменяет старые, заход без меток ничего не меняет.
  - Пишет её скрипт в `partials/head.html` и, только если у ссылки есть метки, ещё раз сервер — `/api/utm` (`netlify/edge-functions/utm.js`): cookie от скрипта Safari хранит не больше 7 дней, а от сервера — все 30.
  - Каждая метка обрезается до 200 знаков (до 60, если cookie вышла бы больше ~3,5 КБ).
  - Обе формы GHL получают метки в адресе своего окна; в формах должны быть скрытые UTM-поля.

## Встройки: 3D и ролик

- **`site/embeds/infinite-flow.html`** («восьмёрка» на главной; подписи из `embeds/i18n.js`, язык — `?lang=`):
  - Кадр встройки грузится после формы на главной (`tq:ghl`, не позже 4 с) или при первой прокрутке / касании.
  - Сам запуск three.js ждёт первого действия посетителя или появления блока на экране (`window.__tqGo`) и идёт мелкими шагами.
  - До готовности играет ролик этой же сцены `assets/flow/motion-wide.mp4` / `motion-square.mp4` поверх кадра `poster-wide.webp` / `poster-square.webp`; живая сцена подхватывает ролик с того же момента (`__tqMotion`).
  - Если кадров меньше ~45 в секунду, сцена снижает разрешение. `?debug` в адресе встройки включает проверку шейдеров.
- **`site/embeds/trust-dome.html`** — купол на Partner Programs, заглушка `assets/posters/trust-dome.webp`.
- **Ролик** — исходник `site/embeds/tradequo-film.html` + `tradequo-film.app.js` (React из `vendor/`); страницы его не грузят, на главной идёт видео, снятое с него.
- Встройки в iframe с `data-embed` запускает `startEmbeds` (`landing.js`): помеченные `data-warm` — заранее, остальные — за 1,5 экрана. Прыжок по оглавлению их не запускает (`holdEmbeds`), скрытые (`display: none`) не грузятся никогда.

Как обновить:
1. Новая версия из Claude Design: положить HTML в `site/embeds/` под тем же именем, затем `cd tools && npm install && npm run optimize-embeds` — переводит файл на three.js и React из `site/vendor/` и заранее компилирует JSX в `<имя>.app.js` (без этого блок грузит Babel ~3 МБ). Картинки, встроенные как base64 PNG, можно пережать в WebP без потерь.
2. Ролик: `cd tools && node render-film.mjs` (несколько минут, нужен ffmpeg) пишет `assets/film/tradequo-film-1440.mp4`, `-1080.mp4`, `-1080.webm`. Заглушка — кадр 0,4 с: `ffmpeg -ss 0.4 -i site/assets/film/tradequo-film-1080.mp4 -frames:v 1 poster.png`, затем в WebP как `site/assets/film/tradequo-film-poster.webp`.
3. Infinite Flow (при сайте на `:8772`, нужен Playwright): кадры-заглушки — `node tools/flow-poster/shoot.cjs && python3 tools/flow-poster/webp.py`; ролик-заглушка — `node tools/flow-poster/motion.cjs <папка кадров>` и `python3 tools/flow-poster/motion.py <папка кадров>`.
4. Купол: `cd tools && node render-program-posters.mjs`.
5. Затем `python3 tools/build-i18n.py` (или `stamp-assets.py`) и коммит.

## Открытые вопросы

- **Политика конфиденциальности:** формы собирают имя, email и телефон, а ссылки на политику на сайте нет.
- **Баннер согласия на cookies** не сделан (Consent Mode ждёт его).
- **Лента уведомлений на главной** выключена «пока»: у `[data-toasts]` в `landing.html` стоит `hidden`, код и тексты (`assets/js/toasts/<язык>.js`, `startToasts`) на месте. Вернуть — убрать `hidden` и пересобрать. События в ней сгенерированы и подписаны как примеры.
- **Концепт-страницы** (academy, dashboard, marketing-hub, success-stories) сняты «пока»: старые адреса ведут на `/programs/` (302). Исходники — `tools/pages.json` и `tools/build-pages.py`; чтобы вернуть, собрать их и убрать четыре редиректа из `netlify.toml`.
- **Тяжёлый ролик:** `tradequo-film-1080.mp4` 6,7 МБ, `-1440.mp4` 9,9 МБ, `-1080.webm` 5,3 МБ — можно пережать.
- **Длинные `<title>` и описания:** примерно у трети страниц title длиннее 65 знаков, у 40% описание длиннее 165. Нужна правка текстов на 18 языках.
- **По желанию:** CSP (сначала Report-Only), JSON-LD (Organization / WebSite), `srcset` для картинок, которые отдаются крупнее, чем показаны.
- **For Influencers:** таблички авторов в «Wherever your audience is» — не ссылки (адресов каналов нет). 130 лотов на клиента в калькуляторе — стартовое значение калькулятора главной, а не подтверждённая средняя для клиентов блогеров (`LOTS` в `orbit.js`).
- **Partner Network:** ставок по уровням нет — пример заработка по уровням появится, когда будут реальные цифры.
- **Старые картинки кнопки формы:** `site/assets/ghl/apply-792.webp` и `apply-828.webp`. Нынешний CSS формы берёт `apply-545.webp`, но старые версии CSS, которые могут стоять в GHL, ссылаются на эти. Удалять вместе с защитой `TALL`, когда будет точно известно, что в GHL вставлен последний CSS.

## Скорость и доступность (PageSpeed, декабрь 2026)

- Логотипы отзывов (`assets/reviews/logo-trustpilot|myfxbook|fastbull.webp`) — в 3 раза больше своего размера на телефоне, с `width`/`height` в разметке.
- Стекло красной кнопки «Estimate your earnings» и бумага чека — `border-image`, проверки контраста их не видят и берут за фон белую страницу или чёрный терминал. У `.tq-ncta` и `.tq-pc__paper` поэтому прозрачный `background-image`: он ничего не рисует, а проверка понимает, что под текстом картинка.
- Мелкие серые подписи (сравнение `.tq-cmp__k`, карточки примеров на Partner Terms, чат на For Influencers) затемнены до контраста 4.5:1. Красный бренда на светло-сером (For Influencers) и подпись в радаре Partner Network оставлены как есть.
- «Рекомендации» 77 в PageSpeed — из-за cookie Cloudflare (`__cf_bm`) внутри формы GHL; убрать её можно только вместе с формой.

