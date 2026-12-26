{
const $ = i => document.getElementById(i), A = window.AURUM, P = window.PRODUCTS, keys = Object.keys(P), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
const link = (x, u, c) => { const a = el('a', x, c); if (/^(https:\/\/|#)/.test(u)) a.href = u; return a; };
const day = s => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const usd = (n, d = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const over = Date.now() > Date.parse(A.offer.ends), price = { ...A.prices, ...(over ? A.offer.after : {}) };
for (const e of document.querySelectorAll('[data-offer]')) e.hidden = over;
function tabs(host, items, pick, first) {
  const bs = items.map(([k, label]) => { const b = el('button', label); b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = () => go(k); host.append(b); return [k, b]; });
  const go = (k, quiet) => { for (const [q, b] of bs) { b.setAttribute('aria-selected', q === k); b.tabIndex = q === k ? 0 : -1; if (q === k && !quiet) host.scrollTo({ left: b.offsetLeft - host.offsetLeft - 40 }); } pick(k, quiet); };
  host.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = bs.findIndex(([, b]) => b === document.activeElement), n = bs[(i + d + bs.length) % bs.length]; go(n[0]); n[1].focus(); });
  go(first, true); return go;
}

/* free EA for referrals */
const F = A.free, any = F?.robot === 'any', gifts = any ? Object.keys(P).filter(k => !P[k].soon) : P[F?.robot] ? [F.robot] : [];
if (F?.on && gifts.length) {
  const name = any ? 'any Aurum EA' : P[gifts[0]].full;
  for (const e of document.querySelectorAll('[data-free]')) e.textContent = name;
  $('free-img').replaceChildren(...gifts.map(k => Object.assign(new Image(), { src: `img/cover-${k}.webp`, alt: P[k].full })));
  $('free-msg').href = 'https://t.me/Zenith_Tradee?text=' + encodeURIComponent(`Hi, I opened a Vantage account with your link. The EA I would like: ${any ? '' : name}\nMy account number: `);
}
else { $('free').hidden = true; for (const e of document.querySelectorAll('[data-freelink]')) e.hidden = true; }

/* products and the rotating box */
let ry = 27, rx = -5, vy = 0, grab = null, play = !calm;
const goE = tabs($('etabs'), keys.map(k => [k, P[k].name]), editions, 'nexus');
tabs($('ptabs'), keys.map(k => [k, P[k].name]), k => {
  const p = P[k], s = $('algorithms').style; for (const [n, v] of [['--a', p.a], ['--glow', p.glow], ['--btn', p.btn], ['--btnt', p.btnt]]) v ? s.setProperty(n, v) : s.removeProperty(n);
  $('cover').src = `img/cover-${k}.webp`; $('cover').alt = p.full + ' box'; $('bname').textContent = p.full; $('sp1').textContent = $('sp2').textContent = p.full.toUpperCase();
  const mk = el('div', null, 'mk'), row = el('div', null, 'row'), ls = el('div', null, 'links'); mk.append(el('b', p.market), el('span', 'MetaTrader 5')); row.append(p.soon ? link('Ask about the launch', 'https://t.me/Zenith_Tradee', 'btn main') : link('Buy on MQL5', M + p.buy, 'btn main')); if (p.free) row.append(link('Get the free LTE', M + p.free, 'btn'));
  const pr = link('See pricing', '#pricing'); pr.onclick = () => goE(k); ls.append(pr, link('Compare EAs', '#match')); if (!p.soon) ls.append(link('Installation', '#install')); const bi = TESTS.findIndex(t => t.k === k); if (bi >= 0) { const bl = link('Backtests', '#reports'); bl.onclick = () => { $('bt').value = bi; report(); }; ls.append(bl); } dispatchEvent(new CustomEvent('aurum:product', { detail: k })); $('info').replaceChildren(el('span', p.status, 'st'), el('h3', p.full), el('p', p.text), mk, row, ls);
}, 'nexus');
const st = $('stage'), turn = () => { $('box').style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; }; turn();
st.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; st.setPointerCapture(e.pointerId); });
st.addEventListener('pointermove', e => { if (!grab) return; vy = (e.clientX - grab[0]) * .5; ry += vy; rx = Math.max(-35, Math.min(35, rx - (e.clientY - grab[1]) * .3)); grab = [e.clientX, e.clientY]; turn(); });
for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, () => { grab = null; });

