// All the motion on the site. Runs after app.js and only adds to it.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, FX = window.FX, on = root.classList.contains('fx'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, follow = (dt, k) => 1 - Math.exp(-dt * k), ease = x => 1 - (1 - clamp(x)) ** 3;

/* One frame loop. Tasks run only while their section is on screen. */
const tasks = new Set(); let last = 0, running = false, speed = 0, lastY = scrollY;
const frame = now => {
  const dt = clamp((now - last) / 1000, .001, .05); last = now;
  speed = lerp(speed, (scrollY - lastY) / dt, follow(dt, 9)); lastY = scrollY;
  tasks.forEach(f => f(dt, now / 1000)); running = tasks.size > 0; if (running) requestAnimationFrame(frame);
};
const start = () => { if (!running) { running = true; last = performance.now(); lastY = scrollY; requestAnimationFrame(frame); } };
const whileSeen = (el, task, margin = '80px') => new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? (tasks.add(task), start()) : tasks.delete(task); }), { rootMargin: margin }).observe(el);
const through = el => { const r = el.getBoundingClientRect(); return clamp((innerHeight - r.top) / (innerHeight + r.height)); };
const dpr = max => Math.min(devicePixelRatio || 1, max);
const fit = (c, w, h, d) => { if (c.width != Math.round(w * d) || c.height != Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } };

/* Headlights: pin the glow to the lamps in the photo, whatever the crop */
const hero = $('.hero'), hz = $('.hz'), hi = $('.hz img');
const pin = () => {
  if (!hi.naturalWidth || !hi.clientWidth) return; const w = hi.clientWidth, h = hi.clientHeight, s = Math.max(w / hi.naturalWidth, h / hi.naturalHeight), [px, py] = getComputedStyle(hi).objectPosition.split(' ').map(v => parseFloat(v) / 100);
  $$('.hl').forEach(l => { l.style.left = (w - hi.naturalWidth * s) * px + l.dataset.x * hi.naturalWidth * s + 'px'; l.style.top = (h - hi.naturalHeight * s) * py + l.dataset.y * hi.naturalHeight * s + 'px'; });
  const a = $('.hl').getBoundingClientRect(), b = hero.getBoundingClientRect(); hero.style.setProperty('--lx', a.left - b.left + 'px'); hero.style.setProperty('--ly', a.top - b.top + 'px');
};
hi.complete ? pin() : hi.addEventListener('load', pin); addEventListener('resize', pin); setTimeout(pin, 2000);

