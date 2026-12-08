// The partner request form (home page, owner's wish of 8 December 2026: no slow CRM iframe and no Cloudflare check
// before the thank-you screen). The page's own form posts here and the request goes straight into GoHighLevel, server to
// server, in well under a second; the page shows its success screen as soon as this answers.
//
// Set up in Netlify (Site configuration → Environment variables), one of:
//   GHL_TOKEN + GHL_LOCATION_ID   a GoHighLevel Private Integration token (Settings → Private Integrations, scopes
//                                 "View/Edit Contacts") and the sub-account's Location ID: the request becomes a
//                                 contact (created or updated by its email/phone), tagged, with a note of where it
//                                 came from
//   GHL_WEBHOOK_URL               or a GoHighLevel workflow's "Inbound Webhook" address: the request is posted to it as
//                                 JSON and the workflow does the rest
//   GHL_TAGS (optional)           the contact's tags, comma separated (default "tqp-ib, website request")
// Until one is set, GET answers {ready:false} and the page keeps the CRM's own form (its iframe) instead of its own.
//
// What is read: name, email, phone (+ its country code), the visit's utm_* tags, the page and its language; a filled
// hidden "bot-field" (bots fill every field) is answered "ok" and dropped. Nothing is stored here.
// Guards (technical audit, 8 December 2026): a POST from another site (its Origin is not this site's own host) is
// refused, so no other page can make its visitors' browsers create contacts; a body over 16 KB is refused; only the
// CRM's status is logged, never what it answered (it can hold the visitor's email or phone).

const env = (k) => {
  try { return (globalThis.Netlify && Netlify.env.get(k)) || Deno.env.get(k) || ''; } catch (e) { return ''; }
};
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

const withTimeout = (url, opts, ms) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  return fetch(url, Object.assign({}, opts, { signal: c.signal })).finally(() => clearTimeout(t));
};

export default async (request, context) => {
  const token = env('GHL_TOKEN'), location = env('GHL_LOCATION_ID'), hook = env('GHL_WEBHOOK_URL');
  const ready = !!(hook || (token && location));
  if (request.method === 'GET') return json(200, { ready });
  if (request.method !== 'POST') return json(405, { ok: false });
  const origin = request.headers.get('origin');
  if (origin) { let same = false; try { same = new URL(origin).host === new URL(request.url).host; } catch (e) {} if (!same) return json(403, { ok: false }); }
  if ((+request.headers.get('content-length') || 0) > 16384) return json(413, { ok: false });

  /* the fields, from the page's form (urlencoded) or JSON */
  let f = {};
  try {
    const type = request.headers.get('content-type') || '', text = await request.text();
    if (text.length > 16384) return json(413, { ok: false });
    f = type.includes('application/json') ? JSON.parse(text) : Object.fromEntries(new URLSearchParams(text));
  } catch (e) { return json(400, { ok: false }); }
  if (!f || typeof f !== 'object' || Array.isArray(f)) return json(400, { ok: false });
  if (cut(f['bot-field'], 10)) return json(200, { ok: true });
  const name = cut(f.name, 120), email = cut(f.email, 160).toLowerCase(), phoneRaw = cut(f.phone, 40), code = cut(f.phone_code, 20);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(422, { ok: false, field: 'email' });
  if (!ready) return json(503, { ok: false, ready: false });

  /* the phone in full international form (+971501234567): the country code picked on the form, unless typed in */
  const digits = phoneRaw.replace(/[^\d+]/g, ''), dial = (code.match(/\+\d+/) || [''])[0];
  const phone = !digits ? '' : digits.startsWith('+') ? digits : (dial ? dial + digits.replace(/^0+/, '') : digits);
  const parts = name.split(/\s+/).filter(Boolean);
  const utm = {}; UTM.forEach((k) => { const v = cut(f[k], 200); if (v) utm[k] = v; });
  const page = cut(f.page, 200), lang = cut(f.lang, 12);
  const when = new Date().toISOString();
  const tags = (env('GHL_TAGS') || 'tqp-ib, website request').split(',').map((s) => s.trim()).filter(Boolean);

  try {
    if (hook) {
      const r = await withTimeout(hook, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.assign({ name, first_name: parts[0] || '', last_name: parts.slice(1).join(' '), email, phone, phone_code: code, page, lang, submitted_at: when, source: 'tradequopartners.com', tags: tags.join(', ') }, utm))
      }, 8000);
      if (!r.ok) throw new Error('webhook ' + r.status);
      return json(200, { ok: true });
    }
    const H = { authorization: 'Bearer ' + token, version: '2021-07-28', 'content-type': 'application/json', accept: 'application/json' };
    const body = { locationId: location, name, firstName: parts[0] || '', lastName: parts.slice(1).join(' '), email, source: 'tradequopartners.com' + (utm.utm_source ? ' · ' + utm.utm_source : ''), tags };
    if (phone) body.phone = phone;
    const r = await withTimeout('https://services.leadconnectorhq.com/contacts/upsert', { method: 'POST', headers: H, body: JSON.stringify(body) }, 8000);
    if (!r.ok) throw new Error('upsert ' + r.status);
    const d = await r.json().catch(() => ({}));
    /* a note on the contact: where the request came from (after the answer, so the page does not wait for it) */
    const id = d && d.contact && d.contact.id;
    if (id) {
      const lines = ['Partner request from tradequopartners.com', 'Page: ' + (page || '/') + (lang ? ' (' + lang + ')' : ''), 'Sent: ' + when]
        .concat(Object.keys(utm).map((k) => k + ': ' + utm[k]), phoneRaw ? ['Phone as typed: ' + (code ? code + ' ' : '') + phoneRaw] : []);
      const note = withTimeout('https://services.leadconnectorhq.com/contacts/' + id + '/notes', { method: 'POST', headers: H, body: JSON.stringify({ body: lines.join('\n') }) }, 8000).catch(() => {});
      if (context && context.waitUntil) context.waitUntil(note); else await note;
    }
    return json(200, { ok: true });
  } catch (e) {
    console.error('[request] not delivered:', (e && e.message) || e);
    return json(502, { ok: false });
  }
};

export const config = { path: '/api/request' };
