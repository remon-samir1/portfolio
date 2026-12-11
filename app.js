import * as THREE from './three.module.min.js';

/* ============================================================
   REMON SAMIR — portfolio v5 "the workshop"
   A plaster room with arched daylight, a herringbone floor and
   six builds standing on plinths. Scrolling walks the camera.
   Everything readable is real DOM text; this file only builds
   the room behind it. Reduced motion / no WebGL / ?flat never
   load this file at all.
   ============================================================ */

const root = document.documentElement;
const canvas = document.getElementById('gl');
const SMALL = window.matchMedia('(max-width: 1024px)').matches;
const DPR_CAP = SMALL ? 2 : 2;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));

/* ---------------- renderer ---------------- */
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
const MAXANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xF3ECDF);
scene.fog = new THREE.Fog(0xF2EADC, SMALL ? 10 : 14, SMALL ? 40 : 52);

const FOV = SMALL ? 62 : 52;
const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.1, 140);

/* ---------------- canvas texture helpers ---------------- */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function mktex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = MAXANISO;
  return t;
}
function rnd(seed) { // deterministic pseudo random in [0,1)
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* plaster: warm off-white with soft mottling and a fine tooth */
function plasterCanvas(size, base, seed) {
  const c = cv(size, size), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 220; i++) {
    const r = rnd(i + seed * 7), r2 = rnd(i * 3 + seed), r3 = rnd(i * 11 + seed * 3);
    const rad = size * (0.02 + r * 0.13);
    const g = x.createRadialGradient(r2 * size, r3 * size, 0, r2 * size, r3 * size, rad);
    const dark = r > 0.5;
    g.addColorStop(0, dark ? 'rgba(150,132,108,0.055)' : 'rgba(255,252,246,0.075)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, size, size);
  }
  const img = x.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 9;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.85;
  }
  x.putImageData(img, 0, 0);
  return c;
}

/* herringbone parquet: tile is 8 plank-widths, drawn with wraparound so it is seamless */
function herringboneCanvas() {
  const S = 512, w = S / 8, c = cv(S, S), x = c.getContext('2d');
  x.fillStyle = '#a3917a'; x.fillRect(0, 0, S, S);
  const tone = (i, j) => {
    const a = ((i % 8) + 8) % 8, b = ((j % 8) + 8) % 8;
    return 0.5 + 0.5 * rnd(a * 31 + b * 17 + 5);
  };
  for (let i = -1; i <= 8; i++) {
    for (let j = -1; j <= 8; j++) {
      const horiz = (((i + j) % 2) + 2) % 2 === 0;
      const L = horiz ? 2 * w : w, H = horiz ? w : 2 * w;
      const px = i * w, py = j * w;
      const t = tone(i, j);
      const R = Math.round(200 + t * 26), G = Math.round(182 + t * 24), B = Math.round(152 + t * 22);
      x.fillStyle = `rgb(${R},${G},${B})`;
      x.fillRect(px + 1.2, py + 1.2, L - 2.4, H - 2.4);
      x.save();
      x.beginPath(); x.rect(px + 1.2, py + 1.2, L - 2.4, H - 2.4); x.clip();
      x.strokeStyle = 'rgba(140,116,88,0.16)'; x.lineWidth = 1;
      for (let g = 0; g < 3; g++) {
        const o = 4 + rnd(i * 7 + j * 13 + g) * (w - 10);
        x.beginPath();
        if (horiz) { x.moveTo(px + 3, py + o); x.lineTo(px + L - 3, py + o + (rnd(g + i) - 0.5) * 3); }
        else { x.moveTo(px + o, py + 3); x.lineTo(px + o + (rnd(g + j) - 0.5) * 3, py + H - 3); }
        x.stroke();
      }
      x.restore();
    }
  }
  return c;
}

