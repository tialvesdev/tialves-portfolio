import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { SecProps } from '../SectionWindow';
import { ESCOLA } from '../content';
import { icon } from '../three/stage';
import { play } from '../sound';

/** Currículo em PDF (em português), baixado ao clicar na impressora. */
const CV = '/console/curriculo-tiago-alves.pdf';
function imprimir() {
  play('printer');
  /* a impressora 3D recomeça a cuspir o papel a partir daqui */
  const vp = document.getElementById('sVp');
  if (vp) vp.dataset.t = String(performance.now());
  const a = document.createElement('a');
  a.href = CV;
  a.download = 'Curriculo-Tiago-Alves.pdf';
  window.setTimeout(() => a.click(), 900);
}

/* linha do tempo: de 2020 até meados de 2026, em anos com fração de mês */
const Y0 = 2020, Y1 = 2026.5, SPAN = Y1 - Y0;
const ROWS = [
  { id: 'exp-pwc', n: 'PwC Brasil', a: 2023 + 8 / 12, b: 2026 + 4 / 12, k: 'work', y: 'pwcY' },
  { id: 'exp-eluti', n: 'ELUTI', a: 2020 + 5 / 12, b: 2022 + 3 / 12, k: 'work', y: 'elY' },
  { id: 'exp-sptech', n: 'SPTech', a: 2023, b: 2026, k: 'edu', y: 'spY' },
  { id: 'exp-etec', n: 'ETEC', a: 2021, b: 2022.5, k: 'edu', y: 'etY' },
] as const;
const COL = { work: 'var(--act)', edu: 'var(--sel)' };
const pct = (y: number) => `${((y - Y0) / SPAN) * 100}%`;

