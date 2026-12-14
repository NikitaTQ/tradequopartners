/* Mini request forms (owner's GoHighLevel form "TQP-IB - Mini", 14 December 2026): the CRM's own form in its iframe, its
 * fields, button and thank-you screen made in the CRM; requests go into the same funnel as the home page's form.
 *
 * <div class="tq-mini" data-ghl-mini="<form id>" data-ghl-name="<form name>"><div class="tq-mini__in">placeholders</div>
 * </div> (site.css .tq-mini: the card; .tq-mini__in: the form's room): the iframe goes in early (14 December 2026,
 * owner's wish "faster"): once the page has loaded and is idle, or when the block is 2500px away, so the CRM's form is
 * drawn before it is reached and costs nothing at the page's first paint. As on the home page: the tags of the link the visitor came by in the last 30 days (cookie tq_utm,
 * partials/head.html) and in this page's address go into the form's address, so the CRM records where the request came
 * from; the CRM's script (form_embed.js) sets the iframe's height to its form. The block holds the room (the form's
 * height last time, kept in this browser, else the CSS height), shows field-like placeholders in it, and the form takes
 * their place once the CRM's script has given it its height and that height has held for 0.15 s (1.5 s after the form
 * loaded, 5 s at most, if it never does); then the block follows it smoothly (the thank-you screen). */
(() => {
  const boxes = [...document.querySelectorAll('[data-ghl-mini]')];
  if (!boxes.length) return;
  const EMBED = 'https://link.msgsndr.com/js/form_embed.js';

  const tags = () => {
    const q = new URLSearchParams();
    try {
      const c = /(?:^|; )tq_utm=([^;]*)/.exec(document.cookie), u = c ? JSON.parse(decodeURIComponent(c[1])) : {};
      for (const k in u) if (/^utm_[a-z]+$/.test(k) && u[k]) q.set(k, String(u[k]));
    } catch (e) { /* no cookie */ }
    new URLSearchParams(location.search).forEach((v, k) => { if (/^utm_[a-z]+$/.test(k) && v) q.set(k, v); });
    return q.toString();
  };

  const put = (box) => {
    if (box.dataset.on) return;
    box.dataset.on = '1';
    const id = box.dataset.ghlMini, name = box.dataset.ghlName || '', K = 'tq_ghl_mini_' + id;
    let last = 0;
    try { last = +localStorage.getItem(K) || 0; } catch (e) { /* private mode */ }
    const room = box.querySelector('.tq-mini__in') || box;
    if (last > 120 && last < 1600) room.style.height = last + 'px';

    const f = document.createElement('iframe');
    const at = {
      id: 'inline-' + id, title: name, 'data-layout': "{'id':'INLINE'}", 'data-trigger-type': 'alwaysShow', 'data-trigger-value': '',
      'data-activation-type': 'alwaysActivated', 'data-activation-value': '', 'data-deactivation-type': 'neverDeactivate',
      'data-deactivation-value': '', 'data-form-name': name, 'data-height': box.dataset.ghlHeight || '851',
      'data-layout-iframe-id': 'inline-' + id, 'data-form-id': id, 'data-cookie-consent': 'true', 'data-cookie-consent-provider': 'auto'
    };
    for (const k in at) f.setAttribute(k, at[k]);
    f.style.height = (box.dataset.ghlHeight || 851) + 'px';

    let ready = false, h0 = 0, t = 0;
    const fit = () => { const h = f.offsetHeight; if (h >= 120) room.style.height = h + 'px'; };
    const show = () => {
      if (ready) return;
      ready = true;
      box.classList.add('is-on');
      fit();
      try { localStorage.setItem(K, f.offsetHeight); } catch (e) { /* private mode */ }
      setTimeout(() => { const sk = box.querySelector('.tq-mini__skel'); if (sk) sk.remove(); }, 600);
    };
    const settle = () => { clearTimeout(t); t = setTimeout(() => { if (f.offsetHeight >= 120) show(); }, 150); };
    if (window.ResizeObserver) new ResizeObserver(() => {
      const h = f.offsetHeight;
      if (!h0) { h0 = h; return; }
      if (ready) fit(); else if (h !== h0) settle();
    }).observe(f);
    f.addEventListener('load', () => setTimeout(show, 1500));
    setTimeout(show, 5000);

    const q = tags();
    f.src = 'https://api.leadconnectorhq.com/widget/form/' + id + (q ? '?' + q : '');
    f.setAttribute('allowtransparency', 'true');
    room.appendChild(f);
    if (!document.querySelector('script[src="' + EMBED + '"]')) {
      const s = document.createElement('script');
      s.src = EMBED; s.async = true;
      document.body.appendChild(s);
    }
  };

  if (!('IntersectionObserver' in window)) { boxes.forEach((b) => { put(b); b.classList.add('is-seen'); }); return; }
  /* early, so the CRM's form is drawn before it is reached: once the page has loaded and is idle (3 s at the latest),
     or as soon as the block is 2500px away */
  const early = () => boxes.forEach(put);
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(early, { timeout: 3000 }) : setTimeout(early, 1500));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); put(e.target); }
  }), { rootMargin: '2500px 0px' });
  /* the card's light band sweeps only while the card is on screen */
  const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-seen', e.isIntersecting)));
  boxes.forEach((b) => { io.observe(b); seen.observe(b); });
})();
