import * as THREE from './three.module.min.js';

/* ============================================================
   REMON SAMIR — portfolio v3 "spatial"
   The page is a 3D space. Scrolling flies a camera through it.
   Everything readable stays real DOM text; the world is WebGL.
   Reduced motion / no WebGL / ?flat → plain stacked page, same content.
   ============================================================ */

const root = document.documentElement;
root.classList.remove('no-js');

const params = new URLSearchParams(location.search);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl');
  } catch (e) { return false; }
}

const USE_3D = !reduced && !params.has('flat') && webglOK();

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const scrollMax = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

const panels = [...document.querySelectorAll('.panel')];
const projEls = [...document.querySelectorAll('.proj')];
const railFill = document.getElementById('rail-fill');
const counterEl = document.getElementById('counter');
const counterNum = document.getElementById('c-num');
const navLinks = [...document.querySelectorAll('.nav a')];

const WINDOWS = [
  { key: 'hero', a: 0.000, b: 0.120 },
  { key: 'about', a: 0.165, b: 0.315 },
  { key: 'work', a: 0.315, b: 0.760 },
  { key: 'stack', a: 0.760, b: 0.895 },
  { key: 'contact', a: 0.895, b: 1.000 }
];
const WORK_A = 0.315, WORK_B = 0.760;

document.querySelectorAll('[data-goto]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const v = parseFloat(el.dataset.goto || '0');
    if (!USE_3D) {
      const i = clamp(Math.round(v * (panels.length - 1)), 0, panels.length - 1);
      panels[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    window.scrollTo({ top: v * scrollMax(), behavior: 'smooth' });
  });
});

if (!USE_3D) {
  root.classList.add('is-static');
  document.body.classList.add('is-ready');
} else {
  root.classList.add('is-3d');
  boot();
}

/* ============================================================
   3D MODE
   ============================================================ */
