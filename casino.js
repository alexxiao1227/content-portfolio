(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const ace=$('#goldcard'),hand=$('.origin'),table=$('.dealer'),hint=$('#turnHint');
function flip(){
  const open=ace.getAttribute('aria-pressed')!=='true';
  ace.setAttribute('aria-pressed',open);
  hint.querySelector('span').textContent=open?'Flip back':'Flip the card';
  table.classList.toggle('open',open);
}
ace.onclick=hint.onclick=flip;
let frame=0;
table.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches||frame)return;
  frame=requestAnimationFrame(()=>{
    frame=0;
    const r=table.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    hand.style.setProperty('--ry',x*9+'deg');hand.style.setProperty('--rx',-y*8+'deg');
    hand.style.setProperty('--glint',x*88+'%');
  });
},{passive:true});
table.onpointerleave=()=>{cancelAnimationFrame(frame);frame=0;hand.removeAttribute('style')};
const quick=$('.jump');
let lastY=scrollY;
function showQuick(show){quick.inert=!show;quick.classList.toggle('up',show)}
addEventListener('scroll',()=>{
  const y=window.scrollY;
  if(Math.abs(y-lastY)<10)return;
  showQuick(y>innerHeight*.85 && y<lastY);
  lastY=y;
},{passive:true});
quick.addEventListener('click',()=>showQuick(false));
const reels=$$('.reel'), modes=$$('[data-mode]'),filters=$$('[data-filter]');
let mode='board',category='All';
function arrange(){
  modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===category));
  let n=0;
  reels.forEach((a,i)=>{
    a.hidden=(mode==='board'&&i>8)||(category!=='All'&&category!==a.dataset.brand);
    if(a.hidden)return;
    if(!motion.matches)a.animate([{opacity:.24,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,delay:Math.min(n,5)*33,easing:'cubic-bezier(.2,.75,.18,1)',fill:'backwards'});
    n++;
  });
  $('output').textContent=n+(n===1?' video':' videos');
}
modes.forEach(b=>b.onclick=()=>{mode=b.dataset.mode;category='All';arrange()});
filters.forEach(b=>b.onclick=()=>{category=b.dataset.filter;arrange()});
$$('.role-head').forEach((b,i)=>{
  const pane=b.nextElementSibling;pane.id=i===0?'scouty-results':'campaign-'+i;b.setAttribute('aria-controls',pane.id);
  pane.inert=b.getAttribute('aria-expanded')!=='true';
  b.onclick=()=>{pane.inert=!pane.inert;b.setAttribute('aria-expanded',!pane.inert)};
});
function showScouty(){
  if(location.hash==='#scouty'){
    const b=$('#scouty .role-head'); b.setAttribute('aria-expanded','true'); b.nextElementSibling.inert=false;
  }
}
window.addEventListener('hashchange',showScouty);
$('.names a').addEventListener('click',()=>{const b=$('#scouty .role-head');if(b.getAttribute('aria-expanded')==='false')b.click()});
showScouty();
if(!motion.matches && 'IntersectionObserver' in window){
  const ob=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;ob.unobserve(target);
    if(!motion.matches)target.animate([{opacity:.15,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:490,easing:'cubic-bezier(.2,.75,.18,1)'});
  }),{rootMargin:'0px 0px 32px'});
  $$('.head,.facts,.closing,.bonus,.role').forEach(el=>ob.observe(el));
}
  /* ---------- Bonus round: roulette ---------- */
  function roulette() {
    const svg = $('#wheel'); if (!svg) return;
    const data = reels.slice(9).map(a => ({...a.dataset, title:a.querySelector('strong').textContent, url:a.href,img:a.querySelector('img').src}));
    const n = data.length; if (!n) return;
    const NS = 'http://www.w3.org/2000/svg';
    const C = 250, R_OUT = 244, R_TRACK_O = 226, R_TRACK_I = 208, R_BAND_O = 206, R_POCKET_O = 182, R_POCKET_I = 104;
    const el = (t, a, parent) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
    const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
    const step = 360 / n;

    // Matte casino enamel. All ornamental paths are local to this wheel.
    const defs=el('defs',{},svg);
    const gold='#edc678',bone='#fff0be',night='#101327',jade='#007e7c',mint='#55e2c8',blue='#27346a';
    const group=(parent,transform,cl='')=>el('g',{transform,class:cl,'aria-hidden':'true'},parent);
    const disc=(parent,r,fill,stroke='none',w=0,extras={})=>el('circle',{cx:0,cy:0,r,fill,stroke,'stroke-width':w,...extras},parent);
    const draw=(parent,d,fill,stroke='none',w=0,extras={})=>el('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round',...extras},parent);
    const ring=group(svg,'translate(250 250)','enamel');
    disc(ring,R_OUT,night,gold,3);
    disc(ring,238,'none',gold,1);
    disc(ring,225,'none',gold,1.35);
    disc(ring,218,'none','#9e864e',1,{'stroke-dasharray':'1 8.13'});
    disc(ring,209,'none',gold,1);
    const diamond='M0 -7L4.5 0L0 7L-4.5 0Z';
    const spark='M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11Z';
    for(let j=0;j<18;j++){
      const a=group(ring,'rotate('+(j*20)+') translate(0 -231.5)');
      draw(a,'M-32 2 L-12 -2 L-7 0 L-12 2 Z M32 2 L12 -2 L7 0 L12 2 Z',gold);
      draw(a,diamond,j%2?gold:jade,gold,1.3);
    }
    // The pointer rests above the running ball.
    const pointer=group(ring,'translate(0 -238)');
    draw(pointer,'M-22 -7 L-8 -6 L0 -17 L8 -6 L22 -7 L11 0 L0 16 L-11 0Z',night,gold,2);
    draw(pointer,'M0 -10 L7 -1 L0 10 L-7 -1Z',mint,gold,1.2);
    draw(pointer,'M0 -6 L3 -1 L0 5 L-3 -1Z',blue);

    // rotating group
    const rot = el('g', { class: 'rot' }, svg);
    const pockets = [];
    data.forEach((d, i) => {
      const a0 = i * step - step / 2, a1 = a0 + step, mid = i * step;
      const [x0o, y0o] = P(R_POCKET_O, a0), [x1o, y1o] = P(R_POCKET_O, a1), [x0i, y0i] = P(R_POCKET_I, a0), [x1i, y1i] = P(R_POCKET_I, a1);
      const [bx0, by0] = P(R_BAND_O, a0), [bx1, by1] = P(R_BAND_O, a1);
      const path = `M ${x0i} ${y0i} L ${x0o} ${y0o} A ${R_POCKET_O} ${R_POCKET_O} 0 0 1 ${x1o} ${y1o} L ${x1i} ${y1i} A ${R_POCKET_I} ${R_POCKET_I} 0 0 0 ${x0i} ${y0i} Z`;
      const clip = el('clipPath', { id: 'pk' + i }, defs); el('path', { d: path }, clip);
      const g = el('g', { class: 'pocket', 'data-i': i }, rot);
      el('path', { d: path, fill: i % 2 ? '#1c1813' : '#14110c' }, g);
      // thumbnail, rotated so the top of the video points to the rim
      const [mx, my] = P((R_POCKET_O + R_POCKET_I) / 2, mid);
      const w = 2 * R_POCKET_O * Math.sin(step * Math.PI / 360) + 10, hgt = R_POCKET_O - R_POCKET_I + 10;
      const mask = el('g', {'clip-path': `url(#pk${i})`}, g);
      el('image', { href: d.img, x: mx - w / 2, y: my - hgt / 2, width: w, height: hgt, preserveAspectRatio: 'xMidYMid slice', class: 'pocket-img', transform: `rotate(${mid} ${mx} ${my})` }, mask);
      // number band (outside the thumbnail ring)
      const band = `M ${x0o} ${y0o} L ${bx0} ${by0} A ${R_BAND_O} ${R_BAND_O} 0 0 1 ${bx1} ${by1} L ${x1o} ${y1o} A ${R_POCKET_O} ${R_POCKET_O} 0 0 0 ${x0o} ${y0o} Z`;
      el('path', { d: band, class: 'band' + (i % 2 ? ' alt' : '') }, g);
      const [lx, ly] = P((R_BAND_O + R_POCKET_O) / 2, mid);
      el('text', { x: lx, y: ly + 4, class: 'label', transform: `rotate(${mid} ${lx} ${ly})` }, g).textContent = d.views;
      el('path', { d: `M ${x0i} ${y0i} L ${bx0} ${by0} A ${R_BAND_O} ${R_BAND_O} 0 0 1 ${bx1} ${by1} L ${x1i} ${y1i} A ${R_POCKET_I} ${R_POCKET_I} 0 0 0 ${x0i} ${y0i} Z`, class: 'pocket-win-glow' }, g);
      pockets.push(g);
    });
    // separators + rings
    for (let i = 0; i < n; i++) { const a = i * step - step / 2; const [x0, y0] = P(R_POCKET_I, a), [x1, y1] = P(R_BAND_O, a); el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'pocket-line' }, rot); }
    el('circle', { cx: C, cy: C, r: R_POCKET_O, class: 'pocket-ring' }, rot);
    el('circle', { cx: C, cy: C, r: R_BAND_O, class: 'pocket-ring strong' }, rot);
    el('circle', { cx: C, cy: C, r: R_POCKET_I, class: 'pocket-ring' }, rot);
    // Still, single-color-field center. Keep motion and emphasis on the winning reel.
    const hub=group(svg,'translate(250 250)','emblem');
    disc(hub,103.4,'#0a2427','#c2a66d',1.25);
    disc(hub,95,'none','#365149',1);
    const crest=group(hub,'translate(0 -1)','plume');
    const line='#bda576';
    draw(crest,'M0 -47 C-6 -33 -28 -22 -28 -4 C-28 13 -10 21 0 37 C10 21 28 13 28 -4 C28 -22 6 -33 0 -47Z','#103636',line,1.8);
    for(const sign of [-1,1]){
      const quill=group(crest,'scale('+sign+' 1)');
      draw(quill,'M3 41 Q35 21 37 -4 M11 41 Q29 32 35 22','none','#48877a',1.8);
      draw(quill,'M0 26 Q19 5 19 -5 Q19 -16 9 -23 Q16 -10 11 1 Z','#216559');
    }
    draw(crest,'M0 -26 Q3 -10 13 -5 Q3 0 0 15 Q-3 0 -13 -5 Q-3 -10 0 -26Z','#d6b67d');
    draw(crest,'M0 -14 L4 -5 L0 4 L-4 -5Z','#0a3232');
    draw(crest,'M0 37 L2 45 L0 54 L-2 45Z',line);

    // ball
    const orbit = el('g', { class: 'ball-orbit' }, svg);
    const ball = el('g', { class: 'ball' }, orbit);
    el('circle', { cx: C, cy: C - (R_TRACK_O + R_TRACK_I) / 2, r: 7, class: 'ball-dot' }, ball);

    // state
    const btn = $('#spinBtn'), again = $('#againBtn'), result = $('#result');
    const countEl = $('#spinCount');
    let spins = 0; try { spins = parseInt(localStorage.getItem('ax-spins') || '0', 10) || 0; } catch (e) {}
    countEl.textContent = spins.toLocaleString();
    let angle = 0, ballAngle = 0, busy = false, winner = -1;
    let memoryBag = null;

    // collection: which pockets this browser has landed on
    const slotsEl = $('#foundSlots'), foundN = $('#foundN'), foundLabel = $('#foundLabel');
    let found = [];
    try { found = JSON.parse(localStorage.getItem('ax-found') || '[]'); } catch (e) {}
    if (!Array.isArray(found)) found = [];
    found = found.filter(x => Number.isInteger(x) && x >= 0 && x < n);
    const slots = slotsEl ? data.map((d, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.disabled = true; b.setAttribute('aria-label', 'Not found yet');
      b.addEventListener('click', () => { if (!busy && found.includes(i)) showResult(d); });
      slotsEl.appendChild(b);
      return b;
    }) : [];
    function paintFound(fresh) {
      if (!slots.length) return;
      found.forEach(i => {
        const b = slots[i];
        b.disabled = false; b.classList.add('got');
        b.style.backgroundImage = 'url(' + data[i].img + ')';
        b.setAttribute('aria-label', 'Show ' + data[i].title);
        b.classList.toggle('new', i === fresh);
      });
      if (foundN) foundN.textContent = found.length;
      if (foundLabel && found.length === n) foundLabel.innerHTML = '<b>Full house.</b> All nine found';
    }
    paintFound(-1);

    function showResult(d) {
      $('#resImg').src = d.img; $('#resBrand').textContent = d.brand; $('#resPlat').textContent = d.plat;
      $('#resTitle').textContent = d.title; $('#resSub').textContent = d.sub; $('#resViews').textContent = d.views;
      $('#resLink').href = d.url;
      result.inert=false; result.classList.add('show'); if(document.activeElement===document.body || document.activeElement===btn) $('#resLink').focus({preventScroll:true});
    }
    function spin() {
      if (busy) return; busy = true;
      btn.disabled = true; result.inert=true; result.classList.remove('show');
      if (winner >= 0) pockets[winner].classList.remove('win');
      ball.classList.remove('dropped');
      // shuffle bag: every pocket once before any repeat (persisted per browser)
      let bag = memoryBag || [];
      try { if(!memoryBag) bag = JSON.parse(localStorage.getItem('ax-bag') || '[]'); } catch (e) {}
      if (!Array.isArray(bag) || !bag.length || new Set(bag).size!==bag.length || bag.some(x => !Number.isInteger(x) || x < 0 || x >= n)) {
        bag = Array.from({ length: n }, (_, k) => k);
        for (let k = n - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; }
        if (winner >= 0 && bag[bag.length - 1] === winner && n > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      const pick = bag.pop(); memoryBag=bag;
      try { localStorage.setItem('ax-bag', JSON.stringify(bag)); } catch (e) {}
      const jitter = 0; // Keep the thumbnail upright under the pointer.
      const turns = 3 + Math.floor(Math.random() * 3);
      // bring pocket "pick" to the top marker: rotation ≡ -pick*step (mod 360)
      const cur = ((angle % 360) + 360) % 360;
      const target = ((-pick * step - jitter) - cur + 360) % 360;
      angle += turns * 360 + target;
      ballAngle -= (turns + 2) * 360; // ends at the top (multiple of 360)
      const reduce = motion.matches;
      const dur = reduce ? 0.001 : 3.65, bdur = reduce ? 0.001 : 3.15;
      rot.style.setProperty('--dur', dur + 's'); orbit.style.setProperty('--bdur', bdur + 's');
      rot.classList.add('spinning'); orbit.classList.add('spinning');
      requestAnimationFrame(() => { rot.style.transform = `rotate(${angle}deg)`; orbit.style.transform = `rotate(${ballAngle}deg)`; });
      setTimeout(() => ball.classList.add('dropped'), bdur * 1000 - 150);
      setTimeout(() => {
        winner = pick; pockets[pick].classList.add('win');
        spins++; countEl.textContent = spins.toLocaleString(); try { localStorage.setItem('ax-spins', String(spins)); } catch (e) {}
        const fresh = !found.includes(pick);
        if (fresh) { found.push(pick); try { localStorage.setItem('ax-found', JSON.stringify(found)); } catch (e) {} }
        paintFound(fresh ? pick : -1);
        showResult(data[pick]);
        btn.disabled = false; busy = false;
      }, dur * 1000 + 120);
    }
    btn.addEventListener('click', spin);
    again.addEventListener('click', spin);
    svg.addEventListener('click', spin);
    svg.style.cursor = 'pointer';
  }
  // Pull the extra nine thumbnails only once the wheel is nearby.
  if('IntersectionObserver' in window){
    const wheelIO=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      wheelIO.disconnect();roulette();
    },{rootMargin:'900px'});
    wheelIO.observe($('#bonus'));
  }else roulette();
})();