/* soft contact shadow */
function shadowCanvas() {
  const S = 256, c = cv(S, S), x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(58,42,24,0.62)');
  g.addColorStop(0.34, 'rgba(58,42,24,0.40)');
  g.addColorStop(0.66, 'rgba(58,42,24,0.13)');
  g.addColorStop(1, 'rgba(58,42,24,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  return c;
}

/* daylight seen through an opening */
function skyCanvas() {
  const W = 256, H = 384, c = cv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FFFDF7');
  g.addColorStop(0.45, '#FFF8EA');
  g.addColorStop(0.78, '#F8EBD6');
  g.addColorStop(1, '#E9D8BE');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const s = x.createRadialGradient(W * 0.5, H * 0.34, 0, W * 0.5, H * 0.34, W * 0.72);
  s.addColorStop(0, 'rgba(255,255,255,0.95)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = s; x.fillRect(0, 0, W, H);
  return c;
}

/* the copper plate screwed to each plinth */
function labelCanvas(title, num) {
  const W = 512, H = 96, c = cv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#B4552D'); g.addColorStop(0.5, '#C4663B'); g.addColorStop(1, '#A64A26');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,0.22)'; x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2);
  x.fillStyle = '#FDF6EC';
  x.font = '500 27px "JetBrains Mono", monospace';
  x.textBaseline = 'middle';
  x.fillText(num, 26, H / 2 + 1);
  x.font = '500 30px "Inter", sans-serif';
  x.fillText(title.toUpperCase(), 92, H / 2 + 1);
  return c;
}

const plasterTex = mktex(plasterCanvas(512, '#F2EBDF', 1), 2.2, 2.2);
const floorTex = mktex(herringboneCanvas(), 6.4, 33.5);
const shadowTex = mktex(shadowCanvas(), 1, 1);
const skyTex = mktex(skyCanvas(), 1, 1);

/* ---------------- materials ---------------- */
function texClone(t, rx, ry) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; }

const M = {
  wall: new THREE.MeshStandardMaterial({ map: texClone(plasterTex, 0.30, 0.30), roughness: 0.97, metalness: 0, side: THREE.DoubleSide }),
  ceiling: new THREE.MeshStandardMaterial({ map: texClone(plasterTex, 0.26, 0.26), color: 0xFBF6EC, emissive: 0xE8DDC9, emissiveIntensity: 0.85, roughness: 1, metalness: 0, side: THREE.DoubleSide }),
  floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.02, bumpMap: floorTex, bumpScale: 0.014 }),
  plinth: new THREE.MeshStandardMaterial({ map: texClone(plasterTex, 1.1, 1.1), color: 0xFFFBF3, emissive: 0x6A5A46, emissiveIntensity: 0.12, roughness: 0.9, metalness: 0 }),
  stone: new THREE.MeshStandardMaterial({ color: 0xCFC5B2, roughness: 0.86, metalness: 0 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xB4552D, roughness: 0.42, metalness: 0.62 }),
  oak: new THREE.MeshStandardMaterial({ color: 0xC0A581, roughness: 0.7, metalness: 0 }),
  paper: new THREE.MeshStandardMaterial({ color: 0xF8F3E9, roughness: 0.95, metalness: 0 }),
  sky: new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false })
};

/* ---------------- room ---------------- */
const ROOM = { halfW: 4.5, h: 3.9, front: 6, back: -40 };
const room = new THREE.Group();
scene.add(room);

function wallGeo(len, height, openings, depth) {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, height); s.lineTo(-len / 2, height); s.closePath();
  (openings || []).forEach((o) => {
    const hw = o.w / 2, r = hw, sill = o.sill, top = o.top;
    const p = new THREE.Path();
    p.moveTo(o.x - hw, sill);
    p.lineTo(o.x - hw, top - r);
    p.absarc(o.x, top - r, r, Math.PI, 0, true);
    p.lineTo(o.x + hw, sill);
    p.closePath();
    s.holes.push(p);
  });
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
}

const LEN = ROOM.front - ROOM.back;
const MIDZ = (ROOM.front + ROOM.back) / 2;

// floor + ceiling
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.halfW * 2, LEN), M.floor);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, MIDZ); room.add(floor);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.halfW * 2, LEN), M.ceiling);
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ROOM.h, MIDZ); room.add(ceil);

// left wall: four arched windows
const LWINDOWS = [3.5, -5, -13.5, -22, -30.5, -38].map((z) => ({ x: -z, w: 1.45, sill: 0.75, top: 3.15 }));
const leftWall = new THREE.Mesh(wallGeo(LEN, ROOM.h, LWINDOWS, 0.36), M.wall);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-ROOM.halfW - 0.36, 0, MIDZ);
room.add(leftWall);

