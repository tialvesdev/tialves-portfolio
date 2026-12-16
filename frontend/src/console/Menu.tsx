import { useEffect, useRef, useState } from 'react';
import { ORDER, type Tx } from './content';
import { RM } from './three/engine';
import { Logo } from './Logo';

/** Menu: o anel é a cena 3D; aqui ficam o título datilografado, a assinatura e as abas para teclado e leitor de tela. */
export function Menu({ L, sel, onPick }: { L: Tx; sel: number; onPick: (i: number) => void }) {
  const [n, d] = L.s[ORDER[sel]];
  const [tT, setTT] = useState(n), [tD, setTD] = useState(d), [typing, setTyping] = useState<'' | 't' | 'd'>('');
  const first = useRef(true);
  const tabs = useRef<HTMLElement>(null);

  useEffect(() => {
    if (RM || first.current) {
      first.current = false;
      setTT(n);
      setTD(d);
      setTyping('');
      return;
    }
    let alive = true, i = 0;
    const timers: number[] = [];
    const later = (f: () => void, ms: number) => timers.push(window.setTimeout(() => alive && f(), ms));
    setTD('');
    setTT('');
    setTyping('t');
    const goT = () => {
      i += 1;
      setTT(n.slice(0, i));
      if (i < n.length) later(goT, 45);
      else {
        i = 0;
        setTyping('d');
        later(goD, 14);
      }
    };
    const goD = () => {
      i += 1;
      setTD(d.slice(0, i));
      if (i < d.length) later(goD, 14);
      else setTyping('');
    };
    later(goT, 45);
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [n, d]);

  useEffect(() => {
    const b = tabs.current?.querySelectorAll('button')[sel] as HTMLButtonElement | undefined;
    if (b && (document.activeElement === document.body || tabs.current?.contains(document.activeElement))) b.focus({ preventScroll: true });
  }, [sel]);

  return (
    <section className="scr in" id="menu" aria-label="Menu">
      <div className="hint">
        <span className="tq">{L.touch}</span>
        <span>
          <span className="hk">◀</span>
          <span className="hk">▶</span> <span>{L.pick}</span>
        </span>
        <span>
          <span className="hk">Enter</span> <span>{L.opens}</span>
        </span>
        <span>
          <span className="hk">N</span> <span>{L.theme}</span>
        </span>
        <span className="ms">
          <i className="mo" aria-hidden="true" />
          <span>{L.mouse}</span>
        </span>
      </div>
      <div className="hud">
        <div className="ht" aria-hidden="true">
          <h2 className={typing === 't' ? 'cur' : ''}>{tT}</h2>
          <p className={typing === 'd' ? 'cur' : ''}>{tD}</p>
        </div>
        <span className="sr" aria-live="polite">
          {n}. {d}
        </span>
        <div className="hlogo">
          <Logo />
          <span>{L.role}</span>
        </div>
        <nav className="tabs" ref={tabs} aria-label="Seções">
          {ORDER.map((id, i) => (
            <button key={id} type="button" aria-current={i === sel} onClick={() => onPick(i)}>
              {L.s[id][0]}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
