// More of the owner's page (orders.html): products (prices, sold out, edit, add), discount codes,
// the inbox (reviews to approve, custom figure requests), WhatsApp messages and a private note on each order,
// and the Excel download. orders.js shows these; on the test copies everything is kept on this device.
window.TDXAdminX = ctx => {
  const { T, esc, egp, TEST, api, when, draw } = ctx;
  const K = { reviews: '3divory-reviews-test', waits: '3divory-waits-test', custom: '3divory-custom-test', codes: '3divory-codes-test', notes: '3divory-notes-test' };
  const lsGet = (k, d = []) => { try { return JSON.parse(localStorage.getItem(K[k]) || 'null') || d } catch (e) { return d } };
  const lsSet = (k, v) => { try { localStorage.setItem(K[k], JSON.stringify(v)) } catch (e) { alert(T('This phone is out of space for test data. Delete some photos or test items.', 'امتلأت مساحة التجربة على هذا الجهاز. احذف بعض الصور أو بيانات التجربة.')); throw e } };
  const post = body => api('', { method: 'POST', body: JSON.stringify(body) });
  if (TEST) try { if (localStorage.getItem(K.codes) === null) localStorage.setItem(K.codes, '[]') } catch (e) {}

  // ---------- where the data lives ----------
  const src = TEST ? {
    catalog: async () => ({ catalog: TDXCat.testGet(), waits: lsGet('waits') }),
    saveCatalog: async c => { TDXCat.testSet(c); return { catalog: TDXCat.testGet() } },
    img: async data => ({ url: data }),                    // test copy: the photo stays inside the saved data
    media: async data => ({ url: data }),
    codes: async () => ({ codes: lsGet('codes') }),
    saveCodes: async codes => { lsSet('codes', codes); return { codes } },
    inbox: async () => ({ reviews: lsGet('reviews'), custom: lsGet('custom') }),
    review: async (id, status) => { lsSet('reviews', status === 'delete' ? lsGet('reviews').filter(r => r.id !== id) : lsGet('reviews').map(r => r.id === id ? { ...r, status } : r)) },
    custom: async (id, status) => { lsSet('custom', status === 'delete' ? lsGet('custom').filter(r => r.id !== id) : lsGet('custom').map(r => r.id === id ? { ...r, status } : r)) },
    waitsDone: async pid => lsSet('waits', lsGet('waits').filter(w => w.pid !== pid)),
    note: async (no, note) => { const a = JSON.parse(localStorage.getItem('3divory-test-orders') || '[]'), o = a.find(x => x.no === no); if (o) { o.note = note; localStorage.setItem('3divory-test-orders', JSON.stringify(a)) } return { order: o } },
    full: async () => ({ orders: JSON.parse(localStorage.getItem('3divory-test-orders') || '[]') }),
    cimg: async c => c.photo || ''
  } : {
    catalog: () => api('?what=catalog'),
    saveCatalog: c => post({ action: 'catalog', catalog: c }),
    img: data => post({ action: 'img', data }),
    media: data => post({ action: 'media', data }),
    codes: () => api('?what=codes'),
    saveCodes: codes => post({ action: 'codes', codes }),
    inbox: () => api('?what=inbox'),
    review: (id, status) => post({ action: 'review', id, status }),
    custom: (id, status) => post({ action: 'custom', id, status }),
    waitsDone: pid => post({ action: 'waits-done', pid }),
    note: (no, note) => post({ action: 'note', no, note }),
    full: (from, to) => api(`?full=1&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
    cimg: async c => { if (!c.photo) return ''; const r = await fetch('/api/orders?cimg=' + encodeURIComponent(c.id), { headers: { authorization: 'Bearer ' + ctx.pw() } }); return r.ok ? URL.createObjectURL(await r.blob()) : '' }
  };

  // ---------- state ----------
  let cat = null, waits = [], codes = null, inbox = null, editing = '', adding = false, busy = '', photos = {};
  const loadCat = () => Promise.all([src.catalog(), src.codes()]).then(([a, b]) => { cat = TDXCat.clean(a.catalog); waits = a.waits || []; codes = b.codes || []; draw() }).catch(() => { cat = cat || TDXCat.clean(); codes = codes || []; draw() });
  const loadInbox = () => src.inbox().then(r => { inbox = r; draw(); (r.custom || []).forEach(c => { if (c.photo && !photos[c.id]) src.cimg(c).then(u => { if (u) { photos[c.id] = u; draw() } }) }) }).catch(() => { inbox = { reviews: [], custom: [] }; draw() });
  const products = () => { const d = TDXCat.apply(JSON.parse(JSON.stringify(window.SITE_DEFAULT)), cat || {}); return d.products || [] };
  const say = m => { const p = document.querySelector('.tdx-msg'); if (p) p.textContent = m };
  const saveCat = () => { busy = 'cat'; return src.saveCatalog(cat).then(r => { cat = TDXCat.clean(r.catalog); busy = ''; say(T('Saved. The shop shows it in a few seconds.', 'تم الحفظ، وسيظهر في المتجر خلال ثوانٍ.')) }).catch(() => { busy = ''; alert(T('Could not save. Try again.', 'تعذّر الحفظ، حاول مرة أخرى.')) }) };
  const setOver = (id, k, v) => { const isNew = cat.added.find(p => p.id === id); if (isNew) isNew[k] = v; else { cat.over[id] = cat.over[id] || {}; cat.over[id][k] = v } };
  const shrink = (file, max) => new Promise((ok, no) => { const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', TEST ? .72 : .85)) };
    img.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')) }; img.src = u });
  const CATS = typeof TDX !== 'undefined' ? TDX.CATS : [];
  const BADGES = ['', 'NEW', 'BEST SELLER', 'HOT', 'SALE', 'LIMITED', 'SET'];
  const BADGE_AR = { '': 'بدون شارة', 'NEW': 'جديد', 'BEST SELLER': 'الأكثر مبيعًا', 'HOT': 'الأكثر طلبًا', 'SALE': 'خصم', 'LIMITED': 'كمية محدودة', 'SET': 'طقم' };
  const badgeOpts = cur => BADGES.map(b => `<option value="${b}"${(cur || '') === b ? ' selected' : ''}>${T(b || 'NO BADGE', BADGE_AR[b])}</option>`).join('');

  let optRowHtml = null;                                  // one option row of the product form, for + ADD OPTION
  // ---------- PRODUCTS tab ----------
  function productsTab() {
    if (!cat) { loadCat(); return `<p class="hint">${T('Loading...', 'جاري التحميل...')}</p>` }
    const ps = products(), waitBy = {};
    waits.forEach(w => (waitBy[w.pid] = waitBy[w.pid] || []).push(w));
    const optRow = (o, i) => `<div class="px-optrow" data-k="${esc(o.k || '')}"><input name="opt_ar" dir="rtl" value="${esc(o.ar || '')}" maxlength="40" placeholder="${T('Name (Arabic)', 'الاسم (عربي)')}" aria-label="${T('Option name (Arabic)', 'اسم الخيار (عربي)')}"><input name="opt_en" dir="ltr" value="${esc(o.en || '')}" maxlength="40" placeholder="${T('Name (English)', 'الاسم (إنجليزي)')}" aria-label="${T('Option name (English)', 'اسم الخيار (إنجليزي)')}">
      <input name="opt_price" type="number" inputmode="numeric" min="0" value="${i === 0 ? '' : esc(o.price ?? '')}" placeholder="${i === 0 ? T('Product price', 'سعر المنتج') : T('Price', 'السعر')}"${i === 0 ? ' disabled' : ''} aria-label="${T('Option price', 'سعر الخيار')}"><button class="key sm danger" type="button" data-optdel aria-label="${T('Delete option', 'حذف الخيار')}">✕</button></div>`;
    optRowHtml = optRow;
    const form = (p, isNew) => `<form class="px-form" data-pform="${isNew ? '' : esc(p.id)}">
      <label>${T('NAME (ENGLISH)', 'الاسم (إنجليزي)')}<input name="name" dir="ltr" value="${esc(p.name || '')}" maxlength="80" required></label>
      <label>${T('NAME (ARABIC, OPTIONAL)', 'الاسم (عربي، اختياري)')}<input name="name_ar" dir="rtl" value="${esc(p.name_ar || '')}" maxlength="80" placeholder="${T('Empty = the English name', 'إذا تُرك فارغًا يظهر الاسم الإنجليزي')}"></label>
      <label>${T('PRICE (EGP)', 'السعر (ج.م)')}<input name="price" type="number" inputmode="numeric" min="0" value="${esc(p.price ?? '')}" required></label>
      <label>${T('OLD PRICE (FOR A DISCOUNT)', 'السعر قبل الخصم')}<input name="was" type="number" inputmode="numeric" min="0" value="${esc(p.was || '')}" placeholder="${T('Empty = no discount', 'اتركه فارغًا إذا لم يكن هناك خصم')}"></label>
      <label>${T('CATEGORY', 'القسم')}<select name="cat">${CATS.map(([k, l]) => `<option value="${k}"${p.cat === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>${T('BADGE', 'الشارة')}<select name="badge">${badgeOpts(p.badge)}</select></label>
      <label>${T('SHORT LINE (ENGLISH)', 'سطر قصير تحت الاسم (إنجليزي)')}<input name="meta" dir="ltr" value="${esc(p.meta || '')}" maxlength="80" placeholder="Marvel · On base"></label>
      <label>${T('SHORT LINE (ARABIC)', 'سطر قصير تحت الاسم (عربي)')}<input name="meta_ar" dir="rtl" value="${esc(p.meta_ar || '')}" maxlength="80" placeholder="مارفل · على قاعدة"></label>
      <label>${T('SERIES', 'السلسلة')}<input name="series" value="${esc(p.series || '')}" maxlength="40" placeholder="MARVEL"></label>
      <p class="hint full">${T('Optional. Shown under the figure on its page. Leave an empty line for a new paragraph, and start a line with - to make a bullet.', 'اختياري، ويظهر أسفل المنتج في صفحته. اترك سطرًا فارغًا لبدء فقرة جديدة، وابدأ السطر بعلامة - ليظهر كنقطة.')}</p>
      <label class="full">${T('DESCRIPTION (ENGLISH)', 'الوصف (إنجليزي)')}<textarea name="desc" dir="ltr" rows="5" maxlength="1200">${esc(p.desc || '')}</textarea></label>
      <label class="full">${T('DESCRIPTION (ARABIC)', 'الوصف (عربي)')}<textarea name="desc_ar" dir="rtl" rows="5" maxlength="1200">${esc(p.desc_ar || '')}</textarea></label>
      <div class="full px-opts"><b>${T('Ways it is sold (optional)', 'خيارات المنتج (اختياري)')}</b>
        <p class="hint">${T('For example 2 busts / 1 bust. The first option uses the product price above; customers pick one on the product page.', 'مثال: تمثالين / تمثال واحد. الخيار الأول سعره هو سعر المنتج أعلاه، ويختار العميل من بينها في صفحة المنتج.')}</p>
        <div class="px-optrows">${(p.opts || []).map((o, i) => optRow(o, i)).join('')}</div>
        <button class="key" type="button" data-optadd>+ ${T('ADD OPTION', 'إضافة خيار')}</button></div>
      <label class="full">${T('PHOTO', 'الصورة')}<input name="photo" type="file" accept="image/*"${isNew ? ' required' : ''}></label>
      ${!isNew && ((window.SITE_DEFAULT.products || []).find(x => x.id === p.id) || {}).cut ? `<label class="chk full"><input type="checkbox" name="keepcut"${(cat.over[p.id] || {}).cut === false ? '' : ' checked'}> ${T('Keep the moving picture in the ads strip (untick it only if the new photo is a different figure)', 'الإبقاء على الصورة المتحركة في شريط الإعلانات (ألغِ التحديد فقط إذا كانت الصورة الجديدة لمجسم مختلف)')}</label>` : ''}
      ${isNew ? '' : `<label class="chk full"><input type="checkbox" name="hidden"${p.hidden ? ' checked' : ''}> ${T('Hide from the shop', 'إخفاء من المتجر')}</label>`}
      <div class="full px-btns"><button class="btn" type="submit">${isNew ? T('PUBLISH', 'نشر') : T('SAVE', 'احفظ')}</button><button class="key" type="button" data-pcancel>${T('CANCEL', 'إلغاء')}</button>
        ${!isNew && cat.added.find(a => a.id === p.id) ? `<button class="key danger" type="button" data-pdel="${esc(p.id)}">${T('DELETE', 'حذف')}</button>` : ''}</div></form>`;
    const cOn = cat.set.custom !== false;
    return `<section class="px-feat${cOn ? ' on' : ''}"><div><b>🎨 ${T('Make Your Own', 'تصميمك الخاص')}</b>
</div>
        <label class="sw" title="${T('On / off', 'مفعّل / متوقف')}"><input type="checkbox" data-cust${cOn ? ' checked' : ''} aria-label="${T('Make Your Own on / off', 'تشغيل / إيقاف تصميمك الخاص')}"><span></span></label></section>
      ${coBox()}
      ${dropBox()}
      <div class="px-head"><h2>${T('Products', 'المنتجات')} · ${ps.length}</h2>${adding ? '' : `<button class="btn" type="button" data-padd>+ ${T('ADD PRODUCT', 'إضافة منتج')}</button>`}</div>
      <p class="tdx-msg" aria-live="polite"></p>
      ${adding ? `<div class="px-row px-new">${form({ cat: 'heroes', badge: 'NEW' }, true)}</div>` : ''}
      <ul class="px-list">${ps.map(p => { const w = waitBy[p.id] || [];
        return `<li class="px-row${p.hidden ? ' is-hidden' : ''}">
        <div class="px-main"><img src="${esc(p.thumb || p.img)}" alt="" class="${p.soldOut ? 'sold' : ''}">
          <div class="px-mid"><b>${esc(p.name)}</b>${p.hidden ? ` <small class="warn">${T('HIDDEN', 'مخفي')}</small>` : ''}
            <label class="px-price">EGP <input type="number" inputmode="numeric" min="0" value="${esc(p.price)}" data-price="${esc(p.id)}" aria-label="${T('Price', 'السعر')}"></label>
            <label class="px-badge">${T('Badge', 'الشارة')} <select data-badge="${esc(p.id)}" aria-label="${T('Badge', 'الشارة')}">${badgeOpts(p.badge)}</select></label></div>
          <div class="px-side"><label class="px-so${p.soldOut ? ' on' : ''}"><input type="checkbox" data-sold="${esc(p.id)}"${p.soldOut ? ' checked' : ''}><span>SOLD OUT</span></label>
            <small class="${p.soldOut ? 'warn' : 'ok'}">${p.soldOut ? T('Cannot be ordered', 'لا يمكن طلبه') : T('In stock', 'متاح للطلب')}</small>
            <button class="lnk" type="button" data-pedit="${esc(p.id)}">${editing === p.id ? T('Close', 'إغلاق') : T('Edit', 'تعديل')}</button></div></div>
        ${w.length ? `<details class="px-wait"><summary>🔔 ${w.length} ${T(w.length === 1 ? 'person waiting for it' : 'people waiting for it', w.length === 1 ? 'شخص في الانتظار' : 'أشخاص في الانتظار')}</summary>
          <p class="hint">${T('When it is back, message them:', 'عند توفر المنتج، أرسل لهم رسالة:')}</p><div class="px-waitlist">${w.map(x => `<a class="key" target="_blank" rel="noopener" href="https://wa.me/2${esc(x.phone)}?text=${encodeURIComponent(`Hi! ${p.name} is back at 3DIVORY 🎉 Order it here: ${location.origin}${location.pathname.replace(/[^/]*$/, '')}product.html?id=${p.id}`)}">${esc(x.phone)}</a>`).join('')}</div>
          <button class="key" type="button" data-wdone="${esc(p.id)}">${T('CLEAR LIST', 'مسح القائمة')}</button></details>` : ''}
        ${editing === p.id ? form(p) : ''}</li>` }).join('')}</ul>
      ${polBox()}
      ${moveBox()}`;
  }

  // ---------- SHIPPING & PAYMENT: fees, free shipping, cash on delivery and InstaPay ----------
  let coOpen = false;
  const coNow = () => Object.assign({ shipCairo: 50, shipOther: 50, freeOver: 0, codFee: 0, dMin: 4, dMax: 9, cod: true, instapay: true, instapayPhone: '', instapayName: '', instapayAddress: '' }, (window.SITE_DEFAULT && window.SITE_DEFAULT.checkout) || {}, (cat && cat.co) || {});
  function coBox() {
    const c = coNow(), same = +c.shipCairo === +c.shipOther;
    const pays = [c.cod && T('Cash on delivery', 'الدفع عند الاستلام'), c.instapay && T('InstaPay', 'إنستاباي')].filter(Boolean).join('، ');
    const nIn = (n, v, l) => `<label>${l}<input name="${n}" type="number" inputmode="numeric" min="0" value="${esc(v ?? 0)}"></label>`;
    return `<section class="tdx-box px-co"><div class="pl-rh"><span><b>🚚 ${T('Shipping & payment', 'الشحن والدفع')}</b>
      <small>${same ? T(`Shipping EGP ${c.shipCairo}`, `الشحن ${c.shipCairo} ج.م`) : T(`Cairo & Giza EGP ${c.shipCairo} · others EGP ${c.shipOther}`, `القاهرة والجيزة ${c.shipCairo} ج.م · باقي المحافظات ${c.shipOther} ج.م`)} · ${T(`delivery ${c.dMin}-${c.dMax} days`, `التوصيل ${c.dMin}-${c.dMax} أيام`)} · ${esc(pays)}</small></span>
      <button class="lnk" type="button" data-coedit>${coOpen ? T('Close', 'إغلاق') : T('Edit', 'تعديل')}</button></div>
      ${coOpen ? `<div class="px-form co-form">
        ${nIn('shipCairo', c.shipCairo, T('SHIPPING: CAIRO & GIZA (EGP)', 'الشحن: القاهرة والجيزة (ج.م)'))}${nIn('shipOther', c.shipOther, T('SHIPPING: OTHER GOVERNORATES (EGP)', 'الشحن: باقي المحافظات (ج.م)'))}
        ${nIn('freeOver', c.freeOver, T('FREE SHIPPING ON ORDERS OVER (0 = NEVER)', 'شحن مجاني للطلبات التي تزيد على (0 = بدون)'))}${nIn('codFee', c.codFee, T('EXTRA FEE FOR CASH ON DELIVERY (EGP)', 'رسوم إضافية للدفع عند الاستلام (ج.م)'))}
        ${nIn('dMin', c.dMin, T('DELIVERY TIME: FROM (DAYS)', 'مدة التوصيل: من (يوم)'))}${nIn('dMax', c.dMax, T('DELIVERY TIME: TO (DAYS)', 'مدة التوصيل: إلى (يوم)'))}
        <label class="chk full"><input type="checkbox" name="cod"${c.cod ? ' checked' : ''}> ${T('Cash on delivery is on', 'الدفع عند الاستلام مفعّل')}</label>
        <label class="chk full"><input type="checkbox" name="instapay"${c.instapay ? ' checked' : ''}> ${T('InstaPay is on', 'إنستاباي مفعّل')}</label>
        <label>${T('INSTAPAY NUMBER', 'رقم إنستاباي')}<input name="instapayPhone" dir="ltr" inputmode="tel" value="${esc(c.instapayPhone)}" maxlength="20"></label>
        <label>${T('INSTAPAY ACCOUNT NAME', 'اسم حساب إنستاباي')}<input name="instapayName" dir="ltr" value="${esc(c.instapayName)}" maxlength="60"></label>
        <label class="full">${T('INSTAPAY ADDRESS (OPTIONAL)', 'عنوان إنستاباي (اختياري)')}<input name="instapayAddress" dir="ltr" value="${esc(c.instapayAddress)}" maxlength="80" placeholder="name@instapay"></label>
        <p class="hint full">${T('The whole site uses these numbers: the checkout, the totals the server charges, the delivery time on the home page and the order confirmation and email, the shipping policy and the chat.', 'يستخدم الموقع كله هذه القيم: صفحة إتمام الطلب، وحساب الإجمالي على السيرفر، ومدة التوصيل في الصفحة الرئيسية وصفحة تأكيد الطلب والإيميل، وسياسة الشحن، وردود المساعد الآلي.')}</p>
        <div class="full px-btns"><button class="btn" type="button" data-cosave>${T('SAVE', 'حفظ')}</button><button class="key" type="button" data-coedit>${T('CANCEL', 'إلغاء')}</button></div></div>` : ''}</section>`;
  }
  async function coClick(q) {
    let b;
    if (q('[data-coedit]')) { coOpen = !coOpen; draw(); return true }
    if ((b = q('[data-cosave]'))) {
      const f = b.closest('.co-form'), g = n => f.querySelector(`[name=${n}]`), n = x => Math.max(0, Math.round(+g(x).value || 0));
      const co = { shipCairo: n('shipCairo'), shipOther: n('shipOther'), freeOver: n('freeOver'), codFee: n('codFee'), dMin: Math.min(60, n('dMin') || 4), dMax: Math.min(60, n('dMax') || 9), cod: g('cod').checked, instapay: g('instapay').checked,
        instapayPhone: g('instapayPhone').value.trim(), instapayName: g('instapayName').value.trim(), instapayAddress: g('instapayAddress').value.trim() };
      if (!co.cod && !co.instapay) return alert(T('Keep at least one way to pay on.', 'يجب تفعيل طريقة دفع واحدة على الأقل.')), true;
      if (co.dMin > co.dMax) return alert(T('The delivery time "from" must not be more than "to".', 'يجب ألا تكون بداية مدة التوصيل أكبر من نهايتها.')), true;
      if (co.instapay && !co.instapayPhone && !co.instapayAddress) return alert(T('Write the InstaPay number or address.', 'اكتب رقم إنستاباي أو عنوانه.')), true;
      cat.co = co; coOpen = false; await saveCat(); draw(); return true;
    }
    return false;
  }

  // ---------- NEW DROP intro: what plays after START SHOPPING (on / off, which figure, a GIF, video or photo) ----------
  let drOpen = false, drDraft = null, drBusy = '';
  const DR0 = () => ((window.SITE_DEFAULT && window.SITE_DEFAULT.home) || {}).drop || {};
  const dropNow = () => Object.assign({ on: true, id: '', media: '', mtype: 'img', pc: '', pctype: 'img', secs: 5, kanji: '', v: 0 }, DR0(), (cat && cat.drop) || {});
  const drWhat = (d, k) => d[k] ? (d[k === 'media' ? 'mtype' : 'pctype'] === 'video' ? T('your video', 'فيديو مرفوع') : T('your GIF / photo', 'GIF أو صورة مرفوعة'))
    : k === 'pc' ? T('same as phones', 'نفس ملف الموبايل') : d.id === DR0().id && DR0().video ? T('the original clip', 'الفيديو الأصلي') : T("the figure's photo", 'صورة المنتج');
  const drPrev = (d, k) => { const u = d[k]; if (!u) return ''; return d[k === 'media' ? 'mtype' : 'pctype'] === 'video' ? `<video class="dr-prev" src="${esc(u)}" muted autoplay loop playsinline></video>` : `<img class="dr-prev" src="${esc(u)}" alt="">` };
  function dropBox() {
    const d = dropNow(), ps = products().filter(p => !p.hidden), p = ps.find(x => x.id === d.id);
    const f = drDraft || d, slot = (k, title) => `<div class="full dr-slot"><b>${title}</b><small>${T('Now', 'الآن')}: ${drWhat(f, k)}</small>${drPrev(f, k)}
        <label class="key dr-up">${drBusy === k ? T('UPLOADING...', 'جاري الرفع...') : T('UPLOAD GIF / VIDEO / PHOTO', 'رفع GIF أو فيديو أو صورة')}<input type="file" data-dfile="${k}" accept="image/gif,image/png,image/jpeg,image/webp,video/mp4,video/webm" hidden${drBusy ? ' disabled' : ''}></label>
        ${f[k] ? `<button class="lnk" type="button" data-dclear="${k}">${T('Remove the upload', 'حذف الملف المرفوع')}</button>` : ''}</div>`;
    return `<section class="tdx-box px-co px-drop"><div class="pl-rh"><span><b>🎬 ${T('START SHOPPING ad', 'إعلان «ابدأ التسوق»')}</b>
      <small>${d.on && p ? T(`Shows ${p.name} · ${drWhat(d, 'media')}${d.pc ? ' · own file for computers' : ''}`, `يعرض ${p.name} · ${drWhat(d, 'media')}${d.pc ? ' · ملف خاص للكمبيوتر' : ''}`) : d.on ? T('Choose a figure', 'اختر منتجًا') : T('Off: START SHOPPING opens the shop at once', 'متوقف: زر «ابدأ التسوق» يفتح المتجر مباشرة')}</small></span>
      <label class="sw" title="${T('On / off', 'مفعّل / متوقف')}"><input type="checkbox" data-dropon${d.on ? ' checked' : ''} aria-label="${T('Ad on / off', 'تشغيل / إيقاف الإعلان')}"><span></span></label>
      <button class="lnk" type="button" data-dedit>${drOpen ? T('Close', 'إغلاق') : T('Edit', 'تعديل')}</button></div>
      ${drOpen ? `<div class="px-form co-form">
        <label class="full">${T('THE FIGURE IN THE AD', 'المنتج في الإعلان')}<select name="did">${ps.map(x => `<option value="${esc(x.id)}"${x.id === f.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        ${slot('media', T('Phones (and computers, unless you add one below)', 'الموبايل (والكمبيوتر إذا لم تضف ملفًا خاصًا له)'))}
        ${slot('pc', T('Computers only (optional)', 'الكمبيوتر فقط (اختياري)'))}
        <label>${T('GIF / PHOTO SHOWS FOR (SECONDS)', 'مدة عرض الـ GIF أو الصورة (ثوانٍ)')}<input name="dsecs" type="number" inputmode="numeric" min="2" max="15" value="${esc(f.secs || 5)}"></label>
        <label>${T('BIG SIDE TEXT (OPTIONAL)', 'نص جانبي كبير (اختياري)')}<input name="dkanji" value="${esc(f.kanji || '')}" maxlength="8"></label>
        <p class="hint full">${T('Up to 8 MB. A video plays to its end; a GIF or photo shows for the seconds above. SKIP always goes straight to the shop.', 'الحد الأقصى 8 ميجابايت. الفيديو يُعرض حتى نهايته، والـ GIF أو الصورة يُعرضان للمدة المحددة أعلاه. زر «تخطي» ينقل إلى المتجر مباشرة.')}</p>
        <div class="full px-btns"><button class="btn" type="button" data-dsave${drBusy ? ' disabled' : ''}>${T('SAVE', 'حفظ')}</button><button class="key" type="button" data-dedit>${T('CANCEL', 'إلغاء')}</button></div></div>` : ''}</section>`;
  }
  const drRead = () => { const box = document.querySelector('.px-drop'); if (!box || !drDraft) return;
    const g = n => box.querySelector(`[name=${n}]`), was = drDraft.id; if (g('did')) drDraft.id = g('did').value; if (g('dsecs')) drDraft.secs = Math.max(2, Math.min(15, Math.round(+g('dsecs').value || 5))); if (g('dkanji')) drDraft.kanji = g('dkanji').value.trim();
    if (drDraft.id !== was && drDraft.kanji && drDraft.kanji === DR0().kanji) drDraft.kanji = '' };   // the built-in side text (悟空) belongs to Goku
  async function dropFile(t) {
    const k = t.dataset.dfile, file = t.files && t.files[0]; if (!file || !drDraft) return true;
    if (file.size > 8e6) { alert(T('The file is bigger than 8 MB. Use a shorter or smaller one.', 'حجم الملف أكبر من 8 ميجابايت. استخدم ملفًا أقصر أو أصغر.')); return true }
    const isVid = /^video\//.test(file.type), still = /^image\/(jpeg|png|webp)$/.test(file.type);
    if (!isVid && !still && file.type !== 'image/gif') { alert(T('Use a GIF, MP4, WEBM, JPG or PNG file.', 'استخدم ملف GIF أو MP4 أو WEBM أو JPG أو PNG.')); return true }
    drRead(); drBusy = k; draw();
    try {
      const data = still ? await shrink(file, 1200) : await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file) });
      const r = await (still ? src.img(data) : src.media(data));
      drDraft[k] = r.url; drDraft[k === 'media' ? 'mtype' : 'pctype'] = isVid ? 'video' : 'img';
    } catch (e) { alert(T('Could not upload. Try again.', 'تعذّر رفع الملف، حاول مرة أخرى.')) }
    drBusy = ''; draw(); return true;
  }
  async function dropClick(q) {
    let b;
    if (q('[data-dedit]')) { drOpen = !drOpen; drDraft = drOpen ? dropNow() : null; draw(); return true }
    if ((b = q('[data-dclear]'))) { drRead(); drDraft[b.dataset.dclear] = ''; draw(); return true }
    if (q('[data-dsave]')) {
      drRead(); const d = { ...drDraft, v: (+dropNow().v || 0) + 1 }; delete d.video;
      cat.drop = d; drOpen = false; drDraft = null;
      try { await saveCat() } catch (e) { alert(T('Could not save. Try again.', 'تعذّر الحفظ، حاول مرة أخرى.')) }
      draw(); return true;
    }
    return false;
  }

  // ---------- POLICIES: the owner edits the policies page, and the short answer the chat gives for each part ----------
  let pe = null, pd = null;                                // pe: what is open ('head', a section number or 'new'); pd: its draft
  const pols = () => JSON.parse(JSON.stringify((cat && cat.pol) || window.SITE_DEFAULT.policies || { sections: [] }));
  const ta = (path, v, rows, dir) => `<textarea data-pf="${path}" rows="${rows}" dir="${dir}">${esc(v || '')}</textarea>`;
  const pin = (path, v, dir) => `<input data-pf="${path}" dir="${dir}" value="${esc(v || '')}">`;
  const plBtns = del => `<div class="full px-btns"><button class="btn" type="button" data-plsave>${T('SAVE', 'حفظ')}</button><button class="key" type="button" data-plcancel>${T('CANCEL', 'إلغاء')}</button>${del ? `<button class="key danger" type="button" data-pldelsec>${T('DELETE SECTION', 'حذف القسم')}</button>` : ''}</div>`;
  const plSay = (s, lang) => { const C = coNow(), ph = ((window.SITE_DEFAULT && window.SITE_DEFAULT.contact) || {}).phone || '';
    return TDXCat.polBrief(s, lang).replace(/\{phone\}/g, ph).replace(/\{cairo\}/g, C.shipCairo ?? '').replace(/\{other\}/g, C.shipOther ?? '').replace(/\{dmin\}/g, C.dMin ?? 4).replace(/\{dmax\}/g, C.dMax ?? 9) };
  function plForm() {
    const d = pd;
    if (pe === 'head') return `<div class="px-form pl-form">
      <label class="full">${T('Intro (Arabic)', 'المقدمة (عربي)')}${ta('lead_ar', d.lead_ar, 2, 'rtl')}</label>
      <label class="full">${T('Intro (English)', 'المقدمة (إنجليزي)')}${ta('lead', d.lead, 2, 'ltr')}</label>
      <label>${T('Effective date (Arabic)', 'تاريخ السريان (عربي)')}${pin('updated_ar', d.updated_ar, 'rtl')}</label>
      <label>${T('Effective date (English)', 'تاريخ السريان (إنجليزي)')}${pin('updated', d.updated, 'ltr')}</label>${plBtns(false)}</div>`;
    const kinds = [['p', T('Paragraph', 'فقرة')], ['li', T('Bullet', 'نقطة')], ['ol', T('Numbered', 'خطوة مرقّمة')]];
    return `<div class="px-form pl-form">
      <label>${T('Title (Arabic)', 'العنوان (عربي)')}${pin('title_ar', d.title_ar, 'rtl')}</label>
      <label>${T('Title (English)', 'العنوان (إنجليزي)')}${pin('title', d.title, 'ltr')}</label>
      <details class="full pl-more"${d.group || d.group_ar ? ' open' : ''}><summary>${T('Group heading above this section (optional)', 'عنوان مجموعة فوق هذا القسم (اختياري)')}</summary>
        <label>${T('Group title (Arabic)', 'عنوان المجموعة (عربي)')}${pin('group_ar', d.group_ar, 'rtl')}</label>
        <label>${T('Group title (English)', 'عنوان المجموعة (إنجليزي)')}${pin('group', d.group, 'ltr')}</label>
        <label>${T('Group intro (Arabic)', 'مقدمة المجموعة (عربي)')}${ta('intro_ar', d.intro_ar, 3, 'rtl')}</label>
        <label>${T('Group intro (English)', 'مقدمة المجموعة (إنجليزي)')}${ta('intro', d.intro, 3, 'ltr')}</label></details>
      <div class="full pl-lines"><b>${T('Text', 'النص')}</b>
        ${d.items.map((it, i) => `<div class="pl-line"><div class="pl-lh"><span>${i + 1}</span><select data-pf="items.${i}.kind" aria-label="${T('Line type', 'نوع السطر')}">${kinds.map(([k, l]) => `<option value="${k}"${(it.ol ? 'ol' : it.li ? 'li' : 'p') === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
          <button class="key sm" type="button" data-plup="${i}" aria-label="${T('Move up', 'تحريك لأعلى')}"${i ? '' : ' disabled'}>↑</button><button class="key sm" type="button" data-pldn="${i}" aria-label="${T('Move down', 'تحريك لأسفل')}"${i < d.items.length - 1 ? '' : ' disabled'}>↓</button><button class="key sm danger" type="button" data-pldel="${i}" aria-label="${T('Delete line', 'حذف السطر')}">✕</button></div>
          ${ta(`items.${i}.ar`, it.ar, 2, 'rtl')}${ta(`items.${i}.en`, it.en, 2, 'ltr')}</div>`).join('')}
        <button class="key" type="button" data-pladd>+ ${T('ADD LINE', 'إضافة سطر')}</button></div>
      ${pe === 'new' ? '' : `<div class="full pl-chat"><b>💬 ${T('What the help chat answers now', 'رد المساعد الآلي الحالي')}</b>
        <p class="hint">${T('Updated automatically from the text above each time you save.', 'يتحدّث تلقائيًا من النص أعلاه عند كل حفظ.')}</p>
        <p class="pl-say" dir="rtl">${esc(plSay(pols().sections[pe], 'ar'))}</p><p class="pl-say" dir="ltr">${esc(plSay(pols().sections[pe], 'en'))}</p></div>`}
      ${plBtns(pe !== 'new')}</div>`;
  }
  function polBox() {
    const P = pols(), S = P.sections || [], AR = T('', '1') === '1';
    const row = (k, title, sub) => `<li class="pl-row${String(pe) === String(k) ? ' on' : ''}"><div class="pl-rh"><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>
      <button class="lnk" type="button" data-pledit="${k}">${String(pe) === String(k) ? T('Close', 'إغلاق') : T('Edit', 'تعديل')}</button></div>${String(pe) === String(k) ? plForm() : ''}</li>`;
    return `<section class="tdx-box px-pol"><div class="px-head"><h2>📜 ${T('Policies', 'السياسات')} · ${S.length}</h2></div>
      <p class="hint">${T('Changes show on the policies page, in the policy tabs on each product page and in the help chat answers.', 'تظهر التعديلات في صفحة السياسات، وفي تبويبات السياسات بصفحة كل منتج، وفي ردود المساعد الآلي.')}</p>
      <p class="hint">${T('These codes fill in by themselves from Shipping & payment, so a change there updates the policies too: {dmin} and {dmax} = delivery days (from / to), {cairo} = shipping to Cairo & Giza, {other} = shipping to other governorates, {phone} = the shop phone.', 'هذه الرموز تُملأ تلقائيًا من «الشحن والدفع»، فأي تعديل هناك يظهر في السياسات أيضًا: {dmin} و{dmax} = أيام التوصيل (من / إلى)، {cairo} = الشحن للقاهرة والجيزة، {other} = الشحن لباقي المحافظات، {phone} = رقم المتجر.')}</p>
      <ul class="pl-list">${row('head', T('Intro and effective date', 'المقدمة وتاريخ السريان'), AR ? P.updated_ar : P.updated)}
        ${S.map((s, i) => row(i, (AR ? s.title_ar : s.title) || s.title || s.title_ar, AR ? s.group_ar : s.group)).join('')}
        ${pe === 'new' ? row('new', T('New section', 'قسم جديد'), '') : ''}</ul>
      <div class="px-btns">${pe === 'new' ? '' : `<button class="key" type="button" data-plnew>+ ${T('ADD SECTION', 'إضافة قسم')}</button>`}${cat.pol ? `<button class="key danger" type="button" data-plreset>${T('RESTORE ORIGINAL POLICIES', 'استرجاع السياسات الأصلية')}</button>` : ''}</div></section>`;
  }
  // typing in the policy form changes the draft only; SAVE publishes it
  document.addEventListener('input', e => {
    const f = e.target.dataset && e.target.dataset.pf; if (!f || !pd) return;
    const k = f.split('.'), v = e.target.value;
    if (k[0] === 'items') { const it = pd.items[+k[1]]; if (!it) return; if (k[2] === 'kind') { delete it.li; delete it.ol; if (v !== 'p') it[v] = true } else it[k[2]] = v }
    else if (k[0] === 'chat') { pd.chat = pd.chat || { en: '', ar: '' }; pd.chat[k[1]] = v }
    else pd[k[0]] = v;
  });
  async function polClick(q) {
    let b;
    if ((b = q('[data-pledit]'))) { const k = b.dataset.pledit, P = pols(); if (String(pe) === k) { pe = null; pd = null } else { pe = k === 'head' ? 'head' : +k; pd = k === 'head' ? { lead: P.lead, lead_ar: P.lead_ar, updated: P.updated, updated_ar: P.updated_ar } : JSON.parse(JSON.stringify(P.sections[+k])) } draw(); return true }
    if (q('[data-plnew]')) { pe = 'new'; pd = { key: 'x' + Date.now().toString(36), icon: 'doc', title: '', title_ar: '', items: [{ en: '', ar: '', li: true }], chat: { en: '', ar: '' } }; draw(); return true }
    if (q('[data-plcancel]')) { pe = null; pd = null; draw(); return true }
    if (q('[data-pladd]')) { pd.items.push({ en: '', ar: '', li: true }); draw(); return true }
    if ((b = q('[data-pldel]'))) { pd.items.splice(+b.dataset.pldel, 1); draw(); return true }
    if ((b = q('[data-plup]')) || (b = q('[data-pldn]'))) { const i = +(b.dataset.plup ?? b.dataset.pldn), j = b.dataset.plup !== undefined ? i - 1 : i + 1; if (pd.items[j]) [pd.items[i], pd.items[j]] = [pd.items[j], pd.items[i]]; draw(); return true }
    if (q('[data-pldelsec]')) {
      if (!confirm(T('Delete this whole section from the policies?', 'حذف هذا القسم بالكامل من السياسات؟'))) return true;
      const P = pols(); P.sections.splice(pe, 1); cat.pol = P; pe = null; pd = null; await saveCat(); draw(); return true
    }
    if (q('[data-plsave]')) {
      const P = pols();
      if (pe === 'head') Object.assign(P, { lead: (pd.lead || '').trim(), lead_ar: (pd.lead_ar || '').trim(), updated: (pd.updated || '').trim(), updated_ar: (pd.updated_ar || '').trim() });
      else {
        const s = { ...pd, title: (pd.title || '').trim(), title_ar: (pd.title_ar || '').trim(), items: pd.items.map(i => ({ ...i, en: (i.en || '').trim(), ar: (i.ar || '').trim() })).filter(i => i.en || i.ar) };
        for (const k of ['group', 'group_ar', 'intro', 'intro_ar']) { s[k] = (s[k] || '').trim(); if (!s[k]) delete s[k] }
        if (!s.title && !s.title_ar) return alert(T('Write the section title.', 'اكتب عنوان القسم.')), true;
        if (pe === 'new' || TDXCat.polHash(s) !== TDXCat.polHash(P.sections[pe])) s.chat = { en: '', ar: '', auto: true, h: '' };
        if (pe === 'new') P.sections.push(s); else P.sections[pe] = s;
      }
      cat.pol = P; pe = null; pd = null; await saveCat(); draw(); return true;
    }
    if (q('[data-plreset]')) { if (!confirm(T('Go back to the original policies? Your policy edits will be removed.', 'استرجاع السياسات الأصلية؟ سيتم حذف كل تعديلاتك على السياسات.'))) return true; delete cat.pol; pe = null; pd = null; await saveCat(); draw(); return true }
    return false;
  }

  // ---------- MOVE CHANGES: what the owner tried on the test copy (kept on that phone) goes to the real shop in one step ----------
  const pack = () => JSON.stringify({ app: '3divory', v: 1, at: new Date().toISOString(), catalog: TDXCat.testGet(), codes: lsGet('codes') });
  const moveBox = () => TEST ? `<details class="tdx-box px-move"><summary>📦 ${T('Move these changes to the real site', 'نقل التعديلات للموقع الأصلي')}</summary>
      <p class="hint">${T('Everything you changed here (prices, sold out, edits, new figures with their photos, Make Your Own, promo codes) in one file. Open the admin of the real site, then Products → Bring changes from the test copy.', 'جميع التعديلات التي أجريتها هنا (الأسعار، المنتجات التي نفدت، التعديلات، المنتجات الجديدة بصورها، تصميمك الخاص، أكواد الخصم) في ملف واحد. افتح لوحة تحكم الموقع الأصلي، ثم من المنتجات اختر ← استيراد التعديلات من نسخة التجربة.')}</p>
      <div class="px-btns"><button class="btn" type="button" data-mvfile>⬇ ${T('DOWNLOAD FILE', 'تحميل الملف')}</button><button class="key" type="button" data-mvcopy>${T('COPY AS TEXT', 'نسخ كنص')}</button></div>
      <p class="mv-msg" aria-live="polite"></p></details>`
    : `<details class="tdx-box px-move"><summary>📥 ${T('Bring changes from the test copy', 'استيراد التعديلات من نسخة التجربة')}</summary>
      <p class="hint">${T('Pick the file you downloaded from the test admin, or paste the copied text. It replaces the current product changes and promo codes here.', 'اختر الملف الذي حمّلته من لوحة تحكم التجربة، أو الصق النص الذي نسخته. ستحل هذه التعديلات محل تعديلات المنتجات وأكواد الخصم الحالية.')}</p>
      <label>${T('FILE', 'الملف')}<input type="file" accept=".json,application/json,text/plain" data-mvin></label>
      <label>${T('OR PASTE THE TEXT', 'أو الصق النص')}<textarea rows="3" data-mvtext placeholder='{"app":"3divory",...}'></textarea></label>
      <div class="px-btns"><button class="btn" type="button" data-mvgo>${T('APPLY TO THE REAL SITE', 'تطبيق على الموقع الأصلي')}</button></div>
      <p class="mv-msg" aria-live="polite"></p></details>`;
  const mvSay = m => { const p = document.querySelector('.mv-msg'); if (p) p.textContent = m };
  async function bringIn(btn) {
    const box = btn.closest('.px-move'), file = box.querySelector('[data-mvin]').files[0];
    let d; try { d = JSON.parse(file ? await file.text() : box.querySelector('[data-mvtext]').value) } catch (e) { d = null }
    if (!d || d.app !== '3divory' || !d.catalog) return mvSay(T('This is not a 3DIVORY changes file.', 'هذا ليس ملف تعديلات 3DIVORY.'));
    const c = TDXCat.clean(d.catalog), nNew = c.added.length, nEd = Object.keys(c.over).length, nCodes = Array.isArray(d.codes) ? d.codes.length : 0;
    if (!confirm(T(`Apply to the real site: ${nEd} edited, ${nNew} new figures, ${nCodes} promo codes? This replaces the current changes.`, `تطبيق على الموقع الأصلي: ${nEd} منتج معدّل، ${nNew} منتج جديد، ${nCodes} كود خصم؟ ستحل هذه التعديلات محل التعديلات الحالية.`))) return;
    btn.disabled = true;
    try {
      const pics = [...c.added, ...Object.values(c.over)].filter(x => x && typeof x.img === 'string' && x.img.startsWith('data:'));
      let i = 0;
      for (const x of pics) { mvSay(T(`Uploading photos ${++i}/${pics.length}...`, `جاري رفع الصور ${i}/${pics.length}...`)); x.img = (await src.img(x.img)).url; if (!x.img) throw new Error('img') }
      mvSay(T('Saving...', 'جاري الحفظ...'));
      cat = TDXCat.clean((await src.saveCatalog(c)).catalog);
      if (Array.isArray(d.codes)) codes = (await src.saveCodes(d.codes)).codes;
      draw(); mvSay(T('Done ✓ The real site shows the changes in a few seconds.', 'تم ✓ ستظهر التعديلات على الموقع الأصلي خلال ثوانٍ.'));
    } catch (e) { btn.disabled = false; mvSay(T('Could not finish. Check the connection and try again.', 'تعذّر الإكمال. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.')) }
  }

  // ---------- PROMO CODES tab: the owner adds, changes, pauses and deletes discount codes ----------
  function codesTab() {
    if (!cat || codes === null) { loadCat(); return `<p class="hint">${T('Loading...', 'جاري التحميل...')}</p>` }
    return `<section class="tdx-box px-codes"><h3>🏷️ ${T('Promo codes', 'أكواد الخصم')} · ${codes.length}</h3>
      <form class="cd-add" data-cadd>
        <label>${T('NEW CODE', 'كود جديد')}<input name="code" placeholder="SUMMER20" maxlength="20" autocapitalize="characters" autocomplete="off" required></label>
        <label>${T('DISCOUNT %', 'نسبة الخصم %')}<input name="pct" type="number" inputmode="numeric" min="1" max="90" placeholder="20" required></label>
        <button class="btn" type="submit">+ ${T('ADD CODE', 'إضافة كود')}</button></form>
      ${codes.length ? `<ul class="cd-list">${codes.map((k, i) => `<li class="${k.on !== false ? '' : 'off'}"><b>${esc(k.code)}</b>
        <span class="cd-pct"><input type="number" min="1" max="90" value="${+k.pct}" data-cpct="${i}" aria-label="%">%</span>
        <small>${T('used', 'استُخدم')} ${+k.uses || 0}×</small>
        <label class="sw" title="${T('On / off', 'مفعّل / متوقف')}"><input type="checkbox" data-con="${i}"${k.on !== false ? ' checked' : ''}><span></span></label>
        <em class="cd-st">${k.on !== false ? T('ON', 'مفعّل') : T('OFF', 'متوقف')}</em>
        <button class="lnk danger" type="button" data-cdel="${i}">${T('Delete', 'حذف')}</button></li>`).join('')}</ul>` : `<p class="hint">${T('No codes yet.', 'لا توجد أكواد حاليًا.')}</p>`}</section>`;
  }

  // ---------- INBOX tab: reviews to approve, custom figure requests ----------
  const newCount = () => inbox ? (inbox.reviews || []).filter(r => r.status !== 'ok').length + (inbox.custom || []).filter(c => c.status !== 'done').length : 0;
  function inboxTab() {
    if (!inbox) { loadInbox(); return `<p class="hint">${T('Loading...', 'جاري التحميل...')}</p>` }
    const ps = Object.fromEntries(products().map(p => [p.id, p]));
    const rv = inbox.reviews || [], wait = rv.filter(r => r.status !== 'ok'), okd = rv.filter(r => r.status === 'ok'), cu = inbox.custom || [];
    const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
    const rvCard = r => `<li class="ib-card"><div><b>${esc(r.name)}${r.city ? ' · ' + esc(r.city) : ''}</b> <span class="st">${stars(+r.stars || 0)}</span><br><small>${esc((ps[r.pid] || {}).name || r.pname || r.pid)} · ${when(r.date)}</small><p>${esc(r.text)}</p></div>
      <div class="ib-btns">${r.status !== 'ok' ? `<button class="btn" type="button" data-rok="${esc(r.id)}">✓ ${T('APPROVE', 'نشر')}</button>` : ''}<button class="key danger" type="button" data-rdel="${esc(r.id)}">${T('DELETE', 'حذف')}</button></div></li>`;
    const SZ = { small: T('Small ~10 cm', 'صغير ~10 سم'), medium: T('Medium ~15 cm', 'وسط ~15 سم'), large: T('Large ~25 cm', 'كبير ~25 سم') }, FN = { painted: T('Fully painted', 'ملون بالكامل'), 'one-colour': T('One colour', 'لون واحد') };
    const cuCard = c => `<li class="ib-card${c.status === 'done' ? ' is-done' : ''}">${c.photo ? (photos[c.id] ? `<a href="${esc(photos[c.id])}" target="_blank" rel="noopener"><img src="${esc(photos[c.id])}" alt=""></a>` : '<span class="ib-noimg">📷</span>') : '<span class="ib-noimg">—</span>'}
      <div><b>${esc(c.character)}</b>${c.order ? ` <small class="ib-ord">${T('ORDER', 'طلب')} #${esc(c.order)}</small>` : ''} <small>${esc(SZ[c.size] || c.size)} · ${esc(FN[c.finish] || c.finish)}</small><br><small>${esc(c.name)} · ${esc(c.phone)} · ${when(c.date)}</small>${c.notes ? `<p>${esc(c.notes)}</p>` : ''}</div>
      <div class="ib-btns"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/2${esc(c.phone)}?text=${encodeURIComponent(`Hi ${c.name}! Thanks for your custom figure request (${c.character}) at 3DIVORY 🙌`)}">WHATSAPP</a>
        ${c.status !== 'done' ? `<button class="key" type="button" data-cudone="${esc(c.id)}">✓ ${T('DONE', 'تم')}</button>` : ''}<button class="key danger" type="button" data-cudel="${esc(c.id)}">${T('DELETE', 'حذف')}</button></div></li>`;
    return `<h2>${T('Custom figure requests', 'طلبات التصميم الخاص')} · ${cu.filter(c => c.status !== 'done').length}</h2>
      ${cu.length ? `<ul class="ib-list">${cu.map(cuCard).join('')}</ul>` : `<p class="locked">${T('No requests yet.', 'لا توجد طلبات بعد.')}</p>`}
      <h2>${T('Reviews to approve', 'تقييمات في انتظار موافقتك')} · ${wait.length}</h2>
      ${wait.length ? `<ul class="ib-list">${wait.map(rvCard).join('')}</ul>` : `<p class="locked">${T('Nothing to approve.', 'لا يوجد شيء في الانتظار.')}</p>`}
      ${okd.length ? `<details class="tdx-more"><summary>${T('Reviews on the site', 'التقييمات المنشورة')} · ${okd.length}</summary><ul class="ib-list">${okd.map(rvCard).join('')}</ul></details>` : ''}`;
  }

  // ---------- order detail: WhatsApp messages and a private note ----------
  const MSG = {
    confirmed: [T('Order confirmed', 'تم تأكيد الطلب'), o => `Hi ${first(o)}! 👋 Your 3DIVORY order #${o.no} is confirmed ✅\nTotal: EGP ${num(o.total)} (${o.pay === 'cod' ? 'cash on delivery' : 'InstaPay'}).\nWe will message you when it ships 🚚`],
    preparing: [T('Being prepared', 'جاري التجهيز'), o => `Hi ${first(o)}! Your 3DIVORY order #${o.no} is being prepared now 🛠️ We will let you know when it ships.`],
    shipped: [T('Shipped', 'تم الشحن'), o => `Good news ${first(o)}! 🚚 Your 3DIVORY order #${o.no} is on its way. ${o.pay === 'cod' ? `Please have EGP ${num(o.total)} ready for the courier.` : ''}`],
    delivered: [T('Delivered, thanks!', 'تم الاستلام'), o => `Thank you ${first(o)}! 💜 We hope you love your figure. If you have a minute, leave us a review on the site: ${location.origin}${location.pathname.replace(/[^/]*$/, '')}shop.html`]
  };
  const first = o => String(o.name || '').trim().split(/\s+/)[0] || '';
  const num = n => (Number(n) || 0).toLocaleString('en-US');
  let pickMsg = {};
  function orderExtra(o) {
    const k = pickMsg[o.no] || ({ new: 'confirmed', pending: 'confirmed', preparing: 'preparing', shipped: 'shipped', delivered: 'delivered' }[o.status] || 'confirmed');
    const text = MSG[k][1](o).trim();
    return `${o.phone ? `<details class="ox-box"><summary>💬 ${T('Ready WhatsApp messages', 'رسائل واتساب جاهزة')}</summary>
        <div class="ox-picks">${Object.entries(MSG).map(([id, [l]]) => `<button class="key${id === k ? ' on' : ''}" type="button" data-msg="${esc(o.no)}:${id}">${l}</button>`).join('')}</div>
        <p class="ox-text">${esc(text).replace(/\n/g, '<br>')}</p>
        <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/2${esc(o.phone)}?text=${encodeURIComponent(text)}">${T('SEND', 'إرسال')}</a></details>` : ''}
      <details class="ox-box ox-note"${o.note ? ' open' : ''}><summary>📝 ${T('Private note', 'ملاحظة خاصة')}${o.note ? ' ✓' : ''}</summary>
        <textarea data-note="${esc(o.no)}" rows="2" maxlength="1000" placeholder="${T('Called, will receive tomorrow after 5...', 'مثال: تم التواصل مع العميل، الاستلام غدًا بعد 5...')}">${esc(o.note || '')}</textarea><small class="ox-saved" data-saved="${esc(o.no)}"></small></details>`;
  }

  // ---------- Excel download ----------
  let xlOpen = false, xlPer = 'month';
  function excelBox() {
    if (!xlOpen) return `<button class="key xl-btn" type="button" data-xl>⬇ EXCEL</button>`;
    return `<div class="tdx-box xl-box"><b>⬇ ${T('Download orders as Excel', 'تحميل الطلبات Excel')}</b>
      <div class="ox-picks">${[['month', T('This month', 'هذا الشهر')], ['last', T('Last month', 'الشهر الماضي')], ['all', T('All', 'الكل')]].map(([k, l]) => `<button class="key${xlPer === k ? ' on' : ''}" type="button" data-xlp="${k}">${l}</button>`).join('')}</div>
      <button class="btn xl-go" type="button" data-xlgo>⬇ ${T('DOWNLOAD', 'تحميل')}</button> <button class="key" type="button" data-xl>${T('CLOSE', 'إغلاق')}</button></div>`;
  }
  function excel(btn) {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const range = xlPer === 'month' ? [new Date(y, m, 1), new Date(y, m + 1, 1)] : xlPer === 'last' ? [new Date(y, m - 1, 1), new Date(y, m, 1)] : [new Date(2000, 0, 1), new Date(3000, 0, 1)];
    const from = range[0].toISOString(), to = range[1].toISOString();
    btn.disabled = true; btn.textContent = T('Preparing...', 'جاري التجهيز...');
    return src.full(from, to).then(r => {
      const os = (r.orders || []).filter(o => String(o.date) >= from && String(o.date) < to).sort((a, b) => String(a.date).localeCompare(String(b.date)));
      const STn = ctx.ST, PAY = ctx.PAY;
      const rows = [[T('Order no.', 'رقم الطلب'), T('Date', 'التاريخ'), T('Status', 'الحالة'), T('Name', 'الاسم'), T('Mobile', 'الموبايل'), T('Governorate', 'المحافظة'), T('Area', 'المنطقة'), T('Address', 'العنوان'),
        T('Figures', 'المنتجات'), T('Pieces', 'عدد القطع'), T('Subtotal', 'المجموع'), T('Discount', 'الخصم'), T('Code', 'الكود'), T('Shipping', 'الشحن'), T('COD fee', 'رسوم الاستلام'), T('Total', 'الإجمالي'), T('Payment', 'الدفع'), T('Customer notes', 'ملاحظات العميل'), T('My note', 'ملاحظتي')]];
      os.forEach(o => rows.push([Number(o.no) || o.no, new Date(o.date).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }), STn[o.status] || o.status, o.name || '', o.phone || '', o.gov || '', o.area || '', o.address || '',
        (o.items || []).map(i => `${i.q} x ${i.name}`).join(', '), (o.items || []).reduce((s, i) => s + (+i.q || 0), 0), +o.sub || 0, +o.disc || 0, o.code || '', +o.ship || 0, +o.fee || 0, +o.total || 0, PAY[o.pay] || o.pay || '', o.notes || '', o.note || '']));
      const live = os.filter(o => o.status !== 'cancelled' && o.status !== 'pending');
      rows.push([], ['', '', '', '', '', '', '', '', T('TOTAL (without cancelled and unpaid InstaPay)', 'الإجمالي (بدون الطلبات الملغية وتحويلات إنستاباي المنتظرة)'), live.reduce((s, o) => s + (o.items || []).reduce((a, i) => a + (+i.q || 0), 0), 0), live.reduce((s, o) => s + (+o.sub || 0), 0), live.reduce((s, o) => s + (+o.disc || 0), 0), '', live.reduce((s, o) => s + (+o.ship || 0), 0), live.reduce((s, o) => s + (+o.fee || 0), 0), live.reduce((s, o) => s + (+o.total || 0), 0)]);
      const name = `3divory-orders-${xlPer === 'all' ? 'all' : range[0].toLocaleString('en-US', { month: 'short' }).toLowerCase() + '-' + range[0].getFullYear()}.xlsx`;
      TDXXlsx.download(TDXXlsx.make(rows, { rtl: TDX.LANG === 'ar' }), name);
      btn.disabled = false; btn.textContent = `✓ ${os.length} ${T('orders', 'طلب')}`;
    }).catch(() => { btn.disabled = false; btn.textContent = T('DID NOT WORK, TRY AGAIN', 'حدثت مشكلة، حاول مرة أخرى') });
  }

  // ---------- clicks, changes, forms ----------
  async function click(e) {
    const t = e.target;
    const q = s => t.closest(s);
    let b;
    if (await polClick(q)) return true;
    if (await coClick(q)) return true;
    if (await dropClick(q)) return true;
    if (q('[data-optadd]')) { const box = t.closest('form').querySelector('.px-optrows'), n = box.children.length; box.insertAdjacentHTML('beforeend', optRowHtml({}, n)); if (n === 0) box.insertAdjacentHTML('beforeend', optRowHtml({}, 1)); return true }
    if (q('[data-optdel]')) { const box = t.closest('.px-optrows'); t.closest('.px-optrow').remove(); [...box.children].forEach((r, i) => { const pr = r.querySelector('[name=opt_price]'); pr.disabled = i === 0; if (i === 0) { pr.value = ''; pr.placeholder = T('Product price', 'سعر المنتج') } }); return true }
    if (q('[data-padd]')) { adding = true; editing = ''; draw(); return true }
    if (q('[data-pcancel]')) { adding = false; editing = ''; draw(); return true }
    if ((b = q('[data-pedit]'))) { editing = editing === b.dataset.pedit ? '' : b.dataset.pedit; adding = false; draw(); return true }
    if ((b = q('[data-pdel]'))) { if (!confirm(T('Delete this figure from the shop?', 'حذف هذا المنتج من المتجر؟'))) return true; cat.added = cat.added.filter(p => p.id !== b.dataset.pdel); delete cat.over[b.dataset.pdel]; editing = ''; await saveCat(); draw(); return true }
    if ((b = q('[data-wdone]'))) { await src.waitsDone(b.dataset.wdone).catch(() => {}); waits = waits.filter(w => w.pid !== b.dataset.wdone); draw(); return true }
    if ((b = q('[data-cdel]'))) { if (!confirm(T('Delete this code?', 'حذف هذا الكود؟'))) return true; codes.splice(+b.dataset.cdel, 1); codes = (await src.saveCodes(codes)).codes; draw(); return true }
    if ((b = q('[data-rok]'))) { b.disabled = true; await src.review(b.dataset.rok, 'ok').catch(() => {}); inbox = null; draw(); return true }
    if ((b = q('[data-rdel]'))) { if (!confirm(T('Delete this review?', 'حذف هذا التقييم؟'))) return true; await src.review(b.dataset.rdel, 'delete').catch(() => {}); inbox = null; draw(); return true }
    if ((b = q('[data-cudone]'))) { await src.custom(b.dataset.cudone, 'done').catch(() => {}); inbox = null; draw(); return true }
    if ((b = q('[data-cudel]'))) { if (!confirm(T('Delete this request?', 'حذف هذا الطلب؟'))) return true; await src.custom(b.dataset.cudel, 'delete').catch(() => {}); inbox = null; draw(); return true }
    if ((b = q('[data-msg]'))) { const [no, k] = b.dataset.msg.split(':'); pickMsg[no] = k; draw(); return true }
    if (q('[data-xl]')) { xlOpen = !xlOpen; draw(); return true }
    if ((b = q('[data-xlp]'))) { xlPer = b.dataset.xlp; draw(); return true }
    if ((b = q('[data-xlgo]'))) { excel(b); return true }
    if (q('[data-mvfile]')) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pack()], { type: 'application/json' })); a.download = '3divory-changes-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.append(a); a.click(); a.remove(); mvSay(T('Downloaded ✓', 'تم التحميل ✓')); return true }
    if (q('[data-mvcopy]')) { navigator.clipboard.writeText(pack()).then(() => mvSay(T('Copied ✓ Paste it in the real admin.', 'تم النسخ ✓ الصقه في لوحة تحكم الموقع الأصلي.')), () => mvSay(T('Copy did not work, use DOWNLOAD FILE.', 'تعذّر النسخ، استخدم تحميل الملف.'))); return true }
    if ((b = q('[data-mvgo]'))) { bringIn(b); return true }
    return false;
  }
  async function change(e) {
    const t = e.target;
    if (t.dataset.dropon !== undefined) { cat.drop = { ...dropNow(), on: t.checked }; delete cat.drop.video; await saveCat(); draw(); return true }
    if (t.dataset.dfile !== undefined) return dropFile(t);
    if (t.dataset.price !== undefined) { setOver(t.dataset.price, 'price', Math.max(0, Math.round(+t.value || 0))); await saveCat(); return true }
    if (t.dataset.cust !== undefined) {
      if (!t.checked && !confirm(T('Pause Make Your Own? It will be hidden from the site and no new custom requests can be placed.', 'إيقاف خدمة التصميم الخاص؟ سيختفي القسم من الموقع، ولن يتمكن العملاء من إرسال طلبات جديدة.'))) { t.checked = true; return true }
      cat.set = { ...(cat.set || {}), custom: t.checked }; await saveCat(); draw(); return true }
    if (t.dataset.badge !== undefined) { setOver(t.dataset.badge, 'badge', BADGES.includes(t.value) ? t.value : ''); await saveCat(); draw(); return true }
    if (t.dataset.sold !== undefined) { setOver(t.dataset.sold, 'soldOut', t.checked); await saveCat(); draw(); return true }
    if (t.dataset.stock !== undefined) { setOver(t.dataset.stock, 'soldOut', !t.checked); await saveCat(); draw(); return true }
    if (t.dataset.cpct !== undefined) { const v = Math.round(+t.value); if (!(v >= 1 && v <= 90)) { alert(T('Discount from 1 to 90%.', 'نسبة الخصم من 1 إلى 90%.')); draw(); return true } codes[+t.dataset.cpct].pct = v; codes = (await src.saveCodes(codes)).codes; draw(); return true }
    if (t.dataset.con !== undefined) { codes[+t.dataset.con].on = t.checked; codes = (await src.saveCodes(codes)).codes; draw(); return true }
    if (t.dataset.note !== undefined) {
      const no = t.dataset.note, s = document.querySelector(`[data-saved="${CSS.escape(no)}"]`);
      if (s) s.textContent = T('Saving...', 'جاري الحفظ...');
      return src.note(no, t.value).then(r => { if (r && r.order) ctx.setOpen(no, r.order); if (s) s.textContent = '✓ ' + T('Saved', 'تم الحفظ') }).catch(() => { if (s) s.textContent = T('Not saved, try again', 'تعذّر الحفظ، حاول مرة أخرى') }).then(() => true);
    }
    return false;
  }
  async function submit(e) {
    const f = e.target;
    if (f.matches('[data-cadd]')) {
      e.preventDefault(); const code = f.code.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''), pct = Math.round(+f.pct.value);
      if (!code || !(pct >= 1 && pct <= 90)) return alert(T('Write a code and a discount from 1 to 90%.', 'اكتب الكود ونسبة خصم من 1 إلى 90%.')), true;
      if (codes.some(k => k.code === code)) return alert(T('This code is already there.', 'هذا الكود موجود بالفعل.')), true;
      codes.push({ code, pct, on: true, uses: 0 }); codes = (await src.saveCodes(codes)).codes; draw(); return true;
    }
    if (f.matches('[data-pform]')) {
      e.preventDefault(); const id = f.dataset.pform, isNew = !id, btn = f.querySelector('button[type=submit]');
      const v = { name: f.name.value.trim(), price: Math.max(0, Math.round(+f.price.value || 0)), was: Math.max(0, Math.round(+f.was.value || 0)), cat: f.cat.value, badge: f.badge.value, meta: f.meta.value.trim(), desc: f.desc.value.trim() };
      const num = x => { const n = parseFloat(x); return n > 0 ? String(Math.round(n * 10) / 10) : '' };
      Object.assign(v, { series: f.series.value.trim().toUpperCase(), height: '', width: '', depth: '', weight: '' });
      Object.assign(v, { name_ar: f.name_ar.value.trim(), meta_ar: f.meta_ar.value.trim(), desc_ar: f.desc_ar.value.trim(), material: '', material_ar: '' });
      { const rows = [...f.querySelectorAll('.px-optrow')].map((r, i) => ({ k: r.dataset.k || String(i + 1), ar: r.querySelector('[name=opt_ar]').value.trim(), en: r.querySelector('[name=opt_en]').value.trim(), price: i === 0 ? v.price : Math.max(0, Math.round(+r.querySelector('[name=opt_price]').value || 0)) })).filter(o => o.en || o.ar);
        const ks = new Set(); rows.forEach((o, i) => { if (ks.has(o.k)) o.k = 'o' + (i + 1); ks.add(o.k) });
        if (rows.length === 1) return alert(T('Add at least two options, or delete the one option.', 'أضف خيارين على الأقل، أو احذف الخيار الوحيد.')), true;
        if (rows.some((o, i) => i && !o.price)) return alert(T('Write a price for every option.', 'اكتب سعرًا لكل خيار.')), true;
        v.opts = rows }
      if (!v.name) return true;
      btn.disabled = true; btn.textContent = T('Saving...', 'جاري الحفظ...');
      try {
        const file = f.photo.files && f.photo.files[0];
        if (f.keepcut) v.cut = f.keepcut.checked;
        if (file) v.img = (await src.img(await shrink(file, 1200))).url;
        if (isNew) {
          if (!v.img) throw new Error('photo');
          const base = v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'figure';
          let nid = base, n = 2; const taken = new Set(products().map(p => p.id)); while (taken.has(nid)) nid = base + '-' + n++;
          cat.added.push({ id: nid, style: 'arcade', ...v }); adding = false;
        } else {
          for (const k of Object.keys(v)) setOver(id, k, v[k]);
          setOver(id, 'hidden', !!(f.hidden && f.hidden.checked)); editing = '';
        }
        await saveCat(); draw();
      } catch (x) { btn.disabled = false; btn.textContent = isNew ? T('PUBLISH', 'نشر') : T('SAVE', 'احفظ'); alert(x.message === 'photo' ? T('Add a photo of the figure.', 'أضف صورة للمنتج.') : T('Could not save. Try again.', 'تعذّر الحفظ، حاول مرة أخرى.')) }
      return true;
    }
    return false;
  }
  const SEL = '[data-coedit],[data-dedit],[data-dclear],[data-dsave],[data-cosave],[data-optadd],[data-optdel],[data-pledit],[data-plnew],[data-plcancel],[data-pladd],[data-pldel],[data-plup],[data-pldn],[data-pldelsec],[data-plsave],[data-plreset],[data-padd],[data-pcancel],[data-pedit],[data-pdel],[data-wdone],[data-cdel],[data-rok],[data-rdel],[data-cudone],[data-cudel],[data-msg],[data-xl],[data-xlp],[data-xlgo],[data-mvfile],[data-mvcopy],[data-mvgo]';
  const owns = e => !!e.target.closest(SEL);
  const refresh = () => { inbox = null; cat = null };
  return { productsTab, codesTab, inboxTab, orderExtra, excelBox, click, change, submit, newCount, loadInbox, refresh, owns };
};
