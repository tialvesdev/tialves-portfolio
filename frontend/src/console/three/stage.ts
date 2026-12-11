import * as THREE from 'three';
import { MODEL, ORDER, TOOLS } from '../content';
import { S, emit } from '../store';
import { RM, make, num, psx, scene, texs, wireAll, type Obj } from './engine';
import { BUILD } from './models';

const ease = (x: number) => x * x * (3 - 2 * x);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tmp = new THREE.Vector3();
const N = ORDER.length;
const R0 = 2.7, stepA = (Math.PI * 2) / N, SELC = 0x3d8bff;
const ARR = (k: number) => 300 + k * 240 + 700;

type Layer = { R: THREE.WebGLRenderer; sc: THREE.Scene; cam: THREE.PerspectiveCamera; W: number; H: number };

/* camada de cima: os ícones dos saves e o modelo das seções. A cena existe antes do renderer. */
const topScene = scene();
const ICON: Record<string, Obj> = {};
export function icon(key: string, model: string): Obj {
  if (!ICON[key]) {
    const o = make(BUILD[model]);
    o.shadow.visible = false;
    o.root.visible = false;
    o.ry = 0.5;
    topScene.add(o.root);
    ICON[key] = o;
  }
  return ICON[key];
}
export const getIcon = (key: string): Obj | undefined => ICON[key];

let G: Layer, T: Layer;
let started = false, booted = false;
let blk: HTMLElement, bootTxt: HTMLElement, bootTool: HTMLElement;

function fit(L: Layer) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const nw = Math.max(1, Math.round(innerWidth * dpr)), nh = Math.max(1, Math.round(innerHeight * dpr));
  if (nw !== L.W || nh !== L.H) {
    L.W = nw;
    L.H = nh;
    L.R.setSize(nw, nh, false);
  }
}
function renderer(canvas: HTMLCanvasElement) {
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  R.setPixelRatio(1);
  R.setClearColor(0, 0);
  return R;
}

/* ---------- fundo: boot, monograma, estilhaços e o anel do menu ---------- */
let emb: Obj, PIECES: THREE.Mesh[];
type Shard = { o: THREE.Mesh; k: number; from: THREE.Vector3; to: THREE.Vector3; d: number; rx: number; ry: number; oa: number; or: number; oy: number; os: number };
const SH: Shard[] = [];
let floor: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, floorTex: THREE.CanvasTexture & { paint: () => void };
let ring: Obj[], halo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>, arrow: THREE.Mesh;
let ringA = 0, embRy = 0, hov = -1, lastModo = '';
const faceTo = (o: Obj, w: number, k: number) => {
  o.ry += ((((w - o.ry) % 6.283) + 9.425) % 6.283 - 3.1416) * k;
};

