import { useEffect, useRef, useState } from 'react';
import { TOOLS } from '../content';
import type { SecProps } from '../SectionWindow';
import { icon } from '../three/stage';
import { play } from '../sound';
import { ToolInfo, ToolModal } from '../ToolModal';

/** As que vão em destaque; o resto vem menor, embaixo. */
const PRINCIPAIS = ['React', 'TypeScript', 'Figma', 'Node.js', 'Java', 'Claude Code'];

/** Stack: o cartão de memória; o save escolhido aparece na lateral (no celular, numa janela). */
export function Stack({ L, lang, openSec }: SecProps) {
  TOOLS.forEach((_, i) => icon('c:' + i, 'cart' + i));
  const [ti, setTi] = useState(() => TOOLS.findIndex((t) => t.n === PRINCIPAIS[0]));
  const [modal, setModal] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const todos = TOOLS.map((t, i) => ({ t, i }));
  const main = PRINCIPAIS.map((n) => todos.find((x) => x.t.n === n)!);
  const resto = todos.filter((x) => !PRINCIPAIS.includes(x.t.n));

  /* as setas percorrem os saves: de lado na ordem, para cima e para baixo pela fileira vizinha */
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      const s = [...(grid.current?.querySelectorAll<HTMLElement>('.sv') ?? [])];
      const cur = s.find((b) => b.getAttribute('aria-pressed') === 'true');
      if (!cur) return;
      e.preventDefault();
      let next: HTMLElement | undefined;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') next = s[s.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1)];
      else {
        const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, dir = e.key === 'ArrowDown' ? 1 : -1;
        const longe = (b: HTMLElement) => {
          const q = b.getBoundingClientRect();
          return (q.top - r.top) * dir * 1000 + Math.abs(q.left + q.width / 2 - cx);
        };
        next = s.filter((b) => (b.getBoundingClientRect().top - r.top) * dir > 10).sort((a, b) => longe(a) - longe(b))[0];
      }
      next?.focus();
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);

  const escolher = (i: number) => {
    if (i !== ti) play('move');
    setTi(i);
  };
  const save = ({ t, i }: (typeof todos)[number], n: number) => (
    <button
      key={t.n}
      type="button"
      className="sv"
      aria-pressed={i === ti}
      style={{ animationDelay: `${n * 35}ms` }}
      onFocus={() => escolher(i)}
      onClick={() => {
        escolher(i);
        if (matchMedia('(max-width:860px)').matches) setModal(true);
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
      <div className="sc" id="sC" aria-live="polite">
        <ToolInfo key={ti} L={L} lang={lang} i={ti} openSec={openSec} />
      </div>
      {modal && <ToolModal L={L} lang={lang} i={ti} openSec={openSec} onClose={() => setModal(false)} />}
    </div>
  );
}