if (on) {
  // The intro plays once per visit, not every time you come back from a product
  const been = () => root.classList.add('been'); setTimeout(been, 3600); document.addEventListener('mx-page', e => e.detail && been());

  /* Petals, the same ones lying around the bike in the photo */
  const pc = $('#pt'), g = pc.getContext('2d'); let wind = 0, px = 0;
  const petals = Array.from({ length: innerWidth < 760 ? 13 : 26 }, () => ({ x: Math.random(), y: Math.random(), z: .45 + Math.random() * .9, a: Math.random() * 7, s: Math.random() * 7, v: .5 + Math.random() }));
  hero.addEventListener('pointermove', e => { wind = clamp(wind + (e.clientX - px) * .012, -3, 3); px = e.clientX; });
  whileSeen(hero, (dt, t) => {
    const w = hero.clientWidth, h = hero.clientHeight, d = dpr(1.5); if (!h) return; fit(pc, w, h, d); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); wind *= 1 - dt * 1.2;
    for (const p of petals) {
      p.y += (.045 + .05 * p.z) * dt * p.v + speed * dt * -.00012 * p.z; p.x += (Math.sin(t * .8 + p.s) * .018 - .012 + wind * .05 * p.z) * dt; p.a += dt * p.v * 1.4;
      if (p.y > 1.05) { p.y = -.05; p.x = Math.random() * 1.1; } if (p.y < -.08) p.y = 1.04; if (p.x < -.05) p.x = 1.05; if (p.x > 1.05) p.x = -.05;
      const r = 7 * p.z; g.save(); g.translate(p.x * w, p.y * h); g.rotate(p.a); g.scale(1, .45 + .5 * Math.abs(Math.sin(p.a * 1.3))); g.globalAlpha = .55 + .35 * clamp(p.z - .4);
      g.fillStyle = '#a98cff'; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(-r * .2, -r * .95, r, -r * .5); g.quadraticCurveTo(r * .65, 0, r, r * .5); g.quadraticCurveTo(-r * .2, r * .95, -r, 0); g.fill();
      g.fillStyle = '#d6c8ff'; g.beginPath(); g.ellipse(r * .25, 0, r * .42, r * .18, 0, 0, 7); g.fill(); g.restore();
    }
    const p = clamp(scrollY / h); $('.ht').style.transform = `translateY(${p * h * .14}px)`; $('.hz').style.translate = `0 ${p * h * .1}px`;
  }, '0px');

  /* Strip of bikes, faster when you scroll faster */
  const mt = $('#mt'), set = FX.bikes.map(b => `<span>${b}</span>`).join(''); mt.innerHTML = set + set + set; let mx = 0;
  whileSeen($('.mq'), dt => { const w = mt.scrollWidth / 3; if (!w) return; mx = (mx - (70 + clamp(Math.abs(speed) * .5, 0, 900)) * dt * (speed < -60 ? -1 : 1)) % w; if (mx > 0) mx -= w; mt.style.transform = `translateX(${mx}px) skewX(${clamp(speed * -.006, -14, 14)}deg)`; });

  /* Reveals */
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const c = e.target.classList; c.add('seen'); setTimeout(() => { c.remove('rv', 'seen', 'rv-up', 'rv-left', 'rv-head', 'rv-card'); e.target.style.removeProperty('--d'); }, 1500); }), { rootMargin: '0px 0px -8% 0px' });
  const reveal = (sel, kind, gap = 0, group = 99) => $$(sel).forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight || !el.offsetParent) return; el.style.setProperty('--d', (i % group) * gap + 's'); el.classList.add('rv', 'rv-' + kind); io.observe(el); });
  reveal('#home h2', 'head'); reveal('.fh p,.lg h2~p,.lg fieldset,.buy,.kl,.gt>p,.gt>.b,.bc p,.bc .b,.tabs', 'up', 0); reveal('#fl .row', 'left', .08); reveal('.gt dl div', 'left', .09); reveal('.ship dl div', 'left', .07); reveal('details', 'up', .07); reveal('#cf>*', 'up', .05); reveal('#gr .c', 'card', .07, 4);
  document.addEventListener('mx-page', e => { if (!e.detail) return; $$('.pi>*').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateX(44px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90 + i * 45, easing: 'cubic-bezier(.16,.9,.2,1)', fill: 'backwards' })); reveal('.rel .c', 'card', .07, 4); });

  /* Picking a bike: the photo wipes, the parts ride in */
  let prev = $('#fi').src;
  document.addEventListener('mx-bike', () => {
    const img = $('#fi'), box = $('.fw'); if (img.src != prev) { $$('.fw .old').forEach(o => o.remove()); const o = new Image(); o.src = prev; o.alt = ''; o.className = 'old'; box.append(o); prev = img.src;
      o.animate([{ clipPath: 'polygon(0 0,130% 0,100% 100%,-30% 100%)' }, { clipPath: 'polygon(130% 0,130% 0,100% 100%,100% 100%)' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = () => o.remove();
      img.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,.9,.2,1)' }); }
    $$('#fl .row').forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateX(70px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120 + i * 75, easing: 'cubic-bezier(.16,.9,.2,1)', fill: 'backwards' }));
  });

  /* Cards lean toward the mouse */
  if (fine) document.addEventListener('pointermove', e => { const a = e.target.closest?.('.c>a'); $$('.c>a[data-tilt]').forEach(x => { if (x != a) { x.style.transform = ''; delete x.dataset.tilt; } }); if (!a) return; const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; a.dataset.tilt = 1; a.style.setProperty('--mx', x * 100 + '%'); a.style.setProperty('--my', y * 100 + '%'); a.style.transform = `perspective(700px) rotateX(${(.5 - y) * 13}deg) rotateY(${(x - .5) * 15}deg) translateY(-4px)`; }, { passive: true });

  /* The photo you tap flies into place on the next page, and cards slide around when you filter */
  if (document.startViewTransition) FX.morph = (update, { from, to, cards } = {}) => {
    const near = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width ? el : null; }, named = [];
    const name = (el, n) => { if (el) { el.style.viewTransitionName = n; named.push(el); } }, tag = () => $$('#gr .c').forEach(c => near(c) && name(c, 'c-' + c.querySelector('a').hash.slice(9))), clear = () => named.splice(0).forEach(el => el.style.viewTransitionName = '');
    cards ? tag() : name(near(from), 'shot');
    const v = document.startViewTransition(() => { clear(); update(); cards ? tag() : name(near(to?.()), 'shot'); }); v.finished.finally(clear); v.ready.catch(() => {});
  };

  /* Parts fly into the cart */
  FX.fly = (btn, src, done) => {
    const host = btn.closest('.c,.row,.pd,.light'), pic = host?.querySelector('.c>a img,.row>a img,.ph img,.l3') || btn, a = pic.getBoundingClientRect(), b = $('#cb').getBoundingClientRect(), s = Math.min(a.width, a.height, 320), im = new Image(); im.src = src; im.alt = ''; im.className = 'fly';
    const x = a.left + a.width / 2 - s / 2, y = clamp(a.top + a.height / 2 - s / 2, 0, innerHeight - s * .5), dx = b.left + b.width / 2 - x - s / 2, dy = b.top + b.height / 2 - y - s / 2; Object.assign(im.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px' }); document.body.append(im);
    im.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .35}px,${dy * .35 - 70}px) scale(.72) rotate(-10deg)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(16deg)`, opacity: .5 }], { duration: 620, easing: 'cubic-bezier(.5,.05,.3,1)' }).onfinish = () => { im.remove(); const c = $('#cb'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); setTimeout(done, 190); };
  };

  /* Scroll-driven bits */
  const bolt = $('.bolt'), gi = $('.gi'); whileSeen(bolt, () => bolt.style.setProperty('--p', clamp(through(bolt) * 1.5 - .15).toFixed(3))); whileSeen(gi, () => gi.style.setProperty('--p', through(gi).toFixed(3)));
  const bar = () => $('#sp').style.transform = `scaleX(${clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight))})`; addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar);

  /* The bike rides through. Wheels turn exactly as far as it travels; scroll hard and it wheelies. */
  const ship = $('.ship'), ride = $('.ride'), trk = $('.trk'), dc = $('#dirt'), dg = dc.getContext('2d'), wheels = [['.fw1', .16], ['.rw', .1395], ['.fr', .16], ['.rr', .1395]].map(([s, r]) => [$(s).children, r]); let x = null, wh = 0, ang = 0, mud = [];
  whileSeen(ship, (dt, t) => {
    const W = ship.clientWidth, H = ship.clientHeight, bw = ride.clientWidth; if (!bw) return; const p = clamp((through(ship) - .2) / .72), goal = lerp(W + bw * .1, -bw * 1.15, p); if (x == null || Math.abs(goal - x) > W * 2) x = goal;
    const step = (goal - x) * follow(dt, 5), v = step / dt / bw; x += step; ang += step / (bw * .15) * 57.3; const quick = clamp(Math.abs(v) / 2.4); wh = lerp(wh, clamp((-v - 1.1) * 9, 0, 21), follow(dt, 6));
    ride.style.transform = `translate(${x.toFixed(1)}px,${(Math.sin(t * 38) * Math.min(1.6, Math.abs(v)) * 1.1).toFixed(2)}px) rotate(${(5.4 + wh).toFixed(2)}deg)`;
    wheels.forEach(([[a, b], r]) => { a.style.transform = b.style.transform = `rotate(${(ang * .15 / r).toFixed(1)}deg)`; a.style.opacity = 1 - quick * .85; b.style.opacity = quick; });
    const cx = x + bw * .85, gy = H - parseFloat(getComputedStyle(trk).bottom) - 6; trk.style.setProperty('--tx', Math.max(0, cx) + 'px');
    if (v < -.25 && cx > 0 && cx < W + 40) for (let i = 0; i < Math.min(5, -v * 2.2); i++) mud.push({ x: cx + Math.random() * 14, y: gy, vx: (120 + Math.random() * 420) * Math.min(1.8, -v), vy: -(90 + Math.random() * 380) * Math.min(1.5, -v * .8 + .3), r: 1.4 + Math.random() * 4.4, l: 1 });
    const d = dpr(1.5); fit(dc, W, H, d); dg.setTransform(d, 0, 0, d, 0, 0); dg.clearRect(0, 0, W, H); dg.fillStyle = '#3a2410';
    mud = mud.filter(m => (m.l -= dt * .9) > 0 && m.y < gy + 5).slice(-160); mud.forEach(m => { m.vy += 1050 * dt; m.x += m.vx * dt; m.y += m.vy * dt; dg.globalAlpha = Math.min(1, m.l * 1.6); dg.beginPath(); dg.ellipse(m.x, m.y, m.r * 1.25, m.r, m.x * .1, 0, 7); dg.fill(); });
  });
} else { $('#mt').innerHTML = FX.bikes.map(b => `<span>${b}</span>`).join('').repeat(2); const r = $('.ride'); r.style.transform = 'translateX(8vw) rotate(5.4deg)'; $$('.ride .f').forEach(i => i.remove()); }

/* The 3D light. Loads only when you get near it; if 3D is not available the drawing stays. */
const sec = $('.light'), stage = $('.l3'), cv = $('#l3');
const glow = () => { const a = sec.getBoundingClientRect(), b = stage.getBoundingClientRect(), cx = b.left - a.left + b.width / 2, cy = b.top - a.top + b.height / 2; if (b.width) { sec.style.setProperty('--cx', cx + 'px'); sec.style.setProperty('--cy', cy + 'px'); } return [a, b, cx, cy]; }; glow(); addEventListener('resize', glow);
new IntersectionObserver(async (es, ob) => {
  if (!es.some(e => e.isIntersecting)) return; ob.disconnect();
  let L; try { const m = await import('./light3d.js?v=4'); L = m.createLight(cv); } catch (e) { cv.remove(); return; }
  let quality = 1, slow = 0, seen = 0; // drops the resolution on devices that cannot keep up
  const place = () => { const [a, b, cx, cy] = glow(); if (!b.width) return; const h = a.width < 760 ? Math.min(a.height, b.bottom - a.top + 30) : a.height; cv.style.height = h + 'px'; L.size(a.width, h, cx, cy, Math.min(b.width * .82, 620), dpr(a.width > 900 ? 1.5 : 2) * quality); };
  const look = () => { L.set(FX.light.hex, FX.light.clear, FX.light.wide); if (!on) draw(.016, 0); };
  let power = on ? 0 : 1, lit = 0, spin = 0, vel = 0, tx = 0, ty = 0, px = 0, py = 0, drag = null, yaw = on ? Math.PI * 1.08 : -.32;
  const draw = (dt, t) => {
    if (on) {
      seen++; if (seen > 8) slow = lerp(slow, dt > .038 ? 1 : 0, .12); if (slow > .8 && quality > .5) { quality *= .72; slow = 0; seen = 0; place(); }
      const r = stage.getBoundingClientRect(), p = clamp((innerHeight - r.top - r.height * .25) / (innerHeight * .62)), goal = lerp(Math.PI * 1.08, -.3, ease(p)); yaw = lerp(yaw, goal, follow(dt, 7));
      lit = p > .72 ? lit + dt : p < .5 ? 0 : lit; const f = lit; power = lerp(power, f == 0 ? 0 : f < .07 ? 1 : f < .13 ? .08 : f < .22 ? .9 : f < .3 ? .12 : 1, follow(dt, 38));
      if (drag == null) { spin += vel * dt; vel *= 1 - dt * 1.6; const home = Math.round(spin / 6.2832) * 6.2832; if (Math.abs(vel) < .8) spin = lerp(spin, home, follow(dt, 2.2)); }
      tx = lerp(tx, px, follow(dt, 5)); ty = lerp(ty, py, follow(dt, 5));
      L.yaw = yaw + spin + tx * .55 + Math.sin(t * .7) * .05; L.pitch = ty * .32 + Math.sin(t * .9) * .025 + .06; L.bob = Math.sin(t * 1.1) * .05;
    } else { L.yaw = yaw + spin; L.pitch = .06; }
    const face = L.render(power, on ? dt : 1); sec.style.setProperty('--pow', (power * (.35 + .65 * face)).toFixed(3));
  };
  place(); look(); addEventListener('resize', () => { place(); if (!on) draw(.016, 0); }); new ResizeObserver(place).observe(sec); document.addEventListener('mx-light', look);
  if (fine) sec.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); px = clamp((e.clientX - r.left - r.width / 2) / innerWidth * 1.6, -1, 1); py = clamp((e.clientY - r.top - r.height / 2) / innerHeight * 1.6, -1, 1); });
  stage.addEventListener('pointerdown', e => { drag = e.clientX; vel = 0; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (drag == null) return; const d = (e.clientX - drag) * .011; drag = e.clientX; spin += d; vel = lerp(vel, d * 60, .35); if (!on) draw(.016, 0); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(n, () => drag = null);
  cv.addEventListener('webglcontextlost', () => { stage.classList.remove('on'); cv.hidden = true; });
  stage.classList.add('on'); on ? whileSeen(stage, draw, '40px') : draw(.016, 0); FX.l3 = L;
}, { rootMargin: '900px' }).observe(sec);

/* Kill the lights: the whole site goes dark and you aim the beam */
const dark = $('#dark'), ctl = $('#bar'); let bx = 0, by = 0, gx = 0, gy = 0, ra = 0, rb = 0, idle = 0;
const dots = () => $('#dots').innerHTML = FX.colors.map(([c, h]) => `<button type="button" data-dot="${c}" aria-label="${c} lens" title="${c}" aria-pressed="${c == FX.picked()}"><i style="background:${h}"></i></button>`).join('');
const beam = (dt, t) => {
  idle += dt; const w = innerWidth, h = innerHeight, wide = FX.light.wide; let X = gx, Y = gy; if (on && !fine && idle > 2.5) { X = w * (.5 + .3 * Math.sin(t * .9)); Y = h * (.42 + .14 * Math.sin(t * 1.3)); }
  const k = on ? follow(dt, 13) : 1; bx = lerp(bx, X, k); by = lerp(by, Y, k); const m = Math.max(w, 700); ra = lerp(ra, wide ? m * .56 : m * .34, on ? follow(dt, 5) : 1); rb = lerp(rb, wide ? h * .46 : m * .34, on ? follow(dt, 5) : 1);
  dark.style.cssText = `--lens:${FX.light.hex};--x:${bx.toFixed(1)}px;--y:${by.toFixed(1)}px;--a:${ra.toFixed(0)}px;--b:${rb.toFixed(0)}px`;
};
const aim = e => { const p = e.touches ? e.touches[0] : e; if (!p) return; gx = p.clientX; gy = p.clientY; idle = 0; };
const night = go => {
  dark.hidden = ctl.hidden = !go; root.classList.toggle('night', go); const f = go ? addEventListener : removeEventListener; f('pointermove', aim, { passive: true }); f('touchmove', aim, { passive: true }); f('touchstart', aim, { passive: true });
  if (go) { gx = bx = innerWidth / 2; gy = by = innerHeight * .42; ra = rb = 0; idle = 0; dots(); const d = $('#dots [aria-pressed=true]'); d && ($('#dots').scrollLeft = d.offsetLeft - 60); tasks.add(beam); start(); } else tasks.delete(beam);
};
$('#kl').onclick = e => { night(true); aim(e.clientX ? e : { clientX: innerWidth / 2, clientY: innerHeight * .42 }); $('#lo').focus({ preventScroll: true }); };
$('#lo').onclick = () => { night(false); $('#kl').focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key == 'Escape' && !dark.hidden && !$('#dg').open) night(false); });
$('#dots').onclick = e => { const b = e.target.closest('button'); if (b) { FX.pick(b.dataset.dot); $$('#dots button').forEach(x => x.setAttribute('aria-pressed', x == b)); } };
