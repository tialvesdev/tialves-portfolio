import { useEffect, useRef } from 'react';
import { RM } from '../three/engine';

/** O que se move atrás de um projeto aberto: apanhadores de sonhos (Hollow Page) ou brasas (Pharloom). */
export type Clima = 'sonhos' | 'brasas';

type Parte = { x: number; y: number; v: number; vx: number; tam: number; rot: number; vr: number; alfa: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Apanhador de sonhos tingido numa cor, nítido ou desfocado. */
function tingir(img: HTMLImageElement, cor: string, desfoque: number) {
  const S = 120, borda = desfoque ? 12 : 2;
  const t = document.createElement('canvas');
  t.width = t.height = S;
  const tg = t.getContext('2d')!;
  tg.drawImage(img, 0, 0, S, S);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = cor;
  tg.fillRect(0, 0, S, S);
  const o = document.createElement('canvas');
  o.width = o.height = S + borda * 2;
  const g = o.getContext('2d')!;
  if (desfoque) g.filter = `blur(${desfoque}px)`;
  g.drawImage(t, borda, borda);
  return o;
}

export function Ambiente({ clima }: { clima: Clima }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext('2d');
    if (!cv || !cx) return;
    const sonhos = clima === 'sonhos';
    let W = 0, H = 0, raf = 0, antes = performance.now();
    let partes: Parte[] = [], sprites: HTMLCanvasElement[] = [];

    /* inicio: já espalhadas pela tela; depois, cada uma volta por baixo */
    const nova = (inicio: boolean): Parte =>
      sonhos
        ? { x: rnd(0, W), y: inicio ? rnd(0, H) : H + 30, v: rnd(10, 26), vx: rnd(-4, 4), tam: rnd(24, 58), rot: rnd(0, 6.28), vr: rnd(-0.4, 0.4), alfa: rnd(0.26, 0.55) }
        : { x: rnd(0, W), y: inicio ? rnd(0, H) : H + 20, v: rnd(30, 90), vx: rnd(4, 20), tam: rnd(4, 13), rot: 0, vr: 0, alfa: rnd(0.25, 0.75) };

    const medir = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(sonhos ? 24 : 70, Math.max(8, (W * H) / (sonhos ? 48000 : 16000))));
      partes = Array.from({ length: n }, () => nova(true));
    };

    const quadro = (t: number) => {
      const dt = Math.min(0.05, Math.max(0, (t - antes) / 1000));
      antes = t;
      cx.clearRect(0, 0, W, H);
      partes.forEach((p, i) => {
        p.y -= p.v * dt;
        p.x += p.vx * dt;
        p.rot += p.vr * dt;
        if (p.y < -60) partes[i] = nova(false);
        /* nascem e somem de leve nas bordas de baixo e de cima */
        cx.globalAlpha = p.alfa * Math.max(0, Math.min(1, (H - p.y) / 120, (p.y + 40) / 160));
        if (sonhos) {
          const s = sprites[i % sprites.length];
          if (!s) return;
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.rot);
          cx.drawImage(s, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
          cx.restore();
        } else {
          cx.strokeStyle = i % 3 ? '#c4561f' : '#e8873c';
          cx.lineWidth = 1.6;
          cx.beginPath();
          cx.moveTo(p.x, p.y);
          cx.lineTo(p.x - p.tam * 0.35, p.y + p.tam);
          cx.stroke();
        }
      });
      if (!RM) raf = requestAnimationFrame(quadro);
    };

    const comecar = () => {
      medir();
      quadro(performance.now());
    };
    const redimensionar = () => {
      medir();
      if (RM) quadro(performance.now());
    };
    if (sonhos) {
      const img = new Image();
      img.onload = () => {
        sprites = [tingir(img, '#3f7fb8', 0), tingir(img, '#3f7fb8', 0), tingir(img, '#3f7fb8', 3)];
        comecar();
      };
      img.src = '/console/arte/apanhador.webp';
    } else comecar();
    addEventListener('resize', redimensionar);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', redimensionar);
    };
  }, [clima]);

  return <canvas ref={ref} className="gamb" aria-hidden="true" />;
}