// right wall: three shallow arched niches
const RNICHES = [-1, -9.5, -18, -26.5, -35].map((z) => ({ x: z, w: 1.3, sill: 1.0, top: 2.7 }));
const rightWall = new THREE.Mesh(wallGeo(LEN, ROOM.h, RNICHES, 0.36), M.wall);
rightWall.rotation.y = -Math.PI / 2;
rightWall.position.set(ROOM.halfW + 0.36, 0, MIDZ);
room.add(rightWall);

// front wall (behind the visitor) and the far wall with the big window
const frontWall = new THREE.Mesh(wallGeo(ROOM.halfW * 2 + 0.8, ROOM.h, [{ x: 0, w: 2.2, sill: 0, top: 2.9 }], 0.36), M.wall);
frontWall.rotation.y = Math.PI;
frontWall.position.set(0, 0, ROOM.front + 0.36);
room.add(frontWall);

const backWall = new THREE.Mesh(wallGeo(ROOM.halfW * 2 + 0.8, ROOM.h, [{ x: -0.9, w: 2.7, sill: 0.25, top: 3.35 }], 0.36), M.wall);
backWall.position.set(0, 0, ROOM.back - 0.36);
room.add(backWall);

// daylight panels behind every opening
function daylight(w, h, x, y, z, ry) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.sky);
  p.position.set(x, y, z); p.rotation.y = ry;
  room.add(p);
  return p;
}
LWINDOWS.forEach((o) => {
  const z = -o.x, h = o.top - o.sill;
  daylight(o.w + 0.15, h + 0.15, -ROOM.halfW - 0.55, o.sill + h / 2, z, Math.PI / 2);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(o.w * 3.2, h * 2.4),
    new THREE.MeshBasicMaterial({ map: shadowGlow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5, toneMapped: false }));
  g.position.set(-ROOM.halfW + 0.02, o.sill + h / 2, z);
  g.rotation.y = Math.PI / 2;
  room.add(g);
});
daylight(2.9, 3.3, -0.9, 0.25 + 1.6, ROOM.back - 0.6, 0);

// a soft radial glow texture for window bleed
function shadowGlow() {
  const S = 128, c = cv(S, S), x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,247,232,0.85)');
  g.addColorStop(0.5, 'rgba(255,244,224,0.28)');
  g.addColorStop(1, 'rgba(255,244,224,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------- light ---------------- */
scene.add(new THREE.HemisphereLight(0xFFF8EE, 0xE6D9C3, SMALL ? 1.35 : 1.15));
scene.add(new THREE.AmbientLight(0xFFF1DE, SMALL ? 0.5 : 0.42));
const sun = new THREE.DirectionalLight(0xFFE9CC, SMALL ? 1.6 : 2.3);
sun.position.set(-9, 7.5, 3);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xE9EDF6, 0.45);
fill.position.set(6, 5, -6);
scene.add(fill);
// one gallery spot that follows whichever object you are standing at
const spot = new THREE.SpotLight(0xFFF1DC, SMALL ? 0 : 26, 9, 0.62, 0.85, 1.6);
spot.position.set(0, 3.4, 0);
scene.add(spot);
scene.add(spot.target);

/* ---------------- small builders ---------------- */
function contactShadow(w, d, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({
    map: shadowTex, transparent: true, opacity: op, depthWrite: false
  }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
function plinth(h, w = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), M.plinth);
  body.position.y = h / 2;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.05, w + 0.08), M.stone);
  cap.position.y = h + 0.025;
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, w + 0.06), M.stone);
  base.position.y = 0.025;
  g.add(body, cap, base);
  return g;
}
function frameObject(tex, w, h) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), M.paper);
  const img = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.11, h - 0.11),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  img.position.z = 0.027;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.02, 0.06), M.copper);
  edge.position.y = h / 2 + 0.01;
  g.add(board, img, edge);
  g.rotation.x = -0.05;
  return g;
}
function posterObject(tex, w, h) {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.022), M.stone);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.013;
  g.add(back, face);
  g.rotation.x = -0.04;
  return g;
}
function labelPlate(title, num) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.112), new THREE.MeshBasicMaterial({
    map: mktex(labelCanvas(title, num), 1, 1), toneMapped: false
  }));
  return m;
}