function buildBg() {
  emb = make(BUILD.monograma);
  emb.shadow.visible = false;
  G.sc.add(emb.root);
  emb.root.updateMatrixWorld(true);
  PIECES = emb.ud.pieces;
  const tg = new THREE.TetrahedronGeometry(0.11, 0);
  PIECES.forEach((p, k) => {
    const prm = (p.geometry as THREE.BoxGeometry).parameters, m = psx(num(TOOLS[k].c));
    for (let j = 0; j < 7; j++) {
      const o = new THREE.Mesh(tg, m);
      G.sc.add(o);
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = 7 + Math.random() * 3, s = Math.sqrt(1 - u * u);
      const to = p.localToWorld(V((Math.random() - 0.5) * prm.width * 0.8, (Math.random() - 0.5) * prm.height * 0.8, (Math.random() - 0.5) * prm.depth * 0.8));
      SH.push({
        o, k, from: V(Math.cos(a) * s * r, u * r * 0.6, Math.sin(a) * s * r), to, d: 300 + k * 240 + j * 30,
        rx: Math.random() * 4 + 1, ry: Math.random() * 4 + 1, oa: Math.random() * 6.283, or: 4.2 + Math.random() * 3.2, oy: (Math.random() - 0.5) * 4, os: 0.05 + Math.random() * 0.07,
      });
    }
  });
  /* piso: o pontilhado em perspectiva, sumindo no horizonte */
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  floorTex = Object.assign(new THREE.CanvasTexture(cv), { paint: () => {} });
  floorTex.anisotropy = 8;
  floorTex.paint = () => {
    const x = cv.getContext('2d')!, n = document.documentElement.dataset.modo === 'noite', c = cv.width / 2, s = 18;
    x.clearRect(0, 0, cv.width, cv.height);
    for (let i = s / 2; i < cv.width; i += s)
      for (let j = s / 2; j < cv.height; j += s) {
        const d = Math.hypot(i - c, j - c) / c;
        if (d > 1) continue;
        const a = Math.pow(1 - d, 1.4), big = ((i - s / 2) / s) % 4 === 0 && ((j - s / 2) / s) % 4 === 0;
        x.fillStyle = n ? `rgba(140,170,230,${a * (big ? 0.7 : 0.45)})` : `rgba(70,84,110,${a * (big ? 0.55 : 0.35)})`;
        x.beginPath();
        x.arc(i, j, big ? 2.2 : 1.4, 0, 7);
        x.fill();
      }
    const g = x.createRadialGradient(c, c, 0, c, c, c * 0.55);
    g.addColorStop(0, n ? 'rgba(80,120,200,.16)' : 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, cv.width, cv.height);
    floorTex.needsUpdate = true;
  };
  floorTex.paint();
  floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, opacity: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.05, -0.4);
  G.sc.add(floor);
  lastModo = document.documentElement.dataset.modo || '';
  ring = ORDER.map((id) => {
    const o = make(BUILD[MODEL[id]]);
    o.shadow.visible = false;
    G.sc.add(o.root);
    o.ry = Math.random() * 6;
    return o;
  });
  halo = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 32), new THREE.MeshBasicMaterial({ color: SELC, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2;
  G.sc.add(halo);
  arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 4), psx(SELC));
  arrow.rotation.x = Math.PI;
  G.sc.add(arrow);
}

function finishBoot() {
  if (booted) return;
  booted = true;
  blk.classList.add('off');
  bootTxt.classList.remove('on');
  bootTool.classList.remove('on');
  emit('bootDone');
}
/** Pula a abertura: a cena vai direto ao menu. */
export function skipBoot() {
  if (booted) return;
  S.T0 = performance.now() - 5800;
  finishBoot();
}
function bootUI(bp: number) {
  blk.classList.toggle('off', bp > 2900);
  blk.classList.toggle('flash', bp > 2900 && bp < 3050);
  bootTxt.classList.toggle('on', !booted && bp > 3100 && bp < 4600);
  const k = Math.max(0, Math.min(7, Math.floor((bp - 300) / 240)));
  bootTool.classList.toggle('on', !booted && bp > 300 && bp < 2900);
  if (bootTool.dataset.k !== String(k)) {
    bootTool.dataset.k = String(k);
    bootTool.textContent = TOOLS[k].n;
    bootTool.style.setProperty('--c', TOOLS[k].c);
  }
  if (bp > 5200) finishBoot();
}

