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
    screen: { x: 0, y: 4.2, w: 3.4, h: 2.12, z0: -16, gap: 6.2, yaw: 0 },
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
  renderer.setClearColor(0x070708, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const baseDPR = Math.min(window.devicePixelRatio || 1, SMALL ? 1.6 : 2);
  renderer.setPixelRatio(baseDPR);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070708, SMALL ? 0.028 : 0.022);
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
  const glowLime = glowTexture(217, 224, 75);
  const glowBlue = glowTexture(120, 145, 255);

  function glowSprite(size, tex = glowLime, opacity = 0.5) {
    return new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity, toneMapped: false })
    );
  }

  /* ---- lights ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xc3caff, 0.9);
  key.position.set(6, 12, 8);
  scene.add(key);
  const lime = new THREE.PointLight(0xd9e04b, 7, 26, 2);
  lime.position.set(0, 2.6, -4);
  scene.add(lime);

  /* ---- floor + rails ---- */
  const grid = new THREE.GridHelper(460, 184, 0x2c2c36, 0x16161b);
  grid.position.set(0, -2.3, -60);
  grid.material.transparent = true;
  grid.material.opacity = 0.7;
  world.add(grid);

  const railMat = new THREE.MeshBasicMaterial({ color: 0xd9e04b, transparent: true, opacity: 0.1, toneMapped: false });
  for (const sx of [-L.railX, L.railX]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 150), railMat);
    rail.position.set(sx, -1.62, -62);
    world.add(rail);
  }

  /* ---- hero ---- */
  const hero = new THREE.Group();
  hero.position.set(0, 0, L.name.z);
  world.add(hero);

  const name = textW({ text: 'REMON SAMIR', size: 220, spacing: 8, pad: 26, color: '#f8f6f0' }, L.name.w);
  name.position.set(0, L.name.y, 0);
  hero.add(name);

  const rule = new THREE.Mesh(
    new THREE.PlaneGeometry(L.name.w * 0.92, 0.014),
    new THREE.MeshBasicMaterial({ color: 0xd9e04b, toneMapped: false, transparent: true, opacity: 0.9 })
  );
  rule.position.set(0, L.name.y - (L.name.w / 5.3) * 0.72, 0.01);
  hero.add(rule);

  const sub = textW({ text: 'FRONT-END ENGINEER · ISMAILIA, EGYPT', font: '"JetBrains Mono", monospace', size: 44, spacing: 6, pad: 20, color: '#a9a69e' }, L.name.w * (SMALL ? 0.62 : 0.42));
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
    new THREE.MeshBasicMaterial({ color: 0x9aa6ff, wireframe: true, transparent: true, opacity: 0.26, toneMapped: false })
  );
  wire.position.set(L.about.wireX, L.about.wireY, -3);
  about.add(wire);

  const slabMat = new THREE.MeshStandardMaterial({ color: 0x16161c, metalness: 0.8, roughness: 0.4, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.6 + i * 0.4, 0.05, 1.4), slabMat);
    s.position.set(L.about.slabX - i * 0.25, 0.4 + i * 0.55, -5 - i * 1.6);
    s.rotation.y = -0.3 + i * 0.07;
    about.add(s);
  }

  const profileWord = textW({ text: 'PROFILE', size: 200, spacing: 12, pad: 16, color: '#3d3d46' }, L.about.wordS * 4.6, 0.45);
  profileWord.position.set(SMALL ? 0.6 : 2.4, L.about.wordY, -13);
  profileWord.rotation.y = -0.3;
  about.add(profileWord);

  /* ---- work corridor ---- */
  const PROJECTS = [
    { n: '01', title: 'Learnoo', img: 'learnoo', tag: 'LIVE · UNIVERSITY PLATFORM', items: ['Live sessions', 'WebRTC calls', 'HLS lectures', 'AR / EN routing'], accent: '#d9e04b' },
    { n: '02', title: 'Joba Natural Hub', img: 'joba', tag: 'LIVE · STOREFRONT', items: ['100+ catalogue', 'Category filters', 'Cart + pagination', 'RTL layouts'], accent: '#d9e04b' },
    { n: '03', title: 'ERP System', img: null, tag: 'INTERNAL · SUNMED', items: ['01 Inventory', '02 Clients', '03 Orders', '04 Invoices', '05 Reports', '06 Roles'], accent: '#8f9cff' },
    { n: '04', title: 'Joba Academy', img: null, tag: 'SHIPPED · COURSES', items: ['01 Courses', '02 Trainers', '03 Students', '04 Lessons', '05 Enrolments', '06 Reports'], accent: '#8f9cff' },
    { n: '05', title: 'Job Hunter', img: null, tag: 'IN DEVELOPMENT · OWN PRODUCT', items: ['01 Upload CV', '02 Match jobs', '03 Fit score', '04 ATS tips'], accent: '#d9e04b' },
    { n: '06', title: 'SunMed Agency', img: 'sunmed', tag: 'LIVE · CORPORATE', items: ['SSR + SSG', 'Bilingual', 'SEO', '95+ Lighthouse'], accent: '#d9e04b' }
  ];

  function panelTexture(p) {
    const W = 1024, H = 640;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#0a0a0d'; x.fillRect(0, 0, W, H);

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

    x.fillStyle = 'rgba(244,242,236,.42)';
    x.font = '500 21px "JetBrains Mono", monospace';
    x.fillText(`PROJECT ${p.n} — ${p.tag}`, 96, 116);

    x.font = '500 25px "JetBrains Mono", monospace';
    p.items.forEach((it, i) => {
      x.fillStyle = p.accent;
      x.fillRect(78, 214 + i * 46, 7, 7);
      x.fillStyle = i % 2 === 0 ? 'rgba(244,242,236,.82)' : 'rgba(244,242,236,.5)';
      x.fillText(it, 100, 232 + i * 46);
    });

    x.fillStyle = '#f7f5ef';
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

  const screens = [];
  PROJECTS.forEach((p, i) => {
    const g = new THREE.Group();
    const z = L.screen.z0 - i * L.screen.gap;
    g.position.set(L.screen.x, L.screen.y, z);
    g.rotation.y = L.screen.yaw;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(L.screen.w + 0.2, L.screen.h + 0.2, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x101014, metalness: 0.85, roughness: 0.35, transparent: true, opacity: 1 })
    );
    frame.position.z = -0.06;
    g.add(frame);

    let map;
    if (p.img) {
      const el = document.querySelector(`img[data-shot="${p.img}"]`);
      map = el ? imageTexture(el) : panelTexture(p);
    } else {
      map = panelTexture(p);
    }
    const screenMat = new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true, color: p.img ? 0xa8a8a8 : 0xffffff });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(L.screen.w, L.screen.h), screenMat);
    screen.position.z = 0.03;
    g.add(screen);

    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(L.screen.w + 0.2, 0.018),
      new THREE.MeshBasicMaterial({ color: 0xd9e04b, toneMapped: false, transparent: true, opacity: 0.9 })
    );
    strip.position.set(0, -L.screen.h / 2 - 0.13, 0.03);
    g.add(strip);

    const num = textW({ text: `${p.n} / 06`, font: '"JetBrains Mono", monospace', size: 40, spacing: 4, pad: 14, color: '#d9e04b' }, L.screen.w * 0.13, 0.95);
    num.position.set(0, L.screen.h / 2 + 0.24, 0.03);
    if (!SMALL) g.add(num);

    const title = textW({ text: p.title.toUpperCase(), size: 110, pad: 12, spacing: 2, color: '#f4f2ec' }, L.screen.w * 0.62, 0.95);
    title.position.set(0, -L.screen.h / 2 - 0.5, 0.03);
    if (!SMALL) g.add(title);

    const halo = glowSprite(L.screen.w * 1.7, glowLime, 0.0);
    halo.position.z = -0.55;
    g.add(halo);

    g.traverse((o) => { if (o.material) o.userData.base = o.material.opacity; });

    world.add(g);
    screens.push({ group: g, z, base: g.position.y, halo });
  });

  const workWord = textW({ text: 'SELECTED WORK', size: 190, spacing: 14, pad: 16, color: '#33333c' }, SMALL ? 4.4 : 9.0, 0.35);
  workWord.position.set(SMALL ? 0 : -1.5, SMALL ? 6.6 : 6.4, L.screen.z0 - 4);
  world.add(workWord);

  /* ---- stack ring ---- */
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0, 2.0, L.stack.z);
  world.add(stackGroup);

  const TOOLS = ['React', 'Next.js', 'TypeScript', 'Tailwind', 'TanStack Query', 'Zustand', 'Redux Toolkit', 'Node.js', 'WebSockets', 'WebRTC', 'HLS.js', 'GSAP', 'Framer Motion', 'Git', 'Figma'];
  const chipGroup = new THREE.Group();
  stackGroup.add(chipGroup);
  TOOLS.forEach((t, i) => {
    const a = (i / TOOLS.length) * Math.PI * 2;
    const m = textW({ text: t, font: '"JetBrains Mono", monospace', size: 54, spacing: 3, pad: 16, color: i % 3 === 0 ? '#d9e04b' : '#d3d0c8' }, SMALL ? 1.15 : 1.6, 0.92);
    m.position.set(Math.cos(a) * L.stack.r, Math.sin(a) * (SMALL ? 1.0 : 2.1), Math.sin(a * 2) * (SMALL ? 2.2 : 5));
    m.lookAt(0, m.position.y, 0);
    m.rotateY(Math.PI);
    chipGroup.add(m);
  });

  const stackWord = textW({ text: 'STACK', size: 220, spacing: 18, pad: 16, color: '#31313a' }, SMALL ? 3.6 : 6.6, 0.55);
  stackWord.position.set(0, L.stack.wordY, -6);
  stackGroup.add(stackWord);

  /* ---- contact portal ---- */
  const contact = new THREE.Group();
  contact.position.set(0, 2.0, L.portal.z);
  world.add(contact);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(L.portal.r, 0.045, 12, 150),
    new THREE.MeshBasicMaterial({ color: 0xd9e04b, toneMapped: false, transparent: true, opacity: 0.5 })
  );
  contact.add(ring);
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(L.portal.r2, 0.012, 8, 150),
    new THREE.MeshBasicMaterial({ color: 0x8f9cff, toneMapped: false, transparent: true, opacity: 0.4 })
  );
  contact.add(ring2);
  const portalGlow = glowSprite(L.portal.r * 4, glowLime, 0.22);
  portalGlow.position.z = -1;
  contact.add(portalGlow);

  const contactWord = textW({ text: 'CONTACT', size: 200, spacing: 16, pad: 16, color: '#35353e' }, SMALL ? 3.4 : 6.2, 0.45);
  contactWord.position.set(0, 0.5, -8);
  contact.add(contactWord);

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

    const fov = L.fov + clamp(Math.abs(vel) * 24, 0, 5);
    if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }

    const t = clock.elapsedTime;
    wire.rotation.y = t * 0.12;
    wire.rotation.x = t * 0.06;
    chipGroup.rotation.y = t * 0.09;
    ring.rotation.z = t * 0.15;
    ring2.rotation.z = -t * 0.09;
    dust.position.z = (t * 0.5) % 6;
    heroGlow.material.opacity = 0.24 + Math.sin(t * 0.9) * 0.05;

    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      const d = Math.abs(camPos.z - s.z);
      const on = i === activeProj ? 1 : 0.5;
      const k = clamp((18 - d) / 6, 0, 1) * (i === activeProj ? 1 : 0.55);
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