/* ---------------- the six builds ---------------- */
const projEls = [...document.querySelectorAll('.proj')];
const PROJECTS = projEls.map((el, i) => ({
  i,
  side: el.dataset.side === 'left' ? -1 : 1,
  kind: el.dataset.object,
  src: el.dataset.src,
  title: el.dataset.title,
  el,
  z: -8.5 - i * 4.3
}));

function buildProject(p, tex) {
  const g = new THREE.Group();
  const isPoster = p.kind === 'poster';
  const ph = isPoster ? 0.92 : 1.0;
  g.add(plinth(ph, isPoster ? 0.95 : 1.08));
  const obj = isPoster ? posterObject(tex, 1.26, 1.58) : frameObject(tex, 2.44, 1.52);
  const topY = ph + 0.05;
  obj.position.y = topY + (isPoster ? 0.79 : 0.76);
  obj.position.z = 0.02;
  g.add(obj);
  const lab = labelPlate(p.title, '0' + (p.i + 1));
  lab.position.set(0, ph * 0.62, 0.5);
  g.add(lab);
  const sh = contactShadow(2.6, 2.4, 0.6);
  sh.position.y = 0.012;
  g.add(sh);
  return g;
}

/* ---------------- props that are not projects ---------------- */
function archMaquette() {
  const g = new THREE.Group();
  g.add(plinth(0.86, 0.78));
  const shape = new THREE.Shape();
  const w = 0.3, h = 0.62, r = w;
  shape.moveTo(-w, 0); shape.lineTo(-w, h - r);
  shape.absarc(0, h - r, r, Math.PI, 0, true);
  shape.lineTo(w, 0); shape.closePath();
  const hole = new THREE.Path();
  const iw = 0.16, ih = 0.44, ir = iw;
  hole.moveTo(-iw, 0.06); hole.lineTo(-iw, ih - ir);
  hole.absarc(0, ih - ir, ir, Math.PI, 0, true);
  hole.lineTo(iw, 0.06); hole.closePath();
  shape.holes.push(hole);
  const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 16 }), M.plinth);
  arch.position.set(0, 0.94, -0.06);
  g.add(arch);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), M.copper);
  ball.position.set(0.26, 1.01, 0.02);
  g.add(ball);
  const sh = contactShadow(1.8, 1.8, 0.55); sh.position.y = 0.012; g.add(sh);
  return g;
}

function stillLife() {
  const g = new THREE.Group();
  g.add(plinth(0.44, 1.3));
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), M.plinth);
  s.position.set(-0.34, 0.79, 0);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 20, 48), M.stone);
  t.position.set(0.33, 0.74, 0);
  t.rotation.set(0, 0.4, 0.12);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.42, 24), M.copper);
  c.position.set(0.02, 0.7, 0.2);
  g.add(s, t, c);
  const sh = contactShadow(2.2, 1.7, 0.5); sh.position.y = 0.012; g.add(sh);
  return g;
}

function shelf() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 2.5), M.oak);
  board.position.set(0, 0, 0);
  g.add(board);
  const items = [
    ['cyl', 0.07, 0.2, M.plinth], ['cube', 0.16, M.stone], ['cone', 0.1, 0.22, M.copper],
    ['sphere', 0.09, M.plinth], ['cyl', 0.05, 0.3, M.stone], ['cube', 0.12, M.oak],
    ['sphere', 0.07, M.copper], ['cyl', 0.09, 0.14, M.plinth]
  ];
  items.forEach((it, i) => {
    let m;
    if (it[0] === 'cyl') m = new THREE.Mesh(new THREE.CylinderGeometry(it[1], it[1], it[2], 24), it[3]);
    else if (it[0] === 'cube') m = new THREE.Mesh(new THREE.BoxGeometry(it[1], it[1], it[1]), it[2]);
    else if (it[0] === 'cone') m = new THREE.Mesh(new THREE.ConeGeometry(it[1], it[2], 24), it[3]);
    else m = new THREE.Mesh(new THREE.SphereGeometry(it[1], 24, 18), it[2]);
    const hh = it[0] === 'cyl' ? it[2] / 2 : it[0] === 'cone' ? it[2] / 2 : it[0] === 'cube' ? it[1] / 2 : it[1];
    m.position.set(0, 0.028 + hh, -1.05 + i * 0.3);
    g.add(m);
  });
  return g;
}

