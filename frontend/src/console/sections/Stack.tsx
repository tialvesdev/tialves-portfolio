import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { CATC, TOOLS, WHERE_TO } from '../content';
import type { SecProps } from '../SectionWindow';
import { icon } from '../three/stage';
import { play } from '../sound';

/** Stack: o cartão de memória; cada ferramenta é um save com o próprio logo 3D. */
export function Stack({ L, openSec }: SecProps) {
  TOOLS.forEach((_, i) => icon('c:' + i, 'cart' + i));
  const [ti, setTi] = useState(0);
  /* no celular o detalhe abre numa folha que sobe de baixo */
  const [folha, setFolha] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const set = (i: number) => {
    const n = Math.max(0, Math.min(TOOLS.length - 1, i));
    if (n !== tiRef.current) play('move');
    setTi(n);
  };
  const tiRef = useRef(ti);
  tiRef.current = ti;

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (!grid.current?.contains(document.activeElement) && document.activeElement !== document.body) return;
      const s = [...(grid.current?.querySelectorAll<HTMLElement>('.sv') ?? [])];
      const c = s.filter((b) => b.offsetTop === s[0]?.offsetTop).length || 1;
      const m = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c } as Record<string, number>)[e.key];
      if (!m) return;
      e.preventDefault();
      const n = Math.max(0, Math.min(TOOLS.length - 1, tiRef.current + m));
      if (n !== tiRef.current) play('move');
      setTi(n);
      grid.current?.querySelector<HTMLElement>('#tv' + n)?.focus({ preventScroll: true });
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);

  useEffect(() => {
    if (!folha) return;
    /* Esc fecha a folha antes de fechar a seção */
    const kd = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setFolha(false);
    };
    addEventListener('keydown', kd, true);
    return () => removeEventListener('keydown', kd, true);
  }, [folha]);

  const t = TOOLS[ti];
  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <div className="saves" id="sGrid" ref={grid} role="listbox" aria-label={L.s.stack[0]}>
            {TOOLS.map((x, i) => (
              <button key={x.n} type="button" className="sv" role="option" id={'tv' + i} aria-selected={i === ti} style={{ animationDelay: `${i * 35}ms` }} onClick={() => {
                set(i);
                if (matchMedia('(max-width:860px)').matches) setFolha(true);
              }}>
                <span className="vp" data-vp={'c:' + i} aria-hidden="true" />
                <b>{x.n}</b>
                <span className="mt">{L.cats[x.cat]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={folha ? 'sc open' : 'sc'} id="sC">
        <button type="button" className="sclose" aria-label={L.close} onClick={() => setFolha(false)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div aria-live="polite">
          <span className="lbl">
            {L.save} {String(ti + 1).padStart(2, '0')} {L.of} {TOOLS.length}
          </span>
          <h3 className="big">{t.n}</h3>
          <p className="tcat" style={{ '--c': CATC[t.cat] } as CSSProperties}>
            {L.cats[t.cat]}
          </p>
          <p className="tdesc">{L.tool[t.n]}</p>
          <h4 className="sub">{L.used}</h4>
          <ul className="onde">
            {t.where.map((p) => {
              const label = p === 'PORT' ? L.port : p, to = WHERE_TO[p];
              return (
                <li key={p}>
                  {to ? (
                    <button type="button" aria-label={`${L.goTo} ${label}`} onClick={() => openSec(to.sec, to)}>
                      <span>{label}</span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  ) : (
                    label
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
