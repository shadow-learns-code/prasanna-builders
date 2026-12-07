// Motion for the page. Focal moment: the hero house goes up in the order it is really built (three.js, driven by anime.js).
// Supporting: lists settle in once as they arrive, the estimate number counts to its value, the form answers back.
import { animate, createTimeline, stagger, onScroll, createDrawable } from 'animejs';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const fmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

/* ---------- Estimate: no phone number, just a range ---------- */
(function estimate() {
  const f = $('.est'); if (!f) return;
  const area = $('#est-area'), type = $('#est-type'), out = $('#est-out'), send = $('#est-send');
  const rates = { full: f.dataset.full.split(',').map(Number), labour: f.dataset.labour.split(',').map(Number) };
  const shown = { lo: 0, hi: 0 };
  let anim;
  const sep = f.dataset.sep;
  const render = () => `${fmt.format(shown.lo)}${sep}${fmt.format(shown.hi)} ${f.dataset.unit}`;
  function update() {
    const a = Math.min(10000, Math.max(0, Number(area.value) || 0));
    const [lo, hi] = rates[type.value];
    const to = { lo: (a * lo) / 1e5, hi: (a * hi) / 1e5 };
    const label = type.value === 'full' ? f.dataset.fl : f.dataset.ll;
    const range = `${fmt.format(to.lo)}${sep}${fmt.format(to.hi)}`;
    send.href = `${f.dataset.wa}?text=${encodeURIComponent(f.dataset.msg.replace('{a}', a).replace('{t}', label).replace('{r}', range))}`;
    if (reduce) { Object.assign(shown, to); out.textContent = render(); return; }
    anim?.pause();
    anim = animate(shown, { lo: to.lo, hi: to.hi, duration: 500, ease: 'outExpo', onUpdate: () => (out.textContent = render()) });
  }
  area.addEventListener('input', update); type.addEventListener('change', update); update();
})();

/* ---------- Enquiry: phone required, sends to WhatsApp ---------- */
(function enquiry() {
  const f = $('#enq'); if (!f) return;
  const err = $('.enq__err', f);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f);
    const phone = String(d.get('p') || '').replace(/\D/g, '');
    if (phone.length < 10) {
      err.textContent = f.dataset.err; err.hidden = false; f.p.focus();
      if (!reduce) animate(f.p, { x: [0, -8, 8, -5, 5, 0], duration: 360, ease: 'outQuad' });
      return;
    }
    err.hidden = true;
    const text = f.dataset.msg.replace('{n}', d.get('n') || '').replace('{t}', d.get('t') || '').replace('{p}', phone);
    location.href = `${f.dataset.wa}?text=${encodeURIComponent(text)}`;
  });
})();

if (reduce) { /* static, finished house below; nothing else moves */ }

/* ---------- Lists settle in once as they arrive ---------- */
if (!reduce) {
  $$('.rows, .faq').forEach(list => {
    const items = $$(':scope > li, :scope > .faq__item', list);
    animate(items, {
      opacity: [0, 1], y: [18, 0], duration: 650, ease: 'outExpo', delay: stagger(60),
      autoplay: onScroll({ target: list, enter: 'bottom-=60 top', repeat: false }),
    });
  });
  $$('.stage, .portrait').forEach(el => {
    const paths = $$('svg path, svg rect', el);
    if (!paths.length) return;
    animate(createDrawable(paths), {
      draw: ['0 0', '0 1'], duration: 1400, ease: 'inOutQuad', delay: stagger(12),
      autoplay: onScroll({ target: el, enter: 'bottom-=80 top', repeat: false }),
    });
  });
}