function bench() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 0.52), M.stone);
  top.position.y = 0.44;
  g.add(top);
  [-0.9, 0.9].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.42), M.plinth);
    leg.position.set(x, 0.21, 0);
    g.add(leg);
  });
  const sh = contactShadow(3.0, 1.2, 0.42); sh.position.y = 0.012; g.add(sh);
  return g;
}

const heroProp = archMaquette(); heroProp.position.set(1.55, 0, -2.2); heroProp.rotation.y = -0.55; room.add(heroProp);
const aboutProp = stillLife(); aboutProp.position.set(-2.5, 0, -5.4); aboutProp.rotation.y = 0.62; room.add(aboutProp);
const shelfProp = shelf(); shelfProp.position.set(1.55, 1.24, -39.5); shelfProp.rotation.y = Math.PI / 2; room.add(shelfProp);
const benchProp = bench(); benchProp.position.set(-1.1, 0, -38.6); benchProp.rotation.y = 0.15; room.add(benchProp);

/* ---------------- load the images, place the builds ---------------- */
const loader = new THREE.TextureLoader();
const texes = await Promise.all(PROJECTS.map((p) => loader.loadAsync(p.src).catch(() => null)));
texes.forEach((t) => {
  if (!t) return;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAXANISO;
  t.minFilter = THREE.LinearMipmapLinearFilter;
});
PROJECTS.forEach((p, i) => {
  const g = buildProject(p, texes[i]);
  g.position.set(p.side * 2.35, 0, p.z);
  g.rotation.y = -p.side * 0.5;
  room.add(g);
  p.obj = g;
  p.focus = new THREE.Vector3(p.side * 2.2, 1.3, p.z);
});

/* ---------------- camera stops ---------------- */
const UP = new THREE.Vector3(0, 1, 0);
function axisLook(camPos, objPos, shiftX) {
  const v = new THREE.Vector3().subVectors(objPos, camPos);
  const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV) / 2) * camera.aspect);
  const ang = Math.atan(shiftX * Math.tan(hfov / 2));
  return camPos.clone().add(v.applyAxisAngle(UP, ang));
}

const WORK_P0 = 0.25, WORK_STEP = 0.0955;
const WORK_PS = PROJECTS.map((_, i) => WORK_P0 + i * WORK_STEP);

/* phones: at a project stop the frame and its plinth are pushed into the top of
   the screen with a lens shift, so the card can sit below without covering them */
const LENS_Y = SMALL ? 0.49 : 0;
const LENS_A = WORK_PS[0] - 0.03, LENS_B = WORK_PS[WORK_PS.length - 1] + 0.03;
function lensAt(p) {
  if (!LENS_Y) return 0;
  const ramp = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return LENS_Y * ramp(LENS_A, LENS_A + 0.032, p) * (1 - ramp(LENS_B - 0.032, LENS_B, p));
}

function buildStops() {
  const stops = [];
  const push = (p, pos, obj, shift, focus) => stops.push({
    p, pos: new THREE.Vector3(...pos),
    look: axisLook(new THREE.Vector3(...pos), new THREE.Vector3(...obj), shift),
    focus: new THREE.Vector3(...focus)
  });

  push(0.0, [0, 1.56, 3.2], [0.8, 1.05, -7.5], 0, [1.55, 1.0, -2.2]);
  push(0.132, [-0.2, 1.5, -2.4], [-2.5, 0.9, -5.4], SMALL ? -0.16 : -0.3, [-2.5, 0.9, -5.4]);

  PROJECTS.forEach((p, i) => {
    const camX = p.side * (SMALL ? 0.55 : 0.5);
    const dist = SMALL ? (p.kind === 'poster' ? 4.05 : 4.6) : (p.kind === 'poster' ? 3.0 : 4.0);
    push(WORK_PS[i],
      [camX, SMALL ? 1.42 : 1.4, p.z + dist],
      [p.side * 2.3, SMALL ? 1.28 : 1.12, p.z],
      SMALL ? -0.06 : -0.28,
      [p.side * 2.2, 1.3, p.z]);
  });

  push(0.838, [0.15, 1.5, -35.4], [1.7, 1.32, -39.55], SMALL ? -0.16 : -0.26, [1.75, 1.3, -39.55]);
  push(0.962, [0.55, 1.52, -36.0], [-0.9, 1.6, -40], SMALL ? -0.1 : -0.3, [-0.9, 1.5, -40]);
  return stops;
}

