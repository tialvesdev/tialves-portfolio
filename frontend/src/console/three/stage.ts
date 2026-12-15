import * as THREE from 'three';
import { MODEL, ORDER, TOOLS } from '../content';
import { S, emit } from '../store';
import { RM, make, num, psx, scene, texs, wireAll, type Obj } from './engine';
import { BUILD } from './models';
import { audioReady, isMuted, musicIn, play, type Fx } from '../sound';

const ease = (x: number) => x * x * (3 - 2 * x);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tmp = new THREE.Vector3();
const N = ORDER.length;
const R0 = 2.7, stepA = (Math.PI * 2) / N, SELC = 0x3d8bff;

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

/* ---------- fundo: boot, logo, onda de estilhaços e o anel do menu ---------- */
/* A logo é um triângulo de três faces (front, back e dados numa peça só), feito de cacos.
   Os cacos vêm de trás da câmera, um brilho corre a logo e ela solta uma onda de estilhaços
   coloridos, que viram os triângulos que flutuam em volta do menu. */
type Caco = { o: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; home: THREE.Vector3; c: THREE.Color; d: number; off: THREE.Vector3; rv: THREE.Vector3; xn: number };
const CACOS: Caco[] = [];
const emb = { root: new THREE.Group(), spin: new THREE.Group() };
const edgeMat = new THREE.LineBasicMaterial({ color: 0xeaf1ff });
let edges: THREE.LineSegments;
type Shard = { o: THREE.Mesh; wa: number; wr: number; rx: number; ry: number; oa: number; or: number; oy: number; os: number; col: number; gone?: number };
const SH: Shard[] = [];
const WHITE = new THREE.Color(0xffffff);
const BOOM = 2900;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
let floor: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, floorTex: THREE.CanvasTexture & { paint: () => void };
let ring: Obj[], halo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>, arrow: THREE.Mesh;
let ringA = 0, embRy = 0, hov = -1, lastModo = '';
const faceTo = (o: Obj, w: number, k: number) => {
  o.ry += ((((w - o.ry) % 6.283) + 9.425) % 6.283 - 3.1416) * k;
};

function subdiv(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, n: number, out: THREE.Vector3[][]) {
  if (!n) {
    out.push([a, b, c]);
    return;
  }
  const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
  subdiv(a, ab, ca, n - 1, out);
  subdiv(ab, b, bc, n - 1, out);
  subdiv(ca, bc, c, n - 1, out);
  subdiv(ab, bc, ca, n - 1, out);
}

function buildLogo() {
  emb.root.add(emb.spin);
  G.sc.add(emb.root);
  const A = V(0, 0.85, 0), L = V(-0.95, -0.82, 0), R = V(0.95, -0.82, 0), C = V(0, -0.28, 0.5);
  const faces: [THREE.Vector3, THREE.Vector3, THREE.Vector3, number][] = [[A, L, C, 0x3d8bff], [A, C, R, 0x1f5fd0], [L, R, C, 0x9cc2ff]];
  /* contorno das faces, como o traço dos outros modelos: claro no escuro, tinta no claro */
  const eg = new THREE.BufferGeometry().setFromPoints([A, L, L, R, R, A, A, C, L, C, R, C]);
  edges = new THREE.LineSegments(eg, edgeMat);
  emb.spin.add(edges);
  faces.forEach(([a, b, c, col]) => {
    const parts: THREE.Vector3[][] = [];
    subdiv(a, b, c, 2, parts);
    parts.forEach((t) => {
      const h = t[0].clone().add(t[1]).add(t[2]).multiplyScalar(1 / 3);
      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap((v) => [v.x - h.x, v.y - h.y, v.z - h.z]), 3));
      const o = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      o.scale.setScalar(1.03);
      emb.spin.add(o);
      CACOS.push({ o, home: h, c: new THREE.Color(col), d: 300 + Math.random() * 800, off: V(rnd(-3, 3), rnd(-2, 2), rnd(4.5, 6)), rv: V(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)), xn: (h.x + 0.95) / 0.95 });
    });
  });
}