function stepBg(t: number, dt: number) {
  fit(G);
  const asp = G.W / G.H, bp = t - S.T0, mi = ease(cl((bp - 4700) / 1000));
  bootUI(bp);
  G.cam.aspect = asp;
  G.cam.updateProjectionMatrix();
  const narrow = asp < 1, far = Math.max(1, 1.25 / asp), bootD = Math.max(6.2, 1.6 / (0.306 * asp));
  G.cam.position.copy(V(0, 0.35, bootD)).lerp(V(0, 2.1, narrow ? 16 : 10 * far), mi);
  tmp.copy(V(0, 0.35, 0)).lerp(V(0, narrow ? -1.3 : -0.95, 0), mi);
  G.cam.lookAt(tmp);
  /* estilhaços: cada peça do monograma chega na cor de uma ferramenta */
  SH.forEach((s, i) => {
    const o = s.o;
    if (mi <= 0) {
      const f = cl((bp - s.d) / 700), e = 1 - Math.pow(1 - f, 3);
      o.visible = f > 0 && bp < ARR(s.k);
      o.position.copy(s.from);
      o.position.x *= Math.min(1, asp * 1.1);
      o.position.lerp(s.to, e);
      o.rotation.set((bp / 1000) * s.rx * (1 - e), (bp / 1000) * s.ry * (1 - e), 0);
      o.scale.setScalar(1);
    } else {
      const a = s.oa + (t / 1000) * s.os, op = V(Math.cos(a) * s.or, s.oy + Math.sin(t / 1700 + i) * 0.25, Math.sin(a) * s.or - 1.5);
      o.visible = true;
      o.position.copy(s.to).lerp(op, mi);
      o.rotation.set((t / 1000) * s.rx * 0.3, (t / 1000) * s.ry * 0.3, 0);
      o.scale.setScalar(mi);
    }
  });
  PIECES.forEach((p, k) => {
    const a = ARR(k);
    p.visible = bp >= a;
    p.scale.setScalar(1 + 0.3 * cl(1 - (bp - a) / 220));
    wireAll(p.material as THREE.MeshToonMaterial[], bp < a + 220);
  });
  if (!RM && bp > 2900) embRy += dt * (mi > 0 ? 0.45 : 0.25);
  emb.root.position.copy(V(0, 0.35, 0)).lerp(V(0, narrow ? 2.2 : 3.5, -6), mi);
  emb.root.scale.setScalar(Math.max(0.001, 1 - mi));
  emb.root.visible = mi < 1;
  emb.spin.rotation.set(0, bp > 2900 ? Math.sin(embRy) * 0.45 : 0, 0);
  /* anel */
  ringA += (-S.selAbs * stepA - ringA) * (RM ? 1 : 1 - Math.pow(0.004, dt));
  let hs: { o: Obj; sc: number } | null = null;
  ring.forEach((o, i) => {
    const th = i * stepA + ringA, front = (Math.cos(th) + 1) / 2, isSel = i === S.sel, isHov = i === hov, inn = ease(cl(mi * 1.7 - i * 0.12));
    o.root.visible = inn > 0 && S.scr === 'menu';
    const base = (0.45 + 0.55 * Math.pow(front, 3)) * inn * (narrow ? 0.8 : 0.68);
    const sc = base * (isHov ? 1.12 : 1), lift = isHov ? 0.3 : isSel ? 0.12 : 0;
    o.bx = Math.sin(th) * R0 * (narrow ? 0.8 : 1);
    o.bz = Math.cos(th) * R0 - 0.4;
    o.bsc = base;
    o.root.position.set(o.bx, (RM ? 0 : Math.sin(t / 700 + i * 1.3) * 0.1) + lift, o.bz);
    o.root.scale.setScalar(sc);
    if (RM && isSel) o.ry = 0;
    if (!RM) {
      if (isSel) faceTo(o, 0, 0.09);
      else if (isHov) faceTo(o, 0.45, 0.2);
      else o.ry += dt * 0.16;
    }
    o.spin.rotation.y = o.ry;
    o.ud.theme?.(document.documentElement.dataset.modo === 'noite');
    if (o.ud.tick && !RM) o.ud.tick(t);
    if (o.ud.up !== undefined) o.ud.up = isSel || isHov;
    if (MODEL[ORDER[i]] === 'portatil') o.ud.lid.rotation.x += ((isSel || isHov ? -1.85 : -0.1) - o.ud.lid.rotation.x) * 0.15;
    if (isSel) hs = { o, sc };
  });
  const H = hs as { o: Obj; sc: number } | null;
  halo.visible = arrow.visible = !!H && mi > 0.9 && S.scr === 'menu';
  if (H) {
    const p = H.o.root.position, hh = H.o.half * H.sc;
    halo.position.set(p.x, p.y - hh - 0.12, p.z);
    halo.scale.setScalar(H.sc * 1.25 * (1 + (RM ? 0 : Math.sin(t / 300) * 0.06)));
    arrow.position.set(p.x, p.y + hh + 0.35 + (RM ? 0 : Math.abs(Math.sin(t / 260)) * 0.16), p.z);
    arrow.rotation.y = t / 600;
    arrow.scale.setScalar(H.sc * 1.3);
  }
  floor.material.opacity = mi;
  floor.visible = mi > 0;
  const md = document.documentElement.dataset.modo || '';
  if (md !== lastModo) {
    lastModo = md;
    floorTex.paint();
  }
  G.R.render(G.sc, G.cam);
}

