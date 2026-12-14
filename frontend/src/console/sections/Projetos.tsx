import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GAMES, TOOLS, type Lang, type Tx } from '../content';
import type { SecProps } from '../SectionWindow';
import { discAt, gameAt, icon } from '../three/stage';
import { RM } from '../three/engine';
import { play } from '../sound';
import { Ambiente, type Clima } from './Ambiente';
import { ToolModal } from '../ToolModal';
import { useFontes } from '../fontes';

/* o que se move atrás de cada projeto aberto, na ordem de GAMES; o Thurisan é só o pergaminho */
const CLIMA: (Clima | null)[] = [null, 'sonhos', 'brasas'];

/** As ferramentas do jogo com os mesmos logos 3D da seção Stack; o que não está lá fica de fora. */
function Feito({ L, lang, k, jogo }: { L: Tx; lang: Lang; k: string[]; jogo: string }) {
  const [ti, setTi] = useState<number | null>(null);
  const cards = k.flatMap((nome) => {
    const i = TOOLS.findIndex((t) => t.n === (nome === 'Redux Toolkit' ? 'Redux' : nome));
    if (i < 0) return [];
    icon('c:' + i, 'cart' + i);
    return [i];
  });
  return (
    <div className="gfeito">
      <h4>{L.built}</h4>
      <ul>
        {cards.map((i) => (
          <li key={i}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                play('open');
                setTi(i);
              }}
            >
              <span className="vp" data-vp={'c:' + i} aria-hidden="true" />
              <b>{TOOLS[i].n}</b>
            </button>
          </li>
        ))}
      </ul>
      {ti !== null && <ToolModal L={L} lang={lang} i={ti} first={jogo} onClose={() => setTi(null)} />}
    </div>
  );
}

