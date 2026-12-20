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
      'HOME':'الرئيسية',"START SHOPPING":'ابدأ التسوق','POLICIES':'السياسات','CONTACT US':'تواصل معنا','MENU':'القائمة','CLOSE':'إغلاق',"SHOP":'المتجر',
      
      'PRESS START':'ابدأ',"YOUR CART":'عربة التسوق',"YOUR CART IS EMPTY (FOR NOW)":'عربة التسوق فارغة','TOTAL':'الإجمالي',"CHECKOUT":'إتمام الطلب',
      "Your cart is saved in this browser.":'عربة التسوق محفوظة على هذا الجهاز.','CHECKOUT IS COMING IN THE NEXT LEVEL':'إتمام الطلب سيكون متاحًا قريبًا',
      "Open cart":'فتح العربة',"Cart":'العربة',"Close cart":'إغلاق العربة','One less':'تقليل الكمية','One more':'زيادة الكمية',
      // shop
      "THE COLLECTION":'منتجاتنا',"Real 3D printed figures. Find your fave and add it to the cart.":'مجسمات مطبوعة بتقنية 3D بجودة عالية. اختر ما يناسبك وأضفه إلى العربة.',
      'ALL':'الكل','HEROES':'أبطال','CARTOONS':'كرتون','GAME CHARACTERS':'ألعاب فيديو','ANIME':'أنمي','DECOR & MORE':'ديكور',
      "HOT":'الأكثر طلبًا','NEW':'جديد','BEST SELLER':'الأكثر مبيعًا','SALE':'خصم','LIMITED':'كمية محدودة',"SET":'طقم',"ADD TO CART":'أضف إلى العربة',"ADDED!":'تمت الإضافة!',
      'SPEED UP!':'أسرع!','LEVEL UP!':'مستوى جديد!','CHECKMATE!':'كش ملك!',
      'Prices shown are samples until the real price list is added.':'الأسعار المعروضة مبدئية.',
      
      
      
      
      
      
      // contact
      "Questions about a figure, an order or delivery? We are here. Follow us, call us or drop us a message.":'لديك استفسار عن منتج أو طلب أو توصيل؟ نحن هنا لمساعدتك. تابعنا أو اتصل بنا أو أرسل لنا رسالة.',"Questions about a figure, an order or delivery? Follow us or message us on WhatsApp.":'لديك استفسار عن منتج أو طلب أو توصيل؟ تابعنا أو تواصل معنا عبر واتساب.',"Follow us or message us on WhatsApp.":'تابعنا أو تواصل معنا عبر واتساب.','WHATSAPP NUMBER':'رقم واتساب',
      'WORLD 1-1':'العالم 1-1','FOLLOW US':'تابعنا','FOLLOW US!':'تابعنا!','REPLAY':'إعادة','PLAYER INFO':'بيانات التواصل',
      'PHONE':'الهاتف','EMAIL':'البريد الإلكتروني','LOCATION':'العنوان','OPEN HOURS':'مواعيد العمل','Cairo, Egypt':'القاهرة، مصر',
      'Sat to Thu':'من السبت إلى الخميس','12 PM to 10 PM':'من 12 ظهرًا إلى 10 مساءً',"DROP US A MESSAGE":'أرسل لنا رسالة',
      "Hey! Tell us what you need and we will get back to you fast.":'أخبرنا بما تحتاجه، وسنرد عليك في أقرب وقت.',
      'YOUR NAME':'اسمك','PHONE OR EMAIL':'الهاتف أو البريد الإلكتروني','ABOUT':'بخصوص','MESSAGE':'الرسالة',
      'A figure in the shop':'منتج من المتجر','My order':'طلبي','Delivery':'التوصيل','Return or a problem':'استرجاع أو مشكلة','Something else':'استفسار آخر',
      'SEND ON WHATSAPP':'إرسال عبر واتساب','SEND BY EMAIL':'إرسال بالبريد الإلكتروني',"ALMOST THERE! Fill in the empty boxes.":'يرجى استكمال البيانات المطلوبة.',
      'Follow us on social media':'تابعنا على مواقع التواصل الاجتماعي','Make the player jump':'اجعل اللاعب يقفز',
      // policies
      'The rules of the game. Everything you need to know before and after you order.':'كل ما تحتاج معرفته قبل الطلب وبعده.',
      'TEMPLATE: replace the text in [brackets] with the real details.':'نموذج: استبدل النص بين [الأقواس] بالبيانات الفعلية.',
      'SHIPPING & DELIVERY':'الشحن والتوصيل','RETURNS & EXCHANGES':'الاسترجاع والاستبدال','PAYMENT':'الدفع','ORDERS & PRINTING':'الطلبات والطباعة','PRIVACY':'الخصوصية',
      'Orders are shipped within [X] working days after confirmation.':'يتم شحن الطلبات خلال [X] أيام عمل بعد التأكيد.',
      'Delivery inside [Cairo and Giza] takes [X to X] days. Other governorates take [X to X] days.':'يستغرق التوصيل داخل [القاهرة والجيزة] من [X إلى X] أيام، وباقي المحافظات من [X إلى X] أيام.',
      'Shipping fee: [EGP XX]. Free shipping on orders over [EGP XXXX].':'رسوم الشحن: [XX ج.م]. الشحن مجاني للطلبات التي تزيد على [XXXX ج.م].',
      'If your figure arrives damaged, contact us within [X] days of delivery with clear photos.':'إذا وصلك المنتج تالفًا، تواصل معنا خلال [X] أيام من الاستلام مع إرسال صور واضحة.',
      'We will [replace the figure / refund the price] after checking the photos.':'سنقوم [باستبدال المنتج / برد المبلغ] بعد مراجعة الصور.',
      'Returns are not accepted for [reason, for example: figures that were used or changed].':'لا يُقبل الاسترجاع في حالة [السبب، مثلًا: منتج مستخدم أو معدّل].',
      'We accept [cash on delivery, InstaPay, mobile wallets, cards].':'نقبل [الدفع عند الاستلام، إنستاباي، المحافظ الإلكترونية، البطاقات].',
      'Orders are confirmed by [phone / WhatsApp] before shipping.':'نؤكد الطلب [هاتفيًا / عبر واتساب] قبل الشحن.',
      '[Add any deposit rules here.]':'[أضف هنا شروط العربون أو الدفع المقدم إن وجدت.]',
      'Figures are 3D printed. Printing takes about [X] days.':'منتجاتنا مطبوعة بتقنية 3D، وتستغرق الطباعة حوالي [X] أيام.',
      'Colours and finish can look a little different from the photos because of screen settings.':'قد تختلف الألوان والتشطيب قليلًا عن الصور حسب إعدادات الشاشة.',
      'Sizes: [add the size of each figure or the size options here].':'المقاسات: [أضف هنا مقاس كل منتج أو المقاسات المتاحة].',
      'We use your name, phone number and address only to process and deliver your order.':'نستخدم اسمك ورقم هاتفك وعنوانك فقط لتجهيز طلبك وتوصيله.',
      'We do not share your details with anyone except the delivery company.':'لا نشارك بياناتك مع أي جهة سوى شركة الشحن.',
      'To ask us to delete your details, contact us at [email or phone].':'لطلب حذف بياناتك، تواصل معنا عبر [البريد الإلكتروني أو الهاتف].',
      'LAST UPDATED: [DD / MM / 2026]':'آخر تحديث: [DD / MM / 2026]',
      // product page
      'HEIGHT':'الطول','WIDTH':'العرض','DEPTH':'العمق','MATERIAL':'الخامة','WEIGHT':'الوزن','CATEGORY':'القسم',"YOU MAY ALSO LIKE":'قد يعجبك أيضًا',
      "FIGURE NOT FOUND":'المنتج غير موجود','This figure is not in the shop.':'هذا المنتج غير متوفر في المتجر.',
      "BACK TO SHOP":'العودة إلى المتجر','GAME OVER: 404':'انتهت اللعبة: 404',"This page does not exist. Press start to go back to the shop.":'هذه الصفحة غير موجودة. يمكنك العودة إلى المتجر ومتابعة التسوق.',"NO FIGURES HERE YET":'لا توجد منتجات في هذا القسم حاليًا','SALE':'خصم',"LIMITED":'كمية محدودة',
      // checkout
      'BUY IT NOW':'اطلب الآن',"YOUR ORDER":'طلبك','SUBTOTAL':'المجموع','SHIPPING':'الشحن','FREE':'مجاني','PICK YOUR GOVERNORATE':'اختر المحافظة',
      'CASH ON DELIVERY FEE':'رسوم الدفع عند الاستلام','DELIVERY':'التوصيل','PAYMENT':'الدفع','DONE':'تم',
      '1 · DELIVERY':'1 · التوصيل','2 · PAYMENT':'2 · الدفع','3 · DONE':'3 · تم','STAGE 1: DELIVERY':'1. بيانات التوصيل','STAGE 2: PAYMENT':'2. طريقة الدفع','DELIVERY DETAILS':'بيانات التوصيل','PAYMENT METHOD':'طريقة الدفع',
      'FULL NAME':'الاسم بالكامل','MOBILE NUMBER':'رقم الموبايل','EMAIL (OPTIONAL)':'البريد الإلكتروني (اختياري)','GOVERNORATE':'المحافظة','CHOOSE':'اختر','CITY / AREA':'المنطقة','ADDRESS':'العنوان',
      'Street, building, floor, flat':'الشارع، العمارة، الدور، الشقة','NOTES (OPTIONAL)':'ملاحظات (اختياري)',
      'CASH ON DELIVERY':'الدفع عند الاستلام','Pay the courier when your order arrives.':'ادفع للمندوب عند استلام الطلب.',
      'INSTAPAY':'إنستاباي','Transfer the total, then send us the screenshot.':'حوّل المبلغ وأرسل لنا صورة التحويل.',
      'VISA / MASTERCARD':'فيزا / ماستركارد','SOON':'قريبًا','Card payment is coming soon.':'الدفع بالبطاقة سيكون متاحًا قريبًا.',
      'Send':'حوّل','on InstaPay to:':'على إنستاباي على:','COPY':'نسخ','COPIED':'تم النسخ',
      'After you place the order, send the transfer screenshot in the same WhatsApp chat.':'بعد تأكيد الطلب، أرسل صورة التحويل في محادثة واتساب نفسها.',
      "PLACE ORDER":'تأكيد الطلب','The order opens in WhatsApp so we can confirm it with you.':'سيتم فتح الطلب على واتساب لتأكيده معك.',
      'Choose a payment method.':'اختر طريقة الدفع.','Check your mobile number (11 digits, starts with 01).':'يجب أن يتكون رقم الموبايل من 11 رقمًا ويبدأ بـ 01.',"Fill in the empty boxes.":'يرجى استكمال البيانات المطلوبة.',
      "Pick a figure first, then come back to check out.":'اختر منتجًا أولًا، ثم أكمل طلبك.',"ORDER CONFIRMED!":'تم تأكيد طلبك!',
      'Pay the courier when your order arrives.':'ادفع للمندوب عند استلام الطلب.','SEND ON WHATSAPP':'إرسال عبر واتساب',
      'WhatsApp opened with your order. Press send there so we receive it. If it did not open, use the button below.':'تم فتح واتساب بتفاصيل طلبك، اضغط إرسال ليصلنا الطلب. إذا لم يفتح واتساب، استخدم الزر أدناه.',
      "Checkout · 3DIVORY":'إتمام الطلب · 3DIVORY',
      // shop extras: sold out, reviews, notify me, discount code, custom figure
      "SOLD OUT":'نفدت',"REVIEWS":'التقييمات',"No reviews yet. Be the first!":'لا توجد تقييمات بعد. كن أول من يقيّم هذا المنتج.',
      "WRITE A REVIEW":'اكتب تقييمك','RATING':'التقييم','NAME':'الاسم','CITY':'المدينة',"REVIEW":'رأيك',"SUBMIT REVIEW":'إرسال التقييم',
      "Thanks for your review!":'شكرًا على تقييمك!',"Pick a rating.":'اختر عدد النجوم.',"Could not send. Try again.":'حدثت مشكلة، يرجى المحاولة مرة أخرى.',
      "BACK SOON!":'يعود قريبًا',"Leave your WhatsApp number and we will message you when it is back.":'اترك رقم واتساب وسنبلغك فور توفر المنتج.',"NOTIFY ME":'أبلغني',
      "YOU'RE ON THE LIST!":'تم تسجيلك!','We will message you on WhatsApp when it is back.':'سنبلغك عبر واتساب فور توفره.',
      "DISCOUNT CODE":'كود الخصم',"APPLY":'تطبيق',
      "MAKE YOUR OWN":'تصميمك الخاص',"Make Your Own · 3DIVORY":'تصميمك الخاص · 3DIVORY',
      "COMING BACK SOON":'متوقف مؤقتًا','We are not taking custom design requests right now. Have a look at our ready-made figures in the meantime.':'لا نستقبل طلبات التصميم الخاص حاليًا، ويمكنك الاختيار من منتجاتنا الجاهزة حتى عودة الخدمة.',"GO TO THE SHOP":'تصفح المنتجات',"YOUR IDEA, PRINTED":'فكرتك مطبوعة بتقنية 3D',
      "Got a character in mind that is not in the shop? Send us a photo (even of yourself!).":'هل تبحث عن شخصية غير موجودة في المتجر؟ أرسل لنا صورتها، أو حتى صورتك الشخصية.',
      'Any character, any idea, even you. Order it on its own or with figures from the shop.':'أي شخصية أو فكرة، وحتى صورتك الشخصية. اطلبها منفردة أو مع منتجات من المتجر.',
      'Upload a photo and pick the size':'ارفع الصورة واختر المقاس','Add it to your cart and check out':'أضفه إلى العربة وأكمل الطلب','We reply on WhatsApp within 24 hours':'نرد عليك عبر واتساب خلال 24 ساعة',
      'Within 24 hours we tell you on WhatsApp if we can make it, and its price. You only pay for it once you agree.':'خلال 24 ساعة نبلغك عبر واتساب بإمكانية التنفيذ والسعر، ولا تدفع إلا بعد موافقتك.',
      'MAKE YOUR OWN':'تصميمك الخاص','PRICE IN 24H':'السعر خلال 24 ساعة','Remove':'حذف','WITH THE PRICE':'مع السعر',
      'We will check if we can make your custom figure and send you the price on WhatsApp within 24 hours.':'سنراجع تصميمك الخاص ونرسل لك سعره عبر واتساب خلال 24 ساعة.',
      'We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'سنراجع تصميمك الخاص ونرسل لك سعره عبر واتساب خلال 24 ساعة، ولا تدفع إلا بعد موافقتك.',
      'TOTAL is the shipping fee. We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'هذا الإجمالي يشمل رسوم الشحن فقط، وسيصلك سعر تصميمك الخاص عبر واتساب خلال 24 ساعة بعد المراجعة.',
      'TOTAL is for the shop figures and shipping. We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'هذا الإجمالي يشمل المنتجات والشحن، وسيصلك سعر تصميمك الخاص عبر واتساب خلال 24 ساعة، ولا تدفعه إلا بعد موافقتك.',
      'Write the character name.':'اكتب اسم الشخصية.','Your cart is full. Check out first, then add more.':'العربة ممتلئة. أكمل طلبك الحالي أولًا، ثم أضف منتجات أخرى.','ADDED TO YOUR CART!':'تمت الإضافة إلى العربة!',
      'SMALL · PAINTED':'صغير · ملون','MEDIUM · PAINTED':'وسط · ملون','LARGE · PAINTED':'كبير · ملون','SMALL · ONE COLOUR':'صغير · لون واحد','MEDIUM · ONE COLOUR':'وسط · لون واحد','LARGE · ONE COLOUR':'كبير · لون واحد',
      "We will check if your figure can be made and send you an update on WhatsApp within 24 hours.":'سنراجع طلبك ونرسل لك التفاصيل عبر واتساب خلال 24 ساعة.',
      "MAKE YOUR OWN":'تصميمك الخاص',
      'PHOTO (OPTIONAL)':'صورة (اختياري)',"▲ TAP TO UPLOAD A PHOTO":'▲ ارفع صورة','JPG / PNG':'JPG / PNG','TAP TO CHANGE THE PHOTO':'تغيير الصورة',
      "CHARACTER NAME":'اسم الشخصية','Goku, Spider-Man, me...':'مثال: جوكو، سبايدر مان','SIZE':'المقاس','FINISH':'التلوين',
      'SMALL · ~10 CM':'صغير · ~10 سم','MEDIUM · ~15 CM':'وسط · ~15 سم','LARGE · ~25 CM':'كبير · ~25 سم','FULLY PAINTED':'ملون بالكامل','ONE COLOUR (NOT PAINTED)':'لون واحد (بدون تلوين)',
      'YOUR WHATSAPP':'رقم واتساب',"Pose, colours, a gift...":'الوضعية، الألوان، هدية...','SEND REQUEST':'إرسال الطلب',
      "REQUEST SENT!":'تم استلام طلبك!',
      "That photo could not be opened. Try another one.":'تعذّر فتح الصورة، يرجى تجربة صورة أخرى.',"Could not send. Try again, or send it to us on WhatsApp.":'حدثت مشكلة أثناء الإرسال. يرجى المحاولة مرة أخرى أو الإرسال عبر واتساب.',
      'Shipping is added at checkout.':'تُضاف رسوم الشحن عند إتمام الطلب.','CONTINUE SHOPPING':'تابع التسوق','VIEW CART':'عرض العربة','ITEM':'منتج',
      'DETAILS':'التفاصيل',
      // page titles
      "The Collection · 3DIVORY":'منتجاتنا · 3DIVORY','3DIVORY · 3D Printed Figures in Egypt':'3DIVORY · مجسمات مطبوعة بتقنية 3D في مصر','Contact · 3DIVORY':'تواصل معنا · 3DIVORY','Policies · 3DIVORY':'السياسات · 3DIVORY'
    };
    const R=[
      [/^EGP ([\d,]+)$/,'$1 ج.م'],
      [/^(\d+) ITEMS?$/,m=>{const n=+m.split(' ')[0];return n===1?'منتج واحد':n===2?'منتجين':n+' منتجات'}],
      [/^\+(\d+) MORE$/,'+$1 أخرى'],
      [/^EGP ([\d,]+) \+ \?$/,'$1 ج.م + ؟'],
      [/^\+(\d+) (.+) IN YOUR CART$/,'+$1 $2 في العربة'],
      [/^([\d.,]+) CM$/,'$1 سم'],
      [/^([\d.,]+) G$/,'$1 جم'],
      [/^MAKE YOUR OWN · (.+)$/,m=>'تصميمك الخاص · '+(T[m.slice(16)]||m.slice(16))],
      [/^ORDER (3DV-[\d-]+)$/,'طلب رقم $1'],
      [/^Free shipping on orders over (.+)\.$/,'الشحن مجاني للطلبات فوق $1.'],
      [/^Account name: (.+)$/,'اسم الحساب: $1'],
      [/^COINS (\d+)$/,'عملات $1'],
      [/^(.+) 3D printed figure$/,'$1 مطبوع 3D'],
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
