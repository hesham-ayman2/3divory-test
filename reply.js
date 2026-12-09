// The customer's answer to the price of their custom design, from the link in our WhatsApp message.
// Three buttons: OK / cancel the whole order / keep only the ready-made items. The shop's admin page shows the answer.
(() => {
  const q = new URLSearchParams(location.search), no = (q.get('no') || '').replace(/\D/g, ''), k = q.get('k') || '';
  const TEST = /\.github\.io$/.test(location.hostname) || location.protocol === 'file:';
  let lg = q.get('l') === 'ar' ? 'ar' : q.get('l') === 'en' ? 'en' : (() => { try { return localStorage.getItem('3divory-lang') === 'ar' ? 'ar' : 'en' } catch (e) { return 'en' } })();
  const T = (en, ar) => lg === 'ar' ? ar : en;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => { const s = (Number(n) || 0).toLocaleString('en-US'); return lg === 'ar' ? s + ' ج.م' : 'EGP ' + s };
  const box = document.getElementById('rp');
  const setLang = () => { document.documentElement.lang = lg; document.documentElement.dir = lg === 'ar' ? 'rtl' : 'ltr'; document.title = T('Your custom design · 3DIVORY', 'تصميمك الخاص · 3DIVORY') };
  const design = n => String(n || '').replace(/^MAKE (YOUR OWN|IT YOURS):\s*/i, '').replace(/\s*\(.*\)\s*$/, '');
  const SAID = { ok: ['OK, go ahead', 'موافق'], cancel: ['Cancel the whole order', 'إلغاء الطلب كله'], stock: ['Keep only the ready-made items', 'كمّل بالمنتجات الجاهزة بس'] };
  const DONE = {
    ok: ['Thank you! We are starting on your order now 🛠️ We will message you on WhatsApp when it ships.', 'شكرًا! هنبدأ نجهز طلبك دلوقتي 🛠️ وهنبعتلك على واتساب أول ما يتشحن.'],
    cancel: ['Your order has been cancelled. We hope to see you again soon 💜', 'طلبك اتلغى. نتمنى نشوفك تاني قريب 💜'],
    stock: ['Done! We removed the custom design and will prepare the rest of your order 🛠️', 'تمام! شلنا التصميم الخاص وهنجهز باقي طلبك 🛠️']
  };

  // ---------- where the order comes from: the shop's server, or (test copy) this phone / the link itself ----------
  const local = () => { try { return JSON.parse(localStorage.getItem('3divory-test-orders') || '[]').find(o => o.no === no && o.rk === k) || null } catch (e) { return null } };
  const fromLink = () => q.get('p') ? { no, total: +q.get('t') || 0, reply: null, status: '', items: [...(q.get('s') ? [{ id: 'stock' }] : []), { id: 'custom', name: q.get('d') || '', price: +q.get('p') || 0, quote: 'ok' }] } : null;
  async function load() {
    try { const r = await fetch('api/reply?no=' + encodeURIComponent(no) + '&k=' + encodeURIComponent(k), { cache: 'no-store' });
      if (r.ok && /json/.test(r.headers.get('content-type') || '')) return { o: (await r.json()).order, how: 'server' };
      if (r.status === 404 && /json/.test(r.headers.get('content-type') || '')) return { o: null };
    } catch (e) {}
    const l = local(); if (l) return { o: l, how: 'local' };
    const f = fromLink(); if (f) { try { const a = JSON.parse(localStorage.getItem('3divory-replied') || '{}'); if (a[no + k]) f.reply = { c: a[no + k] } } catch (e) {} return { o: f, how: 'link' } }
    return { o: null };
  }
  async function send(c, how) {
    if (how === 'server') { const r = await fetch('api/reply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ no, k, c }) }); if (!r.ok) throw new Error(r.status); return (await r.json()).order }
    // test copy: save it on this phone, and pass it to the admin page through the shop's quiet test channel (no personal details)
    const date = new Date().toISOString();
    if (how === 'local') { const a = JSON.parse(localStorage.getItem('3divory-test-orders') || '[]'), o = a.find(x => x.no === no);
      if (c === 'cancel' && o.status !== 'cancelled') { o.status = 'cancelled'; (o.history = o.history || []).push({ status: 'cancelled', date }) }
      if (c === 'stock') { for (const i of o.items) if (i.id === 'custom') { i.price = 0; i.quote = 'no' } o.sub = o.items.reduce((s, i) => s + (i.quote === 'no' ? 0 : (+i.price || 0) * (+i.q || 1)), 0); o.total = o.sub - (+o.disc || 0) + (+o.ship || 0) + (+o.fee || 0) }
      o.reply = { c, date }; localStorage.setItem('3divory-test-orders', JSON.stringify(a)) }
    try { const a = JSON.parse(localStorage.getItem('3divory-replied') || '{}'); a[no + k] = c; localStorage.setItem('3divory-replied', JSON.stringify(a)) } catch (e) {}
    if (TEST) await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify({ topic: '3divory-test-gd3o50iu-data', message: JSON.stringify({ type: 'reply', no, k, c, date }) }) }).catch(() => {});
    return null;
  }

  // ---------- the page ----------
  const answered = c => `<p class="rp-done">✓ ${esc(T(...DONE[c]))}</p><p class="rp-small">${esc(T('Your answer', 'ردّك'))}: <b>${esc(T(...SAID[c]))}</b></p>`;
  function draw(o, how) {
    setLang();
    if (!o) { box.innerHTML = `<h1 class="x3s rp-h">${esc(T('LINK NOT FOUND', 'اللينك مش شغال'))}</h1><p>${esc(T('This link is not valid any more. Please message us on WhatsApp and we will help you.', 'اللينك ده مبقاش شغال. كلمنا على واتساب وهنساعدك.'))}</p>`; return }
    const made = (o.items || []).filter(i => i.id === 'custom' && i.quote === 'ok'), stock = (o.items || []).some(i => i.id !== 'custom');
    const head = `<h1 class="x3s rp-h">${esc(T('YOUR CUSTOM DESIGN', 'تصميمك الخاص'))}</h1><p class="rp-no">${esc(T('Order', 'طلب رقم'))} #${esc(o.no)}</p>
      <dl class="rp-sum">${made.map(i => `<div><dt>${esc(design(i.name))}</dt><dd>${money(i.price)}</dd></div>`).join('')}<div class="tot"><dt>${esc(T('New order total', 'الإجمالي الجديد'))}</dt><dd>${money(o.total)}</dd></div></dl>
      <p class="rp-small">${esc(T('Shipping is included.', 'شامل الشحن.'))}</p>`;
    if (o.reply) { box.innerHTML = head + answered(o.reply.c); return }
    if (o.status === 'cancelled') { box.innerHTML = head + `<p class="rp-done">${esc(T('This order is cancelled.', 'الطلب ده اتلغى.'))}</p>`; return }
    box.innerHTML = head + `<p class="rp-ask">${esc(T('Please choose your answer:', 'اختار ردّك:'))}</p>
      <div class="rp-btns"><button class="btn rp-ok" type="button" data-c="ok">✓ ${esc(T(...SAID.ok))}</button>
        ${stock ? `<button class="btn ghost rp-stock" type="button" data-c="stock">${esc(T(...SAID.stock))}</button>` : ''}
        <button class="btn ghost rp-cancel" type="button" data-c="cancel">✗ ${esc(T(...SAID.cancel))}</button></div>
      <p class="rp-err" role="alert"></p>`;
    box.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', async () => {
      const c = b.dataset.c;
      if (c === 'cancel' && !confirm(T('Cancel the whole order?', 'متأكد إنك عايز تلغي الطلب كله؟'))) return;
      box.querySelectorAll('[data-c]').forEach(x => x.disabled = true);
      try { const n = await send(c, how); if (n) { draw(n, how); return } o.reply = { c }; if (c === 'cancel') o.status = 'cancelled'; box.innerHTML = head + answered(c) }
      catch (e) { box.querySelectorAll('[data-c]').forEach(x => x.disabled = false); box.querySelector('.rp-err').textContent = T('Could not send. Please try again, or answer us on WhatsApp.', 'مبعتش، جرّب تاني أو رد علينا على واتساب.') }
    }));
  }
  if (!no || !k) { draw(null); return }
  load().then(({ o, how }) => draw(o, how));
})();