/* hitbox: um quadrado grande e fixo no lugar de cada objeto do anel; não acompanha o modelo, então não pisca */
function hit(e: { clientX: number; clientY: number }) {
  let bi = -1, bz = -1e9;
  ring.forEach((o, i) => {
    if (!o.root.visible || o.bsc === undefined || o.bx === undefined || o.bz === undefined) return;
    const c = tmp.set(o.bx, 0, o.bz).project(G.cam), sx = ((c.x + 1) / 2) * innerWidth, sy = ((1 - c.y) / 2) * innerHeight;
    const t = tmp.set(o.bx, (1.25 * o.bsc) / 0.68, o.bz).project(G.cam), hs = Math.max(60, Math.abs(((1 - t.y) / 2) * innerHeight - sy));
    if (Math.abs(e.clientX - sx) < hs && Math.abs(e.clientY - sy) < hs && o.bz > bz) {
      bz = o.bz;
      bi = i;
    }
  });
  return bi;
}

/* ---------- camada de cima ---------- */
function camFor(o: Obj, r: DOMRect, big: boolean) {
  const asp = r.width / r.height, cam = T.cam;
  cam.aspect = asp;
  cam.updateProjectionMatrix();
  if (o.ud.cam) {
    cam.position.set(o.ud.cam[0], o.ud.cam[1], o.ud.cam[2]).multiplyScalar(Math.max(1, (o.ud.camA || 1.9) / asp));
    cam.lookAt(0, 0.02, 0);
  } else if (big) {
    /* afasta o bastante para o modelo girar inteiro sem cortar */
    const tf = Math.tan(Math.PI / 12) * 0.86, d = Math.max(o.rxz + o.rxz / (tf * asp), o.rxz + o.half / tf, 4.4);
    cam.position.set(0, d * 0.14, d);
    cam.lookAt(0, 0, 0);
  } else {
    cam.position.set(0, 0.7, 4.6).multiplyScalar(Math.max(1, 1 / asp) * 1.3);
    cam.lookAt(0, 0, 0);
  }
}
function stepTop(t: number, dt: number) {
  fit(T);
  T.R.setViewport(0, 0, T.W, T.H);
  T.R.setScissor(0, 0, T.W, T.H);
  T.R.clear();
  if (S.scr !== 'sec') return;
  const k = T.W / innerWidth, since = t - S.openT;
  /* em tela estreita a seção rola abaixo da faixa do topo: os modelos param ali */
  const roof = document.querySelector('#sec .win')?.getBoundingClientRect().top ?? 0;
  document.querySelectorAll<HTMLElement>('#sec [data-vp]').forEach((el, idx) => {
    const o = ICON[el.dataset.vp!];
    if (!o) return;
    const r = el.getBoundingClientRect();
    const L = Math.max(r.left, 0), Rr = Math.min(r.right, innerWidth), Tt = Math.max(r.top, roof), Bb = Math.min(r.bottom, innerHeight);
    if (Rr - L < 2 || Bb - Tt < 2) return;
    for (const q in ICON) ICON[q].root.visible = ICON[q] === o;
    const big = el.id === 'sVp', on = big || !!el.closest('[aria-selected=true]');
    if (!RM) o.ry += dt * (on ? (big ? 0.6 : 1.8) : 0.45);
    /* os logos balançam de frente: girando por inteiro, viravam um risco de perfil */
    const logo = el.dataset.vp!.startsWith('c:');
    o.spin.rotation.set(0, o.ud.still ? o.ud.ry0 ?? 0.08 : logo ? Math.sin(o.ry) * 0.55 : o.ry, 0);
    o.root.position.y = on && !big && !RM ? Math.sin(t / 260) * 0.08 : 0;
    if (o.ud.up !== undefined && S.cur === 'contato') o.ud.up = S.mailFlag;
    if (el.id === 'mbV') o.spin.rotation.set(0, -0.6, 0);
    o.ud.theme?.(document.documentElement.dataset.modo === 'noite');
    if (o.ud.tick && !RM) o.ud.tick(t);
    if (big && S.cur === 'experiencia') o.ud.feed = cl((since - 500) / 2200);
    wireAll(o.mats, since < (big ? 450 : 350 + idx * 110));
    camFor(o, r, big);
    T.R.setViewport(Math.round(r.left * k), Math.round((innerHeight - r.bottom) * k), Math.round(r.width * k), Math.round(r.height * k));
    T.R.setScissor(Math.round(L * k), Math.round((innerHeight - Bb) * k), Math.round((Rr - L) * k), Math.round((Bb - Tt) * k));
    T.R.render(T.sc, T.cam);
  });
}