function buildBg() {
  buildLogo();
  const tg = new THREE.TetrahedronGeometry(0.11, 0);
  for (let i = 0; i < 56; i++) {
    const o = new THREE.Mesh(tg, psx(num(TOOLS[i % TOOLS.length].c)));
    o.visible = false;
    G.sc.add(o);
    SH.push({
      o, wa: (i / 56) * 6.283 + rnd(-0.08, 0.08), wr: rnd(1.5, 3.3),
      col: num(TOOLS[i % TOOLS.length].c), rx: Math.random() * 4 + 1, ry: Math.random() * 4 + 1, oa: Math.random() * 6.283, or: 4.2 + Math.random() * 3.2, oy: (Math.random() - 0.5) * 4, os: 0.05 + Math.random() * 0.07,
    });
  }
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

let boomed = false, tvOn = false, waitT0 = 0;
/** O estouro da logo: som dos cacos e entrada da música. */
function boom() {
  if (boomed) return;
  boomed = true;
  play('shatter');
  play('boot');
  musicIn();
}
function finishBoot() {
  if (booted) return;
  booted = true;
  boom();
  blk.classList.add('off');
  bootTxt.classList.remove('on');
  bootTool.classList.remove('on');
  emit('bootDone');
}
/** Primeiro gesto: libera o áudio e a abertura começa, com som. */
export function powerOn() {
  S.wait = false;
  S.T0 = performance.now();
}
/** Pula a abertura: a cena vai direto ao menu. */
export function skipBoot() {
  if (booted) return;
  S.T0 = performance.now() - 5800;
  finishBoot();
}
function bootUI(bp: number) {
  if (!tvOn && bp > 40) {
    tvOn = true;
    play('tv');
  }
  if (bp > BOOM) boom();
  blk.classList.toggle('off', bp > 2900);
  blk.classList.toggle('flash', bp > 2900 && bp < 3050);
  bootTxt.classList.toggle("on", !booted && bp > 3400 && bp < 4650);
  const k = Math.max(0, Math.min(7, Math.floor((bp - 300) / 240)));
  bootTool.classList.toggle('on', !booted && bp > 300 && bp < 2900);
  if (bootTool.dataset.k !== String(k)) {
    bootTool.dataset.k = String(k);
    if (bp > 300 && bp < BOOM) play('load');
    bootTool.textContent = TOOLS[k].n;
    bootTool.style.setProperty('--c', TOOLS[k].c);
  }
  if (bp > 5200) finishBoot();
}

const LOGO_W = 1.9, SOLO = 0.86, PAR = 0.62, TAN = Math.tan((34 / 2) * (Math.PI / 180));
let lockBp = 0;
function lockup(dist: number) {
  const k = ease(cl((lockBp - 2950) / 650));
  const ppu = innerHeight / (2 * dist * TAN), logoPx = LOGO_W * PAR * ppu, gap = Math.max(20, 0.3 * ppu * PAR);
  const tw = bootTxt.offsetWidth, total = logoPx + gap + tw, f = Math.min(1, (innerWidth * 0.74) / total);
  const start = (innerWidth - total * f) / 2, lx = (start + (logoPx * f) / 2 - innerWidth / 2) / ppu;
  /* o par desce para o meio da tela enquanto a logo desliza */
  const ly = 0.62 + (0.35 - 0.62) * k;
  tmp.set(lx, ly, 0).project(G.cam);
  bootTxt.style.left = `${start + (logoPx + gap) * f}px`;
  bootTxt.style.top = `${((1 - tmp.y) / 2) * innerHeight}px`;
  bootTxt.style.setProperty('--f', String(f));
  return { x: lx * k, y: ly, s: SOLO + (PAR * f - SOLO) * k };
}

function stepBg(t: number, dt: number) {
  fit(G);
  /* sem áudio liberado, a abertura espera o gesto em vez de rodar muda */
  if (S.wait) {
    if (audioReady() || isMuted()) S.wait = false;
    else S.T0 = t;
  }
  /* dá meio segundo ao navegador para liberar o áudio sozinho; só então aparece o botão */
  waitT0 ||= t;
  document.getElementById('playBtn')?.classList.toggle('on', S.wait && t - waitT0 > 500);
  const lbl = document.getElementById('skipLbl');
  if (lbl && lbl.dataset.w !== String(S.wait)) {
    lbl.dataset.w = String(S.wait);
    lbl.textContent = S.wait ? lbl.dataset.p! : lbl.dataset.s!;
  }
  const asp = G.W / G.H, bp = t - S.T0, mi = ease(cl((bp - 4700) / 1000));
  bootUI(bp);
  lockBp = bp;
  G.cam.aspect = asp;
  G.cam.updateProjectionMatrix();
  const narrow = asp < 1, far = Math.max(1, 1.25 / asp), bootD = Math.max(6.2, 1.6 / (0.306 * asp));
  /* no celular a câmera sobe: a mesma roda vira uma elipse alta e ocupa a tela em pé */
  G.cam.position.copy(V(0, 0.35, bootD)).lerp(narrow ? V(0, 7.2, 13.5) : V(0, 2.1, 10 * far), mi);
  tmp.copy(V(0, 0.35, 0)).lerp(V(0, narrow ? -1.9 : -0.95, 0), mi);
  G.cam.lookAt(tmp);
  /* cacos da logo: mergulham de trás da câmera e um brilho corre da esquerda para a direita */
  const xs = Math.min(1, asp * 1.1);
  CACOS.forEach((k) => {
    const f = cl((bp - k.d) / 1200), q = Math.pow(1 - f, 3);
    k.o.visible = f > 0;
    k.o.position.set(k.home.x + k.off.x * xs * q, k.home.y + k.off.y * q, k.home.z + k.off.z * q);
    k.o.rotation.set(k.rv.x * q, k.rv.y * q, k.rv.z * q);
    const b = Math.max(0, 1 - Math.abs((bp - 2200) * 0.0032 - k.xn) * 2.2);
    k.o.material.color.copy(k.c).lerp(WHITE, b * 0.85);
  });
  /* onda: no clarão, a logo solta os estilhaços coloridos, que depois viram os triângulos do menu */
  const wv = cl((bp - BOOM) / 1300), ew = 1 - Math.pow(1 - wv, 3);
  SH.forEach((s, i) => {
    const o = s.o, a = s.oa + (t / 1000) * s.os, drift = (t / 1000) * 0.05;
    o.visible = bp > BOOM;
    const wp = V(Math.cos(s.wa + drift) * s.wr * ew * xs, 0.62 + Math.sin(s.wa + drift) * s.wr * 0.75 * ew, -0.6 * ew);
    const op = V(Math.cos(a) * s.or, s.oy + Math.sin(t / 1700 + i) * 0.25, Math.sin(a) * s.or - 1.5);
    o.position.copy(wp).lerp(op, mi);
    const spin = 0.3 + 2.5 * (1 - ew);
    o.rotation.set((t / 1000) * s.rx * spin, (t / 1000) * s.ry * spin, 0);
    /* o que estourou volta crescendo, depois de um tempo */
    if (s.gone !== undefined && t - s.gone > 5000) s.gone = undefined;
    const volta = s.gone === undefined ? 1 : cl((t - s.gone - 4200) / 800);
    o.visible = bp > BOOM && volta > 0;
    o.scale.setScalar(Math.min(1, wv * 5) * volta);
  });
  stepBurst(t, dt);
  if (!RM && bp > BOOM) embRy += dt * (mi > 0 ? 0.45 : 0.25);
  const pulse = 1 + Math.sin(cl((bp - BOOM) / 350) * Math.PI) * 0.1;
  edges.visible = bp > 2250;
  edgeMat.color.setHex(bp < BOOM || document.documentElement.dataset.modo === 'noite' ? 0xeaf1ff : 0x141a26);
  /* depois do clarão a logo desliza para a esquerda e o nome entra ao lado */
  const lk = lockup(bootD);
  emb.root.position.copy(V(lk.x, lk.y, 0)).lerp(V(0, narrow ? 2.2 : 3.5, -6), mi);
  emb.root.scale.setScalar(Math.max(0.001, (1 - mi) * pulse * lk.s));
  emb.root.visible = mi < 1;
  emb.spin.rotation.set(bp > BOOM ? Math.sin(embRy * 0.7) * 0.1 : 0, bp > BOOM ? Math.sin(embRy) * 0.45 : 0, 0);
  /* anel */
  ringA += (-S.selAbs * stepA - ringA) * (RM ? 1 : 1 - Math.pow(0.004, dt));
  let hs: { o: Obj; sc: number } | null = null;
  ring.forEach((o, i) => {
    const th = i * stepA + ringA, front = (Math.cos(th) + 1) / 2, isSel = i === S.sel, isHov = i === hov, inn = ease(cl(mi * 1.7 - i * 0.12));
    o.root.visible = inn > 0 && S.scr === 'menu';
    const base = (0.45 + 0.55 * Math.pow(front, 3)) * inn * (narrow ? 0.95 : 0.68);
    const sc = base * (isHov ? 1.12 : 1), lift = isHov ? 0.3 : isSel ? 0.12 : 0;
    o.bx = Math.sin(th) * R0 * (narrow ? 0.62 : 1);
    o.bz = Math.cos(th) * R0 * (narrow ? 1.55 : 1) - 0.4;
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

/* ---------- estouro dos triângulos: cada cor solta uma coisa diferente ---------- */
type Kind = 'orbit' | 'spark' | 'leaf' | 'steam' | 'vortex' | 'bolt' | 'confetti' | 'ring';
type Part = { m: THREE.Mesh; v: THREE.Vector3; w: THREE.Vector3; born: number; life: number; kind: Kind; a: number; r: number; c: THREE.Vector3 };
const PARTS: Part[] = [];
const bxG = new THREE.BoxGeometry(0.1, 0.1, 0.1), plG = new THREE.PlaneGeometry(0.2, 0.11), spG = new THREE.IcosahedronGeometry(0.12, 0), rgG = new THREE.RingGeometry(0.9, 1, 40);
const FIGMA = [0xf24e1e, 0xff7262, 0xa259ff, 0x0acf83, 0x1abcfe];
/** A família da cor decide a animação. */
function kindOf(col: number): Kind {
  const h = new THREE.Color(col).getHSL({ h: 0, s: 0, l: 0 }).h * 360;
  if (h < 18 || h >= 340) return 'spark';
  if (h < 50) return 'steam';
  if (h < 75) return 'orbit';
  if (h < 170) return 'leaf';
  if (h < 205) return 'bolt';
  if (h < 255) return 'orbit';
  if (h < 300) return 'vortex';
  return 'confetti';
}
function burst(s: Shard, t: number) {
  const kind = kindOf(s.col), p = s.o.position.clone(), col = new THREE.Color(s.col);
  s.gone = t;
  play(kind as Fx);
  if (RM) return;
  const add = (geo: THREE.BufferGeometry, c: number | THREE.Color, v: THREE.Vector3, life: number, extra: Partial<Part> = {}, op = 1) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, side: THREE.DoubleSide }));
    m.position.copy(p);
    G.sc.add(m);
    PARTS.push({ m, v, w: V(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)), born: t, life, kind, a: Math.random() * 6.283, r: 0, c: p.clone(), ...extra });
  };
  const rv = (s0: number) => V(rnd(-s0, s0), rnd(-s0, s0), rnd(-s0, s0));
  /* onda de choque na cor do triângulo: dá resposta imediata ao clique, seja qual for a animação */
  add(rgG, col, V(0, 0, 0), 380, { kind: 'ring' }, 0.8);
  if (kind === 'orbit') for (let i = 0; i < 18; i++) add(bxG, col, V(0, 0, 0), 1700, { a: (i / 18) * 6.283, r: 0.05 });
  if (kind === 'spark') {
    add(spG, 0xfff2c0, V(0, 0, 0), 320, { r: 1 }, 0.9);
    for (let i = 0; i < 24; i++) add(bxG, i % 3 ? col : 0xffc15a, V(rnd(-1.6, 1.6), rnd(1, 3), rnd(-1, 1)), rnd(900, 1500));
  }
  if (kind === 'leaf') for (let i = 0; i < 14; i++) add(plG, i % 2 ? col : 0x9fd36a, V(rnd(-0.5, 0.5), rnd(0.2, 0.9), rnd(-0.4, 0.4)), rnd(1900, 2800), { a: Math.random() * 6.283 });
  if (kind === 'steam') for (let i = 0; i < 9; i++) add(spG, col.clone().lerp(new THREE.Color(0xffffff), 0.5), V(rnd(-0.15, 0.15), rnd(0.5, 0.9), rnd(-0.1, 0.1)), rnd(1500, 2200), { r: rnd(0.5, 1.2) }, 0.6);
  if (kind === 'vortex') for (let i = 0; i < 18; i++) add(bxG, col, V(0, 0, 0), 1500, { a: (i / 18) * 6.283, r: 0.9 });
  if (kind === 'bolt') {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) pts.push(V(-0.6 + i * 0.15, (i % 2 ? 1 : -1) * rnd(0.05, 0.22), 0));
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xe9fbff }));
    l.position.copy(p);
    l.rotation.z = rnd(-0.6, 0.6);
    G.sc.add(l);
    PARTS.push({ m: l as unknown as THREE.Mesh, v: V(0, 0, 0), w: V(0, 0, 0), born: t, life: 260, kind, a: 0, r: 0, c: p.clone() });
    for (let i = 0; i < 10; i++) add(bxG, i % 2 ? col : 0xffffff, rv(2.6), rnd(450, 800));
  }
  if (kind === 'confetti') for (let i = 0; i < 30; i++) add(plG, FIGMA[i % FIGMA.length], V(rnd(-1.8, 1.8), rnd(0.6, 2.8), rnd(-1, 1)), rnd(1500, 2300));
}
function stepBurst(t: number, dt: number) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const q = PARTS[i], age = t - q.born, k = age / q.life, m = q.m as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    if (k >= 1) {
      G.sc.remove(m);
      (m.material as THREE.Material).dispose();
      if (![bxG, plG, spG, rgG].includes(m.geometry as THREE.BufferGeometry & typeof bxG)) m.geometry.dispose();
      PARTS.splice(i, 1);
      continue;
    }
    const fade = 1 - k * k, s = age / 1000;
    if (q.kind === 'ring') {
      m.scale.setScalar(0.05 + ease(k) * 1.1);
      m.material.opacity = 0.8 * (1 - k);
      m.quaternion.copy(G.cam.quaternion);
    } else if (q.kind === 'orbit') {
      const a = q.a + s * 6, r = 0.05 + ease(k) * 0.95;
      m.position.set(q.c.x + Math.cos(a) * r, q.c.y + Math.sin(a) * r * 0.7, q.c.z + Math.sin(a * 0.5) * r * 0.4);
      m.rotation.set(s * 6, s * 5, 0);
      m.scale.setScalar(fade);
    } else if (q.kind === 'vortex') {
      const a = q.a + s * 9, r = k < 0.55 ? q.r * (1 - k / 0.55) : (k - 0.55) / 0.45 * 0.9;
      m.position.set(q.c.x + Math.cos(a) * r, q.c.y + Math.sin(a) * r, q.c.z);
      m.scale.setScalar(k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45);
    } else if (q.kind === 'bolt' && q.life === 260) {
      /* o raio pisca */
      q.m.visible = Math.floor(age / 45) % 2 === 0;
    } else if (q.kind === 'bolt' && m.geometry === bxG) {
      m.position.addScaledVector(q.v, dt);
      m.scale.setScalar(1 - k);
    } else if (q.kind === 'leaf') {
      m.position.set(q.c.x + q.v.x * s + Math.sin(s * 4 + q.a) * 0.18, q.c.y + q.v.y * s - s * s * 0.55, q.c.z + q.v.z * s);
      m.rotation.set(s * 3, s * 2 + q.a, Math.sin(s * 5 + q.a));
      m.scale.setScalar(1 - k * k * k);
    } else if (q.kind === 'steam') {
      m.position.set(q.c.x + q.v.x * s + Math.sin(s * 3 + q.a) * 0.06, q.c.y + q.v.y * s, q.c.z + q.v.z * s);
      m.scale.setScalar(0.6 + q.r * k * 2.2);
      m.material.opacity = 0.55 * (1 - k);
    } else if (q.kind === 'spark' && m.geometry === spG) {
      m.scale.setScalar(1 + k * 5);
      m.material.opacity = 0.9 * (1 - k);
    } else {
      /* faíscas e confete: arremesso com gravidade */
      q.v.y -= dt * (q.kind === 'confetti' ? 2.2 : 3.4);
      m.position.addScaledVector(q.v, dt);
      m.rotation.x += q.w.x * dt;
      m.rotation.y += q.w.y * dt;
      m.scale.setScalar(fade);
    }
  }
}
/** O código Konami: todos os triângulos estouram, um atrás do outro. */
export function burstAll() {
  SH.filter((s) => s.o.visible && s.gone === undefined).forEach((s, i) => {
    window.setTimeout(() => S.scr === 'menu' && s.gone === undefined && burst(s, performance.now()), i * 45);
  });
}
/** O triângulo mais perto do ponteiro, até 30 px de distância. */
function shardAt(e: { clientX: number; clientY: number }): Shard | null {
  let best: Shard | null = null, bd = (innerWidth < 700 ? 40 : 30) ** 2;
  for (const s of SH) {
    if (!s.o.visible || s.o.scale.x < 0.7) continue;
    const c = tmp.copy(s.o.position).project(G.cam);
    if (c.z > 1) continue;
    const d = (((c.x + 1) / 2) * innerWidth - e.clientX) ** 2 + (((1 - c.y) / 2) * innerHeight - e.clientY) ** 2;
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best;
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
  /* a câmera é uma só para todos os modelos: sem isto, o clique usava a posição do último desenhado */
  cam.updateMatrixWorld();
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
  /* e param no topo da folha da Stack, quando ela está aberta no celular */
  const chao = document.querySelector('#sC.open')?.getBoundingClientRect().top ?? innerHeight;
  /* a camada 3D fica acima do modal: com ele aberto, só o que está dentro dele é desenhado */
  const alvo = document.querySelector('.tmod') ? '.tmod [data-vp]' : '#sec [data-vp]';
  document.querySelectorAll<HTMLElement>(alvo).forEach((el, idx) => {
    const o = ICON[el.dataset.vp!];
    if (!o) return;
    const r = el.getBoundingClientRect();
    /* a camada 3D fica por cima de tudo: o que rolou para fora do painel precisa ser cortado aqui */
    /* a capa e o disco não entram no corte: o disco chega voando de fora do painel */
    const rola = el.closest('.gpar') ? undefined : el.closest('.sc, .gcorpo, .gtopo, #sec[data-k=stack] .stg, #sec[data-k=experiencia] .stg')?.getBoundingClientRect();
    /* e o que ainda está surgindo com o painel espera aparecer */
    const bloco = el.closest('.gcorpo>*');
    if (bloco && +getComputedStyle(bloco).opacity < 0.5) return;
    const L = Math.max(r.left, 0), Rr = Math.min(r.right, innerWidth), Tt = Math.max(r.top, roof, rola?.top ?? 0), Bb = Math.min(r.bottom, innerHeight, chao, rola?.bottom ?? innerHeight);
    if (Rr - L < 2 || Bb - Tt < 2) return;
    for (const q in ICON) ICON[q].root.visible = ICON[q] === o;
    const big = el.id === 'sVp', on = big || !!el.closest('[aria-selected=true], .sv[aria-pressed=true], .sv:hover, .tmod');
    if (!RM) o.ry += dt * (on ? (big ? 0.6 : 1.8) : 0.45);
    /* os logos balançam de frente: girando por inteiro, viravam um risco de perfil */
    const logo = el.dataset.vp!.startsWith('c:');
    o.spin.rotation.set(0, o.ud.still ? o.ud.ry0 ?? 0.08 : logo ? Math.sin(o.ry) * 0.55 : o.ry, 0);
    o.root.position.y = on && !big && !RM ? Math.sin(t / 260) * 0.08 : 0;
    if (o.ud.up !== undefined && S.cur === 'contato') o.ud.up = S.mailFlag;
    if (el.id === 'mbV') o.spin.rotation.set(0, -0.5, 0);
    o.ud.theme?.(document.documentElement.dataset.modo === 'noite');
    if (o.ud.tick && !RM) o.ud.tick(t);
    if (big && S.cur === 'experiencia') o.ud.feed = cl((since - 500) / 2200);
    /* a impressora é um botão: sobe e desce com o mouse em cima e cospe o papel de novo ao clicar */
    if (big && !RM && el.matches(':hover,:focus-visible')) o.root.position.y = Math.abs(Math.sin(t / 190)) * 0.1;
    const pt = big ? Number(el.dataset.t) : 0;
    if (pt && t - pt < 1600) o.ud.feed = cl((t - pt) / 1500);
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
  /* o anel no chão e a seta não contam: vale a primeira coisa atingida que seja de uma caixa */
  for (const h of rc.intersectObject(P.root, true)) {
    let n: THREE.Object3D | null = h.object;
    while (n && n.userData.gi === undefined) n = n.parent;
    if (n) return n.userData.gi;
  }
  return -1;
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

  /* o clique que pula ou liga a abertura morre aqui: sem isto, o mesmo toque acertava o menu que surge embaixo do dedo */
  let doBoot = false;
  addEventListener('pointerdown', () => (doBoot = S.scr === 'boot'), true);
  addEventListener(
    'click',
    (e) => {
      /* detail 0 é clique pelo teclado, que não veio deste toque */
      if (!doBoot || e.detail === 0) return;
      doBoot = false;
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );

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
    if (i < 0) {
      const s = shardAt(e);
      if (s) burst(s, performance.now());
      return;
    }
    hov = -1;
    cvBg.style.cursor = '';
    emit('open', i);
  });
  let tx: number | null = null;
  cvBg.addEventListener('touchstart', (e) => (tx = e.touches[0].clientX), { passive: true });
  cvBg.addEventListener('touchend', (e) => {
    if (tx === null || doBoot || S.scr !== 'menu') return;
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) emit('step', d > 0 ? 1 : -1);
    tx = null;
  });

  S.wait = !RM && !skip;
  S.T0 = performance.now() - (RM || skip ? 5800 : 0);
  requestAnimationFrame(loop);
  const f = document.fonts;
  const ready = f
    ? Promise.all([f.ready, f.load("600 20px 'Teko'"), f.load("16px 'DotGothic16'"), f.load('600 20px Cinzel'), f.load('700 20px Cinzel'), f.load("italic 500 15px 'Cormorant Garamond'"), f.load('800 20px Jost')])
    : Promise.resolve();
  ready.then(() => texs.forEach((t) => t.redraw())).catch(() => undefined);
}
