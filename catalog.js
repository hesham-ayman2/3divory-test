// The owner's product changes made on the admin page (prices, sold out, hidden, edits, new figures), laid over data.js.
// Used by the site (styles.js load), the admin page (orders.js) and the server (worker.mjs), so all three agree.
// On Cloudflare the changes come from /api/catalog.js (window.__CATALOG); on the test copies they are kept on this device.
window.TDXCat = (() => {
  const TEST_KEY = '3divory-catalog-test';
  const EDIT = ['name', 'name_ar', 'price', 'was', 'meta', 'meta_ar', 'desc', 'desc_ar', 'badge', 'cat', 'img', 'soldOut', 'hidden', 'opts'];
  const SPEC = ['series', 'height', 'width', 'depth', 'weight', 'material', 'material_ar', 'name_ar', 'meta', 'meta_ar', 'desc', 'desc_ar'];   // the figure's details; may be emptied
  const clean = c => ({ over: (c && typeof c.over === 'object' && c.over) || {}, added: Array.isArray(c && c.added) ? c.added : [], set: { custom: !(c && c.set && c.set.custom === false) },
    pol: c && c.pol && typeof c.pol === 'object' && Array.isArray(c.pol.sections) ? c.pol : undefined,
    co: c && c.co && typeof c.co === 'object' ? c.co : undefined,
    drop: c && c.drop && typeof c.drop === 'object' ? c.drop : undefined });   // drop: the NEW DROP intro after START SHOPPING, when the owner changed it   // co: shipping fees and payment settings, when the owner changed them   // pol: the policies page, when the owner edited it
  function apply(site, cat) {
    cat = clean(cat);
    site.customOn = cat.set.custom;
    if (cat.pol) site.policies = cat.pol;
    if (cat.drop) { const d0 = (site.home && site.home.drop) || {}, d = { ...d0, ...cat.drop };
      if (d.id !== d0.id) d.video = '';                                                  // the built-in clip belongs to its own figure
      site.home = { ...(site.home || {}), drop: d } }
    if (cat.co) site.checkout = Object.assign({}, site.checkout, cat.co);                     // Make Your Own: the owner can switch it off from the admin page
    const list = (site.products || []).concat(cat.added.map(p => ({ style: 'arcade', ...p, thumb: p.img })));
    site.products = list.map(p => {
      const o = cat.over[p.id]; if (!o) return p;
      const q = { ...p }; for (const k of EDIT) if (o[k] !== undefined && o[k] !== '') q[k] = o[k];
      for (const k of SPEC) if (typeof o[k] === 'string') q[k] = o[k];
      if (typeof o.badge === 'string') q.badge = o.badge;                                   // the badge may be removed (empty)
      if (o.img) { q.thumb = o.img; if (o.cut === false) delete q.cut }   // a new photo keeps the moving cut-out in the ads strip, unless the owner said it is a different figure
      if (o.price !== undefined) q.price = Number(o.price) || 0;
      if (o.was !== undefined) q.was = Number(o.was) || 0;
      return q;
    });
    return site;
  }
  const isTest = () => typeof location !== 'undefined' && (/\.github\.io$/.test(location.hostname) || (!!(window.claude && window.claude.use) && !/(^|\.)3divory\.com$/.test(location.hostname)));
  const testGet = () => { try { return clean(JSON.parse(localStorage.getItem(TEST_KEY) || 'null')) } catch (e) { return clean() } };
  const testSet = c => { localStorage.setItem(TEST_KEY, JSON.stringify(clean(c))) };
  // what this page should lay over data.js
  const current = () => isTest() ? testGet() : clean(window.__CATALOG);
  // figures sold in more than one way (2 busts / 1 bust): each choice is its own cart line, id "titans~1".
  // The first choice follows the figure's price, so a price change from the admin page still works.
  const opts = (products, lang) => (products || []).flatMap(p => (p.opts || []).map((o, i) => ({ ...p, id: p.id + '~' + o.k, optOf: p.id, optK: o.k, optName: o.en, optName_ar: o.ar,
    name: p.name + ' (' + (lang === 'ar' && o.ar ? o.ar : o.en) + ')', price: i === 0 ? Number(p.price) || 0 : Number(o.price) || 0, opts: undefined })));
  // the chat's short answer for a policies section. A summary made automatically is used only while the section's
  // text is the one it was made from (polHash); otherwise the chat answers with the section's own lines.
  const polHash = s => { const t = JSON.stringify(((s && s.items) || []).map(i => [i.en || '', i.ar || ''])); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36) };
  const polFresh = s => { const c = s && s.chat; return !!(c && (c.en || c.ar) && (!c.auto || c.h === polHash(s))) };
  const polBrief = (s, lang) => {
    if (!s) return '';
    if (polFresh(s)) return (lang === 'ar' ? s.chat.ar || s.chat.en : s.chat.en || s.chat.ar) || '';
    let out = '';
    for (const l of (s.items || []).map(i => (lang === 'ar' ? i.ar || i.en : i.en || i.ar) || '').filter(Boolean)) { if (out && (out + ' ' + l).length > 420) break; out += (out ? ' ' : '') + l }
    return out;
  };
  return { apply, clean, current, isTest, testGet, testSet, opts, EDIT, SPEC, polHash, polFresh, polBrief };
})();