/* comparison */
const chosen = ['nexus', 'ennead', 'titan'];
function compare() {
  const t = $('cmp'), hd = el('tr'); t.replaceChildren(hd); hd.append(el('th', 'Product'));
  chosen.forEach((k, i) => { const h = el('th'), d = el('div', null, 'sel'), im = el('img'), s = el('select'); im.src = `img/cover-${k}.webp`; im.alt = ''; s.id = 'cmp-' + i; s.setAttribute('aria-label', 'Product ' + (i + 1)); for (const q of keys) s.add(new Option(P[q].name, q, false, q === k)); s.onchange = () => { const o = chosen.indexOf(s.value); if (o >= 0) chosen[o] = chosen[i]; chosen[i] = s.value; compare(); $('cmp-' + i).focus(); }; d.append(im, s); h.append(d); hd.append(h); });
  const rows = CMP.map((l, i) => [l, ...chosen.map(k => P[k].cmp[i])]); rows.push(['Price', ...chosen.map(k => P[k].soon ? price[k] + ', coming soon' : price[k] + (P[k].free ? ', or free LTE' : ''))]);
  for (const [l, ...v] of rows) { if ($('diff').checked && new Set(v).size === 1) continue; const r = el('tr'), h = el('th', l); h.scope = 'row'; r.append(h, ...v.map(x => el('td', x))); t.append(r); }
}
$('diff').onchange = compare; compare();

/* resource tabs, linked to the address */
const panels = [...document.querySelectorAll('[data-p]')]; for (const p of panels) p.id = 'panel-' + p.dataset.p;
const goR = tabs($('rtabs'), panels.map(p => [p.dataset.p, p.dataset.t]), (k, q) => { for (const p of panels) { p.hidden = p.dataset.p !== k; if (!p.hidden) $('rtitle').textContent = p.dataset.t; } if (k === 'reports') report(); if (!q) history.replaceState(null, '', '#' + k); }, 'match');
const route = () => { const k = location.hash.slice(1); if (panels.some(p => p.dataset.p === k)) { goR(k); $('resources').scrollIntoView(); } };
addEventListener('hashchange', route);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; $('menu').open = false; if (a.hash === location.hash) route(); });

