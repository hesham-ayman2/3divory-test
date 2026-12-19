// Checkout: delivery details, payment method, order summary.
// Cash on delivery: the order is saved on the shop's server (/api/order) and a confirmation page is shown.
// InstaPay: WhatsApp opens straight away with the order, so the customer can send the transfer screenshot;
// the order is saved on the server too. If the server cannot save it, the order goes by WhatsApp as before.
{
  const root=document.getElementById('co');
  if(root&&window.CART){
    const {esc,egp,glyph,L,LANG,digits}=TDX;const T=(en,ar)=>LANG==='ar'?ar:en;
    const C=Object.assign({shipCairo:50,shipOther:50,freeOver:0,codFee:0,cod:true,instapay:true,card:false},(window.SITE&&SITE.checkout)||{});
    const WA=digits(SITE.contact&&SITE.contact.whatsapp);
    const GOV=[['Cairo','القاهرة',1],['Giza','الجيزة',1],['Alexandria','الإسكندرية'],['Qalyubia','القليوبية'],['Sharqia','الشرقية'],['Dakahlia','الدقهلية'],['Gharbia','الغربية'],['Monufia','المنوفية'],
      ['Beheira','البحيرة'],['Kafr El Sheikh','كفر الشيخ'],['Damietta','دمياط'],['Port Said','بورسعيد'],['Ismailia','الإسماعيلية'],['Suez','السويس'],['Faiyum','الفيوم'],['Beni Suef','بني سويف'],
      ['Minya','المنيا'],['Asyut','أسيوط'],['Sohag','سوهاج'],['Qena','قنا'],['Luxor','الأقصر'],['Aswan','أسوان'],['Red Sea','البحر الأحمر'],['New Valley','الوادي الجديد'],['Matrouh','مطروح'],
      ['North Sinai','شمال سيناء'],['South Sinai','جنوب سيناء']];
    const ICON={cod:['##########','#........#','#..####..#','#.#....#.#','#..####..#','#........#','##########'],
      instapay:['....##....','...####...','..##..##..','.##....##.','##..##..##','.##....##.','..##..##..','...####...','....##....'],
      card:['##########','##########','#........#','#.##..###.','#........#','##########']};
    const pic=(k,c)=>{const r=ICON[k];return `<svg viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges" aria-hidden="true">${r.map((row,y)=>[...row].map((ch,x)=>ch==='#'?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`:'').join('')).join('')}</svg>`};
    let state={name:'',phone:'',email:'',gov:'',area:'',address:'',notes:'',pay:C.cod?'cod':(C.instapay?'instapay':'')};
    try{Object.assign(state,JSON.parse(localStorage.getItem('3divory-buyer'))||{})}catch(e){}

    let promo=null,promoErr='';                        // a discount code: {code, pct}; the server checks it again when the order is saved
    const totals=()=>{const items=CART.items(),made=CART.made?CART.made():[];const sub=items.reduce((s,i)=>s+i.p.price*i.q,0);
      const g=GOV.find(x=>x[0]===state.gov);let ship=g&&(items.length||made.length)?(g[2]?+C.shipCairo:+C.shipOther):0;
      if(C.freeOver&&sub>=+C.freeOver)ship=0;const fee=state.pay==='cod'&&(items.length||made.length)?+C.codFee||0:0;
      const disc=promo?Math.round(sub*promo.pct/100):0;return {items,sub,ship,fee,disc,code:promo?promo.code:'',total:sub-disc+ship+fee,known:!!g,made}};

    const summary=()=>{const t=totals();return `<h2 class="x3s">YOUR ORDER</h2>
      <ul class="co-items">${t.items.map(i=>`<li><img src="${esc(i.p.thumb||i.p.img)}" alt=""><span><b>${esc(i.p.name)}</b><small>x ${i.q}</small></span><em>${egp(i.p.price*i.q)}</em></li>`).join('')}${t.made.map(m=>`<li class="made">${m.photo?`<img src="${m.photo}" alt="">`:'<i class="made-q">?</i>'}<span><b>${esc(m.character)}</b><small>MAKE YOUR OWN · ${esc(CART.madeLabel(m))}</small></span><em>PRICE IN 24H</em></li>`).join('')}</ul>
      ${t.made.length?'<p class="note-box made-box">'+(t.items.length?'TOTAL is for the shop figures and shipping. ':'TOTAL is the shipping fee. ')+'We will check your custom figure and send you its price on WhatsApp within 24 hours. You only pay for it once you agree.</p>':''}
      ${t.items.length?`<div class="dcode">${promo?`<p class="dcode-ok">✓ ${T('CODE','الكود')} ${esc(promo.code)}: ${promo.pct}% ${T('OFF','خصم')} <button class="key" type="button" data-unpromo>${T('REMOVE','حذف')}</button></p>`
        :`<label for="promoIn">DISCOUNT CODE</label><div class="dcode-row"><input id="promoIn" autocomplete="off" autocapitalize="characters" maxlength="20"><button class="key" type="button" data-promo>APPLY</button></div>${promoErr?`<p class="ferr">${esc(promoErr)}</p>`:''}`}</div>`:''}
      <dl class="co-sum">${t.items.length?`<div><dt>SUBTOTAL</dt><dd>${egp(t.sub)}</dd></div>`:''}
      ${t.disc?`<div class="disc"><dt>${T('DISCOUNT','الخصم')} (${esc(t.code)})</dt><dd>- <span>${egp(t.disc)}</span></dd></div>`:''}
      <div><dt>SHIPPING</dt><dd>${t.known?(t.ship?egp(t.ship):'FREE'):'PICK YOUR GOVERNORATE'}</dd></div>
      ${t.fee?`<div><dt>CASH ON DELIVERY FEE</dt><dd>${egp(t.fee)}</dd></div>`:''}
      <div class="tot"><dt>TOTAL</dt><dd>${t.items.length||t.known?egp(t.total)+(t.made.length?' + ?':''):'PRICE IN 24H'}</dd></div></dl>
      ${C.freeOver?`<p class="hint">Free shipping on orders over ${egp(C.freeOver)}.</p>`:''}`};

    const onlyMade=()=>!CART.items().length&&CART.made&&CART.made().length>0;
    const payBox=()=>{if(onlyMade()&&state.pay==='instapay')state.pay=C.cod?'cod':'';return `<div class="pays" role="radiogroup" aria-label="Payment method">
      ${C.cod?`<label class="pay${state.pay==='cod'?' on':''}"><input type="radio" name="pay" value="cod"${state.pay==='cod'?' checked':''}>${pic('cod','#3ddc84')}<b>CASH ON DELIVERY</b><small>Pay the courier when your order arrives.</small></label>`:''}
      ${C.instapay&&!onlyMade()?`<label class="pay${state.pay==='instapay'?' on':''}"><input type="radio" name="pay" value="instapay"${state.pay==='instapay'?' checked':''}>${pic('instapay','#ff3fa4')}<b>INSTAPAY</b><small>Transfer the total, then send us the screenshot.</small></label>`:''}
      <label class="pay${C.card?'':' soon'}${state.pay==='card'?' on':''}"><input type="radio" name="pay" value="card"${C.card?'':' disabled'}${state.pay==='card'?' checked':''}>${pic('card','#2ee6e6')}<b>VISA / MASTERCARD</b><small>${esc(L(C,'cardNote')||'Card payment is coming soon.')}</small>${C.card?'':'<i class="soon-tag">SOON</i>'}</label>
    </div>
    ${state.pay==='instapay'?`<div class="ipbox"><p>${T('Send','حوّل')} <b class="amt">${egp(totals().total)}</b> ${T('on InstaPay to:','على إنستاباي على:')}</p>
      ${C.instapayAddress?`<p class="cp"><span>${esc(C.instapayAddress)}</span><button class="key sm" type="button" data-copy="${esc(C.instapayAddress)}">COPY</button></p>`:''}
      ${C.instapayPhone?`<p class="cp"><span>${esc(C.instapayPhone)}</span><button class="key sm" type="button" data-copy="${esc(C.instapayPhone)}">COPY</button></p>`:''}
      ${C.instapayName?`<p class="hint">Account name: ${esc(C.instapayName)}</p>`:''}
      <p class="hint">After you place the order, send the transfer screenshot in the same WhatsApp chat.</p></div>`:''}`};

    const empty=()=>{root.innerHTML=`<h1 class="ph x3d">CHECKOUT</h1><div class="locked"><h2 class="x3s">YOUR CART IS EMPTY (FOR NOW)</h2><p>Pick a figure first, then come back to check out.</p><a class="btn" href="shop.html">START SHOPPING</a></div>`};
    const draw=()=>{
      if(!CART.items().length&&!(CART.made&&CART.made().length))return empty();
      const opt=GOV.map(g=>`<option value="${g[0]}"${state.gov===g[0]?' selected':''}>${LANG==='ar'?g[1]:g[0].toUpperCase()}</option>`).join('');
      root.innerHTML=`<h1 class="ph x3d">CHECKOUT</h1>
      <ol class="stages" aria-hidden="true"><li class="on"><i>1</i><span>DELIVERY</span></li><li class="on"><i>2</i><span>PAYMENT</span></li><li><i>3</i><span>DONE</span></li></ol>
      <div class="co">
        <form class="mform co-form" id="coForm" novalidate>
          <h2 class="co-h full"><i>1</i><span>DELIVERY DETAILS</span></h2>
          <label>FULL NAME<input name="name" autocomplete="name" required value="${esc(state.name)}"></label>
          <label>MOBILE NUMBER<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" required value="${esc(state.phone)}"></label>
          <label>GOVERNORATE<select name="gov" required><option value="">CHOOSE</option>${opt}</select></label>
          <label>CITY / AREA<input name="area" autocomplete="address-level2" required value="${esc(state.area)}"></label>
          <label class="full">ADDRESS<input name="address" autocomplete="street-address" placeholder="Street, building, floor, flat" required value="${esc(state.address)}"></label>
          <label class="full">NOTES (OPTIONAL)<textarea name="notes" rows="2">${esc(state.notes)}</textarea></label>
          <h2 class="co-h full"><i>2</i><span>PAYMENT METHOD</span></h2>
          <div class="full" id="payBox">${payBox()}</div>
          <p class="ferr full" id="coErr" role="alert"></p>
          <div class="full fbtn"><button class="btn paynow big" type="submit"><span>PLACE ORDER</span></button>
          <small class="hint" id="coHint">${state.pay==='instapay'?T('WhatsApp opens with your order so you can send the transfer screenshot.','سيتم فتح واتساب بتفاصيل طلبك لإرسال صورة التحويل.'):T('Pay the courier when your order arrives.','ادفع للمندوب عند استلام الطلب.')}</small></div>
        </form>
        <aside class="co-side panel" id="coSum">${summary()}</aside>
      </div>`;
    };
    const keep=()=>{try{const {pay,...b}=state;localStorage.setItem('3divory-buyer',JSON.stringify(b))}catch(e){}};
    root.addEventListener('input',e=>{const el=e.target;if(!el.name)return;
      if(el.name==='pay'){state.pay=el.value;document.getElementById('payBox').innerHTML=payBox();document.getElementById('coHint').textContent=state.pay==='instapay'?T('WhatsApp opens with your order so you can send the transfer screenshot.','سيتم فتح واتساب بتفاصيل طلبك لإرسال صورة التحويل.'):T('Pay the courier when your order arrives.','ادفع للمندوب عند استلام الطلب.')}else state[el.name]=el.value;
      if(el.name==='gov'||el.name==='pay')document.getElementById('coSum').innerHTML=summary();keep()});
    const sumNow=()=>{document.getElementById('coSum').innerHTML=summary()};
    const applyPromo=()=>{const inp=document.getElementById('promoIn');const c=(inp&&inp.value||'').trim().toUpperCase();if(!c)return;
      if(!window.TDXShop){promoErr=T('Codes are not available right now.','أكواد الخصم غير متاحة حاليًا.');return sumNow()}
      TDXShop.api.code(c).then(k=>{if(k&&k.pct>0){promo={code:k.code,pct:+k.pct};promoErr='';CART.say(T('CODE APPLIED!','تم تطبيق الكود!'))}else promoErr=T('This code is not valid.','هذا الكود غير صحيح أو منتهي الصلاحية.');sumNow()})};
    root.addEventListener('keydown',e=>{if(e.target.id==='promoIn'&&e.key==='Enter'){e.preventDefault();applyPromo()}});
    root.addEventListener('click',e=>{if(e.target.closest('[data-promo]'))return applyPromo();if(e.target.closest('[data-unpromo]')){promo=null;return sumNow()}});
    root.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;
      (navigator.clipboard?navigator.clipboard.writeText(b.dataset.copy):Promise.reject()).then(()=>CART.say('COPIED')).catch(()=>CART.say(b.dataset.copy))});
    root.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
      const ph=digits(state.phone);const bad=[];
      ['name','area','address','gov'].forEach(k=>{if(!String(state[k]||'').trim())bad.push(k)});
      if(!/^01[0125]\d{8}$/.test(ph))bad.push('phone');
      const em=String(state.email||'').trim();if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))bad.push('email');
      f.querySelectorAll('[name]').forEach(el=>el.toggleAttribute('aria-invalid',bad.includes(el.name)));
      if(!state.pay||(state.pay==='card'&&!C.card)){document.getElementById('coErr').textContent='Choose a payment method.';return}
      if(bad.length){document.getElementById('coErr').textContent=bad.includes('phone')?'Check your mobile number (11 digits, starts with 01).':bad.includes('email')?T('Check your email address.','تأكد من البريد الإلكتروني.'):'Fill in the empty boxes.';f.querySelector('[name='+bad[0]+']').focus();return}
      const t=totals(),d=new Date();
      // order numbers are 4 digits, picked at random. The server gives the real one; with no server, this browser picks one
      const localNo=()=>{let used=[];try{used=JSON.parse(localStorage.getItem('3divory-orders')||'[]').map(o=>o.no)}catch(err){}
        let n;do{n=String(1000+Math.floor(Math.random()*9000))}while(used.includes(n)&&used.length<8000);return n};
      const pay={cod:'Cash on delivery',instapay:'InstaPay',card:'Card'}[state.pay];
      const msg=no=>['NEW ORDER #'+no,'',...t.items.map(i=>`${i.q} x ${i.p.name}: ${egp(i.p.price*i.q)}`),...t.made.map(m=>`1 x MAKE YOUR OWN: ${m.character} (${CART.madeLabel(m)}): price in 24h`),'',
        'Subtotal: '+egp(t.sub),...(t.disc?[`Discount (${t.code}): -`+egp(t.disc)]:[]),'Shipping: '+(t.ship?egp(t.ship):'Free'),...(t.fee?['COD fee: '+egp(t.fee)]:[]),'TOTAL: '+egp(t.total),'',
        'Payment: '+pay,'Name: '+state.name.trim(),'Mobile: '+ph,'Address: '+[state.address,state.area,state.gov].map(s=>String(s).trim()).join(', '),...(state.notes.trim()?['Notes: '+state.notes.trim()]:[])].join('\n');
      const url=no=>WA?`https://wa.me/${WA}?text=${encodeURIComponent(msg(no)+(state.pay==='instapay'?'\n\n'+T('I will send the InstaPay transfer screenshot here.','سأرسل صورة تحويل إنستاباي هنا.'):''))}`:'';
      const buyer={name:state.name.trim(),phone:ph,email:em,gov:state.gov,area:state.area.trim(),address:state.address.trim(),notes:state.notes.trim()};
      const body=JSON.stringify({lang:LANG,pay:state.pay,code:t.code,items:t.items.map(i=>({id:i.p.id,q:i.q})),custom:t.made.map(m=>({character:m.character,size:m.size,finish:m.finish,notes:m.notes,photo:!!m.photo})),...buyer});
      const madeItems=t.made.map(m=>({id:'custom',name:`MAKE YOUR OWN: ${m.character} (${CART.madeLabel(m)})`,price:0,q:1,...(m.notes?{notes:String(m.notes).slice(0,400)}:{})}));
      // each custom figure also goes to the INBOX with its photo, marked with the order number
      const sendMade=no=>Promise.all(t.made.map(m=>window.TDXShop?TDXShop.api.custom({name:buyer.name,phone:buyer.phone,character:m.character,size:m.size,finish:m.finish,notes:m.notes,photo:m.photo||'',order:no}).catch(()=>{}):0));
      const remember=o=>{try{const h=JSON.parse(localStorage.getItem('3divory-orders')||'[]');h.unshift({no:o.no,date:d.toISOString(),total:o.total,pay:o.pay});localStorage.setItem('3divory-orders',JSON.stringify(h.slice(0,20)))}catch(err){}};
      const first=state.pay==='instapay'?'pending':'new';   // InstaPay waits for the owner to approve the transfer
      const local=no=>({no,date:d.toISOString(),status:first,history:[{status:first,date:d.toISOString()}],lang:LANG==='ar'?'ar':'en',pay:state.pay,...buyer,items:[...t.items.map(i=>({id:i.p.id,name:i.p.name,price:i.p.price,q:i.q})),...madeItems],sub:t.sub,disc:t.disc,code:t.code,ship:t.ship,fee:t.fee,total:t.total});
      const preview=(/\.github\.io$/.test(location.hostname) || (!!(window.claude && window.claude.use) && !/(^|\.)3divory\.com$/.test(location.hostname)));  // test copies (Claude preview, GitHub link) have no server: show the page anyway
      // test copies only: keep the whole order on this device, so the orders page has something to show
      const testOrder=o=>{pinging=testPing(o);try{const a=JSON.parse(localStorage.getItem('3divory-test-orders')||'[]');a.unshift(o);localStorage.setItem('3divory-test-orders',JSON.stringify(a.slice(0,200)));if(o.code){const k=JSON.parse(localStorage.getItem('3divory-codes-test')||'[]'),c=k.find(x=>x.code===o.code);if(c){c.uses=(+c.uses||0)+1;localStorage.setItem('3divory-codes-test',JSON.stringify(k))}}}catch(err){}return o};
      // the GitHub test link only: there is no server to send the phone notification, so the page sends it (to a test channel)
      let pinging=null;
      const testPing=o=>{if(!/\.github\.io$/.test(location.hostname))return null;const jobs=[];
        // Telegram: only when the owner connected a test bot on this phone's admin page (the key stays on this phone)
        try{const tg=JSON.parse(localStorage.getItem('3divory-tg-test')||'null');if(tg&&tg.token&&tg.chat&&window.TDXNotify)jobs.push(TDXNotify.send(tg.token,tg.chat,o,location.href.replace(/[^/]*$/,'orders.html?no='+o.no),true,true).catch(()=>{}))}catch(err){}
        jobs.push(ntfyPing(o));
        // the order (WITHOUT name, phone or address: that channel is public) also goes to a quiet test channel, so the admin app on any phone can pull it in
        const pub={no:o.no,date:o.date,status:o.status,history:o.history,pay:o.pay,gov:o.gov,items:o.items,sub:o.sub,disc:o.disc,code:o.code,ship:o.ship,fee:o.fee,total:o.total,name:'(test customer)',remote:true};
        try{jobs.push(fetch('https://ntfy.sh/',{method:'POST',keepalive:true,body:JSON.stringify({topic:'3divory-test-gd3o50iu-data',message:JSON.stringify(pub)})}).catch(()=>{}))}catch(err){}
        return Promise.all(jobs)};
      const ntfyPing=o=>{try{return fetch('https://ntfy.sh/',{method:'POST',keepalive:true,body:JSON.stringify({topic:'3divory-test-gd3o50iu',priority:4,tags:['package'],
        click:location.href.replace(/[^/]*$/,'orders.html?no='+o.no),title:`TEST · New order #${o.no} · EGP ${o.total}`+(o.status==='pending'?' · waiting for InstaPay':''),message:[(o.items||[]).map(i=>`${i.q} x ${i.name}`).join(', '),`${o.gov} · ${pay}`].join('\n')})}).catch(()=>{})}catch(err){}};
      const save=()=>fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body,keepalive:true})
        .then(r=>r.ok?r.json():Promise.reject(r.status)).then(r=>r.order);

      if(state.pay==='instapay'){                       // straight to WhatsApp to send the transfer screenshot
        const w=WA?window.open('about:blank','_blank'):null; // open it now (phones block it later), point it at WhatsApp once we have the number
        const btn=f.querySelector('[type=submit]');btn.disabled=true;
        save().then(o=>o.no).catch(()=>{const no=localNo();if(preview)testOrder(local(no));return no})
        .then(no=>Promise.race([pinging||0,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>no))   // test link: let the notification go out before WhatsApp takes over
        .then(no=>{sendMade(no);
        if(w){try{w.opener=null;w.location.href=url(no)}catch(err){}}
        remember(local(no));CART.clear();
        root.innerHTML=`<div class="done-box"><p class="stage-clear x3d">ORDER CONFIRMED!</p>
          <h1 class="x3s">ORDER #${esc(no)}</h1>
          <p>${T('Thank you','شكرًا لك يا')} ${esc(buyer.name)}! ${T('Your order total is','إجمالي طلبك')} <b>${egp(t.total)}</b>.</p>
          <p>${T('Send','حوّل')} <b>${egp(t.total)}</b> ${T('on InstaPay to','على إنستاباي على')} <b>${esc(C.instapayAddress||C.instapayPhone)}</b>${T(', then send the screenshot on WhatsApp.','، ثم أرسل صورة التحويل عبر واتساب.')}</p>
          <p>⏳ ${T('Your order is <b>pending</b> until we confirm your transfer, then we start preparing it.','طلبك <b>في انتظار</b> تأكيد التحويل، وسنبدأ تجهيزه فور التأكيد.')}</p>
          <p class="hint">${T('WhatsApp opened with your order. Send the transfer screenshot there. If it did not open, use the button below.','تم فتح واتساب بتفاصيل طلبك. أرسل صورة التحويل هناك، وإذا لم يفتح واتساب اضغط على الزر أدناه.')}</p>
          <div class="fbtn">${url(no)?`<a class="btn" href="${url(no)}" target="_blank" rel="noopener">${T('SEND ON WHATSAPP','إرسال عبر واتساب')}</a>`:''}<a class="key" href="shop.html">${T('BACK TO SHOP','العودة إلى المتجر')}</a></div></div>`;
        window.scrollTo(0,0)});return;
      }

      // cash on delivery: save it, then show the confirmation page
      const btn=f.querySelector('[type=submit]');btn.disabled=true;btn.querySelector('span').textContent=T('PLACING ORDER...','جاري التأكيد...');
      save().catch(e=>preview?testOrder(local(localNo())):Promise.reject(e)).then(o=>{sendMade(o.no);remember(o);CART.clear();confirmed(o)})
        .catch(()=>{                                     // no server: send it on WhatsApp as before
          btn.disabled=false;btn.querySelector('span').textContent=T('PLACE ORDER','تأكيد الطلب');
          const no=localNo();sendMade(no);
          if(url(no))window.open(url(no),'_blank','noopener');
          remember(local(no));CART.clear();
          root.innerHTML=`<div class="done-box"><p class="stage-clear x3d">ORDER CONFIRMED!</p><h1 class="x3s">ORDER #${esc(no)}</h1>
            <p>${T('Thank you','شكرًا لك يا')} ${esc(buyer.name)}! ${T('Your order total is','إجمالي طلبك')} <b>${egp(t.total)}</b>.</p>
            <p class="hint">${T('WhatsApp opened with your order. Press send there so we receive it. If it did not open, use the button below.','تم فتح واتساب بتفاصيل طلبك. اضغط إرسال ليصلنا الطلب، وإذا لم يفتح واتساب اضغط على الزر أدناه.')}</p>
            <div class="fbtn">${url(no)?`<a class="btn" href="${url(no)}" target="_blank" rel="noopener">${T('SEND ON WHATSAPP','إرسال عبر واتساب')}</a>`:''}<a class="key" href="shop.html">${T('BACK TO SHOP','العودة إلى المتجر')}</a></div></div>`;
          window.scrollTo(0,0)});
    });

    // the "order confirmed" page for cash on delivery
    function confirmed(o){
      const g=GOV.find(x=>x[0]===o.gov),gov=g?(LANG==='ar'?g[1]:g[0]):o.gov;
      const row=(k,v)=>v?`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`:'';
      root.innerHTML=`<div class="ok-box">
        <ol class="stages" aria-hidden="true"><li class="on"><i>1</i><span>${T('DELIVERY','التوصيل')}</span></li><li class="on"><i>2</i><span>${T('PAYMENT','الدفع')}</span></li><li class="on"><i>3</i><span>${T('DONE','تم')}</span></li></ol>
        <p class="stage-clear x3d">${T('ORDER CONFIRMED!','تم تأكيد طلبك!')}</p>
        <p class="ok-thanks">${T('Thank you for ordering with us','شكرًا لطلبك')}, <b>${esc(o.name)}</b>! 🎉<br>${T(`Your order is confirmed. Delivery usually takes ${C.dMin||4} to ${C.dMax||9} days, and you pay the courier when it arrives.`,`التوصيل خلال ${C.dMin||4} إلى ${C.dMax||9} أيام، والدفع للمندوب عند الاستلام.`)}</p>
        <div class="ok-no"><small>${T('ORDER NUMBER','رقم الطلب')}</small><b>#${esc(o.no)}</b><small>${T('Keep this number to ask about your order.','احتفظ بهذا الرقم لمتابعة طلبك.')}</small></div>
        ${o.email?`<p class="hint">${T('A confirmation email is on its way to','أرسلنا رسالة تأكيد إلى')} <b>${esc(o.email)}</b>.</p>`:''}
        <div class="ok-grid">
          <section class="panel"><h2 class="x3s">${T('YOUR ORDER','طلبك')}</h2>
            <ul class="co-items">${o.items.map(i=>{const p=(SITE.products||[]).find(x=>x.id===String(i.id).split('~')[0])||{};return `<li>${i.id==='custom'?'<i class="made-q">?</i>':`<img src="${esc(p.thumb||p.img||'')}" alt="">`}<span><b>${esc(i.name)}</b><small>x ${i.q}</small></span><em>${i.id==='custom'?T('PRICE IN 24H','السعر خلال 24 ساعة'):egp(i.price*i.q)}</em></li>`}).join('')}</ul>
            ${o.items.some(i=>i.id==='custom')?`<p class="note-box made-box">${T('We will check your custom figure and send you its price on WhatsApp within 24 hours.','سنرسل لك سعر تصميمك الخاص عبر واتساب خلال 24 ساعة.')}</p>`:''}
            <dl class="co-sum"><div><dt>${T('SUBTOTAL','المجموع')}</dt><dd>${egp(o.sub)}</dd></div>
              ${o.disc?`<div class="disc"><dt>${T('DISCOUNT','الخصم')} (${esc(o.code||'')})</dt><dd>- <span>${egp(o.disc)}</span></dd></div>`:''}
              <div><dt>${T('SHIPPING','الشحن')}</dt><dd>${o.ship?egp(o.ship):T('FREE','مجاني')}</dd></div>
              ${o.fee?`<div><dt>${T('CASH ON DELIVERY FEE','رسوم الدفع عند الاستلام')}</dt><dd>${egp(o.fee)}</dd></div>`:''}
              <div class="tot"><dt>${T('TOTAL','الإجمالي')}</dt><dd>${o.items.some(i=>i.id!=='custom')||o.ship?egp(o.total)+(o.items.some(i=>i.id==='custom')?' + ?':''):T('PRICE IN 24H','السعر خلال 24 ساعة')}</dd></div></dl></section>
          <section class="panel"><h2 class="x3s">${T('DELIVER TO','التوصيل إلى')}</h2>
            <dl class="ok-to">${row(T('NAME','الاسم'),o.name)}${row(T('MOBILE','الموبايل'),o.phone)}${row(T('EMAIL','البريد الإلكتروني'),o.email)}${row(T('ADDRESS','العنوان'),o.address)}${row(T('AREA','المنطقة'),o.area)}${row(T('GOVERNORATE','المحافظة'),gov)}${row(T('NOTES','ملاحظات'),o.notes)}
              ${row(T('PAYMENT','الدفع'),T('Cash on delivery','الدفع عند الاستلام'))}</dl></section>
        </div>
        <div class="fbtn"><a class="btn" href="shop.html">${T('BACK TO SHOP','العودة إلى المتجر')}</a>${WA?`<a class="key" href="https://wa.me/${WA}" target="_blank" rel="noopener">${T('QUESTIONS? WHATSAPP','لديك استفسار؟ واتساب')}</a>`:''}</div>
      </div>`;
      window.scrollTo(0,0);
    }
    draw();
  }
}
