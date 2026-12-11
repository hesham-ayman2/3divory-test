// Help chat. Typed messages are answered by an AI that knows only this shop's facts (from data.js);
// the quick buttons, and any time no AI is available, use the short written answers in data.js ("chat").
{
  const SITE = window.SITE || TDX.load(), esc = TDX.esc;
  const CH = SITE.chat || (window.SITE_DEFAULT && window.SITE_DEFAULT.chat) || {};
  const UI_AR = TDX.LANG === 'ar';
  const isAr = s => /[ء-ي]/.test(s);
  const norm = s => String(s || '').toLowerCase()
    .replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^a-z0-9ء-ي]+/g, ' ').trim();

  // ---------- understanding the question ----------
  // a word starting with "=" must match exactly (no close-spelling match: "site" is not "size")
  const W = {
    ship: ['ship', 'shipping', 'shipment', 'delivery', 'deliver', 'courier', 'شحن', 'الشحن', 'شحنه', 'توصيل', 'التوصيل', 'مندوب', 'shahn', 'tawsil', 'tawseel'],
    time: ['when', 'how long', 'time', 'days', 'arrive', 'eta', 'امتي', 'امتا', 'هيوصل', 'يوصل', 'توصل', 'يوصلني', 'وصول', 'مده', 'وقت', 'كام يوم', 'ايام', 'emta', 'imta'],
    money: ['price', 'cost', 'fee', 'fees', 'how much', 'charge', 'بكام', 'كام', 'سعر', 'مصاريف', 'تكلفه', 'فلوس', 'تمن', 'bkam', 'b kam'],
    place: ['cairo', 'giza', 'alex', 'alexandria', 'governorate', 'city', 'القاهره', 'قاهره', 'الجيزه', 'جيزه', 'اسكندريه', 'الاسكندريه', 'محافظه', 'محافظات', 'الصعيد', '=المنصوره', 'طنطا', 'اسيوط', 'بورسعيد', 'السويس', 'الاسماعيليه', 'اسوان', 'الاقصر', 'سوهاج', 'المنيا', 'الزقازيق', 'دمياط', 'الغردقه', 'شرم', 'الفيوم', 'بنها', 'شبين'],
    order: ['order', 'my order', 'track', 'tracking', 'status', 'طلبي', 'الطلب', 'طلب', 'اوردر', 'الاوردر', 'اوردري'],
    returns: ['return', 'returns', 'returning', 'returnable', 'يترجع', 'يرجع', 'ترجيع', 'رجوع', 'exchange', 'replace', 'replacement', 'send back', 'send it back', 'changed my mind', 'change my mind', 'استرجاع', 'ارجاع', 'ارجع', 'ارجعه', 'ارجعها', 'رجع', 'مرتجع', 'استبدال', 'ابدل', 'ابدله', 'ابدلها', 'تبديل', 'اغيره', 'غيرت رايي', 'raga3', 'rag3'],
    refund: ['refund', 'refunds', 'money back', 'my money', 'استرداد', 'استرد', 'فلوسي', 'ترجعولي', 'رجعولي', 'ارجعلي', 'ترجعلي', 'بترجع', 'هترجع', 'الفلوس ترجع'],
    cancel: ['cancel', 'cancellation', 'الغي', 'الغاء', 'الغيه', 'كنسل', 'اكنسل'],
    damaged: ['damaged', 'damage', 'broken', 'broke', 'cracked', 'defect', 'defective', 'faulty', 'wrong item', 'wrong figure', 'missing', 'scratched', 'warranty', 'guarantee', 'مكسور', 'مكسوره', 'اتكسر', 'اتكسرت', 'كسر', 'بايظ', 'بايظه', 'تالف', 'عيب', 'معيوب', 'مضروب', 'مخدوش', 'غلط', 'ناقص', 'ناقصه', '=ضمان'],
    howto: ['how', 'how do i', 'how can i', 'steps', 'what do i do', 'what should i do', 'process', 'request', 'ازاي', 'اعمل ايه', 'الخطوات', 'خطوات', 'الطريقه', 'طريقه', 'ابعت ايه', 'محتاج ايه', 'izay', 'ezay'],
    condition: ['condition', 'original', 'packaging', '=box', '=used', 'opened', 'misuse', 'حالته', 'حالتها', 'العلبه', 'علبه', 'الكرتونه', 'استعملته', 'استخدمته', 'فتحته', 'التغليف'],
    printing: ['print', 'printed', 'printing', '3d', 'material', 'plastic', 'quality', '=pla', '=layer', '=layers', 'layer lines', 'finishing', 'colour', 'color', 'طباعه', 'مطبوع', '=بتطبعوا', 'خامه', 'بلاستيك', 'جوده', '=خطوط', 'طبقات', 'تشطيب', 'لون', 'الوان'],
    size: ['=size', 'sizes', 'height', 'tall', 'dimensions', 'big', 'مقاس', 'مقاسات', 'حجم', 'طول', 'طوله', 'طولها', 'ارتفاع', 'كبير', 'سم'],
    legal: ['law', 'legal', '=rights', 'consumer', 'قانون', 'القانون', 'حقوقي', 'حقي', 'المستهلك'],
    privacy: ['privacy', 'private', 'personal', 'my data', 'my information', 'delete my', 'خصوصيه', 'بيانات', 'بياناتي', 'معلوماتي', 'امسح', 'امان', 'safe'],
    payment: ['pay', 'payment', 'cash', '=card', 'instapay', 'wallet', 'visa', 'cod', 'دفع', 'الدفع', 'ادفع', 'كاش', 'فيزا', 'كارت', 'انستاباي', 'محفظه', 'فودافون', 'عربون', 'مقدم'],
    // reaching us: the number, WhatsApp, email, social pages, the website, hours, where we are
    phone: ['phone', 'number', 'call', 'mobile', 'phone number', 'رقم', 'رقمكم', 'رقمك', 'نمره', 'نمرتكم', 'تليفون', 'تلفون', 'موبايل', 'اتصل', 'اكلمكم', 'نكلمكم', 'rakam', 'raqam'],
    whats: ['whatsapp', '=whats', '=wa', 'واتس', 'واتساب', 'وتس'],
    email: ['email', 'e mail', '=mail', 'gmail', 'ايميل', 'الايميل', 'ميل', 'جيميل'],
    social: ['instagram', 'insta', '=ig', 'facebook', '=fb', 'tiktok', 'tik tok', 'twitter', 'social', '=page', 'انستجرام', 'انستا', 'انستغرام', 'فيس', 'فيسبوك', 'تيك توك', 'تويتر', 'سوشيال', 'بيدج', 'صفحتكم', 'اكونت'],
    web: ['website', '=site', '=web', '=link', 'url', 'الموقع', 'موقع', 'موقعكم', 'ويب سايت', 'ويبسايت', 'سايت', 'لينك'],
    hours: ['=hours', 'open', 'opening', 'working hours', 'available', 'مواعيد', 'مواعيدكم', 'بتفتحوا', 'شغالين', 'فاتحين', 'متاحين', 'بتردوا'],
    where: ['address', 'location', 'branch', '=store', 'visit', 'pick up', 'pickup', 'located', 'where are you', 'based', 'come to you', 'عنوان', 'عنوانكم', 'مكان', 'مكانكم', 'فرع', 'محل', 'معرض', 'اجيلكم', 'استلم بنفسي'],
    contact: ['contact', 'reach', 'reach you', 'get in touch', '=talk', 'support', 'customer service', 'تواصل', 'اتواصل', 'التواصل', 'اكلم', 'كلموني', 'خدمه العملاء', 'الدعم', 'اوصلكم', 'اوصلكوا', 'نتواصل', 'حد يرد', 'يرد عليا', 'اتكلم مع حد', 'real person', 'human', 'agent', 'someone'],
    about: ['what do you sell', 'what is 3divory', 'about you', 'about 3divory', 'who are you guys', 'بتبيعوا ايه', 'بتعملوا ايه', 'انتو مين', 'انتوا مين', 'مين انتم', 'عندكم ايه', 'شغلكم ايه'],
    hello: ['hi', 'hello', 'hey', 'hii', 'salam', 'good morning', 'good evening', 'اهلا', 'السلام', 'سلام عليكم', 'هاي', 'هالو', 'مرحبا', 'صباح', 'مساء', 'ahlan'],
    custom: ['custom', 'customize', 'personalized', 'my own design', 'special order', 'make me', 'مخصوص', 'مخصص', 'تصميم خاص', 'التصميم الخاص', 'تصميمك الخاص', 'اطلب تصميم', 'تعملولي', 'تعملي', 'تعملوا لي', 'من تصميمي', 'شخصيه خاصه', 'صوره بتاعتي'],
    // small talk: answered kindly, never "I don't understand"
    howareyou: ['how are you', 'how r u', 'how are u', 'hows it going', 'whats up', 'wassup', 'ازيك', 'ازيكم', 'عامل ايه', 'عاملين ايه', 'اخبارك', 'اخباركم', 'ايه الاخبار', 'عامله ايه', 'izayak', 'ezayak', 'ezayek', '3amel eh', 'zay elfol'],
    praise: ['nice', 'great', 'amazing', 'awesome', '=cool', '=love', 'beautiful', '=perfect', '=wow', '=best', 'good job', 'well done', 'lovely', 'حلو', 'حلوه', 'حلوين', 'جميل', 'جميله', 'تحفه', 'روعه', 'رائع', 'جامد', 'جامده', 'عظمه', 'فظيع', 'خطير', 'تجنن', 'ممتاز', 'برافو', 'حبيت', 'عاجبني', 'عجبني', 'عجبتني', 'شغل عالي', 'ابداع', '7elw', 'gamed', 'to7fa'],
    complain: ['angry', 'upset', 'unhappy', 'not happy', 'late', 'delayed', 'still waiting', 'rude', '=mad', 'زعلان', 'زعلانه', 'مضايق', 'متضايق', 'مش راضي', 'مش مبسوط', 'اتأخر', 'اتاخر', 'متاخر', 'متأخر', 'لسه موصلش', 'محدش رد', 'محدش بيرد', 'مستفز', 'قرفتوني', '=bad', '=ugly', 'worst', 'terrible', 'awful', '=hate', '=scam', 'disappointed', 'not good', 'too expensive', 'وحش', 'وحشه', 'وحشين', 'زباله', 'سيء', 'سيئ', 'مش حلو', 'مش حلوه', 'مش عاجبني', 'نصب', 'نصابين', 'غالي', 'غاليه', 'غاليين', 'زفت', 'مقرف', 'خساره', 'w7sh', 'wehsh'],
    bye: ['bye', 'goodbye', 'see you', 'good night', 'باي', 'مع السلامه', 'سلام عليكو', 'تصبح علي خير', 'يلا باي', 'bye bye'],
    who: ['who are you', 'are you a bot', 'are you human', 'are you real', 'your name', 'انت مين', 'مين انت', 'انت بوت', 'انت روبوت', 'اسمك ايه', 'انت حقيقي', 'بني ادم'],
    ok: ['ok', 'okay', '=k', 'alright', 'fine', 'sure', 'yes', 'no', 'تمام', 'ماشي', 'اوكي', 'اوك', 'طيب', 'حاضر', 'اه', 'ايوه', 'لا', 'خلاص', 'tamam', 'mashy'],
    laugh: ['haha', 'hahaha', 'lol', 'lmao', 'ههه', 'هههه', 'ههههه', 'هههههه', 'خخخ', '😂', 'hhh'],
    thanks: ['thanks', 'thank you', '=thx', 'شكرا', 'متشكر', 'متشكرين', 'تسلم', 'تسلموا', 'ميرسي', 'مرسي'],
    prices: ['prices', 'price list', 'catalog', 'figure', 'figures', 'products', 'buy', 'اسعار', 'منتجات', 'مجسم', 'مجسمات', 'فيجر', 'فيجرز', 'كاركتر', 'كاركترز', 'اشتري', 'تماثيل']
  };
  // close spelling counts too: one letter off for short words, two for long ones
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c } return p[b.length] };
  const hits = (text, toks, words) => words.reduce((n, w) => { const exact = w[0] === '=', k = norm(exact ? w.slice(1) : w);
    if (exact || k.includes(' ') || k.length < 4) return n + (text.includes(' ' + k + ' ') ? 1 : 0);
    return n + (text.includes(' ' + k) || toks.some(t => t.length >= 4 && lev(t, k) <= (k.length >= 7 ? 2 : 1)) ? 1 : 0) }, 0);

  const ALIAS = { batman: ['باتمان', 'بات مان'], batnoir: ['باتمان نوار', 'نوار'], spiderman: ['سوبيريور', 'سبايدر', 'سبيدر'], symbiote: ['فينوم', 'سبايدر', 'سبيدر'],
    stand: ['ستاند', 'سماعه', 'سبايدر', 'سبيدر'], sonic: ['سونيك'], vaultboy: ['فولت', 'فول اوت'], scooby: ['سكوبي'], stitch: ['ستيتش', 'ستتش'], groot: ['جروت', 'غروت'],
    titans: ['تايتن', 'تيتان', 'العمالقه'], kitty: ['كيتي'], dragon: ['تنين', 'دراجون'], chess: ['شطرنج'], car: ['عربيه', 'سياره'], vw: ['فولكس'] };
  const products = () => (SITE.products || []).filter(p => !p.hidden);
  const findProducts = (text, toks) => {
    const sc = products().map(p => {
      if ((ALIAS[p.id] || []).some(a => text.includes(' ' + norm(a)))) return { p, s: 1 };
      const nt = norm(p.name).split(' ').filter(t => t.length > 2 && !['set', 'the', 'model', 'hello'].includes(t));
      const h = nt.filter(t => text.includes(' ' + t) || toks.some(x => x.length >= 5 && lev(x, t) <= 1)).length;
      return { p, s: nt.length ? h / nt.length : 0 };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    return sc.length ? sc.filter(x => x.s >= sc[0].s * 0.7).slice(0, 3).map(x => x.p) : [];
  };

  // which answers fit this message, best first (at most two)
  function topics(q) {
    // "how many days" is about time, not money; Arabic words also count without ال / وال / بال in front
    const base = norm(q).replace(/(^| )كام (يوم|ايام|ساعه)( |$)/g, '$1مده$3').split(' ');
    const toks = [...new Set(base.flatMap(t => [t, t.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, '')]))];
    const bare = base.map(t => t.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, ''));
    const text = ' ' + base.join(' ') + ' ' + bare.join(' ') + ' ';   // both spellings, in order, so two-word phrases still match
    const n = {}; for (const k in W) n[k] = hits(text, toks, W[k]);
    const prods = findProducts(text, toks), out = [];
    const ship = n.ship || n.place;
    const where = / فين | where | status | track/.test(text);
    const after = n.returns || n.refund || n.damaged || n.cancel;         // after-sale questions go to the policies, not the order lookup
    if (n.order && !after && !n.complain && !n.phone && (n.time || where || !ship)) out.push('order');
    if (n.order && n.phone && !after && !n.whats) out.push('order');      // "my order number"
    if (ship && (n.money || n.place)) out.push('fees');
    if (ship && n.time && !out.includes('order')) out.push('delivery');
    if (ship && !n.money && !n.time && !n.place && !n.order) out.push('delivery', 'fees');
    // returns, exchanges, refunds, damaged figures: each answered from its own policy section
    if (n.custom && (n.returns || n.refund || n.damaged)) out.push('customret');
    else if (n.custom) out.push('custom');
    const broken = /مكسور|اتكسر|broken|broke|cracked|بايظ|تالف|مضروب/.test(text);
    if (n.printing && n.damaged && !broken) out.push('printing');   // "are layer lines a defect?": the printing answer already covers real defects
    else if (n.damaged && !out.includes('customret')) out.push('damaged');
    if (n.cancel) out.push('cancel');
    if (n.howto && (n.returns || n.damaged || n.refund)) out.push('request');
    if (n.refund && !out.includes('customret')) out.push('refunds');
    if (n.returns && !n.damaged && !out.includes('customret')) out.push(n.condition ? 'condition' : 'returns');
    if (n.legal) out.push('legal');
    if (prods.length) out.push(n.size ? 'size' : 'product');
    else if (n.size) out.push('size');
    if (n.payment) out.push('payment');
    if (n.printing) out.push('printing');
    if (n.privacy) out.push('privacy');
    // reaching us: the number alone, or everything when they ask how to contact us
    const reach = ['phone', 'whats', 'email', 'social', 'web', 'hours', 'where'].filter(k => n[k] && !(k === 'phone' && (n.order || n.payment)));
    if (n.contact || reach.length > 2) out.push('contact');
    else out.push(...reach.map(k => k === 'whats' ? 'phone' : k));
    if (n.about) out.unshift('about');
    if (!out.length && (n.prices || n.money) && !n.custom) out.push('prices');
    if (!out.length && n.time) out.push('delivery');
    // small talk: a complaint comes first (and the help that fits it); kind words replace a vague "figures" match
    if (n.complain && !n.damaged) { const i = out.indexOf('prices'); if (i >= 0) out.splice(i, 1); out.unshift('complain') }
    if (n.praise && !n.complain && !after) { for (const k of ['prices', 'printing']) { const i = out.indexOf(k); if (i >= 0) out.splice(i, 1) } if (out.length < 2) out.unshift('praise') }
    if (!out.length && n.who) out.push('who');
    if (!out.length && n.howareyou) out.push('howareyou');
    if (!out.length && n.thanks) out.push('thanks');
    if (!out.length && n.bye) out.push('bye');
    if (!out.length && n.hello) out.push('hello');
    if (!out.length && n.laugh) out.push('laugh');
    if (!out.length && n.ok) out.push('ok');
    if (n.hello && out.length && !['hello', 'howareyou'].includes(out[0]) && out.length < 2 && !n.complain && !n.bye) out.unshift('hi');   // "hi, how much is Batman?" -> a short hi, then the answer
    return { list: [...new Set(out)].slice(0, 2), prods, place: n.place, sorry: n.complain || /وصل|arrived|came|received|got it/.test(text), salam: / السلام | سلام عليكم | salam /.test(text), text };
  }

  // ---------- writing the answer (short, from data.js only) ----------
  const T = (o, lang) => o ? (lang === 'ar' && o.ar ? o.ar : o.en || '') : '';
  const L = (ar, en, lang) => lang === 'ar' ? ar : en;
  const money = (v, lang) => { const s = typeof v === 'number' ? v.toLocaleString('en-US') : String(v); return lang === 'ar' ? s + ' ج.م' : 'EGP ' + s };
  const btn = (href, label, cls = '') => `<a class="ch-btn ${cls}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
  const C = SITE.contact || {};
  const wa = C.whatsapp ? 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, '') : '';
  const waBtn = lang => wa ? btn(wa, L('كلمنا على واتساب', 'Chat on WhatsApp', lang), 'wa') : '';
  const more = lang => btn('policies.html', L('التفاصيل كاملة', 'Full details', lang), 'ghost');
  const p = s => `<p>${esc(s)}</p>`, ph = h => `<p>${h}</p>`;   // ph: already-safe HTML
  const SOCIAL = { ig: 'Instagram', tt: 'TikTok', xx: 'X', fb: 'Facebook', yt: 'YouTube', sc: 'Snapchat', web: 'Website' };

  // rule questions are answered with the short, plain summary of their policies section ("chat" in data.js),
  // so the answer always says what the policy says, in fewer words
  const POL = (SITE.policies && SITE.policies.sections) || [];
  const K = SITE.checkout || {};
  const fill = s => String(s || '').replace(/\{phone\}/g, C.phone || '').replace(/\{cairo\}/g, K.shipCairo ?? '').replace(/\{other\}/g, K.shipOther ?? '');
  const brief = (key, lang) => { const s = POL.find(x => x.key === key); return s && s.chat ? fill(T(s.chat, lang)) : '' };
  const acts = (...b) => `<div class="ch-acts">${b.filter(Boolean).join('')}</div>`;
  const tel = lang => C.phone ? btn('tel:' + C.phone.replace(/[^\d+]/g, ''), L('اتصل بينا', 'Call us', lang), 'ghost') : '';
  const num = s => `<bdi dir="ltr">${esc(s)}</bdi>`;
  const hoursTxt = lang => [lang === 'ar' && C.hours_ar ? C.hours_ar : C.hours, lang === 'ar' && C.hours2_ar ? C.hours2_ar : C.hours2].filter(Boolean).join(lang === 'ar' ? '، ' : ', ');
  const socials = () => (C.socials || []).filter(s => s.show !== false && /^https?:/.test(s.url || '') && s.k !== 'wa').map(s => btn(s.url, SOCIAL[s.k] || s.name, 'ghost'));
  const handle = () => ((C.socials || []).find(s => s.k === 'ig' && s.handle) || {}).handle || '';
  const fromPol = (key, lang, more2 = true, wa2 = false) => { const b = brief(key, lang);
    return b ? p(b) + acts(wa2 && waBtn(lang), more2 && more(lang)) : askTeam(lang) };
  const askTeam = lang => p(L('التفاصيل دي هتلاقيها في صفحة السياسات، ولو محتاج مساعدة فريقنا موجود على واتساب.', 'You can find this on our policies page, and our team is on WhatsApp if you need help.', lang)) + acts(waBtn(lang), more(lang));
  const CAIRO = /cairo|giza|قاهره|جيزه|اكتوبر|october|التجمع|مدينه نصر|المعادي|الهرم|فيصل|حلوان|شبرا/;
  const build = {
    delivery: lang => { const b = brief('shipping', lang).split(/(?<=[.!])\s/)[0];
      return b ? p(b) + acts(more(lang)) : askTeam(lang) },
    fees: (lang, x) => { if (K.shipCairo == null) return askTeam(lang);
      const t = (x && x.text) || '', placed = (x && x.place) || '';
      if (placed && CAIRO.test(t)) return p(L(`الشحن للقاهرة والجيزة ${K.shipCairo} ج.م، وهتشوفه بالظبط قبل ما تأكد الطلب.`, `Shipping to Cairo and Giza is EGP ${K.shipCairo}, and you see it at checkout before you confirm.`, lang));
      if (placed) return p(L(`الشحن لمحافظتك ${K.shipOther} ج.م (القاهرة والجيزة ${K.shipCairo} ج.م)، وهتشوفه بالظبط قبل ما تأكد الطلب.`, `Shipping there is EGP ${K.shipOther} (Cairo and Giza are EGP ${K.shipCairo}), and you see it at checkout before you confirm.`, lang));
      return p(L(`الشحن ${K.shipCairo} ج.م للقاهرة والجيزة، و${K.shipOther} ج.م لباقي المحافظات. وهتشوف المصاريف بالظبط قبل ما تأكد الطلب.`, `Shipping is EGP ${K.shipCairo} for Cairo and Giza and EGP ${K.shipOther} for all other governorates. You see the exact fee at checkout before you confirm.`, lang)) },
    order: lang => p(T(CH.order, lang)),
    returns: lang => fromPol('returns', lang, true, true),
    condition: lang => fromPol('condition', lang, true, true),
    damaged: (lang, x) => { const b = brief('damaged', lang); if (!b) return askTeam(lang);
      return p((x && x.sorry ? L('متأسفين جدًا على كده 🙏 ', 'So sorry about that 🙏 ', lang) : '') + b) + acts(waBtn(lang), more(lang)) },
    customret: lang => fromPol('custom', lang, true, true),
    request: lang => fromPol('request', lang, false, true),
    refunds: lang => fromPol('refunds', lang, true, true),
    legal: lang => fromPol('legal', lang),
    printing: lang => fromPol('printing', lang, true, true),
    privacy: lang => fromPol('privacy', lang, true, true),
    payment: lang => fromPol('payment', lang),
    cancel: lang => p(L('لو عايز تلغي طلب أو تغيّر فيه، ابعتلنا رقم الطلب على واتساب وفريقنا هيظبطهولك على طول.', 'To cancel or change an order, send us your order number on WhatsApp and our team will sort it out right away.', lang)) + acts(waBtn(lang)),
    // reaching us
    phone: lang => C.phone ? ph(esc(L('رقمنا ', 'Our number is ', lang)) + num(C.phone) + esc(L('، تقدر تتصل بينا أو تكلمنا واتساب على نفس الرقم.', '. You can call us or message us on WhatsApp on the same number.', lang))) + acts(waBtn(lang), tel(lang)) : build.contact(lang),
    email: lang => C.email ? ph(esc(L('إيميلنا ', 'Our email is ', lang)) + num(C.email) + esc(L('. ولو مستعجل، واتساب أسرع.', '. For a faster reply, WhatsApp is best.', lang))) + acts(btn('mailto:' + C.email, C.email, 'ghost'), waBtn(lang))
      : ph(esc(L('مش بنستخدم الإيميل حاليًا، أسرع طريقة توصلنا بيها واتساب على ', 'We are not using email for now. The fastest way to reach us is WhatsApp at ', lang)) + num(C.phone || '') + '.') + acts(waBtn(lang)),
    social: lang => ph(esc(L('تابعنا ', 'Follow us ', lang)) + (handle() ? num(handle()) + ' ' : '') + esc(L('على:', 'on:', lang))) + acts(...socials()),
    web: lang => ph(esc(L('موقعنا ', 'Our website is ', lang)) + num('3divory.com') + esc(L('، وإنت عليه دلوقتي 😊 من هنا تقدر تشوف كل المنتجات وتطلب على طول.', ", and you're on it right now 😊 You can browse every figure and order right here.", lang))) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost')),
    hours: lang => { const h = hoursTxt(lang); return h ? p(L('مواعيدنا ', "We're available ", lang) + h + L('. وتقدر تبعتلنا في أي وقت وهنرد عليك أول ما نفتح.', ". You can message us any time and we'll reply as soon as we're back.", lang)) + acts(waBtn(lang)) : build.contact(lang) },
    where: lang => p(L(`إحنا متجر أونلاين من ${(C.location_ar || 'القاهرة').split('،')[0]}، وبنوصّل لكل محافظات مصر في خلال يوم لـ 3 أيام.`, `We're an online shop based in ${(C.location || 'Cairo').split(',')[0]}, and we deliver to every governorate in Egypt in 1 to 3 days.`, lang)) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost')),
    contact: lang => {
      const rows = [C.phone && ['📞', L('تليفون وواتساب', 'Phone & WhatsApp', lang), num(C.phone)], C.email && ['✉️', L('إيميل', 'Email', lang), num(C.email)],
        ['🌐', L('الموقع', 'Website', lang), num('3divory.com')], handle() && ['📱', L('السوشيال ميديا', 'Social media', lang), num(handle())],
        hoursTxt(lang) && ['🕑', L('مواعيدنا', 'Hours', lang), esc(hoursTxt(lang))]].filter(Boolean);
      return p(T(CH.contact, lang)) + `<ul class="ch-info">${rows.map(r => `<li><span aria-hidden="true">${r[0]}</span><span><b>${esc(r[1])}:</b> ${r[2]}</span></li>`).join('')}</ul>` + acts(waBtn(lang), tel(lang), ...socials());
    },
    about: lang => p(L('3DIVORY بنعمل منتجات مطبوعة 3D لأبطال وشخصيات الألعاب والأفلام، من القاهرة وبنوصّل لكل مصر.', '3DIVORY makes 3D printed figures of heroes and game characters, from Cairo to anywhere in Egypt.', lang)
      + (SITE.customOn === false ? '' : L(' وكمان تقدر تطلب تصميمك الخاص.', ' You can also order your own custom design.', lang))) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost'), SITE.customOn !== false && btn('custom.html', L('تصميمك الخاص', 'Make Your Own', lang), 'ghost')),
    product: (lang, x) => (x.prods || []).map(x => `<div class="ch-prod"><img src="${esc(x.thumb || x.img)}" alt=""><span><b>${esc(x.name)}</b><em>${esc(money(x.price, lang))}</em></span>${btn('product.html?id=' + encodeURIComponent(x.id), L('شوفه', 'View', lang), 'ghost')}</div>`).join(''),
    size: (lang, x) => { const ps = (x.prods || []).filter(y => y.height);
      if (!ps.length) return p(L('مقاس كل منتج مكتوب في صفحته. قولي اسم الشخصية وأنا أقولك مقاسها.', "Each figure's size is listed on its page. Tell me the character and I'll tell you its size.", lang)) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost'));
      return ps.map(y => p(L(`${y.name}: طوله حوالي ${y.height} سم`, `${y.name} is about ${y.height} cm tall`, lang) + (y.width ? L(`، وعرضه ${y.width} سم.`, ` and ${y.width} cm wide.`, lang) : '.'))).join('') + build.product(lang, { prods: ps }) },
    prices: lang => { const min = Math.min(...products().map(x => Number(x.price) || Infinity));
      return p(L(`أسعار المنتجات تبدأ من ${money(min, 'ar')}. اكتبلي اسم الشخصية وأقولك سعره.`, `Our figures start from ${money(min, 'en')}. Tell me a figure's name and I will give you its price.`, lang)) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost')) },
    hello: (lang, x) => p(x && x.salam && lang === 'ar' ? 'وعليكم السلام ورحمة الله 👋 أهلًا بيك في 3DIVORY، أقدر أساعدك في إيه؟' : T(CH.hello, lang)),
    custom: lang => SITE.customOn === false ? p(L('حاليًا مش بنستقبل طلبات تصميم خاص، بس تقدر تختار من منتجاتنا الجاهزة، ولو عندك سؤال كلمنا على واتساب.', 'We are not taking custom design requests right now. You can pick from our ready-made figures, or message us on WhatsApp with any question.', lang)) + acts(btn('shop.html', L('تصفح المنتجات', 'Browse the shop', lang)), waBtn(lang)) : p(L('أكيد! من صفحة "تصميمك الخاص" ارفع صورة الشخصية وضيفها للعربة، وهنبعتلك السعر على واتساب خلال 24 ساعة.', 'Yes, we make custom figures! On the Make Your Own page, upload a photo and add it to your cart, on its own or with figures from the shop. Within 24 hours we tell you on WhatsApp if we can make it, and its price.', lang)) + acts(btn('custom.html', L('اطلب تصميمك الخاص', 'Request a custom figure', lang)), waBtn(lang)),
    hi: (lang, x) => p(x && x.salam && lang === 'ar' ? 'وعليكم السلام 👋' : L('أهلًا بيك! 👋', 'Hi there! 👋', lang)),
    thanks: lang => p(T(CH.thanks, lang)),
    howareyou: lang => p(T(CH.howareyou, lang)),
    praise: lang => p(T(CH.praise, lang)) + acts(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost')),
    complain: lang => p(T(CH.complain, lang)) + acts(waBtn(lang)),
    bye: lang => p(T(CH.bye, lang)),
    who: lang => p(T(CH.who, lang)),
    ok: lang => p(T(CH.ok, lang)),
    laugh: lang => p(T(CH.laugh, lang)),
    unsure: lang => p(T(CH.unsure, lang)) + acts(waBtn(lang))
  };
  function answer(q, forced) {
    const lang = forced ? (UI_AR ? 'ar' : 'en') : (isAr(q) ? 'ar' : /[a-z]/i.test(q) ? 'en' : (UI_AR ? 'ar' : 'en'));
    const x = forced ? { list: [forced], prods: [] } : topics(q);
    const btns = [], parts = (x.list.length ? x.list : ['unsure']).map(k => build[k](lang, x)
      .replace(/<div class="ch-acts">(.*?)<\/div>/g, (m, b) => { for (const a of b.match(/<a .*?<\/a>/g) || []) if (!btns.includes(a)) btns.push(a); return '' }));
    return { html: parts.join('<hr>') + (btns.length ? acts(...btns) : ''), unsure: !x.list.length, lang };
  }

  // ---------- the chat box ----------
  const ui = (ar, en) => UI_AR ? ar : en;
  const CHIPS = [['delivery', ui('التوصيل امتى؟', 'Delivery time')], ['fees', ui('مصاريف الشحن', 'Shipping cost')], ['order', ui('طلبي فين؟', 'Where is my order?')],
    ['returns', ui('الاسترجاع', 'Returns')], ['payment', ui('طرق الدفع', 'Payment')], ['prices', ui('الأسعار', 'Prices')], ['contact', ui('كلمنا', 'Contact us')]];
  const ICON = '<svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 0h7v1H1zM0 1h1v4H0zM8 1h1v4H8zM1 5h3v1H1zM5 5h3v1H5zM2 6h1v2H2zM2 2h1v1H2zM4 2h1v1H4zM6 2h1v1H6z"/></svg>';
  const box = document.createElement('div');
  box.className = 'chat';
  box.innerHTML = `<button class="ch-fab" type="button" aria-expanded="false" aria-controls="chPanel">${ICON}<span>${ui('مساعدة', 'HELP')}</span></button>
  <section class="ch-panel" id="chPanel" role="dialog" aria-label="${ui('مساعدة 3DIVORY', '3DIVORY help')}" hidden>
    <header class="ch-head"><span class="ch-av">${ICON}</span>
      <span class="ch-ttl"><b>PIXEL</b><small>${ui('مساعد 3DIVORY · أونلاين', '3DIVORY helper · online')}</small></span><button class="ch-x" type="button" aria-label="${ui('إغلاق', 'Close')}">✕</button></header>
    <div class="ch-log" aria-live="polite"></div>
    <div class="ch-row"><button class="ch-arr prev" type="button" aria-label="${ui('السابق', 'Previous')}" hidden><svg viewBox="0 0 10 16" width="9" height="14" aria-hidden="true"><path d="M8 2L2 8l6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ch-chips">${CHIPS.map(([k, l]) => `<button type="button" data-t="${k}">${l}</button>`).join('')}</div><button class="ch-arr next" type="button" aria-label="${ui('التالي', 'More')}" hidden><svg viewBox="0 0 10 16" width="9" height="14" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <form class="ch-form"><input name="q" autocomplete="off" maxlength="300" placeholder="${ui('اكتب سؤالك هنا...', 'Type your question...')}" aria-label="${ui('سؤالك', 'Your question')}"><button type="submit" aria-label="${ui('ابعت', 'Send')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 20.5 21 12 3 3.5l2.6 7.1L14 12l-8.4 1.4z"/></svg></button></form>
  </section>`;
  document.body.appendChild(box);
  const fab = box.querySelector('.ch-fab'), panel = box.querySelector('.ch-panel'), log = box.querySelector('.ch-log'), form = box.querySelector('.ch-form'), input = form.q, chips = box.querySelector('.ch-chips');
  const add = (html, who, lang) => { const m = document.createElement('div'); m.className = 'ch-msg ' + who; m.innerHTML = html; if (lang) m.dir = lang === 'ar' ? 'rtl' : 'ltr'; log.appendChild(m); log.scrollTop = log.scrollHeight; return m };
  // ---------- AI replies ----------
  // Free-form messages go to an AI that only knows this shop (chat-brain.js, facts from data.js).
  // Where no AI is available (or it fails), the topic answers above are used instead.
  let aiP = null;
  const getAI = () => aiP || (aiP = (async () => {
    if (window.claude && window.claude.use) {           // the Claude preview page
      const s = await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 10000))]);
      if (s) return (msgs, onText) => s([{ role: 'user', content: TDXBrain.system(SITE) + '\n\n--- The chat starts now. Customer: ' + msgs[0].content }, ...msgs.slice(1)],
        { onText: ({ text }) => onText(text), modelTier: 'quick', cache: false }).then(r => r.text);
    }
    if (/^https?:$/.test(location.protocol)) return async msgs => {  // the shop's own AI on Cloudflare (worker.mjs)
      const r = await fetch(/\.github\.io$/.test(location.hostname) ? 'https://test.3divory.com/api/chat' : '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
      if (!r.ok) throw new Error('chat ' + r.status); return (await r.json()).text;
    };
    return null;
  })());
  const history = [];
  const TAG = /\[(wa|form|shop|policies|fees|contact|p:[a-z0-9_-]+)\]/gi;
  const clean = s => s.replace(TAG, '').replace(/\[[^\]\n]{0,20}$/, '').replace(/\*\*/g, '').trim();
  function render(text, lang, el) {
    const body = clean(text).split(/\n+/).filter(Boolean).map(x => p(x)).join('');
    const tags = [...new Set([...text.matchAll(TAG)].map(m => m[1].toLowerCase()))];
    const acts = [], extra = [];
    for (const g of tags) {
      if (g === 'wa') acts.push(waBtn(lang));
      else if (g === 'form') acts.push(btn('contact.html?about=problem#msgForm', L('ابعت طلبك من هنا', 'Send a request', lang), 'ghost'));
      else if (g === 'shop') acts.push(btn('shop.html', L('شوف كل المنتجات', 'See all figures', lang), 'ghost'));
      else if (g === 'policies') acts.push(more(lang));
      else if (g === 'fees') extra.push(build.fees(lang));
      else if (g === 'contact') extra.push(build.contact(lang));
      else { const x = products().find(y => y.id === g.slice(2)); if (x) extra.push(build.product(lang, { prods: [x] })) }
    }
    el.innerHTML = body + extra.join('') + (acts.length ? `<div class="ch-acts">${acts.join('')}</div>` : '');
    log.scrollTop = log.scrollHeight;
  }
  async function askAI(q, lang) {
    const ai = await getAI(); if (!ai) return false;
    history.push({ role: 'user', content: q });
    const msgs = history.slice(-11); if (msgs[0].role !== 'user') msgs.shift();
    let el = null;
    const show = t => { if (!clean(t)) return; if (!el) { dots.remove(); el = add('', 'bot', lang) } render(t, lang, el) };
    let dots = add('<i></i><i></i><i></i>', 'bot typing');
    try {
      const text = await ai(msgs, show);
      if (!clean(text || '')) throw new Error('empty');
      show(text); history.push({ role: 'assistant', content: text }); return true;
    } catch (e) {
      history.pop(); dots.remove(); if (el) el.remove();
      if (e && e.code === 'not_granted') aiP = Promise.resolve(null);
      return false;
    }
  }
  // ---------- order tracking: "where is my order?" -> order number -> its latest status ----------
  const TR = CH.track || {};
  // the Claude preview and the GitHub test link have no server behind them
  const TEST_COPY = !!(window.claude && window.claude.use) || /\.github\.io$/.test(location.hostname);
  let waitingForNo = false;
  const digitsEn = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  function orderNo(q) {                                  // order numbers are 4 digits: "#4821", "order 4821", "طلب رقم 4821", or just "4821" once asked
    const s = digitsEn(q), m = s.match(/#\s*(\d{1,7})(?!\d)/) || s.match(/(?:order|طلب|طلبي|اوردر|أوردر|الاوردر|الأوردر)\s*(?:number|no\.?|num|رقم|نمبر)?\s*[:#]?\s*(\d{1,7})\s*[?.!؟]*$/i)
      || (waitingForNo ? s.match(/^\D{0,20}?(\d{1,7})\D{0,20}$/) : null);
    return m ? String(parseInt(m[1], 10)) : '';
  }
  async function lookUp(no) {
    try {
      const r = await fetch('/api/track?no=' + encodeURIComponent(no)), isJson = /json/.test(r.headers.get('content-type') || '');
      if (r.ok && isJson) return (await r.json()).order;
      if (r.status === 404 && isJson) return null;
    } catch (e) {}
    if (TEST_COPY) {                                     // test copies have no server: look in this browser's own orders
      try {
        const t = JSON.parse(localStorage.getItem('3divory-test-orders') || '[]').find(x => x.no === no); if (t) return t;   // with any status set on the orders page
        const h = JSON.parse(localStorage.getItem('3divory-orders') || '[]').find(x => x.no === no); return h ? { no, status: 'new', date: h.date } : null
      } catch (e) {}
    }
    throw new Error('no server');
  }
  const day = (s, lang) => { try { return new Date(s).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' }) } catch (e) { return '' } };
  async function track(no, lang) {
    const dots = add('<i></i><i></i><i></i>', 'bot typing');
    let html;
    try {
      const o = await lookUp(no);
      if (!o) html = p(T(TR.notfound, lang)) + `<div class="ch-acts">${waBtn(lang)}</div>`;
      else {
        const last = (o.history && o.history[o.history.length - 1]) || { date: o.date };
        const items = (o.items || []).map(i => `<li><span>${esc(i.id === 'custom' ? L('تصميمك الخاص', 'Make Your Own', lang) + (String(i.name || '').split(':')[1] ? ' ·' + String(i.name).split(':')[1].split('(')[0] : '') : i.name)}</span><b>× ${+i.q || 1}</b></li>`).join('');
        const PAY = { cod: L('الدفع عند الاستلام', 'Cash on delivery', lang), instapay: L('إنستاباي', 'InstaPay', lang), card: L('فيزا', 'Card', lang) };
        html = `<p class="ch-t">${esc(L('طلب رقم ', 'Order #', lang) + o.no)}</p>` + p(T(TR[o.status] || TR.new, lang))
          + (items ? `<ul class="ch-items">${items}</ul>` : '')
          + `<dl class="ch-od">${o.total != null ? `<div><dt>${esc(L('الإجمالي', 'Total', lang))}</dt><dd>${esc(money(o.total, lang))}</dd></div>` : ''}${o.pay && PAY[o.pay] ? `<div><dt>${esc(L('الدفع', 'Payment', lang))}</dt><dd>${esc(PAY[o.pay])}</dd></div>` : ''}${o.date ? `<div><dt>${esc(L('تاريخ الطلب', 'Ordered on', lang))}</dt><dd>${esc(day(o.date, lang))}</dd></div>` : ''}</dl>`
          + `<p class="ch-sub">${esc(L('آخر تحديث: ', 'Last update: ', lang) + day(last.date, lang))}</p>`
          + (o.status === 'cancelled' ? `<div class="ch-acts">${waBtn(lang)}</div>` : '');
      }
      waitingForNo = !o;
    } catch (e) { html = p(T(TR.error, lang)) + `<div class="ch-acts">${waBtn(lang)}</div>`; waitingForNo = false }
    await new Promise(r => setTimeout(r, 400)); dots.remove(); add(html, 'bot', lang);
  }

  let busy = false, lastLang = '';
  const ask = async (q, topic) => {
    if (busy) return; busy = true;
    const lang = lastLang = isAr(q) ? 'ar' : /[a-z]/i.test(q) ? 'en' : (lastLang || (UI_AR ? 'ar' : 'en'));
    add(esc(q), 'me', lang);
    const no = !topic && orderNo(q);
    const askingForOrder = topic === 'order' || (!topic && !no && topics(q).list[0] === 'order');
    if (no) await track(no, lang);
    else if (askingForOrder) {                          // ask for the order number first
      waitingForNo = true;
      const dots = add('<i></i><i></i><i></i>', 'bot typing');
      await new Promise(r => setTimeout(r, 450)); dots.remove(); add(build.order(topic ? (UI_AR ? 'ar' : 'en') : lang), 'bot', lang);
    }
    else if (topic || !(await askAI(q, lang))) {        // quick buttons, or no AI: the written answers
      const dots = add('<i></i><i></i><i></i>', 'bot typing');
      await new Promise(r => setTimeout(r, 550)); dots.remove(); const a = answer(q, topic); add(a.html, 'bot', a.lang);
    }
    busy = false;
  };
  let started = false;
  const open = o => { panel.hidden = !o; fab.setAttribute('aria-expanded', o); box.classList.toggle('open', o);
    if (o && !started) { started = true; const lg = UI_AR ? 'ar' : 'en', w = CH.welcome; add(w ? `<p class="ch-hi">${esc(T(w.title, lg))}</p>` + p(T(w, lg)) : build.hello(lg), 'bot', lg) }
    if (o) input.focus(); else fab.focus() };
  fab.addEventListener('click', () => open(panel.hidden));
  box.querySelector('.ch-x').addEventListener('click', () => open(false));
  chips.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) ask(b.textContent, b.dataset.t) });
  // arrows beside the quick questions: shown only when there are more to see that way
  const prevA = box.querySelector('.ch-arr.prev'), nextA = box.querySelector('.ch-arr.next');
  const arrows = () => { const max = chips.scrollWidth - chips.clientWidth, x = Math.abs(chips.scrollLeft);
    prevA.hidden = !(max > 2 && x > 2); nextA.hidden = !(max > 2 && x < max - 2) };
  const slide = dir => chips.scrollBy({ left: dir * Math.max(120, chips.clientWidth * .7), behavior: 'smooth' });
  prevA.addEventListener('click', () => slide(-1)); nextA.addEventListener('click', () => slide(1));
  chips.addEventListener('scroll', arrows, { passive: true }); addEventListener('resize', arrows);
  fab.addEventListener('click', () => requestAnimationFrame(arrows));
  form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; ask(q) });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') open(false) });
  window.TDXChat = { answer, topics };
}
