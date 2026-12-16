/* A abertura: um triângulo chega num voo em espiral, para de ponta para cima, desliza até virar o A
   da logo e, no estouro, a logo vai para o canto do menu. O triângulo é 3D (camada de cima, por
   cima das letras, para elas saírem de trás dele); as letras são o SVG de #bootMarca. */
import * as THREE from 'three';
import { LOGO_A as A, LOGO_BOX as BOX } from '../marca';
import { S } from '../store';

export const CHEGA = 2800, DESLIZA = 3400, ASSENTA = 4200, ESTOURA = 5400;
/** Quando a logo pousa no canto. */
export const POUSA = ESTOURA + 1100;
const A_C = [A.apex[0], (A.apex[1] + A.esq[1]) / 2];

const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const fase = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const introSc = new THREE.Scene();
/* em z = 0, uma unidade é um pixel da tela */
export const introCam = new THREE.PerspectiveCamera(30, 1, 1, 20000);
const solido = new THREE.Group();
const lados: THREE.MeshBasicMaterial[] = [];
const bordas = new THREE.LineBasicMaterial({ transparent: true });
{
  /* a base é o próprio A; a ponta vem na direção da câmera e mostra três faces até elas escurecerem */
  const w = A.dir[0] - A.esq[0], h = A.dir[1] - A.apex[1];
  const a = new THREE.Vector3(0, h / 2, 0), l = new THREE.Vector3(-w / 2, -h / 2, 0), r = new THREE.Vector3(w / 2, -h / 2, 0);
  const p = new THREE.Vector3(0, -h / 6, w * 0.5);
  [[a, l, r], [a, l, p], [a, p, r], [l, r, p]].forEach((v) => {
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    solido.add(new THREE.Mesh(new THREE.BufferGeometry().setFromPoints(v), m));
    lados.push(m);
  });
  solido.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([a, l, l, r, r, a, a, p, l, p, r, p]), bordas));
}
introSc.add(solido);

/* uma de cada família dos triângulos do menu, na ordem do círculo cromático: a volta fecha no azul da parada */
const PALETA = ['#646cff', '#a259ff', '#a8326e', '#e0234e', '#d92b25', '#f08a24', '#7cb342', '#3c9a4c', '#23a495', '#5ec8e8', '#3d8bff'].map((c) => new THREE.Color(c).getHSL({ h: 0, s: 0, l: 0 }));
export const CORES = PALETA.length;
const cor = new THREE.Color(), tinta = new THREE.Color(), BRANCO = new THREE.Color(0xffffff);
/** Mistura pelo matiz, sempre pelo lado mais curto: a passagem continua viva, sem tom apagado no meio. */
function misturar(a: THREE.HSL, b: THREE.HSL, k: number) {
  const volta = ((b.h - a.h + 1.5) % 1) - 0.5;
  cor.setHSL((a.h + volta * k + 1) % 1, mix(a.s, b.s, k), mix(a.l, b.l, k));
}

/** Onde o A para, em pixels a partir do centro da tela (y para cima): de lá saem os estilhaços. */
export const origemA = { x: 0, y: 0 };

/** Um quadro da abertura; `bp` são os milissegundos desde que ela começou. */
export function stepIntro(bp: number) {
  const W = innerWidth, H = innerHeight;
  introCam.aspect = W / H;
  introCam.position.z = H / 2 / Math.tan((15 * Math.PI) / 180);
  introCam.updateProjectionMatrix();

  const meio = Math.min(560, W * 0.72), px = meio / BOX.w;
  const cx0 = (W - meio) / 2, cy0 = (H - BOX.h * px) / 2;
  origemA.x = cx0 + (A_C[0] - BOX.x) * px - W / 2;
  origemA.y = H / 2 - (cy0 + (A_C[1] - BOX.y) * px);

  /* o voo: a espiral vai fechando enquanto ele se aproxima, sem parar antes da hora */
  const voo = fase(bp, 0, CHEGA), resta = Math.pow(1 - voo, 1.6), desliza = ease(fase(bp, DESLIZA, ASSENTA)), volta = voo * Math.PI * 3;
  solido.visible = !S.wait && bp > 0 && bp < ASSENTA;
  solido.position.set(
    origemA.x * desliza + Math.sin(volta) * W * 0.3 * resta,
    origemA.y * desliza + Math.sin(volta * 0.8 + 1.9) * H * 0.26 * resta,
    -introCam.position.z * 4 * Math.pow(1 - voo, 2.2),
  );
  solido.scale.setScalar(px * mix(1.7, 1, desliza));
  solido.rotation.set(resta * Math.PI * 3, -resta * Math.PI * 5, resta * Math.PI * 2);

  /* as cores só trocam enquanto ele se mexe; só escurece ao se juntar ao nome */
  const mexendo = bp < CHEGA ? bp : bp < DESLIZA ? CHEGA : CHEGA + (bp - DESLIZA);
  const passo = Math.max(0, mexendo) / (CHEGA / (CORES - 1)), i = Math.floor(passo);
  misturar(PALETA[i % CORES], PALETA[(i + 1) % CORES], passo - i);
  const escuro = ease(fase(bp, ASSENTA - 260, ASSENTA));
  tinta.setStyle(document.documentElement.dataset.modo === 'noite' ? '#e9edf4' : '#141a26');
  lados.forEach((m, f) => {
    m.color.copy(cor);
    if (f === 0) m.color.multiplyScalar(0.88);
    if (f === 2) m.color.multiplyScalar(0.82);
    if (f === 3) m.color.lerp(BRANCO, 0.45);
    m.color.lerp(tinta, escuro);
  });
  bordas.color.copy(cor).lerp(BRANCO, 0.5);
  bordas.opacity = 1 - escuro;

  logo2d(bp, W, meio, cx0, cy0, desliza);
}