/** Seta de link: mostra que a entrada abre. */
const Seta = () => (
  <svg className="seta" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Experiência: o papel impresso à esquerda; à direita, a impressora menor e a linha do tempo que leva a cada entrada. */
export function Experiencia({ L, lang, jump }: SecProps) {
  icon('s:experiencia', 'impressora');
  const sc = useRef<HTMLDivElement>(null);
  const lt = useRef<HTMLDivElement>(null);
  /* onde o gráfico estava antes da troca, para ele deslizar até o lugar novo */
  const antes = useRef<number | null>(null);
  const e = L.exp;
  const years = Array.from({ length: Math.floor(SPAN) + 1 }, (_, i) => Y0 + i);

  const [open, setOpen] = useState<string | null>(null);
  const row = ROWS.find((r) => r.id === open);
  const linguas = open === 'exp-lang';
  const escola = row?.id === 'exp-sptech' || row?.id === 'exp-etec' ? ESCOLA[row.id][lang] : null;
  const role = { 'exp-pwc': e.pwcR, 'exp-eluti': e.elR, 'exp-sptech': e.spR, 'exp-etec': e.etR };

  const go = (id: string) => {
    play('click');
    antes.current = lt.current?.getBoundingClientRect().top ?? null;
    setOpen(id);
    const el = sc.current?.querySelector<HTMLElement>('#' + id);
    if (!el) return;
    /* em tela estreita o que interessa é a explicação, que fica logo abaixo do gráfico */
    if (matchMedia('(max-width:860px)').matches) requestAnimationFrame(() => document.querySelector('#sec .xp')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('hl');
    void el.offsetWidth;
    el.classList.add('hl');
  };
  useLayoutEffect(() => {
    const el = lt.current, y0 = antes.current;
    antes.current = null;
    if (!el || y0 == null || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const dy = y0 - el.getBoundingClientRect().top;
    if (Math.abs(dy) < 2) return;
    el.style.transition = 'none';
    el.style.transform = `translateY(${dy}px)`;
    void el.offsetWidth;
    el.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)';
    el.style.transform = '';
  }, [open]);
  useEffect(() => {
    if (!jump?.anchor) return;
    const t = window.setTimeout(() => go(jump.anchor!), 650);
    return () => clearTimeout(t);
  }, [jump]);

  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <div className="lt" ref={lt}>
            <div className="lhd">
              <p className="ph">{e.line}</p>
              <div className="lg">
                <span style={{ '--c': COL.work } as CSSProperties}>
                  <i />
                  {e.work}
                </span>
                <span style={{ '--c': COL.edu } as CSSProperties}>
                  <i />
                  {e.edu}
                </span>
              </div>
            </div>
            {ROWS.map((r, i) => (
              <div className={`lt-row${open === r.id ? ' on' : ''}`} key={r.id} onClick={() => go(r.id)}>
                <b>
                  <u>{r.n}</u>
                  <Seta />
                </b>
                <div className="lt-tr">
                  <button
                    type="button"
                    className="lt-bar"
                    aria-label={`${r.n}, ${e[r.y]}`}
                    aria-pressed={open === r.id}
                    style={{ '--a': pct(r.a), '--w': `${((r.b - r.a) / SPAN) * 100}%`, '--c': COL[r.k], '--d': `${300 + i * 120}ms` } as CSSProperties}
                  />
                </div>
              </div>
            ))}
            <div className="lt-ax" aria-hidden="true">
              {years.map((y) => (
                <span key={y} style={{ '--a': pct(y) } as CSSProperties}>
                  {y}
                </span>
              ))}
            </div>
          </div>
          {!row && !linguas && <p className="xvazio">{e.hint}</p>}
          <button type="button" className="btn impm" onClick={imprimir}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
            </svg>
            {e.printCv} (PDF)
          </button>
          {row && (
            <article className="xp" key={row.id} aria-live="polite" style={{ '--c': COL[row.k] } as CSSProperties}>
              <h3>{row.n}</h3>
              <p className="xr">{role[row.id]}</p>
              {row.id === 'exp-pwc' && <p className="xr">{e.pwcR0}</p>}
              <span className="yr">{e[row.y]}</span>
              {e.more[row.id].map((x) => (
                <p key={x}>{x}</p>
              ))}
              {escola && (
                <>
                  <h4 className="sub">{e.story}</h4>
                  {escola.story.map((x) => (
                    <p key={x}>{x}</p>
                  ))}
                </>
              )}
            </article>
          )}
          {linguas && (
            <article className="xp" aria-live="polite" style={{ '--c': COL.edu } as CSSProperties}>
              <h3>{e.langs}</h3>
              <ul className="niveis">
                {e.lgs.map(([nome, nivel]) => (
                  <li key={nome}>
                    <b>{nome}</b>
                    <span>{nivel}</span>
                  </li>
                ))}
              </ul>
              {e.bio.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </article>
          )}
        </div>
        <button type="button" className="vp imp" id="sVp" data-vp="s:experiencia" aria-label={e.printCv} onClick={imprimir}>
          <span className="impl">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
            </svg>
            <b>{e.printCv}</b>
            <i>{e.printHint}</i>
          </span>
        </button>
      </div>
      <div className="sc" id="sC" ref={sc}>
        <div className="paper">
          <p className="ph">{e.work}</p>
          <section className="pe go" id="exp-pwc" onClick={() => go('exp-pwc')}>
            <span className="yr">{e.pwcY}</span>
            <button type="button">
              <u>PwC Brasil</u>
              <Seta />
            </button>
            <span className="rl">{e.pwcR}</span>
            <span className="rl">{e.pwcR0}</span>
            <ul>
              {e.pwc.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="gag">{e.gag}</p>
          </section>
          <section className="pe go" id="exp-eluti" onClick={() => go('exp-eluti')}>
            <span className="yr">{e.elY}</span>
            <button type="button">
              <u>ELUTI</u>
              <Seta />
            </button>
            <span className="rl">{e.elR}</span>
            <ul>
              {e.el.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          <p className="ph">{e.edu}</p>
          <section className="pe go" id="exp-sptech" onClick={() => go('exp-sptech')}>
            <span className="yr">{e.spY}</span>
            <button type="button">
              <u>SPTech</u>
              <Seta />
            </button>
            <span className="rl">{e.spR}</span>
            <ul>
              {e.sp.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          <section className="pe go" id="exp-etec" onClick={() => go('exp-etec')}>
            <span className="yr">{e.etY}</span>
            <button type="button">
              <u>ETEC</u>
              <Seta />
            </button>
            <span className="rl">{e.etR}</span>
            <ul>
              {e.et.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          <section className="pe">
            <b>{e.auto}</b>
            <ul>
              {e.aut.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          <p className="ph">{e.langs}</p>
          <section className="pe go" id="exp-lang" onClick={() => go('exp-lang')}>
            <button type="button" aria-pressed={linguas}>
              <u>{e.todos}</u>
              <Seta />
            </button>
            <ul>
              {e.lgs.map(([nome, nivel]) => (
                <li key={nome}>
                  {nome}: {nivel}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