/* backtests */
TESTS.forEach((t, i) => $('bt').add(new Option(t.name, i)));
function report() {
  const t = TESTS[$('bt').value || 0], fill = (id, r) => $(id).replaceChildren(...r.map(([l, v]) => { const d = el('div'); d.append(el('span', l), el('b', v)); return d; }));
  $('bt-name').textContent = t.name; $('bt-meta').textContent = `${t.from} to ${t.to}. ${t.meta}.`; fill('bt-a', t.a); fill('bt-b', t.b); $('bt-plot').hidden = !t.curve; $('bt-tw').hidden = !t.rows;
  $('bt-t').replaceChildren(...(t.rows ? [t.head, ...t.rows] : []).map((r, i) => { const tr = el('tr'); tr.append(...r.map((v, j) => el(i && j ? 'td' : 'th', v))); return tr; }));
  $('bt-note').textContent = (t.note ? t.note + ' ' : '') + (t.curve ? `The curve was read off the ${t.mt5 ? 'MT5 ' : ''}report, so points between the start and end are approximate. Balance leaves out open losses. ` : '') + 'Live costs and fills can differ. Past results do not predict future returns.';
  if (!t.curve) return; $('bt-from').textContent = t.from; $('bt-to').textContent = t.to;
  const s = $('bt-svg'), w = s.clientWidth || 900, h = 240, c = t.curve, mx = Math.max(...c) * 1.05, X = i => 6 + i / (c.length - 1) * (w - 12), Y = v => h - 6 - v / mx * (h - 14), pts = c.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = `<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e6bd73" stop-opacity=".38"/><stop offset="1" stop-color="#e6bd73" stop-opacity="0"/></linearGradient></defs>${[.25, .5, .75, 1].map(q => `<path d="M0 ${h * q - 1}H${w}" stroke="#ffffff1c"/>`).join('')}<polygon points="6,${h} ${pts} ${w - 6},${h}" fill="url(#gr)"/><polyline points="${pts}" fill="none" stroke="#f0cd88" stroke-width="2" stroke-linejoin="round"/><circle id="dot" r="5" fill="#fff0c9"/>`;
  const at = i => { $('dot').setAttribute('cx', X(i)); $('dot').setAttribute('cy', Y(c[i])); $('bt-at').textContent = (i && i < c.length - 1 ? 'about ' : '') + usd(c[i]); }; at(c.length - 1);
  s.onpointermove = e => { const q = s.getBoundingClientRect(); at(Math.max(0, Math.min(c.length - 1, Math.round((e.clientX - q.left - 6) / (q.width - 12) * (c.length - 1))))); }; s.onpointerleave = () => at(c.length - 1);
}
$('bt').onchange = report; let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw && !$('panel-reports').hidden) { rw = innerWidth; report(); } });

/* live accounts */
for (const a of A.accounts) {
  const r = el('div', null, 'lrow'), im = el('img'), k = keys.find(q => P[q].full === a.robot); if (k) im.src = `img/cover-${k}.webp`; im.alt = ''; r.append(im, el('b', a.robot));
  if (!a.links.length) r.append(el('p', 'No public account yet'));
  else { const l = el('div', null, 'row'); a.links.forEach(([t, u]) => l.append(link(t, u))); r.append(el('p', `${a.type} account, ${a.broker}, ${usd(a.deposit)}. Growth ${a.growth < 0 ? '−' : '+'}${Math.abs(a.growth)}%, largest drawdown ${a.drawdown}%, ${a.trades} trades. Checked ${day(a.checked)}.`), l); }
  $('lives').append(r);
}
if (A.reviews.length) $('revs').replaceChildren(...A.reviews.map(r => { const f = el('div', null, 'card'), c = el('p'); f.style.marginBottom = '18px'; c.append(`${+r.stars} out of 5. ${r.name}, ${r.robot}, ${day(r.date)}. `, link('Read it on MQL5', r.link)); f.append(el('p', r.text), c); return f; }));

/* pricing */
function editions(k) {
  const p = P[k], card = (n, tag, cost, sub, list, text, id, hot) => { const c = el('article', null, 'card' + (hot ? ' hot' : '')), u = el('ul'), h = el('div', null, 'head'); h.append(el('h3', n), el('span', tag, 'small')); u.append(...list.map(x => el('li', x))); c.append(h, el('div', cost, 'price'), el('p', sub), u, link(p.soon ? 'Ask about the launch' : text, p.soon ? 'https://t.me/Zenith_Tradee' : M + id, 'btn' + (hot ? ' main' : ''))); return c; };
  const out = [], promo = k in A.offer.after; if (F?.on) $('edfree').hidden = !!p.soon;
  if (p.free) out.push(card(p.lte, p.market, 'Free', 'MetaTrader 5, on MQL5', ['Fixed 0.01 lot on every trade', 'Lot size and risk are preset', 'Same strategy as the paid edition'], 'Free download on MQL5', p.free));
  out.push(card(p.name, 'Full edition', price[k], promo ? (over ? 'For the next 10 copies, then it rises to $999' : 'Until 5 January, with a second EA included') : p.free ? 'Launch price for the first 100 copies' : 'One payment, on MQL5', p.list, 'Buy on MQL5', p.buy, true));
  out.splice(p.free ? 1 : 0, 0, card(p.name + ' rental', 'One month', price.rent, 'A month, on MQL5', ['Try it before you buy', 'Same features as buying'], 'Rent on MQL5', p.buy));
  $('eds').replaceChildren(...out);
  $('ednote').textContent = promo ? (over ? 'There is no free LTE edition.' : 'After 5 January the price is $125 for 10 copies, then it rises to $999. Choose Titan Ultra or Shogun Ultra as your second EA. There is no free LTE edition.') : p.free ? 'See MQL5 for the current price and licence terms.' : (p.soon ? 'Not on sale yet. ' : '') + 'There is no free LTE edition.';
}

