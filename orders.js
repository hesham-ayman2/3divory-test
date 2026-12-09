// The shop owner's private page: a sales summary, every order (newest first), and new-order alerts.
// On Cloudflare it opens with the ADMIN_PASSWORD secret (Worker settings → Variables and Secrets).
// On the test copies (Claude preview, GitHub link) there is no server: it shows the orders placed on this device.
{
  const root = document.getElementById('od'), { esc, egp, LANG } = TDX, S = window.SITE_DEFAULT || {};
  const T = (en, ar) => LANG === 'ar' ? ar : en;
  const TEST = !!(window.claude && window.claude.use) || /\.github\.io$/.test(location.hostname);
  const ST = { pending: T('WAITING FOR PAYMENT', 'مستني الدفع'), new: T('NEW', 'جديد'), preparing: T('BEING PREPARED', 'بيتجهز'), shipped: T('SHIPPED', 'اتشحن'), delivered: T('DELIVERED', 'اتسلم'), cancelled: T('CANCELLED', 'اتلغى') };
  const PAY = { cod: T('Cash on delivery', 'الدفع عند الاستلام'), instapay: 'InstaPay' };
  const NAMES = Object.assign(Object.fromEntries((S.products || []).map(p => [p.id, p.name])), { custom: T('MAKE YOUR OWN (custom)', 'اعمله على مزاجك (كاستم)') });
  const when = s => { try { return new Date(s).toLocaleString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch (e) { return s } };
  const num = n => (Number(n) || 0).toLocaleString('en-US');

  // ---------- where the orders come from ----------
  let pw = ''; try { pw = sessionStorage.getItem('3divory-pw') || '' } catch (e) {}
  const api = (q = '', opt = {}) => fetch('/api/orders' + q, { ...opt, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + pw } })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || r.status), { status: r.status }); return j });
  const testAll = () => { try { return JSON.parse(localStorage.getItem('3divory-test-orders') || '[]') } catch (e) { return [] } };
  const testSave = a => { try { localStorage.setItem('3divory-test-orders', JSON.stringify(a)) } catch (e) {} };
  // GitHub test link: orders placed on any phone (number, figures and total only: no name, phone or address) (or in Safari while this is the home-screen app) are pulled from a quiet
  // ntfy test channel (kept there about 12 hours), then kept on this device. Orders from before DELETE ALL are skipped.
  const DATA_TOPIC = '3divory-test-gd3o50iu-data', WIPED_KEY = '3divory-test-wiped';
  let pulledAt = 0;
  const pull = async force => {
    if (!/\.github\.io$/.test(location.hostname) || (!force && Date.now() - pulledAt < 10000)) return;
    pulledAt = Date.now();
    try {
      const txt = await (await fetch(`https://ntfy.sh/${DATA_TOPIC}/json?poll=1&since=24h`, { cache: 'no-store' })).text();
      const wiped = localStorage.getItem(WIPED_KEY) || '', a = testAll(), have = new Set(a.map(o => o.no));
      let added = 0;
      for (const line of txt.split('\n')) {
        let o; try { const m = JSON.parse(line); if (m.event !== 'message') continue; o = JSON.parse(m.message) } catch (e) { continue }
        if (o && o.type === 'reply') { const t = a.find(x => x.no === o.no); if (t && t.rk && t.rk === o.k && !t.reply && ['ok', 'cancel', 'stock'].includes(o.c)) { applyReply(t, o.c, o.date); added++ } continue }
        if (!o || !/^\d{1,7}$/.test(o.no) || have.has(o.no) || String(o.date) <= wiped) continue;
        a.push(o); have.add(o.no); added++;
      }
      if (added) testSave(a.sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 300));
    } catch (e) {}
  };
  const TG_KEY = '3divory-tg-test';
  const tgLocal = () => { try { return JSON.parse(localStorage.getItem(TG_KEY) || 'null') || {} } catch (e) { return {} } };
  const adminUrl = () => location.href.replace(/[?#].*$/, '');
  // a custom ("make your own") item gets its price, or is turned down; the order total follows
  const applyQuote = (o, idx, ok, price, rk) => { const it = (o.items || [])[idx]; if (!it || it.id !== 'custom') throw new Error('bad item');
      if (ok) { it.price = Math.round(+price); it.quote = 'ok'; if (!o.rk) o.rk = rk || newKey() } else { it.price = 0; it.quote = 'no' }
      o.sub = (o.items || []).reduce((s, i) => s + (i.quote === 'no' ? 0 : (+i.price || 0) * (+i.q || 1)), 0);
      o.total = o.sub - (+o.disc || 0) + (+o.ship || 0) + (+o.fee || 0);
      if (!ok && o.items.every(i => i.id === 'custom' && i.quote === 'no') && o.status !== 'cancelled') { o.status = 'cancelled'; (o.history = o.history || []).push({ status: 'cancelled', date: new Date().toISOString() }) }
      return o };
  const applyReply = (o, c, date) => { const now = date || new Date().toISOString();
      if (c === 'cancel' && o.status !== 'cancelled') { o.status = 'cancelled'; (o.history = o.history || []).push({ status: 'cancelled', date: now }) }
      if (c === 'stock') { for (const i of o.items || []) if (i.id === 'custom') { i.price = 0; i.quote = 'no' }
        o.sub = o.items.reduce((s, i) => s + (i.quote === 'no' ? 0 : (+i.price || 0) * (+i.q || 1)), 0); o.total = o.sub - (+o.disc || 0) + (+o.ship || 0) + (+o.fee || 0) }
      o.reply = { c, date: now }; return o };
  const src = TEST ? {
    list: async force => { await pull(force); return { orders: testAll().map(o => ({ ...o, items: (o.items || []).map(i => `${i.id}*${i.q}*${i.price}`).join('|') })), notify: '' } },
    get: async no => { if (!testAll().some(o => o.no === no)) await pull(true); return { order: testAll().find(o => o.no === no) } },
    quote: async (no, idx, ok, price, rk) => { const a = testAll(), o = a.find(x => x.no === no); applyQuote(o, idx, ok, price, rk); testSave(a); return { order: o } },
    status: async (no, status) => { const a = testAll(), o = a.find(x => x.no === no); o.status = status; (o.history = o.history || []).push({ status, date: new Date().toISOString() }); testSave(a); return { order: o } },
    test: async () => { const t = tgLocal(); if (!t.chat) throw new Error('not connected'); await TDXNotify.send(t.token, t.chat, {}, adminUrl()) },
    connect: async token => {                              // test link: the bot key is kept on this phone only
      const chat = await TDXNotify.findChat(token); localStorage.setItem(TG_KEY, JSON.stringify({ token, chat }));
      await TDXNotify.send(token, chat, {}, adminUrl());
    }
  } : {
    list: () => api(),
    get: no => api('?no=' + encodeURIComponent(no)),
    status: (no, status) => api('', { method: 'POST', body: JSON.stringify({ no, status }) }),
    quote: (no, idx, ok, price, rk) => api('', { method: 'POST', body: JSON.stringify({ action: 'quote', no, idx, ok, price, rk }) }),
    test: () => api('', { method: 'POST', body: JSON.stringify({ test: 'notify' }) }),
    connect: () => api('', { method: 'POST', body: JSON.stringify({ test: 'telegram' }) }).catch(e => { if (String(e.message) === 'nomsg') e.code = 'nomsg'; throw e })
  };

  let tg = { token: false, chat: false }, list = [], topic = '', tab = 'sum', period = 'month', filter = 'all', search = '', open = {}, seen = null, fresh = 0;
  const SEEN_KEY = '3divory-admin-seen' + (TEST ? '-test' : ''), unread = new Set();
  // products, discount codes, inbox, WhatsApp messages, notes and Excel (orders-extra.js)
  const X = TDXAdminX({ T, esc, egp, TEST, api, when, ST, PAY, draw: () => draw(), pw: () => pw, setOpen: (no, o) => { open[no] = o } });

  // test link: no server, so the lock is a password chosen on this device (only its SHA-256 is kept here)
  const LOCK_KEY = '3divory-admin-lock', OK_KEY = '3divory-admin-ok';
  const sha = async t => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('3divory|' + t)))).map(b => b.toString(16).padStart(2, '0')).join('');
  const lockHash = () => { try { return localStorage.getItem(LOCK_KEY) || '' } catch (e) { return '' } };
  let unlocked = false; try { unlocked = !!lockHash() && sessionStorage.getItem(OK_KEY) === lockHash() } catch (e) {}

  function login(msg) {
    const setup = TEST && !lockHash();
    root.innerHTML = `<h1 class="ph">${T('3DIVORY Admin', 'أدمن 3DIVORY')}</h1>
      <form class="mform od-login panel" id="odLogin">
      ${setup ? `<p class="hint full">${T('First time on this device: choose an admin password. Keep it to yourself.', 'أول مرة على الجهاز ده: اختار باسورد للأدمن. خليه معاك انت بس.')}</p>` : ''}
      <label class="full">${setup ? T('NEW PASSWORD', 'باسورد جديد') : T('PASSWORD', 'الباسورد')}<input name="pw" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" minlength="${setup ? 6 : 1}" required></label>
      ${setup ? `<label class="full">${T('TYPE IT AGAIN', 'اكتبه تاني')}<input name="pw2" type="password" autocomplete="new-password" required></label>` : ''}
      <p class="ferr full" role="alert">${esc(msg || '')}</p><div class="full fbtn"><button class="btn" type="submit">${setup ? T('SAVE & OPEN', 'احفظ وافتح') : T('OPEN', 'افتح')}</button></div></form>`;
    root.querySelector('input').focus();
  }
  root.addEventListener('submit', async e => {
    if (e.target.id !== 'odLogin') return; e.preventDefault();
    const v = e.target.pw.value;
    if (!TEST) { pw = v; try { sessionStorage.setItem('3divory-pw', pw) } catch (x) {} return load() }
    if (!lockHash()) {
      if (v.length < 6) return login(T('Use at least 6 characters.', 'استخدم 6 حروف أو أرقام على الأقل.'));
      if (v !== e.target.pw2.value) return login(T('The two passwords are not the same.', 'الباسوردين مش زي بعض.'));
      try { localStorage.setItem(LOCK_KEY, await sha(v)) } catch (x) {}
    }
    const h = await sha(v);
    if (h !== lockHash()) return login(T('Wrong password.', 'الباسورد غلط.'));
    unlocked = true; try { sessionStorage.setItem(OK_KEY, h) } catch (x) {} load();
  });
  function lock() {
    pw = ''; unlocked = false; try { sessionStorage.removeItem('3divory-pw'); sessionStorage.removeItem(OK_KEY) } catch (x) {}
    list = []; open = {}; login();
  }

  // opened from a phone alert (orders.html?no=4821): go straight to that order
  let goTo = new URLSearchParams(location.search).get('no') || '';
  if (new URLSearchParams(location.search).get('tab') === 'inbox') { tab = 'inbox'; history.replaceState(null, '', location.pathname) }
  let inboxAsked = false;
  function openOrder(no) {
    tab = 'list'; filter = 'all'; search = ''; unread.delete(no); open[no] = true; draw();
    src.get(no).then(r => { if (r.order) open[no] = r.order; else delete open[no]; draw();
      const el = root.querySelector(`[data-open="${CSS.escape(no)}"]`); if (el) el.scrollIntoView({ block: 'start' }) }).catch(() => { delete open[no]; draw() });
  }
  function load(quiet, force) {
    if (!quiet) root.setAttribute('aria-busy', 'true');
    return src.list(force || !quiet).then(r => {
      list = (r.orders || []).sort((a, b) => String(b.date).localeCompare(String(a.date))); topic = r.notify || ''; tg = r.telegram || { token: false, chat: false };
      const nos = list.map(o => o.no);
      // orders that came in since the last look (also since this page was last opened on this device)
      if (!seen) { try { const k = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); seen = k ? new Set(k) : new Set(nos) } catch (x) { seen = new Set(nos) } }
      const added = list.filter(o => !seen.has(o.no));
      if (added.length) { added.forEach(o => unread.add(o.no)); alertNew(added) }
      seen = new Set(nos); try { localStorage.setItem(SEEN_KEY, JSON.stringify(nos.slice(0, 3000))) } catch (x) {}
      if (!inboxAsked) { inboxAsked = true; X.loadInbox() }        // for the INBOX count
      // a quiet check does not redraw while the owner is typing or editing products
      const typing = root.contains(document.activeElement) && document.activeElement.matches('input:not([data-search]),textarea,select');
      if (quiet && (typing || tab === 'prod' || tab === 'codes' || tab === 'inbox')) return;
      draw();
      if (goTo) { const no = goTo; goTo = ''; history.replaceState(null, '', location.pathname); openOrder(no) }
    }).catch(e => {
      if (quiet) return;
      pw = ''; try { sessionStorage.removeItem('3divory-pw') } catch (x) {}
      login(e.status === 401 ? T('Wrong password.', 'الباسورد غلط.') : e.status === 503 ? T('Orders are not set up on Cloudflare yet.', 'الطلبات لسه مش متظبطة على Cloudflare.') : T('Could not load the orders. Try again.', 'معرفناش نجيب الطلبات. جرب تاني.'));
    }).finally(() => root.removeAttribute('aria-busy'));
  }

  // ---------- new-order alerts while this page is open: a sound, a pop-up and a badge ----------
  // the new-order sound: the file sounds/new-order.mp3 when it is there, or else a small "ka-ching" made here
  const ding = new Audio('sounds/new-order.mp3'); ding.preload = 'auto';
  let dingOk = true; ding.addEventListener('error', () => { dingOk = false });
  function beep() {
    if (dingOk) { ding.currentTime = 0; const p = ding.play(); if (p && p.catch) p.catch(synth); return }
    synth();
  }
  function synth() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)(), t0 = a.currentTime + .02, out = a.createGain();
      out.gain.value = .5; out.connect(a.destination);
      // "ka": a short click of the drawer
      const len = Math.floor(a.sampleRate * .05), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const n = a.createBufferSource(), bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3000; bp.Q.value = .8;
      n.buffer = buf; n.connect(bp).connect(out); n.start(t0);
      // "ching": a bright little bell, two quick strikes
      [[.07, 1], [.17, .8]].forEach(([at, vol]) => [[2637, .22], [3951, .12], [5274, .06]].forEach(([f, g]) => {
        const o = a.createOscillator(), e = a.createGain(); o.type = 'sine'; o.frequency.value = f;
        e.gain.setValueAtTime(0, t0 + at); e.gain.linearRampToValueAtTime(g * vol, t0 + at + .005); e.gain.exponentialRampToValueAtTime(.0001, t0 + at + .55);
        o.connect(e).connect(out); o.start(t0 + at); o.stop(t0 + at + .6);
      }));
      setTimeout(() => a.close(), 1200);
    } catch (e) {}
  }
  function alertNew(added) {
    fresh += added.length; document.title = `(${fresh}) ` + document.title.replace(/^\(\d+\) /, '');
    beep();
    const o = added[0], text = `${T('New order', 'طلب جديد')} #${o.no} · ${egp(o.total)}`;
    try { if (window.Notification && Notification.permission === 'granted') new Notification('3DIVORY', { body: text + (added.length > 1 ? ` (+${added.length - 1})` : ''), tag: '3divory-order' }) } catch (e) {}
    const t = document.createElement('div'); t.className = 'ad-toast'; t.setAttribute('role', 'status'); t.textContent = '🔔 ' + text;
    document.body.appendChild(t); setTimeout(() => t.remove(), 6000);
  }
  const isOpen = () => seen && (TEST ? unlocked : pw);
  setInterval(() => { if (isOpen()) load(true) }, TEST ? 5000 : 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) load(true, true) });   // back to the app: check right away
  window.addEventListener('pageshow', e => { if (e.persisted && isOpen()) load(true, true) });                 // came back with the BACK button
  // test link: an order placed in another tab of this browser shows up here at once
  if (TEST) window.addEventListener('storage', e => { if (e.key === '3divory-test-orders' && isOpen()) load(true) });
  window.addEventListener('focus', () => { fresh = 0; document.title = document.title.replace(/^\(\d+\) /, '') });

  // ---------- the numbers ----------
  const items = o => Array.isArray(o.items) ? o.items : String(o.items || '').split('|').filter(Boolean).map(x => { const [id, q, price] = x.split('*'); return { id, q: +q || 0, price: +price || 0 } });
  function range(p, base = new Date()) {
    const y = base.getFullYear(), m = base.getMonth(), d = base.getDate();
    if (p === 'today') return [new Date(y, m, d), new Date(y, m, d + 1)];
    if (p === 'month') return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    if (p === 'last') return [new Date(y, m - 1, 1), new Date(y, m, 1)];
    return [new Date(0), new Date(8.64e15)];
  }
  const before = p => p === 'today' ? range('today', new Date(Date.now() - 864e5)) : p === 'month' ? range('last') : p === 'last' ? range('last', new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)) : null;
  const inside = ([a, b]) => list.filter(o => { const t = new Date(o.date); return t >= a && t < b });
  function stats(orders) {
    const ok = orders.filter(o => o.status !== 'cancelled' && o.status !== 'pending');
    const sales = ok.reduce((s, o) => s + (+o.total || 0), 0);
    return { all: orders.length, n: ok.length, sales, pending: orders.filter(o => o.status === 'pending').length, figures: ok.reduce((s, o) => s + items(o).reduce((a, i) => a + i.q, 0), 0), avg: ok.length ? Math.round(sales / ok.length) : 0, cancelled: orders.filter(o => o.status === 'cancelled').length };
  }
  const change = (now, was) => !was ? '' : `<small class="${now >= was ? 'up' : 'down'}">${now >= was ? '▲' : '▼'} ${Math.abs(Math.round((now - was) / was * 100))}% ${T('vs before', 'عن اللي قبله')}</small>`;

  // a list of bars: label, value, the number shown, and what the hover/tap tooltip says
  const bars = (rows, unit) => {
    const max = Math.max(1, ...rows.map(r => r.v));
    return rows.length ? `<ul class="ad-bars">${rows.map(r => `<li title="${esc(r.tip || '')}"><span>${esc(r.k)}</span><i><b style="width:${Math.max(2, r.v / max * 100)}%"></b></i><em>${esc(r.show != null ? r.show : num(r.v) + (unit || ''))}</em></li>`).join('')}</ul>`
      : `<p class="hint">${T('Nothing yet.', 'لسه مفيش.')}</p>`;
  };
  function days(orders, [a, b]) {                           // sales per day (or per month for all time)
    const all = period === 'all', key = d => all ? `${d.getFullYear()}-${d.getMonth()}` : `${d.getDate()}`;
    const sum = {}; orders.filter(o => o.status !== 'cancelled' && o.status !== 'pending').forEach(o => { const k = key(new Date(o.date)); sum[k] = (sum[k] || 0) + (+o.total || 0) });
    const cols = [];
    if (all) { if (!orders.length) return ''; const first = new Date(orders[orders.length - 1].date), now = new Date();
      for (let d = new Date(first.getFullYear(), first.getMonth(), 1); d <= now; d = new Date(d.getFullYear(), d.getMonth() + 1, 1))
        cols.push({ k: key(d), label: d.toLocaleDateString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', year: '2-digit' }) }) }
    else for (let d = new Date(a); d < b; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
      cols.push({ k: key(d), label: d.toLocaleDateString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }), day: d.getDate() });
    const max = Math.max(1, ...cols.map(c => sum[c.k] || 0));
    return `<div class="ad-chart" role="img" aria-label="${T('Sales per day', 'المبيعات كل يوم')}">${cols.map(c => {
      const v = sum[c.k] || 0;
      return `<div class="col${v ? '' : ' zero'}" tabindex="0" data-tip="${esc(c.label + ': ' + egp(v))}"><b style="height:${v ? Math.max(4, v / max * 100) : 0}%"></b><small>${all || c.day === 1 || c.day % 5 === 0 ? esc(all ? c.label : String(c.day)) : ''}</small></div>`
    }).join('')}</div><p class="ad-tip" aria-live="polite"></p>`;
  }

  function summary() {
    const r = range(period), now = inside(r), s = stats(now), prevR = before(period), p = prevR ? stats(inside(prevR)) : null;
    const todo = list.filter(o => o.status === 'new' || o.status === 'preparing').length, waiting = list.filter(o => o.status === 'pending').length;
    const done = o => o.status !== 'cancelled' && o.status !== 'pending';
    const top = {}; now.filter(done).forEach(o => items(o).forEach(i => { const t = top[i.id] || (top[i.id] = { q: 0, m: 0 }); t.q += i.q; t.m += i.q * i.price }));
    const gov = {}; now.filter(done).forEach(o => { gov[o.gov || '?'] = (gov[o.gov || '?'] || 0) + 1 });
    const pay = {}; now.filter(done).forEach(o => { const k = o.pay || '?', x = pay[k] || (pay[k] = { n: 0, m: 0 }); x.n++; x.m += +o.total || 0 });
    const st = {}; now.forEach(o => { st[o.status] = (st[o.status] || 0) + 1 });
    const tile = (label, value, extra) => `<div class="ad-tile"><small>${label}</small><b>${value}</b>${extra || ''}</div>`;
    return `<div class="filters ad-period">${[['today', T('TODAY', 'النهارده')], ['month', T('THIS MONTH', 'الشهر ده')], ['last', T('LAST MONTH', 'الشهر اللي فات')], ['all', T('ALL TIME', 'من الأول')]]
        .map(([k, l]) => `<button class="key${period === k ? ' on' : ''}" type="button" data-p="${k}">${l}</button>`).join('')}</div>
      <div class="ad-tiles">
        ${tile(T('SALES', 'المبيعات'), egp(s.sales), p ? change(s.sales, p.sales) : '')}
        ${tile(T('ORDERS', 'الطلبات'), num(s.n), (p ? change(s.n, p.n) : '') + (s.cancelled ? `<small>${s.cancelled} ${T('cancelled', 'اتلغى')}</small>` : ''))}
        ${tile(T('FIGURES SOLD', 'فيجرز اتباعت'), num(s.figures))}
        ${tile(T('AVERAGE ORDER', 'متوسط الطلب'), egp(s.avg))}
        ${waiting ? `<button class="ad-tile todo pend" type="button" data-todo="pending"><small>${T('WAITING FOR INSTAPAY', 'مستني إنستاباي')}</small><b>${num(waiting)}</b><small>${T('check the transfer, then approve →', 'شوف التحويل ووافق ←')}</small></button>` : ''}
        <button class="ad-tile todo" type="button" data-todo="new"><small>${T('TO DO NOW', 'محتاج تتعمل')}</small><b>${num(todo)}</b><small>${T('new + being prepared →', 'جديد + بيتجهز ←')}</small></button>
      </div>
      <p class="hint">${T('Sales are order totals with shipping, without cancelled orders and InstaPay orders still waiting for approval.', 'المبيعات = إجمالي الطلبات بالشحن، من غير الطلبات اللي اتلغت وطلبات إنستاباي اللي لسه مستنية موافقتك.')}</p>
      ${period === 'today' ? '' : `<section class="panel ad-box wide"><h2>${period === 'all' ? T('SALES PER MONTH', 'المبيعات كل شهر') : T('SALES PER DAY', 'المبيعات كل يوم')}</h2>${days(now, r) || `<p class="hint">${T('Nothing yet.', 'لسه مفيش.')}</p>`}</section>`}
      <div class="ad-grid">
        <section class="panel ad-box"><h2>${T('TOP FIGURES', 'أكتر فيجرز اتباعت')}</h2>${bars(Object.entries(top).sort((a, b) => b[1].q - a[1].q).slice(0, 8)
          .map(([id, t]) => ({ k: NAMES[id] || id, v: t.q, show: `${t.q} · ${egp(t.m)}`, tip: `${NAMES[id] || id}: ${t.q} ${T('sold', 'اتباع')}, ${egp(t.m)}` })))}</section>
        <section class="panel ad-box"><h2>${T('WHERE ORDERS GO', 'الطلبات رايحة فين')}</h2>${bars(Object.entries(gov).sort((a, b) => b[1] - a[1]).slice(0, 8)
          .map(([k, v]) => ({ k, v, tip: `${k}: ${v} ${T('orders', 'طلب')}` })), ' ' + T('orders', 'طلب'))}</section>
        <section class="panel ad-box"><h2>${T('PAYMENT', 'طريقة الدفع')}</h2>${bars(Object.entries(pay).sort((a, b) => b[1].n - a[1].n)
          .map(([k, x]) => ({ k: PAY[k] || k, v: x.n, show: `${x.n} · ${egp(x.m)}`, tip: `${PAY[k] || k}: ${x.n} ${T('orders', 'طلب')}, ${egp(x.m)}` })))}</section>
        <section class="panel ad-box"><h2>${T('ORDER STATUS', 'حالة الطلبات')}</h2>${bars(Object.keys(ST).filter(k => st[k]).map(k => ({ k: ST[k], v: st[k], tip: `${ST[k]}: ${st[k]}` })), ' ' + T('orders', 'طلب'))}</section>
      </div>`;
  }

  function alertsBox() {
    const browser = window.Notification ? Notification.permission : 'none';
    const t = TEST ? tgLocal() : null, connected = TEST ? !!t.chat : tg.chat, hasToken = TEST || tg.token;
    const botSteps = `<li>${T('In Telegram, open', 'في Telegram، افتح')} <b>@BotFather</b> ${T('and send', 'وابعتله')} <code>/newbot</code>. ${T('Pick a name, then a username ending in "bot".', 'اختار اسم، وبعدين username آخره "bot".')}</li>
        <li>${T('BotFather gives you a key (token) like', 'BotFather هيديك مفتاح (token) شكله كده')} <code>123456:ABC-...</code>. ${TEST ? T('Paste it here (it stays on this phone only):', 'الصقه هنا (بيفضل على الموبايل ده بس):') : T('Put it in Cloudflare: Worker → Settings → Variables and Secrets → add a Secret named', 'حطه في Cloudflare: Worker ← Settings ← Variables and Secrets ← ضيف Secret اسمه')} ${TEST ? `<input class="ad-token" data-token type="password" autocomplete="off" placeholder="123456:ABC-...">` : '<code>TELEGRAM_BOT_TOKEN</code>'}</li>
        <li>${T('Open your new bot in Telegram, press START (or send it any message).', 'افتح البوت الجديد في Telegram ودوس START (أو ابعتله أي رسالة).')}</li>
        <li>${T('Then press:', 'وبعدين دوس:')} <button class="key" type="button" data-act="tgconnect">${T('CONNECT TELEGRAM', 'وصّل Telegram')}</button></li>`;
    const ntfyTopic = TEST ? '3divory-test-gd3o50iu' : topic;
    return `<section class="panel ad-box wide ad-alerts"><h2>🔔 ${T('NEW ORDER ALERTS', 'تنبيه الطلبات الجديدة')}</h2>
      <h3>${T('1 · The ntfy app: on your phone, even when the site is closed', '1 · أبلكيشن ntfy: على موبايلك، حتى لو الموقع مقفول')}</h3>
      ${ntfyTopic ? `<ol class="ad-steps"><li>${T('Install the free app', 'نزّل الأبلكيشن المجاني')} <b>ntfy</b>.</li>
        <li>${T('Tap + and subscribe to:', 'دوس + واشترك في:')} <code>${esc(ntfyTopic)}</code>${TEST ? ` (${T('test channel', 'قناة التجربة')})` : ''}</li>
        <li>${T('Each new order arrives as an alert. Tap it to open that order here.', 'كل طلب جديد بيوصلك إشعار. دوس عليه يفتحلك الطلب ده هنا.')}</li></ol>
        <button class="key" type="button" data-act="${TEST ? 'ntfytest' : 'testping'}">${T('SEND A TEST', 'ابعت تجربة')}</button>`
        : `<p class="hint">${T('Not set up yet: the NTFY_TOPIC setting is missing on Cloudflare.', 'لسه مش متظبط: إعداد NTFY_TOPIC مش موجود على Cloudflare.')}</p>`}
      <details class="ad-more"><summary>${T('Optional: Telegram instead', 'اختياري: Telegram بداله')}</summary>
      ${connected ? `<p class="ok">✓ ${T('Telegram is connected. Every new order comes as a message from your bot.', 'Telegram متوصل. كل طلب جديد هيوصلك رسالة من البوت بتاعك.')}</p>
        <button class="key" type="button" data-act="testping">${T('SEND A TEST', 'ابعت تجربة')}</button>${TEST ? `<button class="key" type="button" data-act="tgoff">${T('DISCONNECT', 'افصل')}</button>` : ''}`
        : hasToken || TEST ? `<ol class="ad-steps">${botSteps}</ol>` : `<ol class="ad-steps">${botSteps}</ol><p class="hint">${T('After adding the secret, open this page again.', 'بعد ما تضيف الـ Secret، افتح الصفحة دي تاني.')}</p>`}
      ${TEST ? `<p class="hint">${T('Test link: orders placed from this app send the Telegram message straight from the page. Use a test bot here; on Cloudflare the key is kept on the server.', 'لينك التجربة: الطلبات اللي بتتعمل من الأبلكيشن ده بتبعت رسالة Telegram من الصفحة نفسها. استخدم بوت للتجربة هنا؛ على Cloudflare المفتاح بيتحفظ على السيرفر.')}</p>` : ''}
      <p class="ad-msg" aria-live="polite"></p></details>
      <h3>${T('2 · On this device, while this page is open', '2 · على الجهاز ده، والصفحة دي مفتوحة')}</h3>
      <p class="hint">${T('The page checks for new orders every 30 seconds, plays a cash register sound and shows a pop-up.', 'الصفحة بتشوف لو فيه طلبات جديدة كل 30 ثانية، وبتعمل صوت فلوس وتطلع رسالة.')}</p>
      ${browser === 'granted' ? `<p class="ok">✓ ${T('Pop-ups are on.', 'الرسائل شغالة.')}</p>` : browser === 'none' ? '' : `<button class="key" type="button" data-act="allow">${T('TURN ON POP-UPS', 'شغّل الرسائل')}</button>`}
      <button class="key" type="button" data-act="beep">${T('TEST THE SOUND', 'جرب الصوت')}</button></section>`;
  }

  function orders() {
    const q = search.trim().toLowerCase();
    const count = k => list.filter(o => k === 'all' || o.status === k).length;
    const shown = list.filter(o => (filter === 'all' || o.status === filter) && (!q || String(o.no).includes(q) || String(o.name || '').toLowerCase().includes(q) || String(o.gov || '').toLowerCase().includes(q)));
    return `${X.excelBox()}<div class="od-bar"><div class="filters">${[['all', T('ALL', 'الكل')], ...Object.entries(ST)].map(([k, l]) => `<button class="key${filter === k ? ' on' : ''}" type="button" data-f="${k}">${l} · ${count(k)}</button>`).join('')}</div></div>
      <label class="ad-search">${T('SEARCH: ORDER NUMBER, NAME OR GOVERNORATE', 'دوّر: رقم الطلب أو الاسم أو المحافظة')}<input type="search" data-search value="${esc(search)}" autocomplete="off"></label>
      ${shown.length ? `<ul class="od-list">${shown.map(o => `<li class="od-row s-${esc(o.status)}">
        <button class="od-sum" type="button" data-open="${esc(o.no)}" aria-expanded="${!!open[o.no]}">
          <b>${unread.has(o.no) ? '<mark class="ad-new">NEW!</mark> ' : ''}#${esc(o.no)}</b><span>${esc(o.name || '')}</span><span>${esc(o.gov || '')}</span><span>${when(o.date)}</span><em>${egp(o.total)}</em><i>${esc(ST[o.status] || o.status)}</i></button>
        ${open[o.no] ? detail(open[o.no]) : ''}</li>`).join('')}</ul>`
        : `<p class="locked">${T('No orders here yet.', 'مفيش طلبات هنا لسه.')}</p>`}`;
  }

  function detail(o) {
    if (o === true) return `<div class="od-det"><p class="hint">${T('Loading...', 'بيحمّل...')}</p></div>`;
    const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
    const hist = (o.history || []).map(h => `<li>${esc(ST[h.status] || h.status)} · ${when(h.date)}</li>`).join('');
    return `<div class="od-det">
      <dl class="ok-to">${row(T('NAME', 'الاسم'), o.name)}${row(T('MOBILE', 'الموبايل'), o.phone)}${row(T('EMAIL', 'الإيميل'), o.email)}${row(T('ADDRESS', 'العنوان'), [o.address, o.area, o.gov].filter(Boolean).join('، '))}${row(T('NOTES', 'ملاحظات'), o.notes)}${row(T('PAYMENT', 'الدفع'), PAY[o.pay] || o.pay)}</dl>
      <div><ul class="co-items">${(o.items || []).map(i => `<li><span><b>${esc(i.name)}</b><small>x ${i.q}${i.id === 'custom' ? ' · ' + T('price: send it on WhatsApp (photo in INBOX)', 'السعر: ابعته على واتساب (الصورة في الوارد)') : ''}</small></span><em>${i.id === 'custom' ? T('QUOTE', 'تسعير') : egp(i.price * i.q)}</em></li>`).join('')}</ul>
        <dl class="co-sum"><div><dt>${T('SHIPPING', 'الشحن')}</dt><dd>${egp(o.ship)}</dd></div>${o.fee ? `<div><dt>${T('COD FEE', 'رسوم الاستلام')}</dt><dd>${egp(o.fee)}</dd></div>` : ''}<div class="tot"><dt>${T('TOTAL', 'الإجمالي')}</dt><dd>${egp(o.total)}</dd></div></dl>
        ${hist ? `<h3 class="ad-h3">${T('HISTORY', 'السجل')}</h3><ul class="ad-hist">${hist}</ul>` : ''}</div>
      ${quoteBoxes(o)}
      ${o.status === 'pending' ? `<div class="od-pay"><p>⏳ ${T('InstaPay: check that the transfer of', 'إنستاباي: اتأكد إن تحويل')} <b>${egp(o.total)}</b> ${T('arrived (the customer sends the screenshot on WhatsApp), then approve.', 'وصلك (العميل بيبعت السكرين شوت على واتساب)، وبعدين وافق.')}</p>
        ${payBtns(o)}</div>` : ''}
      <div class="od-act"><label>${T('STATUS', 'الحالة')}<select data-status="${esc(o.no)}">${Object.entries(ST).map(([k, l]) => `<option value="${k}"${o.status === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        ${o.phone ? `<a class="key" href="tel:+2${esc(o.phone)}">${T('CALL', 'اتصل')}</a><a class="key" href="https://wa.me/2${esc(o.phone)}" target="_blank" rel="noopener">WHATSAPP</a>` : ''}</div>
      ${X.orderExtra(o)}
      ${o.remote ? `<p class="hint">${T('Test link: this order came from another device, so its name, phone and address are not shown here (they would be public). On Cloudflare you will see everything.', 'لينك التجربة: الطلب ده جه من جهاز تاني، فالاسم والموبايل والعنوان مش ظاهرين هنا (عشان ما يبقوش متاحين لأي حد). على Cloudflare هتشوف كل حاجة.')}</p>` : ''}
    </div>`;
  }

  function draw() {
    const active = document.activeElement && document.activeElement.matches('[data-search]');
    root.innerHTML = `<h1 class="ph">${T('3DIVORY Admin', 'أدمن 3DIVORY')}</h1>
      ${TEST ? `<p class="ad-test">${T('TEST COPY: these are only the orders placed from here (this app on this phone). Make a test order from here:', 'نسخة تجربة: دي الطلبات اللي اتعملت من هنا بس (من الأبلكيشن ده على الموبايل ده). اعمل طلب تجربة من هنا:')} <a class="key" href="shop.html">${T('OPEN THE SHOP', 'افتح المتجر')}</a>${list.length ? ` <button class="key" type="button" data-act="wipe">🗑 ${T('DELETE ALL TEST ORDERS', 'امسح كل طلبات التجربة')}</button>` : ''}</p>` : ''}
      <div class="ad-tabs" role="tablist">
        <button class="key${tab === 'sum' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'sum'}" data-tab="sum">${T('SUMMARY', 'الملخص')}</button>
        <button class="key${tab === 'list' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'list'}" data-tab="list">${T('ORDERS', 'الطلبات')} · ${list.length}</button>
        <button class="key${tab === 'prod' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'prod'}" data-tab="prod">📦 ${T('PRODUCTS', 'المنتجات')}</button>
        <button class="key${tab === 'codes' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'codes'}" data-tab="codes">🏷️ ${T('PROMO CODES', 'أكواد الخصم')}</button>
        <button class="key${tab === 'inbox' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'inbox'}" data-tab="inbox">📥 ${T('INBOX', 'الوارد')}${X.newCount() ? ` <mark class="ad-new">${X.newCount()}</mark>` : ''}</button>
        <button class="key${tab === 'alerts' ? ' on' : ''}" type="button" role="tab" aria-selected="${tab === 'alerts'}" data-tab="alerts">🔔 ${T('ALERTS', 'التنبيهات')}</button>
        <button class="key" type="button" data-act="reload">${T('REFRESH', 'تحديث')}</button>
        <button class="key" type="button" data-act="lock">🔒 ${T('LOCK', 'اقفل')}</button></div>
      ${tab === 'sum' ? summary() : tab === 'alerts' ? alertsBox() : tab === 'prod' ? X.productsTab() : tab === 'codes' ? X.codesTab() : tab === 'inbox' ? X.inboxTab() : orders()}`;
    if (active) { const i = root.querySelector('[data-search]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length) }
  }

  const showTip = el => { const t = el.closest('.ad-box').querySelector('.ad-tip'); if (t) t.textContent = el.dataset.tip };
  root.addEventListener('mouseover', e => { const c = e.target.closest('[data-tip]'); if (c) showTip(c) });
  root.addEventListener('focusin', e => { const c = e.target.closest('[data-tip]'); if (c) showTip(c) });
  root.addEventListener('input', e => { if (e.target.matches('[data-search]')) { search = e.target.value; draw() } });
  root.addEventListener('submit', e => { if (e.target.matches('[data-cadd],[data-pform]')) X.submit(e) });
  root.addEventListener('click', e => {
    if (X.owns(e)) return X.click(e);
    const c = e.target.closest('[data-tip]'); if (c) return showTip(c);
    const tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; return draw() }
    const pp = e.target.closest('[data-p]'); if (pp) { period = pp.dataset.p; return draw() }
    const td = e.target.closest('[data-todo]'); if (td) { tab = 'list'; filter = td.dataset.todo; return draw() }
    const f = e.target.closest('[data-f]'); if (f) { filter = f.dataset.f; return draw() }
    const act = e.target.closest('[data-act]'); if (act) {
      const a = act.dataset.act;
      if (a === 'reload') { X.refresh(); inboxAsked = false; return load() }
      if (a === 'lock') return lock();
      if (a === 'wipe' && TEST) {                          // test link only: start again with no orders
        if (!confirm(T(`Delete all ${list.length} test orders from this device? This cannot be undone.`, `تمسح كل طلبات التجربة (${list.length}) من الجهاز ده؟ مش هتقدر ترجعها.`))) return;
        testSave([]); try { localStorage.setItem(WIPED_KEY, new Date().toISOString()); localStorage.removeItem(SEEN_KEY) } catch (x) {} seen = new Set(); unread.clear(); open = {}; return load();
      }
      if (a === 'beep') return beep();
      if (a === 'allow') return Notification.requestPermission().then(draw);
      const say = m => { const p = root.querySelector('.ad-msg'); if (p) p.textContent = m };
      if (a === 'tgoff') { try { localStorage.removeItem(TG_KEY) } catch (x) {} return draw() }
      if (a === 'tgconnect') {
        const inp = root.querySelector('[data-token]'), token = inp ? inp.value.trim() : '';
        if (TEST && !/^\d+:[\w-]{20,}$/.test(token)) return say(T('Paste the key from BotFather first (it looks like 123456:ABC-...).', 'الصق المفتاح اللي BotFather اداهولك الأول (شكله 123456:ABC-...).'));
        act.disabled = true; say(T('Connecting...', 'بنوصّل...'));
        return src.connect(token).then(() => { if (!TEST) tg.chat = true; draw(); const p = root.querySelector('.ad-msg'); if (p) p.textContent = T('Connected! Check Telegram.', 'اتوصل! بص على Telegram.') })
          .catch(e => { act.disabled = false; say(e.code === 'nomsg' ? T('Open your bot in Telegram and press START first, then try again.', 'افتح البوت في Telegram ودوس START الأول، وبعدين جرب تاني.') : e.code === 'token' ? T('That key did not work. Copy it again from BotFather.', 'المفتاح ده مشتغلش. انسخه تاني من BotFather.') : T('Could not connect. Try again.', 'معرفناش نوصّل. جرب تاني.')) });
      }
      if (a === 'ntfytest') {                           // test link: send a test alert to the ntfy test channel from this page
        act.disabled = true;
        return fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify({ topic: '3divory-test-gd3o50iu', priority: 4, tags: ['package'], click: adminUrl(), title: '3DIVORY: alerts work!', message: T('You will get a message like this for every new order.', 'هيوصلك إشعار زي ده مع كل طلب جديد.') }) })
          .then(r => { if (!r.ok) throw 0; act.textContent = T('SENT! CHECK YOUR PHONE', 'اتبعت! بص على موبايلك') }).catch(() => { act.disabled = false; act.textContent = T('DID NOT SEND, TRY AGAIN', 'ماتبعتش، جرب تاني') });
      }
      if (a === 'testping') { act.disabled = true; return src.test().then(() => { act.textContent = T('SENT! CHECK YOUR PHONE', 'اتبعت! بص على موبايلك') }).catch(() => { act.disabled = false; act.textContent = T('DID NOT SEND, TRY AGAIN', 'ماتبعتش، جرب تاني') }) }
    }
    const ap = e.target.closest('[data-approve],[data-reject]'); if (ap) {
      const no = ap.dataset.approve || ap.dataset.reject, to = ap.dataset.approve ? 'new' : 'cancelled';
      if (to === 'cancelled' && !confirm(T('Cancel this order and send the message on WhatsApp?', 'تلغي الطلب ده وتبعت الرسالة على واتساب؟'))) { e.preventDefault(); return }
      if (ap.href) { e.preventDefault(); window.open(ap.href, '_blank', 'noopener') }   // WhatsApp with the ready message
      ap.disabled = true; return setStatus(no, to).catch(() => { ap.disabled = false });
    }
    const b = e.target.closest('[data-open]'); if (!b) return;
    const no = b.dataset.open; unread.delete(no); if (open[no]) { delete open[no]; return draw() }
    open[no] = true; draw();
    src.get(no).then(r => { open[no] = r.order || undefined; if (!r.order) delete open[no]; draw() }).catch(() => { delete open[no]; draw() });
  });
  // InstaPay: approve or refuse the transfer; each button also opens WhatsApp with a ready message in the customer's language
  const PAYMSG = {
    ok: {
      en: o => `Hi ${fname(o)} 👋\nWe have received your InstaPay transfer of EGP ${n0(o.total)} for order #${o.no} ✅\nYour order is confirmed and we are starting to prepare it. We will let you know as soon as it ships 🚚\nThank you for choosing 3DIVORY 💜`,
      ar: o => `أهلًا ${fname(o)} 👋\nوصلنا تحويل إنستاباي بمبلغ ${n0(o.total)} ج.م لطلبك رقم #${o.no} ✅\nطلبك اتأكد وهنبدأ نجهزه، وهنبلغك أول ما يتشحن 🚚\nشكرًا إنك اخترت 3DIVORY 💜` },
    no: {
      en: o => `Hi ${fname(o)},\nAbout your 3DIVORY order #${o.no}: unfortunately we could not confirm an InstaPay transfer of EGP ${n0(o.total)}, so we are not able to go ahead with this order.\nIf you have already sent it, please reply with the transfer screenshot and we will check it right away 🙏\nYou are also welcome to order again and choose cash on delivery.`,
      ar: o => `أهلًا ${fname(o)}،\nبخصوص طلبك رقم #${o.no} من 3DIVORY: للأسف مقدرناش نأكد تحويل إنستاباي بمبلغ ${n0(o.total)} ج.م، فمش هنقدر نكمّل الطلب ده.\nلو حوّلت فعلًا، ابعتلنا سكرين شوت التحويل هنا وهنراجعه على طول 🙏\nوتقدر كمان تطلب تاني وتختار الدفع عند الاستلام.` }
  };
  const fname = o => String(o.name || '').trim().split(/\s+/)[0] || '';
  const n0 = n => (Number(n) || 0).toLocaleString('en-US');
  const waLink = (o, text) => o.phone ? `https://wa.me/2${encodeURIComponent(o.phone)}?text=${encodeURIComponent(text)}` : '';
  function payBtns(o) {
    const lg = o.lang === 'ar' ? 'ar' : 'en', okT = PAYMSG.ok[lg](o), noT = PAYMSG.no[lg](o);
    const b = (kind, label, text, cls) => o.phone
      ? `<a class="${cls}" href="${waLink(o, text)}" target="_blank" rel="noopener" data-${kind}="${esc(o.no)}">${label}</a>`
      : `<button class="${cls}" type="button" data-${kind}="${esc(o.no)}">${label}</button>`;
    return `<div class="od-paybtns">${b('approve', T('✓ APPROVE + SEND ON WHATSAPP', '✓ وافق وابعت على واتساب'), okT, 'btn')}${b('reject', T('✗ NOT RECEIVED + SEND ON WHATSAPP', '✗ موصلش وابعت على واتساب'), noT, 'key')}</div>
      <details class="od-paymsg"><summary>${T('See the messages', 'شوف الرسايل')} (${lg === 'ar' ? 'عربي' : 'English'})</summary>
        <p><b>✓</b> ${esc(okT).replace(/\n/g, '<br>')}</p><p><b>✗</b> ${esc(noT).replace(/\n/g, '<br>')}</p></details>`;
  }
  // ---------- MAKE YOUR OWN: price it (or turn it down) and send the customer a ready WhatsApp message ----------
  const qs = {};                                          // per item: { price, lang, text, edited }
  const QMSG = {
    ok: {
      en: (o, it, pr) => `Hi ${fname(o)} 👋\nGood news: we can make your custom design (${chName(it)}) in order #${o.no} ✅\nPrice: EGP ${n0(pr)} · New order total: EGP ${n0(newTotal(o, it, pr))} (shipping included)\n\nPlease choose your answer here 👇\n${replyLink(o, it, pr, 'en')}`,
      ar: (o, it, pr) => `أهلًا ${fname(o)} 👋\nتصميمك الخاص (${chName(it)}) في طلب رقم #${o.no} هنقدر نعمله ✅\nالسعر: ${n0(pr)} ج.م · الإجمالي الجديد: ${n0(newTotal(o, it, pr))} ج.م (شامل الشحن)\n\nاختار ردك من هنا 👇\n${replyLink(o, it, pr, 'ar')}` },
    no: {
      en: (o, it) => `Hi ${fname(o)},\nThank you for your custom design request (${chName(it)}) at 3DIVORY 🙏\nUnfortunately, after checking it we are not able to make this one.${hasStock(o) ? ' The rest of your order will go ahead as normal.' : ''}\nIf you like, send us another photo or a similar idea and we will gladly look at it, or pick something from our ready-made collection.`,
      ar: (o, it) => `أهلًا ${fname(o)}،\nشكرًا إنك طلبت تصميمك الخاص (${chName(it)}) من 3DIVORY 🙏\nللأسف بعد ما راجعناه مش هنقدر ننفذه بالشكل ده.${hasStock(o) ? ' وباقي طلبك هيمشي عادي.' : ''}\nلو تحب، ابعتلنا صورة تانية أو فكرة قريبة وهنشوفها معاك، أو اختار من منتجاتنا الجاهزة.` }
  };
  const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()) + Date.now()).replace(/[^a-f0-9]/g, '').slice(0, 16).padEnd(16, '0');
  // the customer's 3-button page; the test copy has no server, so its link also carries what the page shows
  const replyLink = (o, it, pr, lg) => { const s = qs[o.no + ':' + o.items.indexOf(it)] || {}, k = o.rk || s.rk || (s.rk = newKey());
    const q = new URLSearchParams({ no: o.no, k, l: lg });
    if (TEST) { q.set('p', Math.round(+pr) || 0); q.set('t', newTotal(o, it, pr)); q.set('d', chName(it)); if (hasStock(o)) q.set('s', '1') }
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'reply.html?' + q };
  const chName = it => String(it.name || '').replace(/^MAKE (YOUR OWN|IT YOURS):\s*/i, '').replace(/\s*\(.*\)\s*$/, '') || 'custom';
  const hasStock = o => (o.items || []).some(i => i.id !== 'custom');
  const newTotal = (o, it, pr) => (o.items || []).reduce((s, i) => s + (i === it ? (+pr || 0) : i.quote === 'no' ? 0 : (+i.price || 0) * (+i.q || 1)), 0) - (+o.disc || 0) + (+o.ship || 0) + (+o.fee || 0);
  const qKey = (o, i) => o.no + ':' + i;
  const qText = (o, i, kind) => { const it = o.items[i], s = qs[qKey(o, i)] || {}; return QMSG[kind][s.lang || (o.lang === 'ar' ? 'ar' : 'en')](o, it, s.price || 0) };
  function quoteBoxes(o) {
    const list = (o.items || []).map((it, i) => [it, i]).filter(([it]) => it.id === 'custom');
    if (!list.length) return '';
    return list.map(([it, i]) => {
      const k = qKey(o, i), s = qs[k] = qs[k] || { price: '', lang: o.lang === 'ar' ? 'ar' : 'en' };
      const head = `<b>🎨 ${T('MAKE YOUR OWN', 'تصميمك الخاص')}: ${esc(chName(it))}</b><small>${esc(String(it.name || '').match(/\(([^)]*)\)\s*$/)?.[1] || '')}${it.notes ? ' · ' + esc(it.notes) : ''}</small>`;
      if (it.quote && !s.redo) return `<div class="od-quote done ${it.quote}">${head}
        <p>${it.quote === 'ok' ? `✓ ${T('Accepted', 'اتقبل')} · <b>${egp(it.price)}</b>` : `✗ ${T('Turned down', 'اترفض')}`}</p>
        ${o.reply ? `<p class="oq-ans ${o.reply.c}">💬 ${T('Customer answered', 'العميل رد')}: <b>${{ ok: T('OK, go ahead ✓', 'موافق ✓'), cancel: T('Cancel the whole order ✗', 'إلغاء الطلب كله ✗'), stock: T('Keep only the ready-made items', 'كمّل بالجاهز بس') }[o.reply.c] || ''}</b> · ${when(o.reply.date)}</p>` : ''}
        ${it.quote === 'ok' && o.status !== 'cancelled' && !o.reply ? `<div class="oq-reply"><small>${T('Waiting for the customer to choose on the link. If they answer in the chat instead:', 'مستنيين العميل يختار من اللينك. لو رد عليك في الشات:')}</small>
          <span class="oq-r1">✓ ${T('OK: nothing to do, prepare it', 'موافق: جهّزه، مفيش حاجة تعملها')}</span>
          <button class="key" type="button" data-qcancel="${esc(o.no)}">✗ ${T('Cancel the whole order', 'إلغاء الطلب كله')}</button>
          ${hasStock(o) ? `<button class="key" type="button" data-qdrop="${k}">${T('Keep only the ready-made items', 'كمّل بالجاهز بس')}</button>` : ''}</div>` : ''}
        <button class="key" type="button" data-qredo="${k}">${T('CHANGE / SEND AGAIN', 'غيّر / ابعت تاني')}</button></div>`;
      const kind = s.kind || 'ok', text = s.edited && s.text != null ? s.text : qText(o, i, kind);
      return `<div class="od-quote" data-q="${k}">${head}
        <div class="oq-row"><label>${T('YOUR PRICE (EGP)', 'السعر (ج.م)')}<input type="number" inputmode="numeric" min="1" step="1" value="${esc(s.price)}" data-qprice="${k}" placeholder="850"></label>
          <div class="oq-tabs">${['ok', 'no'].map(x => `<button class="key${kind === x ? ' on' : ''}" type="button" data-qkind="${k}:${x}">${x === 'ok' ? T('✓ WE CAN MAKE IT', '✓ هنقدر نعمله') : T("✗ WE CAN'T", '✗ مش هنقدر')}</button>`).join('')}</div>
          <div class="oq-tabs">${['ar', 'en'].map(x => `<button class="key sm${s.lang === x ? ' on' : ''}" type="button" data-qlang="${k}:${x}">${x === 'ar' ? 'عربي' : 'English'}</button>`).join('')}</div></div>
        <label class="oq-msg">${T('MESSAGE (you can edit it)', 'الرسالة (تقدر تعدّل فيها)')}<textarea rows="6" data-qtext="${k}" dir="${s.lang === 'ar' ? 'rtl' : 'ltr'}">${esc(text)}</textarea></label>
        <button class="btn wa" type="button" data-qsend="${k}">${kind === 'ok' ? T('✓ SAVE PRICE + SEND ON WHATSAPP', '✓ احفظ السعر وابعت على واتساب') : T('✗ TURN DOWN + SEND ON WHATSAPP', '✗ ارفض وابعت على واتساب')}</button></div>`;
    }).join('');
  }
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.qprice) { const s = qs[t.dataset.qprice]; s.price = t.value; if (!s.edited) { const [no, i] = t.dataset.qprice.split(':'), o = open[no]; const ta = root.querySelector(`[data-qtext="${t.dataset.qprice}"]`); if (o && ta) ta.value = qText(o, +i, s.kind || 'ok') } }
    if (t.dataset.qtext) { const s = qs[t.dataset.qtext]; s.text = t.value; s.edited = true }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-qkind],[data-qlang],[data-qredo],[data-qsend],[data-qcancel],[data-qdrop]'); if (!b) return;
    if (b.dataset.qcancel) { if (!confirm(T('Cancel the whole order?', 'تلغي الطلب كله؟'))) return; b.disabled = true; return setStatus(b.dataset.qcancel, 'cancelled').catch(() => { b.disabled = false }) }
    if (b.dataset.qdrop) { if (!confirm(T('Remove the custom design and keep the ready-made items?', 'تشيل التصميم الخاص وتكمّل بالمنتجات الجاهزة؟'))) return;
      const [no, i] = b.dataset.qdrop.split(':'); b.disabled = true;
      return src.quote(no, +i, false, 0).then(r => { open[no] = r.order; const m = list.find(x => x.no === no); if (m) { m.status = r.order.status; m.total = r.order.total } draw() }).catch(() => { b.disabled = false }) }
    if (b.dataset.qredo) { qs[b.dataset.qredo].redo = true; return draw() }
    if (b.dataset.qkind || b.dataset.qlang) { const [no, i, v] = (b.dataset.qkind || b.dataset.qlang).split(':'), s = qs[no + ':' + i];
      if (b.dataset.qkind) s.kind = v; else s.lang = v; s.edited = false; s.text = null; return draw() }
    const k = b.dataset.qsend, [no, i] = k.split(':'), o = open[no], s = qs[k], kind = s.kind || 'ok';
    if (!o) return;
    const price = Math.round(+s.price);
    if (kind === 'ok' && !(price > 0)) { alert(T('Write the price first.', 'اكتب السعر الأول.')); return root.querySelector(`[data-qprice="${k}"]`)?.focus() }
    if (kind === 'no' && !confirm(T('Turn down this custom design and send the message?', 'ترفض التصميم ده وتبعت الرسالة؟'))) return;
    const text = s.edited && s.text != null ? s.text : qText(o, +i, kind);
    if (o.phone) window.open(`https://wa.me/2${encodeURIComponent(o.phone)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    b.disabled = true;
    src.quote(no, +i, kind === 'ok', price, s.rk).then(r => { open[no] = r.order; delete qs[k]; const m = list.find(x => x.no === no); if (m) { m.status = r.order.status; m.total = r.order.total } draw() })
      .catch(() => { b.disabled = false; alert(T('Could not save. Try again.', 'محفظش، جرّب تاني.')) });
  });
  const setStatus = (no, status) => src.status(no, status)
    .then(r => { open[r.order.no] = r.order; const m = list.find(x => x.no === r.order.no); if (m) m.status = r.order.status; draw() })
    .catch(e => { alert(T('Could not save. Try again.', 'معرفناش نحفظ. جرب تاني.')); throw e });
  root.addEventListener('change', e => {
    if (e.target.matches('[data-price],[data-stock],[data-con],[data-cpct],[data-note]')) return X.change(e);
    const s = e.target.closest('[data-status]'); if (!s) return;
    s.disabled = true; setStatus(s.dataset.status, s.value).catch(() => { s.disabled = false });
  });

  (TEST ? unlocked : pw) ? load() : login();
}
