{
  const pal={S:'#f2c9a0',T:'#c68b5e',R:'#ff3b3b',B:'#2f6bff',Y:'#ffd23f',K:'#1b0c3a',C:'#2ee6e6',V:'#7b2ff7',G:'#3ddc84',P:'#ff3fa4',W:'#ffffff',L:'#aef3ff',O:'#ff8a1f',A:'#b8b8d8',D:'#6c6c96',E:'#ff8a1f'};
  const px=rows=>rows.map((r,y)=>[...r].map((c,x)=>pal[c]?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`:'').join('')).join('');
  const ufoPx=['......LLLL.......','.....LVVVVL......','.....LOOOOL......','.....LSSSSL......','...PPPPPPPPPPP...','PPPPPYPPYPPYPPPPP','PPPPPPPPPPPPPPPPP','.VVVVVVVVVVVVVVV.','..VVVVVVVVVVVVV..','...YY.......YY...','...YY.......YY...'];

  const {glyph,themeVars,esc,egp,L,card,CATS,style,off,rank,priceHtml,LANG}=TDX;
  const SITE=TDX.load(); window.SITE=SITE;
  // Make Your Own switched off from the admin page: hide its links, drop custom items from the cart, close the page
  if(SITE.customOn===false){
    document.documentElement.classList.add('no-custom');
    try{localStorage.removeItem('3divory-made')}catch(e){}
    const cm=document.querySelector('main.custom');
    if(cm)cm.innerHTML='<h1 class="ph x3d">MAKE YOUR OWN</h1><div class="panel custom-off"><h2 class="x3s">COMING BACK SOON</h2><p>We are not taking custom design requests right now. Have a look at our ready-made figures in the meantime.</p><a class="btn" href="shop.html"><span>GO TO THE SHOP</span></a></div>';
  }
  const items=SITE.products.filter(p=>!p.hidden);
  const byId=Object.fromEntries(SITE.products.concat(TDXCat.opts(SITE.products,TDX.LANG)).map(i=>[i.id,i]));
  const $=id=>document.getElementById(id);
  const setText=(id,v)=>{const e=$(id);if(e&&v!=null&&v!=='')e.textContent=v};

  // ufo on the home page
  const u=$('ufo'); if(u) u.innerHTML=px(ufoPx);

  // home texts from the data
  if(SITE.home){setText('hWelcome',SITE.home.welcome);setText('hTag',SITE.home.tagline);setText('hSub',SITE.home.sub);setText('hStart',L(SITE.home,'start'))}

  // shop grid + filters
  const grid=$('grid');
  const ranked=items.map((p,i)=>[p,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(x=>x[0]);   // new, best sellers and discounts first
  const draw=cat=>{const list=ranked.filter(i=>cat==='all'||i.cat===cat);
    grid.innerHTML=list.length?list.map(p=>card(p)).join(''):'<p class="note">NO FIGURES HERE YET</p>'};
  if(grid){
    if(SITE.shop){setText('shopLead',L(SITE.shop,'lead'));setText('shopNote',L(SITE.shop,'note'))}
    const f=$('filters'); let cat=location.hash.slice(1); if(!CATS.some(c=>c[0]===cat)) cat='all';
    const set=c=>{cat=c;f.querySelectorAll('.key').forEach(b=>b.classList.toggle('on',b.dataset.cat===c));draw(c)};
    f.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){set(b.dataset.cat);history.replaceState(null,'',b.dataset.cat==='all'?location.pathname:'#'+b.dataset.cat)}});
    set(cat);
  }

  // ---------- promotions: new drops, best sellers and discounts, a little advert inside the site ----------
  const fillP=s=>String(s||'').replace(/\{dmin\}/g,(SITE.checkout||{}).dMin??4).replace(/\{dmax\}/g,(SITE.checkout||{}).dMax??9).replace(/\{cairo\}/g,(SITE.checkout||{}).shipCairo??'').replace(/\{other\}/g,(SITE.checkout||{}).shipOther??'').replace(/\{phone\}/g,(SITE.contact||{}).phone||'');
  const AR=LANG==='ar';
  const dropId=SITE.home&&SITE.home.drop&&SITE.home.drop.on!==false&&SITE.home.drop.id;   // the newest drop leads the strip
  const promo=ranked.filter(p=>!p.soldOut&&rank(p)<4).sort((a,b)=>(b.id===dropId)-(a.id===dropId)).slice(0,6);
  const kick=p=>p.badge==='NEW'?(AR?'وصل جديد!':'NEW DROP!'):(p.badge==='BEST SELLER'||p.badge==='HOT')?(AR?'الأكثر مبيعًا':'BEST SELLER'):off(p)?(AR?`خصم ${off(p)}%`:`${off(p)}% OFF`):p.badge==='LIMITED'?(AR?'كمية محدودة':'LIMITED'):(AR?'عرض خاص':'SPECIAL');
  const pLink=p=>'product.html?id='+encodeURIComponent(p.id);
  const filt=$('filters');
  if(grid&&filt&&promo.length){
    const ticker=promo.map(p=>`<span>★ ${esc(kick(p))} <b>${esc(p.name)}</b></span>`).join('')+`<span>★ ${AR?fillP('التوصيل خلال {dmin} إلى {dmax} أيام'):fillP('DELIVERY IN {dmin} TO {dmax} DAYS')}</span>`;
    // a simple 3D motif behind each figure, chosen from what the figure is
    const web=(()=>{let d='';const n=8,c=65;for(let i=0;i<n;i++){const t=i/n*2*Math.PI;d+=`M${c} ${c}L${(c+62*Math.cos(t)).toFixed(1)} ${(c+62*Math.sin(t)).toFixed(1)}`}
      for(const r of [16,30,44,58]){for(let i=0;i<n;i++){const t1=i/n*2*Math.PI,t2=(i+1)/n*2*Math.PI,tm=(t1+t2)/2,rm=r*.82;
        d+=`${i?'':'M'+(c+r*Math.cos(t1)).toFixed(1)+' '+(c+r*Math.sin(t1)).toFixed(1)}Q${(c+rm*Math.cos(tm)).toFixed(1)} ${(c+rm*Math.sin(tm)).toFixed(1)} ${(c+r*Math.cos(t2)).toFixed(1)} ${(c+r*Math.sin(t2)).toFixed(1)}`}}
      return `<svg viewBox="0 0 130 130"><path d="${d}"/></svg>`})();
    const bat=`<svg class="bs" viewBox="0 0 130 130"><ellipse class="bs-l" cx="65" cy="65" rx="60" ry="40"/><path class="bs-c" d="M65 52c-2-5-3-7-4-4-4-4-14-6-24-2 6 3 8 8 6 13-7-3-17-3-26 3 13 2 21 9 23 18 6-6 16-6 21 0l4-7 4 7c5-6 15-6 21 0 2-9 10-16 23-18-9-6-19-6-26-3-2-5 0-10 6-13-10-4-20-2-24 2-1-3-2-1-4 4z"/></svg>`;
    const heart=x=>`<svg viewBox="0 0 24 22" style="--x:${x}px;position:absolute;left:50%;top:50%;width:22px;height:20px;margin:-10px 0 0 -11px"><path d="M12 21 2 11a5.5 5.5 0 0 1 10-7 5.5 5.5 0 0 1 10 7z"/></svg>`;
    const MOT={web:web,bat:bat,ring:'<i></i><i></i><i></i>',heart:heart(-44)+heart(40)+heart(-6),halo:'<svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="60" stroke-dasharray="4 7"/><circle cx="65" cy="65" r="48"/></svg>',
      ki:'<svg class="ki-aura" viewBox="0 0 130 150"><path d="M65 4C58 24 44 22 40 40 34 30 26 30 22 38c8 10 2 22-4 30 8 0 10 8 6 16 8-2 12 4 10 12 10-6 18 0 18 10h26c0-10 8-16 18-10-2-8 2-14 10-12-4-8-2-16 6-16-6-8-12-20-4-30-4-8-12-8-18 2C86 22 72 24 65 4z"/><path class="ki-in" d="M65 30c-4 12-14 14-16 26-4-4-10-2-10 4 6 6 2 14-2 20 6 0 8 6 6 10 6 0 10 4 8 10h28c-2-6 2-10 8-10-2-4 0-10 6-10-4-6-8-14-2-20 0-6-6-8-10-4-2-12-12-14-16-26z"/></svg>'
        +'<i class="ki-s"></i><i class="ki-s"></i><i class="ki-s"></i><i class="ki-s"></i><i class="ki-s"></i>'
        +'<svg class="ki-bolt" viewBox="0 0 130 130"><path d="M18 30l10 14-6 2 12 18"/><path d="M112 26l-8 16 6 2-12 20"/></svg>'};
    const motif=p=>{const k=(p.id+' '+p.name).toLowerCase();return /goku|dragon ball|saiyan/.test(k)?'ki':/spider|symbiote/.test(k)?'web':/bat/.test(k)?'bat':/sonic/.test(k)?'ring':/kitty|hello/.test(k)?'heart':'halo'};
    const box=document.createElement('section');box.className='tdxbar';box.setAttribute('aria-label',AR?'عروض وجديد':'New and offers');box.setAttribute('aria-roledescription','carousel');
    box.innerHTML=`<div class="tdx-tick" aria-hidden="true"><div class="tdx-run">${ticker}${ticker}</div></div>
      <div class="tdx-track">${promo.map((p,i)=>`<a class="tdx-slide k${rank(p)}" draggable="false" href="${pLink(p)}" aria-label="${esc(kick(p)+' · '+p.name)}" data-i="${i}">
        <span class="tdx-stage${p.cut?'':' photo'}" aria-hidden="true"><span class="tdx-mot m-${motif(p)}">${MOT[motif(p)]}</span><i class="tdx-pod"></i><img decoding="async" class="tdx-fig" src="${esc(p.cut||p.img||p.thumb)}" alt=""></span>
        <span class="tdx-txt"><em class="tdx-kick">${esc(kick(p))}</em><b class="tdx-name">${esc(p.name)}</b>${priceHtml(p,'tdx-price')}<span class="tdx-go">${AR?'اطلب الآن ◂':'ORDER NOW ▸'}</span></span></a>`).join('')}</div>
      ${promo.length>1?`<div class="tdx-dots">${promo.map((p,i)=>`<button type="button" data-go="${i}" aria-label="${esc(p.name)}"></button>`).join('')}</div>`:''}`;
    const main=grid.closest('main');main.insertBefore(box,main.firstChild);   // at the very top of the shop
    const track=box.querySelector('.tdx-track'),dots=[...box.querySelectorAll('[data-go]')];
    // the slides sit on top of each other and cross-fade in place (no sideways scrolling, so nothing can end up half-way)
    const slides=[...track.querySelectorAll('.tdx-slide')],n=slides.length;let cur=0;
    const show=i=>{cur=(i+n)%n;slides.forEach((s,k)=>{s.classList.toggle('cur',k===cur);s.tabIndex=k===cur?0:-1;s.setAttribute('aria-hidden',k===cur?'false':'true')});dots.forEach((d,k)=>d.classList.toggle('on',k===cur));box.style.setProperty('--ac',getComputedStyle(slides[cur]).getPropertyValue('--ac'));box.classList.remove('tick');void box.offsetWidth;box.classList.add('tick')};
    const go=i=>show(i);show(0);
    box.addEventListener('click',e=>{const d=e.target.closest('[data-go]');if(d){e.preventDefault();go(+d.dataset.go);hold()}});
    // swipe left or right to change (a swipe does not open the product)
    let x0=null,moved=false;
    track.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false},{passive:true});
    track.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){moved=true;go(cur+((dx<0)!==AR?1:-1));hold()}},{passive:true});
    track.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}});
    // turns by itself every few seconds; stops while the visitor touches it, and for people who prefer less motion
    let tm=null,paused=false;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run=()=>{clearInterval(tm);if(!still&&n>1)tm=setInterval(()=>{if(!paused&&!document.hidden)go(cur+1)},4500)};
    const hold=()=>{paused=true;clearTimeout(box._t);box._t=setTimeout(()=>{paused=false},8000)};
    track.addEventListener('touchstart',hold,{passive:true});
    box.addEventListener('mouseenter',()=>paused=true);box.addEventListener('mouseleave',()=>paused=false);
    run();
  }
  // home page: a small blinking "new" tag under the buttons, going through the latest drops and offers
  const cta=document.querySelector('.home .cta');
  if(cta&&promo.length){
    const a=document.createElement('a');a.className='hot-pill';
    const show=i=>{const p=promo[i%promo.length];a.href=pLink(p);a.innerHTML=`<i>${esc(kick(p))}</i><b>${esc(p.name)}</b><span>▸</span>`;a.classList.remove('pop');void a.offsetWidth;a.classList.add('pop')};
    let k=0;show(0);cta.after(a);
    if(promo.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>show(++k),3200);
  }

  // product page: shipping, returns & exchange, refunds and payment, in tabs just above the reviews (text comes from the policies)
  const polTabs=()=>{
    const S=(SITE.policies&&SITE.policies.sections)||[],by=k=>S.find(x=>x.key===k);
    const TABS=[['shipping',AR?'الشحن والتوصيل':'SHIPPING',['shipping']],['exchange',AR?'الاسترجاع والاستبدال':'RETURNS & EXCHANGE',['returns','damaged','request','condition','custom']],['refunds',AR?'استرداد الأموال':'REFUNDS',['refunds']],['payment',AR?'الدفع':'PAYMENT',['payment']]]
      .map(t=>[t[0],t[1],t[2].map(by).filter(Boolean)]).filter(t=>t[2].length);
    if(!TABS.length)return '';
    const tx=it=>fillP(AR&&it.ar?it.ar:it.en),ltr=h=>h.replace(/(\+?\d[\d ]{6,}\d)/g,'<bdi dir="ltr">$1</bdi>');
    const line=it=>it.href?`<a href="${esc(it.href)}" target="_blank" rel="noopener">${ltr(esc(tx(it)))}</a>`:ltr(esc(tx(it)));
    const body=items=>{let h='',ul=[],tag='';const flush=()=>{if(ul.length)h+=`<${tag}>${ul.join('')}</${tag}>`;ul=[]};
      for(const it of items||[]){const t=it.ol?'ol':it.li?'ul':'';if(t!==tag)flush();tag=t;if(t)ul.push(`<li>${line(it)}</li>`);else h+=`<p>${line(it)}</p>`}flush();return h};
    return `<section class="pd-pol" aria-label="${AR?'السياسات':'Policies'}">
      <div class="pp-tabs" role="tablist">${TABS.map((t,i)=>`<button type="button" class="pp-tab" role="tab" id="ppt-${t[0]}" aria-controls="ppp-${t[0]}" aria-selected="${i?'false':'true'}" tabindex="${i?-1:0}" data-pp="${t[0]}">${esc(t[1])}</button>`).join('')}</div>
      ${TABS.map((t,i)=>`<div class="pp-panel" role="tabpanel" id="ppp-${t[0]}" aria-labelledby="ppt-${t[0]}"${i?' hidden':''}>${t[2].map(sec=>`${t[2].length>1?`<h3>${esc(AR&&sec.title_ar?sec.title_ar:sec.title)}</h3>`:''}${body(sec.items)}`).join('')}
        <a class="pp-all" href="policies.html">${AR?'كل السياسات ◂':'ALL POLICIES ▸'}</a></div>`).join('')}
    </section>`};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(!b)return;const box=b.closest('.pd-pol');
    box.querySelectorAll('.pp-tab').forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});
    box.querySelectorAll('.pp-panel').forEach(x=>x.hidden=x.id!=='ppp-'+b.dataset.pp)});
  document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.pp-tab');if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;
    const all=[...b.parentNode.children],dir=(e.key==='ArrowRight')!==AR?1:-1,nx=all[(all.indexOf(b)+dir+all.length)%all.length];nx.focus();nx.click()});

  // product page: product.html?id=...
  const pv=$('product');
  if(pv){
    let id=new URLSearchParams(location.search).get('id'),p=byId[id],opt0='';
    if(p&&p.optOf){opt0=p.optK;id=p.optOf;p=byId[id]}
    if(!p||p.hidden){pv.innerHTML='<div class="locked"><h2 class="x3s">FIGURE NOT FOUND</h2><p>This figure is not in the shop.</p><a class="btn" href="shop.html">BACK TO SHOP</a></div>'}
    else{
      const st=style(p.style),catName=(CATS.find(c=>c[0]===p.cat)||['',''])[1];
      document.title=p.name+' · 3DIVORY';
      // the description from the admin page: blank line = new paragraph, a line starting with - or • = a bullet
      const descHtml=t=>String(t).trim().split(/\n\s*\n/).map(b=>{const ls=b.split('\n').map(l=>l.trim()).filter(Boolean),li=ls.filter(l=>/^[-•*]\s*/.test(l));
        return li.length===ls.length?`<ul>${ls.map(l=>`<li>${esc(l.replace(/^[-•*]\s*/,''))}</li>`).join('')}</ul>`:`<p>${ls.map(esc).join('<br>')}</p>`}).join('');
      const desc=L(p,'desc');
      // a figure sold in more than one way: pick 2 busts / 1 bust, the price and the cart line follow
      const ops=(p.opts||[]).map(o=>byId[p.id+'~'+o.k]).filter(Boolean),sel=ops.find(v=>v.optK===opt0)||ops[0],bid=sel?sel.id:p.id;
      pv.innerHTML=`<p class="crumb"><a href="shop.html">SHOP</a> <span>/</span> <a href="shop.html#${esc(p.cat)}">${esc(catName)}</a> <span>/</span> ${esc(p.name)}</p>
      <div class="pd themed" style="${themeVars(st.t)}">
        <div class="pd-stage"><div class="pd-pic card"><div class="pic stage">${`<img decoding="async" class="art" src="${esc(p.img)}" alt="${esc(p.name)} 3D printed figure">`}${p.soldOut?`<span class="badge so">SOLD OUT</span>`:p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${TDX.anim(st,p.id)}</div></div></div>
        <div class="pd-info">
          ${p.series?`<p class="pd-series">${esc(p.series)}</p>`:''}
          <h1 class="pd-name x3d">${esc(p.name)}</h1>
          ${p.meta?`<p class="pd-meta">${esc(p.meta)}</p>`:''}
          <p class="pd-price x3s">${priceHtml(sel||p,'pd-pr')}${off(p)?`<span class="pd-off">-${off(p)}%</span>`:''}</p><p class="pd-rate" id="pdRate" hidden></p>
          ${ops.length&&!p.soldOut?`<div class="pd-opts" role="radiogroup" aria-label="Choose">${ops.map(v=>`<button type="button" role="radio" class="key${v===sel?' on':''}" aria-checked="${v===sel}" data-opt="${esc(v.id)}"><b>${esc(L(v,'optName'))}</b><small>${egp(v.price)}</small></button>`).join('')}</div>`:''}
          ${p.soldOut?`<div class="buy"><button class="add soldout" type="button" disabled><span>SOLD OUT</span></button></div><div id="waitBox" data-id="${esc(p.id)}"></div>`:`<div class="buy">
            <div class="qty big"><button class="q" type="button" data-pd="-1" aria-label="One less">-</button><span id="pdQ">1</span><button class="q" type="button" data-pd="1" aria-label="One more">+</button></div>
            <button class="add" type="button" id="pdAdd" data-id="${esc(bid)}">${glyph(st.gl,st.t.gl)}<span>ADD TO CART</span></button>
            <button class="btn buy-now" type="button" data-buy="${esc(bid)}"><span>BUY IT NOW</span></button>
          </div>`}
          ${desc?`<div class="pd-desc">${descHtml(desc)}</div>`:''}
        </div>
      </div>
      ${polTabs()}
      <section class="reviews" id="reviews" data-id="${esc(p.id)}"></section>
      <h2 class="x3s rel-h">YOU MAY ALSO LIKE</h2>
      <div class="rel-grid" id="related">${(()=>{const pool=items.filter(i=>i.id!==p.id&&!i.soldOut),k=Math.max(0,items.findIndex(i=>i.id===p.id)),rot=a=>a.length?a.slice(k%a.length).concat(a.slice(0,k%a.length)):a;return rot(pool.filter(i=>i.cat===p.cat)).concat(rot(pool.filter(i=>i.cat!==p.cat))).slice(0,3)})().map(i=>`<a class="rel" href="product.html?id=${encodeURIComponent(i.id)}"><span class="rel-pic"><img src="${esc(i.img||i.thumb)}" alt="${esc(i.name)}" loading="lazy" decoding="async"></span><span class="rel-t"><b>${esc(i.name)}</b><em>${egp(i.price)}</em></span></a>`).join('')}</div>`;
      const pic=pv.querySelector('.pd-pic');let pt=0;const play=()=>{pic.classList.add('on');clearTimeout(pt);pt=setTimeout(()=>pic.classList.remove('on'),3500)};play();pic.addEventListener('click',play);
      pv.addEventListener('click',e=>{const o=e.target.closest('[data-opt]');if(!o)return;const v=byId[o.dataset.opt];
        pv.querySelectorAll('[data-opt]').forEach(x=>{x.classList.toggle('on',x===o);x.setAttribute('aria-checked',x===o)});
        pv.querySelector('.pd-pr').outerHTML=priceHtml(v,'pd-pr');$('pdAdd').dataset.id=v.id;pv.querySelector('[data-buy]').dataset.buy=v.id});
      let q=1;pv.addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(!b)return;q=Math.max(1,Math.min(99,q+ +b.dataset.pd));$('pdQ').textContent=q});
      pv._qty=()=>q;
    }
  }

  // policies page from the data
  const pols=$('pols');
  if(pols&&SITE.policies){
    const P=SITE.policies,AR=TDX.LANG==='ar',I={truck:["........","######..","######.#","#######.","########",".#...#.."],swap:["...#....","..######","...#....","....#...","######..","....#..."],coin:[".####.","##..##","#.##.#","#.##.#","##..##",".####."],cube:["..###..",".#####.","#######","#.###.#","#..#..#",".#.#.#.","..###.."],lock:["..##..",".#..#.",".#..#.","######","##.###","######"],
      box:["#######","#..#..#","#######","#.....#","#.....#","#######"],warn:["...#...","..###..","..#.#..",".##.##.",".#####.","###.###","#######"],hand:["..#.#..",".##.##.",".#####.","#######","#######",".#####.","..###.."],
      doc:["#####.","#...##","#.##.#","#....#","#.##.#","#....#","######"],shield:["#######","#######","##.#.##","#######",".#####.","..###..","...#..."],chat:["#######","#.....#","#.#.#.#","#.....#","###.###","..##...","..#...."],star:TDX.G.star,heart:TDX.G.heart};
    const ic=k=>{const r=I[k]||I.star;return `<svg viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges">${r.map((row,y)=>[...row].map((c,x)=>c=='#'?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="#ffd23f"/>`:'').join('')).join('')}</svg>`};
    setText('polLead',L(P,'lead'));
    const upd=document.querySelector('.updated');if(upd)upd.textContent=(AR?'تاريخ السريان: ':'EFFECTIVE DATE: ')+(AR&&P.updated_ar?P.updated_ar:P.updated||'');
    const tx=it=>fillP(AR&&it.ar?it.ar:it.en), ltr=h=>h.replace(/(\+?\d[\d ]{6,}\d)/g,'<bdi dir="ltr">$1</bdi>'), line=it=>it.href?`<a href="${esc(it.href)}" target="_blank" rel="noopener">${ltr(esc(tx(it)))}</a>`:ltr(esc(tx(it)));
    // paragraphs, and the lines marked "li" grouped into a list
    const body=items=>{let h='',ul=[],tag='';const flush=()=>{if(ul.length)h+=`<${tag}>${ul.join('')}</${tag}>`;ul=[]};
      for(const it of items||[]){const t=it.ol?'ol':it.li?'ul':'';if(t!==tag)flush();tag=t;if(t)ul.push(`<li>${line(it)}</li>`);else h+=`<p>${line(it)}</p>`}flush();return h};
    let n=0;pols.innerHTML=(P.sections||[]).map((sec,i)=>(sec.group&&(n=0),n++,sec.group?`<div class="pol-group"><h2 class="x3s">${esc(AR&&sec.group_ar?sec.group_ar:sec.group)}</h2>${sec.intro?`<p>${esc(AR&&sec.intro_ar?sec.intro_ar:sec.intro)}</p>`:''}</div>`:'')
      +`<details class="pol"${i?'':' open'}><summary><span class="pi">${ic(sec.icon)}</span><span class="pt">${esc(L(sec,'title'))}</span><span class="pn">${String(n).padStart(2,'0')}</span></summary>
      <div class="pol-b">${body(sec.items)}</div></details>`).join('');
  }

  // NEW DROP intro: START SHOPPING first plays a short clip (or a GIF / photo) of a figure (once per visit), then opens the shop.
  // The owner sets it on the admin page: on / off, which figure, and what plays (one for phones and, if wanted, another for computers).
  const DROP=SITE.home&&SITE.home.drop,dp=DROP&&DROP.on!==false&&byId[DROP.id];
  if(dp&&!dp.hidden&&!dp.soldOut&&!/shop\.html$/.test(location.pathname)){
    const AR=LANG==='ar',KEY='3divory-drop-'+dp.id+'-'+(DROP.v||''),seen=()=>{try{return sessionStorage.getItem(KEY)}catch(e){return 1}};
    const pc=matchMedia('(min-width:900px)').matches;
    const media=pc&&DROP.pc?{u:DROP.pc,t:DROP.pctype}:DROP.media?{u:DROP.media,t:DROP.mtype}:DROP.video?{base:DROP.video}:{u:dp.thumb||dp.img,t:'img'};
    let warmed=false;
    const warm=to=>{if(warmed)return;warmed=true;     // fetch the shop while the clip plays, so leaving it is instant
      try{if(HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){const r=document.createElement('script');r.type='speculationrules';r.textContent=JSON.stringify({prerender:[{source:'list',urls:[to]}]});document.head.appendChild(r)}}catch(x){}
      const l=document.createElement('link');l.rel='prefetch';l.href=to;document.head.appendChild(l)};
    // the visit's first START SHOPPING: get the shop ready as soon as the finger is on the button
    document.addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&/(^|\/)shop\.html$/.test(a.getAttribute('href')))warm(a.href)},{passive:true});
    // back from the shop: never come back to the closed clip
    addEventListener('pageshow',e=>{if(e.persisted){document.querySelectorAll('.dx').forEach(x=>x.remove());document.body.classList.remove('dx-on')}});
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||seen())return;
      if(!/(^|\/)shop\.html$/.test(a.getAttribute('href')))return;
      e.preventDefault();try{sessionStorage.setItem(KEY,'1')}catch(x){}
      const to=a.href,el=document.createElement('div');warm(to);el.className='dx';el.setAttribute('role','dialog');el.setAttribute('aria-label',AR?'وصل جديد':'New drop');
      const v=media.base,isVid=v||media.t==='video';
      const bg=v?`url('${esc(v)}-bg.jpg')`:media.t!=='video'?`url('${esc(media.u)}')`:'none';
      const stage=v?`<video class="dx-vid" muted playsinline autoplay preload="auto" poster="${esc(v)}.jpg"><source src="${esc(v)}.webm" type="video/webm"><source src="${esc(v)}.mp4" type="video/mp4"></video>`
        :isVid?`<video class="dx-vid" muted playsinline autoplay preload="auto" src="${esc(media.u)}"></video>`:`<img class="dx-vid" src="${esc(media.u)}" alt="">`;
      el.innerHTML=`<div class="dx-bg${v?'':' dx-blur'}" style="background-image:radial-gradient(ellipse 50% 70% at 50% 55%,rgba(255,40,20,.5),transparent 75%),linear-gradient(rgba(7,2,5,.5),rgba(7,2,5,.5)),${bg}"></div>
        <div class="dx-stage${isVid?'':' dx-pic'}">${stage}
          <div class="dx-flash"></div><div class="dx-shade"></div>${DROP.kanji?`<span class="dx-kanji" aria-hidden="true">${esc(DROP.kanji)}</span>`:''}
          <div class="dx-top"><span class="dx-tag">${AR?'وصل جديد':'NEW DROP'}</span>${dp.series?`<span class="dx-ser">${esc(dp.series)}</span>`:''}</div></div>
        <div class="dx-txt">
          <h2 class="dx-name">${[...dp.name].map((c,i)=>`<span style="--i:${i}">${esc(c)}</span>`).join('')}</h2>
          <p class="dx-price"><bdi>${egp(dp.price)}</bdi></p>
          <div class="dx-btns"><a class="btn dx-go" href="product.html?id=${encodeURIComponent(dp.id)}">${AR?'اطلب الآن ◂':'ORDER NOW ▸'}</a><a class="key dx-all" href="${esc(to)}">${AR?'كل المنتجات':'SHOP ALL'}</a></div>
        </div>
        <button class="key dx-x" type="button">${AR?'تخطي':'SKIP'}</button>`;
      document.body.appendChild(el);document.body.classList.add('dx-on');
      let gone=false;
      // leaving: straight to the shop, the clip stays on screen until the shop is there (no step back to the home page)
      const leave=()=>{if(gone)return;gone=true;el.querySelector('.dx-x').disabled=true;location.href=to};
      requestAnimationFrame(()=>el.classList.add('in'));
      const vid=el.querySelector('video');
      if(vid){vid.addEventListener('ended',()=>setTimeout(leave,1400));vid.addEventListener('error',()=>setTimeout(leave,2500),true);
        const p=vid.play();if(p&&p.catch)p.catch(()=>setTimeout(leave,4000))}   // no autoplay (power saving): show the poster a moment, then go on
      else setTimeout(leave,Math.max(2,Math.min(15,+DROP.secs||5))*1000);
      el.querySelector('.dx-x').addEventListener('click',leave);
      document.addEventListener('keydown',function k(ev){if(ev.key==='Escape'){document.removeEventListener('keydown',k);leave()}});
    });
  }

  // smoothness: while the visitor scrolls, the background decorations hold still, so the scroll gets the whole phone
  {let st=0;const H=document.documentElement;addEventListener('scroll',()=>{if(!st)H.classList.add('is-scrolling');clearTimeout(st);st=setTimeout(()=>{H.classList.remove('is-scrolling');st=0},160)},{passive:true})}
  // smoothness: the moving background, the home game and the promo strip pause while they are off screen
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('zz',!e.isIntersecting)),{rootMargin:'80px'});
    setTimeout(()=>document.querySelectorAll('.sky,.arena,.tdxbar,.ufo').forEach(el=>io.observe(el)),0)}

  // cart, kept in this browser
  let cart={};try{cart=JSON.parse(localStorage.getItem('3divory-cart'))||{}}catch(e){}
  for(const k in cart) if(!byId[k]||byId[k].hidden||byId[k].soldOut) delete cart[k];   // gone, hidden or sold out since it was added
  const save=()=>{try{localStorage.setItem('3divory-cart',JSON.stringify(cart))}catch(e){}};
  // custom figures ("make your own") sit in the cart too; they have no price until the shop checks them
  let made=[];try{made=JSON.parse(localStorage.getItem('3divory-made'))||[]}catch(e){}
  const saveMade=()=>{try{localStorage.setItem('3divory-made',JSON.stringify(made));return true}catch(e){return false}};
  const madeLabel=m=>[{small:'SMALL',medium:'MEDIUM',large:'LARGE'}[m.size]||m.size,{painted:'PAINTED','one-colour':'ONE COLOUR'}[m.finish]||m.finish].join(' · ');
  const list=$('items'),totalEl=$('total'),countEl=$('count'),checkout=$('checkout');
  const cartIcon='<svg viewBox="0 0 9 8" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M0 0h2v1H0zM2 1h7v1H2zM2 2h1v3H2zM8 2h1v2H8zM3 4h5v2H3zM2 6h2v2H2zM6 6h2v2H6z"/></svg>';
  const sumOf=()=>Object.keys(cart).reduce((s,k)=>s+cart[k]*byId[k].price,0);
  const countOf=()=>Object.keys(cart).reduce((s,k)=>s+cart[k],0)+made.length;
  const money=()=>Object.keys(cart).length?egp(sumOf())+(made.length?' + ?':''):(made.length?'PRICE IN 24H':egp(0));
  // a floating cart button: shows once the page is scrolled past the top bar
  const fab=document.createElement('button');fab.type='button';fab.className='key cart cart-fab';fab.setAttribute('aria-label','Open cart');
  fab.innerHTML=cartIcon+'<b id="fabCount">0</b>';document.body.appendChild(fab);
  {const nv=$('nav');if(nv&&'IntersectionObserver' in window)new IntersectionObserver(es=>document.body.classList.toggle('nav-gone',!es[0].isIntersecting)).observe(nv)}
  const render=()=>{
    const ids=Object.keys(cart),n=countOf();
    countEl.textContent=n;$('fabCount').textContent=n;fab.classList.toggle('has',n>0);
    const dn=$('dhN');if(dn)dn.textContent=n?n+(n===1?' ITEM':' ITEMS'):'';
    totalEl.textContent=money();
    checkout.disabled=!n;
    list.innerHTML=n?ids.map(k=>{const it=byId[k],href=`product.html?id=${encodeURIComponent(it.optOf||k)}`,meta=(it.meta||'');return `<li class="ci"><a class="thumb" href="${href}" tabindex="-1" aria-hidden="true" style="${themeVars(style(it.style).t)}"><img decoding="async" src="${esc(it.thumb||it.img)}" alt=""></a>
      <div class="ci-b"><h4><a href="${href}">${esc(it.name)}</a></h4>${meta?`<small class="ci-m">${esc(meta)}</small>`:''}
      <div class="qty"><span class="stp"><button class="q" data-d="-1" data-id="${k}" aria-label="One less">-</button><span>${cart[k]}</span><button class="q" data-d="1" data-id="${k}" aria-label="One more">+</button></span><span class="price">${egp(it.price*cart[k])}</span></div></div></li>`}).join('')
      +made.map(m=>`<li class="ci made"><a class="thumb made-th" href="custom.html" tabindex="-1" aria-hidden="true">${m.photo?`<img decoding="async" src="${m.photo}" alt="">`:'<b>?</b>'}</a>
      <div class="ci-b"><h4><a href="custom.html">${esc(m.character)}</a></h4><small class="made-tag">MAKE YOUR OWN</small><small class="made-sp">${esc(madeLabel(m))}</small><div class="qty"><button class="q made-rm" data-rm="${esc(m.cid)}" aria-label="Remove">X</button><span class="price">PRICE IN 24H</span></div></div></li>`).join('')
      +(made.length?'<li class="made-note">We will check if we can make your custom figure and send you the price on WhatsApp within 24 hours.</li>':'')
      :`<li class="empty"><span class="empty-ic">${cartIcon}</span><b>YOUR CART IS EMPTY (FOR NOW)</b><a class="key" href="shop.html">START SHOPPING</a></li>`;
  };
  // the small "added to cart" box at the top right
  const mini=document.createElement('div');mini.className='mini';mini.setAttribute('role','status');mini.setAttribute('aria-live','polite');document.body.appendChild(mini);
  let mt,miniLast='';const hideMini=()=>mini.classList.remove('show');
  const showMini=(last,keep)=>{miniLast=last;if(!countOf())return hideMini();
    const rows=[...Object.keys(cart).map(k=>({k,img:byId[k].thumb||byId[k].img,name:byId[k].name,q:cart[k],p:egp(byId[k].price*cart[k])})),
      ...made.map(m=>({k:m.cid,img:m.photo,name:m.character,q:1,p:'PRICE IN 24H',made:1}))];
    rows.sort((a,b)=>(b.k===last)-(a.k===last));
    const more=rows.length-3;
    mini.innerHTML=`<div class="mini-h"><b>${keep?'YOUR CART':'ADDED TO YOUR CART!'}</b><button class="mini-x" type="button" aria-label="Close">X</button></div>
      <ul>${rows.slice(0,3).map(r=>`<li${r.k===last?' class="new"':''}>${r.img?`<img decoding="async" src="${esc(r.img)}" alt="">`:'<i>?</i>'}<span><b>${esc(r.name)}</b>${r.made?`<span class="stp sm"><button type="button" data-mrm="${esc(r.k)}" aria-label="Remove">X</button></span>`:`<span class="stp sm"><button type="button" data-mq="-1" data-k="${esc(r.k)}" aria-label="One less">-</button><span>${r.q}</span><button type="button" data-mq="1" data-k="${esc(r.k)}" aria-label="One more">+</button></span>`}</span><em>${esc(r.p)}</em></li>`).join('')}</ul>
      ${more>0?`<p class="mini-more">+${more} MORE</p>`:''}
      <div class="mini-t"><span>SUBTOTAL</span><b>${money()}</b></div>
      <div class="mini-b"><button class="key" type="button" data-mini-open>VIEW CART</button><a class="btn" href="checkout.html">CHECKOUT</a></div>`;
    mini.classList.add('show');clearTimeout(mt);if(!keep)mt=setTimeout(hideMini,5000);
  };
  mini.addEventListener('mouseenter',()=>clearTimeout(mt));
  document.addEventListener('click',e=>{if(mini.classList.contains('show')&&e.target.isConnected&&!mini.contains(e.target)&&!e.target.closest('.add,[data-buy],.cart'))hideMini()});
  mini.addEventListener('mouseleave',()=>{mt=setTimeout(hideMini,2500)});
  mini.addEventListener('click',e=>{
    const q=e.target.closest('[data-mq]');if(q){const k=q.dataset.k;cart[k]=(cart[k]||0)+(+q.dataset.mq);if(cart[k]<=0)delete cart[k];save();render();showMini(miniLast,true);return}
    const r=e.target.closest('[data-mrm]');if(r){made=made.filter(m=>m.cid!==r.dataset.mrm);saveMade();render();showMini(miniLast,true);return}
    if(e.target.closest('.mini-x'))hideMini();if(e.target.closest('[data-mini-open]')){hideMini();open(true)}});
  render();
  // BACK: remember the page we came from and how far down it was scrolled, so BACK lands on the same spot
  const ss=(k,v)=>{try{v===undefined?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
  const sg=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};
  const posKey='3divory-pos:'+location.pathname;
  const leave=()=>{ss('3divory-last',location.href);ss(posKey,String(Math.round(scrollY)))};
  addEventListener('pagehide',leave);
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!a.target&&!a.classList.contains('back-btn'))leave()},true);
  {const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
   if(sg('3divory-restore')||(nav&&nav.type==='back_forward')){ss('3divory-restore');const y=+sg(posKey)||0;
     if('scrollRestoration' in history)history.scrollRestoration='manual';
     if(y){const go=()=>scrollTo(0,y);go();requestAnimationFrame(go);setTimeout(go,150);addEventListener('load',go,{once:true})}}}
  // a BACK button on every page but the home page: back to where you came from (or the shop)
  {const main=document.querySelector('main.wrap');if(main&&!document.querySelector('.backbar')){
    const bar=document.createElement('div');bar.className='backbar';
    bar.innerHTML=`<a class="key back-btn" href="shop.html">${TDX.LANG==='ar'?'▶ العودة':'◀ BACK'}</a>`;
    main.parentNode.insertBefore(bar,main);
    // BACK goes one level up: product/checkout -> shop, shop and other pages -> home
    const page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
    const up=/^(product|checkout)\.html$/.test(page)?'shop.html':'index.html';
    bar.firstChild.href=up;
    bar.firstChild.addEventListener('click',e=>{e.preventDefault();ss('3divory-restore','1');location.href=up});}}
  const toast=$('toast');let tt;
  const say=t=>{toast.textContent=t;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),1800)};
  document.addEventListener('click',e=>{
    const b=e.target.closest('.add[data-id]');if(!b||!byId[b.dataset.id]||byId[b.dataset.id].soldOut)return;
    const n=b.id==='pdAdd'&&pv&&pv._qty?pv._qty():1;
    cart[b.dataset.id]=(cart[b.dataset.id]||0)+n;save();render();
    const lb=b.querySelector('span');b.classList.add('done');lb.textContent='ADDED!';setTimeout(()=>{b.classList.remove('done');lb.textContent='ADD TO CART'},1400);
    showMini(b.dataset.id);
  });
  // BUY IT NOW: put it in the cart (if it is not there yet) and go straight to checkout
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-buy]');if(!b)return;const id=b.dataset.buy;if(!byId[id]||byId[id].soldOut)return;
    if(!cart[id]){cart[id]=b.closest('.pd')&&pv&&pv._qty?pv._qty():1;save()}
    location.href='checkout.html';
  });
  list.addEventListener('click',e=>{
    const rm=e.target.closest('[data-rm]');if(rm){made=made.filter(m=>m.cid!==rm.dataset.rm);saveMade();render();return}
    const b=e.target.closest('.q');if(!b)return;
    const k=b.dataset.id;cart[k]+= +b.dataset.d;if(cart[k]<=0)delete cart[k];save();render();
  });
  const open=o=>{document.body.classList.toggle('cart-open',o);if(o)hideMini()};
  $('cartBtn').addEventListener('click',()=>open(true));
  fab.addEventListener('click',()=>open(true));
  {const ks=$('keepShop');if(ks)ks.addEventListener('click',()=>{open(false);if(!/shop\.html|product\.html/.test(location.pathname))location.href='shop.html'})}
  $('cartClose').addEventListener('click',()=>open(false));
  $('veil').addEventListener('click',()=>open(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
  checkout.addEventListener('click',()=>{location.href='checkout.html'});
  // shared with the checkout page
  window.CART={items:()=>Object.keys(cart).filter(k=>byId[k]).map(k=>({p:byId[k],q:cart[k]})),made:()=>made.slice(),madeLabel,
    addMade:m=>{if(made.length>=5)return 'full';made.push({...m,cid:Date.now().toString(36)+Math.random().toString(36).slice(2,6)});if(!saveMade()){made.pop();m.photo='';made.push({...m,cid:Date.now().toString(36)});if(!saveMade()){made.pop();return 'full'}}render();showMini(made[made.length-1].cid);return 'ok'},
    open:()=>open(true),clear:()=>{cart={};made=[];save();saveMade();render()},say};

  // mobile menu
  const nav=$('nav'),mb=$('menuBtn');
  mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'CLOSE':'MENU'});

  // background fx on every page
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.stars').forEach(st=>{
    const fx=document.createElement('div');fx.className='fx';fx.setAttribute('aria-hidden','true');
    const spr={
      rocket:['...PP.......','..WWWWWWW...','OYWWWCCWWWP.','YOWWWCCWWWPP','OYWWWWWWWWP.','..WWWWWWW...','...PP.......'],
      pad:['.VVVVVVVVV.','VVWVVVVVYVV','VWWWVVVPVCV','VVWVVVVVGVV','VVVV...VVVV','.VV.....VV.'],
      heart:['.PP.PP.','PPWPPPP','PPPPPPP','.PPPPP.','..PPP..','...P...'],
      star:['...Y...','...Y...','YYYYYYY','.YYYYY.','..YYY..','.YY.YY.','Y.....Y'],
      planet:['....OOO....','...OYOOO...','CCOOOOOOOCC','.CCCCCCCCC.','...OOOOO...','....OOO....'],
      stick:['..RRR..','.RRWRR.','..RRR..','...K...','...K...','.VVVVV.','VVYVVVV','VVVVVVV'],
      saucer:ufoPx,
      jelly:['..GGGGG..','.GGGGGGG.','GGWKGWKGG','GGGGGGGGG','.G.G.G.G.']
    };
    // sprite, top %, width px, seconds to cross, direction (1 = to the right), start offset
    const fly=[['rocket',14,70,16,1,0],['saucer',30,64,24,-1,.4],['pad',52,56,30,1,.6],['heart',70,30,20,-1,.2],
      ['star',8,28,26,-1,.75],['planet',44,74,40,1,.15],['stick',82,34,28,1,.45],['jelly',62,44,22,-1,.85],['rocket',90,52,19,-1,.55]];
    // weaker phones (few cores, little memory, data saver) get a lighter sky
    const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3||(navigator.connection&&navigator.connection.saveData);
    fx.innerHTML=(weak?fly.filter((x,i)=>i%2===0):fly).map(([k,y,w,t,d,o])=>{const r=spr[k];return `<div class="flyer${d<0?' left':''}" style="top:${y}%;--t:${t}s;animation-delay:${-o*t}s"><div class="wob" style="--w:${w}px;animation-duration:${1.4+o*2}s"><svg viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges">${px(r)}</svg></div></div>`}).join('')
      +[[70,8,7,0],[40,4,9,3],[95,30,11,6]].map(([x,y,t,dl])=>`<span class="shoot" style="left:${x}%;top:${y}%;--t:${t}s;--dl:${dl}s"></span>`).join('');
    st.after(fx);
  });

  // arena: random mini games under the page (a fight or a space battle)
  const arena=$('arena');
  if(arena){
    const sw=(rows,m)=>rows.map(r=>r.replace(/[A-Z]/g,c=>m[c]||c));
    const F={
      idle:['....KKK.....','...KSSSR....','...SSKSRR...','...SSSS.....','..EEWWEE....','.EEEWWEEEE..','.S.EEEE..SS.','...EEEE.....','...RRRR.....','...EE.EE....','..EE...EE...','..EE...EE...','.KK....KK...'],
      punch:['....KKK.....','...KSSSR....','...SSKSRR...','...SSSS.....','..EEWWEE....','.EEEWWEEEESS','.S.EEEE..SS.','...EEEE.....','...RRRR.....','...EE.EE....','..EE...EE...','..EE...EE...','.KK....KK...'],
      kick:['...KKK......','..KSSSR.....','..SSKSRR....','..SSSS......','.EEWWEE.....','EEEWWEEE....','S.EEEE.S....','..EEEE......','..RRRR......','..EE.EEEEEKK','.EE.........','.EE.........','KK..........']
    };
    const bMap={E:'P',R:'C',K:'V'};
    const frame=(who,f)=>px(who==='b'?sw(F[f],bMap):F[f]);
    const runA=['..PPP...','.PPPPP..','..SSK...','..SSS...','.GGGGG..','S.GGG.S.','..GGG...','.G...G..','KK...KK.'];
    const runB=['..PPP...','.PPPPP..','..SSK...','..SSS...','.GGGGG..','.SGGGS..','..GGG...','..G.G...','..KKKK..'];
    const blob=['..PPPP..','.PPPPPP.','PPWKPWKP','PPPPPPPP','PPPPPPPP','.P.PP.P.'];
    const ship=['.....W.....','....CCC....','....CWC....','...CCCCC...','.P.CCCCC.P.','.PCCCVCCCP.','PPCCVVVCCPP','P..YY.YY..P','...O...O...'];
    const alienKinds=[
      ['..PPPPP..','.PPPPPPP.','PPWKPWKPP','PPPPPPPPP','.P.P.P.P.'],
      ['...LLL...','..LKLKL..','PPPPPPPPP','.Y.Y.Y.Y.','..PPPPP..'],
      ['...PPP...','..PWWWP..','.PPWKWPP.','PPPPPPPPP','.P..P..P.']
    ];
    const tints=['P','G','C','O','Y','R'];
    const boom=['Y..O..Y','.Y.O.Y.','..OYO..','OOYWYOO','..OYO..','.Y.O.Y.','Y..O..Y'];
    const vb=r=>`viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges"`;
    const art=r=>`<svg ${vb(r)}>${px(r)}</svg>`;
    arena.setAttribute('aria-hidden','true');
    arena.innerHTML=`<div class="hpbar so-fight"><span class="pl">P1<b> KAI</b></span><div class="hp"><i id="hpA"></i></div><span class="vs x3s">VS</span><div class="hp r"><i id="hpB"></i></div><span class="pl"><b>RIKA </b>P2</span></div>
      <div class="hpbar so-space"><span class="pl">SCORE</span><span class="score x3s" id="score">000000</span><span class="pl">STAGE <span id="stage">1</span></span></div>
      <div class="callout x3d" id="call"></div>
      ${[12,16,20,62,66,70].map(x=>`<span class="coin" style="left:${x}%"></span>`).join('')}
      <div class="runner"><div class="jump">${art(runA)}${art(runB)}</div></div>
      <div class="blob">${art(blob)}</div>
      <div class="ring so-fight"><div class="fighter a" id="fA"><div class="flip"><svg ${vb(F.idle)}>${frame('a','idle')}</svg></div></div>
        <span class="spark" id="spark">POW!</span>
        <div class="fighter b" id="fB"><div class="flip"><svg ${vb(F.idle)}>${frame('b','idle')}</svg></div></div></div>
      <div class="space so-space" id="space"><div class="ship" id="ship">${art(ship)}</div></div>`;
    const fA=$('fA'),fB=$('fB'),call=$('call'),spark=$('spark'),bar={a:$('hpA'),b:$('hpB')},space=$('space'),shipEl=$('ship'),scoreEl=$('score');
    const fig={a:fA,b:fB},hp={a:100,b:100};
    const setF=(w,f)=>fig[w].querySelector('svg').innerHTML=frame(w,f);
    const replay=(el,cls)=>{el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)};
    const shout=t=>{call.textContent=t;replay(call,'show')};
    let timers=[],busy=true,scene=null,round=1,stage=0,score=0,kills=0;
    const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const next=()=>{
      timers.forEach(clearTimeout);timers=[];
      scene=scene===null?(Math.random()<.5?'fight':'space'):(Math.random()<.7?(scene==='fight'?'space':'fight'):scene);
      arena.dataset.scene=scene;busy=true;
      if(scene==='fight'){
        hp.a=hp.b=100;bar.a.style.width=bar.b.style.width='100%';
        for(const w of 'ab'){fig[w].className='fighter '+w;setF(w,'idle')}
        shout('ROUND '+round);later(()=>shout('FIGHT!'),1500);later(()=>busy=false,2600);
      }else{
        stage++;kills=0;$('stage').textContent=stage;
        space.querySelectorAll('.alien,.laser').forEach(e=>e.remove());
        for(let i=0;i<3;i++)spawn();
        shout('STAGE '+stage);later(()=>busy=false,1500);
      }
    };
    // fight
    const words=['POW!','BAM!','WHAM!','KAPOW!','HIT!'];
    const fightTick=()=>{
      const w=Math.random()<.5?'a':'b',o=w==='a'?'b':'a',move=Math.random()<.55?'punch':'kick';
      setF(w,move);fig[w].classList.add('atk');
      later(()=>{fig[o].classList.add('hit');spark.textContent=words[Math.random()*words.length|0];replay(spark,'show');
        hp[o]=Math.max(0,hp[o]-(move==='kick'?16:11)-(Math.random()*6|0));bar[o].style.width=hp[o]+'%'},140);
      later(()=>{setF(w,'idle');fig[w].classList.remove('atk');fig[o].classList.remove('hit');
        if(hp[o]<=0){busy=true;fig[o].classList.add('ko');fig[w].classList.add('win');shout('K.O.!');
          later(()=>shout((w==='a'?'KAI':'RIKA')+' WINS'),1500);round++;later(next,3600)}},420);
    };
    // space battle
    function spawn(){
      const k=alienKinds[Math.random()*alienKinds.length|0],t=tints[Math.random()*tints.length|0];
      const el=document.createElement('div');el.className='alien';
      el.style.left=(10+Math.random()*80)+'%';el.style.top=(8+Math.random()*70)+'px';el.style.animationDuration=(1.2+Math.random())+'s';
      el.innerHTML=art(sw(k,{P:t}));space.appendChild(el);
    }
    const spaceTick=()=>{
      const al=[...space.querySelectorAll('.alien:not(.boom)')];if(!al.length)return;
      const tgt=al[Math.random()*al.length|0],x=tgt.style.left;
      shipEl.style.left=x;
      later(()=>{
        const L=document.createElement('div');L.className='laser';L.style.left=x;space.appendChild(L);
        const goal=space.clientHeight-tgt.offsetTop-tgt.offsetHeight/2;
        requestAnimationFrame(()=>requestAnimationFrame(()=>L.style.bottom=goal+'px'));
        later(()=>{L.remove();tgt.classList.add('boom');tgt.innerHTML=art(boom);
          score+=100;scoreEl.textContent=String(score).padStart(6,'0');kills++;
          later(()=>tgt.remove(),450);
          if(kills>=8){busy=true;later(()=>shout('STAGE CLEAR!'),300);later(next,2800)}else later(spawn,700);
        },260);
      },320);
    };
    if(calm){arena.dataset.scene='fight'}
    else{next();setInterval(()=>{if(busy||document.hidden)return;scene==='fight'?fightTick():spaceTick()},800)}
  }
}
