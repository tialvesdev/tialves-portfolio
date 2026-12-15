import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { CATC, TOOLS, WHERE_TO, type Lang } from './content';
import type { SecProps } from './SectionWindow';
import { icon } from './three/stage';
import { play } from './sound';
import { USES } from './uses';

type Info = {
  L: SecProps['L'];
  lang: Lang;
  /** índice em TOOLS */
  i: number;
  /** lugar que abre a lista: o projeto de onde a pessoa clicou */
  first?: string;
  openSec?: SecProps['openSec'];
};

/** A ferramenta: o logo, o que é e o que fiz com ela em cada lugar. */
export function ToolInfo({ L, lang, i, first, openSec }: Info) {
  const t = TOOLS[i];
  icon('c:' + i, 'cart' + i);
  const k = lang === 'en' ? 1 : lang === 'de' ? 2 : 0;
  const lugares = [...t.where].sort((a, b) => Number(b === first) - Number(a === first));
  return (
    <>
      <div className="thead">
        <span className="vp" data-vp={'c:' + i} aria-hidden="true" />
        <div>
          <h3 id="tinfoT">{t.n}</h3>
          <p className="tcat" style={{ '--c': CATC[t.cat] } as CSSProperties}>
            {L.cats[t.cat]}
          </p>
        </div>
      </div>
      <p className="tdesc">{L.tool[t.n]}</p>
      {lugares.length > 0 && <h4 className="sub">{L.used}</h4>}
      <ul className="tuso">
        {lugares.map((p) => {
          const nome = p === 'PORT' ? L.port : p, to = WHERE_TO[p];
          return (
            <li key={p}>
              {openSec && to ? (
                <button type="button" aria-label={`${L.goTo} ${nome}`} onClick={() => openSec(to.sec, to)}>
                  <b>{nome}</b>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              ) : (
                <b>{nome}</b>
              )}
              <p>{USES[t.n]?.[p]?.[k]}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** A ficha numa janela por cima: nos projetos e no celular. */
export function ToolModal({ onClose, ...info }: Info & { onClose: () => void }) {
  const { L } = info;
  const fechar = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const win = document.querySelector('#sec .win');
    win?.toggleAttribute('inert', true);
    fechar.current?.focus();
    /* com o modal aberto, o teclado é dele: Esc fecha o modal e não a seção */
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return;
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        play('back');
        close.current();
      }
    };
    addEventListener('keydown', kd, true);
    return () => {
      removeEventListener('keydown', kd, true);
      win?.toggleAttribute('inert', false);
      antes?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div className="tmod" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tbox" role="dialog" aria-modal="true" aria-labelledby="tinfoT">
        <button ref={fechar} type="button" className="tx" aria-label={L.close} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <ToolInfo {...info} />
      </div>
    </div>,
    document.getElementById('sec')!,
  );
}