/* ---------- projetos: qual caixa está sob o ponteiro ---------- */
const rc = new THREE.Raycaster();
export function gameAt(e: { clientX: number; clientY: number }, el: HTMLElement): number {
  const P = ICON['s:projetos'];
  if (!P || !T) return -1;
  const r = el.getBoundingClientRect();
  camFor(P, r, true);
  P.root.visible = true;
  P.root.updateMatrixWorld(true);
  rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), T.cam);
  const h = rc.intersectObject(P.root, true)[0];
  let n: THREE.Object3D | null = h ? h.object : null;
  while (n && n.userData.gi === undefined) n = n.parent;
  return n ? n.userData.gi : -1;
}

/** Onde o disco do jogo aparece na tela da estante: centro e diâmetro, em pixels. */
export function discAt(gi: number, el: HTMLElement) {
  const P = ICON['s:projetos'];
  if (!P || !T) return null;
  const r = el.getBoundingClientRect();
  camFor(P, r, true);
  P.root.updateMatrixWorld(true);
  let d: THREE.Object3D | undefined;
  P.root.traverse((o) => {
    if (o.userData.gi === gi && o.userData.disc) d = o.userData.disc as THREE.Object3D;
  });
  if (!d) return null;
  const px = (v: THREE.Vector3) => {
    v.project(T.cam);
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  };
  const [x, y] = px(d.getWorldPosition(new THREE.Vector3()));
  const [x2, y2] = px(d.localToWorld(new THREE.Vector3(0.58, 0, 0)));
  return { x, y, size: 2 * Math.hypot(x2 - x, y2 - y) };
}

/* ---------- laço ---------- */
let last = 0;
function loop(t: number) {
  requestAnimationFrame(loop);
  if (t - last < 1000 / 60 - 2) return;
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  stepBg(t, dt);
  stepTop(t, dt);
}

/** Liga a cena uma vez só (o StrictMode chama o efeito duas vezes com o mesmo DOM). */
export function startStage(cvBg: HTMLCanvasElement, cvTop: HTMLCanvasElement, skip: boolean) {
  if (started) return;
  started = true;
  blk = document.getElementById('blk')!;
  bootTxt = document.getElementById('bootTxt')!;
  bootTool = document.getElementById('bootTool')!;
  G = { R: renderer(cvBg), sc: scene(), cam: new THREE.PerspectiveCamera(34, 1, 0.1, 100), W: 0, H: 0 };
  T = { R: renderer(cvTop), sc: topScene, cam: new THREE.PerspectiveCamera(30, 1, 0.1, 50), W: 0, H: 0 };
  T.R.autoClear = false;
  T.R.setScissorTest(true);
  buildBg();
  ringA = -S.selAbs * stepA;

  cvBg.addEventListener('pointermove', (e) => {
    if (S.scr !== 'menu' || e.pointerType === 'touch') {
      hov = -1;
      return;
    }
    hov = hit(e);
    cvBg.style.cursor = hov >= 0 ? 'pointer' : '';
  });
  cvBg.addEventListener('pointerleave', () => {
    hov = -1;
  });
  cvBg.addEventListener('click', (e) => {
    if (S.scr !== 'menu') return;
    const i = hit(e);
    if (i < 0) return;
    hov = -1;
    cvBg.style.cursor = '';
    emit('open', i);
  });
  let tx: number | null = null;
  cvBg.addEventListener('touchstart', (e) => (tx = e.touches[0].clientX), { passive: true });
  cvBg.addEventListener('touchend', (e) => {
    if (tx === null || S.scr !== 'menu') return;
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) emit('step', d > 0 ? 1 : -1);
    tx = null;
  });

  S.T0 = performance.now() - (RM || skip ? 5800 : 0);
  requestAnimationFrame(loop);
  const f = document.fonts;
  const ready = f
    ? Promise.all([f.ready, f.load("600 20px 'Teko'"), f.load("16px 'DotGothic16'"), f.load('600 20px Cinzel'), f.load('700 20px Cinzel'), f.load("italic 500 15px 'Cormorant Garamond'"), f.load('800 20px Jost')])
    : Promise.resolve();
  ready.then(() => texs.forEach((t) => t.redraw())).catch(() => undefined);
}
