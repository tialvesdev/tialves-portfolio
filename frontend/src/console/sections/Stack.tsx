import { useEffect, useRef, useState } from 'react';
import { TOOLS } from '../content';
import type { SecProps } from '../SectionWindow';
import { icon } from '../three/stage';
import { play } from '../sound';
import { ToolModal } from '../ToolModal';

/** As que vão em destaque; o resto vem menor, embaixo. */
const PRINCIPAIS = ['React', 'TypeScript', 'Node.js', 'Java', 'Spring Boot'];

/** Stack: o cartão de memória; cada ferramenta é um save que abre o que fiz com ela. */
export function Stack({ L, lang, openSec }: SecProps) {
  TOOLS.forEach((_, i) => icon('c:' + i, 'cart' + i));
  const [ti, setTi] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const todos = TOOLS.map((t, i) => ({ t, i }));
  const main = PRINCIPAIS.map((n) => todos.find((x) => x.t.n === n)!);
  const resto = todos.filter((x) => !PRINCIPAIS.includes(x.t.n));

  /* as setas percorrem os saves na ordem em que aparecem */
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const s = [...(grid.current?.querySelectorAll<HTMLElement>('.sv') ?? [])];
      const at = s.indexOf(document.activeElement as HTMLElement);
      if (at < 0 && document.activeElement !== document.body) return;
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = Math.max(0, Math.min(s.length - 1, at < 0 ? 0 : at + d));
      if (n !== at) play('move');
      s[n]?.focus();
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);

  const save = ({ t, i }: (typeof todos)[number], n: number) => (
    <button
      key={t.n}
      type="button"
      className="sv"
      aria-haspopup="dialog"
      style={{ animationDelay: `${n * 35}ms` }}
      onClick={() => {
        play('open');
        setTi(i);
      }}
    >
      <span className="vp" data-vp={'c:' + i} aria-hidden="true" />
      <b>{t.n}</b>
    </button>
  );

  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <div className="saves" id="sGrid" ref={grid}>
            <h3 className="sub">{L.mainTools}</h3>
            <div className="smains">{main.map(save)}</div>
            <h3 className="sub">{L.alsoTools}</h3>
            <div className="sresto">{resto.map((x, n) => save(x, n + main.length))}</div>
          </div>
        </div>
      </div>
      {ti !== null && <ToolModal L={L} lang={lang} i={ti} openSec={openSec} onClose={() => setTi(null)} />}
    </div>
  );
}