/* risk calculator */
const N = i => Math.max(0, +$(i).value || 0);
function calc() { const loss = N('c-tick') ? (N('c-stop') / N('c-tick') * N('c-val') + N('c-fee')) * N('c-lot') : 0; $('c-out').textContent = usd(loss, 2); $('c-pct').textContent = N('c-bal') ? (loss / N('c-bal') * 100).toFixed(2) + '% of balance' : 'Enter your balance'; }
$('calc').addEventListener('input', calc); $('calc').addEventListener('submit', e => e.preventDefault()); $('calc').addEventListener('reset', () => setTimeout(calc)); calc();

/* dial */
let o = ''; for (let i = 0; i < 120; i++) o += `<path transform="rotate(${i * 3} 200 200)" d="M200 ${i % 5 ? 44 : 36}V54" stroke="#e6bd73" stroke-opacity="${i % 5 ? .4 : .9}"/>`;
$('orb').innerHTML = `<circle cx="200" cy="200" r="192" fill="none" stroke="#e6bd7355"/><g>${o}${[20, 110, 165, 245, 320].map(a => `<circle transform="rotate(${a} 200 200)" cx="200" cy="8" r="4" fill="#ffe7b0"/>`).join('')}</g><circle cx="200" cy="200" r="132" fill="none" stroke="#e6bd7344"/><image href="img/seal.webp" x="88" y="88" width="224" height="224"/>`;

/* motion: gold dust and the resting box */
const cv = $('dust'), g = cv.getContext('2d'); let dots = [], seen = true;
const fit = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; dots = Array.from({ length: Math.min(110, cv.width / 11) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() ** 3 * 2.4 + .4, s: Math.random() * .3 + .05, p: Math.random() * 7 })); dust(0); };
const dust = t => { g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = '#ffd98f'; for (const d of dots) { d.y -= d.s; d.x += d.s * .5; if (d.y < 0) d.y = cv.height; if (d.x > cv.width) d.x = 0; g.globalAlpha = .18 + .5 * Math.abs(Math.sin(t / 1400 + d.p)) * (d.x / cv.width); g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); } };
const dw = new ResizeObserver(fit); dw.observe(cv); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(cv);
const tick = t => { if (play && seen) dust(t); if (!grab) { if (Math.abs(vy) > .05) { ry += vy; vy *= .94; turn(); } else if (play && !seen) { $('box').style.transform = `rotateX(${rx}deg) rotateY(${ry + Math.sin(t / 1900) * 5}deg)`; } } requestAnimationFrame(tick); };
if (calm) $('pause').hidden = true; else requestAnimationFrame(tick);
$('pause').onclick = () => { play = !play; $('pause').textContent = play ? 'Pause motion' : 'Play motion'; document.body.classList.toggle('still', !play); dispatchEvent(new CustomEvent('aurum:motion', { detail: play })); };
$('nopill').onclick = () => { $('pill').hidden = true; };
$('copy').onclick = async e => { try { await navigator.clipboard.writeText('ziyang_16'); e.target.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('disc')); e.target.textContent = 'Selected, now copy it'; } setTimeout(() => { e.target.textContent = 'Copy Discord name'; }, 2200); };
route();
}
