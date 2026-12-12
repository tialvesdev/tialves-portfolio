import { useEffect, useRef, useState } from 'react';
import type { SecProps } from '../SectionWindow';
import { icon } from '../three/stage';
import { RM } from '../three/engine';
import { play } from '../sound';

/* Jogo de correr no estilo do dinossauro sem internet: o Tiago pula os espinhos
   e fica no chão embaixo das estalactites. Os triângulos têm as cores dos estilhaços do boot. */
const GW = 206, GY = 78, PX0 = 22, PX1 = 38;
const COLS = ['#d92b25', '#3a7fd6', '#f2b400', '#3c9a4c', '#a259ff', '#23a495', '#f08a24'];
type Tri = { x: number; w: number; h: number; up: boolean; c: string };
const KEY = 'tialves-tri';

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16), f = (c: number) => Math.round(c * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
/** Altura do triângulo na coluna x (pico no meio). */
const at = (o: Tri, x: number) => o.h * (1 - Math.abs(x - (o.x + o.w / 2)) / (o.w / 2));

export function Sobre({ L }: SecProps) {
  const cv = useRef<HTMLCanvasElement>(null), sc = useRef<HTMLElement>(null), best = useRef<HTMLElement>(null);
  const [msg, setMsg] = useState(L.runGo);
  const [foto, setFoto] = useState(true);
  const [ab, setAb] = useState(0);
  const ctl = icon('s:sobre', 'controle');
  const R = useRef({ st: 'idle' as 'idle' | 'run' | 'over', t: 0, y: 0, vy: 0, obs: [] as Tri[], sp: 95, sc: 0, best: 0, next: 1, last: 0 });
  const msgK = useRef<'runGo' | 'runOver' | ''>('runGo');

  useEffect(() => {
    setMsg(msgK.current ? L[msgK.current] : '');
  }, [L]);

  const jump = () => {
    const r = R.current;
    if (r.st !== 'run') {
      Object.assign(r, { st: 'run', obs: [], sc: 0, sp: 95, next: 1, y: 0, vy: 0, t: 0 });
      msgK.current = '';
      setMsg('');
      play('click');
      return;
    }
    if (r.y === 0) {
      r.vy = 170;
      play('jump');
    }
  };
  const jumpRef = useRef(jump);
  jumpRef.current = jump;

  useEffect(() => {
    const r = R.current;
    try {
      r.best = Number(localStorage.getItem(KEY)) || 0;
    } catch {
      r.best = 0;
    }
    const spr = new Image();
    spr.src = '/console/tiago.png';
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.04, (now - (r.last || now)) / 1000);
      r.last = now;
      const c = cv.current;
      if (!c) return;
      const x = c.getContext('2d')!;
      if (r.st === 'run') {
        r.t += dt;
        r.sp = Math.min(190, r.sp + dt * 2.5);
        if (r.y > 0 || r.vy > 0) {
          r.vy -= 600 * dt;
          r.y = Math.max(0, r.y + r.vy * dt);
          if (r.y === 0) r.vy = 0;
        }
        r.next -= dt;
        if (r.next <= 0) {
          const up = r.sc < 3 || Math.random() > 0.35;
          const w = up ? 10 + 2 * Math.floor(Math.random() * 4) : 14 + 2 * Math.floor(Math.random() * 3);
          const h = up ? 10 + Math.floor(Math.random() * 7) : 18 + Math.floor(Math.random() * 5);
          r.obs.push({ x: GW + 4, w, h, up, c: COLS[Math.floor(Math.random() * COLS.length)] });
          /* depois de uma estalactite vem um respiro, para o pulo do próximo espinho não bater nela */
          r.next = (up ? 0.75 : 1.05) + Math.random() * 1.1;
        }
        r.obs.forEach((o) => (o.x -= r.sp * dt));
        r.obs = r.obs.filter((o) => {
          if (o.x + o.w < 0) {
            r.sc++;
            return false;
          }
          return true;
        });
        const top = GY - 48 - r.y;
        for (const o of r.obs) {
          const a = Math.max(o.x, PX0), b = Math.min(o.x + o.w, PX1);
          if (a >= b) continue;
          const px = Math.max(a, Math.min(b, o.x + o.w / 2)), hh = at(o, px);
          const hitIt = o.up ? r.y < hh - 1 : top < hh - 1;
          if (hitIt) {
            r.st = 'over';
            play('hit');
            if (r.sc > r.best) {
              r.best = r.sc;
              try {
                localStorage.setItem(KEY, String(r.best));
              } catch {
                /* sem armazenamento */
              }
            }
            msgK.current = 'runOver';
            setMsg(L.runOver);
            break;
          }
        }
      }
      const cs = getComputedStyle(document.documentElement);
      const ink = cs.getPropertyValue('--ink').trim() || '#141a26', soft = cs.getPropertyValue('--soft').trim() || '#667';
      x.clearRect(0, 0, GW, 84);
      x.fillStyle = soft;
      for (let i = 0; i < GW; i += 4) x.fillRect(i, 0, 2, 1);
      x.fillStyle = ink;
      x.fillRect(0, GY, GW, 1);
      x.fillStyle = soft;
      const off = r.st === 'run' ? r.t * r.sp : 0;
      for (let i = 0; i < 16; i++) {
        const gx = (((i * 29 - off) % GW) + GW) % GW;
        x.fillRect(gx, GY + 3 + (i % 3) * 2, i % 2 ? 3 : 2, 1);
      }
      /* triângulos em pixel: uma coluna por vez, com a borda mais escura */
      r.obs.forEach((o) => {
        const ox = Math.round(o.x);
        for (let k = 0; k < o.w; k++) {
          const hh = Math.max(1, Math.round(at(o, ox + k + 0.5)));
          const y0 = o.up ? GY - hh : 1;
          x.fillStyle = o.c;
          x.fillRect(ox + k, y0, 1, hh);
          x.fillStyle = shade(o.c, 0.62);
          x.fillRect(ox + k, o.up ? y0 : y0 + hh - 1, 1, 1);
          if (k === 0 || k === o.w - 1) x.fillRect(ox + k, y0, 1, hh);
        }
      });
      const bob = r.st === 'run' && r.y === 0 ? Math.floor(r.t * 12) % 2 : 0;
      if (spr.complete && spr.naturalWidth) x.drawImage(spr, 18, GY - 48 - Math.round(r.y) - bob);
      if (sc.current && sc.current.textContent !== String(r.sc)) sc.current.textContent = String(r.sc);
      if (best.current && best.current.textContent !== String(r.best)) best.current.textContent = String(r.best);
      ctl.ud.inp = { l: 0, r: 0, j: r.y > 0 };
      if (RM && r.st !== 'run') cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(tick);
    const kd = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/input|textarea/i.test(t.tagName)) return;
      if (e.key === 'ArrowUp' || (e.key === ' ' && !t.closest('button,a'))) {
        e.preventDefault();
        jumpRef.current();
      }
    };
    addEventListener('keydown', kd);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('keydown', kd);
    };
  }, [ctl, L]);

  const [a0, a1, a2] = L.about;
  const blocos = [a1, a2];
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/input|textarea/i.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1' || e.key === '2') setAb(Number(e.key) - 1);
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);
  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <article className="bio">
            <div className="bh">
              <figure className={`foto${foto ? '' : ' px'}`}>
                <img src={foto ? '/console/foto.webp' : '/console/tiago.png'} alt={L.photo} onError={() => setFoto(false)} />
              </figure>
              <div>
                <h3>Tiago Alves</h3>
                <p className="lead">{a0}</p>
              </div>
            </div>
            <p key={ab} className="blk" id="sobreBloco" role="region" aria-live="polite">
              {blocos[ab]}
            </p>
          </article>
        </div>
      </div>
      <div className="sc" id="sC">
        <nav className="idx" aria-label={L.s.sobre[0]}>
          {L.aboutIdx.map((t, i) => (
            <button key={t} type="button" className={i === ab ? 'on' : ''} aria-pressed={i === ab} aria-controls="sobreBloco" onClick={() => { setAb(i); play('click'); }}>
              <i aria-hidden="true">{String(i + 1).padStart(2, '0')}</i>
              <span>{t}</span>
            </button>
          ))}
          <p className="avail">
            <span aria-hidden="true" />
            {L.avail}
          </p>
        </nav>
        <div className="run">
          <div className="runhud" aria-live="polite">
            <span>
              {L.runSc} <b ref={sc}>0</b>
            </span>
            <span>
              {L.runBest} <b ref={best}>0</b>
            </span>
          </div>
          <canvas id="runCv" ref={cv} width={GW} height={84} role="img" aria-label={L.stageL} onClick={jump} />
          <p className="runmsg" hidden={!msg}>
            {msg}
          </p>
        </div>
        <p className="sth">{L.stage}</p>
        <span className="vp ctl" data-vp="s:sobre" aria-hidden="true" onClick={jump} />
      </div>
    </div>
  );
}