/** Projetos: a estante em carrossel; o jogo escolhido fica no meio, aberto, e os outros de lado. */
export function Projetos({ L, lang, jump }: SecProps) {
  const [full, setFull] = useState(false);
  const from = useRef<ReturnType<typeof discAt>>(null);
  const fullRef = useRef(full);
  fullRef.current = full;
  const est = icon('s:projetos', 'estante');
  const [gi, setGi] = useState(() => jump?.game ?? 0);
  const [shot, setShot] = useState(0);
  /* um clique: o CD sai da capa e, terminada a animação, o projeto abre */
  const [out, setOut] = useState(false);
  const vp = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = (i: number) => {
    const n = (i + GAMES.length) % GAMES.length;
    if (n !== giRef.current) {
      play('move');
      clearTimeout(timer.current);
      setOut(false);
    }
    setGi(n);
    setShot(0);
  };
  const openRef = useRef(() => {});
  const setRef = useRef(set);
  /* o Voltar do navegador na tela do jogo devolve para a estante */
  useEffect(() => {
    const pop = (e: PopStateEvent) => {
      if (e.state?.tv === 'sec' && fullRef.current) {
        play('back');
        setFull(false);
        setOut(false);
      }
    };
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  setRef.current = set;
  const giRef = useRef(gi);
  giRef.current = gi;

  useLayoutEffect(() => est.ud.reset(), [est]);
  /* a janela rola no celular: a estante sempre volta do topo */
  useLayoutEffect(() => {
    if (!full) document.querySelector('#sec .win')?.scrollTo(0, 0);
  }, [full]);
  /* no toque, arrastar o carrossel para o lado troca o jogo */
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    est.ud.sel = gi;
    est.ud.out = out;
    if (RM) est.ud.tick(0);
  }, [est, gi, out]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (fullRef.current) return;
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button,a')) {
        e.preventDefault();
        openRef.current();
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setRef.current(giRef.current + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    let acc = 0, lock = 0;
    const wh = (e: WheelEvent) => {
      /* em tela estreita a roda rola a página, não troca o jogo */
      if (fullRef.current || matchMedia('(max-width:860px)').matches || (e.target as HTMLElement).closest('#sC, .tmod')) return;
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
  const open = () => {
    play('open');
    /* o disco voa de onde está na estante até o topo da tela */
    from.current = vp.current ? discAt(giRef.current, vp.current) : null;
    history.pushState({ tv: 'game', id: 'projetos' }, '');
    setFull(true);
  };
  const activate = () => {
    clearTimeout(timer.current);
    /* um segundo clique não espera a animação acabar */
    if (out || RM) return open();
    play('open');
    setOut(true);
    timer.current = window.setTimeout(open, 1400);
  };
  openRef.current = activate;
  if (full)
    return (
      <Detalhes
        L={L}
        lang={lang}
        gi={gi}
        from={from.current}
        onBack={() => {
          play('back');
          setFull(false);
          setOut(false);
          if (history.state?.tv === 'game') history.back();
        }}
      />
    );
  return (
    <div className="sbody">
      <div className="stg">
        <span
          className="vp"
          id="sVp"
          ref={vp}
          data-vp="s:projetos"
          aria-hidden="true"
          onPointerDown={(e) => {
            swiped.current = false;
            drag.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            const dx = e.clientX - d.x;
            if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
            swiped.current = true;
            set(gi + (dx < 0 ? 1 : -1));
          }}
          onPointerCancel={() => (drag.current = null)}
          onPointerMove={(e) => {
            const h = gameAt(e, e.currentTarget);
            est.ud.hov = h;
            e.currentTarget.style.cursor = h >= 0 ? 'pointer' : '';
          }}
          onPointerLeave={() => (est.ud.hov = -1)}
          onClick={(e) => {
            if (swiped.current) return void (swiped.current = false);
            /* uma capa do lado vem para o centro; a do centro solta o CD e abre os detalhes */
            const h = gameAt(e, e.currentTarget);
            if (h === gi) activate();
            else if (h >= 0) set(h);
          }}
        />
        <div className="gnav">
          <span className="gsel">
            {gi + 1} / {GAMES.length}
          </span>
          <span className="gtap">{L.tapDetails}</span>
          <button className="sr" type="button" onClick={open}>
            {L.view}
          </button>
        </div>
      </div>
      <div className="sc" id="sC">
        <div className="gdet" aria-live="polite" style={style}>
          <h3>{G.n}</h3>
          <div className="gtop">
            <span className="tag">{T.tag}</span>
            <span className="st" data-dev={!G.play || undefined} style={{ '--s': G.sc } as React.CSSProperties}>
              {T.st}
            </span>
          </div>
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
          <Feito L={L} lang={lang} k={G.k} jogo={G.n} />
        </div>
      </div>
    </div>
  );
}

/** As fotos de um bloco: uma, ou duas como cartas na mão (clicar troca a da frente), como na landing da Hollow Page. */
function Fotos({ nomes, alt }: { nomes: string[]; alt: string }) {
  const [frente, setFrente] = useState(0);
  /* só anima depois do primeiro clique */
  const [virou, setVirou] = useState(false);
  const src = (n: string) => `/console/det/${n}.webp`;
  if (nomes.length === 1)
    return (
      <div className={`gfotos${nomes[0] === 't-celular' ? ' alta' : ''}`}>
        <img src={src(nomes[0])} alt={alt} loading="lazy" />
      </div>
    );
  return (
    <button
      type="button"
      className={`gfotos par${virou ? ' virou' : ''}`}
      aria-label={`${alt}, ${frente + 1} / 2`}
      onClick={() => {
        play('move');
        setVirou(true);
        setFrente((f) => 1 - f);
      }}
    >
      {nomes.map((n, i) => (
        <img key={n} className={i === frente ? 'fr' : 'bk'} src={src(n)} alt="" loading="lazy" />
      ))}
    </button>
  );
}

/** Tela do jogo: o disco no topo e tudo sobre o projeto. Clicar no disco inicia o jogo numa aba nova. */
function Detalhes({ L, lang, gi, from, onBack }: { L: Tx; lang: Lang; gi: number; from: ReturnType<typeof discAt>; onBack: () => void }) {
  const G = GAMES[gi], T = L.games[gi];
  const fontes = useFontes(gi);
  const dsc = icon('d:' + gi, 'disco' + gi);
  icon('k:' + gi, 'capa' + gi);
  const [run, setRun] = useState<'' | 'boot' | 'held'>('');
  const timer = useRef(0);
  const disco = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    document.querySelector('#sec .win')?.scrollTo(0, 0);
    const el = disco.current;
    if (!el || !from || RM) return;
    const r = el.getBoundingClientRect();
    const dx = from.x - (r.left + r.width / 2), dy = from.y - (r.top + r.height / 2), k = from.size / r.width;
    dsc.ud.fast = true;
    const a = el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})` }, { transform: 'translate(0,-14px) scale(1.14)', offset: 0.72 }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.45,.05,.25,1)' });
    const t = window.setTimeout(() => (dsc.ud.fast = false), 600);
    return () => {
      a.cancel();
      clearTimeout(t);
    };
  }, [dsc, from]);
  const backRef = useRef(onBack);
  backRef.current = onBack;

  /* cada bloco entra quando a rolagem chega nele */
  const corpo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const blocos = corpo.current?.querySelectorAll('.gsec') ?? [];
    const olho = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('vis');
          olho.unobserve(e.target);
        }),
      { threshold: 0.2 },
    );
    blocos.forEach((b) => olho.observe(b));
    return () => olho.disconnect();
  }, [gi, lang]);

  const stop = () => {
    clearTimeout(timer.current);
    dsc.ud.fast = false;
    setRun('');
  };
  const start = () => {
    if (!G.play) return play('error');
    if (run) return;
    play('boot');
    dsc.ud.fast = true;
    setRun('boot');
    /* curto o bastante para o navegador ainda ligar a nova aba ao clique */
    timer.current = window.setTimeout(
      () => {
        const w = window.open(G.play, '_blank');
        if (!w) return setRun('held');
        w.opener = null;
        w.focus();
        stop();
      },
      RM ? 200 : 2200,
    );
  };

  useEffect(() => {
    /* Esc aqui volta para a estante, não para o menu */
    const kd = (e: KeyboardEvent) => {
      if ((e.key !== 'Escape' && e.key !== 'Backspace') || document.querySelector('.tmod')) return;
      e.preventDefault();
      e.stopPropagation();
      backRef.current();
    };
    addEventListener('keydown', kd, true);
    return () => {
      removeEventListener('keydown', kd, true);
      clearTimeout(timer.current);
      dsc.ud.fast = false;
    };
  }, [dsc]);

  const style = {
    '--c': G.c, '--gbg': G.bg, '--gfg': G.fg, '--s': G.sc,
    '--fp-titulo': `"${fontes.titulo}"`, '--fp-texto': `"${fontes.texto}"`,
  } as React.CSSProperties;
  return (
    <div className={`gfull${run ? ' run' : ''}`} style={style} data-g={gi}>
      {CLIMA[gi] && <Ambiente clima={CLIMA[gi]!} />}
      <button className="btn back" type="button" onClick={onBack}>
        <kbd>Esc</kbd>
        <span>{L.shelfBack}</span>
      </button>
      <div className="gtopo">
        <div className="gpar">
          <span className="vp gcapa" data-vp={'k:' + gi} aria-hidden="true" />
          <button className="gdisco" type="button" ref={disco} onClick={start} aria-label={G.play ? `${L.play} ${G.n}` : `${G.n}: ${L.notYet}`}>
            <span className="vp" data-vp={'d:' + gi} aria-hidden="true" />
          </button>
        </div>
        <p className="gcall" role="status">
          {run === 'boot' ? `${L.booting} ${G.n}. ${L.newTab}` : G.play ? L.tapPlay : L.notYet}
        </p>
        {run === 'boot' && <i className="gload" aria-hidden="true" />}
        {run === 'held' && (
          <p className="gheld">
            {L.blocked}{' '}
            <a className="btn go" href={G.play} target="_blank" rel="noopener" onClick={stop}>
              {L.openG} {G.n}
            </a>
          </p>
        )}
        <header className="gficha">
          <h3>{G.n}</h3>
          <div className="gtop">
            <span className="tag">{T.tag}</span>
            <span className="st" data-dev={!G.play || undefined}>
              {T.st}
            </span>
          </div>
          <p>{T.d}</p>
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
        </header>
        <Feito L={L} lang={lang} k={G.k} jogo={G.n} />
      </div>
      <div className="gcorpo" ref={corpo}>
        {T.more.map(([t, d], k) => (
          <section key={t} className={`gsec${k % 2 ? ' inv' : ''}${G.fotos[k]?.length ? '' : ' so'}`}>
            {!!G.fotos[k]?.length && <Fotos nomes={G.fotos[k]} alt={`${G.n}: ${t.replace(/\*/g, '')}`} />}
            <div className="gtxt">
              {/* a parte entre asteriscos é o destaque, na cor do jogo */}
              <h4>{t.split('*').map((x, i) => (i % 2 ? <em key={i}>{x}</em> : x))}</h4>
              <p>{d}</p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
