import * as THREE from 'three';
import { GAMES, TOOLS, type Game } from '../content';
import {
  B, BLUE, C, DARK, LILAC, RED, RM, SUN, TEAL, mesh, num, pbox, rrect, tex, texHD, xt, dot,
  type Build, type Draw, type MF,
} from './engine';

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
const shp = (p: [number, number][]) => new THREE.Shape(p.map(([x, y]) => V2(x, y)));
const ext = (s: THREE.Shape, d: number, b: number, seg?: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: seg || 16 });
  g.center();
  return g;
};
const decal = (g: THREE.Group, M: MF, w: number, h: number, z: number, draw: Draw) => {
  const m = M(0xffffff, texHD(w * 64, h * 64, draw, 3));
  m.transparent = true;
  return mesh(g, new THREE.PlaneGeometry(w, h), m, [0, 0, z]);
};
const LS = (x: CanvasRenderingContext2D, v: string) => {
  if ('letterSpacing' in x) (x as unknown as { letterSpacing: string }).letterSpacing = v;
};
const rnd = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- artes pintadas em canvas ---------- */
function topScreen(x: CanvasRenderingContext2D, w: number, h: number) {
  ['#6fb6ff', '#8cc6ff', '#a9d5ff', '#c6e4ff'].forEach((c, i) => {
    x.fillStyle = c;
    x.fillRect(0, (i * h) / 4, w, h / 4);
  });
  x.fillStyle = '#fff';
  [[14, 14, 22], [78, 26, 30], [44, 52, 18]].forEach(([a, b, l]) => {
    x.fillRect(a, b, l, 6);
    x.fillRect(a + 4, b - 4, l - 8, 4);
  });
  x.fillStyle = '#16181d';
  x.fillRect(0, h - 16, w, 16);
  x.font = dot(16);
  x.textAlign = 'center';
  x.fillText('STACK', w / 2 + 1, h / 2 + 3);
  x.fillStyle = '#fff';
  x.fillText('STACK', w / 2, h / 2 + 2);
  x.font = dot(10);
  x.fillText(`${TOOLS.length} saves`, w / 2, h - 5);
}
function botScreen(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = '#16181d';
  x.fillRect(0, 0, w, h);
  TOOLS.slice(0, 8).forEach((t, i) => {
    const c = i % 2, r = i >> 1, tx = 4 + c * 62, ty = 4 + r * 23;
    x.fillStyle = '#2c2f37';
    x.fillRect(tx, ty, 58, 20);
    x.fillStyle = t.c;
    x.fillRect(tx + 4, ty + 5, 10, 10);
    x.fillStyle = '#fbfbf8';
    x.font = dot(10);
    x.textAlign = 'left';
    x.fillText(t.n.replace('Spring Boot', 'Spring').replace('TypeScript', 'TS'), tx + 18, ty + 14);
  });
}
function formPaper(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = '#fbfbf8';
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#e4f1e2';
  for (let y = 0; y < h; y += 24) x.fillRect(10, y, w - 20, 12);
  x.fillStyle = '#bccde3';
  for (let y = 4; y < h; y += 8) {
    x.fillRect(2, y, 4, 4);
    x.fillRect(w - 6, y, 4, 4);
  }
  x.fillStyle = '#16181d';
  for (let y = 8; y < h - 6; y += 8) x.fillRect(14, y, ((y * 37) % (w - 40)) + 12, 2);
}
function stars(x: CanvasRenderingContext2D, w: number, n: number, y1: number, y2: number, col: string, seed: number) {
  const r = rnd(seed);
  x.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const s = r() < 0.15 ? 2 : 1.2;
    x.fillRect(r() * w, y1 + r() * (y2 - y1), s, s);
  }
}
function embers(x: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const px = r() * w, py = r() * h, l = 3 + r() * 5;
    x.strokeStyle = r() < 0.5 ? 'rgba(242,170,87,.75)' : 'rgba(224,112,58,.6)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + l * 0.35, py + l);
    x.stroke();
  }
}
function moon(x: CanvasRenderingContext2D, mx: number, my: number, mr: number) {
  const g = x.createRadialGradient(mx, my, mr * 0.7, mx, my, mr * 2.8);
  g.addColorStop(0, 'rgba(242,214,138,.35)');
  g.addColorStop(1, 'rgba(242,214,138,0)');
  x.fillStyle = g;
  x.beginPath();
  x.arc(mx, my, mr * 2.8, 0, 7);
  x.fill();
  x.fillStyle = '#f3dc96';
  x.beginPath();
  x.arc(mx, my, mr, 0, 7);
  x.fill();
  x.fillStyle = 'rgba(185,145,75,.32)';
  [[-0.32, -0.2, 0.24], [0.34, 0.22, 0.2], [0.02, 0.48, 0.13], [0.4, -0.42, 0.1]].forEach(([a, b, q]) => {
    x.beginPath();
    x.arc(mx + a * mr, my + b * mr, q * mr, 0, 7);
    x.fill();
  });
}
function scroll(x: CanvasRenderingContext2D, X: number, Y: number, W: number, s: number) {
  const g = x.createLinearGradient(0, Y - 3 * s, 0, Y + 3 * s);
  g.addColorStop(0, '#f2d27a');
  g.addColorStop(0.5, '#c9a24a');
  g.addColorStop(1, '#7a5a1e');
  x.fillStyle = g;
  x.fillRect(X + 5 * s, Y - 2.2 * s, W - 10 * s, 4.4 * s);
  [X + 4 * s, X + W - 4 * s].forEach((cx) => {
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(cx, Y, 4.5 * s, 7 * s, 0, 0, 7);
    x.fill();
    x.fillStyle = '#5a3f12';
    x.beginPath();
    x.ellipse(cx, Y, 1.6 * s, 3.4 * s, 0, 0, 7);
    x.fill();
  });
  x.fillStyle = '#f2c75c';
  x.beginPath();
  x.moveTo(X + W / 2, Y - 5 * s);
  x.lineTo(X + W / 2 + 4 * s, Y);
  x.lineTo(X + W / 2, Y + 5 * s);
  x.lineTo(X + W / 2 - 4 * s, Y);
  x.fill();
}
function flourish(x: CanvasRenderingContext2D, X: number, Y: number, W: number, col: string) {
  x.strokeStyle = col;
  x.lineWidth = 1.2;
  const m = X + W / 2;
  [[X, m - 9], [m + 9, X + W]].forEach(([a, b], k) => {
    x.beginPath();
    x.moveTo(a, Y);
    x.lineTo(b, Y);
    x.stroke();
    const e = k ? b : a, d = k ? -1 : 1;
    x.beginPath();
    x.arc(e + d * 6, Y - 4, 4, 0, 6.3);
    x.stroke();
    const q = k ? a : b;
    x.beginPath();
    x.moveTo(q, Y);
    x.quadraticCurveTo(q + d * -14, Y - 9, q + d * -26, Y - 2);
    x.stroke();
  });
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(m, Y - 6);
  x.lineTo(m + 4, Y);
  x.lineTo(m, Y + 6);
  x.lineTo(m - 4, Y);
  x.fill();
}
function coverT(x: CanvasRenderingContext2D, w: number, h: number) {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0e0a17');
  g.addColorStop(0.62, '#2b1727');
  g.addColorStop(1, '#3a1c22');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  stars(x, w, 60, h * 0.3, h * 0.62, 'rgba(255,236,200,.75)', 7);
  moon(x, w * 0.68, h * 0.47, w * 0.11);
  x.fillStyle = '#26131f';
  x.beginPath();
  x.moveTo(0, h * 0.8);
  [[0.16, 0.66], [0.32, 0.75], [0.5, 0.62], [0.7, 0.74], [0.86, 0.65], [1, 0.72], [1, 1], [0, 1]].forEach(([a, b]) => x.lineTo(w * a, h * b));
  x.fill();
  x.fillStyle = '#140a12';
  x.beginPath();
  x.moveTo(0, h * 0.9);
  [[0.3, 0.8], [0.58, 0.87], [1, 0.79], [1, 1], [0, 1]].forEach(([a, b]) => x.lineTo(w * a, h * b));
  x.fill();
  const tx = w * 0.2;
  x.fillRect(tx, h * 0.66, w * 0.05, h * 0.18);
  x.fillRect(tx + w * 0.06, h * 0.7, w * 0.035, h * 0.14);
  x.beginPath();
  x.moveTo(tx - 2, h * 0.66);
  x.lineTo(tx + w * 0.025, h * 0.6);
  x.lineTo(tx + w * 0.05 + 2, h * 0.66);
  x.fill();
  x.fillStyle = '#f2c75c';
  x.fillRect(tx + w * 0.018, h * 0.7, 3, 5);
  x.fillStyle = '#0e0a17';
  x.fillRect(0, 0, w, h * 0.3);
  scroll(x, w * 0.08, h * 0.07, w * 0.84, 1.4);
  scroll(x, w * 0.08, h * 0.27, w * 0.84, 1.4);
  x.fillStyle = '#f2c75c';
  x.font = '600 34px Cinzel,Georgia,serif';
  x.textAlign = 'center';
  LS(x, '4px');
  x.fillText('THURISAN', w / 2 + 2, h * 0.215);
  x.fillStyle = '#e8d9b5';
  x.font = '600 10px Jost,sans-serif';
  LS(x, '3px');
  x.fillText('MESA VIRTUAL PARA TORMENTA 20', w / 2 + 1, h - 12);
  LS(x, '0px');
  x.strokeStyle = 'rgba(201,162,74,.7)';
  x.lineWidth = 1.5;
  x.strokeRect(5.5, 5.5, w - 11, h - 11);
}
/** Azul de caverna da Hollow Page original, com o clarão e as partículas do site. */
function cave(x: CanvasRenderingContext2D, w: number, h: number, n: number) {
  x.fillStyle = '#05060f';
  x.fillRect(0, 0, w, h);
  const g = x.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, h * 0.75);
  g.addColorStop(0, 'rgba(52,70,128,.95)');
  g.addColorStop(1, 'rgba(52,70,128,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  stars(x, w, n, 0, h, 'rgba(190,225,255,.7)', 13);
}
function coverO(x: CanvasRenderingContext2D, w: number, h: number) {
  cave(x, w, h, 70);
  flourish(x, w * 0.1, h * 0.27, w * 0.8, '#f3f5fb');
  flourish(x, w * 0.1, h * 0.61, w * 0.8, '#f3f5fb');
  x.fillStyle = '#f3f5fb';
  x.textAlign = 'center';
  x.font = '600 29px Cinzel,Georgia,serif';
  LS(x, '1px');
  x.fillText('HOLLOW PAGE', w / 2, h * 0.49);
  LS(x, '0px');
  x.fillStyle = '#6fe0ea';
  x.font = "italic 600 16px 'Cormorant Garamond',Georgia,serif";
  x.fillText('um mural de fãs para fãs', w / 2, h * 0.78);
  x.strokeStyle = 'rgba(243,245,251,.55)';
  x.lineWidth = 1;
  x.strokeRect(5.5, 5.5, w - 11, h - 11);
}
function coverH(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = '#0c0706';
  x.fillRect(0, 0, w, h);
  const g = x.createRadialGradient(w / 2, h * 1.1, 0, w / 2, h * 1.1, h * 0.9);
  g.addColorStop(0, 'rgba(110,38,20,.9)');
  g.addColorStop(1, 'rgba(110,38,20,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  embers(x, w, h, 70, 11);
  flourish(x, w * 0.12, h * 0.2, w * 0.76, '#efe6da');
  flourish(x, w * 0.12, h * 0.6, w * 0.76, '#efe6da');
  x.fillStyle = '#efe6da';
  x.textAlign = 'center';
  x.font = '600 12px Cinzel,Georgia,serif';
  LS(x, '4px');
  x.fillText('HOLLOW PAGE', w / 2 + 2, h * 0.33);
  x.font = '700 40px Cinzel,Georgia,serif';
  LS(x, '1px');
  x.fillText('PHARLOOM', w / 2, h * 0.5);
  LS(x, '0px');
  x.fillStyle = '#d8c9b4';
  x.font = "italic 500 15px 'Cormorant Garamond',Georgia,serif";
  x.fillText('um mapa do reino feito pelos fãs', w / 2, h * 0.75);
  x.strokeStyle = '#c8323a';
  x.lineWidth = 1.6;
  x.beginPath();
  x.moveTo(-4, h * 0.98);
  x.quadraticCurveTo(w * 0.22, h * 0.84, w * 0.36, h * 0.9);
  x.stroke();
  x.fillStyle = '#efe6da';
  x.beginPath();
  x.moveTo(w * 0.36, h * 0.9);
  x.lineTo(w * 0.31, h * 0.875);
  x.lineTo(w * 0.315, h * 0.905);
  x.fill();
  x.strokeStyle = 'rgba(239,230,218,.55)';
  x.lineWidth = 1;
  x.strokeRect(5.5, 5.5, w - 11, h - 11);
}
function inside(G: Game): Draw {
  return (x, w, h) => {
    x.fillStyle = '#f3f1ea';
    x.fillRect(0, 0, w, h);
    x.fillStyle = G.c;
    x.fillRect(0, 0, w, 14);
    x.fillStyle = '#fff';
    x.font = dot(10);
    x.textAlign = 'left';
    x.fillText('MANUAL', 6, 11);
    x.fillStyle = '#8a8d96';
    for (let y = 24; y < h - 10; y += 9) x.fillRect(8, y, ((y * 41) % (w - 40)) + 24, 3);
    x.fillStyle = G.c;
    x.fillRect(w - 30, h - 30, 22, 22);
  };
}
/** Rótulo do disco. O furo do meio não é pintado: é geometria (um anel), então não serrilha. */
function discArt(G: Game): Draw {
  const th = G.n === 'Thurisan';
  return (x, w, h) => {
    const c = w / 2;
    x.clearRect(0, 0, w, h);
    x.fillStyle = '#cfd4db';
    x.fillRect(0, 0, w, h);
    x.save();
    x.beginPath();
    x.arc(c, c, c * 0.95, 0, 7);
    x.clip();
    if (th) {
      const g = x.createRadialGradient(c, c * 1.3, 0, c, c, c);
      g.addColorStop(0, '#3a1c22');
      g.addColorStop(1, '#0e0a17');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      stars(x, w, 70, 0, h, 'rgba(255,236,200,.7)', 5);
      moon(x, c * 1.42, c * 0.52, c * 0.14);
      x.fillStyle = '#140a12';
      x.beginPath();
      x.moveTo(0, h * 0.78);
      [[0.3, 0.7], [0.55, 0.77], [1, 0.68], [1, 1], [0, 1]].forEach(([a, b]) => x.lineTo(w * a, h * b));
      x.fill();
      x.strokeStyle = 'rgba(201,162,74,.85)';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(c, c, c * 0.9, 0, 7);
      x.stroke();
      x.fillStyle = '#f2c75c';
      x.font = '600 30px Cinzel,Georgia,serif';
      x.textAlign = 'center';
      LS(x, '3px');
      x.fillText('THURISAN', c + 2, c * 1.52);
      x.fillStyle = '#e8d9b5';
      x.font = '600 9px Jost,sans-serif';
      LS(x, '3px');
      x.fillText('MESA VIRTUAL', c + 2, c * 1.66);
      LS(x, '0px');
    } else if (G.n === 'Hollow Page') {
      cave(x, w, h, 90);
      x.fillStyle = '#f3f5fb';
      x.textAlign = 'center';
      x.font = '600 24px Cinzel,Georgia,serif';
      LS(x, '1px');
      x.fillText('HOLLOW PAGE', c, c * 1.52);
      LS(x, '0px');
      flourish(x, c * 0.45, c * 0.46, c * 1.1, '#f3f5fb');
      x.fillStyle = '#6fe0ea';
      x.font = '600 9px Jost,sans-serif';
      LS(x, '3px');
      x.fillText('MURAL DE FÃS', c + 2, c * 1.67);
      LS(x, '0px');
      x.strokeStyle = 'rgba(243,245,251,.45)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(c, c, c * 0.9, 0, 7);
      x.stroke();
    } else {
      x.fillStyle = '#0c0706';
      x.fillRect(0, 0, w, h);
      const g = x.createRadialGradient(c, h, 0, c, h, c * 1.3);
      g.addColorStop(0, 'rgba(110,38,20,.85)');
      g.addColorStop(1, 'rgba(110,38,20,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      embers(x, w, h, 90, 3);
      x.fillStyle = '#efe6da';
      x.textAlign = 'center';
      x.font = '600 11px Cinzel,Georgia,serif';
      LS(x, '4px');
      x.fillText('HOLLOW PAGE', c + 2, c * 0.5);
      x.font = '700 30px Cinzel,Georgia,serif';
      LS(x, '1px');
      x.fillText('PHARLOOM', c, c * 1.58);
      LS(x, '0px');
      flourish(x, c * 0.45, c * 1.72, c * 1.1, '#efe6da');
      x.strokeStyle = '#c8323a';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(c, c, c * 0.82, 2.6, 4.1);
      x.stroke();
      x.strokeStyle = 'rgba(239,230,218,.4)';
      x.lineWidth = 1;
      x.beginPath();
      x.arc(c, c, c * 0.9, 0, 7);
      x.stroke();
    }
    x.restore();
    hub(x, c, ['#c4cad3', '#e6e9ee', '#d3d8df']);
  };
}
/** Miolo do disco: anéis lisos em volta do furo. */
function hub(x: CanvasRenderingContext2D, c: number, cols: string[]) {
  [0.24, 0.21, 0.15].forEach((r, i) => {
    x.fillStyle = cols[i];
    x.beginPath();
    x.arc(c, c, c * r, 0, 7);
    x.fill();
  });
}
function memLabel(G: Game): Draw {
  const th = G.n === 'Thurisan';
  return (x, w, h) => {
    x.fillStyle = '#fbfbf8';
    x.fillRect(0, 0, w, h);
    x.fillStyle = G.c;
    x.fillRect(0, 0, w, 28);
    x.fillStyle = '#fff';
    x.font = '600 16px Jost,sans-serif';
    LS(x, '2px');
    x.textAlign = 'left';
    x.fillText('SAVE', 8, 20);
    x.textAlign = 'right';
    x.fillText('01', w - 8, 20);
    LS(x, '0px');
    x.save();
    x.beginPath();
    x.rect(10, 36, w - 20, 48);
    x.clip();
    x.fillStyle = G.bg;
    x.fillRect(10, 36, w - 20, 48);
    if (th) {
      stars(x, w, 30, 36, 84, 'rgba(255,236,200,.7)', 9);
      moon(x, w * 0.78, 58, 9);
    } else if (G.n === 'Hollow Page') stars(x, w, 30, 36, 84, 'rgba(190,225,255,.7)', 13);
    else embers(x, w, h, 40, 5);
    x.restore();
    x.fillStyle = G.fg;
    x.font = `600 ${th ? 20 : G.n === 'Pharloom' ? 17 : 13}px Cinzel,Georgia,serif`;
    x.textAlign = 'center';
    x.fillText(G.n.toUpperCase(), w / 2, th ? 67 : 66);
    x.fillStyle = '#8a8d96';
    x.fillRect(10, 94, w - 52, 5);
    x.fillRect(10, 105, w - 72, 4);
  };
}
/* ---------- disco de verdade: anel com furo, borda e contorno feitos de geometria ---------- */
function disc(g: THREE.Object3D, M: MF, R: number, hole: number, th: number, face: THREE.Texture) {
  const fm = M(0xffffff, face);
  const fg = new THREE.RingGeometry(hole, R, 128, 1);
  mesh(g, fg, fm, [0, 0, th / 2]);
  mesh(g, fg, fm, [0, 0, -th / 2], [0, Math.PI, 0]);
  const edge = M(DARK);
  edge.side = THREE.DoubleSide;
  [R, hole].forEach((r) => {
    const w = mesh(g, new THREE.CylinderGeometry(r, r, th, r === R ? 128 : 64, 1, true), edge, null, [Math.PI / 2, 0, 0]);
    w.userData.noLine = 1;
  });
  const ink = M(0x0d0f14);
  ink.side = THREE.DoubleSide;
  const lw = R * 0.022;
  [th / 2 + 0.002, -th / 2 - 0.002].forEach((z) => {
    mesh(g, new THREE.RingGeometry(R - lw * 0.4, R + lw, 128), ink, [0, 0, z]);
    mesh(g, new THREE.RingGeometry(hole - lw * 0.6, hole + lw * 0.4, 64), ink, [0, 0, z]);
  });
}

/** Guarda o disco da caixa, para a animação saber de onde ele sai. */
const keepDisc = (box: THREE.Object3D, d: THREE.Object3D) => (box.userData.disc = d);

/* ---------- caixa de jogo: capa, disco e cartão de memória ---------- */
function caixa(g: THREE.Group, M: MF, gi: number) {
  const G = GAMES[gi], dk = M(DARK), sp = M(num(G.c));
  mesh(g, B(1.42, 1.3, 0.1), dk);
  mesh(g, B(1.3, 1.18, 0.02), M(0x3a3d46), [0, 0, 0.05]);
  mesh(g, B(0.1, 1.3, 0.16), sp, [-0.72, 0, 0.02]);
  const lid = new THREE.Group();
  lid.position.set(-0.71, 0, 0.07);
  g.add(lid);
  mesh(lid, B(1.42, 1.3, 0.03), [dk, dk, dk, dk, M(0xffffff, texHD(256, 236, [coverT, coverO, coverH][gi], 2)), M(0xffffff, texHD(64, 64, inside(G), 4))], [0.71, 0, 0.015]);
  const dsc = new THREE.Group();
  dsc.position.z = 0.07;
  g.add(dsc);
  const dsk = new THREE.Group();
  dsc.add(dsk);
  disc(dsk, M, 0.58, 0.052, 0.02, texHD(256, 256, discArt(G), 4));
  keepDisc(g, dsk);
  const card = new THREE.Group();
  card.position.set(0, 0, 0.06);
  g.add(card);
  const [kb, km] = pbox(M, 0.62, 0.78, 0.09, 0xc3c9d3);
  mesh(card, kb, km);
  mesh(card, new THREE.PlaneGeometry(0.5, 0.46), M(0xffffff, texHD(128, 120, memLabel(G), 3)), [0, 0.08, 0.047]);
  mesh(card, B(0.42, 0.08, 0.1), M(0xc8a43a), [0, -0.33, 0]);
  mesh(card, B(0.1, 0.1, 0.1), M(DARK), [0.24, 0.33, 0]);
  const ud = g.userData;
  ud.open = 0;
  ud.goal = 0;
  ud.gi = gi;
  ud.lt = 0;
  ud.lid = lid;
  ud.tick = (t: number) => {
    const dt = ud.lt ? Math.min(60, t - ud.lt) : 16;
    ud.lt = t;
    const e = (ud.open += (ud.goal - ud.open) * (RM ? 1 : Math.min(1, dt * 0.006)));
    lid.rotation.y = -e * 1.95;
    dsc.position.set(e * 0.62, e * 0.06, 0.07 + e * 0.34);
    dsk.rotation.z += dt * 0.0022 * (0.2 + e * 1.8);
    card.visible = e > 0.05;
    card.scale.setScalar(0.3 + e * 0.7);
    card.position.set(e * 1.62, -0.18 * e + (RM ? 0 : Math.sin(t / 700 + 1) * 0.04 * e), 0.06 + e * 0.62);
    card.rotation.set(-0.05 * e, -0.32 * e, 0.04 * e);
  };
  return g;
}

/** Disco de um jogo, de frente, girando no próprio plano. */
function solto(gi: number): Build {
  return (g, M) => {
    const ud = g.userData;
    ud.still = 1;
    ud.ry0 = 0;
    ud.cam = [0, 0, 4.2];
    ud.camA = 1;
    const d = new THREE.Group();
    g.add(d);
    disc(d, M, 1, 0.09, 0.05, texHD(256, 256, discArt(GAMES[gi]), 4));
    let last = 0, speed = 0.0009;
    ud.fast = false;
    ud.tick = (t: number) => {
      const dt = last ? Math.min(60, t - last) : 16;
      last = t;
      speed += ((ud.fast ? 0.03 : 0.0009) - speed) * 0.03;
      d.rotation.z -= dt * speed;
    };
  };
}

export const BUILD: Record<string, Build> = {
  disco0: solto(0),
  disco1: solto(1),
  disco2: solto(2),
  /* emblema do boot: cada peça na cor de uma ferramenta */
  monograma(g, M) {
    const pcs: THREE.Mesh[] = [];
    const P = (w: number, h: number, x: number, y: number, rz: number, k: number) => {
      const [bg, bm] = pbox(M, w, h, 0.42, num(TOOLS[k].c));
      pcs.push(mesh(g, bg, bm, [x, y, 0], [0, 0, rz]));
    };
    P(1.36, 0.4, -0.85, 0.8, 0, 0);
    P(0.4, 0.82, -0.85, 0.19, 0, 1);
    P(0.4, 0.8, -0.85, -0.6, 0, 2);
    const L = 1.06, ang = 0.314, lx = 0.25, rx = 1.55, ax = 0.9;
    P(0.4, L, lx + (ax - lx) * 0.25, -0.5, -ang, 3);
    P(0.4, 0.92, 0.718, 0.44, -ang, 4);
    P(0.72, 0.28, ax, -0.25, 0, 5);
    P(0.4, 0.92, 1.082, 0.44, ang, 6);
    P(0.4, L, rx - (rx - ax) * 0.25, -0.5, ang, 7);
    g.userData.pieces = pcs;
  },
  /* controle: retângulo de cantos redondos, só botões */
  controle(g, M) {
    const ud = g.userData;
    ud.still = 1;
    ud.ry0 = 0;
    ud.cam = [0, 0.22, 4.4];
    const bd = xt(rrect(2, 0.9, 0.3), 0.22, 0.08, 0x2c2f37, M);
    mesh(g, bd[0], bd[1]);
    const fc = mesh(g, new THREE.ShapeGeometry(rrect(1.8, 0.7, 0.22), 12), M(0x3b404c), [0, 0, 0.192]);
    fc.userData.noLine = 1;
    const pad = new THREE.Group();
    pad.position.set(-0.58, 0, 0.2);
    g.add(pad);
    const a = 0.07, b = 0.2;
    const P = shp([[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]]);
    const pg = new THREE.ExtrudeGeometry(P, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    pg.center();
    const cross = M(0xe6e9ef);
    mesh(pad, pg, cross).userData.noLine = 1;
    const slots: THREE.MeshToonMaterial[] = [];
    [-0.12, 0.12].forEach((x) => {
      const p = xt(rrect(0.17, 0.06, 0.03), 0.03, 0.012, 0xaab2c0, M);
      slots.push(p[1]);
      mesh(g, p[0], p[1], [x, -0.03, 0.21]).userData.noLine = 1;
    });
    const btn = ([[0.42, -0.09, 0x2f78d8], [0.7, 0.09, 0xd92b25]] as const).map(([x, y, col]) => mesh(g, C(0.12, 0.12, 0.1, 24), M(col), [x, y, 0.22], [Math.PI / 2, 0, 0]));
    btn.forEach((b2) => (b2.userData.noLine = 1));
    /* começo do cabo: o encaixe no topo e um trecho que sobe e vira para o lado */
    const cabo = M(0x2c2f37);
    mesh(g, B(0.26, 0.12, 0.2), cabo, [0, 0.58, 0]);
    mesh(g, C(0.075, 0.095, 0.12, 16), cabo, [0, 0.69, 0]);
    const fio = new THREE.CatmullRomCurve3([[0, 0.72, 0], [0, 0.9, 0], [0.1, 1.04, -0.04], [0.3, 1.09, -0.1], [0.52, 1.05, -0.16]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    mesh(g, new THREE.TubeGeometry(fio, 40, 0.055, 12), cabo).userData.noLine = 1;
    mesh(g, new THREE.SphereGeometry(0.055, 12, 8), cabo, [0.52, 1.05, -0.16]).userData.noLine = 1;
    /* o controle inverte com o tema: preto no claro, branco no noturno */
    ud.theme = (night: boolean) => {
      if (ud.night === night) return;
      ud.night = night;
      const set = (m: THREE.MeshToonMaterial, dark: number, white: number) => {
        m.userData.base.setHex(night ? white : dark);
        m.color.copy(m.userData.base).multiplyScalar(m.wireframe ? 0.45 : 1);
      };
      set(bd[1], 0x2c2f37, 0xe6e9ef);
      set(cabo, 0x2c2f37, 0xe6e9ef);
      set(fc.material as THREE.MeshToonMaterial, 0x3b404c, 0xd3d8e1);
      set(cross, 0xe6e9ef, 0x2c2f37);
      slots.forEach((m) => set(m, 0xaab2c0, 0x454a55));
    };
    ud.inp = { l: 0, r: 0, j: 0 };
    ud.tick = () => {
      const i = ud.inp;
      pad.rotation.y += ((i.r ? 0.3 : 0) - (i.l ? 0.3 : 0) - pad.rotation.y) * 0.35;
      btn[1].position.z += ((i.j ? 0.17 : 0.22) - btn[1].position.z) * 0.4;
      btn[0].position.z += ((i.l || i.r ? 0.2 : 0.22) - btn[0].position.z) * 0.4;
    };
    ud.pad = pad;
  },
  /* CD do menu: peça grossa de cor chapada, como o resto do anel */
  cd(g, M) {
    const R = 1, H = 0.15, D = 0.22, t = 0.031;
    /* anel extrudado que mede exatamente ro por d, já contando o chanfro */
    const ring = (ro: number, ri: number, d: number, bev: number) => {
      /* pontos à mão: o círculo do Path repete o primeiro ponto e o chanfro ganha um risco */
      const circle = (r: number, dir: number) => Array.from({ length: 64 }, (_, i) => V2(Math.cos((dir * i * Math.PI) / 32) * r, Math.sin((dir * i * Math.PI) / 32) * r));
      const s = new THREE.Shape(circle(ro, 1));
      s.holes.push(new THREE.Path(circle(ri, -1)));
      const o = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2 });
      o.center();
      return o;
    };
    const flat = (o: THREE.Mesh) => ((o.userData.noLine = 1), o);
    flat(mesh(g, ring(R, H, D, 0.055), M(0x727a89)));
    /* o contorno é um casco próprio: o automático não desenharia a borda do furo */
    const ink = M(0x0d0f14);
    ink.side = THREE.BackSide;
    flat(mesh(g, ring(R + t, H - t, D + 2 * t, 0.055), ink));
    const lit = M(0x8b93a3), shine = M(0xc3cbd9), core = M(0xeef1f6);
    const arc = (ro: number, ri: number, a0: number, a1: number) =>
      new THREE.ShapeGeometry(new THREE.Shape().absarc(0, 0, ro, a0, a1, false).absarc(0, 0, ri, a1, a0, true), 32);
    [0, Math.PI].forEach((turn) => {
      const f = new THREE.Group();
      f.rotation.y = turn;
      g.add(f);
      flat(mesh(f, new THREE.RingGeometry(0.52, 0.86, 64), lit, [0, 0, D / 2 + 0.002]));
      [0.5, 3.64].forEach((a) => {
        flat(mesh(f, arc(0.86, 0.52, a, a + 0.46), shine, [0, 0, D / 2 + 0.004]));
        flat(mesh(f, arc(0.86, 0.52, a + 0.58, a + 0.72), shine, [0, 0, D / 2 + 0.004]));
      });
      flat(mesh(f, ring(0.28, H, 0.05, 0.015), core, [0, 0, D / 2 + 0.015]));
    });
    flat(mesh(g, new THREE.CylinderGeometry(H, H, D + 0.08, 48, 1, true), Object.assign(M(DARK), { side: THREE.DoubleSide }), null, [Math.PI / 2, 0, 0]));
  },
  estante(g, M) {
    const ud = g.userData;
    ud.unit = 1.3;
    ud.still = 1;
    ud.cam = [0, 0.25, 10];
    ud.camA = 1.55;
    ud.sel = 0;
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
    );
    halo.rotation.x = -Math.PI / 2;
    g.add(halo);
    const cs = GAMES.map((_, i) => {
      const c = new THREE.Group();
      g.add(c);
      caixa(c, M, i);
      const ms: THREE.MeshToonMaterial[] = [];
      c.traverse((o) => {
        if ((o as THREE.Mesh).isMesh)
          ([] as THREE.Material[]).concat((o as THREE.Mesh).material).forEach((m) => {
            if (!ms.includes(m as THREE.MeshToonMaterial)) ms.push(m as THREE.MeshToonMaterial);
          });
      });
      c.userData.ms = ms;
      c.userData.lit = 1;
      return c;
    });
    const gap = 2.6;
    ud.cx = 0.45;
    const arw = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), M(0x3d8bff));
    arw.rotation.x = Math.PI;
    g.add(arw);
    ud.hov = -1;
    /* o jogo escolhido abre no meio e os outros ficam fechados, um de cada lado (a fileira dá a volta) */
    const place = (c: THREE.Group, i: number, k: number) => {
      const n = GAMES.length, o = ((i - ud.sel + n + 1) % n) - 1, s = !o, u = c.userData, hv = i === ud.hov && !s;
      u.goal = s ? 1 : 0;
      const x = s ? 0 : o < 0 ? -2.3 + (o + 1) * gap : 3.3 + (o - 1) * gap, z = s ? 0.3 : -0.7, ry = s ? 0.12 : o < 0 ? 0.8 : -0.8, sc = s ? 1 : hv ? 0.86 : 0.75;
      c.position.x += (x - c.position.x) * k;
      c.position.z += (z - c.position.z) * k;
      c.rotation.y += (ry - c.rotation.y) * k;
      c.scale.setScalar(c.scale.x + (sc - c.scale.x) * k);
      u.lit += ((s || hv ? 1 : 0.62) - u.lit) * k;
      u.ms.forEach((m: THREE.MeshToonMaterial) => {
        if (!m.wireframe && m.userData.base) m.color.copy(m.userData.base).multiplyScalar(u.lit);
      });
    };
    ud.tick = (t: number) => {
      cs.forEach((c, i) => {
        place(c, i, RM ? 1 : 0.12);
        const s = i === ud.sel;
        c.position.y = (s && !RM ? Math.sin(t / 650) * 0.05 : 0) + (s ? 0.06 : -0.12);
        c.userData.tick(t);
      });
      const S = cs[ud.sel];
      halo.material.color.set(GAMES[ud.sel].c);
      halo.position.set(S.position.x + 0.1, -0.82, S.position.z + 0.15);
      halo.scale.setScalar(1 + (RM ? 0 : Math.sin(t / 300) * 0.05));
      arw.position.set(S.position.x - 0.35, 1.05 + (RM ? 0 : Math.abs(Math.sin(t / 260)) * 0.14), S.position.z);
      arw.rotation.y = t / 600;
    };
    cs.forEach((c, i) => {
      place(c, i, 1);
      c.userData.open = c.userData.goal;
      c.userData.tick(0);
    });
    ud.tick(0);
  },
  impressora(g, M) {
    const d = M(DARK);
    const [pg, pm2] = pbox(M, 2.2, 0.6, 1.3, TEAL);
    mesh(g, pg, pm2);
    mesh(g, B(1.9, 0.06, 0.7), d, [0, 0.31, 0.15]);
    mesh(g, B(1.7, 0.1, 0.08), d, [0, 0.1, 0.66]);
    [-1.12, 1.12].forEach((x) => mesh(g, C(0.13, 0.13, 0.1, 6), d, [x, 0.15, -0.1], [0, 0, Math.PI / 2]));
    const led = M(0x7fe08a);
    mesh(g, B(0.08, 0.06, 0.04), led, [0.85, 0.18, 0.66]);
    mesh(g, B(0.08, 0.06, 0.04), M(SUN), [0.7, 0.18, 0.66]);
    const head = mesh(g, B(0.24, 0.1, 0.18), M(RED), [0, 0.38, 0.22]);
    const pt = tex(96, 128, formPaper);
    pt.wrapT = THREE.RepeatWrapping;
    const pm = M(0xffffff, pt);
    pm.side = THREE.DoubleSide;
    const geo = new THREE.PlaneGeometry(1.5, 1);
    geo.translate(0, 0.5, 0);
    const paper = mesh(g, geo, pm, [0, 0.32, 0.02], [-0.22, 0, 0], [1, 1.6, 1]);
    const ud = g.userData;
    ud.feed = null;
    ud.tick = (t: number) => {
      const s = ud.feed !== null ? 0.06 + ud.feed * 1.54 : Math.min(1.6, 0.06 + ((t / 1000) % 7) * 0.3);
      paper.scale.y = s;
      pt.repeat.set(1, s);
      pt.offset.y = -s;
      head.position.x = Math.sin(t / 180) * 0.7;
      led.color.copy(led.userData.base).multiplyScalar(Math.floor(t / 400) % 2 ? 1 : 0.5);
    };
  },
  portatil(g, M) {
    const dark = M(DARK), red = M(RED), sun = M(SUN), plain = M(0x9b88e6);
    const [bg, bm] = pbox(M, 2.2, 0.22, 1.5, LILAC);
    mesh(g, bg, bm);
    mesh(g, new THREE.PlaneGeometry(1, 0.72), M(0xffffff, tex(128, 96, botScreen)), [0, 0.118, 0.05], [-Math.PI / 2, 0, 0]);
    mesh(g, B(0.36, 0.07, 0.12), dark, [-0.8, 0.13, 0.05]);
    mesh(g, B(0.12, 0.07, 0.36), dark, [-0.8, 0.13, 0.05]);
    ([[0.8, -0.08, red], [0.94, 0.05, dark], [0.66, 0.05, sun], [0.8, 0.18, dark]] as const).forEach(([a, b, m]) => mesh(g, C(0.065, 0.065, 0.06, 6), m, [a, 0.13, b]));
    mesh(g, C(0.1, 0.1, 1.9, 6), plain, [0, 0.12, -0.75], [0, 0, Math.PI / 2]);
    const lid = new THREE.Group();
    lid.position.set(0, 0.12, -0.75);
    lid.rotation.x = -1.85;
    g.add(lid);
    const [lg, lm] = pbox(M, 2.2, 0.16, 1.5, LILAC);
    mesh(lid, lg, lm, [0, 0.08, 0.75]);
    mesh(lid, new THREE.PlaneGeometry(1.5, 1.06), M(DARK), [0, -0.008, 0.75], [Math.PI / 2, 0, 0]);
    mesh(lid, new THREE.PlaneGeometry(1.3, 0.94), M(0xffffff, tex(128, 96, topScreen)), [0, -0.014, 0.75], [Math.PI / 2, 0, 0]);
    g.userData.lid = lid;
  },
  correio(g, M) {
    const d = M(DARK), r = M(RED);
    mesh(g, B(0.16, 1.4, 0.16), d, [0, -0.5, 0]);
    /* corpo numa peça só: perfil de lápide (base reta, topo em arco) puxado em profundidade */
    const arch = (w: number, hb: number) => {
      const s = new THREE.Shape(), R = w / 2;
      s.moveTo(-R, -hb);
      s.lineTo(R, -hb);
      s.lineTo(R, 0);
      s.absarc(0, 0, R, 0, Math.PI, false);
      s.lineTo(-R, -hb);
      return s;
    };
    const bg = new THREE.ExtrudeGeometry(arch(0.9, 0.5), { depth: 1.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 16 });
    bg.translate(0, 0, -0.62);
    mesh(g, bg, M(BLUE), [0, 0.7, 0]);
    const dg = new THREE.ExtrudeGeometry(arch(0.78, 0.42), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 16 });
    mesh(g, dg, M(0x1f5fb8), [0, 0.7, 0.66]);
    mesh(g, B(0.3, 0.06, 0.05), M(0xfbfbf8), [0, 0.82, 0.71]);
    const flag = new THREE.Group();
    flag.position.set(0.53, 0.62, -0.2);
    g.add(flag);
    mesh(flag, B(0.06, 0.7, 0.06), r, [0, 0.33, 0]);
    mesh(flag, B(0.06, 0.2, 0.3), r, [0, 0.6, 0.13]);
    const ud = g.userData;
    ud.up = false;
    ud.a = Math.PI / 2;
    flag.rotation.x = ud.a;
    ud.tick = () => {
      ud.a += ((ud.up ? 0 : Math.PI / 2) - ud.a) * 0.3;
      flag.rotation.x = ud.a;
    };
  },
};

