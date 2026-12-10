import { useEffect, useRef } from 'react';
import type { Jump, Lang, SecId, Tx } from './content';
import { Sobre } from './sections/Sobre';
import { Projetos } from './sections/Projetos';
import { Experiencia } from './sections/Experiencia';
import { Stack } from './sections/Stack';
import { Contato } from './sections/Contato';

export type SecProps = { L: Tx; lang: Lang; jump: Jump | null; openSec: (id: SecId, j?: Jump) => void };

const EXTRA: Partial<Record<SecId, (L: Tx) => JSX.Element>> = {
  projetos: (L) => (
    <span>
      <kbd>◀</kbd>
      <kbd>▶</kbd> {L.keyGame}
    </span>
  ),
  stack: (L) => (
    <span>
      <kbd>◀</kbd>
      <kbd>▶</kbd>
      <kbd>▲</kbd>
      <kbd>▼</kbd> {L.keySaves}
    </span>
  ),
};

/** Janela de seção: painel de vidro à esquerda, cena à direita. */
export function SectionWindow({ id, L, lang, jump, back, openSec }: SecProps & { id: SecId; back: () => void }) {
  const bk = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!jump?.anchor && id !== 'stack') bk.current?.focus({ preventScroll: true });
  }, [id, jump]);
  const p = { L, lang, jump, openSec };
  return (
    <section className={`scr in${id === 'projetos' ? ' wide' : ''}`} id="sec" data-k={id}>
      <div className="win glass" role="region" aria-labelledby="sT">
        <header className="bar">
          <button className="btn back" type="button" ref={bk} onClick={back}>
            <kbd>Esc</kbd>
            <span>{L.back}</span>
          </button>
          <h2 id="sT">{L.s[id][0]}</h2>
        </header>
        {id === 'sobre' && <Sobre {...p} />}
        {id === 'projetos' && <Projetos {...p} />}
        {id === 'experiencia' && <Experiencia {...p} />}
        {id === 'stack' && <Stack {...p} />}
        {id === 'contato' && <Contato {...p} />}
        <div className="keys">
          {EXTRA[id]?.(L)}
          <span>
            <kbd>N</kbd> {L.theme}
          </span>
          <span>
            <kbd>Esc</kbd> {L.keyBack}
          </span>
        </div>
      </div>
    </section>
  );
}