/* ---------- Hero: the house goes up in build order ---------- */
(async function hero() {
  const canvas = $('#house3d'); if (!canvas) return;
  let gl; try { gl = document.createElement('canvas').getContext('webgl2'); } catch (_) {}
  if (!gl) return; // the drawn sheet stays as the fallback
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const host = canvas.parentElement;
  const names = JSON.parse(canvas.dataset.stages);
  const cap = $('#stagecap');
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width: 767px)').matches;
  const ink = new THREE.Color(css('--ink') || '#26251e');
  const accent = new THREE.Color(css('--accent') || '#2456d6');
  const paper = new THREE.Color(css('--surface') || '#d3d2ce');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(13, 8.6, 16);
  const house = new THREE.Group(); scene.add(house);

  const lineMat = new THREE.LineBasicMaterial({ color: ink });
  const accentMat = new THREE.LineBasicMaterial({ color: accent });
  const fillMat = new THREE.MeshBasicMaterial({ color: paper, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const hiddenFill = new THREE.MeshBasicMaterial({ visible: false });
  const parts = [], pickables = [], shared = new Set([lineMat, accentMat, fillMat, hiddenFill]);

  // A drawn box: paper-coloured faces hide the edges behind them, edges are the ink.
  function box(x, y, z, w, h, d, stage, o = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Group();
    const face = new THREE.Mesh(g, o.hollow ? hiddenFill : fillMat);
    face.userData.stage = stage;
    m.add(face, new THREE.LineSegments(new THREE.EdgesGeometry(g), o.accent ? accentMat : lineMat));
    m.position.set(x, y, z); house.add(m);
    parts.push({ m, y, h, stage, at: o.at ?? 0, grow: o.grow, drop: o.drop });
    pickables.push(face);
    return m;
  }
  const W = 6, D = 4.2, H = 3;

  // Plot: a blueprint grid on a canvas texture, repeated and anisotropic-filtered (textures)
  const gc = document.createElement('canvas'); gc.width = gc.height = 128;
  const g2 = gc.getContext('2d'); g2.strokeStyle = 'rgba(36,86,214,.35)'; g2.lineWidth = 2; g2.strokeRect(0, 0, 128, 128);
  const gridTex = new THREE.CanvasTexture(gc); gridTex.colorSpace = THREE.SRGBColorSpace;
  gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping; gridTex.repeat.set(9, 7); gridTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: gridTex, transparent: true, depthWrite: false }));
  plot.rotation.x = -Math.PI / 2; plot.position.y = 0.01; house.add(plot);
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(9, 0.02, 7)), accentMat); house.add(outline);

  // Contact shadow: a soft blob instead of a shadow map (lighting)
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const s2 = sc.getContext('2d'), grd = s2.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(38,37,30,.28)'); grd.addColorStop(1, 'rgba(38,37,30,0)'); s2.fillStyle = grd; s2.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.005; house.add(blob);

  // Water table: a ShaderMaterial plane with slow ripple rings; it rises in the monsoon (shaders)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(9, 7, 1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: accent.clone() } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
      void main(){ vec2 p = vUv - 0.5; float r = length(p * vec2(9.0, 7.0));
        float rings = smoothstep(0.82, 1.0, sin(r * 5.0 - uTime * 1.4) * 0.5 + 0.5);
        float edge = 1.0 - smoothstep(0.38, 0.5, max(abs(p.x), abs(p.y)));
        gl_FragColor = vec4(uColor, (0.10 + rings * 0.22) * edge);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  water.rotation.x = -Math.PI / 2; water.position.y = -1.5; house.add(water);
  shared.add(water.material);

  // stage 0: footings sink in, plinth beam ties them
  [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, -D / 2], [0, D / 2]].forEach(([x, z], i) =>
    box(x, -0.55, z, 0.9, 0.5, 0.9, 0, { at: i * 0.1, drop: 2 }));
  box(0, 0.15, -D / 2, W, 0.3, 0.3, 0, { at: 0.7, grow: 'x' });
  box(0, 0.15, D / 2, W, 0.3, 0.3, 0, { at: 0.75, grow: 'x' });
  box(-W / 2, 0.15, 0, 0.3, 0.3, D, 0, { at: 0.8, grow: 'z' });
  box(W / 2, 0.15, 0, 0.3, 0.3, D, 0, { at: 0.85, grow: 'z' });
  // stage 1: columns grow upward
  [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, D / 2], [0, -D / 2]].forEach(([x, z], i) =>
    box(x, 0.3 + H / 2, z, 0.34, H, 0.34, 1, { at: i * 0.08, grow: 'y' }));
  // stage 2: walls with door and windows
  box(0, 0.3 + H / 2, -D / 2, W - 0.34, H, 0.2, 2, { at: 0, grow: 'y' });
  box(-W / 2, 0.3 + H / 2, 0, 0.2, H, D - 0.34, 2, { at: 0.15, grow: 'y' });
  box(W / 2, 0.3 + H / 2, 0, 0.2, H, D - 0.34, 2, { at: 0.3, grow: 'y' });
  box(-1.9, 0.3 + H / 2, D / 2, 2.2, H, 0.2, 2, { at: 0.45, grow: 'y' });
  box(1.9, 0.3 + H / 2, D / 2, 2.2, H, 0.2, 2, { at: 0.55, grow: 'y' });
  box(0, 0.3 + H - 0.4, D / 2, 1.6, 0.8, 0.2, 2, { at: 0.65, grow: 'y' });
  box(0, 0.3 + 1.0, D / 2 + 0.02, 1.6, 2, 0.04, 2, { at: 0.8, accent: true });
  box(-1.9, 0.3 + 1.7, D / 2 + 0.02, 1.2, 0.9, 0.04, 2, { at: 0.85, accent: true });
  box(1.9, 0.3 + 1.7, D / 2 + 0.02, 1.2, 0.9, 0.04, 2, { at: 0.9, accent: true });
  // stage 3: slab lands, parapet and tank
  box(0, 0.3 + H + 0.15, 0, W + 0.6, 0.3, D + 0.6, 3, { at: 0, drop: 3 });
  box(0, 0.3 + H + 0.5, 0, W + 0.6, 0.4, D + 0.6, 3, { at: 0.5, grow: 'y', hollow: true });
  box(1.8, 0.3 + H + 0.9, -0.8, 1.0, 0.9, 1.0, 3, { at: 0.7, grow: 'y' });
  // stage 4: steps
  box(0, 0.1, D / 2 + 0.6, 2, 0.2, 0.5, 4, { at: 0, grow: 'y' });
  box(0, 0.2, D / 2 + 1.0, 2.4, 0.2, 0.5, 4, { at: 0.2, grow: 'y' });

  // Monsoon: instanced-free streaks as one LineSegments, positions rewritten each frame (geometry)
  const N = lowPower ? 140 : 320, rain = new Float32Array(N * 6), speed = new Float32Array(N);
  const seed = i => { rain[i*6] = rain[i*6+3] = (Math.random() - 0.5) * 9; rain[i*6+2] = rain[i*6+5] = (Math.random() - 0.5) * 7; const y = 4 + Math.random() * 8; rain[i*6+1] = y; rain[i*6+4] = y - 0.45; speed[i] = 7 + Math.random() * 5; };
  for (let i = 0; i < N; i++) seed(i);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rain, 3));
  rainGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 14);
  const rainMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0 });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat); rainLines.visible = false; house.add(rainLines);

  const state = { p: 0, rain: 0, water: -1.5 };
  const ease = t => 1 - Math.pow(1 - t, 3);
  function apply(p) { // p runs 0..5, one unit per stage
    parts.forEach(pt => {
      const raw = Math.min(1, Math.max(0, p - pt.stage - pt.at * 0.6) / 0.4), e = ease(raw);
      pt.m.visible = raw > 0; pt.m.scale.set(1, 1, 1); pt.m.position.y = pt.y;
      if (pt.grow === 'y') { pt.m.scale.y = Math.max(e, 0.001); pt.m.position.y = pt.y - (pt.h * (1 - e)) / 2; }
      if (pt.grow === 'x') pt.m.scale.x = Math.max(e, 0.001);
      if (pt.grow === 'z') pt.m.scale.z = Math.max(e, 0.001);
      if (pt.drop) pt.m.position.y = pt.y + pt.drop * (1 - e);
    });
    if (cap && !hovering) cap.textContent = p > 0 ? names[Math.min(4, Math.floor(p))] : '';
  }

  // Interaction (interaction): drag to turn, hover a part to read its stage, click to replay
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 1.6, 0);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true;
  controls.minPolarAngle = 0.9; controls.maxPolarAngle = 1.45;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.7;
  canvas.style.touchAction = 'pan-y'; // the page still scrolls under a finger
  controls.addEventListener('start', () => (controls.autoRotate = false));
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovering = false, downAt = null;
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false).find(h => h.object.parent.visible);
    hovering = !!hit; canvas.style.cursor = hit ? 'pointer' : 'grab';
    if (cap) cap.textContent = hit ? names[hit.object.userData.stage] : (state.p > 0 ? names[Math.min(4, Math.floor(state.p))] : '');
  });
  canvas.addEventListener('pointerleave', () => { hovering = false; });
  canvas.addEventListener('pointerdown', e => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 5 && hovering && !reduce) replay(); });

  function size() {
    const r = host.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.fov = camera.aspect < 0.9 ? 36 : 28; camera.updateProjectionMatrix();
  }
  const timer = new THREE.Timer(); timer.connect(document);
  function frame() {
    timer.update(); const dt = Math.min(timer.getDelta(), 0.05);
    water.material.uniforms.uTime.value = timer.getElapsed();
    water.position.y = state.water;
    if (state.rain > 0.01) {
      rainLines.visible = true; rainMat.opacity = 0.55 * state.rain;
      for (let i = 0; i < N; i++) { const dy = speed[i] * dt; rain[i*6+1] -= dy; rain[i*6+4] -= dy; if (rain[i*6+4] < 0) seed(i); }
      rainGeo.attributes.position.needsUpdate = true;
    } else rainLines.visible = false;
    controls.update(dt);
    renderer.render(scene, camera);
  }
  size(); new ResizeObserver(() => { size(); frame(); }).observe(host);
  document.documentElement.classList.add('has3d');
  await renderer.compileAsync(scene, camera); // shaders built before the first visible frame (performance)

  if (reduce) { apply(5); frame(); return; }

  apply(0);
  let visible = true;
  renderer.setAnimationLoop(() => { if (visible) frame(); });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);
  addEventListener('pagehide', () => { renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); gridTex.dispose(); });

  let build;
  function replay() {
    build?.pause(); state.p = 0; apply(0);
    build = animate(state, { p: 5, duration: 7200, ease: 'linear', delay: 200, onUpdate: () => apply(state.p) });
  }
  replay();
  animate(camera.position, { x: 12, y: 7.6, z: 14.6, duration: 7600, ease: 'inOutQuad', delay: 400 });

  // Monsoon toggle: rain falls and the water table climbs toward the footings
  const btn = $('#monsoon');
  btn?.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    animate(state, { rain: on ? 1 : 0, water: on ? -0.55 : -1.5, duration: 1400, ease: 'inOutQuad' });
  });
  $('#replay')?.addEventListener('click', replay);
})();

// keep the reading position when the language is switched
try{
  const k='pb-scroll';
  document.querySelectorAll('a.lang-switch,.footer__col a[hreflang]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem(k,String(scrollY))}catch(e){}}));
  const y=sessionStorage.getItem(k);
  if(y!==null){sessionStorage.removeItem(k);document.documentElement.style.scrollBehavior='auto';scrollTo(0,+y);requestAnimationFrame(()=>document.documentElement.style.scrollBehavior='')}
}catch(e){}