function logo2d(bp: number, W: number, meio: number, cx0: number, cy0: number, desliza: number) {
  const marca = document.getElementById('bootMarca');
  if (!marca) return;
  /* no canto, quem aparece é a assinatura do menu; numa seção aberta direto, nenhuma das duas */
  const fim = bp >= POUSA || bp <= 0 || (bp > ESTOURA + 300 && S.scr === 'sec');
  marca.hidden = fim;
  if (fim) {
    delete document.documentElement.dataset.boot;
    return;
  }
  document.documentElement.dataset.boot = 'voa';

  const alvo = document.querySelector('#menu .logo')?.getBoundingClientRect();
  /* o cargo pousa com o tamanho e a distância que a assinatura do menu tem nesta tela */
  const fim2 = document.querySelector('#menu .hlogo span');
  const est = fim2 && getComputedStyle(fim2);
  const corpo = est ? parseFloat(est.fontSize) : 12, espaco = est ? parseFloat(est.letterSpacing) / corpo || 0 : 0.12;
  const folga = alvo && fim2 ? fim2.getBoundingClientRect().top - alvo.bottom : 9;
  const vai = alvo ? ease(fase(bp, ESTOURA + 150, POUSA)) : 0;
  const larg = alvo ? mix(meio, alvo.width, vai) : meio;
  marca.style.width = `${larg}px`;
  marca.style.transform = `translate(${alvo ? mix(cx0, alvo.left, vai) : cx0}px,${alvo ? mix(cy0, alvo.top, vai) : cy0}px)`;
  const cargo = marca.querySelector('p')!;
  cargo.style.fontSize = `${mix(Math.min(14, W * 0.031), corpo, vai)}px`;
  cargo.style.letterSpacing = `${mix(0.2, espaco, vai)}em`;
  cargo.style.marginTop = `${mix(18, folga, vai)}px`;
  cargo.style.opacity = bp > ASSENTA ? '1' : '0';

  marca.querySelector<SVGPathElement>('.a')!.style.opacity = bp >= ASSENTA ? '1' : '0';
  /* cada lado só aparece para fora da aresta do triângulo, onde quer que ele esteja: as letras saem de trás dele */
  const esc = mix(1.7, 1, desliza), cx = mix(BOX.x + BOX.w / 2, A_C[0], desliza);
  const meiaA = ((A.esq[1] - A.apex[1]) / 2) * esc, meiaB = ((A.dir[0] - A.esq[0]) / 2) * esc;
  const lados2d = [
    { rec: '#recTi', el: '.ti', s: -1, longe: BOX.x - 60, atras: 80, k: ease(fase(bp, DESLIZA + 150, ASSENTA + 120)) },
    { rec: '#recLves', el: '.lves', s: 1, longe: BOX.x + BOX.w + 60, atras: -130, k: ease(fase(bp, DESLIZA + 80, ASSENTA + 120)) },
  ];
  for (const l of lados2d) {
    const xEm = (y: number) => cx + l.s * meiaB * cl((y - (A_C[1] - meiaA)) / (2 * meiaA));
    const pts = [[l.longe, BOX.y - 5], [xEm(BOX.y), BOX.y - 5], [xEm(A_C[1] - meiaA), Math.max(BOX.y, A_C[1] - meiaA)], [xEm(BOX.y + BOX.h), BOX.y + BOX.h + 5], [l.longe, BOX.y + BOX.h + 5]];
    /* terminada a revelação, o recorte se abre por inteiro */
    marca.querySelector(`${l.rec} polygon`)!.setAttribute('points', l.k >= 1 ? '0,0 2000,0 2000,900 0,900' : pts.map((p) => p.join(',')).join(' '));
    const el = marca.querySelector<SVGPathElement>(l.el)!;
    el.style.opacity = String(cl(l.k * 6));
    el.style.transform = `translateX(${(1 - l.k) * l.atras}px)`;
  }
}
