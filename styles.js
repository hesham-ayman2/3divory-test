// Card styles: 30 looks the admin can pick for a product.
// t = button and card colours (bg, text, border, shadow 1, shadow 2, icon colour), gl = pixel icon on the button,
// fx = hover animation (k = motion, gl = flying sprite, c = colours, n = how many, x = extra layer, t = pop-up word)
window.TDX=(()=>{
  const G={
    bat:['#.........#','##..#.#..##','###.###.###','###########','.#########.','...#...#...'],
    spider:['#.......#','.#..#..#.','..#####..','#.#####.#','.#.###.#.','#..#.#..#','..#...#..'],
    bone:['##.....##','#########','#########','##.....##'],
    gear:['..###..','.#####.','###.###','##...##','###.###','.#####.','..###..'],
    heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],
    ring:['..###..','.#...#.','#.....#','#.....#','.#...#.','..###..'],
    pawn:['..##..','.####.','..##..','.####.','######'],
    leaf:['...##','..###','.###.','###..','#....'],
    sword:['....#','...#.','#.#..','.#...','#.#..'],
    bow:['#.....#','##.#.##','#######','##.#.##','#.....#'],
    flame:['..#..','.##..','.###.','#####','.###.'],
    wheel:['.###.','#...#','#.#.#','#...#','.###.'],
    trident:['#.#.#','#.#.#','#####','..#..','..#..'],
    phones:['.###.','#...#','#...#','##.##','##.##'],
    note:['..###','..#.#','..#..','###..','###..'],
    ghost:['.###.','#####','#.#.#','#####','#####','#.#.#'],
    crown:['#..#..#','##.#.##','#######','#######'],
    spark:['...#...','...#...','..###..','#######','..###..','...#...','...#...'],
    drop:['.#.','.#.','###','###','.#.'],
    puff:['.##.','####','####','.##.'],
    bolt:['..##','.##.','####','.##.','##..'],
    star:['..#..','.###.','#####','.###.','.#.#.'],
    bubble:['.##.','#..#','#..#','.##.']
  };
  const S=(id,name,t,gl,fx)=>({id,name,t:{bg:t[0],fg:t[1],bd:t[2],s1:t[3],s2:t[4],gl:t[5]},gl,fx});
  const STYLES=[
    S('gotham','GOTHAM GOLD',['#0d0d10','#f5c518','#f5c518','#3a3a44','#000','#f5c518'],'bat',{k:'fly',gl:'bat',c:['#111','#f5c518'],n:9,x:'beam'}),
    S('webslinger','WEB SLINGER',['#e3142a','#fff','#111','#111','#fff','#111'],'spider',{k:'burst',gl:'spider',c:['#e3142a','#1f4fd8'],n:10,x:'web'}),
    S('speed','SPEED RINGS',['#1d4ed8','#fff','#fff','#e3142a','#fff','#ffd23f'],'ring',{k:'burst',gl:'ring',c:['#ffd23f','#ffb800'],n:14,x:'speed',t:'SPEED UP!'}),
    S('vault','VAULT GEARS',['#1f4fd6','#ffc61a','#ffc61a','#ffc61a','#0b1f6e','#ffc61a'],'gear',{k:'burst',gl:'gear',c:['#ffd23f','#2f6bff'],n:10,t:'LEVEL UP!'}),
    S('mystery','MYSTERY GHOSTS',['#7a4a22','#ffd23f','#1d1d1d','#2f8fd8','#1d1d1d','#ffd23f'],'bone',{k:'fly',gl:'ghost',c:['#e8e8ff','#b9f5c9'],n:6,x:'moon'}),
    S('aloha','ALOHA HEARTS',['#1f5be8','#fff','#5ec8e8','#5ec8e8','#ff4d5a','#ff4d5a'],'heart',{k:'rise',gl:'heart',c:['#ff7aa8','#3aa0ff'],n:12}),
    S('symbiote','SYMBIOTE GOO',['#050507','#fff','#fff','#7c3aed','#fff','#fff'],'spider',{k:'fall',gl:'drop',c:['#0b0b10','#2a2a35'],n:14,x:'goo'}),
    S('noir','NOIR STORM',['#2a2a30','#e6e6ea','#8a8a96','#000','#5a5a66','#e6e6ea'],'bat',{k:'rain',c:['#9fb4ff'],n:26,x:'flash'}),
    S('grove','LEAFY GROVE',['#c8742a','#fff3d6','#5a3a1a','#2fbf70','#5a3a1a','#2fbf70'],'leaf',{k:'fall',gl:'leaf',c:['#3ddc84','#8bc34a','#c68b5e'],n:16}),
    S('beats','BEATS',['#e3142a','#fff','#0b0b10','#2563eb','#0b0b10','#fff'],'phones',{k:'rise',gl:'note',c:['#e3142a','#2563eb','#111'],n:12,x:'eq'}),
    S('titan','TITAN STEAM',['#e8b04a','#3a1a0a','#3a1a0a','#8b1e1e','#3a1a0a','#3a1a0a'],'sword',{k:'rise',gl:'puff',c:['#ffffffcc','#f1e3d0cc'],n:16,x:'steam'}),
    S('bows','PINK BOWS',['#ff5fa2','#fff','#fff','#e3142a','#ffd1e6','#fff'],'bow',{k:'rise',gl:'bow',c:['#ff3fa4','#ff8ccf','#e3142a'],n:12}),
    S('frost','FROST BREATH',['#eaf6ff','#1d3a6b','#7cc4ff','#7cc4ff','#1d3a6b','#3b82f6'],'flame',{k:'burst',gl:'flame',c:['#7fd3ff','#c6f0ff','#ffffff'],n:12,x:'frost'}),
    S('checkmate','CHECKMATE',['#f4f1ea','#111','#111','#111','#f4f1ea','#111'],'pawn',{k:'fall',gl:'crown',c:['#ffd23f','#111'],n:8,t:'CHECKMATE!'}),
    S('neon','NEON RACER',['#c0c4cc','#0b0b10','#0b0b10','#ff2d95','#22d3ee','#0b0b10'],'wheel',{k:'dash',c:['#ff2d95','#2ee6e6','#ffffff'],n:14,x:'neon'}),
    S('devil','DEVIL FLAMES',['#111','#e5e7eb','#e3142a','#e3142a','#555','#e3142a'],'trident',{k:'rise',gl:'flame',c:['#ff4d5a','#ff8a1f','#ffd23f'],n:14,x:'heat'}),
    S('lava','LAVA',['#2b0a05','#ffb020','#ff4d1a','#ff4d1a','#2b0a05','#ffb020'],'flame',{k:'rise',gl:'flame',c:['#ff4d1a','#ffb020','#ffd23f'],n:16,x:'heat'}),
    S('ocean','DEEP OCEAN',['#0b4f8a','#e0f7ff','#5ec8e8','#5ec8e8','#062a4a','#e0f7ff'],'drop',{k:'rise',gl:'bubble',c:['#bde9ff','#ffffff','#7cc4ff'],n:16}),
    S('toxic','TOXIC SLIME',['#1a2b0a','#b6ff3b','#b6ff3b','#5aff00','#000','#b6ff3b'],'drop',{k:'fall',gl:'drop',c:['#b6ff3b','#5aff00','#2f8f00'],n:16}),
    S('galaxy','GALAXY',['#120a2e','#e9d5ff','#a78bfa','#7c3aed','#22d3ee','#e9d5ff'],'star',{k:'burst',gl:'star',c:['#ffffff','#a78bfa','#22d3ee'],n:14,x:'moon'}),
    S('candy','CANDY POP',['#ff8fd0','#fff','#fff','#7ee0ff','#ffd23f','#fff'],'heart',{k:'fall',gl:'star',c:['#ff3fa4','#7ee0ff','#ffd23f'],n:14}),
    S('coins','GOLD COINS',['#ffd23f','#6b3a00','#6b3a00','#ff8a1f','#6b3a00','#6b3a00'],'ring',{k:'burst',gl:'ring',c:['#ffd23f','#ff8a1f'],n:14,t:'+100'}),
    S('ninja','NINJA STRIKE',['#111','#e3142a','#e3142a','#444','#000','#e3142a'],'sword',{k:'dash',c:['#ffffff','#e3142a'],n:16}),
    S('sakura','SAKURA',['#ffe4ef','#c2185b','#c2185b','#ff8fb8','#c2185b','#c2185b'],'leaf',{k:'fall',gl:'leaf',c:['#ffb7d0','#ff8fb8','#ffffff'],n:16}),
    S('treasure','TREASURE',['#3b2412','#f5d38a','#f5d38a','#111','#8b5a2b','#f5d38a'],'crown',{k:'burst',gl:'ring',c:['#ffd23f','#f5d38a'],n:12,t:'TREASURE!'}),
    S('haunted','HAUNTED',['#dfe7ff','#3b3b7a','#3b3b7a','#9aa8ff','#3b3b7a','#3b3b7a'],'ghost',{k:'fly',gl:'ghost',c:['#ffffff','#c7d2ff'],n:8,x:'moon'}),
    S('steel','STEEL GEARS',['#9aa3ad','#111','#111','#2ee6e6','#333','#111'],'gear',{k:'burst',gl:'gear',c:['#9aa3ad','#2ee6e6'],n:12,x:'eq'}),
    S('jungle','JUNGLE',['#0f5132','#ffe08a','#ffe08a','#3ddc84','#062b1a','#ffe08a'],'leaf',{k:'fall',gl:'leaf',c:['#3ddc84','#14a44d','#ffe08a'],n:18}),
    S('thunder','THUNDER',['#1e1b4b','#ffd23f','#ffd23f','#6366f1','#000','#ffd23f'],'bolt',{k:'burst',gl:'bolt',c:['#ffd23f','#ffffff'],n:12,x:'flash'}),
    S('kaioken','KAIOKEN FIRE',['#1a0503','#ffd23f','#ff3b1a','#ff3b1a','#3a0602','#ffd23f'],'flame',{k:'fire',c:['#ffd23f','#ff8a1f','#ff3b1a','#fff6b0'],n:16,x:'heat'}),
    S('arcade','ARCADE 1UP',['#1b0c3a','#fff','#ff3fa4','#2ee6e6','#ffd23f','#ffd23f'],'star',{k:'rise',gl:'star',c:['#ff3fa4','#2ee6e6','#ffd23f','#3ddc84'],n:16,t:'1UP!'})
  ];
  const byStyle=Object.fromEntries(STYLES.map(s=>[s.id,s]));
  const style=id=>byStyle[id]||STYLES[STYLES.length-1];
  const glyph=(k,c)=>{const r=G[k]||G.star;return `<svg class="gl" viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges" aria-hidden="true">${r.map((row,y)=>[...row].map((ch,x)=>ch==='#'?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`:'').join('')).join('')}</svg>`};
  const rnd=seed=>()=>((seed=Math.imul(seed^seed>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;
  const anim=(st,seedStr)=>{const f=st.fx;if(!f)return '';const r=rnd([...String(seedStr||st.id)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7));let h='';
    for(let i=0;i<f.n;i++){const c=f.c[i%f.c.length],a=r()*Math.PI*2;
      const v=`--x:${(r()*92).toFixed(1)}%;--y:${(r()*86).toFixed(1)}%;--d:${(-r()*3).toFixed(2)}s;--t:${(2+r()*2).toFixed(2)}s;--s:${(12+r()*18).toFixed(0)};--r:${(r()*80-40).toFixed(0)}deg;--w:${(r()*90-45).toFixed(0)}px;--dx:${(Math.cos(a)*(110+r()*90)).toFixed(0)}px;--dy:${(Math.sin(a)*(110+r()*90)).toFixed(0)}px;--c:${c}`;
      h+=`<i style="${v}">${f.gl?glyph(f.gl,c):''}</i>`}
    // fire (Goku): a real particle fire drawn on a canvas by TDXFire below
    const fire=f.k==='fire'?'<canvas class="firec"></canvas>':'';
    return `<div class="anim k-${f.k}${f.x?' x-'+f.x:''}" aria-hidden="true">${f.x?'<b class="xl"></b>':''}${fire}${h}${f.t?`<em class="say">${f.t}</em>`:''}</div>`};
  const themeVars=t=>`--b1:${t.bg};--b2:${t.fg};--bd:${t.bd};--s1:${t.s1};--s2:${t.s2}`;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // only allow normal web, mail, phone and WhatsApp links (blocks javascript: links)
  const safeUrl=u=>{u=String(u||'').trim();return /^(https?:\/\/|mailto:|tel:)/i.test(u)?u:(u?'https://'+u.replace(/^[a-z]+:/i,''):'')};
  const digits=s=>String(s||'').replace(/\D/g,'');
  const egp=n=>'EGP '+(Number(n)||0).toLocaleString('en-US');
  // language: English is the default, Arabic when the visitor switched
  let LANG='en';try{if(localStorage.getItem('3divory-lang')==='ar')LANG='ar'}catch(e){}
  const L=(o,k)=>LANG==='ar'&&o&&o[k+'_ar']?o[k+'_ar']:(o?o[k]:'');
  // a discount: the old price ("was") set on the admin page, shown struck through with the % off
  const off=p=>{const w=Number(p&&p.was)||0,n=Number(p&&p.price)||0;return w>n&&n>0?Math.round((1-n/w)*100):0};
  // what to show first: new, best sellers, discounts, limited, sets, then the rest; sold out last
  const rank=p=>p.soldOut?9:p.badge==='NEW'?0:(p.badge==='BEST SELLER'||p.badge==='HOT')?1:off(p)||p.badge==='SALE'?2:p.badge==='LIMITED'?3:p.badge==='SET'?4:5;
  const priceHtml=(p,cls='price')=>`<span class="${cls}${off(p)?' on-sale':''}">${off(p)?`<s class="was">${egp(p.was)}</s>`:''}<span class="now">${egp(p.price)}</span></span>`;
  // one product card (shop grid, related items, admin preview)
  const card=(p,opt={})=>{const st=style(p.style);const link=opt.link!==false?`product.html?id=${encodeURIComponent(p.id)}`:'';
    const pic=`<img decoding="async" class="art" src="${esc(p.img)}" alt="${esc(p.name)} 3D printed figure" loading="lazy">${p.soldOut?`<span class="badge so">SOLD OUT</span>`:p.badge?`<span class="badge${p.badge==='NEW'?' new':''}">${esc(p.badge)}</span>`:''}${!p.soldOut&&off(p)?`<span class="badge off">-${off(p)}%</span>`:''}${st.fx?`<div class="anim" data-fx="${esc(st.id)}|${esc(p.id)}" aria-hidden="true"></div>`:''}`;
    return `<article class="card themed${p.soldOut?' is-sold':''}" style="${themeVars(st.t)}">
    ${link?`<a class="pic stage" href="${link}" aria-label="${esc(p.name)}">${pic}</a>`:`<div class="pic stage">${pic}</div>`}
    <div class="info"><h3>${link?`<a href="${link}">${esc(p.name)}</a>`:esc(p.name)}</h3>${p.meta?`<span class="meta">${esc(p.meta)}</span>`:''}
      <div class="row">${priceHtml(p)}${p.soldOut?`<a class="add soldout" href="${link||'#'}"><span>SOLD OUT</span></a>`:`<button class="add" type="button" data-id="${esc(p.id)}">${glyph(st.gl,st.t.gl)}<span>ADD TO CART</span></button><button class="buy-now sm" type="button" data-buy="${esc(p.id)}">BUY IT NOW</button>`}</div></div></article>`};
  const CATS=[['heroes','HEROES'],['cartoons','CARTOONS'],['game','GAME CHARACTERS'],['anime','ANIME'],['decor','DECOR & MORE']];
  // the site's data: the admin's saved copy in this browser, otherwise the file data.js;
  // then the owner's product changes from the orders page (catalog.js) on top, unless raw is asked for (the site editor)
  // changes saved in this browser by admin.html count only while they match the current data.js version (an update replaces them)
  const load=raw=>{let d=null;try{const s=localStorage.getItem('3divory-data');if(s)d=JSON.parse(s);if(d&&d.version!==window.SITE_DEFAULT.version)d=null}catch(e){}d=d||JSON.parse(JSON.stringify(window.SITE_DEFAULT));
    if(raw||!window.TDXCat)return d;d=TDXCat.apply(d,TDXCat.current());
    if(LANG==='ar')(d.products||[]).forEach(p=>{if(p.name_ar){p.name_en=p.name;p.name=p.name_ar}if(p.meta_ar)p.meta=p.meta_ar});
    return d};
  return {safeUrl,digits,G,STYLES,style,glyph,anim,themeVars,esc,egp,L,LANG,card,CATS,load,off,rank,priceHtml};
})();

// ---------- realistic fire for cards with the fire animation (Goku) ----------
// Glowing particles rise from the bottom of the photo, cool from white-yellow to orange to red and fade to smoke.
// It only runs while a card with fire is hovered, focused or playing (.on), so the page stays light.
window.TDXFire=(()=>{
  if(typeof document==='undefined')return null;
  const sprite=(stops)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
    stops.forEach(([o,col])=>r.addColorStop(o,col));g.fillStyle=r;g.fillRect(0,0,64,64);return c};
  let S=null;const sprites=()=>S||(S=[
    sprite([[0,'rgba(255,255,230,1)'],[.25,'rgba(255,236,150,.9)'],[.6,'rgba(255,170,40,.35)'],[1,'rgba(255,120,0,0)']]),   // hot core
    sprite([[0,'rgba(255,200,60,.95)'],[.35,'rgba(255,130,20,.65)'],[.7,'rgba(230,60,10,.2)'],[1,'rgba(200,30,0,0)']]),        // flame
    sprite([[0,'rgba(240,70,15,.8)'],[.45,'rgba(170,25,5,.4)'],[1,'rgba(120,10,0,0)']]),                                       // tip
    sprite([[0,'rgba(40,20,20,.35)'],[1,'rgba(30,15,15,0)']])]);                                                               // smoke
  const live=new Map();let run=false,idle=0;
  const active=cv=>{const c=cv.closest('.card');return !!c&&(c.classList.contains('on')||c.matches(':hover,:focus-within'))};
  // drawn at half size and stretched by CSS: fire is soft anyway, and it is 4 to 16 times less work; the size is measured only now and then
  const fit=(cv,st)=>{if(st.w&&(st.k=(st.k||0)+1)%45)return;const r=cv.getBoundingClientRect(),d=.5,w=Math.max(40,Math.round(r.width*d)),h=Math.max(40,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}st.w=w;st.h=h;st.d=d};
  function frame(t){
    let any=false;const sp=sprites();
    document.querySelectorAll('canvas.firec').forEach(cv=>{
      let st=live.get(cv);const on=active(cv);
      if(!st){if(!on)return;st={p:[],t:t};live.set(cv,st)}
      fit(cv,st);const dt=Math.min(.05,(t-st.t)/1000||.016);st.t=t;const {w,h,d}=st,g=cv.getContext('2d');
      if(on&&st.p.length<120){const n=Math.max(1,Math.round(w/5*dt*60/10));for(let i=0;i<n;i++){
        const x=w*(.02+Math.random()*.96),base=.11+.05*Math.sin(x/w*9+t/300);   // a wavy fire front
        st.p.push({x,y:h*(1.02+Math.random()*.04),vx:(Math.random()-.5)*14*d,vy:-(70+Math.random()*90)*d*(h/d/420+.4),life:0,max:.6+Math.random()*.75,s:w*(base+Math.random()*.07),seed:Math.random()*6.3})}}
      g.clearRect(0,0,w,h);
      const smoke=[],fl=[];
      st.p=st.p.filter(p=>{p.life+=dt;if(p.life>p.max)return false;const k=p.life/p.max;
        p.x+=(p.vx+Math.sin(p.seed+p.life*9)*22*d)*dt;p.y+=p.vy*dt;p.vy*=1-.4*dt;(k>.72?smoke:fl).push(p);return true});
      g.globalCompositeOperation='source-over';
      smoke.forEach(p=>{const k=p.life/p.max,s=p.s*(1+k*.8);g.globalAlpha=(1-k)*1.6;g.drawImage(sp[3],p.x-s/2,p.y-s/2,s,s)});
      g.globalCompositeOperation='lighter';
      fl.forEach(p=>{const k=p.life/p.max,s=p.s*(1-k*.55),a=k<.08?k/.08:1-k*.9;g.globalAlpha=Math.max(0,a);
        g.drawImage(sp[k<.25?0:k<.5?1:2],p.x-s/2,p.y-s*.6,s,s*1.25)});
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
      if(on||st.p.length)any=true;else{live.delete(cv);g.clearRect(0,0,w,h)}
    });
    if(any){idle=0;requestAnimationFrame(frame)}else run=false;
  }
  const kick=()=>{if(run||!document.querySelector('canvas.firec'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;run=true;requestAnimationFrame(frame)};
  ['pointerover','focusin','click','touchstart'].forEach(e=>document.addEventListener(e,()=>setTimeout(kick,0),{passive:true}));
  new MutationObserver(()=>kick()).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
  return {kick};
})();

// cards build their hover animation the first time they are hovered, focused or touched (keeps the shop page light)
(()=>{if(typeof document==='undefined')return;
  const fill=e=>{const c=e.target.closest&&e.target.closest('.card,.stile');if(!c)return;const a=c.querySelector('.anim[data-fx]');if(!a)return;
    const [sid,pid]=a.dataset.fx.split('|');a.outerHTML=TDX.anim(TDX.style(sid),pid);if(window.TDXFire)TDXFire.kick()};
  ['pointerover','focusin','touchstart'].forEach(t=>document.addEventListener(t,fill,{passive:true,capture:true}));
})();