let STOPS = buildStops();

/* keyframes: hold at each stop, glide between them */
function buildKeys() {
  const keys = [];
  STOPS.forEach((s, i) => {
    const dwell = i === 0 || i === STOPS.length - 1 ? 0.02 : 0.022;
    const a = Math.max(0, s.p - dwell), b = Math.min(1, s.p + dwell);
    keys.push({ p: a, pos: s.pos.clone(), look: s.look.clone(), focus: s.focus.clone() });
    if (b > a) keys.push({ p: b, pos: s.pos.clone(), look: s.look.clone(), focus: s.focus.clone() });
  });
  return keys;
}
let KEYS = buildKeys();

const _pos = new THREE.Vector3(), _look = new THREE.Vector3(), _foc = new THREE.Vector3();
function sampleKeys(p) {
  if (p <= KEYS[0].p) { _pos.copy(KEYS[0].pos); _look.copy(KEYS[0].look); _foc.copy(KEYS[0].focus); return; }
  const last = KEYS[KEYS.length - 1];
  if (p >= last.p) { _pos.copy(last.pos); _look.copy(last.look); _foc.copy(last.focus); return; }
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].p < p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = smooth((p - a.p) / Math.max(1e-6, b.p - a.p));
  _pos.lerpVectors(a.pos, b.pos, t);
  _look.lerpVectors(a.look, b.look, t);
  _foc.lerpVectors(a.focus, b.focus, t);
}

/* ---------------- panels ---------------- */
const panels = {
  hero: document.getElementById('p-hero'),
  about: document.getElementById('p-about'),
  work: document.getElementById('p-work'),
  stack: document.getElementById('p-stack'),
  contact: document.getElementById('p-contact')
};
const projNodes = [...document.querySelectorAll('.proj')];
const railFill = document.getElementById('rail-fill');
const countEl = document.getElementById('count');
const countNum = document.getElementById('c-num');
const navLinks = [...document.querySelectorAll('.nav a')];

const WINDOWS = [
  { el: panels.hero, c: 0.0, hw: 0.075 },
  { el: panels.about, c: 0.132, hw: 0.062 },
  { el: panels.stack, c: 0.838, hw: 0.062 },
  { el: panels.contact, c: 0.962, hw: 0.06 }
];

let shownProj = -1;
function setOpacity(el, v) {
  if (v <= 0.004) {
    if (el.style.visibility !== 'hidden') { el.style.visibility = 'hidden'; el.style.opacity = '0'; }
  } else {
    el.style.visibility = 'visible';
    el.style.opacity = String(v.toFixed(3));
  }
}
function updatePanels(p) {
  WINDOWS.forEach((w) => {
    const d = Math.abs(p - w.c) / w.hw;
    setOpacity(w.el, d >= 1 ? 0 : smooth((1 - d) * 1.6));
  });

  let best = -1, bestD = 9;
  WORK_PS.forEach((c, i) => { const d = Math.abs(p - c); if (d < bestD) { bestD = d; best = i; } });
  const workOn = bestD < 0.05;
  setOpacity(panels.work, workOn ? smooth((1 - bestD / 0.05) * 1.5) : 0);
  if (workOn && best !== shownProj) {
    projNodes.forEach((n, i) => n.classList.toggle('is-on', i === best));
    shownProj = best;
  }
  countEl.style.opacity = workOn ? '1' : '0';
  if (best >= 0) countNum.textContent = '0' + (best + 1);

  if (railFill) railFill.style.height = (p * 100).toFixed(2) + '%';
  const active = p < 0.09 ? 0 : p < 0.21 ? 1 : p < 0.79 ? 2 : p < 0.9 ? 3 : 4;
  navLinks.forEach((a, i) => a.classList.toggle('is-on', i === Math.max(0, active - 1)));
}

/* ---------------- scroll ---------------- */
const SECS = [...document.querySelectorAll('.snap')];
let targetP = 0, curP = 0, scrollMax = 1, secH = 1;
function readScroll() {
  scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const y = window.scrollY;
  if (!SECS.length) { targetP = clamp(y / scrollMax, 0, 1); return; }
  secH = SECS[0].getBoundingClientRect().height || window.innerHeight;
  const n = SECS.length;
  const i = clamp(Math.floor(y / secH + 1e-6), 0, n - 1);
  const f = clamp((y - i * secH) / secH, 0, 1);
  const a = STOPS[Math.min(i, STOPS.length - 1)].p;
  const b = STOPS[Math.min(i + 1, STOPS.length - 1)].p;
  targetP = i >= STOPS.length - 1 ? a : lerp(a, b, smooth(f));
}
readScroll();
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);

