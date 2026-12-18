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
      
      'PRESS START':'ابدأ',"YOUR CART":'عربة التسوق',"YOUR CART IS EMPTY (FOR NOW)":'عربة التسوق لسه فاضية','TOTAL':'الإجمالي',"CHECKOUT":'إتمام الطلب',
      "Your cart is saved in this browser.":'عربتك محفوظة على الجهاز ده.','CHECKOUT IS COMING IN THE NEXT LEVEL':'إتمام الطلب هيكون متاح قريب',
      "Open cart":'افتح العربة',"Cart":'العربة',"Close cart":'اقفل العربة','One less':'قلّل الكمية','One more':'زوّد الكمية',
      // shop
      "THE COLLECTION":'منتجاتنا',"Real 3D printed figures. Find your fave and add it to the cart.":'مجسمات مطبوعة 3D بجودة عالية. اختار اللي يعجبك وضيفه للعربة.',
      'ALL':'الكل','HEROES':'أبطال','CARTOONS':'كرتون','GAME CHARACTERS':'ألعاب فيديو','ANIME':'أنمي','DECOR & MORE':'ديكور',
      "HOT":'الأكثر طلبًا','NEW':'جديد','BEST SELLER':'الأكثر مبيعًا','SALE':'خصم','LIMITED':'كمية محدودة',"SET":'طقم',"ADD TO CART":'أضف للعربة',"ADDED!":'اتضاف!',
      'SPEED UP!':'أسرع!','LEVEL UP!':'ليفل أب!','CHECKMATE!':'كش ملك!',
      'Prices shown are samples until the real price list is added.':'الأسعار دي مبدئية.',
      
      
      
      
      
      
      // contact
      "Questions about a figure, an order or delivery? We are here. Follow us, call us or drop us a message.":'عندك سؤال عن منتج أو طلب أو توصيل؟ إحنا موجودين. تابعنا أو كلّمنا أو ابعتلنا رسالة.',"Questions about a figure, an order or delivery? Follow us or message us on WhatsApp.":'عندك سؤال عن منتج أو طلب أو توصيل؟ تابعنا أو كلّمنا على واتساب.',"Follow us or message us on WhatsApp.":'تابعنا أو كلّمنا على واتساب.','WHATSAPP NUMBER':'رقم الواتساب',
      'WORLD 1-1':'العالم 1-1','FOLLOW US':'تابعنا','FOLLOW US!':'تابعنا!','REPLAY':'إعادة','PLAYER INFO':'بيانات التواصل',
      'PHONE':'التليفون','EMAIL':'الإيميل','LOCATION':'العنوان','OPEN HOURS':'مواعيد العمل','Cairo, Egypt':'القاهرة، مصر',
      'Sat to Thu':'من السبت للخميس','12 PM to 10 PM':'من 12 ظهرًا لـ 10 مساءً',"DROP US A MESSAGE":'ابعتلنا رسالة',
      "Hey! Tell us what you need and we will get back to you fast.":'قولّنا محتاج إيه، وهنرد عليك في أسرع وقت.',
      'YOUR NAME':'اسمك','PHONE OR EMAIL':'التليفون أو الإيميل','ABOUT':'بخصوص','MESSAGE':'الرسالة',
      'A figure in the shop':'منتج من المتجر','My order':'طلبي','Delivery':'التوصيل','Return or a problem':'مرتجع أو مشكلة','Something else':'استفسار تاني',
      'SEND ON WHATSAPP':'ابعت على واتساب','SEND BY EMAIL':'ابعت بالإيميل',"ALMOST THERE! Fill in the empty boxes.":'من فضلك كمّل البيانات المطلوبة.',
      'Follow us on social media':'تابعنا على السوشيال ميديا','Make the player jump':'خلي اللاعب ينط',
      // policies
      'The rules of the game. Everything you need to know before and after you order.':'كل اللي محتاج تعرفه قبل الطلب وبعده.',
      'TEMPLATE: replace the text in [brackets] with the real details.':'نموذج: غيّر الكلام اللي بين [الأقواس] بالبيانات الحقيقية.',
      'SHIPPING & DELIVERY':'الشحن والتوصيل','RETURNS & EXCHANGES':'الاسترجاع والاستبدال','PAYMENT':'الدفع','ORDERS & PRINTING':'الطلبات والطباعة','PRIVACY':'الخصوصية',
      'Orders are shipped within [X] working days after confirmation.':'الطلبات بتتشحن خلال [X] أيام عمل بعد التأكيد.',
      'Delivery inside [Cairo and Giza] takes [X to X] days. Other governorates take [X to X] days.':'التوصيل جوه [القاهرة والجيزة] بياخد من [X لـ X] أيام. باقي المحافظات من [X لـ X] أيام.',
      'Shipping fee: [EGP XX]. Free shipping on orders over [EGP XXXX].':'مصاريف الشحن: [XX ج.م]. الشحن مجاني للطلبات فوق [XXXX ج.م].',
      'If your figure arrives damaged, contact us within [X] days of delivery with clear photos.':'لو المنتج وصلك فيه كسر، كلمنا خلال [X] أيام من الاستلام وابعت صور واضحة.',
      'We will [replace the figure / refund the price] after checking the photos.':'هن[بدل المنتج / نرجعلك فلوسك] بعد مراجعة الصور.',
      'Returns are not accepted for [reason, for example: figures that were used or changed].':'مش بنقبل استرجاع في حالة [السبب، مثلاً: منتج اتستخدم أو اتعدل].',
      'We accept [cash on delivery, InstaPay, mobile wallets, cards].':'بنقبل [الدفع عند الاستلام، إنستاباي، المحافظ الإلكترونية، الكروت].',
      'Orders are confirmed by [phone / WhatsApp] before shipping.':'بنأكد الطلب [بالتليفون / على واتساب] قبل الشحن.',
      '[Add any deposit rules here.]':'[اكتب هنا لو في عربون أو شروط دفع مقدم.]',
      'Figures are 3D printed. Printing takes about [X] days.':'منتجاتنا مطبوعة 3D. الطباعة بتاخد حوالي [X] أيام.',
      'Colours and finish can look a little different from the photos because of screen settings.':'الألوان والتشطيب ممكن يبانوا مختلفين شوية عن الصور حسب إعدادات الشاشة.',
      'Sizes: [add the size of each figure or the size options here].':'المقاسات: [اكتب هنا مقاس كل منتج أو المقاسات المتاحة].',
      'We use your name, phone number and address only to process and deliver your order.':'بنستخدم اسمك ورقم تليفونك وعنوانك بس عشان نجهز طلبك ونوصله.',
      'We do not share your details with anyone except the delivery company.':'مش بنشارك بياناتك مع حد غير شركة الشحن.',
      'To ask us to delete your details, contact us at [email or phone].':'لو عايز نمسح بياناتك، كلمنا على [الإيميل أو التليفون].',
      'LAST UPDATED: [DD / MM / 2026]':'آخر تحديث: [DD / MM / 2026]',
      // product page
      'HEIGHT':'الطول','WIDTH':'العرض','DEPTH':'العمق','MATERIAL':'الخامة','WEIGHT':'الوزن','CATEGORY':'القسم',"YOU MAY ALSO LIKE":'ممكن يعجبك كمان',
      "FIGURE NOT FOUND":'المنتج مش موجود','This figure is not in the shop.':'المنتج ده مش موجود في المتجر.',
      "BACK TO SHOP":'ارجع للمتجر','GAME OVER: 404':'جيم أوفر: 404',"This page does not exist. Press start to go back to the shop.":'الصفحة دي مش موجودة. ارجع للمتجر وكمّل تسوقك.',"NO FIGURES HERE YET":'لسه مفيش منتجات في القسم ده','SALE':'خصم',"LIMITED":'كمية محدودة',
      // checkout
      'BUY IT NOW':'اطلب الآن',"YOUR ORDER":'طلبك','SUBTOTAL':'المجموع','SHIPPING':'الشحن','FREE':'مجاني','PICK YOUR GOVERNORATE':'اختار المحافظة',
      'CASH ON DELIVERY FEE':'رسوم الدفع عند الاستلام','DELIVERY':'التوصيل','PAYMENT':'الدفع','DONE':'تم',
      '1 · DELIVERY':'1 · التوصيل','2 · PAYMENT':'2 · الدفع','3 · DONE':'3 · تم','STAGE 1: DELIVERY':'1. بيانات التوصيل','STAGE 2: PAYMENT':'2. طريقة الدفع','DELIVERY DETAILS':'بيانات التوصيل','PAYMENT METHOD':'طريقة الدفع',
      'FULL NAME':'الاسم بالكامل','MOBILE NUMBER':'رقم الموبايل','EMAIL (OPTIONAL)':'الإيميل (اختياري)','GOVERNORATE':'المحافظة','CHOOSE':'اختار','CITY / AREA':'المنطقة','ADDRESS':'العنوان',
      'Street, building, floor, flat':'الشارع، العمارة، الدور، الشقة','NOTES (OPTIONAL)':'ملاحظات (اختياري)',
      'CASH ON DELIVERY':'الدفع عند الاستلام','Pay the courier when your order arrives.':'ادفع للمندوب وقت استلام الطلب.',
      'INSTAPAY':'إنستاباي','Transfer the total, then send us the screenshot.':'حوّل المبلغ وابعتلنا صورة التحويل.',
      'VISA / MASTERCARD':'فيزا / ماستركارد','SOON':'قريباً','Card payment is coming soon.':'الدفع بالكارت هيكون متاح قريب.',
      'Send':'حوّل','on InstaPay to:':'على إنستاباي على:','COPY':'نسخ','COPIED':'تم النسخ',
      'After you place the order, send the transfer screenshot in the same WhatsApp chat.':'بعد تأكيد الطلب، ابعت صورة التحويل في نفس محادثة الواتساب.',
      "PLACE ORDER":'تأكيد الطلب','The order opens in WhatsApp so we can confirm it with you.':'الطلب هيتفتح على واتساب عشان نأكده معاك.',
      'Choose a payment method.':'اختار طريقة الدفع.','Check your mobile number (11 digits, starts with 01).':'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.',"Fill in the empty boxes.":'من فضلك كمّل البيانات المطلوبة.',
      "Pick a figure first, then come back to check out.":'اختار منتج الأول، وبعدها كمّل طلبك.',"ORDER CONFIRMED!":'تم تأكيد طلبك!',
      'Pay the courier when your order arrives.':'ادفع للمندوب وقت استلام الطلب.','SEND ON WHATSAPP':'ابعت على واتساب',
      'WhatsApp opened with your order. Press send there so we receive it. If it did not open, use the button below.':'فتحنالك واتساب بتفاصيل طلبك، اضغط إرسال عشان يوصلنا. ولو ماتفتحش، استخدم الزرار اللي تحت.',
      "Checkout · 3DIVORY":'إتمام الطلب · 3DIVORY',
      // shop extras: sold out, reviews, notify me, discount code, custom figure
      "SOLD OUT":'نفدت',"REVIEWS":'التقييمات',"No reviews yet. Be the first!":'لسه مفيش تقييمات، خليك أول واحد يقيّم المنتج ده.',
      "WRITE A REVIEW":'اكتب تقييمك','RATING':'التقييم','NAME':'الاسم','CITY':'المدينة',"REVIEW":'رأيك',"SUBMIT REVIEW":'ابعت التقييم',
      "Thanks for your review!":'شكرًا على تقييمك!',"Pick a rating.":'اختار عدد النجوم.',"Could not send. Try again.":'حصلت مشكلة، جرّب تاني.',
      "BACK SOON!":'هيرجع قريب',"Leave your WhatsApp number and we will message you when it is back.":'سيب رقم الواتساب بتاعك وهنبلغك أول ما المنتج يرجع.',"NOTIFY ME":'بلّغني',
      "YOU'RE ON THE LIST!":'تم تسجيلك!','We will message you on WhatsApp when it is back.':'هنبلغك على واتساب أول ما يرجع.',
      "DISCOUNT CODE":'كود الخصم',"APPLY":'تفعيل',
      "MAKE YOUR OWN":'تصميمك الخاص',"Make Your Own · 3DIVORY":'تصميمك الخاص · 3DIVORY',
      "COMING BACK SOON":'متوقف مؤقتًا','We are not taking custom design requests right now. Have a look at our ready-made figures in the meantime.':'حاليًا مش بنستقبل طلبات تصميم خاص، وتقدر تختار من منتجاتنا الجاهزة لحد ما الخدمة ترجع.',"GO TO THE SHOP":'تصفح المنتجات',"YOUR IDEA, PRINTED":'فكرتك، مطبوعة 3D',
      "Got a character in mind that is not in the shop? Send us a photo (even of yourself!).":'في دماغك شخصية مش موجودة في المتجر؟ ابعتلنا صورتها، ولو حتى صورتك إنت!',
      'Any character, any idea, even you. Order it on its own or with figures from the shop.':'أي شخصية، أي فكرة، حتى إنت. اطلبها لوحدها أو مع منتجات من المتجر.',
      'Upload a photo and pick the size':'ارفع الصورة واختار المقاس','Add it to your cart and check out':'ضيفه للعربة وكمّل الطلب','We reply on WhatsApp within 24 hours':'هنرد عليك على واتساب خلال 24 ساعة',
      'Within 24 hours we tell you on WhatsApp if we can make it, and its price. You only pay for it once you agree.':'خلال 24 ساعة هنبلغك على واتساب لو نقدر ننفذه وبسعره، ومش هتدفع غير بعد موافقتك.',
      'MAKE YOUR OWN':'تصميمك الخاص','PRICE IN 24H':'السعر خلال 24 ساعة','Remove':'حذف','WITH THE PRICE':'مع السعر',
      'We will check if we can make your custom figure and send you the price on WhatsApp within 24 hours.':'هنراجع تصميمك الخاص ونبعتلك سعره على واتساب خلال 24 ساعة.',
      'We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'هنراجع تصميمك الخاص ونبعتلك سعره على واتساب خلال 24 ساعة، ومش هتدفع غير بعد موافقتك.',
      'TOTAL is the shipping fee. We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'الإجمالي ده مصاريف الشحن بس، وسعر تصميمك الخاص هيوصلك على واتساب خلال 24 ساعة بعد المراجعة.',
      'TOTAL is for the shop figures and shipping. We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.':'الإجمالي ده للمنتجات والشحن، وسعر تصميمك الخاص هيوصلك على واتساب خلال 24 ساعة، ومش هتدفعه غير بعد موافقتك.',
      'Write the character name.':'اكتب اسم الشخصية.','Your cart is full. Check out first, then add more.':'العربة اتملت. كمّل طلبك الأول، وبعدها تقدر تضيف تاني.','ADDED TO YOUR CART!':'اتضاف للعربة!',
      'SMALL · PAINTED':'صغير · ملون','MEDIUM · PAINTED':'وسط · ملون','LARGE · PAINTED':'كبير · ملون','SMALL · ONE COLOUR':'صغير · لون واحد','MEDIUM · ONE COLOUR':'وسط · لون واحد','LARGE · ONE COLOUR':'كبير · لون واحد',
      "We will check if your figure can be made and send you an update on WhatsApp within 24 hours.":'هنراجع طلبك ونبعتلك التفاصيل على واتساب خلال 24 ساعة.',
      "MAKE YOUR OWN":'تصميمك الخاص',
      'PHOTO (OPTIONAL)':'صورة (اختياري)',"▲ TAP TO UPLOAD A PHOTO":'▲ ارفع صورة','JPG / PNG':'JPG / PNG','TAP TO CHANGE THE PHOTO':'غيّر الصورة',
      "CHARACTER NAME":'اسم الشخصية','Goku, Spider-Man, me...':'مثال: جوكو، سبايدر مان','SIZE':'المقاس','FINISH':'التلوين',
      'SMALL · ~10 CM':'صغير · ~10 سم','MEDIUM · ~15 CM':'وسط · ~15 سم','LARGE · ~25 CM':'كبير · ~25 سم','FULLY PAINTED':'ملون بالكامل','ONE COLOUR (NOT PAINTED)':'لون واحد (بدون تلوين)',
      'YOUR WHATSAPP':'رقم الواتساب',"Pose, colours, a gift...":'الوضعية، الألوان، هدية لحد...','SEND REQUEST':'ابعت الطلب',
      "REQUEST SENT!":'طلبك وصلنا!',
      "That photo could not be opened. Try another one.":'الصورة دي مش بتفتح، جرّب صورة تانية.',"Could not send. Try again, or send it to us on WhatsApp.":'حصلت مشكلة في الإرسال. جرّب تاني أو ابعتهولنا على واتساب.',
      'Shipping is added at checkout.':'مصاريف الشحن بتتحسب في خطوة إتمام الطلب.','CONTINUE SHOPPING':'تابع التسوق','VIEW CART':'عرض العربة','ITEM':'منتج',
      'DETAILS':'التفاصيل',
      // page titles
      "The Collection · 3DIVORY":'منتجاتنا · 3DIVORY','Contact · 3DIVORY':'تواصل معنا · 3DIVORY','Policies · 3DIVORY':'السياسات · 3DIVORY'
    };
    const R=[
      [/^EGP ([\d,]+)$/,'$1 ج.م'],
      [/^(\d+) ITEMS?$/,m=>{const n=+m.split(' ')[0];return n===1?'منتج واحد':n===2?'منتجين':n+' منتجات'}],
      [/^\+(\d+) MORE$/,'+$1 كمان'],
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
