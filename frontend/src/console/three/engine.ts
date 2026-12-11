import * as THREE from 'three';

/* As cores e as luzes foram afinadas sem gestão de cor: os hex entram e saem como estão. */
THREE.ColorManagement.enabled = false;

export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;
export type Tex = THREE.CanvasTexture & { redraw: () => void };
/** Texturas desenhadas em canvas; são redesenhadas quando as fontes terminam de carregar. */
export const texs: Tex[] = [];

export function tex(w: number, h: number, draw: Draw): Tex {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c) as Tex;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.redraw = () => {
    x.clearRect(0, 0, w, h);
    draw(x, w, h);
    t.needsUpdate = true;
  };
  texs.push(t);
  return t;
}

/** Textura lisa: desenhada em escala maior, com filtro linear e mipmaps. */
export function texHD(w: number, h: number, d: Draw, s: number): Tex {
  const t = tex(w * s, h * s, (x, W, H) => {
    x.save();
    x.scale(s, s);
    d(x, W / s, H / s);
    x.restore();
  });
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const GRAD = (() => {
  const t = new THREE.DataTexture(new Uint8Array([60, 130, 185]), 3, 1, THREE.RedFormat);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();

export type Mat = THREE.MeshToonMaterial;
export type MF = (color: number, map?: THREE.Texture | null) => Mat;

/** Material cel: três faixas de luz, faces chapadas. */
export function psx(color: number, map?: THREE.Texture | null): Mat {
  const m = new THREE.MeshToonMaterial({ color, map: map ?? null, gradientMap: GRAD });
  (m as unknown as { flatShading: boolean }).flatShading = true;
  m.userData.base = m.color.clone();
  return m;
}

export const dot = (n: number) => `${n}px DotGothic16,monospace`;
export const INK = 0x16181d, DARK = 0x2c2f37, RED = 0xd92b25, SUN = 0xffc919, FOIL = 0xc9ccd3;
export const MUG = 0xf2b400, TEAL = 0x23a495, BLUE = 0x2f78d8, LILAC = 0x8a74dc;

type V3 = [number, number, number];
export function mesh(g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], p?: V3 | null, r?: V3 | null, s?: V3 | null) {
  const o = new THREE.Mesh(geo, m);
  if (p) o.position.set(...p);
  if (r) o.rotation.set(...r);
  if (s) o.scale.set(...s);
  g.add(o);
  return o;
}
export const B = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const C = (a: number, b: number, h: number, n: number) => new THREE.CylinderGeometry(a, b, h, n);
export const I = (r: number) => new THREE.IcosahedronGeometry(r, 0);
export const hx = (n: number) => '#' + n.toString(16).padStart(6, '0');
export function mixN(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255);
}
export const num = (hex: string) => parseInt(hex.slice(1), 16);

export function bevArt(hex: string): Draw {
  return (x, w, h) => {
    x.fillStyle = hex;
    x.fillRect(0, 0, w, h);
    x.fillStyle = hx(mixN(hex, -0.17));
    x.fillRect(1, 1, w - 2, h - 2);
    x.fillStyle = hx(mixN(hex, 0.13));
    x.fillRect(4, 4, w - 8, h - 8);
    x.fillStyle = hx(mixN(hex, 0.24));
    x.fillRect(4, 4, w - 8, 1);
    x.fillRect(4, 4, 1, h - 8);
  };
}
function bevTex(hex: string, a: number) {
  const s = 28;
  const w = a >= 1 ? Math.min(160, Math.round(s * a)) : s;
  const h = a >= 1 ? s : Math.min(160, Math.round(s / a));
  return tex(Math.max(10, w), Math.max(10, h), bevArt(hex));
}
/** Caixa com borda chanfrada pintada na textura de cada face. */
export function pbox(M: MF, w: number, h: number, d: number, color: number, top?: Mat): [THREE.BoxGeometry, Mat[]] {
  const hex = hx(color);
  const cache: Record<string, Mat> = {};
  const m = (a: number) => {
    const k = a.toFixed(2);
    return cache[k] || (cache[k] = M(0xffffff, bevTex(hex, a)));
  };
  return [B(w, h, d), [m(d / h), m(d / h), top || m(w / d), m(w / d), m(w / h), m(w / h)]];
}
export function pcyl(M: MF, rt: number, rb: number, h: number, n: number, color: number): [THREE.CylinderGeometry, Mat[]] {
  const hex = hx(color);
  const fw = 2 * Math.max(rt, rb) * Math.sin(Math.PI / n);
  const t = bevTex(hex, fw / h);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(n, 1);
  const cap = M(mixN(hex, 0.1));
  return [C(rt, rb, h, n), [M(0xffffff, t), cap, cap]];
}

/** Retângulo de cantos redondos sem ponto repetido (o repetido criava um dente no chanfro). */
export function rrect(w: number, h: number, r: number) {
  const p: THREE.Vector2[] = [];
  const n = 8;
  const cs: V3[] = [
    [w / 2 - r, -h / 2 + r, -Math.PI / 2],
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
  ];
  cs.forEach(([cx, cy, a0]) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      p.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
  });
  return new THREE.Shape(p);
}
export function xt(shape: THREE.Shape, depth: number, bev: number, col: number, M: MF): [THREE.ExtrudeGeometry, Mat] {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 12 });
  g.center();
  return [g, M(col)];
}

