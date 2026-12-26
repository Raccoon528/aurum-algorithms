/* The seal in the hero. Drag to turn it, double-tap to reset. The still image stays without WebGL or with reduced motion. */
{
const box = document.getElementById('seal'), still = box.querySelector('img'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function start() {
  let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 50); cam.position.z = 6.35;
  const room = new THREE.Scene(), cube = new THREE.BoxGeometry(1, 1, 1); room.background = new THREE.Color('#1a1209');
  for (const [c, k, x, y, z, w, h] of [['#fff3d6', 5, -6, 6, 6, 5, 3], ['#ffe2a8', 2.6, 8, 3, 5, 1.4, 8], ['#fff', 2.5, 0, 9, -1, 9, 2], ['#ffcf80', 1.4, -9, -3, 3, 2, 8], ['#fff', 1.8, 3, -7, 7, 6, .8]]) {
    const m = new THREE.Mesh(cube, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.scale.set(w, h, .1); m.lookAt(0, 0, 0); room.add(m);
  }
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(room, .03).texture; pm.dispose();
  const L = new THREE.TextureLoader(), tex = (u, srgb) => L.loadAsync(u).then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  Promise.all([tex('img/seal.webp', true), tex('img/seal-relief.webp'), tex('img/seal-polish.webp')]).then(([map, relief, polish]) => {
    const face = new THREE.MeshStandardMaterial({ map, normalMap: relief, metalnessMap: polish, roughnessMap: polish, metalness: 1, roughness: 1, emissiveMap: map, emissive: '#fff', emissiveIntensity: .62, envMapIntensity: .75 }); face.normalScale.setScalar(.55);
    const gold = new THREE.MeshStandardMaterial({ color: '#b98a48', metalness: 1, roughness: .32 }), D = .075;
    const medal = new THREE.Group(), disc = new THREE.CircleGeometry(1, 160), front = new THREE.Mesh(disc, face), back = new THREE.Mesh(disc, face); front.position.z = D; back.position.z = -D; back.rotation.y = Math.PI;
    const edge = [[.985, D], [.998, D - .006], [1.004, D - .02], [1.004, .02 - D], [.998, .006 - D], [.985, -D]].map(([a, b]) => new THREE.Vector2(a, b)), rim = new THREE.Mesh(new THREE.LatheGeometry(edge, 160), gold); gold.side = THREE.DoubleSide; rim.rotation.x = Math.PI / 2; medal.add(front, back, rim); scene.add(medal);
    const rest = { x: .1, y: -.42, z: -.08 }; let x = rest.x, y = rest.y, v = 0, drag = null, on = true, play = true, t = 0, last = performance.now();
    const paint = () => { medal.rotation.set(x + Math.sin(t * .5) * .05, y + Math.sin(t * .37) * .2, rest.z); r.render(scene, cam); };
    const size = () => { r.setSize(box.clientWidth, box.clientHeight, false); paint(); };
    const loop = now => { if (!on) return; if (play) t += Math.min(.05, (now - last) / 1000); last = now; if (!drag) { y += v; v *= .95; if (Math.abs(v) < .01) { const n = rest.y + Math.PI * Math.round((y - rest.y) / Math.PI); y += (n - y) * .03; x += (rest.x - x) * .03; } } paint(); requestAnimationFrame(loop); };
    box.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (!drag) return; v = (e.clientX - drag.x) * .01; y += v; x = Math.max(-.7, Math.min(.7, x + (e.clientY - drag.y) * .005)); drag = { x: e.clientX, y: e.clientY }; });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { drag = null; });
    box.addEventListener('dblclick', () => { x = rest.x; y = rest.y; v = 0; });
    addEventListener('aurum:motion', e => { play = e.detail; });
    box.append(r.domElement); const ro = new ResizeObserver(size); ro.observe(box); size(); still.style.opacity = 0;
    const io = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }); io.observe(box); requestAnimationFrame(loop);
  }).catch(() => {});
}
if (!calm) addEventListener('load', () => { const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = start; document.body.append(s); });
}
