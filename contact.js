// Contact page: a pixel player runs in and throws each social button into its slot.
{
  const pal0={P:'#ff3fa4',S:'#f2c9a0',K:'#1b0c3a',C:'#2ee6e6',V:'#7b2ff7',W:'#ffffff',Y:'#ffd23f',D:'#c2185b',O:'#ff8a1f',G:'#3ddc84'};
  const pal=pal0;const svgRows=(rows,map=pal)=>rows.map((r,y)=>[...r].map((c,x)=>map[c]?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${map[c]}"/>`:'').join('')).join('');
  const head=['....PPPP....','...PPPPPP...','...PPPPPPPP.','...SSSSKS...','...SSSSSS...','....SSSS....'];
  const F={
    idle:[...head,'...CCCCCC...','..CCCCCCCC..','..SCCCCCCS..','..SCCCCCCS..','....VVVV....','....VVVV....','...VV..VV...','...VV..VV...','..KKK..KKK..','............'],
    run1:[...head,'...CCCCCCS..','..SCCCCCC...','..SCCCCCC...','...CCCCCC...','....VVVV....','...VVVVVV...','..VV....VV..','.VV......VV.','KK.......KK.','............'],
    run2:[...head,'...CCCCCC...','...CCCCCCS..','...SCCCCCS..','...CCCCCC...','....VVVV....','....VVVV....','....VVV.....','....VVV.....','...KKKK.....','............'],
    throw:['....PPPP..S.','...PPPPPP.S.','...PPPPPPPPS','...SSSSKS.S.','...SSSSSS.S.','....SSSS.S..','...CCCCCCS..','..CCCCCCC...','..SCCCCCC...','..SCCCCCC...','....VVVV....','....VVVV....','...VV..VV...','..VV....VV..','.KKK....KKK.','............'],
    win:['S...PPPP...S','S..PPPPPP..S','S..PPPPPPPPS','.S.SSSSKS.S.','.S.SSSSSS.S.','..SSSSSSSS..','...CCCCCC...','...CCCCCC...','...CCCCCC...','...CCCCCC...','....VVVV....','....VVVV....','...VV..VV...','...VV..VV...','..KKK..KKK..','............']
  };
  // pixel icons for the social buttons and info slots (# = icon colour)
  const I={
    ig:['.########.','#........#','#......#.#','#..####..#','#..#..#..#','#..#..#..#','#..####..#','#........#','.########.'],
    tt:['.....##...','.....###..','.....#.##.','.....#..#.','..####....','.#...#....','.#...#....','..###.....'],
    xx:['##......##','.##....##.','..##..##..','...####...','....##....','...####...','..##..##..','.##....##.','##......##'],
    fb:['....###.','...#....','...#....','.#####..','...#....','...#....','...#....','...#....'],
    wa:['..######..','.#......#.','#..##....#','#..#.....#','#..##.##.#','#....##..#','.#......#.','#.######..'],
    yt:['.########.','##########','####.#####','####..####','####...###','####..####','####.#####','##########','.########.'],
    sc:['...####...','..######..','..#.##.#..','..######..','.########.','##########','.##.##.##.'],
    web:['..####..','.#.##.#.','#..##..#','########','#..##..#','.#.##.#.','..####..'],
    phone:['.##.....','####....','###.....','.##.....','..##....','...###..','....####','.....##.'],
    mail:['##########','##......##','#.#....#.#','#..#..#..#','#...##...#','#........#','##########'],
    pin:['..####..','.##..##.','.#....#.','.##..##.','..####..','...##...','...##...','....#...'],
    clock:['..####..','.#.#..#.','#..#...#','#..###.#','#......#','.#....#.','..####..']
  };
  const icon=(k,c)=>{const r=I[k]||I.web;return `<svg viewBox="0 0 ${r[0].length} ${r.length}" shape-rendering="crispEdges" aria-hidden="true">${svgRows(r,{'#':c})}</svg>`};
  // fill the buttons and info from the data (the admin can change them)
  const C=(window.SITE&&SITE.contact)||{},E=TDX.esc,LL=TDX.L;
  const cl=document.getElementById('cLead');if(cl&&LL(C,'lead'))cl.textContent=LL(C,'lead');
  document.getElementById('socials').innerHTML=(C.socials||[]).filter(s=>s.show!==false&&s.url).map(s=>`<li><a class="soc ${E(s.k)}" href="${E(TDX.safeUrl(s.url))}" target="_blank" rel="noopener" data-g="${E(s.k)}"><span class="ico"></span><b>${E(s.name)}</b><small>${E(s.handle)}</small></a></li>`).join('');
  const slot=(g,label,val,href)=>`<${href?'a':'div'} class="slot"${href?` href="${E(href)}"`:''}><span class="si" data-g="${g}"></span><span class="sl">${label}</span><span class="sv">${val}</span></${href?'a':'div'}>`;
  document.getElementById('slots').innerHTML=[
    (C.whatsapp||C.phone)&&slot('phone','WHATSAPP NUMBER',E(C.phone||C.whatsapp),'https://wa.me/'+String(C.whatsapp||C.phone).replace(/\D/g,'')),
    C.email&&slot('mail','EMAIL',E(C.email),'mailto:'+C.email),
    LL(C,'location')&&slot('pin','LOCATION',E(LL(C,'location'))),
    (LL(C,'hours')||LL(C,'hours2'))&&slot('clock','OPEN HOURS',E(LL(C,'hours'))+'<br>'+E(LL(C,'hours2')))].filter(Boolean).join('');
  document.querySelectorAll('.soc').forEach(a=>a.querySelector('.ico').innerHTML=icon(a.dataset.g,'#fff'));
  document.querySelectorAll('.si').forEach(s=>s.innerHTML=icon(s.dataset.g,'#ffd23f'));

  const hero=document.getElementById('hero'),hs=document.getElementById('heroSvg');
  const frame=k=>hs.innerHTML=svgRows(F[k]);frame('idle');
  const npc=document.getElementById('npcSvg');if(npc)npc.innerHTML=svgRows(F.idle,{...pal,P:'#7b2ff7',C:'#ffd23f',V:'#ff3fa4'});

  const level=document.getElementById('level'),socs=[...document.querySelectorAll('.soc')],bubble=document.getElementById('bubble');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let playing=false,coins=0;
  const coinEl=document.getElementById('coins');
  const addCoin=()=>{coins++;coinEl.textContent='COINS '+String(coins).padStart(2,'0')};
  const pop=(x,y,t)=>{const p=document.createElement('span');p.className='plus';p.textContent=t;p.style.left=x+'px';p.style.top=y+'px';level.appendChild(p);setTimeout(()=>p.remove(),900)};

  async function play(){
    if(playing)return;playing=true;level.classList.add('playing');bubble.classList.remove('show');
    socs.forEach(s=>{s.classList.add('wait');s.classList.remove('landed')});
    const W=level.clientWidth,target=W*.5-hero.offsetWidth/2;
    hero.style.transition='none';hero.style.left=(-hero.offsetWidth-20)+'px';void hero.offsetWidth;
    let f=0;const legs=setInterval(()=>frame(++f%2?'run1':'run2'),110);
    hero.style.transition='left 1.3s linear';hero.style.left=target+'px';
    await wait(1350);clearInterval(legs);frame('idle');await wait(200);
    const L=level.getBoundingClientRect();
    for(const s of socs){
      frame('throw');
      const h=hero.getBoundingClientRect(),r=s.getBoundingClientRect();
      const dx=h.right-6-(r.left+r.width/2),dy=h.top+8-(r.top+r.height/2);
      s.classList.remove('wait');
      const fly=s.animate([
        {transform:`translate(${dx}px,${dy}px) scale(.3) rotate(0deg)`,opacity:1},
        {transform:`translate(${dx*.5}px,${dy*.5-150}px) scale(.8) rotate(-360deg)`,offset:.5},
        {transform:'translate(0,0) scale(1) rotate(-720deg)'}],{duration:620,easing:'cubic-bezier(.3,.1,.6,1)'});
      await wait(160);frame('idle');
      await fly.finished.catch(()=>{});
      s.classList.add('landed');addCoin();pop(r.left-L.left+r.width/2,r.top-L.top-6,'+1');
      await wait(220);
    }
    frame('win');hero.classList.add('hop');bubble.classList.add('show');
    await wait(900);hero.classList.remove('hop');
    playing=false;level.classList.remove('playing');
  }
  const showAll=()=>socs.forEach(s=>{s.classList.remove('wait');s.classList.add('landed')});
  if(calm){showAll();frame('win');bubble.classList.add('show');hero.style.left='calc(50% - '+hero.offsetWidth/2+'px)'}
  else{
    socs.forEach(s=>s.classList.add('wait'));
    const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();play()}},{threshold:.4});io.observe(level);
  }
  document.getElementById('replay').addEventListener('click',()=>calm?showAll():play());
  hero.addEventListener('click',()=>{if(playing)return;frame('win');hero.classList.remove('hop');void hero.offsetWidth;hero.classList.add('hop');
    const L=level.getBoundingClientRect(),h=hero.getBoundingClientRect();addCoin();pop(h.left-L.left+h.width/2,h.top-L.top-20,'+1');
    setTimeout(()=>frame('idle'),700)});

  // NPC text types itself out
  const ty=document.getElementById('typed');
  if(ty&&!calm){const full=ty.textContent;ty.textContent='';let i=0;
    const io2=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io2.disconnect();const t=setInterval(()=>{ty.textContent=full.slice(0,++i);if(i>=full.length)clearInterval(t)},28)}});io2.observe(ty)}

  // message form: no server yet, so it opens WhatsApp or the mail app with the message filled in
  const form=document.getElementById('msgForm'),err=document.getElementById('ferr');
  const WA=TDX.digits(C.whatsapp),MAIL=C.email||'';
  // contact.html?about=problem (from the help chat) picks "Return or a problem" and jumps to the form
  const about=new URLSearchParams(location.search).get('about');
  if(about){const o=form.querySelector(`option[data-k="${CSS.escape(about)}"]`);if(o){o.selected=true;setTimeout(()=>{form.scrollIntoView({block:'center'});form.querySelector('[name=name]').focus({preventScroll:true})},400)}}
  form.addEventListener('submit',e=>{
    e.preventDefault();const d=new FormData(form),via=(e.submitter||{}).dataset?.via||'wa';
    const miss=['name','reach','msg'].filter(k=>!String(d.get(k)||'').trim());
    form.querySelectorAll('[name]').forEach(el=>el.toggleAttribute('aria-invalid',miss.includes(el.name)));
    if(miss.length){err.textContent='ALMOST THERE! Fill in the empty boxes.';form.querySelector('[name='+miss[0]+']').focus();return}
    err.textContent='';
    const body=`Name: ${d.get('name')}\nContact: ${d.get('reach')}\nAbout: ${d.get('topic')}\n\n${d.get('msg')}`;
    const url=via==='mail'?`mailto:${MAIL}?subject=${encodeURIComponent('3DIVORY: '+d.get('topic'))}&body=${encodeURIComponent(body)}`:`https://wa.me/${WA}?text=${encodeURIComponent(body)}`;
    window.open(url,'_blank','noopener');
  });
}