export type UD = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Build = (g: THREE.Group, M: MF) => void;
export type Obj = {
  root: THREE.Group;
  spin: THREE.Group;
  mats: Mat[];
  ud: UD;
  shadow: THREE.Mesh;
  half: number;
  rxz: number;
  ry: number;
  bx?: number;
  bz?: number;
  bsc?: number;
};

/** Monta um modelo: escala para caber em 2 unidades, centraliza e põe o contorno de casco invertido. */
export function make(build: Build): Obj {
  const rootG = new THREE.Group();
  const inner = new THREE.Group();
  const mats: Mat[] = [];
  build(inner, (c, m) => {
    const x = psx(c, m);
    mats.push(x);
    return x;
  });
  const piv = new THREE.Group();
  piv.add(inner);
  piv.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(piv);
  const sz = bx.getSize(new THREE.Vector3());
  const ct = bx.getCenter(new THREE.Vector3());
  /* quem muda de arranjo depois de montado diz onde fica o próprio centro */
  if (inner.userData.cx !== undefined) ct.x = inner.userData.cx;
  const k = inner.userData.unit || 2 / Math.max(sz.x, sz.y, sz.z);
  const t = 0.03 / k;
  const list: THREE.Mesh[] = [];
  const ws = new THREE.Vector3(), cc = new THREE.Vector3(), ss = new THREE.Vector3();
  inner.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) list.push(o as THREE.Mesh);
  });
  list.forEach((o) => {
    const g = o.geometry;
    if (o.userData.noLine || /Plane|Circle|Ring/.test(g.type)) return;
    if (([] as THREE.Material[]).concat(o.material).some((m) => m.transparent)) return;
    g.computeBoundingBox();
    g.boundingBox!.getCenter(cc);
    g.boundingBox!.getSize(ss);
    o.getWorldScale(ws);
    const f = (s: number, w: number) => (s > 1e-4 ? 1 + (2 * t) / (Math.abs(w) * s) : 1);
    const hg = g.clone();
    hg.clearGroups();
    hg.translate(-cc.x, -cc.y, -cc.z);
    hg.scale(f(ss.x, ws.x), f(ss.y, ws.y), f(ss.z, ws.z));
    hg.translate(cc.x, cc.y, cc.z);
    const hm = psx(0x0d0f14);
    hm.side = THREE.BackSide;
    mats.push(hm);
    o.add(new THREE.Mesh(hg, hm));
  });
  piv.scale.setScalar(k);
  piv.position.set(-ct.x * k, -ct.y * k, -ct.z * k);
  const spin = new THREE.Group();
  spin.add(piv);
  rootG.add(spin);
  const bl = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(sz.x, sz.z) * k * 0.55, 8),
    new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16 }),
  );
  bl.rotation.x = -Math.PI / 2;
  bl.position.y = (-sz.y * k) / 2 + 0.01;
  rootG.add(bl);
  return { root: rootG, spin, mats, ud: inner.userData, shadow: bl, half: (sz.y * k) / 2, rxz: (Math.hypot(sz.x, sz.z) * k) / 2, ry: 0 };
}

export function scene() {
  const sc = new THREE.Scene();
  /* sem as luzes "legadas" do r128, a intensidade precisa de π para dar o mesmo brilho */
  sc.add(new THREE.HemisphereLight(0xffffff, 0x8f9db0, 0.72 * Math.PI));
  const l = new THREE.DirectionalLight(0xffffff, 0.75 * Math.PI);
  l.position.set(3, 5, 4);
  sc.add(l);
  return sc;
}

export function wireAll(mats: Mat[], f: boolean) {
  mats.forEach((m) => {
    if (m.wireframe !== f) {
      m.wireframe = f;
      m.color.copy(m.userData.base).multiplyScalar(f ? 0.45 : 1);
    }
  });
}
