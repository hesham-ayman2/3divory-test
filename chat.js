// Help chat. A question about the shop always gets a fixed written answer from the policies and the shop's data (data.js).
// Other messages go to the AI: small talk in its own words; if it sees a shop question it only names the topic (answered from data.js).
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
    ship: ['ship', 'shipping', 'shipment', 'delivery', 'deliver', 'courier', 'شحن', 'الشحن', 'شحنه', '=توصيل', '=التوصيل', 'مندوب', 'shahn', 'tawsil', 'tawseel', 'do you ship', 'do you deliver', 'deliver to', 'ship to', 'send it to', 'send to', 'shipping policy', 'delivery policy', 'بتشحنوا', 'بتوصلوا', 'توصلوا', 'بتبعتوا', 'هتبعتوا', 'تبعتوه', 'تبعتوها', 'بيوصل', 'هيوصل', 'هيوصلني', 'بيوصلني', 'يوصلني', 'توصيله', 'توصيلها', 'الشحنه', 'شحنات', 'بتشحن', 'الدليفري', 'دليفري', 'ديليفري', 'delivry', 'delevery', 'shiping', 'wasl', 'mandoob'],
    time: ['when', 'how long', 'time', 'days', 'arrive', 'eta', 'امتي', 'امتا', 'هيوصل', 'يوصل', '=توصل', 'يوصلني', 'وصول', 'مده', 'وقت', 'كام يوم', 'ايام', 'emta', 'imta', 'how many days', 'how soon', 'when will', 'when does', 'when do i get', 'هيوصل امتي', 'يوصل امتي', 'هستلم امتي', 'استلم امتي', 'هيجي امتي', 'هيجيلي امتي', 'بياخد قد ايه', 'بياخد اد ايه', 'قد ايه', 'اد ايه', 'هيوصل امتى', 'hywsal'],
    money: ['price', 'cost', 'fee', 'fees', 'how much', 'charge', 'بكام', 'كام', 'سعر', 'مصاريف', 'تكلفه', 'فلوس', 'تمن', 'bkam', 'b kam', 'how much is', 'whats the price', 'what is the price', 'cost of', 'السعر', 'سعره', 'سعرها', 'بكام ده', 'تمنه', 'تمنها', 'بكم', 'se3r', 'so3r'],
    place: ['cairo', 'giza', 'alex', 'alexandria', 'governorate', 'city', 'القاهره', 'قاهره', 'الجيزه', 'جيزه', 'اسكندريه', 'الاسكندريه', 'محافظه', 'محافظات', 'الصعيد', '=المنصوره', 'طنطا', 'اسيوط', 'بورسعيد', 'السويس', 'الاسماعيليه', 'اسوان', 'الاقصر', 'سوهاج', 'المنيا', 'الزقازيق', 'دمياط', 'الغردقه', 'شرم', 'الفيوم', 'بنها', 'شبين'],
    order: ['order', 'my order', 'track', 'tracking', 'status', 'طلبي', 'الطلب', 'طلب', 'اوردر', 'الاوردر', 'اوردري', 'where is my order', 'my package', 'the package', 'الطلبيه', 'طلبيتي', 'الشحنه بتاعتي', 'اوردري فين', 'طلبي فين', 'talaby', 'order fen', 'el order'],
    returns: ['return', 'returns', 'returning', 'returnable', 'يترجع', 'يرجع', 'ترجيع', 'رجوع', 'exchange', 'replace', 'replacement', 'send back', 'send it back', 'changed my mind', 'change my mind', 'استرجاع', 'ارجاع', 'ارجع', 'ارجعه', 'ارجعها', 'رجع', 'مرتجع', 'استبدال', 'ابدل', 'ابدله', 'ابدلها', 'تبديل', 'اغيره', 'غيرت رايي', 'raga3', 'rag3', 'can i return', 'return policy', 'exchange policy', 'can i exchange', 'swap', 'ينفع ارجع', 'ينفع ارجعه', 'ينفع ابدل', 'عايز ارجع', 'عايز ابدل', 'عايزه ارجع', 'عايزه ابدل', 'ارجاعه', 'ارجاعها', 'تبدلوه', 'تبدلوهولي', 'تغيير', 'اغير', 'مش عاجبني عايز ارجعه', 'سياسه الاسترجاع', 'سياسه الاستبدال', 'badel', 'estebdal', 'esterga3', 'ragga3'],
    refund: ['refund', 'refunds', 'money back', 'my money', 'استرداد', 'استرد', 'فلوسي', 'ترجعولي', 'رجعولي', 'ارجعلي', 'ترجعلي', 'بترجع', 'هترجع', 'الفلوس ترجع', 'refund policy', 'get my money', 'money returned', 'هتردوا', 'تردولي', 'ترجعوا الفلوس', 'فلوسي هترجع', 'استرجاع الفلوس', 'استرداد الفلوس', 'استرد فلوسي', 'flosy', 'felosy'],
    cancel: ['cancel', 'cancellation', 'الغي', 'الغاء', 'الغيه', 'كنسل', 'اكنسل'],
    damaged: ['damaged', 'damage', 'broken', 'broke', 'cracked', 'defect', 'defective', 'faulty', 'wrong item', 'wrong figure', 'missing', 'scratched', 'warranty', 'guarantee', 'مكسور', 'مكسوره', 'اتكسر', 'اتكسرت', 'كسر', 'بايظ', 'بايظه', 'تالف', 'عيب', 'معيوب', 'مضروب', 'مخدوش', 'غلط', 'ناقص', 'ناقصه', '=ضمان', 'داميدج', 'دامدج', 'دميدج', 'دامجد', 'داميجد'],
    howto: ['how', 'how do i', 'how can i', 'steps', 'what do i do', 'what should i do', 'process', 'request', 'ازاي', 'اعمل ايه', 'الخطوات', 'خطوات', 'الطريقه', 'طريقه', 'ابعت ايه', 'محتاج ايه', 'izay', 'ezay'],
    condition: ['condition', 'original', 'packaging', '=box', '=used', 'opened', 'misuse', 'حالته', 'حالتها', 'العلبه', 'علبه', 'الكرتونه', 'استعملته', 'استخدمته', 'فتحته', 'التغليف'],
    printing: ['print', 'printed', 'printing', '3d', 'material', 'plastic', 'quality', '=pla', '=layer', '=layers', 'layer lines', 'finishing', 'colour', 'color', 'طباعه', 'مطبوع', '=بتطبعوا', 'خامه', 'بلاستيك', 'جوده', '=خطوط', 'طبقات', 'تشطيب', 'لون', 'الوان', 'painted', 'paint', 'paints', 'colored', 'coloured', '=colors', 'how are they made', 'how is it made', 'made of', 'what material', 'متلون', 'متلونه', 'ملون', 'ملونه', 'ملونين', 'بالالوان', 'بويه', 'دهان', 'مدهون', 'بتتعمل', 'بتتصنع', 'بتعملوها', 'بتصنعوها', 'مصنوعه', 'مصنوع', 'معموله', 'اتعملت'],
    size: ['=size', '=سايز', '=السايز', 'مقاساتها', 'مقاساته', 'مقاسها', 'مقاسه', 'قياس', 'قياسات', 'قياساتها', 'قياساته', 'قياسها', 'قياسه', 'القياسات', 'measurements', 'measure', 'سايزات', 'سايزاتكم', 'سايزكم', 'السايزات', 'مقاساتكم', 'مقاسكم', 'احجام', 'الاحجام', 'حجمه', 'حجمها', 'sizes', 'height', '=tall', 'dimensions', 'big', 'مقاس', 'مقاسات', 'حجم', 'طول', 'طوله', 'طولها', 'ارتفاع', 'كبير', 'سم'],
    legal: ['law', 'legal', '=rights', 'consumer', 'قانون', 'القانون', 'حقوقي', 'حقي', 'المستهلك'],
    privacy: ['privacy', 'private', '=personal', 'my data', 'my information', 'delete my', 'خصوصيه', 'بيانات', 'بياناتي', 'معلوماتي', 'امسح', 'امان', 'safe'],
    payment: ['pay', 'payment', 'cash', '=card', 'instapay', 'wallet', 'visa', 'cod', 'دفع', 'الدفع', 'ادفع', 'كاش', 'فيزا', 'كارت', 'انستاباي', 'محفظه', 'فودافون', 'عربون', 'مقدم', 'how do i pay', 'how can i pay', 'payment methods', 'payment method', 'pay on delivery', 'cash on delivery', 'vodafone cash', 'بتاخدوا فيزا', 'ادفع ازاي', 'الدفع ازاي', 'ادفع بايه', 'ادفع كاش', 'الدفع عند الاستلام', 'عند الاستلام', 'فودافون كاش', 'تحويل', 'حول', 'احول', 'ابعت الفلوس', 'طرق الدفع', 'وسايل الدفع', 'dafe3', 'edfa3', 'انستا باي', 'انستاباى', 'insta pay'],
    // reaching us: the number, WhatsApp, email, social pages, the website, hours, where we are
    phone: ['phone', 'number', 'call', 'mobile', 'phone number', 'رقم', 'رقمكم', 'رقمك', 'نمره', 'نمرتكم', 'تليفون', 'تلفون', 'موبايل', 'اتصل', 'اكلمكم', 'نكلمكم', 'rakam', 'raqam', 'your number', 'whatsapp number', 'call you', 'النمره', 'النمبر', 'نمبر', 'رقمكم ايه', 'رقم التليفون', 'رقم الواتس', 'الموبايل', 'rakamkom', 'nemra'],
    whats: ['whatsapp', '=whats', '=wa', 'واتس', 'واتساب', 'وتس'],
    email: ['email', 'e mail', '=mail', 'gmail', 'ايميل', 'الايميل', 'ميل', 'جيميل'],
    social: ['instagram', 'insta', '=ig', 'facebook', '=fb', 'tiktok', 'tik tok', 'twitter', 'social', '=page', 'انستجرام', 'انستا', 'انستغرام', 'فيس', 'فيسبوك', 'تيك توك', 'تويتر', 'سوشيال', 'بيدج', 'صفحتكم', 'اكونت', 'your instagram', 'your facebook', 'your tiktok', 'your page', 'الصفحه', 'البيدج', 'الانستا', 'الفيس', 'التيك توك', 'اكونتكم', '=حسابكم', '=حساباتكم', '=face'],
    hours: ['=hours', 'open', 'opening', 'working hours', 'available', 'مواعيد', 'مواعيدكم', 'بتفتحوا', 'شغالين', 'فاتحين', 'متاحين', 'بتردوا'],
    where: ['address', 'location', 'branch', '=store', 'visit', 'pick up', 'pickup', 'located', 'where are you', 'based', 'come to you', 'عنوان', 'عنوانكم', 'موقعكم', 'مقركم', 'مكان', 'مكانكم', 'فرع', 'محل', 'معرض', 'اجيلكم', 'استلم بنفسي', 'where are you located', 'where is your shop', 'your address', 'can i visit', 'come and pick', 'pick it up', 'عنوانكم ايه', 'انتوا فين', 'انتو فين', 'انتم فين', 'مكانكم فين', 'مقركم فين', 'فين مكانكم', 'اجي استلم', 'استلم من عندكم', 'اجي اخده', 'اجي اشتري', 'انتوا منين', 'fenkom', '3nwankom'],
    contact: ['contact', '=reach', 'reach you', 'get in touch', '=talk', 'support', 'customer service', '=تواصل', 'اتواصل', '=التواصل', 'اكلم', 'كلموني', 'خدمه العملاء', 'الدعم', 'اوصلكم', 'اوصلكوا', 'نتواصل', 'حد يرد', 'يرد عليا', 'اتكلم مع حد', 'real person', 'human', 'agent', 'someone', 'contact us', 'contact you', 'how to contact', 'how can i contact', 'how do i contact', 'how can i reach', 'how do i reach', 'reach out', 'talk to you', 'talk to someone', 'speak to', 'message you', 'text you', 'dm you', 'dm', 'get hold of you', 'your contacts', 'your socials', 'اتواصل معاكم', 'اتواصل ازاي', 'التواصل ازاي', 'تواصلو', 'اكلمكم', 'اكلمكوا', 'اكلمكم ازاي', 'اكلمكم منين', 'اكلمكو منين', 'اكلم حد', 'اوصل لكم', 'اوصلكم ازاي', 'اوصلكم منين', 'اوصللكم', 'اجيلكم', 'اجي لكم', 'اجيلكم ازاي', 'اجي لكم ازاي', 'اعرف اجيلكم', 'اعرف اوصلكم', 'بتكلموني منين', 'هتكلموني منين', 'هتكلموني ازاي', 'هكلمكم', 'نكلمكم', 'كلمني', 'كلمونا', 'وسايل التواصل', 'وسائل التواصل', 'طرق التواصل', 'ارقامكم', 'ارقام', 'بياناتكم', 'كونتاكت', 'كونتكت', 'اتصال', 'ابعتلكم', 'ابعتلكوا', 'ابعتلكم ازاي', 'مسدج', 'ماسدج', 'رساله', 'اكلمكم فين', 'aklemkom', 'akalemkom', 'kalemny', 'atwasal', 'atwasel', 'tawasol'],
    about: ['what do you sell', 'what is 3divory', 'about you', 'about 3divory', 'who are you guys', 'بتبيعوا ايه', 'بتعملوا ايه', 'انتو مين', 'انتوا مين', 'مين انتم', 'عندكم ايه', 'شغلكم ايه'],
    hello: ['hi', 'hello', 'hey', 'hii', 'salam', 'good morning', 'good evening', 'اهلا', 'السلام', 'سلام عليكم', 'هاي', 'هالو', 'مرحبا', 'صباح', 'مساء', 'ahlan'],
    custom: ['custom', 'customize', 'personalized', 'my own design', 'special order', 'make me', 'مخصوص', 'مخصص', 'تصميم خاص', 'التصميم الخاص', 'تصميمك الخاص', 'اطلب تصميم', 'تعملولي', 'تعملي', 'تعملوا لي', 'من تصميمي', 'شخصيه خاصه', 'صوره بتاعتي'],
    // small talk: answered kindly, never "I don't understand"
    howareyou: ['how are you', 'how r u', 'how are u', 'hows it going', 'whats up', 'wassup', 'ازيك', 'ازيكم', 'عامل ايه', 'عاملين ايه', 'اخبارك', 'اخباركم', 'ايه الاخبار', 'عامله ايه', 'izayak', 'ezayak', 'ezayek', '3amel eh', 'zay elfol'],
    praise: ['nice', 'great', 'amazing', 'awesome', '=cool', '=love', 'beautiful', '=perfect', '=prefect', '=perfct', '=perfrect', '=perfrex', '=perfec', '=perfext', '=wow', '=best', 'good job', 'well done', 'lovely', 'حلو', 'حلوه', 'حلوين', 'جميل', 'جميله', 'تحفه', 'روعه', 'رائع', 'جامد', 'جامده', 'عظمه', 'فظيع', 'خطير', 'تجنن', 'ممتاز', 'برافو', 'حبيت', 'عاجبني', 'عجبني', 'عجبتني', 'شغل عالي', 'ابداع', '7elw', 'gamed', 'to7fa', 'كويس', 'كويسه', 'كويسين', 'حلوين اوي', 'عظيم', 'جامدين', 'تحفه بجد', 'شغلكم', 'حاجاتكم حلوه', 'عاش', 'عاشت ايدكم', 'تسلم ايدكم', 'تسلم ايديكم', 'ربنا يوفقكم', 'love your', 'love it', 'well made', 'nice work', 'great work', 'fantastic', 'excellent', 'wonderful', 'gorgeous', 'fire'],
    complain: ['angry', 'upset', 'unhappy', 'not happy', 'late', 'delayed', 'still waiting', 'rude', '=mad', 'زعلان', 'زعلانه', 'مضايق', 'متضايق', 'مش راضي', 'مش مبسوط', 'اتأخر', 'اتاخر', 'متاخر', 'متأخر', 'لسه موصلش', 'محدش رد', 'محدش بيرد', 'مستفز', 'قرفتوني', '=bad', '=ugly', 'worst', 'terrible', 'awful', '=hate', '=scam', 'disappointed', 'not good', 'too expensive', 'وحش', 'وحشه', 'وحشين', 'زباله', 'سيء', 'سيئ', 'مش حلو', 'مش حلوه', 'مش عاجبني', 'نصب', 'نصابين', 'غالي', 'غاليه', 'غاليين', 'زفت', 'مقرف', 'خساره', 'w7sh', 'wehsh'],
    bye: ['bye', 'goodbye', 'see you', 'good night', 'باي', 'مع السلامه', 'سلام عليكو', 'تصبح علي خير', 'يلا باي', 'bye bye'],
    who: ['who are you', 'are you a bot', 'are you human', 'are you real', 'your name', 'انت مين', 'مين انت', 'انت بوت', 'انت روبوت', 'اسمك ايه', 'انت حقيقي', 'بني ادم'],
    ok: ['ok', 'okay', '=k', 'alright', 'fine', 'sure', 'yes', 'no', 'تمام', 'ماشي', 'اوكي', 'اوك', 'طيب', 'حاضر', 'اه', 'ايوه', 'لا', 'خلاص', 'tamam', 'mashy'],
    laugh: ['haha', 'hahaha', 'lol', 'lmao', 'ههه', 'هههه', 'ههههه', 'هههههه', 'خخخ', '😂', 'hhh'],
    thanks: ['thanks', 'thank you', '=thx', 'شكرا', 'متشكر', 'متشكرين', 'تسلم', 'تسلموا', 'ميرسي', 'مرسي'],
    prices: ['prices', 'price list', 'catalog', 'figure', 'figures', 'products', 'buy', 'اسعار', 'منتجات', 'مجسم', 'مجسمات', 'فيجر', 'فيجرز', 'كاركتر', 'كاركترز', 'اشتري', 'تماثيل', 'discount', 'discounts', 'offer', 'offers', '=sale', 'خصم', 'خصومات', 'عروض', 'عرض', 'اوفر', 'اوفرات', 'ديسكاونت']
  };
  // close spelling counts too: one letter off for short words, two for long ones
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c } return p[b.length] };
  const hits = (text, toks, words) => words.reduce((n, w) => { const exact = w[0] === '=', k = norm(exact ? w.slice(1) : w);
    if (exact || k.includes(' ') || k.length < 4) return n + (text.includes(' ' + k + ' ') ? 1 : 0);
    return n + (text.includes(' ' + k) || toks.some(t => t.length >= 4 && lev(t, k) <= (k.length >= 7 ? 2 : 1)) ? 1 : 0) }, 0);

  const ALIAS = { batman: ['باتمان', 'بات مان'], batnoir: ['باتمان نوار', 'نوار'], spiderman: ['سوبيريور', 'سبايدر', 'سبيدر'], symbiote: ['فينوم', 'سبايدر', 'سبيدر'],
    stand: ['ستاند', 'سماعه', 'سبايدر', 'سبيدر'], sonic: ['سونيك'], vaultboy: ['فولت', 'فول اوت'], scooby: ['سكوبي'], stitch: ['ستيتش', 'ستتش'], groot: ['جروت', 'غروت'],
    titans: ['تايتن', 'تيتان', 'العمالقه'], kitty: ['كيتي'], dragon: ['تنين', 'دراجون', 'لايت فيوري', 'نايت فيوري', 'light fury', 'فيوري'], chess: ['شطرنج'], car: ['عربيه', 'سياره', 'مرسيدس', 'mercedes', 'benz', 'بنز'], vw: ['فولكس', 'volkswagen'], goku: ['جوكو', 'غوكو', 'دراجون بول', 'dragon ball'] };
  const products = () => (SITE.products || []).filter(p => !p.hidden);
  const findProducts = (text, toks) => {
    const sc = products().map(p => {
      if ((ALIAS[p.id] || []).some(a => text.includes(' ' + norm(a)) || text.includes(' و' + norm(a)))) return { p, s: 1 };   // "وباتمان" too
      const nt = norm(p.name).split(' ').filter(t => t.length > 2 && !['set', 'the', 'model', 'hello'].includes(t));
      const h = nt.filter(t => text.includes(' ' + t) || toks.some(x => x.length >= 5 && lev(x, t) <= 1)).length;
      return { p, s: nt.length ? h / nt.length : 0 };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    return sc.length ? sc.filter(x => x.s >= sc[0].s * 0.7).slice(0, 3).map(x => x.p) : [];
  };

  // ---------- English words written in Arabic letters ("ريفاند" = refund, "شيبينج" = shipping, "كانسل" = cancel) ----------
  // Both are turned into the same rough sound: consonants only (r-f-n-d), with p=b, v=f, g=j, x=ks, ch/sh=S, c=k or s.
  // An Arabic word whose sound matches an English word we know is read as that English word.
  const AR2 = { 'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'j', 'ح': 'h', 'خ': 'k', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'S', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'غ': 'j', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ڤ': 'f', 'پ': 'b', 'چ': 'j', 'گ': 'j' };
  const skelAr = w => [...w].map(c => AR2[c] || '').join('').replace(/(.)\1+/g, '$1');
  const skelEn = w => w.toLowerCase().replace(/[^a-z]/g, '').replace(/ph/g, 'f').replace(/(ch|sh|tion|sion)/g, m => m[0] === 'c' || m[0] === 's' && m[1] === 'h' ? 'S' : 'Sn')
    .replace(/th/g, 't').replace(/ck/g, 'k').replace(/qu/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/x/g, 'ks').replace(/q/g, 'k')
    .replace(/p/g, 'b').replace(/v/g, 'f').replace(/g/g, 'j').replace(/^h|h$|(?<=[^S])h(?=[^aeiou])/g, '').replace(/[aeiouyw]/g, '').replace(/(.)\1+/g, '$1');
  const EXTRA = ['damage', 'location', 'policy', 'policies', 'broken', 'damaged', 'cancel', 'tracking', 'track', 'delivery', 'shipping', 'refund', 'return', 'exchange', 'payment', 'price', 'prices', 'discount', 'offer', 'offers', 'sale', 'size', 'custom', 'design', 'quality', 'contact', 'number', 'phone', 'mobile', 'whatsapp', 'instagram', 'facebook', 'tiktok', 'email', 'order', 'orders', 'cash', 'visa', 'instapay', 'wallet', 'thanks', 'sorry', 'please', 'online', 'location', 'address', 'branch', 'store', 'shop', 'support', 'service', 'problem', 'issue', 'figure', 'figures', 'material', 'printing', 'print', 'privacy', 'data', 'available', 'stock', 'perfect', 'nice', 'amazing', 'great', 'super', 'cool'];
  // the main English words (EXTRA) match by sound even one sound off; the other English words of the topics only exactly, and only when long enough
  const SOUND = new Map(), CLOSE = new Map();
  for (const w of EXTRA) { const sk = skelEn(w); if (sk.length >= 3) { if (!SOUND.has(sk)) SOUND.set(sk, w); if (sk.length >= 4 && !CLOSE.has(sk)) CLOSE.set(sk, w) } }
  for (const w of Object.values(W).flat()) { const k = w.replace(/^=/, ''); if (!/^[a-z]+$/.test(k) || k.length < 5) continue; const sk = skelEn(k); if (sk.length >= 4 && !SOUND.has(sk)) SOUND.set(sk, k) }
  const fromSound = t => { if (!/^[ء-ي]{3,}$/.test(t)) return ''; const sk = skelAr(t); if (sk.length < 3) return '';
    if (SOUND.has(sk)) return SOUND.get(sk);
    if (sk.length >= 4) for (const [k, w] of CLOSE) if (Math.abs(k.length - sk.length) <= 1 && lev(k, sk) <= 1) return w;
    return '' };
  // Arabic words the shop already knows are never re-read as English
  const KNOWN_AR = new Set(Object.values(W).flat().map(w => norm(w.replace(/^=/, ''))).filter(w => /^[ء-ي ]+$/.test(w)).flatMap(w => w.split(' ')));

  // which answers fit this message, best first (at most two)
  function topics(q) {
    // "how many days" is about time, not money; Arabic words also count without ال / وال / بال in front
    const base0 = norm(q).replace(/(.)\1{2,}/g, '$1').replace(/(^| )كام (يوم|ايام|ساعه)( |$)/g, '$1مده$3').split(' ');   // "ريفااااند" -> "ريفاند"
    // an English word written in Arabic letters is added in English too, right after it
    const base = base0.flatMap(t => { const b = t.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/, ''); if (KNOWN_AR.has(t) || KNOWN_AR.has(b)) return [t];
      const en = fromSound(b); return en ? [t, en] : [t] });
    const toks = [...new Set(base.flatMap(t => [t, t.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, '')]))];
    const bare = base.map(t => t.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, ''));
    const text = ' ' + base.join(' ') + ' ' + bare.join(' ') + ' ';   // both spellings, in order, so two-word phrases still match
    const n = {}; for (const k in W) n[k] = hits(text, toks, W[k]);
    const prods = findProducts(text, toks), out = [];
    const cod = /cash on delivery|pay on delivery| cod |عند الاستلام|كاش عند/.test(text);   // "cash on delivery" is about paying, not shipping
    const ship = cod ? 0 : (n.ship || n.place);
    const where = / فين | where | status | track/.test(text);
    if (n.refund && /فلوس|money|refund|استرد|تردو|flos/.test(text) && !/ ابدل| استبدال| exchange/.test(text)) n.returns = 0;   // "will my money come back" is a refund question
    const after = n.returns || n.refund || n.damaged || n.cancel;         // after-sale questions go to the policies, not the order lookup
    if (n.order && !after && !n.complain && !n.phone && (n.time || where || !ship)) out.push('order');
    if (n.order && n.phone && !after && !n.whats) out.push('order');      // "my order number"
    if (ship && (n.money || n.place)) out.push('fees');
    if (ship && n.time && !out.includes('order')) out.push('delivery');
    if (ship && !n.money && !n.time && !n.place && !n.order && !after) out.push('delivery', 'fees');   // "the shipment came damaged" is about the damage, not delivery
    // returns, exchanges, refunds, damaged figures: each answered from its own policy section
    if (n.custom && (n.returns || n.refund || n.damaged)) out.push('customret');
    else if (n.custom) out.push('custom');
    const broken = /مكسور|اتكسر|broken|broke|cracked|بايظ|تالف|مضروب/.test(text);
    if (n.printing && n.damaged && !broken) out.push('printing');   // "are layer lines a defect?": the printing answer already covers real defects
    else if (n.damaged && !out.includes('customret')) out.push('damaged');
    if (n.cancel) out.push('cancel');
    if (n.howto && n.returns && !n.damaged) out.push('request');   // the damaged answer already says what to send
    if (n.returns && !n.damaged && !out.includes('customret')) out.push(n.condition ? 'condition' : 'returns');
    if (n.refund && !out.includes('customret')) out.push('refunds');
    if (n.legal) out.push('legal');
    if (prods.length) out.push(n.size ? 'size' : 'product');
    else if (n.size) out.push('size');
    if (n.payment) out.push('payment');
    if (n.printing) out.push('printing');
    if (n.privacy) out.push('privacy');
    // reaching us: the number alone, or everything when they ask how to contact us
    const reach = ['phone', 'whats', 'email', 'social', 'hours', 'where'].filter(k => n[k] && !((k === 'phone' || k === 'social') && (n.order || n.payment)));
    if (n.contact || reach.length) out.push('contact');   // the number, WhatsApp, email, pages, hours, where we are: always the one contact answer
    if (n.about) out.unshift('about');
    if (!out.length && n.time && !n.money) out.push('delivery');
    if (!out.length && (n.prices || n.money) && !n.custom) out.push('prices');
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
    return { n, list: [...new Set(out)].slice(0, 2), prods, place: n.place, sorry: n.complain || /وصل|arrived|came|received|got it/.test(text), salam: / السلام | سلام عليكم | salam /.test(text), text };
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
  const fill = s => String(s || '').replace(/\{dmin\}/g, K.dMin ?? 4).replace(/\{dmax\}/g, K.dMax ?? 9).replace(/\{phone\}/g, C.phone || '').replace(/\{cairo\}/g, K.shipCairo ?? '').replace(/\{other\}/g, K.shipOther ?? '');
  const brief = (key, lang) => { const s = POL.find(x => x.key === key); return s ? fill(TDXCat.polBrief(s, lang)) : '' };
  const acts = (...b) => { b = b.filter(Boolean); return b.length ? `<div class="ch-acts">${b.join('')}</div>` : '' };
  const num = s => `<bdi dir="ltr">${esc(s)}</bdi>`;
  const lines = s => String(s).split(/(?<=[.!؟?])\s+(?=[A-Z\u0600-\u06FF])/).filter(Boolean).map(p).join('');   // one sentence per line: easy to read
  const NAMES = { ar: { wa: 'واتساب', ig: 'إنستجرام', tt: 'تيك توك', fb: 'فيسبوك' }, en: { wa: 'WhatsApp', ig: 'Instagram', tt: 'TikTok', fb: 'Facebook' } };
  // the ways to reach us: WhatsApp, Instagram, TikTok and Facebook only
  const SOC = ['ig', 'tt', 'fb'].map(k => (C.socials || []).find(s => s.k === k && s.show !== false && /^https?:/.test(s.url || ''))).filter(Boolean);
  const socLinks = lang => SOC.map(s => `<a class="ch-link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(NAMES[lang][s.k])}</a>`)
    .reduce((o, a, i, all) => o + (i ? (i === all.length - 1 ? L(' و', ' and ', lang) : L(' و', ', ', lang)) : '') + a, '');
  const handle = () => ((C.socials || []).find(s => s.k === 'ig' && s.handle) || {}).handle || '';
  const fromPol = (key, lang, wa2 = false) => { const b = brief(key, lang); return b ? lines(b) + acts(wa2 && waBtn(lang)) : askTeam(lang) };
  const askTeam = lang => lines(L('دي محتاجة حد من فريقنا يراجعها مع حضرتك. ياريت تكلمنا على واتساب 👍', 'This needs someone from our team to look into it with you. Please message us on WhatsApp 👍', lang)) + acts(waBtn(lang));
  const CAIRO = /cairo|giza|قاهره|جيزه|اكتوبر|october|التجمع|مدينه نصر|المعادي|الهرم|فيصل|حلوان|شبرا/;
  const shopBtn = lang => btn('shop.html', L('شوف المنتجات', 'See the figures', lang), 'ghost');
  const waLine = (lang, lead) => ph(esc(lead)) + `<p class="ch-num">${num(C.phone || '+' + String(C.whatsapp || ''))}</p>`;
  const build = {
    delivery: lang => { const b = brief('shipping', lang).split(/(?<=[.!])\s/)[0]; return b ? p(b) : askTeam(lang) },
    fees: (lang, x) => { if (K.shipCairo == null) return askTeam(lang);
      const t = (x && x.text) || '', placed = (x && x.place) || '';
      if (+K.shipCairo === +K.shipOther) return p(L(`الشحن لكل المحافظات ${K.shipCairo} ج.م 🚚`, `Shipping to all governorates is EGP ${K.shipCairo} 🚚`, lang));   // one fee everywhere
      if (placed && CAIRO.test(t)) return p(L(`الشحن للقاهرة والجيزة ${K.shipCairo} ج.م 🚚`, `Shipping to Cairo and Giza is EGP ${K.shipCairo} 🚚`, lang));
      if (placed) return p(L(`الشحن لمحافظة حضرتك ${K.shipOther} ج.م 🚚`, `Shipping to your governorate is EGP ${K.shipOther} 🚚`, lang));
      return p(L(`الشحن للقاهرة والجيزة ${K.shipCairo} ج.م`, `Cairo and Giza: EGP ${K.shipCairo}`, lang)) + p(L(`ولباقي المحافظات ${K.shipOther} ج.م 🚚`, `Other governorates: EGP ${K.shipOther} 🚚`, lang)) },
    order: lang => p(T(CH.order, lang)),
    returns: lang => fromPol('returns', lang, true),
    condition: lang => fromPol('condition', lang, true),
    damaged: (lang, x) => { const b = brief('damaged', lang); if (!b) return askTeam(lang);
      return (x && x.sorry ? p(L('نعتذر جدًا لحضرتك 🙏', 'We sincerely apologise 🙏', lang)) + lines(b.replace(/^.*?(your order, |طلبك، )/, '').replace(/^you/, 'You')) : lines(b)) + acts(waBtn(lang)) },   // they already said what happened
    customret: lang => fromPol('custom', lang, true),
    request: lang => fromPol('request', lang, true),
    refunds: lang => fromPol('refunds', lang, true),
    legal: lang => fromPol('legal', lang),
    printing: lang => fromPol('printing', lang),
    privacy: lang => fromPol('privacy', lang),
    payment: lang => fromPol('payment', lang),
    cancel: lang => lines(L('ياريت حضرتك تبعتلنا رقم الطلب على واتساب. وهنلغيه أو نعدّله لحضرتك فورًا 👍', "Please send us your order number on WhatsApp. We'll cancel or change it for you right away 👍", lang)) + acts(waBtn(lang)),
    // reaching us
    phone: lang => waLine(lang, L('رقم الواتساب بتاعنا:', 'Our WhatsApp number:', lang)) + acts(waBtn(lang)),
    email: lang => p(L('حاليًا مش بنستخدم الإيميل.', "We don't use email at the moment.", lang)) + waLine(lang, L('تقدر حضرتك تكلمنا على واتساب:', 'You can reach us on WhatsApp:', lang)) + acts(waBtn(lang)),
    social: lang => ph(esc(L('تقدر حضرتك تتابعنا على ', 'You can follow us on ', lang)) + socLinks(lang)) + (handle() ? ph(esc(L('باسم ', 'as ', lang)) + num(handle()) + ' 💜') : ''),
    hours: lang => build.contact(lang),
    where: lang => lines(L(`إحنا متجر أونلاين من ${(C.location_ar || 'القاهرة').split('،')[0]}. وبنوصّل لكل محافظات مصر 🚚`, `We're an online shop based in ${(C.location || 'Cairo').split(',')[0]}. We deliver all over Egypt 🚚`, lang)),
    contact: lang => {
      const chip = s => s ? `<a class="ch-ch ${s.k}" href="${esc(s.k === 'wa' ? wa : s.url)}" target="_blank" rel="noopener">${esc(NAMES[lang][s.k])}</a>` : '';
      return p(T(CH.contact, lang)) + `<div class="ch-chan">${[wa && { k: 'wa' }, ...SOC].map(chip).join('')}</div>`;   // no working hours: we are not showing them
    },
    about: lang => lines(L('بنقدّم منتجات مطبوعة 3D لأبطال وشخصيات الألعاب والأفلام، وبنوصّل لكل مصر.', 'We make 3D printed figures of heroes and game characters, delivered all over Egypt.', lang)
      + (SITE.customOn === false ? '' : L(' وكمان تقدر حضرتك تطلب تصميمك الخاص 🎨', ' You can also order your own custom design 🎨', lang))) + acts(shopBtn(lang)),
    product: (lang, x) => (x.prods || []).map(x => `<div class="ch-prod"><img src="${esc(x.thumb || x.img)}" alt=""><span><b>${esc(x.name)}</b><em>${(x.opts || []).length ? x.opts.map(o => esc(L(o.ar, o.en, lang) + ' ' + money(o.price, lang))).join(' · ') : esc(money(x.price, lang))}</em></span>${btn('product.html?id=' + encodeURIComponent(x.id), L('اطلب الآن', 'Order now', lang), 'ghost')}</div>`).join(''),
    size: (lang, x) => { const ps = (x.prods || []).filter(y => y.height);
      if (!ps.length) { const hs = products().map(y => Number(y.height)).filter(Boolean), lo = Math.min(...hs), hi = Math.max(...hs);
        return lines(L(`مقاس كل مجسم بيختلف حسب الشخصية.${hs.length ? ` طولها من ${lo} لـ ${hi} سم تقريبًا.` : ''} كلمنا على واتساب وهنبلغ حضرتك بالمقاس بالظبط 👍`,
          `Each figure's size depends on the character.${hs.length ? ` They're about ${lo} to ${hi} cm tall.` : ''} Message us on WhatsApp and we'll tell you its exact size 👍`, lang)) + acts(waBtn(lang)) }
      return ps.map(y => p(L(`${y.name} طوله حوالي ${y.height} سم`, `${y.name} is about ${y.height} cm tall`, lang) + (y.width ? L(` وعرضه ${y.width} سم.`, ` and ${y.width} cm wide.`, lang) : '.'))).join('') + build.product(lang, { prods: ps }) },
    prices: lang => { const min = Math.min(...products().map(x => Number(x.price) || Infinity));
      return lines(L(`أسعارنا بتبدأ من ${money(min, 'ar')}. قولّي الشخصية اللي عجبت حضرتك، وأبلغك بسعرها.`, `Our prices start from ${money(min, 'en')}. Tell me which character you like and I'll give you its price.`, lang)) + acts(shopBtn(lang)) },
    hello: (lang, x) => p(x && x.salam && lang === 'ar' ? 'وعليكم السلام ورحمة الله 👋 أقدر أساعد حضرتك إزاي؟' : T(CH.hello, lang)),
    custom: lang => SITE.customOn === false ? lines(L('تقدر حضرتك تختار من منتجاتنا الجاهزة 👍 ولأي طلب خاص كلمنا على واتساب.', "You're welcome to choose from our ready-made figures 👍 For anything special, message us on WhatsApp.", lang)) + `<div class="ch-acts">${waBtn(lang)}</div>` + acts(shopBtn(lang))
      : lines(L('أكيد 🎨 ارفع صورة الشخصية من صفحة «تصميمك الخاص» وضيفها للعربة. وهنبلغ حضرتك بالسعر على واتساب خلال 24 ساعة.', "Of course 🎨 Upload a photo on the Make Your Own page and add it to your cart. We'll send you the price on WhatsApp within 24 hours.", lang)) + acts(btn('custom.html', L('تصميمك الخاص', 'Make Your Own', lang), 'ghost')),
    hi: (lang, x) => p(x && x.salam && lang === 'ar' ? 'وعليكم السلام 👋' : L('أهلًا بحضرتك 👋', 'Hello 👋', lang)),
    thanks: lang => p(T(CH.thanks, lang)),
    howareyou: lang => lines(T(CH.howareyou, lang)),
    praise: lang => lines(T(CH.praise, lang)),
    complain: lang => lines(T(CH.complain, lang)) + acts(waBtn(lang)),
    bye: lang => lines(T(CH.bye, lang)),
    who: lang => lines(T(CH.who, lang)),
    ok: lang => p(T(CH.ok, lang)),
    laugh: lang => p(T(CH.laugh, lang)),
    unsure: lang => lines(T(CH.unsure, lang)) + acts(waBtn(lang))
  };
  function answer(q, forced, lang0, prods0) {
    const lang = lang0 || (forced ? (UI_AR ? 'ar' : 'en') : (isAr(q) ? 'ar' : /[a-z]/i.test(q) ? 'en' : (UI_AR ? 'ar' : 'en')));
    const x = forced ? { list: [].concat(forced), prods: prods0 || [] } : topics(q);
    const btns = [], parts = (x.list.length ? x.list : ['unsure']).map(k => build[k](lang, x)
      .replace(/<div class="ch-acts">(.*?)<\/div>/g, (m, b) => { for (const a of b.match(/<a .*?<\/a>/g) || []) if (!btns.includes(a)) btns.push(a); return '' }));
    if (btns.length) parts[parts.length - 1] += acts(...btns);   // the buttons go once, under the last message
    return { parts, html: parts.join('<hr>'), unsure: !x.list.length, lang };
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
    if (window.claude && window.claude.use && !/(^|\.)3divory\.com$/.test(location.hostname)) {           // the Claude preview page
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
  const ROUTE = '\n\n(Instructions for this reply: if this message asks anything about the shop itself (our figures, sizes, prices, offers, stock, materials, quality, delivery, shipping fees, payment, returns, exchanges, refunds, damaged items, orders, cancelling, custom designs, privacy, how to contact or reach us, or anything we sell or do), do NOT answer it in your own words: reply with ONLY one tag naming the topic, nothing else: [t:contact] [t:delivery] [t:fees] [t:payment] [t:returns] [t:refunds] [t:damaged] [t:cancel] [t:order] [t:size] [t:prices] [t:custom] [t:printing] [t:privacy] [t:about] [t:product:ID] or [t:size:ID] for one figure (ID from the figures list). Only small talk, kind words, greetings, jokes, feelings and general questions get a normal short reply in your own words, with no facts about the shop.)';
  // words that show the AI talking about the shop itself: then its own words are not shown
  const SHOPTALK = /(\bsize|\bcm\b|\bprice|\begp\b|deliver|shipping|refund|return|exchange|custom|\bmade\b|figures? (are|is)|our (figures|products)|handmade|stock|سم\b|مقاس|سايز|سعر|ج\.م|جنيه|توصيل|شحن|استرجاع|استبدال|استرداد|خصيص|حسب الطلب|مصنوع|ستوك|مخزون|متوقف)/i;
  // English replies may not hold any Arabic letter; Arabic replies may not hold English words (figure names and app names are fine)
  const KEEP = /\b(whatsapp|instagram|tiktok|facebook|instapay|3divory|3d|ivory|egp|ok)\b/gi;
  const oneLang = (t, lang) => { const x = clean(t || '');
    if (lang !== 'ar') return !/[\u0600-\u06FF]/.test(x);
    const names = products().map(y => y.name.toLowerCase());
    let rest = x.toLowerCase().replace(KEEP, ' '); for (const n of names) rest = rest.split(n).join(' ');
    return (rest.match(/[a-z]{3,}/g) || []).length <= 1 };
  async function askAI(q, lang) {
    const ai = await getAI(); if (!ai) return false;
    history.push({ role: 'user', content: q });
    const msgs = history.slice(-11); if (msgs[0].role !== 'user') msgs.shift();
    // on the copy sent to the AI only: shop questions come back as a topic tag (answered from the policies), and which language to use
    const ask = msgs.map((m, i) => i === msgs.length - 1 ? { role: m.role, content: m.content + ROUTE + (lang === 'ar' ? '\n(رد بالعامية المصرية بس، من غير ولا كلمة إنجليزي)' : '\n(Reply in English only, with no Arabic words or letters.)') } : m);
    let el = null;
    const show = t => { if (!clean(t)) return; if (!el) { dots.remove(); el = add('', 'bot', lang) } render(t, lang, el) };
    let dots = add('<i></i><i></i><i></i>', 'bot typing');
    try {
      const text = await ai(ask, t => { if (!/\[\s*t\s*:|^\s*\[/i.test(t) && !/\d/.test(clean(t)) && !SHOPTALK.test(clean(t)) && oneLang(t, lang)) show(t) });
      const tag = /\[\s*t\s*:\s*([a-z]+)(?:\s*:\s*([a-z0-9_-]+))?\s*\]/i.exec(text || '');
      if (tag) {                                         // a question about the shop: the written answer from the policies, never the AI's own words
        history.pop(); dots.remove(); if (el) el.remove();
        const k = tag[1].toLowerCase(), pr = tag[2] && products().find(y => y.id === tag[2].toLowerCase());
        return { topic: build[k] && !['unsure', 'hi', 'hours', 'phone', 'email', 'social', 'where'].includes(k) ? k : ['phone', 'email', 'social', 'where', 'hours'].includes(k) ? 'contact' : 'unsure', prods: pr ? [pr] : [] };
      }
      if (!clean(text || '')) throw new Error('empty');
      if (/\d/.test(clean(text)) || SHOPTALK.test(clean(text))) throw new Error('shop');   // its own words may not carry numbers or shop claims
      if (!oneLang(text, lang)) throw new Error('mixed');   // a reply that mixes Arabic and English is never shown: the written answers take over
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
  const TEST_COPY = (/\.github\.io$/.test(location.hostname) || (!!(window.claude && window.claude.use) && !/(^|\.)3divory\.com$/.test(location.hostname)));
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
        html = `<p class="ch-t">${esc(L('طلب رقم ', 'Order #', lang) + o.no)}</p>` + p(fill(T(TR[o.status] || TR.new, lang)))
          + (items ? `<ul class="ch-items">${items}</ul>` : '')
          + `<dl class="ch-od">${o.total != null ? `<div><dt>${esc(L('الإجمالي', 'Total', lang))}</dt><dd>${esc(money(o.total, lang))}</dd></div>` : ''}${o.pay && PAY[o.pay] ? `<div><dt>${esc(L('الدفع', 'Payment', lang))}</dt><dd>${esc(PAY[o.pay])}</dd></div>` : ''}${o.date ? `<div><dt>${esc(L('تاريخ الطلب', 'Ordered on', lang))}</dt><dd>${esc(day(o.date, lang))}</dd></div>` : ''}</dl>`
          + `<p class="ch-sub">${esc(L('آخر تحديث: ', 'Last update: ', lang) + day(last.date, lang))}</p>`
          + (o.status === 'cancelled' ? `<div class="ch-acts">${waBtn(lang)}</div>` : '');
      }
      waitingForNo = !o;
    } catch (e) { html = p(T(TR.error, lang)) + `<div class="ch-acts">${waBtn(lang)}</div>`; waitingForNo = false }
    await new Promise(r => setTimeout(r, 400)); dots.remove(); add(html, 'bot', lang);
  }

  // The AI: small talk in its own words; any question about the shop only gets a topic from it, answered from the policies.
  const USE_AI = true;
  let busy = false, lastLang = '', last = { topic: '', prods: [] };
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
    else {
      // a question we understand gets its fixed written answer; anything else goes to the AI, which either chats (small talk)
      // or names the shop topic, and then the written answer from the policies is shown
      // the conversation so far: "what size?" -> "Batman" gives Batman's size; "Batman" -> "how tall is it?" too
      const x = topic ? null : topics(q);
      let follow = null;
      if (x) {
        const only = !x.list.length || (x.list.length === 1 && x.list[0] === 'product');
        if (x.prods.length && only && ['size', 'prices', 'product'].includes(last.topic)) follow = { topic: last.topic === 'size' ? 'size' : 'product', prods: x.prods };
        else if (!x.prods.length && last.prods.length && ['size', 'prices'].includes(x.list[0]) && x.list.length === 1) follow = { topic: x.list[0] === 'size' ? 'size' : 'product', prods: last.prods };
      }
      let got = follow || (topic || x.list.length ? null : USE_AI ? await askAI(q, lang) : false);
      if (got === true) { busy = false; return }
      const a = got && got.topic ? answer(q, got.topic, lang, got.prods) : answer(q, topic);
      last = { topic: (got && got.topic) || topic || (x && x.list[0]) || '', prods: (got && got.prods && got.prods.length ? got.prods : x && x.prods.length ? x.prods : last.prods).slice(0, 3) };
      for (const part of a.parts) {                      // like a person texting: one short message at a time, typing first
        const dots = add('<i></i><i></i><i></i>', 'bot typing');
        await new Promise(r => setTimeout(r, Math.min(1500, 450 + part.replace(/<[^>]+>/g, '').length * 6))); dots.remove(); add(part, 'bot', a.lang);
      }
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
  window.TDXChat = { answer, topics, _en: t => KNOWN_AR.has(t) ? '' : fromSound(t.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/, '')) };
}
