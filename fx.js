/* The collection's backdrop: a dark studio with one coloured light behind the box, thin haze and a few particles per EA.
   Nothing runs while the section is off screen or motion is paused. */
{
const cv = document.getElementById('fx'), g = cv.getContext('2d'), sec = document.getElementById('algorithms'), stage = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.random, TAU = Math.PI * 2, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), wrap = (v, m) => ((v % m) + m) % m;
let W = 1, H = 1, cx = 0, cy = 0, S = 1, mode = 'nexus', live = false, play = !calm, t = 0, last = 0;
const pic = u => { const i = new Image(); i.onload = () => paint(); i.src = u; return i; }, smoke = pic('img/smoke.webp'), petals = pic('img/petals.webp'), tint = {}, data = {};

/* soft light sprite, drawn once per colour */
const lights = {}, light = c => lights[c] ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.12, c); r.addColorStop(.35, c + '55'); r.addColorStop(1, c + '00'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return k; })();
const spark = (x, y, r, c, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(light(c), x - r, y - r, r * 2, r * 2); };
const mist = (c, y, h, speed, a, off = 0) => {
  if (!smoke.naturalWidth) return;
  const k = tint[c] ||= (() => { const n = document.createElement('canvas'); n.width = 1024; n.height = 512; const q = n.getContext('2d'); q.drawImage(smoke, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 1024, 512); return n; })();
  const w = h * 2.6, x = -wrap(t * speed + off, w); g.globalAlpha = a; for (let i = x; i < W; i += w) g.drawImage(k, i, y, w + 1, h);
};
const embers = n => many(n, () => { const z = R() ** 2.4; return { x: R(), y: R(), z, s: .05 + z * .16 + R() * .05, p: R() * 7, q: R() * 2 + .6 }; });

const sparks = (d, c, wide, big) => { for (const p of d) { const y = wrap(p.y - t * p.s * .55, 1), x = cx + (p.x - .5) * S * wide + Math.sin(t * p.q * .5 + p.p) * 16; spark(x, cy - S * 1.3 + y * S * 2.4, 2 + p.z * big, c, Math.sin(y * Math.PI) * (.35 + .45 * Math.sin(t * p.q + p.p) ** 2)); } };
const FX = {
  nexus: { haze: '#6f86c9', make: () => many(90, () => ({ x: R(), y: R(), r: 1.6 + R() ** 4 * 6, p: R() * 7, q: .3 + R() })), draw(d) { for (const p of d) spark(cx + (p.x - .5) * S * 3.2 + t * 1.5 * p.q % 40, cy + (p.y - .5) * S * 2.6, p.r, '#c4d3ff', .12 + .5 * Math.sin(t * p.q + p.p) ** 2); } },
  ennead: { haze: '#a98a55', make: () => embers(34), draw(d) { sparks(d, '#ffd998', 2.7, 7); } },
  titan: { haze: '#a0621a', make: () => embers(54), draw(d) { sparks(d, '#ff9d3c', 2.4, 8); } },
  shogun: { haze: '#8c2a24', make: () => many(20, () => { const z = R() ** 1.6; return { x: R(), y: R(), z, s: .028 + z * .05, a: R() * 7, w: R() + .4, k: z > .8 ? 2 : R() * 2 | 0 }; }), draw(d) { if (petals.naturalWidth) for (const p of d) { const s = 8 + p.z * 20, y = wrap(p.y + t * p.s, 1), x = cx + (wrap(p.x + t * .016 * p.w, 1) - .5) * S * 2.1 + Math.sin(t * p.w + p.a) * 18; g.save(); g.translate(x, cy - S * 1.3 + y * S * 2.5); g.rotate(p.a + t * p.w * .5); g.scale(1, .25 + .75 * Math.abs(Math.cos(t * p.w * .7 + p.a))); g.globalAlpha = Math.sin(y * Math.PI) * .75; g.drawImage(petals, p.k * 128, 0, 128, 128, -s / 2, -s / 2, s, s); g.restore(); } } },
  helix: { haze: '#1f8a50', make: () => embers(40), draw(d) { sparks(d, '#7dffb4', 2.6, 7); } }
};
function paint() { if (!FX[mode]) return; const r = Math.min(1.5, devicePixelRatio || 1); g.setTransform(r, 0, 0, r, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); mist(FX[mode].haze, cy - S * .5, S * 1.9, 9, .10); g.globalAlpha = 1; FX[mode].draw(data[mode] ||= FX[mode].make()); }
function size() { const r = Math.min(1.5, devicePixelRatio || 1), a = sec.getBoundingClientRect(), b = stage.getBoundingClientRect(); W = a.width; H = a.height; cv.width = W * r; cv.height = H * r; cx = b.left - a.left + b.width / 2; cy = b.top - a.top + b.height / 2; S = Math.min(b.width * .52, b.height * .62); paint(); }
function show(k) { mode = k; cv.style.animation = 'none'; cv.offsetWidth; cv.style.animation = ''; paint(); }
function loop(now) { if (!live || !play) { last = 0; return; } t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; paint(); requestAnimationFrame(loop); }
const go = () => { if (live && play && !last) requestAnimationFrame(n => { if (!last) loop(n); }); };
addEventListener('aurum:product', e => show(FX[e.detail] ? e.detail : 'nexus'));
addEventListener('aurum:motion', e => { play = e.detail; go(); });
const ro = new ResizeObserver(size); ro.observe(sec);
const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; go(); }); io.observe(sec);
}