/* ---------- logos 3D das ferramentas ---------- */
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tube = (pts: [number, number, number][], seg: number, r: number, rs: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), closed), seg, r, rs, closed);
const LOGO: Record<string, Build> = {
  React(g, M) {
    const c = M(0x58c4dc);
    for (let k = 0; k < 3; k++) {
      const t = new THREE.TorusGeometry(1, 0.075, 10, 64);
      t.scale(1, 0.38, 1);
      mesh(g, t, c, null, [0, 0, (k * Math.PI) / 3]);
    }
    mesh(g, new THREE.SphereGeometry(0.19, 20, 14), c);
  },
  TypeScript(g, M) {
    mesh(g, ext(rrect(1.6, 1.6, 0.18), 0.26, 0.05), M(0x3178c6));
    decal(g, M, 1.6, 1.6, 0.19, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#fff';
      x.font = '800 50px Jost,sans-serif';
      x.textAlign = 'right';
      x.fillText('TS', w - 10, h - 12);
    });
  },
  Angular(g, M) {
    mesh(g, ext(shp([[0, 1.05], [0.95, 0.72], [0.8, -0.52], [0, -1.05], [-0.8, -0.52], [-0.95, 0.72]]), 0.24, 0.05), M(0xdd0031));
    const A = shp([[-0.46, -0.55], [0, 0.62], [0.46, -0.55], [0.27, -0.55], [0.17, -0.28], [-0.17, -0.28], [-0.27, -0.55]]);
    A.holes.push(new THREE.Path([V2(-0.1, -0.1), V2(0.1, -0.1), V2(0, 0.17)]));
    mesh(g, ext(A, 0.06, 0.015), M(0xffffff), [0, 0, 0.2]);
  },
  Java(g, M) {
    const cup = M(0x5382a1);
    mesh(g, new THREE.LatheGeometry([[0, -0.6], [0.42, -0.6], [0.56, 0.2], [0.49, 0.2], [0.37, -0.48], [0, -0.48]].map(([x, y]) => V2(x, y)), 28), cup);
    mesh(g, new THREE.CircleGeometry(0.47, 28), M(0x5a321b), [0, 0.08, 0], [-Math.PI / 2, 0, 0]);
    mesh(g, new THREE.TorusGeometry(0.2, 0.06, 8, 20, Math.PI * 1.2), cup, [0.56, -0.18, 0], [0, 0, -Math.PI * 0.6]);
    mesh(g, new THREE.CylinderGeometry(0.85, 0.85, 0.07, 28), cup, [0, -0.64, 0]);
    const st = M(0xe76f00);
    [-0.15, 0.15].forEach((x, k) => {
      const pts = [0, 1, 2, 3, 4].map((i) => [x + Math.sin(i * 1.4 + k) * 0.12, 0.3 + i * 0.17, 0] as [number, number, number]);
      mesh(g, tube(pts, 24, 0.045, 8), st);
    });
  },
  'Spring Boot'(g, M) {
    const s = new THREE.Shape();
    s.moveTo(-0.8, -0.85);
    s.bezierCurveTo(-1, 0.45, 0.15, 1.05, 0.95, 0.95);
    s.bezierCurveTo(1, 0, 0.35, -0.95, -0.8, -0.85);
    mesh(g, ext(s, 0.2, 0.06, 24), M(0x6db33f));
    mesh(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(-0.65, -0.7, 0), V3(-0.1, 0.05, 0), V3(0.7, 0.72, 0)), 20, 0.035, 6), M(0xd9f0c8), [0, 0, 0.16]);
  },
  'Node.js'(g, M) {
    const h = new THREE.CylinderGeometry(1, 1, 0.3, 6);
    h.rotateX(Math.PI / 2);
    mesh(g, h, M(0x539e43));
    decal(g, M, 1.4, 1.4, 0.16, (x, w, hh) => {
      x.clearRect(0, 0, w, hh);
      x.fillStyle = '#fff';
      x.font = '800 34px Jost,sans-serif';
      x.textAlign = 'center';
      x.fillText('JS', w / 2, hh / 2 + 12);
    });
  },
  Docker(g, M) {
    const s = new THREE.Shape();
    s.moveTo(-1.2, 0.28);
    s.lineTo(-0.92, 0);
    s.lineTo(1.05, 0);
    s.quadraticCurveTo(1.05, -0.72, 0.15, -0.74);
    s.quadraticCurveTo(-0.66, -0.74, -0.92, -0.16);
    s.lineTo(-1.26, 0.06);
    s.closePath();
    mesh(g, ext(s, 0.36, 0.05), M(0x2496ed));
    const cb = new THREE.BoxGeometry(0.21, 0.21, 0.3), cm = M(0x1d7fd0);
    [[-0.48, 0.14], [-0.24, 0.14], [0, 0.14], [0.24, 0.14], [0.48, 0.14], [-0.24, 0.38], [0, 0.38], [0.24, 0.38], [0, 0.62]].forEach(([x, y]) => mesh(g, cb, cm, [x + 0.08, y + 0.22, 0]));
    mesh(g, new THREE.SphereGeometry(0.06, 10, 8), M(0xffffff), [0.68, 0.05, 0.2]);
  },
  Jest(g, M) {
    const s = new THREE.Shape();
    s.moveTo(-0.05, 0.55);
    s.lineTo(0.38, 0.55);
    s.lineTo(0.38, -0.25);
    s.absarc(0, -0.25, 0.38, 0, Math.PI, true);
    s.lineTo(-0.13, -0.25);
    s.absarc(0, -0.25, 0.13, Math.PI, 0, false);
    s.lineTo(0.13, 0.33);
    s.lineTo(-0.05, 0.33);
    mesh(g, ext(s, 0.22, 0.04), M(0x99425b));
    const d = M(0xc63d5a);
    [-0.42, 0, 0.42].forEach((x) => mesh(g, C(0.15, 0.15, 0.18, 20), d, [x, 0.86, 0], [Math.PI / 2, 0, 0]));
  },
  Redux(g, M) {
    const m = M(0x764abc);
    for (let k = 0; k < 3; k++) {
      const a0 = (k * Math.PI * 2) / 3, pts: [number, number, number][] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, a = a0 + t * Math.PI * 1.15, r = 0.25 + 0.6 * t;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
      }
      mesh(g, tube(pts, 30, 0.075, 8), m);
      mesh(g, new THREE.SphereGeometry(0.14, 16, 12), m, [Math.cos(a0) * 0.25, Math.sin(a0) * 0.25, 0]);
    }
  },
  Vite(g, M) {
    mesh(g, ext(shp([[-1, 0.9], [0, 0.6], [1, 0.9], [0, -1]]), 0.2, 0.05), M(0x8b6cff));
    mesh(g, ext(shp([[0.12, 0.95], [-0.32, 0], [0.02, 0], [-0.12, -0.8], [0.38, 0.18], [0.06, 0.18], [0.26, 0.95]]), 0.08, 0.02), M(0xffc517), [0, 0, 0.17]);
  },
  'Nest.js'(g, M) {
    mesh(g, ext(shp([[-0.72, 0.05], [-0.85, 0.9], [-0.32, 0.48], [0.32, 0.48], [0.85, 0.9], [0.72, 0.05], [0.58, -0.45], [0.2, -0.8], [-0.2, -0.8], [-0.58, -0.45]]), 0.24, 0.05), M(0xe0234e));
    const w = M(0xffffff);
    [-0.3, 0.3].forEach((x) => mesh(g, B(0.22, 0.07, 0.06), w, [x, -0.02, 0.17], [0, 0, x > 0 ? -0.3 : 0.3]));
  },
  Fastify(g, M) {
    mesh(g, ext(shp([[-0.95, 0.45], [-0.35, 0.75], [0.2, 0.62], [0.78, 0.25], [0.98, -0.08], [0.62, -0.25], [0.2, -0.18], [-0.1, -0.6], [-0.6, -0.72], [-0.82, -0.2]]), 0.24, 0.05), M(0x23272e));
    mesh(g, new THREE.SphereGeometry(0.08, 12, 10), M(0xffffff), [0.35, 0.25, 0.16]);
    mesh(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0.3, 0.18, 0.16), V3(0.25, -0.05, 0.16), V3(0.4, -0.15, 0.16)), 10, 0.025, 6), M(0xffffff));
  },
  'Socket.IO'(g, M) {
    const m = M(0x2f3440);
    mesh(g, new THREE.TorusGeometry(0.88, 0.11, 12, 48), m);
    mesh(g, ext(shp([[0.28, 0.62], [-0.42, -0.08], [-0.02, -0.08], [-0.28, -0.62], [0.42, 0.08], [0.02, 0.08]]), 0.16, 0.03), m);
  },
  PostgreSQL(g, M) {
    const b = M(0x336791), w = M(0xffffff);
    mesh(g, new THREE.SphereGeometry(0.62, 24, 18), b, [0, 0.15, 0], null, [1, 0.92, 0.75]);
    mesh(g, new THREE.SphereGeometry(0.42, 20, 14), b, [-0.55, 0.25, -0.05], null, [0.55, 1, 0.4]);
    mesh(g, tube([[0.2, -0.15, 0.2], [0.35, -0.55, 0.25], [0.3, -0.85, 0.2], [0.5, -0.95, 0.15]], 20, 0.13, 10), b);
    mesh(g, new THREE.ConeGeometry(0.06, 0.25, 8), w, [0.02, -0.4, 0.35], [0.3, 0, -0.5]);
    mesh(g, new THREE.SphereGeometry(0.08, 12, 10), w, [0.25, 0.32, 0.42]);
    mesh(g, new THREE.SphereGeometry(0.04, 8, 6), M(0x14181f), [0.27, 0.32, 0.49]);
  },
  Prisma(g, M) {
    mesh(g, ext(shp([[-0.18, 1], [0.78, -0.72], [-0.12, -1], [-0.86, -0.42]]), 0.24, 0.04), M(0x2d3748));
    mesh(g, new THREE.TubeGeometry(new THREE.LineCurve3(V3(-0.18, 0.9, 0.17), V3(-0.12, -0.9, 0.17)), 1, 0.035, 6), M(0xffffff));
  },
  'Testing Library'(g, M) {
    const r = M(0xe33332), d = M(0xa61f1f);
    mesh(g, ext(shp([[-0.45, 0.45], [0.45, 0.45], [0.36, -0.3], [0.12, -0.9], [-0.12, -0.9], [-0.36, -0.3]]), 0.26, 0.06), r);
    [-1, 1].forEach((s) => {
      mesh(g, tube([[s * 0.3, 0.45, 0], [s * 0.55, 0.85, 0], [s * 0.9, 0.95, 0], [s * 1.05, 0.7, 0]], 20, 0.08, 8), d);
      mesh(g, ext(shp([[s * 0.45, 0.35], [s * 0.85, 0.3], [s * 0.5, 0.1]]), 0.1, 0.02), r);
      mesh(g, new THREE.SphereGeometry(0.07, 12, 10), M(0xffffff), [s * 0.2, 0.1, 0.2]);
    });
  },
  'CI/CD'(g, M) {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * Math.PI * 2, q = 1 + Math.sin(t) ** 2;
      pts.push([Math.cos(t) / q, (0.95 * Math.sin(t) * Math.cos(t)) / q, Math.sin(2 * t) * 0.06]);
    }
    mesh(g, tube(pts, 96, 0.11, 10, true), M(0x23a495));
    mesh(g, new THREE.ConeGeometry(0.17, 0.3, 12), M(0x1b7f73), [0.5, 0.33, 0], [0, 0, -2.3]);
  },
  Figma(g, M) {
    const p = (x: number, y: number, col: number) => mesh(g, ext(rrect(0.5, 0.5, 0.2), 0.18, 0.03), M(col), [x, y, 0]);
    p(-0.26, 0.52, 0xf24e1e);
    p(0.26, 0.52, 0xff7262);
    p(-0.26, 0, 0xa259ff);
    p(-0.26, -0.52, 0x0acf83);
    mesh(g, C(0.25, 0.25, 0.24, 28), M(0x1abcfe), [0.26, 0, 0], [Math.PI / 2, 0, 0]);
  },
  SQL(g, M) {
    const m = M(0x2f6fb0), l = M(0x8fc0ee);
    [-0.55, 0, 0.55].forEach((y) => {
      mesh(g, C(0.75, 0.75, 0.42, 32), m, [0, y, 0]);
      mesh(g, C(0.77, 0.77, 0.05, 32), l, [0, y + 0.23, 0]);
    });
  },
  'Three.js'(g, M) {
    type P = [number, number];
    const A: P = [0, 1], Bv: P = [-0.95, -0.65], Cv: P = [0.95, -0.65];
    const L = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    mesh(g, ext(shp([A, Bv, Cv]), 0.05, 0), M(0xf4f5f7), [0, 0, -0.06]);
    const m = M(0x222730);
    const seg = (a: P, b: P) => mesh(g, new THREE.TubeGeometry(new THREE.LineCurve3(V3(a[0], a[1], 0), V3(b[0], b[1], 0)), 1, 0.04, 6), m);
    ([[A, Bv, Cv], [Bv, Cv, A], [Cv, A, Bv]] as P[][]).forEach(([o, p, q]) => {
      for (let k = 1; k <= 4; k++) seg(L(o, p, k / 4), L(o, q, k / 4));
    });
  },
};
TOOLS.forEach((t, i) => {
  if (LOGO[t.n]) BUILD['cart' + i] = LOGO[t.n];
});

