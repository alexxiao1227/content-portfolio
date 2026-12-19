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
  const pane=b.nextElementSibling;pane.id='campaign-'+(i+1);b.setAttribute('aria-controls',pane.id);
  pane.inert=b.getAttribute('aria-expanded')!=='true';
  b.onclick=()=>{pane.inert=!pane.inert;b.setAttribute('aria-expanded',!pane.inert)};
});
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
    const C = 250, R_OUT = 244, R_TRACK_O = 226, R_TRACK_I = 208, R_BAND_O = 206, R_POCKET_O = 182, R_POCKET_I = 104, R_HUB = 100;
    const el = (t, a, parent) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
    const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
    const step = 360 / n;

    // defs
    const defs = el('defs', {}, svg);
    const grad = (id, stops, attrs = {}) => { const g = el(attrs.r ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g)); };
    grad('rimG', [[0, '#5c4719'], [.18, '#a68538'], [.4, '#f0dc98'], [.55, '#d9bd6e'], [.75, '#8a6d2c'], [1, '#c7a751']], { x1: 0, y1: 0, x2: 1, y2: 1 });
    grad('studG', [[0, '#fff3c4'], [.5, '#d4b45f'], [1, '#6e5620']], { r: '60%', cx: '35%', cy: '30%' });
    grad('hubG', [[0, '#f3e3a6'], [.45, '#cfae55'], [1, '#6a521f']], { r: '70%', cx: '40%', cy: '30%' });
    grad('ballG', [[0, '#ffffff'], [.5, '#e8e0cc'], [1, '#8a8275']], { r: '65%', cx: '35%', cy: '30%' });
    grad('shadeG', [[0, 'rgba(10,9,8,.0)'], [.7, 'rgba(10,9,8,.15)'], [1, 'rgba(10,9,8,.75)']], { r: '50%', cx: '50%', cy: '50%' });

    // static base: rim, studs, track
    el('circle', { cx: C, cy: C, r: R_OUT, class: 'rim' }, svg);
    el('circle', { cx: C, cy: C, r: R_OUT - 14, class: 'rim-inner' }, svg);
    for (let i = 0; i < 36; i++) { const [x, y] = P(R_OUT - 7, i * 10); el('circle', { cx: x, cy: y, r: 2.4, class: 'stud' }, svg); }
    el('circle', { cx: C, cy: C, r: R_TRACK_O, class: 'track' }, svg);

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
      el('path', { d: path, class: 'pocket-shade' }, g);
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
    // hub + turret
    el('circle', { cx: C, cy: C, r: R_HUB, class: 'hub' }, rot);
    el('circle', { cx: C, cy: C, r: R_HUB - 16, class: 'hub-2' }, rot);
    [0, 90, 180, 270].forEach(a => { const [x0, y0] = P(R_HUB - 14, a), [x1, y1] = P(R_HUB - 60, a); el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'turret' }, rot); el('circle', { cx: x0, cy: y0, r: 7, class: 'turret-cap' }, rot); });
    const cap = el('g', { class: 'cap' }, svg);
    el('circle', { cx: C, cy: C, r: 26, class: 'hub' }, cap);
    el('text', { x: C, y: C + 10, class: 'mono' }, cap).textContent = 'ax.';

    // ball
    const orbit = el('g', { class: 'ball-orbit' }, svg);
    const ball = el('g', { class: 'ball' }, orbit);
    el('circle', { cx: C, cy: C - (R_TRACK_O + R_TRACK_I) / 2, r: 7, class: 'ball-dot' }, ball);

    // state
    const btn = $('#spinBtn'), again = $('#againBtn'), result = $('#result'), stage = $('#wheelStage'), burst = $('#burst');
    const countEl = $('#spinCount');
    let spins = 0; try { spins = parseInt(localStorage.getItem('ax-spins') || '0', 10) || 0; } catch (e) {}
    countEl.textContent = spins.toLocaleString();
    let angle = 0, ballAngle = 0, busy = false, winner = -1;
    let memoryBag = null;
    for (let k = 0; k < 22; k++) { const s = document.createElement('i'); burst.appendChild(s); }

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
    function fire() {
      burst.querySelectorAll('i').forEach(s => {
        const a = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 180;
        s.style.setProperty('--dx', Math.cos(a) * dist + 'px'); s.style.setProperty('--dy', Math.sin(a) * dist + 'px');
        s.style.setProperty('--rz', (Math.random() * 720 - 360) + 'deg'); s.style.setProperty('--d', Math.random() * 120);
      });
      burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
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
      const jitter = (Math.random() - 0.5) * step * 0.5;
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
      stage.style.setProperty('--tilt', '8deg');
      requestAnimationFrame(() => { rot.style.transform = `rotate(${angle}deg)`; orbit.style.transform = `rotate(${ballAngle}deg)`; });
      setTimeout(() => ball.classList.add('dropped'), bdur * 1000 - 150);
      setTimeout(() => {
        winner = pick; pockets[pick].classList.add('win');
        stage.style.setProperty('--tilt', '0deg');
        spins++; countEl.textContent = spins.toLocaleString(); try { localStorage.setItem('ax-spins', String(spins)); } catch (e) {}
        const fresh = !found.includes(pick);
        if (fresh) { found.push(pick); try { localStorage.setItem('ax-found', JSON.stringify(found)); } catch (e) {} }
        paintFound(fresh ? pick : -1);
        if(!reduce) fire();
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