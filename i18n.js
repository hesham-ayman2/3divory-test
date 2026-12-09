// English / Arabic switch. English is written in the pages; this file swaps visible text to Arabic.
// To change a translation, edit the right-hand side. Product names and brand names stay in English.
{
  const KEY='3divory-lang';
  const ar=localStorage.getItem(KEY)==='ar';
  const btn=document.getElementById('langBtn');
  if(btn){
    btn.textContent=ar?'EN':'عربي';btn.lang=ar?'en':'ar';
    btn.setAttribute('aria-label',ar?'Switch to English':'التحويل للعربي');
    btn.addEventListener('click',()=>{try{localStorage.setItem(KEY,ar?'en':'ar')}catch(e){}location.reload()});
  }
  if(ar){
    const T={
      // nav, home, cart
      'HOME':'الرئيسية','START SHOPPING':'ابدأ التسوق','POLICIES':'السياسات','CONTACT US':'تواصل معنا','MENU':'القائمة','CLOSE':'إغلاق','SHOP':'المتجر',
      
      'PRESS START':'ابدأ اللعبة','YOUR CART':'سلة المشتريات','YOUR CART IS EMPTY':'السلة فاضية','TOTAL':'الإجمالي','CHECKOUT':'إتمام الطلب',
      'Your cart is saved in this browser.':'سلتك محفوظة على المتصفح ده.','CHECKOUT IS COMING IN THE NEXT LEVEL':'إتمام الطلب جاي في الليفل الجاي',
      'Open cart':'افتح السلة','Cart':'السلة','Close cart':'اقفل السلة','One less':'واحد أقل','One more':'واحد كمان',
      // shop
      'OUR PRODUCTS':'منتجاتنا','Real 3D printed figures. Pick your favourite and add it to the cart.':'مجسمات حقيقية مطبوعة 3D. اختار اللي يعجبك وضيفه للسلة.',
      'ALL':'الكل','HEROES':'أبطال','CARTOONS':'كرتون','GAME CHARACTERS':'شخصيات ألعاب','ANIME':'أنمي','DECOR & MORE':'ديكور وأكتر',
      'HOT':'الأكثر طلباً','NEW':'جديد','SET':'طقم','ADD TO CART':'أضف للسلة','ADDED!':'اتضاف!',
      'SPEED UP!':'أسرع!','LEVEL UP!':'ليفل أب!','CHECKMATE!':'كش ملك!',
      'Prices shown are samples until the real price list is added.':'الأسعار المعروضة مبدئية لحد ما نضيف الأسعار الحقيقية.',
      'DC · Caped hero on base':'DC · البطل بالعباية على قاعدة','Marvel · With spider legs':'Marvel · بأرجل العنكبوت',
      'Sega · Posable joints · New look':'Sega · مفاصل بتتحرك · شكل جديد','Fallout · On base':'Fallout · على قاعدة',
      'Hanna-Barbera · Big size':'Hanna-Barbera · حجم كبير','Disney · Cheeky pose':'Disney · وضعية شقية','Marvel · Chibi style':'Marvel · ستايل تشيبي',
      'DC · Full black statue':'DC · تمثال أسود بالكامل','Marvel · Wood-tone print':'Marvel · طباعة بلون الخشب','Marvel · Desk stand':'Marvel · ستاند للمكتب',
      'Attack on Titan · Set of 2':'Attack on Titan · طقم من 2','Sanrio · On round base':'Sanrio · على قاعدة دائرية','Posable joints':'مفاصل بتتحرك',
      'Full board and pieces':'رقعة كاملة بالقطع','Display car model':'موديل عربية للعرض','Wall art + keychain + hook':'لوحة حائط + ميدالية + شماعة',
      // contact
      'Questions about a figure, an order or delivery? Our player is on it. Follow us, call us or send a message.':'عندك سؤال عن مجسم أو طلب أو توصيل؟ اللاعب بتاعنا جاهز. تابعنا أو كلمنا أو ابعتلنا رسالة.',
      'WORLD 1-1':'العالم 1-1','FOLLOW US':'تابعنا','FOLLOW US!':'تابعنا!','REPLAY':'إعادة','PLAYER INFO':'بيانات اللاعب',
      'PHONE':'التليفون','EMAIL':'الإيميل','LOCATION':'العنوان','OPEN HOURS':'مواعيد العمل','Cairo, Egypt':'القاهرة، مصر',
      'Sat to Thu':'من السبت للخميس','12 PM to 10 PM':'من 12 الضهر لـ 10 بالليل','SEND A MESSAGE':'ابعت رسالة',
      'Hi player! Tell us what you need and we will get back to you fast.':'أهلاً يا بطل! قولنا محتاج إيه وهنرد عليك بسرعة.',
      'YOUR NAME':'اسمك','PHONE OR EMAIL':'تليفون أو إيميل','ABOUT':'بخصوص','MESSAGE':'الرسالة',
      'A figure in the shop':'مجسم من المتجر','My order':'طلبي','Delivery':'التوصيل','Return or a problem':'مرتجع أو مشكلة','Something else':'حاجة تانية',
      'SEND ON WHATSAPP':'ابعت على واتساب','SEND BY EMAIL':'ابعت بالإيميل','GAME OVER? NOT YET! Fill in the empty boxes.':'لسه مخلصتش! املا الخانات الفاضية.',
      'Follow us on social media':'تابعنا على السوشيال ميديا','Make the player jump':'خلي اللاعب ينط',
      // policies
      'The rules of the game. Everything you need to know before and after you order.':'قوانين اللعبة. كل اللي محتاج تعرفه قبل وبعد ما تطلب.',
      'TEMPLATE: replace the text in [brackets] with the real details.':'نموذج: غيّر الكلام اللي بين [الأقواس] بالبيانات الحقيقية.',
      'SHIPPING & DELIVERY':'الشحن والتوصيل','RETURNS & EXCHANGES':'الاسترجاع والاستبدال','PAYMENT':'الدفع','ORDERS & PRINTING':'الطلبات والطباعة','PRIVACY':'الخصوصية',
      'Orders are shipped within [X] working days after confirmation.':'الطلبات بتتشحن خلال [X] أيام عمل بعد التأكيد.',
      'Delivery inside [Cairo and Giza] takes [X to X] days. Other governorates take [X to X] days.':'التوصيل جوه [القاهرة والجيزة] بياخد من [X لـ X] أيام. باقي المحافظات من [X لـ X] أيام.',
      'Shipping fee: [EGP XX]. Free shipping on orders over [EGP XXXX].':'مصاريف الشحن: [XX ج.م]. الشحن مجاني للطلبات فوق [XXXX ج.م].',
      'If your figure arrives damaged, contact us within [X] days of delivery with clear photos.':'لو المجسم وصلك فيه كسر، كلمنا خلال [X] أيام من الاستلام وابعت صور واضحة.',
      'We will [replace the figure / refund the price] after checking the photos.':'هن[بدل المجسم / نرجعلك فلوسك] بعد ما نشوف الصور.',
      'Returns are not accepted for [reason, for example: figures that were used or changed].':'مش بنقبل استرجاع في حالة [السبب، مثلاً: مجسم اتستخدم أو اتعدل].',
      'We accept [cash on delivery, InstaPay, mobile wallets, cards].':'بنقبل [الدفع عند الاستلام، إنستاباي، المحافظ الإلكترونية، الكروت].',
      'Orders are confirmed by [phone / WhatsApp] before shipping.':'بنأكد الطلب [بالتليفون / على واتساب] قبل الشحن.',
      '[Add any deposit rules here.]':'[اكتب هنا لو في عربون أو شروط دفع مقدم.]',
      'Figures are 3D printed. Printing takes about [X] days.':'المجسمات مطبوعة 3D. الطباعة بتاخد حوالي [X] أيام.',
      'Colours and finish can look a little different from the photos because of screen settings.':'الألوان والتشطيب ممكن يبانوا مختلفين شوية عن الصور حسب إعدادات الشاشة.',
      'Sizes: [add the size of each figure or the size options here].':'المقاسات: [اكتب هنا مقاس كل مجسم أو المقاسات المتاحة].',
      'We use your name, phone number and address only to process and deliver your order.':'بنستخدم اسمك ورقم تليفونك وعنوانك بس عشان نجهز طلبك ونوصله.',
      'We do not share your details with anyone except the delivery company.':'مش بنشارك بياناتك مع حد غير شركة الشحن.',
      'To ask us to delete your details, contact us at [email or phone].':'لو عايز نمسح بياناتك، كلمنا على [الإيميل أو التليفون].',
      'LAST UPDATED: [DD / MM / 2026]':'آخر تحديث: [DD / MM / 2026]',
      // product page
      'HEIGHT':'الطول','WIDTH':'العرض','DEPTH':'العمق','MATERIAL':'الخامة','CATEGORY':'القسم','YOU MAY ALSO LIKE':'ممكن يعجبك كمان',
      'ORDER ON WHATSAPP':'اطلب على واتساب','FIGURE NOT FOUND':'المجسم مش موجود','This figure is not in the shop.':'المجسم ده مش موجود في المتجر.',
      'BACK TO SHOP':'ارجع للمتجر','GAME OVER: 404':'جيم أوفر: 404','This page does not exist. Press start to go back to the shop.':'الصفحة دي مش موجودة. اضغط ابدأ عشان ترجع للمتجر.','NO FIGURES HERE YET':'لسه مفيش مجسمات هنا','SALE':'خصم','LIMITED':'كمية محدودة',
      // checkout
      'PAY NOW':'ادفع الآن','CHECKOUT':'إتمام الطلب','YOUR LOOT':'الغنايم بتاعتك','SUBTOTAL':'المجموع','SHIPPING':'الشحن','FREE':'مجاني','PICK YOUR GOVERNORATE':'اختار المحافظة',
      'CASH ON DELIVERY FEE':'رسوم الدفع عند الاستلام','DELIVERY':'التوصيل','PAYMENT':'الدفع','DONE':'تم',
      '1 · DELIVERY':'1 · التوصيل','2 · PAYMENT':'2 · الدفع','3 · DONE':'3 · تم','STAGE 1: DELIVERY':'المرحلة 1: التوصيل','STAGE 2: PAYMENT':'المرحلة 2: الدفع',
      'FULL NAME':'الاسم بالكامل','MOBILE NUMBER':'رقم الموبايل','EMAIL (OPTIONAL)':'الإيميل (اختياري)','GOVERNORATE':'المحافظة','CHOOSE':'اختار','CITY / AREA':'المدينة / المنطقة','ADDRESS':'العنوان',
      'Street, building, floor, flat':'الشارع، العمارة، الدور، الشقة','NOTES (OPTIONAL)':'ملاحظات (اختياري)',
      'CASH ON DELIVERY':'الدفع عند الاستلام','Pay the courier when your order arrives.':'ادفع للمندوب لما طلبك يوصل.',
      'INSTAPAY':'إنستاباي','Transfer the total, then send us the screenshot.':'حوّل الإجمالي وابعتلنا سكرين شوت.',
      'VISA / MASTERCARD':'فيزا / ماستركارد','SOON':'قريباً','Card payment is coming soon.':'الدفع بالكارت قريب.',
      'Send':'حوّل','on InstaPay to:':'على إنستاباي على:','COPY':'نسخ','COPIED':'اتنسخ',
      'After you place the order, send the transfer screenshot in the same WhatsApp chat.':'بعد ما تأكد الطلب، ابعت سكرين شوت التحويل في نفس شات الواتساب.',
      'PLACE ORDER':'أكد الطلب','The order opens in WhatsApp so we can confirm it with you.':'الطلب هيتفتح على واتساب عشان نأكده معاك.',
      'Choose a payment method.':'اختار طريقة الدفع.','Check your mobile number (11 digits, starts with 01).':'راجع رقم الموبايل (11 رقم ويبدأ بـ 01).','Fill in the empty boxes.':'املا الخانات الفاضية.',
      'Pick a figure first, then come back to pay.':'اختار مجسم الأول وبعدين ارجع تدفع.','STAGE CLEAR!':'المرحلة خلصت!',
      'Pay the courier when your order arrives.':'ادفع للمندوب لما طلبك يوصل.','SEND ON WHATSAPP':'ابعت على واتساب',
      'WhatsApp opened with your order. Press send there so we receive it. If it did not open, use the button below.':'الواتساب اتفتح وفيه طلبك. دوس إرسال هناك عشان يوصلنا. لو ما اتفتحش، استخدم الزرار اللي تحت.',
      'Checkout · 3DIVORY':'إتمام الطلب · 3DIVORY',
      // shop extras: sold out, reviews, notify me, discount code, custom figure
      'SOLD OUT':'خلص','REVIEWS':'التقييمات','No reviews yet.':'مفيش تقييمات لسه.',
      'WRITE A REVIEW':'اكتب تقييم','RATING':'التقييم','NAME':'الاسم','CITY':'المدينة','REVIEW':'رأيك','SUBMIT REVIEW':'ابعت التقييم',
      'Thanks for your review!':'شكراً على تقييمك!','Pick a rating.':'اختار التقييم.','Could not send. Try again.':'ماتبعتش. جرب تاني.',
      'BACK SOON!':'راجع قريب!','Leave your WhatsApp number and we will message you when it is back.':'سيب رقم الواتساب بتاعك وهنبعتلك أول ما يرجع.','NOTIFY ME':'عرّفني',
      'YOU ARE ON THE LIST!':'اسمك اتسجل!','We will message you on WhatsApp when it is back.':'هنبعتلك على واتساب أول ما يرجع.',
      'DISCOUNT CODE':'كود الخصم','APPLY':'فعّل',
      'CUSTOM FIGURE':'مجسم مخصوص','Custom Figure · 3DIVORY':'مجسم مخصوص · 3DIVORY','MAKE YOUR OWN HERO':'اعمل البطل بتاعك',
      'Want a figure that is not in the shop? Send us a photo of any character (or yourself!).':'عايز مجسم مش موجود في المتجر؟ ابعتلنا صورة أي شخصية (أو صورتك انت!).',
      'NOTE: We will check whether your figure can be made and send you an update on WhatsApp within 24 hours.':'ملحوظة: هنشوف لو مجسمك ينفع يتعمل، وهنبعتلك رد على واتساب خلال 24 ساعة.',
      'We will check whether your figure can be made and send you an update on WhatsApp within 24 hours.':'هنشوف لو مجسمك ينفع يتعمل، وهنبعتلك رد على واتساب خلال 24 ساعة.',
      'CREATE YOUR OWN FIGURE':'اعمل مجسمك الخاص',
      'PHOTO (OPTIONAL)':'صورة (اختياري)','▲ TAP TO UPLOAD A PHOTO':'▲ دوس عشان ترفع صورة','JPG / PNG':'JPG / PNG','TAP TO CHANGE THE PHOTO':'دوس عشان تغيّر الصورة',
      'CHARACTER NAME':'اسم الشخصية','Goku, Spider-Man, me...':'جوكو، سبايدر مان، أنا...','SIZE':'المقاس','FINISH':'التشطيب',
      'SMALL · ~10 CM':'صغير · ~10 سم','MEDIUM · ~15 CM':'وسط · ~15 سم','LARGE · ~25 CM':'كبير · ~25 سم','FULLY PAINTED':'متلون بالكامل','ONE COLOUR (NOT PAINTED)':'لون واحد (من غير تلوين)',
      'YOUR WHATSAPP':'رقم الواتساب بتاعك','Pose, colours, a gift...':'الوضعية، الألوان، هدية...','SEND REQUEST':'ابعت الطلب',
      'REQUEST SENT!':'الطلب اتبعت!',
      'That photo could not be opened. Try another one.':'الصورة دي مافتحتش. جرب صورة تانية.','Could not send. Try again, or send it to us on WhatsApp.':'ماتبعتش. جرب تاني، أو ابعتهولنا على واتساب.',
      // page titles
      'Our Products · 3DIVORY':'منتجاتنا · 3DIVORY','Contact · 3DIVORY':'تواصل معنا · 3DIVORY','Policies · 3DIVORY':'السياسات · 3DIVORY'
    };
    const R=[
      [/^EGP ([\d,]+)$/,'$1 ج.م'],
      [/^\+(\d+) (.+) IN YOUR CART$/,'+$1 $2 في السلة'],
      [/^([\d.,]+) CM$/,'$1 سم'],
      [/^ORDER (3DV-[\d-]+)$/,'طلب رقم $1'],
      [/^Free shipping on orders over (.+)\.$/,'الشحن مجاني للطلبات فوق $1.'],
      [/^Account name: (.+)$/,'اسم الحساب: $1'],
      [/^COINS (\d+)$/,'عملات $1'],
      [/^(.+) 3D printed figure$/,'مجسم $1 مطبوع 3D'],
      [/^([\d.]+) · (\d+) REVIEWS?$/,'$1 · $2 تقييم'],
      [/^([\d.]+) \/ 5 · (\d+) REVIEWS?$/,'$1 / 5 · $2 تقييم']
    ];
    const tr=s=>{const k=s.trim();if(!k)return null;if(T[k])return s.replace(k,T[k]);for(const [re,to] of R)if(re.test(k))return s.replace(k,k.replace(re,to));return null};
    const skip=el=>el.closest('script,style,svg,.arena,#langBtn,.chat');
    const node=n=>{if(n.nodeType===3){if(!n.parentElement||skip(n.parentElement))return;const t=tr(n.nodeValue);if(t!==null&&t!==n.nodeValue)n.nodeValue=t;return}
      if(n.nodeType!==1||skip(n))return;
      for(const a of ['aria-label','alt','placeholder','title']){const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==null&&t!==v)n.setAttribute(a,t)}}
      const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let c;while(c=w.nextNode())if(c!==n)node1(c)};
    const node1=c=>{if(c.nodeType===3)node(c);else if(!skip(c))for(const a of ['aria-label','alt','placeholder','title']){const v=c.getAttribute(a);if(v){const t=tr(v);if(t!==null&&t!==v)c.setAttribute(a,t)}}};
    document.documentElement.lang='ar';document.documentElement.dir='rtl';
    const tt=tr(document.title);if(tt)document.title=tt;
    node(document.body);
    new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')node(m.target);else m.addedNodes.forEach(node)})).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
}
