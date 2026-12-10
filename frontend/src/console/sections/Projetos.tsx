import { useEffect, useRef, useState } from 'react';
import { GAMES } from '../content';
import type { SecProps } from '../SectionWindow';
import { gameAt, icon } from '../three/stage';
import { RM } from '../three/engine';
import { play } from '../sound';

/** Projetos: a estante em carrossel; o jogo escolhido fica no meio, aberto, e os outros de lado. */
export function Projetos({ L, jump }: SecProps) {
  const est = icon('s:projetos', 'estante');
  const [gi, setGi] = useState(() => jump?.game ?? 0);
  const [shot, setShot] = useState(0);
  const vp = useRef<HTMLSpanElement>(null);
  const set = (i: number) => {
    const n = (i + GAMES.length) % GAMES.length;
    if (n !== giRef.current) play('move');
    setGi(n);
    setShot(0);
  };
  const setRef = useRef(set);
  setRef.current = set;
  const giRef = useRef(gi);
  giRef.current = gi;

  useEffect(() => {
    est.ud.sel = gi;
    if (RM) est.ud.tick(0);
  }, [est, gi]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setRef.current(giRef.current + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    let acc = 0, lock = 0;
    const wh = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('#sC')) return;
      const now = performance.now();
      acc += e.deltaY || e.deltaX;
      if (now < lock) return;
      if (Math.abs(acc) > 40) {
        setRef.current(giRef.current + (acc > 0 ? 1 : -1));
        acc = 0;
        lock = now + 450;
      }
    };
    addEventListener('keydown', kd);
    addEventListener('wheel', wh, { passive: true });
    return () => {
      removeEventListener('keydown', kd);
      removeEventListener('wheel', wh);
    };
  }, []);

  const G = GAMES[gi], T = L.games[gi];
  const shots = G.img.map((src, k) => [src, T.shots[k]] as const);
  const [src, alt] = shots[Math.min(shot, shots.length - 1)];
  const style = { '--c': G.c, '--gbg': G.bg, '--gfg': G.fg } as React.CSSProperties;
  return (
    <div className="sbody">
      <div className="stg">
        <span
          className="vp"
          id="sVp"
          ref={vp}
          data-vp="s:projetos"
          aria-hidden="true"
          onPointerMove={(e) => {
            const h = gameAt(e, e.currentTarget);
            est.ud.hov = h;
            e.currentTarget.style.cursor = h >= 0 && h !== gi ? 'pointer' : '';
          }}
          onPointerLeave={() => (est.ud.hov = -1)}
          onClick={(e) => {
            const h = gameAt(e, e.currentTarget);
            if (h >= 0) set(h);
          }}
        />
        <div className="gnav">
          <span className="gsel">
            {gi + 1} / {GAMES.length}
          </span>
        </div>
      </div>
      <div className="sc" id="sC">
        <div className="gdet" aria-live="polite" style={style}>
          <div className="gtop">
            <span className="tag">{T.tag}</span>
            <span className="st" style={{ '--s': G.sc } as React.CSSProperties}>
              {T.st}
            </span>
          </div>
          <h3>{G.n}</h3>
          <p>{T.d}</p>
          <figure className="gmain">
            <img src={src} alt={`${G.n}: ${alt}`} />
            <figcaption>{alt}</figcaption>
          </figure>
          {shots.length > 1 && (
            <div className="gthumbs" role="group" aria-label={`${L.screens} ${G.n}`}>
              {shots.map(([s, a], k) => (
                <button key={s} type="button" className="gth" aria-pressed={k === shot} onClick={() => setShot(k)}>
                  <img src={s} alt="" />
                  <span>{a}</span>
                </button>
              ))}
            </div>
          )}
          <dl className="gfi">
            <div>
              <dt>{L.platform}</dt>
              <dd>{L.browser}</dd>
            </div>
            <div>
              <dt>{L.built}</dt>
              <dd>{G.k.join(', ')}</dd>
            </div>
          </dl>
          <div className="gbt">
            {G.play ? (
              <a className="btn go" href={G.play} target="_blank" rel="noopener">
                {L.play}
              </a>
            ) : (
              <span className="btn go off" aria-disabled="true">
                {L.soon}
              </span>
            )}
            {G.code && (
              <a className="btn" href={G.code} target="_blank" rel="noopener">
                {L.code}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
