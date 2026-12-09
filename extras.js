// Shop extras for customers: reviews on the product page, "notify me" for sold-out figures,
// the custom figure request page and discount codes at checkout.
// On Cloudflare they go to the server (worker.mjs); on the test copies (GitHub link, Claude preview) there is no
// server, so they are kept on this device and the owner's test channel gets a short alert (never a name or a phone).
window.TDXShop = (() => {
  const TEST = window.TDXCat ? TDXCat.isTest() : false, GH = /\.github\.io$/.test(location.hostname);
  const { esc } = TDX;
  const T = (en, ar) => TDX.LANG === 'ar' ? ar : en;
  const KEYS = { reviews: '3divory-reviews-test', waits: '3divory-waits-test', custom: '3divory-custom-test', codes: '3divory-codes-test' };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(KEYS[k]) || '[]') } catch (e) { return [] } };
  const lsSet = (k, v) => { try { localStorage.setItem(KEYS[k], JSON.stringify(v)); return true } catch (e) { return false } };
  const post = (path, body) => fetch('api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || r.status), { status: r.status }); return j });
  const ping = (title, message) => { if (!GH) return; try { fetch('https://ntfy.sh/', { method: 'POST', keepalive: true, body: JSON.stringify({ topic: '3divory-test-gd3o50iu', tags: ['bell'], title, message, click: location.href.replace(/[^/]*$/, 'orders.html') }) }).catch(() => {}) } catch (e) {} };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const phoneOk = s => /^01[0125]\d{8}$/.test(String(s || '').replace(/\D/g, ''));

  const api = {
    reviews: pid => TEST ? Promise.resolve(lsGet('reviews').filter(r => r.pid === pid && r.status === 'ok'))
      : fetch('api/reviews?id=' + encodeURIComponent(pid)).then(r => r.ok ? r.json() : { reviews: [] }).then(j => j.reviews || []).catch(() => []),
    review: r => TEST ? (lsSet('reviews', [{ ...r, id: id(), date: new Date().toISOString(), status: 'new' }, ...lsGet('reviews')]), ping('TEST · New review to approve', `${r.stars}★ · ${r.pname}`), Promise.resolve({ ok: true })) : post('review', r),
    wait: (pid, phone) => TEST ? (lsSet('waits', [{ pid, phone, date: new Date().toISOString() }, ...lsGet('waits').filter(w => !(w.pid === pid && w.phone === phone))]), Promise.resolve({ ok: true })) : post('notify-me', { id: pid, phone }),
    custom: c => TEST ? (lsSet('custom', [{ ...c, id: id(), date: new Date().toISOString(), status: 'new' }, ...lsGet('custom')]) ? (ping('TEST · New custom figure request', c.character || ''), Promise.resolve({ ok: true })) : Promise.reject(new Error('full'))) : post('custom', c),
    code: c => {
      c = String(c || '').trim().toUpperCase();
      if (TEST) { const k = lsGet('codes').find(x => x.code === c && x.on !== false); return Promise.resolve(k ? { code: k.code, pct: +k.pct } : null) }
      return fetch('api/code?c=' + encodeURIComponent(c)).then(r => r.ok ? r.json() : null).catch(() => null);
    }
  };

  // ---------- product page: stars under the price, the reviews and a form to write one ----------
  const stars = n => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
  const rv = document.getElementById('reviews');
  if (rv) {
    const pid = rv.dataset.id, P = (window.SITE && SITE.products || []).find(p => p.id === pid) || {};
    let list = [], writing = false, sent = false;
    const draw = () => {
      const avg = list.length ? list.reduce((s, r) => s + (+r.stars || 0), 0) / list.length : 0;
      const top = document.getElementById('pdRate');
      if (top) { top.hidden = !list.length; top.innerHTML = list.length ? `<span class="st">${stars(avg)}</span> ${avg.toFixed(1)} · ${list.length} ${list.length === 1 ? 'REVIEW' : 'REVIEWS'}` : '' }
      rv.innerHTML = `<div class="rv-box"><h2 class="x3s">WHAT BUYERS SAY</h2>
        ${list.length ? `<p class="rv-avg"><span class="st">${stars(avg)}</span> ${avg.toFixed(1)} / 5 · ${list.length} ${list.length === 1 ? 'REVIEW' : 'REVIEWS'}</p>` : `<p class="rv-none">No reviews yet. Bought this figure? Be the first!</p>`}
        ${list.slice(0, 20).map(r => `<div class="rv"><span class="rv-av">${esc((r.name || '?').trim().slice(0, 2).toUpperCase())}</span><div><b>${esc(r.name)}${r.city ? ' · ' + esc(r.city) : ''}</b><span class="st">${stars(+r.stars || 0)}</span><p>${esc(r.text)}</p></div></div>`).join('')}
        ${sent ? `<p class="rv-ok">Thank you! Your review shows here after we check it.</p>`
          : writing ? `<form class="mform rv-form" id="rvForm" novalidate>
            <label class="full">YOUR RATING<span class="rv-pick" role="radiogroup">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="rv-s" data-s="${n}" aria-label="${n}">★</button>`).join('')}</span></label>
            <label>YOUR NAME<input name="name" maxlength="40" required></label><label>CITY<input name="city" maxlength="30"></label>
            <label class="full">YOUR REVIEW<textarea name="text" rows="3" maxlength="500" required></textarea></label>
            <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
            <p class="ferr full" role="alert"></p><div class="full fbtn"><button class="btn" type="submit">SEND REVIEW</button></div></form>`
          : `<button class="key rv-write" type="button" id="rvWrite">WRITE A REVIEW</button>`}</div>`;
    };
    let pick = 0;
    rv.addEventListener('click', e => {
      if (e.target.closest('#rvWrite')) { writing = true; draw(); rv.querySelector('[name=name]').focus(); return }
      const s = e.target.closest('.rv-s'); if (s) { pick = +s.dataset.s; rv.querySelectorAll('.rv-s').forEach(b => b.classList.toggle('on', +b.dataset.s <= pick)) }
    });
    rv.addEventListener('submit', e => {
      e.preventDefault(); const f = e.target, err = f.querySelector('.ferr');
      if (f.website.value) return;                                   // a bot filled the hidden box
      if (!pick) return err.textContent = 'Pick 1 to 5 stars.';
      if (!f.name.value.trim() || !f.text.value.trim()) return err.textContent = 'Fill in the empty boxes.';
      f.querySelector('button[type=submit]').disabled = true;
      api.review({ pid, pname: P.name || pid, stars: pick, name: f.name.value.trim(), city: f.city.value.trim(), text: f.text.value.trim() })
        .then(() => { sent = true; writing = false; draw() }).catch(() => { err.textContent = 'Could not send. Try again.'; f.querySelector('button[type=submit]').disabled = false });
    });
    draw(); api.reviews(pid).then(r => { list = r; draw() });
  }

  // ---------- sold-out figure: leave a WhatsApp number to hear when it is back ----------
  const wb = document.getElementById('waitBox');
  if (wb) {
    wb.innerHTML = `<form class="wait-box" id="waitForm" novalidate><h3 class="x3s">BACK SOON!</h3><p>Leave your WhatsApp number and we will message you when it is back.</p>
      <div class="wait-row"><input name="phone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" aria-label="MOBILE NUMBER" required><button class="btn" type="submit">NOTIFY ME</button></div><p class="ferr" role="alert"></p></form>`;
    wb.addEventListener('submit', e => {
      e.preventDefault(); const f = e.target, ph = f.phone.value.replace(/\D/g, ''), err = f.querySelector('.ferr');
      if (!phoneOk(ph)) return err.textContent = 'Check your mobile number (11 digits, starts with 01).';
      f.querySelector('button').disabled = true;
      api.wait(wb.dataset.id, ph).then(() => { wb.innerHTML = `<div class="wait-box"><h3 class="x3s">YOU ARE ON THE LIST!</h3><p>We will message you on WhatsApp when it is back.</p></div>` })
        .catch(() => { err.textContent = 'Could not send. Try again.'; f.querySelector('button').disabled = false });
    });
  }

  // ---------- custom figure request page (custom.html) ----------
  const cf = document.getElementById('customForm');
  if (cf) {
    let photo = '';
    const shrink = file => new Promise((ok, no) => {               // photos are made smaller before sending (max 1000 px)
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', TEST ? .7 : .82)) };
      img.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')) }; img.src = u;
    });
    const drop = cf.querySelector('.drop'), inp = cf.querySelector('[name=photo]');
    inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (!f) return;
      shrink(f).then(d => { photo = d; drop.innerHTML = `<img src="${d}" alt=""><small>TAP TO CHANGE THE PHOTO</small>` }).catch(() => { cf.querySelector('.ferr').textContent = 'That photo could not be opened. Try another one.' }) });
    cf.addEventListener('submit', e => {
      e.preventDefault(); const f = cf, err = f.querySelector('.ferr'), ph = f.phone.value.replace(/\D/g, '');
      if (f.website.value) return;
      if (!f.name.value.trim() || !f.character.value.trim()) return err.textContent = 'Fill in the empty boxes.';
      if (!phoneOk(ph)) return err.textContent = 'Check your mobile number (11 digits, starts with 01).';
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true; err.textContent = '';
      api.custom({ name: f.name.value.trim(), phone: ph, character: f.character.value.trim(), size: f.size.value, finish: f.finish.value, notes: f.notes.value.trim(), photo })
        .then(() => { f.outerHTML = `<div class="panel done-box custom-done"><h2 class="x3s">REQUEST SENT!</h2><p>Thank you! We will message you on WhatsApp with a price within 24 hours.</p><a class="btn" href="shop.html">BACK TO SHOP</a></div>` })
        .catch(() => { err.textContent = 'Could not send. Try again, or send it to us on WhatsApp.'; btn.disabled = false });
    });
  }
  return { api, TEST, KEYS };
})();
