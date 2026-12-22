{
const $ = s => document.querySelector(s);
const P = window.PRODUCTS, byHandle = Object.fromEntries(P.map(p => [p.handle, p]));
const money = n => '$' + n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const LIGHT = 'fully-metal-battery-powered-baja-light';
const BRAKE = { sur: 'surron-lbx-eride-oem-ultra-bee-brake-kit', tal: 'talaria-xxx-mx3-mx4-oem-ultra-bee-brake-kit', eb: 'ultra-bee-brake-for-e-bikes-macfox-super73-ridstar-and-more', tut: 'tuttio-yozma-footbrake-handbrake-kit', rear: 'pre-bled-tuttio-yozma-in-10-heybike-and-yozma-in-10-pro-ultra-bee-brakes-rear-brake' };
const BOLTS = 'titanium-bolt-kit';
// Bike, photo, parts that fit. A second value picks that option on the product page.
const BIKES = [
  ['Talaria MX3', 'talaria-mx3-frame-guards', [[LIGHT], [BRAKE.tal], ['talaria-mx3-frame-guards'], [BOLTS, 'Talaria MX3']]],
  ['Talaria MX4', 'talaria-mx4-frame-guards', [[LIGHT], [BRAKE.tal], ['talaria-mx4-frame-guards'], [BOLTS, 'Talaria MX4']]],
  ['Talaria MX5', 'talaria-mx5-frame-guards', [[LIGHT], ['talaria-mx5-frame-guards'], [BOLTS, 'Talaria MX5']]],
  ['Sur-Ron Light Bee X', 'sur-ron-light-bee-x-frame-guards', [[LIGHT], [BRAKE.sur, 'Light Bee X / E Ride'], ['sur-ron-light-bee-x-frame-guards'], [BOLTS, 'Sur-Ron Light Bee X']]],
  ['Sur-Ron Ultra Bee', 'sur-ron-ultra-bee-frame-guards', [[LIGHT], ['sur-ron-ultra-bee-frame-guards']]],
  ['E Ride Pro', BRAKE.sur, [[LIGHT], [BRAKE.sur, 'Light Bee X / E Ride']]],
  ['Tuttio / Yozma', BRAKE.tut, [[LIGHT], [BRAKE.tut], [BRAKE.rear]]],
  ['Super73 / Macfox', BRAKE.eb, [[LIGHT], [BRAKE.eb]]],
  ['Segway X160 / X260', BOLTS, [[LIGHT], [BOLTS, 'Segway X160']]]
];
const COLORS = { 'Clear (White)': '#f4f7ff', Amber: '#ff9d1e', Pink: '#ff4fae', Red: '#ff2f33', Purple: '#9a4dff', 'Golden Yellow': '#ffd21f', Blue: '#2f7bff', Black: '#26262c', Green: '#2fe06a', Orange: '#ff6a1a', 'Light Black': '#8c8c98', White: '#fff', Gray: '#8b8b93', Yellow: '#ffe11f', Teal: '#16b3a6', 'Light Blue': '#7cc8ff', 'Purple/Blue Color Shift': 'linear-gradient(120deg,#8a3dff,#2f7bff)', Chrome: 'linear-gradient(120deg,#fff,#8b8b93)', 'Flower Gray': '#b9b9bd' };

const inStock = p => p.variants.some(v => v.stock);
const low = p => Math.min(...p.variants.map(v => v.price));
const priceOf = (p, opt) => { const v = opt && p.variants.find(v => v.opts.includes(opt)); if (v) return money(v.price); const n = low(p); return (p.variants.some(v => v.price > n) ? 'From ' : '') + money(n); };
const status = p => `<span class="st${inStock(p) ? '' : ' out'}">${inStock(p) ? p.ships : 'Out of stock'}</span>`;
const link = (p, opt) => { const i = opt ? p.variants.findIndex(v => v.opts.includes(opt)) : -1; return `href="#product-${p.handle}"${i < 0 ? '' : ` data-v="${i}"`}`; };
const action = (p, opt) => !inStock(p) ? `<a class="b sm o" ${link(p, opt)}>See details</a>` : p.variants.length > 1 ? `<a class="b sm" ${link(p, opt)}>Choose options</a>` : `<button class="b sm" type="button" data-add="${p.variants[0].id}">Add to cart</button>`;
const card = (p, big) => `<article class="c${big ? ' big' : ''}"><a ${link(p)} tabindex="-1" aria-hidden="true"><img loading="lazy" src="${p.photos[0]}" alt=""></a><h3><a ${link(p)}>${p.name}</a></h3><small>${p.line}<br>${status(p)}</small><div class="cf"><span class="pr">${priceOf(p)}</span>${action(p)}</div></article>`;

// Motion hooks. fx.js fills these in; without it everything still works.
const FX = window.FX = {};
const morph = (update, o) => FX.morph ? FX.morph(update, o) : update();
const tell = (name, detail) => document.dispatchEvent(new CustomEvent('mx-' + name, { detail }));

let timer; const toast = t => { clearTimeout(timer); $('#toast').textContent = t; timer = setTimeout(() => $('#toast').textContent = '', 3600); };

/* Shop by bike */
const pickBike = i => {
  const [bike, photo, parts] = BIKES[i], list = parts.map(([h, o]) => [byHandle[h], o]), n = list.filter(([p]) => inStock(p)).length;
  [...$('#chips').children].forEach((c, j) => c.setAttribute('aria-pressed', j == i));
  $('#ft').textContent = 'Fits your ' + bike;
  $('#fn').textContent = `${list.length} parts fit. ${n} ${n == 1 ? 'is' : 'are'} ready to order now.`;
  $('#fi').src = byHandle[photo].photos[0]; $('#fi').alt = bike;
  $('#fl').innerHTML = list.map(([p, o]) => `<article class="row"><a ${link(p, o)} tabindex="-1" aria-hidden="true"><img src="${p.photos[0]}" alt=""></a><div><h3><a ${link(p, o)}>${p.name}</a></h3><small>${p.line}</small>${status(p)}</div><div class="ra"><span class="pr">${priceOf(p, o)}</span>${action(p, o)}</div></article>`).join('');
  $('#bk').selectedIndex = i; tell('bike');
};
$('#chips').innerHTML = BIKES.map((b, i) => `<button type="button" data-b="${i}" style="--i:${i}">${b[0]}</button>`).join('');
$('#bk').innerHTML = BIKES.map(b => `<option>${b[0]}</option>`).join('') + '<option>Something else</option>';
pickBike(1);

/* All parts */
const TABS = ['All', 'Lights', 'Protection', 'Brakes', 'Clothing'];
const showTab = t => {
  $('#tabs').innerHTML = TABS.map(x => `<button type="button" data-t="${x}" aria-pressed="${x == t}">${x}</button>`).join('');
  $('#gr').innerHTML = P.filter(p => t == 'All' || p.type == t).sort((a, b) => inStock(b) - inStock(a)).map(p => card(p, t == 'All' && p.handle == LIGHT)).join('');
};
showTab('All');

/* Baja light picker on the home page */
const light = byHandle[LIGHT], pick = [...light.variants.find(v => v.stock).opts];
const drawLight = () => {
  const v = light.variants.find(v => v.opts.every((o, i) => o == pick[i])), has = c => light.variants.some(v => v.opts[0] == c && v.stock), wide = pick[1] == 'Wide';
  document.documentElement.style.setProperty('--lens', COLORS[pick[0]]);
  $('#ln-n').textContent = pick[0] + (has(pick[0]) ? '' : ' (sold out)');
  $('#sw').innerHTML = light.options[0][1].map(c => `<button type="button" data-l="0" data-o="${c}" aria-label="${c}${has(c) ? '' : ', sold out'}" title="${c}" class="${has(c) ? '' : 'no'}" aria-pressed="${c == pick[0]}" style="background:${COLORS[c]}"></button>`).join('');
  [['#bs', 1], ['#cs', 2]].forEach(([s, i]) => $(s).innerHTML = light.options[i][1].map(o => `<button type="button" data-l="${i}" data-o="${o}" aria-pressed="${o == pick[i]}">${o}</button>`).join(''));
  $('#lp').textContent = money(v.price); $('#la').textContent = v.stock ? 'Add to cart' : 'Tell me when it’s back'; $('#la').dataset.add = v.stock ? v.id : '';
  $('#lst').textContent = v.stock ? 'In stock, ships same day' : 'This combo is sold out'; $('#lst').className = 'st' + (v.stock ? '' : ' out');
  $('#bm').setAttribute('rx', wide ? 460 : 270); $('#bm').setAttribute('ry', wide ? 230 : 300);
  FX.light = { hex: COLORS[pick[0]], clear: pick[0] == 'Clear (White)', wide }; tell('light');
};
drawLight();
FX.colors = light.options[0][1].map(c => [c, COLORS[c]]); FX.pick = c => { pick[0] = c; drawLight(); }; FX.picked = () => pick[0]; FX.bikes = BIKES.map(b => b[0]);

/* Product pages */
const SIZES = [['Length', 23.23, 24.02, 24.8, 25.59, 26.38], ['Shoulder', 25.59, 26.38, 27.17, 27.95, 28.74], ['Chest', 28.35, 29.13, 29.92, 30.71, 31.5], ['Sleeve', 21.65, 22.05, 22.44, 22.83, 23.23]];
let cur, sel, wanted = -1;
const drawChoice = () => {
  const v = cur.variants.find(v => v.opts.every((o, i) => o == sel[i]));
  document.querySelectorAll('.op').forEach((g, i) => [...g.children].forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.o == sel[i]);
    const ok = cur.variants.some(v => v.stock && v.opts.every((o, j) => o == (j == i ? b.dataset.o : i == 0 ? o : sel[j])));
    b.classList.toggle('no', !ok); b.setAttribute('aria-label', b.dataset.o + (ok ? '' : ', sold out'));
  }));
  $('#pp').textContent = money(v.price); $('#ps').textContent = v.stock ? cur.ships : 'Out of stock'; $('#ps').className = 'st' + (v.stock ? '' : ' out');
  $('#pa').textContent = v.stock ? 'Add to cart' : 'Tell me when it’s back'; $('#pa').dataset.add = v.stock ? v.id : '';
  $('#pa').classList.toggle('k', !v.stock);
  if (v.photo != null) showPhoto(v.photo);
};
const showPhoto = i => { const g = $('.ph'); g.scrollTo({ left: i * g.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
const drawProduct = p => {
  cur = p; sel = [...(p.variants[wanted] || p.variants.find(v => v.stock) || p.variants[0]).opts]; wanted = -1;
  const rel = P.filter(x => x.type == p.type && x != p).sort((a, b) => inStock(b) - inStock(a)).concat(byHandle[LIGHT], P.filter(inStock)).filter((x, i, a) => x != p && a.indexOf(x) == i).slice(0, 4);
  $('#product').innerHTML = `<div class="in"><a class="back" href="#shop">← All parts</a><div class="pd"><div class="pg"><div class="ph" tabindex="0" role="region" aria-label="Photos">${p.photos.map((s, i) => `<img src="${s}" ${i > 1 ? 'loading="lazy"' : ''} alt="${p.name}, photo ${i + 1} of ${p.photos.length}">`).join('')}</div>${p.photos.length > 1 ? `<div class="th">${p.photos.map((s, i) => `<button type="button" data-ph="${i}" aria-label="Show photo ${i + 1}" aria-pressed="${!i}"><img src="${s}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="pi"><h1>${p.name}</h1><p>${p.line}</p><div class="pp"><span class="pr" id="pp"></span><span class="st" id="ps" aria-live="polite"></span></div>
  ${p.options.map(([n, vs], i) => `<fieldset><legend>${n}</legend><div class="op">${vs.map(o => `<button type="button" data-i="${i}" data-o="${o}">${n == 'Color' && COLORS[o] ? `<i style="background:${COLORS[o]}"></i>` : ''}${o}</button>`).join('')}</div></fieldset>`).join('')}
  <button class="b w" type="button" id="pa"></button>${p.note ? `<p class="nb">${p.note}</p>` : ''}<ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
  ${p.bikes.length ? `<h2>Fits</h2><div class="bf">${p.bikes.map(b => `<span>${b}</span>`).join('')}</div>` : ''}
  ${p.type == 'Clothing' ? `<h2>Size guide, inches</h2><table class="sz"><tr><th></th>${['S', 'M', 'L', 'XL', '2XL'].map(s => `<th>${s}</th>`).join('')}</tr>${SIZES.map(r => `<tr>${r.map((c, i) => i ? `<td>${c.toFixed(1)}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>` : ''}</div></div></div>
  <section class="rel sec"><div class="in"><h2>You might also need</h2><div class="gr">${rel.map(x => card(x)).join('')}</div></div></section>`;
  const g = $('.ph');
  g.onscroll = () => { const i = Math.round(g.scrollLeft / g.clientWidth); document.querySelectorAll('.th button').forEach((b, j) => b.setAttribute('aria-pressed', i == j)); };
  g.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); showPhoto(Math.max(0, Math.min(p.photos.length - 1, Math.round(g.scrollLeft / g.clientWidth) + d))); } };
  drawChoice();
};
let shown = null, homeY = 0, tapped = false; history.scrollRestoration = 'manual';
const route = (first, src) => {
  const id = decodeURIComponent(location.hash.slice(1)), p = id.startsWith('product-') && byHandle[id.slice(8)], swap = shown !== (p ? p.handle : '');
  const from = src || (shown && $('.ph img')), returning = shown && !p && !tapped; tapped = false; closeMenu();
  if (!shown && p) homeY = scrollY;
  const update = () => {
    $('#home').hidden = !!p; $('#product').hidden = !p;
    document.title = (p ? p.name + ' · ' : '') + 'MxMotoDesignz redesign preview';
    if (p) { drawProduct(p); scrollTo({ top: 0, behavior: 'instant' }); }
    else if (returning) scrollTo({ top: homeY, behavior: 'instant' });
    else { const el = id && document.getElementById(id); el && id != 'top' ? el.scrollIntoView(swap ? { behavior: 'instant' } : {}) : scrollTo({ top: 0, behavior: 'instant' }); }
    tell('page', p);
  };
  const back = shown && !p && shown; shown = p ? p.handle : '';
  first === true || !swap ? update() : morph(update, { from, to: () => p ? $('.ph img') : back && $(`#gr a[href="#product-${back}"] img`) });
};
const closeMenu = () => { $('#nav').classList.remove('open'); $('#mb').setAttribute('aria-expanded', false); };
$('#mb').onclick = () => $('#mb').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));

/* Cart, remembered in this browser */
const variants = {}; P.forEach(p => p.variants.forEach(v => variants[v.id] = [p, v]));
let cart = {}; try { cart = JSON.parse(localStorage.getItem('mx-cart')) || {}; } catch (e) {}
for (const id in cart) if (!variants[id] || !(cart[id] > 0)) delete cart[id];
const drawCart = () => {
  let n = 0, total = 0;
  $('#ci').innerHTML = Object.entries(cart).map(([id, q]) => { const [p, v] = variants[id]; n += q; total += q * v.price; return `<div class="li"><img src="${p.photos[v.photo || 0]}" alt=""><div><b>${p.name}</b><small>${v.opts.join(', ') || p.line}</small><div class="qt"><button type="button" data-q="-1" data-id="${id}" aria-label="One less">−</button><span>${q}</span><button type="button" data-q="1" data-id="${id}" aria-label="One more">+</button></div></div><b>${money(Math.round(q * v.price * 100) / 100)}</b></div>`; }).join('') || '<p>Your cart is empty.</p>';
  $('#ct').textContent = money(Math.round(total * 100) / 100); $('#cb').textContent = `Cart (${n})`; $('#co').disabled = !n; $('#cn').hidden = true;
  try { localStorage.setItem('mx-cart', JSON.stringify(cart)); } catch (e) {}
};
drawCart();

let source = null;
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.b) { pickBike(+d.b); $('#fit').scrollIntoView(); }
  if (d.t) morph(() => showTab(d.t), { cards: true });
  if (d.tab) showTab(d.tab);
  if (d.l) { pick[+d.l] = d.o; drawLight(); }
  if (d.i) { sel[+d.i] = d.o; drawChoice(); }
  if (d.ph) showPhoto(+d.ph);
  if ('add' in d) { if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; const open = () => { drawCart(); $('#dg').open || $('#dg').showModal(); }; FX.fly ? FX.fly(t, variants[d.add][0].photos[variants[d.add][1].photo || 0], open) : open(); } else toast('Preview: this would email you when it’s back in stock.'); }
  if (d.q) { cart[d.id] += +d.q; if (cart[d.id] < 1) delete cart[d.id]; drawCart(); }
  const h = t.getAttribute('href');
  if (h && h[0] == '#') { tapped = h != location.hash; wanted = d.v ? +d.v : -1; source = h.startsWith('#product-') && t.closest('.c,.row')?.querySelector('img'); if (h == location.hash) { e.preventDefault(); route(); } }
});
$('#cb').onclick = () => $('#dg').showModal();
$('#cx').onclick = () => $('#dg').close();
$('#dg').onclick = e => { if (e.target == $('#dg')) $('#dg').close(); };
$('#co').onclick = () => $('#cn').hidden = false;
$('#cf').onsubmit = e => { e.preventDefault(); toast('Preview: nothing was sent. The finished site would send this to the shop.'); };
addEventListener('hashchange', () => { const s = source; source = null; route(false, s); });
route(true);
}
