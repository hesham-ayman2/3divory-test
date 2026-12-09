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
      'HOME':'الرئيسية',"START SHOPPING":'يلا نتسوق','POLICIES':'السياسات','CONTACT US':'كلّمنا','MENU':'المنيو','CLOSE':'قفل',"SHOP":'الشوب',
      
      'PRESS START':'دوس ستارت',"YOUR CART":'الكارت بتاعك',"YOUR CART IS EMPTY (FOR NOW)":'الكارت لسه فاضي','TOTAL':'الإجمالي',"CHECKOUT":'كمّل الأوردر',
      "Your cart is saved in this browser.":'الكارت محفوظ على الجهاز ده.','CHECKOUT IS COMING IN THE NEXT LEVEL':'إتمام الطلب جاي في الليفل الجاي',
      "Open cart":'افتح الكارت',"Cart":'الكارت',"Close cart":'اقفل الكارت','One less':'واحدة أقل','One more':'واحدة كمان',
      // shop
      "THE COLLECTION":'الكوليكشن',"Real 3D printed figures. Find your fave and add it to the cart.":'مجسمات 3D حقيقية متطبعة عندنا. لاقي الفيفوريت بتاعك وحطه في الكارت.',
      'ALL':'الكل','HEROES':'سوبر هيروز','CARTOONS':'كرتون','GAME CHARACTERS':'جيمز','ANIME':'أنمي','DECOR & MORE':'ديكور وحاجات تانية',
      "HOT":'تريند','NEW':'جديد',"SET":'سِت',"ADD TO CART":'حطه في الكارت',"ADDED!":'اتحط!',
      'SPEED UP!':'أسرع!','LEVEL UP!':'ليفل أب!','CHECKMATE!':'كش ملك!',
      'Prices shown are samples until the real price list is added.':'الأسعار دي تجريبية لحد ما ننزل الأسعار الحقيقية.',
      'DC · Caped hero on base':'DC · بالكاب وعلى قاعدة','Marvel · With spider legs':'Marvel · بأرجل سبايدر',
      'Sega · Posable joints · New look':'Sega · مفاصله بتتحرك · لوك جديد','Fallout · On base':'Fallout · على قاعدة',
      'Hanna-Barbera · Big size':'Hanna-Barbera · حجم كبير','Disney · Cheeky pose':'Disney · بوز شقي','Marvel · Chibi style':'Marvel · ستايل تشيبي',
      'DC · Full black statue':'DC · تمثال بلاك كامل','Marvel · Wood-tone print':'Marvel · طباعة لون خشب','Marvel · Desk stand':'Marvel · ستاند مكتب',
      'Attack on Titan · Set of 2':'Attack on Titan · سِت من قطعتين','Sanrio · On round base':'Sanrio · على قاعدة مدورة','Posable joints':'مفاصله بتتحرك',
      'Full board and pieces':'رقعة كاملة بكل القطع','Display car model':'موديل عربية للديكور','Wall art + keychain + hook':'لوحة حيطة + ميدالية + شماعة',
      // contact
      "Questions about a figure, an order or delivery? We are here. Follow us, call us or drop us a message.":'عندك سؤال عن مجسم أو أوردر أو توصيل؟ إحنا هنا. تابعنا، كلّمنا، أو ابعتلنا رسالة.',
      'WORLD 1-1':'العالم 1-1','FOLLOW US':'تابعنا','FOLLOW US!':'تابعنا!','REPLAY':'إعادة','PLAYER INFO':'بياناتنا',
      'PHONE':'الموبايل','EMAIL':'الإيميل','LOCATION':'العنوان','OPEN HOURS':'مواعيدنا','Cairo, Egypt':'القاهرة، مصر',
      'Sat to Thu':'من السبت للخميس','12 PM to 10 PM':'من 12 الضهر لـ 10 بالليل',"DROP US A MESSAGE":'ابعتلنا رسالة',
      "Hey! Tell us what you need and we will get back to you fast.":'هاي! قولنا محتاج إيه وهنرد عليك بسرعة.',
      'YOUR NAME':'اسمك','PHONE OR EMAIL':'رقمك أو إيميلك','ABOUT':'بخصوص إيه؟','MESSAGE':'رسالتك',
      'A figure in the shop':'مجسم من الشوب','My order':'الأوردر بتاعي','Delivery':'التوصيل','Return or a problem':'مرتجع أو مشكلة','Something else':'حاجة تانية',
      'SEND ON WHATSAPP':'ابعت على واتساب','SEND BY EMAIL':'ابعت بالإيميل',"ALMOST THERE! Fill in the empty boxes.":'قربت! فاضل كام خانة.',
      'Follow us on social media':'تابعنا على السوشيال ميديا','Make the player jump':'خلي اللاعب ينط',
      // policies
      'The rules of the game. Everything you need to know before and after you order.':'قوانين اللعبة. كل اللي محتاج تعرفه قبل الأوردر وبعده.',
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
      'HEIGHT':'الطول','WIDTH':'العرض','DEPTH':'العمق','MATERIAL':'الخامة','CATEGORY':'القسم',"MORE YOU WILL LOVE":'حاجات هتعجبك كمان',
      "FIGURE NOT FOUND":'المجسم ده مش موجود','This figure is not in the shop.':'المجسم ده مش في الشوب.',
      "BACK TO SHOP":'ارجع للشوب','GAME OVER: 404':'جيم أوفر: 404',"This page does not exist. Press start to go back to the shop.":'الصفحة دي مش موجودة. ارجع للشوب وكمّل فرجة.',"NO FIGURES HERE YET":'لسه مفيش مجسمات هنا','SALE':'عرض',"LIMITED":'ليميتد',
      // checkout
      'PAY NOW':'اطلبه',"YOUR ORDER":'الأوردر بتاعك','SUBTOTAL':'المنتجات','SHIPPING':'الشحن','FREE':'ببلاش','PICK YOUR GOVERNORATE':'اختار محافظتك',
      'CASH ON DELIVERY FEE':'رسوم الكاش','DELIVERY':'التوصيل','PAYMENT':'الدفع','DONE':'خلاص',
      '1 · DELIVERY':'1 · التوصيل','2 · PAYMENT':'2 · الدفع','3 · DONE':'3 · خلاص','STAGE 1: DELIVERY':'المرحلة 1: نوصلهولك فين؟','STAGE 2: PAYMENT':'المرحلة 2: هتدفع إزاي؟',
      'FULL NAME':'اسمك بالكامل','MOBILE NUMBER':'رقم موبايلك','EMAIL (OPTIONAL)':'إيميلك (لو حابب)','GOVERNORATE':'المحافظة','CHOOSE':'اختار','CITY / AREA':'المنطقة','ADDRESS':'العنوان بالتفصيل',
      'Street, building, floor, flat':'الشارع، رقم العمارة، الدور، الشقة','NOTES (OPTIONAL)':'ملاحظات (لو في)',
      'CASH ON DELIVERY':'كاش لما يوصلك','Pay the courier when your order arrives.':'هتدفع للمندوب لما الأوردر يوصلك.',
      'INSTAPAY':'إنستاباي','Transfer the total, then send us the screenshot.':'حوّل المبلغ وابعتلنا سكرين التحويل.',
      'VISA / MASTERCARD':'فيزا / ماستركارد','SOON':'قريباً','Card payment is coming soon.':'الدفع بالفيزا جاي قريب.',
      'Send':'حوّل','on InstaPay to:':'على إنستاباي على:','COPY':'انسخ','COPIED':'اتنسخ!',
      'After you place the order, send the transfer screenshot in the same WhatsApp chat.':'بعد ما تأكد الأوردر، ابعت سكرين التحويل في نفس شات الواتساب.',
      "PLACE ORDER":'أكّد الأوردر','The order opens in WhatsApp so we can confirm it with you.':'الأوردر هيتفتح على واتساب عشان نأكده معاك.',
      'Choose a payment method.':'اختار هتدفع إزاي.','Check your mobile number (11 digits, starts with 01).':'رقم الموبايل مش مظبوط (11 رقم ويبدأ بـ 01).',"Fill in the empty boxes.":'فاضل كام خانة متملتش.',
      "Pick a figure first, then come back to check out.":'اختار مجسم الأول وبعدين ارجع كمّل الأوردر.',"ORDER CONFIRMED!":'الأوردر اتأكد!',
      'Pay the courier when your order arrives.':'هتدفع للمندوب لما الأوردر يوصلك.','SEND ON WHATSAPP':'ابعت على واتساب',
      'WhatsApp opened with your order. Press send there so we receive it. If it did not open, use the button below.':'الواتساب اتفتح وفيه الأوردر. دوس إرسال هناك عشان يوصلنا. لو مفتحش، دوس على الزرار اللي تحت.',
      "Checkout · 3DIVORY":'كمّل الأوردر · 3DIVORY',
      // shop extras: sold out, reviews, notify me, discount code, custom figure
      "SOLD OUT":'سولد أوت',"REVIEWS":'الريفيوهات',"No reviews yet. Be the first!":'لسه مفيش ريفيوهات. اكتب أول واحد!',
      "WRITE A REVIEW":'اكتب ريفيو','RATING':'النجوم','NAME':'الاسم','CITY':'المدينة',"REVIEW":'رأيك',"SUBMIT REVIEW":'ابعت الريفيو',
      "Thanks for your review!":'شكراً على الريفيو!',"Pick a rating.":'اختار عدد النجوم الأول.',"Could not send. Try again.":'حصلت مشكلة. جرّب تاني.',
      "BACK SOON!":'راجع قريب!',"Leave your WhatsApp number and we will message you when it is back.":'سيب رقم الواتساب ونبعتلك أول ما ينزل تاني.',"NOTIFY ME":'نبّهني',
      "YOU'RE ON THE LIST!":'اسمك عندنا!','We will message you on WhatsApp when it is back.':'هنبعتلك على واتساب أول ما ينزل تاني.',
      "DISCOUNT CODE":'عندك كود خصم؟',"APPLY":'استخدمه',
      "MAKE IT YOURS":'اعمله على مزاجك',"Make It Yours · 3DIVORY":'اعمله على مزاجك · 3DIVORY',"YOUR IDEA, PRINTED":'فكرتك، متطبعة',
      "Got a character in mind that is not in the shop? Send us a photo (even of yourself!).":'في دماغك كاراكتر مش موجود عندنا؟ ابعتلنا صورته (أو صورتك انت!).',
      'Any character, any idea, even you. Order it on its own or with figures from the shop.':'أي كاراكتر، أي فكرة، حتى انت شخصياً. اطلبه لوحده أو مع مجسمات من الشوب.',
      'Upload a photo and pick the size':'ارفع صورة واختار المقاس','Add it to your cart and check out':'ضيفه للكارت وكمّل الأوردر','We reply on WhatsApp within 24 hours':'هنرد عليك على واتساب خلال 24 ساعة',
      'Within 24 hours we tell you on WhatsApp if we can make it, and its price. You only pay for it once you agree.':'خلال 24 ساعة هنقولك على واتساب لو نقدر نعمله وسعره كام، ومش هتدفع تمنه غير لما توافق.',
      'MAKE IT YOURS':'اعمله على مزاجك','PRICE IN 24H':'السعر خلال 24 ساعة','Remove':'شيل','WITH THE PRICE':'مع السعر',
      'We will check if we can make your custom figure and send you the price on WhatsApp within 24 hours.':'هنشيّك لو نقدر نعمل المجسم الكاستم ونبعتلك سعره على واتساب خلال 24 ساعة.',
      'We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'هنشيّك على المجسم الكاستم ونبعتلك سعره على واتساب خلال 24 ساعة، ومش هتدفع تمنه غير لما توافق.',
      'TOTAL is for the shop figures. We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'الإجمالي ده للمجسمات اللي من الشوب. هنشيّك على المجسم الكاستم ونبعتلك سعره على واتساب خلال 24 ساعة، ومش هتدفع تمنه غير لما توافق.',
      'Write the character name.':'اكتب اسم الكاراكتر الأول.','Your cart is full. Check out first, then add more.':'الكارت اتملى. كمّل الأوردر الأول وبعدين زوّد.','ADDED TO YOUR CART!':'اتحط في الكارت!',
      'SMALL · PAINTED':'صغير · ملوّن','MEDIUM · PAINTED':'وسط · ملوّن','LARGE · PAINTED':'كبير · ملوّن','SMALL · ONE COLOUR':'صغير · لون واحد','MEDIUM · ONE COLOUR':'وسط · لون واحد','LARGE · ONE COLOUR':'كبير · لون واحد',
      "We will check if your figure can be made and send you an update on WhatsApp within 24 hours.":'هنشيّك لو مجسمك ينفع يتعمل، ونبعتلك أبديت على واتساب خلال 24 ساعة.',
      "MAKE IT YOURS":'اعمله على مزاجك',
      'PHOTO (OPTIONAL)':'صورة (لو عندك)',"▲ TAP TO UPLOAD A PHOTO":'▲ دوس وارفع صورة','JPG / PNG':'JPG / PNG','TAP TO CHANGE THE PHOTO':'دوس عشان تغيّر الصورة',
      "CHARACTER NAME":'اسم الكاراكتر','Goku, Spider-Man, me...':'جوكو، سبايدر مان، أنا...','SIZE':'المقاس','FINISH':'التلوين',
      'SMALL · ~10 CM':'صغير · ~10 سم','MEDIUM · ~15 CM':'وسط · ~15 سم','LARGE · ~25 CM':'كبير · ~25 سم','FULLY PAINTED':'ملوّن بالكامل','ONE COLOUR (NOT PAINTED)':'لون واحد (من غير تلوين)',
      'YOUR WHATSAPP':'رقم الواتساب بتاعك',"Pose, colours, a gift...":'البوز، الألوان، لو هدية...','SEND REQUEST':'ابعت الطلب',
      "REQUEST SENT!":'الطلب وصلنا!',
      "That photo could not be opened. Try another one.":'الصورة دي مفتحتش. جرّب صورة تانية.',"Could not send. Try again, or send it to us on WhatsApp.":'حصلت مشكلة. جرّب تاني أو ابعتهولنا على واتساب.',
      'Shipping is added at checkout.':'الشحن هيتحسب في الخطوة الجاية.','CONTINUE SHOPPING':'كمّل فرجة','VIEW CART':'افتح الكارت','ITEM':'منتج',
      // page titles
      "The Collection · 3DIVORY":'الكوليكشن · 3DIVORY','Contact · 3DIVORY':'كلّمنا · 3DIVORY','Policies · 3DIVORY':'السياسات · 3DIVORY'
    };
    const R=[
      [/^EGP ([\d,]+)$/,'$1 ج.م'],
      [/^(\d+) ITEMS?$/,m=>{const n=+m.split(' ')[0];return n===1?'حاجة واحدة':n===2?'حاجتين':n+' حاجات'}],
      [/^\+(\d+) MORE$/,'+$1 كمان'],
      [/^EGP ([\d,]+) \+ \?$/,'$1 ج.م + ؟'],
      [/^\+(\d+) (.+) IN YOUR CART$/,'+$1 $2 في الكارت'],
      [/^([\d.,]+) CM$/,'$1 سم'],
      [/^MAKE IT YOURS · (.+)$/,m=>'اعمله على مزاجك · '+(T[m.slice(16)]||m.slice(16))],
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