async function boot() {
  const SMALL = window.matchMedia('(max-width: 820px)').matches;

  /* ---- layout: one place for every world position ---- */
  const L = SMALL ? {
    fov: 72,
    name: { z: -2, w: 5.8, y: 2.85 },
    about: { z: -11, wireX: 2.2, wireY: 2.5, slabX: 1.6, wordY: 5.2, wordS: 0.7 },
    screen: { x: 0, y: 3.15, w: 2.7, h: 1.69, z0: -16, gap: 6.2, yaw: 0 },
    stack: { z: -58, r: 3.0, wordY: 4.3, wordS: 0.9 },
    portal: { z: -80, r: 2.3, r2: 2.9 },
    dust: { n: 700, spread: 16 },
    railX: 2.6,
    path: [
      [0.000, 0, 2.30, 13, 0, 2.45, -2],
      [0.135, 0, 2.35, 9, 0, 2.45, -2],
      [0.200, 0, 2.20, 4, 0, 2.30, -10],
      [0.260, 0, 2.05, -2, 0, 2.20, -12],
      [0.315, 0, 2.00, -8, 0, 2.30, -14],
      [0.352, 0, 2.00, -10, 0, 2.10, -16],
      [0.426, 0, 2.00, -16.2, 0, 2.10, -22.4],
      [0.500, 0, 2.00, -22.4, 0, 2.10, -28.6],
      [0.574, 0, 2.00, -28.6, 0, 2.10, -34.8],
      [0.648, 0, 2.00, -34.8, 0, 2.10, -41],
      [0.722, 0, 2.00, -41, 0, 2.10, -47.2],
      [0.760, 0, 2.00, -44, 0, 2.60, -52],
      [0.830, 0, 2.00, -52, 0, 2.20, -58],
      [0.895, 0, 2.00, -58, 0, 2.20, -66],
      [0.950, 0, 2.00, -66, 0, 2.20, -80],
      [1.000, 0, 2.00, -72.5, 0, 2.20, -90]
    ]
  } : {
    fov: 55,
    name: { z: -4, w: 12.4, y: 2.95 },
    about: { z: -18, wireX: 4.4, wireY: 2.3, slabX: 4.6, wordY: 4.4, wordS: 1.4 },
    screen: { x: -3.6, y: 1.6, w: 5.2, h: 3.25, z0: -30, gap: 6.5, yaw: 0.62 },
    stack: { z: -80, r: 4.6, wordY: 5.2, wordS: 1.6 },
    portal: { z: -104, r: 3.4, r2: 4.2 },
    dust: { n: 1500, spread: 30 },
    railX: 5.6,
    path: [
      [0.000, 0, 2.30, 16, 0, 2.45, -4],
      [0.135, 0, 2.25, 6.5, 0, 2.40, -4],
      [0.200, 0.9, 2.10, -4, -1.6, 1.95, -14],
      [0.260, 1.5, 1.95, -10, -1.8, 1.80, -20],
      [0.315, 1.4, 1.88, -19, -2.2, 1.75, -26],
      [0.352, 1.5, 1.80, -23, -2.9, 1.72, -30],
      [0.426, 1.5, 1.74, -29.5, -2.9, 1.70, -36.5],
      [0.500, 1.5, 1.72, -36, -2.9, 1.70, -43],
      [0.574, 1.5, 1.72, -42.5, -2.9, 1.70, -49.5],
      [0.648, 1.5, 1.72, -49, -2.9, 1.70, -56],
      [0.722, 1.4, 1.76, -55.5, -2.9, 1.72, -62.5],
      [0.760, 0.8, 1.85, -59, -1.0, 1.90, -68],
      [0.830, 0, 1.95, -70, 0, 1.95, -80],
      [0.895, 0, 1.95, -84, 0, 1.95, -94],
      [0.950, 0, 1.95, -89, 0, 1.95, -104],
      [1.000, 0, 1.95, -95, 0, 1.95, -116]
    ]
  };

  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0b0d14, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const baseDPR = Math.min(window.devicePixelRatio || 1, SMALL ? 1.6 : 2);
  renderer.setPixelRatio(baseDPR);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x141728, SMALL ? 0.019 : 0.014);
  const camera = new THREE.PerspectiveCamera(L.fov, window.innerWidth / window.innerHeight, 0.1, 420);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  /* ---- loader ---- */
  const bootBar = document.getElementById('boot-bar');
  const bootPct = document.getElementById('boot-pct');
  const bootLabel = document.getElementById('boot-label');
  let pct = 10, shown = 0;
  const tickBoot = (v) => { pct = Math.max(pct, v); };
  const bootTimer = setInterval(() => {
    shown += (pct - shown) * 0.16;
    const v = Math.min(99, Math.round(shown));
    if (bootBar) bootBar.style.width = v + '%';
    if (bootPct) bootPct.textContent = String(v).padStart(3, '0');
  }, 40);

  const fontPromise = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  await Promise.race([fontPromise, new Promise((r) => setTimeout(r, 2200))]);
  tickBoot(45);

  const world = new THREE.Group();
  scene.add(world);
  /* ---- gradient sky: layered shades, no flat black ---- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        cTop: { value: new THREE.Color(0x33436f) },
        cMid: { value: new THREE.Color(0x453356) },
        cLow: { value: new THREE.Color(0x1d2540) },
        cBot: { value: new THREE.Color(0x0a0d16) }
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'varying vec3 vP; uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cLow; uniform vec3 cBot;',
        'void main(){',
        '  float h = clamp(normalize(vP).y * 0.5 + 0.5, 0.0, 1.0);',
        '  vec3 c = mix(cBot, cLow, smoothstep(0.0, 0.34, h));',
        '  c = mix(c, cMid, smoothstep(0.30, 0.62, h));',
        '  c = mix(c, cTop, smoothstep(0.60, 1.0, h));',
        '  gl_FragColor = vec4(c, 1.0);',
        '}'
      ].join('\n')
    })
  );
  sky.position.set(0, 0, -40);
  scene.add(sky);


  /* ---- text helpers ---- */
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  function textTexture({ text, font = 'Anton', size = 200, weight = '400', color = '#f4f2ec', pad = 36, spacing = 0, line = 1.06 }) {
    const lines = String(text).split('\n');
    const f = `${weight} ${size}px ${font}`;
    mctx.font = f;
    let w = 1;
    for (const l of lines) w = Math.max(w, mctx.measureText(l).width + spacing * Math.max(0, l.length - 1));
    const cw = Math.ceil(w + pad * 2);
    const ch = Math.ceil(size * line * lines.length + pad * 2);
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const x = c.getContext('2d');
    x.font = f; x.fillStyle = color; x.textBaseline = 'top';
    lines.forEach((l, i) => {
      if (spacing) {
        let cx = pad;
        for (const chr of l) { x.fillText(chr, cx, pad + i * size * line); cx += x.measureText(chr).width + spacing; }
      } else {
        x.fillText(l, pad, pad + i * size * line);
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return { tex, aspect: cw / ch };
  }

  // width-driven text plane: predictable framing at any aspect
  function textW(opts, width, opacity = 1) {
    const { tex, aspect } = textTexture(opts);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity, toneMapped: false });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, width / aspect), mat);
  }

  function glowTexture(r, g, b) {
    const s = 256;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const x = c.getContext('2d');
    const grd = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, `rgba(${r},${g},${b},0.85)`);
    grd.addColorStop(0.42, `rgba(${r},${g},${b},0.2)`);
    grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grd;
    x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const glowLime = glowTexture(233, 215, 179);
  const glowBlue = glowTexture(169, 162, 232);

  function glowSprite(size, tex = glowLime, opacity = 0.5) {
    return new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity, toneMapped: false })
    );
  }

  /* ---- lights ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xd8dcff, 0.85);
  key.position.set(6, 12, 8);
  scene.add(key);
  const lime = new THREE.PointLight(0xe9d7b3, 7, 26, 2);
  lime.position.set(0, 2.6, -4);
  scene.add(lime);

  /* ---- floor + rails ---- */
  const grid = new THREE.GridHelper(460, 184, 0x36405f, 0x1b2033);
  grid.position.set(0, -2.3, -60);
  grid.material.transparent = true;
  grid.material.opacity = 0.42;
  world.add(grid);

  const railMat = new THREE.MeshBasicMaterial({ color: 0xe9d7b3, transparent: true, opacity: 0.1, toneMapped: false });
  for (const sx of [-L.railX, L.railX]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 150), railMat);
    rail.position.set(sx, -1.62, -62);
    world.add(rail);
  }

  /* ---- hero ---- */
  const hero = new THREE.Group();
  hero.position.set(0, 0, L.name.z);
  world.add(hero);

  const name = textW({ text: 'REMON SAMIR', size: 220, spacing: 8, pad: 26, color: '#faf7ef' }, L.name.w);
  name.position.set(0, L.name.y, 0);
  hero.add(name);

  const rule = new THREE.Mesh(
    new THREE.PlaneGeometry(L.name.w * 0.92, 0.014),
    new THREE.MeshBasicMaterial({ color: 0xe9d7b3, toneMapped: false, transparent: true, opacity: 0.9 })
  );
  rule.position.set(0, L.name.y - (L.name.w / 5.3) * 0.72, 0.01);
  hero.add(rule);

  const sub = textW({ text: 'FRONT-END ENGINEER · ISMAILIA, EGYPT', font: '"JetBrains Mono", monospace', size: 44, spacing: 6, pad: 20, color: '#b9b3a8' }, L.name.w * (SMALL ? 0.62 : 0.42));
  sub.position.set(0, rule.position.y - (SMALL ? 0.3 : 0.42), 0.01);
  hero.add(sub);

  const heroGlow = glowSprite(SMALL ? 11 : 20, glowLime, 0.3);
  heroGlow.position.set(0, L.name.y - 0.4, -3);
  hero.add(heroGlow);

  /* ---- about ---- */
  const about = new THREE.Group();
  about.position.set(0, 0, L.about.z);
  world.add(about);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(SMALL ? 1.7 : 2.7, 1),
    new THREE.MeshBasicMaterial({ color: 0xa9a2e8, wireframe: true, transparent: true, opacity: 0.32, toneMapped: false })
  );
  wire.position.set(L.about.wireX + 1.4, L.about.wireY - 0.5, -4);
  about.add(wire);

  const slabMat = new THREE.MeshStandardMaterial({ color: 0x1d2233, metalness: 0.8, roughness: 0.4, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.6 + i * 0.4, 0.05, 1.4), slabMat);
    s.position.set(L.about.slabX - i * 0.25, 0.4 + i * 0.55, -5 - i * 1.6);
    s.rotation.y = -0.3 + i * 0.07;
    about.add(s);
  }

  const profileWord = new THREE.Group();
  about.add(profileWord);

  /* ---- work corridor ---- */
  const PROJECTS = [
    { n: '01', title: 'Learnoo', img: 'learnoo', tag: 'LIVE · UNIVERSITY PLATFORM', url: 'learnoo.app', items: ['Live sessions', 'WebRTC calls', 'HLS lectures', 'AR / EN routing'], accent: '#e9d7b3' },
    { n: '02', title: 'Joba Natural Hub', img: 'joba', tag: 'LIVE · STOREFRONT', url: 'jobanaturalhub.com', items: ['100+ catalogue', 'Category filters', 'Cart + pagination', 'RTL layouts'], accent: '#e9d7b3' },
    { n: '03', title: 'ERP System', img: null, tag: 'INTERNAL · SUNMED', url: 'erp.sunmed.local', items: ['01 Inventory', '02 Clients', '03 Orders', '04 Invoices', '05 Reports', '06 Roles'], accent: '#a9a2e8' },
    { n: '04', title: 'Joba Academy', img: null, tag: 'SHIPPED · COURSES', url: 'jobaacademy.com', items: ['01 Courses', '02 Trainers', '03 Students', '04 Lessons', '05 Enrolments', '06 Reports'], accent: '#a9a2e8' },
    { n: '05', title: 'Job Hunter', img: null, tag: 'IN DEVELOPMENT · OWN PRODUCT', url: 'jobhunter.app', items: ['01 Upload CV', '02 Match jobs', '03 Fit score', '04 ATS tips'], accent: '#e9d7b3' },
    { n: '06', title: 'SunMed Agency', img: 'sunmed', tag: 'LIVE · CORPORATE', url: 'sunmedagency.com', items: ['SSR + SSG', 'Bilingual', 'SEO', '95+ Lighthouse'], accent: '#e9d7b3' }
  ];

  function panelTexture(p) {
    const W = 1024, H = 640;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#0d1018'; x.fillRect(0, 0, W, H);

    x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 1;
    for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.stroke(); }
    for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); }

    const g = x.createRadialGradient(W * 0.8, H * 0.15, 0, W * 0.8, H * 0.15, W * 0.62);
    g.addColorStop(0, p.accent + '2e'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    x.strokeStyle = p.accent; x.lineWidth = 3;
    const m = 38, Lg = 44;
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([px, py, dx, dy]) => {
      x.beginPath(); x.moveTo(px + dx * Lg, py); x.lineTo(px, py); x.lineTo(px, py + dy * Lg); x.stroke();
    });

    x.fillStyle = 'rgba(247,244,236,.42)';
    x.font = '500 21px "JetBrains Mono", monospace';
    x.fillText(`PROJECT ${p.n} — ${p.tag}`, 96, 116);

    x.font = '500 25px "JetBrains Mono", monospace';
    p.items.forEach((it, i) => {
      x.fillStyle = p.accent;
      x.fillRect(78, 214 + i * 46, 7, 7);
      x.fillStyle = i % 2 === 0 ? 'rgba(247,244,236,.82)' : 'rgba(247,244,236,.5)';
      x.fillText(it, 100, 232 + i * 46);
    });

    x.fillStyle = '#faf7ef';
    x.font = '400 74px Anton, "Arial Narrow", Impact, sans-serif';
    const words = p.title.toUpperCase().split(' ');
    const baseY = H - 96 - (words.length - 1) * 62;
    words.forEach((w, i) => x.fillText(w, 92, baseY + i * 62));

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  function imageTexture(img) {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  /* ---- device mockups ---- */
  function canvasTex(c) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }
  function roundRect(x, px, py, pw, ph, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + pw, py, px + pw, py + ph, r);
    x.arcTo(px + pw, py + ph, px, py + ph, r);
    x.arcTo(px, py + ph, px, py, r);
    x.arcTo(px, py, px + pw, py, r);
    x.closePath();
  }
  function coverDraw(x, img, dx, dy, dw, dh, focus) {
    const ir = img.naturalWidth / img.naturalHeight, dr = dw / dh;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (ir > dr) { sw = sh * dr; sx = (img.naturalWidth - sw) / 2; }
    else { sh = sw / dr; sy = (img.naturalHeight - sh) * (focus === undefined ? 0.2 : focus); }
    x.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
  function chromeBar(x, W, barH, label) {
    x.fillStyle = '#0d1019'; x.fillRect(0, 0, W, barH);
    x.strokeStyle = 'rgba(247,244,236,.07)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, barH); x.lineTo(W, barH); x.stroke();
    ['#39405a', '#39405a', '#39405a'].forEach((col, i) => {
      x.fillStyle = col; x.beginPath(); x.arc(30 + i * 26, barH / 2, barH * 0.13, 0, Math.PI * 2); x.fill();
    });
    roundRect(x, W * 0.31, barH * 0.25, W * 0.38, barH * 0.5, barH * 0.25);
    x.fillStyle = '#171c2b'; x.fill();
    x.fillStyle = 'rgba(247,244,236,.45)';
    x.font = '500 ' + Math.round(barH * 0.3) + 'px "JetBrains Mono", monospace';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, W * 0.5, barH * 0.52);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  }
  /* a designed product UI for projects without a real screenshot */
  function uiCanvas(x, W, H, barH, p) {
    const acc = p.accent, top = barH;
    const g = x.createLinearGradient(0, top, W, H);
    g.addColorStop(0, '#101527'); g.addColorStop(0.55, '#0e1320'); g.addColorStop(1, '#141026');
    x.fillStyle = g; x.fillRect(0, top, W, H - top);

    const sb = 268;
    x.fillStyle = 'rgba(9,11,19,.85)'; x.fillRect(0, top, sb, H - top);
    x.fillStyle = acc; x.beginPath(); x.arc(44, top + 54, 9, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(247,244,236,.82)';
    x.font = '500 22px "JetBrains Mono", monospace';
    x.fillText(p.title.toUpperCase().split(' ')[0], 66, top + 62);
    p.items.slice(0, 6).forEach((it, i) => {
      const y = top + 130 + i * 54;
      if (i === 0) { x.fillStyle = 'rgba(247,244,236,.06)'; x.fillRect(14, y - 24, sb - 28, 42); }
      x.fillStyle = i === 0 ? acc : 'rgba(247,244,236,.34)';
      x.fillRect(30, y - 9, 6, 6);
      x.fillStyle = i === 0 ? 'rgba(247,244,236,.9)' : 'rgba(247,244,236,.4)';
      x.font = '400 19px Inter, sans-serif';
      x.fillText(it.replace(/^\d+\s+/, ''), 52, y);
    });

    const mx = sb + 44, mw = W - mx - 44;
    x.fillStyle = 'rgba(247,244,236,.92)';
    x.font = '400 40px Anton, Impact, sans-serif';
    x.fillText(p.title.toUpperCase(), mx, top + 84);
    x.fillStyle = 'rgba(247,244,236,.35)';
    x.font = '400 17px "JetBrains Mono", monospace';
    x.fillText(p.tag, mx, top + 116);

    const cards = 3, cw = (mw - 2 * 22) / cards;
    ['Total', 'Active', 'This month'].forEach((lab, i) => {
      const cx = mx + i * (cw + 22);
      x.fillStyle = 'rgba(247,244,236,.045)';
      roundRect(x, cx, top + 152, cw, 118, 12); x.fill();
      x.strokeStyle = 'rgba(247,244,236,.08)'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = 'rgba(247,244,236,.34)';
      x.font = '400 14px "JetBrains Mono", monospace';
      x.fillText(lab.toUpperCase(), cx + 20, top + 184);
      x.fillStyle = i === 0 ? acc : 'rgba(247,244,236,.86)';
      x.font = '400 44px Anton, Impact, sans-serif';
      x.fillText(['248', '96', '1.2k'][i], cx + 20, top + 232);
    });

    const ty = top + 310;
    x.fillStyle = 'rgba(247,244,236,.05)'; x.fillRect(mx, ty, mw, 46);
    ['ID', 'Name', 'Status', 'Amount'].forEach((h, i) => {
      x.fillStyle = 'rgba(247,244,236,.4)';
      x.font = '500 14px "JetBrains Mono", monospace';
      x.fillText(h.toUpperCase(), mx + 18 + i * (mw / 4), ty + 30);
    });
    for (let r = 0; r < 6; r++) {
      const ry = ty + 46 + r * 58;
      x.fillStyle = r % 2 ? 'rgba(247,244,236,.018)' : 'rgba(247,244,236,.035)';
      x.fillRect(mx, ry, mw, 58);
      x.fillStyle = 'rgba(247,244,236,.62)';
      x.font = '400 16px Inter, sans-serif';
      x.fillText(String(1042 + r * 7), mx + 18, ry + 36);
      x.fillText(p.items[(r + 1) % p.items.length].replace(/^\d+\s+/, '') + ' ' + (r + 1), mx + 18 + mw / 4, ry + 36);
      x.fillStyle = r % 3 === 0 ? acc : 'rgba(247,244,236,.32)';
      roundRect(x, mx + 18 + mw / 2, ry + 18, 92, 22, 11); x.fill();
      x.fillStyle = 'rgba(247,244,236,.5)';
      x.fillText((12 + r * 3.5).toFixed(1) + 'k', mx + 18 + (mw / 4) * 3, ry + 36);
    }
  }

  function screenTexture(p, img) {
    const W = 1600, H = 1000, R = 22, barH = 66;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.save(); roundRect(x, 0, 0, W, H, R); x.clip();
    x.fillStyle = '#0b0e17'; x.fillRect(0, 0, W, H);
    if (img) coverDraw(x, img, 0, barH, W, H - barH, 0.05);
    else uiCanvas(x, W, H, barH, p);
    chromeBar(x, W, barH, p.url || 'localhost:3000');
    x.restore();
    return canvasTex(c);
  }
  function mobileUi(x, W, H, p) {
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#131a2e'); g.addColorStop(0.6, '#101425'); g.addColorStop(1, '#171227');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = p.accent;
    x.beginPath(); x.arc(52, 96, 10, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(247,244,236,.85)';
    x.font = '400 30px Anton, Impact, sans-serif';
    x.fillText(p.title.split(' ')[0].toUpperCase(), 74, 108);
    x.fillStyle = 'rgba(247,244,236,.9)';
    x.font = '400 62px Anton, Impact, sans-serif';
    const words = p.title.toUpperCase().split(' ');
    words.forEach((w, i) => x.fillText(w, 40, 250 + i * 66));
    x.fillStyle = 'rgba(247,244,236,.4)';
    x.font = '400 20px "JetBrains Mono", monospace';
    x.fillText(p.tag, 40, 250 + words.length * 66 + 26);
    for (let i = 0; i < 4; i++) {
      const y = 250 + words.length * 66 + 70 + i * 108;
      x.fillStyle = 'rgba(247,244,236,.05)';
      roundRect(x, 34, y, W - 68, 88, 16); x.fill();
      x.strokeStyle = 'rgba(247,244,236,.08)'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = i === 0 ? p.accent : 'rgba(247,244,236,.28)';
      x.fillRect(56, y + 30, 8, 28);
      x.fillStyle = 'rgba(247,244,236,.7)';
      x.font = '400 20px Inter, sans-serif';
      x.fillText(p.items[i % p.items.length].replace(/^\d+\s+/, ''), 82, y + 40);
      x.fillStyle = 'rgba(247,244,236,.3)';
      x.font = '400 16px "JetBrains Mono", monospace';
      x.fillText('0' + (i + 1), 82, y + 66);
    }
  }
  function phoneTexture(p, img) {
    const W = 520, H = 1080, R = 56;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    roundRect(x, 2, 2, W - 4, H - 4, R);
    x.fillStyle = '#080a11'; x.fill();
    x.save(); roundRect(x, 12, 12, W - 24, H - 24, R - 10); x.clip();
    if (img) coverDraw(x, img, 0, 0, W, H, 0);
    else mobileUi(x, W, H, p);
    x.fillStyle = 'rgba(247,244,236,.10)'; x.fillRect(0, H - 96, W, 1);
    x.restore();
    x.fillStyle = '#080a11';
    roundRect(x, W / 2 - 62, 22, 124, 26, 13); x.fill();
    return canvasTex(c);
  }

  const screens = [];
  PROJECTS.forEach((p, i) => {
    const img = p.img ? document.querySelector('img[data-shot="' + p.img + '"]') : null;
    const g = new THREE.Group();
    const z = L.screen.z0 - i * L.screen.gap;
    g.position.set(L.screen.x, L.screen.y, z);
    g.rotation.y = L.screen.yaw;
    const sw = L.screen.w, sh = L.screen.h;

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(sw + 0.24, sh + 0.24, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x151a26, metalness: 0.92, roughness: 0.26 })
    );
    lid.position.z = -0.06;
    g.add(lid);

    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sh),
      new THREE.MeshBasicMaterial({ map: screenTexture(p, img), transparent: true, toneMapped: false })
    );
    scr.position.z = 0.014;
    g.add(scr);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(sw + 0.52, 0.055, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x11151f, metalness: 0.9, roughness: 0.32 })
    );
    base.position.set(0, -sh / 2 - 0.16, 0.2);
    base.rotation.x = 0.1;
    g.add(base);

    const lip = new THREE.Mesh(
      new THREE.PlaneGeometry(sw + 0.52, 0.012),
      new THREE.MeshBasicMaterial({ color: 0xe9d7b3, toneMapped: false, transparent: true, opacity: 0.5 })
    );
    lip.position.set(0, -sh / 2 - 0.19, 0.21);
    g.add(lip);

    const refl = new THREE.Mesh(scr.geometry, scr.material.clone());
    refl.material.opacity = 0.05;
    refl.material.transparent = true;
    refl.scale.set(1, -0.34, 1);
    refl.position.set(0, -sh / 2 - 0.42, 0.2);
    g.add(refl);

    if (!SMALL) {
      const ph = sh * 0.62, pw = ph * (520 / 1080);
      const phone = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshBasicMaterial({ map: phoneTexture(p, img), transparent: true, toneMapped: false })
      );
      phone.position.set(-sw * 0.4, -sh * 0.36, 0.55);
      phone.rotation.y = 0.26;
      g.add(phone);
    }

    const num = textW({ text: p.n + ' / 06', font: '"JetBrains Mono", monospace', size: 40, spacing: 4, pad: 14, color: '#e9d7b3' }, sw * 0.13, 0.95);
    num.position.set(0, sh / 2 + 0.26, 0.03);
    if (!SMALL) g.add(num);

    const title = textW({ text: p.title.toUpperCase(), size: 110, pad: 12, spacing: 2, color: '#f7f4ec' }, sw * 0.6, 0.95);
    title.position.set(0, -sh / 2 - 0.66, 0.03);
    if (!SMALL) g.add(title);

    const halo = glowSprite(sw * 1.8, glowLime, 0.0);
    halo.position.z = -0.9;
    g.add(halo);

    g.traverse((o) => { if (o.material) o.userData.base = o.material.opacity; });

    world.add(g);
    screens.push({ group: g, z, base: g.position.y, halo });
  });

  const workWord = new THREE.Group();
  world.add(workWord);

  /* ---- stack ring ---- */
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0, 2.0, L.stack.z);
  world.add(stackGroup);

  const TOOLS = ['React', 'Next.js', 'TypeScript', 'Tailwind', 'TanStack Query', 'Zustand', 'Redux Toolkit', 'Node.js', 'WebSockets', 'WebRTC', 'HLS.js', 'GSAP', 'Framer Motion', 'Git', 'Figma'];
  const chipGroup = new THREE.Group();
  stackGroup.add(chipGroup);
  function chipTexture(label, hot) {
    const fs = 34, pad = 30;
    mctx.font = '500 ' + fs + 'px "JetBrains Mono", monospace';
    const tw = Math.ceil(mctx.measureText(label.toUpperCase()).width);
    const w = tw + pad * 2, h = 76;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    roundRect(x, 2, 2, w - 4, h - 4, (h - 4) / 2);
    x.fillStyle = hot ? 'rgba(40,34,28,.9)' : 'rgba(20,24,40,.82)'; x.fill();
    x.strokeStyle = hot ? 'rgba(233,215,179,.6)' : 'rgba(247,244,236,.18)';
    x.lineWidth = 2; x.stroke();
    x.fillStyle = hot ? '#e9d7b3' : 'rgba(247,244,236,.85)';
    x.font = '500 ' + fs + 'px "JetBrains Mono", monospace';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label.toUpperCase(), w / 2, h / 2 + 1);
    return canvasTex(c);
  }
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(SMALL ? 2.2 : 3.4, 1),
    new THREE.MeshBasicMaterial({ color: 0x9d94dd, wireframe: true, transparent: true, opacity: 0.22, toneMapped: false })
  );
  orb.position.set(SMALL ? 1.5 : 6.4, 1.4, -16);
  stackGroup.add(orb);
  const orb2 = new THREE.Mesh(
    new THREE.TorusGeometry(SMALL ? 2.9 : 4.6, 0.012, 6, 120),
    new THREE.MeshBasicMaterial({ color: 0xe9d7b3, transparent: true, opacity: 0.35, toneMapped: false })
  );
  orb2.position.copy(orb.position);
  orb2.rotation.x = 1.2;
  stackGroup.add(orb2);
  const orbGlow = glowSprite(SMALL ? 8 : 15, glowBlue, 0.14);
  orbGlow.position.set(orb.position.x, orb.position.y, orb.position.z - 3);
  stackGroup.add(orbGlow);

  /* ---- contact portal ---- */
  const contact = new THREE.Group();
  contact.position.set(0, 2.0, L.portal.z);
  world.add(contact);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(L.portal.r, 0.045, 12, 150),
    new THREE.MeshBasicMaterial({ color: 0xe9d7b3, toneMapped: false, transparent: true, opacity: 0.5 })
  );
  contact.add(ring);
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(L.portal.r2, 0.012, 8, 150),
    new THREE.MeshBasicMaterial({ color: 0xa9a2e8, toneMapped: false, transparent: true, opacity: 0.4 })
  );
  contact.add(ring2);
  const portalGlow = glowSprite(L.portal.r * 4, glowLime, 0.22);
  portalGlow.position.z = -1;
  contact.add(portalGlow);

  
  /* ---- dust ---- */
  const dustCount = L.dust.n;
  const dustGeo = new THREE.BufferGeometry();
  const dpos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dpos[i * 3] = (Math.random() - 0.5) * L.dust.spread;
    dpos[i * 3 + 1] = Math.random() * 12 - 2.4;
    dpos[i * 3 + 2] = 16 - Math.random() * 130;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xd2d6e4, size: 0.035, transparent: true, opacity: 0.6, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false
  }));
  world.add(dust);

  /* ---- ambient atmosphere ---- */
  const auraTex = [glowTexture(122, 104, 216), glowLime, glowTexture(96, 128, 214)];
  [[-14, 6.5, -12, 46, 0.1], [16, 8, -34, 54, 0.09], [-18, 4, -58, 50, 0.08], [12, 9, -84, 58, 0.1]].forEach((a, i) => {
    const sp = glowSprite(a[3], auraTex[i % 3], a[4]);
    sp.position.set(a[0], a[1], a[2]);
    world.add(sp);
  });

  /* ---- camera path (smooth, exactly mapped to scroll) ---- */
  const KEYS = L.path;
  const nK = KEYS.length;
  const camPos = new THREE.Vector3();
  const camTgt = new THREE.Vector3();

  function samplePath(p, outPos, outTgt) {
    p = clamp(p, KEYS[0][0], KEYS[nK - 1][0]);
    let i = 0;
    while (i < nK - 2 && p > KEYS[i + 1][0]) i++;
    const k1 = KEYS[i], k2 = KEYS[i + 1];
    const k0 = KEYS[Math.max(0, i - 1)], k3 = KEYS[Math.min(nK - 1, i + 2)];
    const dt = k2[0] - k1[0];
    const t = dt > 0 ? (p - k1[0]) / dt : 0;
    const t2 = t * t, t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    for (let c = 0; c < 3; c++) {
      const v1 = k1[1 + c], v2 = k2[1 + c];
      const m1 = i === 0 ? 0 : ((v2 - k0[1 + c]) / (k2[0] - k0[0])) * dt;
      const m2 = i + 2 > nK - 1 ? 0 : ((k3[1 + c] - v1) / (k3[0] - k1[0])) * dt;
      outPos.setComponent(c, h00 * v1 + h10 * m1 + h01 * v2 + h11 * m2);

      const a1 = k1[4 + c], a2 = k2[4 + c];
      const n1 = i === 0 ? 0 : ((a2 - k0[4 + c]) / (k2[0] - k0[0])) * dt;
      const n2 = i + 2 > nK - 1 ? 0 : ((k3[4 + c] - a1) / (k3[0] - k1[0])) * dt;
      outTgt.setComponent(c, h00 * a1 + h10 * n1 + h01 * a2 + h11 * n2);
    }
  }

  [hero, stackGroup, contact, workWord, profileWord].forEach(prepare);

  /* ---- state ---- */
  let targetP = clamp(window.scrollY / scrollMax(), 0, 1);
  let p = targetP;
  let lastP = p;
  let vel = 0;
  let mouseX = 0, mouseY = 0, smX = 0, smY = 0;
  let activeProj = -1;
  let sectionKey = '';
  let running = false;

  window.addEventListener('scroll', () => {
    targetP = clamp(window.scrollY / scrollMax(), 0, 1);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, baseDPR));
    renderer.setSize(w, h, false);
  }, { passive: true });

  /* ---- DOM sync ---- */
  function setPanel(el, o, local, isFirst) {
    if (o <= 0.002 && !isFirst) {
      if (el.style.visibility !== 'hidden') { el.style.visibility = 'hidden'; el.inert = true; }
      return;
    }
    if (el.style.visibility !== 'visible') { el.style.visibility = 'visible'; el.inert = false; }
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate3d(0,${((0.5 - local) * 24).toFixed(1)}px,0)`;
  }

  function syncDom() {
    for (let i = 0; i < panels.length; i++) {
      const w = WINDOWS[i];
      const span = w.b - w.a;
      const local = clamp((p - w.a) / span, 0, 1);
      let o = 1;
      const fade = 0.18;
      if (local < fade) o = i === 0 ? 1 : local / fade;
      else if (local > 1 - fade) o = i === panels.length - 1 ? 1 : (1 - local) / fade;
      setPanel(panels[i], smooth(clamp(o, 0, 1)), local, i === 0);
    }

    if (railFill) railFill.style.height = (p * 100).toFixed(2) + '%';
    if (counterEl) counterEl.style.opacity = (p >= WORK_A - 0.02 && p <= WORK_B + 0.02) ? '1' : '0';

    let idx = Math.floor(clamp((p - WORK_A) / (WORK_B - WORK_A), 0, 0.9999) * PROJECTS.length);
    idx = clamp(idx, 0, PROJECTS.length - 1);
    if (idx !== activeProj) {
      activeProj = idx;
      projEls.forEach((el, i) => el.classList.toggle('is-on', i === idx));
      if (counterNum) counterNum.textContent = PROJECTS[idx].n;
    }

    let keyNow = WINDOWS[0].key;
    for (const w of WINDOWS) if (p >= w.a) keyNow = w.key;
    if (keyNow !== sectionKey) {
      sectionKey = keyNow;
      navLinks.forEach((a, i) => a.classList.toggle('is-on', ['about', 'work', 'stack', 'contact'][i] === keyNow));
    }
  }

  function prepare(g) {
    g.traverse((o) => { if (o.material) o.userData.base = o.material.opacity; });
  }

  function fadeGroup(g, k) {
    g.traverse((o) => {
      if (o.material && o.userData.base !== undefined) {
        if (!o.material.transparent) { o.material.transparent = true; o.material.needsUpdate = true; }
        o.material.opacity = o.userData.base * k;
      }
    });
  }

  /* ---- frame loop ---- */
  const clock = new THREE.Clock();
  let frames = 0, acc = 0, degraded = false;

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta());

    p += (targetP - p) * (1 - Math.exp(-7 * dt));
    if (Math.abs(targetP - p) < 0.00004) p = targetP;
    vel = (p - lastP) / Math.max(dt, 0.001);
    lastP = p;

    smX += (mouseX - smX) * (1 - Math.exp(-4 * dt));
    smY += (mouseY - smY) * (1 - Math.exp(-4 * dt));

    syncDom();
    samplePath(p, camPos, camTgt);

    camPos.x += smX * (SMALL ? 0.18 : 0.45);
    camPos.y += -smY * (SMALL ? 0.1 : 0.22);

    if (p > WORK_A - 0.05 && p < WORK_B + 0.05 && activeProj >= 0) {
      const s = screens[activeProj];
      const w = clamp(1 - Math.abs(camPos.z - s.z) / 15, 0, 1);
      camTgt.lerp(s.group.position, 0.32 * smooth(w));
    }

    camTgt.x += smX * (SMALL ? 0.1 : 0.3);
    camTgt.y += -smY * (SMALL ? 0.06 : 0.16);

    camera.position.copy(camPos);
    camera.lookAt(camTgt);
    camera.rotation.z += smX * 0.012;
    sky.position.copy(camera.position);

    const fov = L.fov + clamp(Math.abs(vel) * 24, 0, 5);
    if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }

    const t = clock.elapsedTime;
    wire.rotation.y = t * 0.12;
    wire.rotation.x = t * 0.06;
    orb.rotation.y = t * 0.12; orb.rotation.x = t * 0.05; orb2.rotation.z = t * 0.16;
    ring.rotation.z = t * 0.15;
    ring2.rotation.z = -t * 0.09;
    dust.position.z = (t * 0.5) % 6;
    heroGlow.material.opacity = 0.24 + Math.sin(t * 0.9) * 0.05;

    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      const d = Math.abs(camPos.z - s.z);
      const on = i === activeProj ? 1 : 0;
      const k = i === activeProj ? clamp((15 - d) / 6, 0, 1) : 0;
      fadeGroup(s.group, k);
      s.group.visible = k > 0.01;
      s.group.position.y = s.base + Math.sin(t * 0.6 + i) * 0.05;
      s.halo.material.opacity = 0.05 + 0.18 * on * clamp((14 - d) / 6, 0, 1);
    }

    fadeGroup(hero, clamp((Math.abs(camPos.z - L.name.z) - 7) / 5, 0, 1));
    fadeGroup(stackGroup, clamp((34 - Math.abs(camPos.z - L.stack.z)) / 14, 0, 1));
    fadeGroup(contact, clamp((30 - Math.abs(camPos.z - L.portal.z)) / 12, 0, 1));
    fadeGroup(workWord, clamp((40 - Math.abs(camPos.z - (L.screen.z0 - 4))) / 12, 0, 1));
    fadeGroup(profileWord, clamp((34 - Math.abs(camPos.z - (L.about.z - 13))) / 12, 0, 1));

    renderer.render(scene, camera);

    frames++; acc += dt;
    if (!degraded && frames > 100) {
      const fps = frames / acc;
      if (fps < 42) {
        degraded = true;
        renderer.setPixelRatio(Math.min(1, baseDPR));
        dustGeo.setDrawRange(0, Math.floor(dustCount * 0.4));
      }
      frames = 0; acc = 0;
    }
  }

  /* ---- first paint, then reveal ---- */
  samplePath(p, camPos, camTgt);
  camera.position.copy(camPos);
  camera.lookAt(camTgt);
  syncDom();
  renderer.render(scene, camera);
  tickBoot(70);

  const imgs = [...document.querySelectorAll('.proj__shot img')];
  await Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve())));
  tickBoot(100);

  clearInterval(bootTimer);
  if (bootBar) bootBar.style.width = '100%';
  if (bootPct) bootPct.textContent = '100';
  if (bootLabel) bootLabel.textContent = 'Ready';
  document.body.classList.add('is-ready');
  running = true;
  clock.start();
  requestAnimationFrame(frame);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (document.body.classList.contains('is-ready')) {
      running = true;
      clock.start();
      requestAnimationFrame(frame);
    }
  });
}