/* ---------------- pointer parallax ---------------- */
let mx = 0, my = 0, tmx = 0, tmy = 0;
if (!SMALL) {
  addEventListener('pointermove', (e) => {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
}

/* ---------------- resize ---------------- */
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP));
  STOPS = buildStops();
  KEYS = buildKeys();
  readScroll();
}
addEventListener('resize', onResize);
addEventListener('orientationchange', () => setTimeout(onResize, 220));

/* ---------------- navigation ---------------- */
document.querySelectorAll('[data-goto]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const v = parseFloat(el.dataset.goto || '0');
    window.scrollTo({ top: v * scrollMax, behavior: 'smooth' });
  });
});

/* plinth plates are drawn after the webfonts land, so they use the real faces */
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    PROJECTS.forEach((p) => {
      p.obj.children.forEach((c) => {
        if (c.isMesh && c.geometry.type === 'PlaneGeometry' && Math.abs(c.geometry.parameters.width - 0.6) < 0.01) {
          c.material.map = mktex(labelCanvas(p.title, '0' + (p.i + 1)), 1, 1);
          c.material.needsUpdate = true;
        }
      });
    });
  }).catch(() => {});
}

/* ---------------- the loop ---------------- */
const camPos = new THREE.Vector3().copy(KEYS[0].pos);
const camLook = new THREE.Vector3().copy(KEYS[0].look);
let last = performance.now();
let started = false;
let elapsed = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.06, Math.max(0.0001, (now - last) / 1000));
  last = now;
  if (document.hidden) return;
  elapsed += dt;

  curP = damp(curP, targetP, 9.5, dt);
  sampleKeys(curP);

  mx = damp(mx, tmx, 2.6, dt);
  my = damp(my, tmy, 2.6, dt);
  const par = SMALL ? 0 : 1;
  _look.x += mx * 0.5 * par;
  _look.y += my * 0.26 * par + Math.sin(elapsed * 0.42) * 0.012;

  const k = 1 - Math.exp(-7.5 * dt);
  camPos.lerp(_pos, k);
  camLook.lerp(_look, k);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[9] = -lensAt(curP);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

  // one gallery spot, parked over whichever object you are nearest
  spot.position.set(_foc.x * 0.55, 3.35, _foc.z + 1.75);
  spot.target.position.set(_foc.x, _foc.y, _foc.z);
  spot.intensity = damp(spot.intensity, SMALL ? 0 : 24, 3, dt);

  updatePanels(curP);
  renderer.render(scene, camera);

  if (!started) { started = true; reveal(); }
}

/* ---------------- first paint ---------------- */
function reveal() {
  const docEl = document.documentElement;
  const before = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = window.scrollY / before;
  docEl.classList.add('is-3d');
  docEl.classList.remove('is-booting');
  requestAnimationFrame(() => {
    const after = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (ratio > 0.001) window.scrollTo(0, ratio * after);
    readScroll();
    curP = targetP;
    window.__PF_READY__ = true;
  });
}

/* ?s=3 (or ?p=0.25, snapped to the nearest stop) lands a screenshot on a stop */
const forcedSec = (() => {
  const q = new URLSearchParams(location.search);
  if (q.has('s')) {
    const v = parseInt(q.get('s'), 10);
    return Number.isFinite(v) ? clamp(v, 0, 9) : null;
  }
  const v = parseFloat(q.get('p'));
  if (!Number.isFinite(v)) return null;
  let best = 0, bd = 9;
  STOPS.forEach((st, i) => { const d = Math.abs(st.p - v); if (d < bd) { bd = d; best = i; } });
  return best;
})();

requestAnimationFrame(tick);

if (forcedSec !== null) {
  const go = () => {
    const h = (SECS[0] && SECS[0].getBoundingClientRect().height) || window.innerHeight;
    window.scrollTo(0, forcedSec * h);
    readScroll(); curP = targetP; targetP = curP;
  };
  go();
  setTimeout(go, 500);
  setTimeout(go, 1600);
}
