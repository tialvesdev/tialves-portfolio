import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { wakeApi } from '../api/client';
import { LANGS, LNAME, ORDER, TX, type Jump, type Lang, type SecId } from './content';
import { S, on, type Scr } from './store';
import { RM } from './three/engine';
import { isMuted, play, setMuted, startSound, type Fx } from './sound';
import { burstAll, powerOn, skipBoot, startStage } from './three/stage';
import { Menu } from './Menu';
import { SectionWindow } from './SectionWindow';
import { PAGINAS } from '../../seo';
import './fontes-locais';
import './console.css';

const N = ORDER.length;
type Modo = 'claro' | 'noite';
const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* modo privado: segue sem guardar */
  }
};
const Q = new URLSearchParams(location.search);
/* endereços próprios: /projetos abre a seção, /en e /de abrem no idioma */
const ROTA = location.pathname.replace(/^\/+|\/+$/g, '');
const ROTA_SEC = (ORDER as string[]).includes(ROTA) ? (ROTA as SecId) : null;
const initLang = (): Lang => {
  const q = (Q.get('lang') ?? ROTA) as Lang, s = read('tialves-lang') as Lang;
  if (LANGS.includes(q)) {
    if (q === ROTA) save('tialves-lang', q);
    return q;
  }
  return LANGS.includes(s) ? s : 'pt';
};
const initModo = (): Modo => {
  const q = Q.get('modo');
  if (q === 'noite' || q === 'claro') return q;
  return read('tialves-modo') === 'noite' ? 'noite' : 'claro';
};

/* cada carregamento da página tem a sua marca no histórico: entradas de antes de recarregar não reabrem nada */
const CARGA = Date.now();
/** O som de cada seção ao abrir: o objeto que a representa no menu. */
const SECFX: Record<SecId, Fx> = { sobre: 'pad', projetos: 'disc', experiencia: 'printer', stack: 'power', contato: 'mail' };
if (history.state?.tv) history.replaceState(null, '');
/* quem chega direto numa seção ganha o menu atrás dela, para o Voltar funcionar */
if (ROTA_SEC) history.replaceState(null, '', '/' + location.search);

const KONAMI = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a';
console.log('%cOlá! Você abriu o console do console.%c\nSe quiser conversar: tialves.dev@gmail.com\nDica: cima cima baixo baixo esquerda direita esquerda direita B A.', 'font:700 18px sans-serif;color:#3d8bff', 'font:13px sans-serif');

export default function ConsoleApp() {
  useEffect(() => {
    let seq: string[] = [];
    const kd = (e: KeyboardEvent) => {
      seq = [...seq, e.key.toLowerCase()].slice(-10);
      if (seq.join(' ') === KONAMI && S.scr === 'menu') burstAll();
    };
    addEventListener('keydown', kd);
    return () => removeEventListener('keydown', kd);
  }, []);
  const [lang, setLang] = useState<Lang>(initLang);
  const [modo, setModo] = useState<Modo>(initModo);
  const [scr, setScr] = useState<Scr>('boot');
  const [sel, setSel] = useState(0);
  const [cur, setCur] = useState<SecId | null>(null);
  const [jump, setJump] = useState<Jump | null>(null);
  const [nonce, setNonce] = useState(0);
  const [mudo, setMudo] = useState(isMuted);
  const [crt, setCrt] = useState(() => read('tialves-crt') !== 'off');
  useEffect(startSound, []);
  useEffect(() => {
    const img = document.getElementById('impresso') as HTMLImageElement | null;
    const carregar = () => img && img.src !== location.origin + img.dataset.src && (img.src = img.dataset.src!);
    /* depois que o resto já carregou, para o Ctrl+P encontrar a imagem pronta */
    const t = window.setTimeout(carregar, 7000);
    addEventListener('beforeprint', carregar);
    return () => {
      clearTimeout(t);
      removeEventListener('beforeprint', carregar);
    };
  }, []);
  /* aviso curto (envio da carta): continua na tela depois que a seção fecha */
  const [aviso, setAviso] = useState('');
  useEffect(() => on('aviso', setAviso), []);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(''), 6000);
    return () => clearTimeout(t);
  }, [aviso]);
  const bg = useRef<HTMLCanvasElement>(null), top = useRef<HTMLCanvasElement>(null), nb = useRef<HTMLButtonElement>(null);
  const L = TX[lang];

  const root = document.documentElement;
  root.dataset.modo = modo;
  root.dataset.crt = crt ? 'on' : 'off';
  root.style.setProperty('color-scheme', modo === 'noite' ? 'dark' : 'light', 'important');
  useEffect(() => {
    root.lang = lang === 'pt' ? 'pt-BR' : lang;
  }, [lang, root]);
  useEffect(() => {
    const inicio = PAGINAS.find((p) => p.rota === (lang === 'pt' ? '' : lang))!;
    document.title = cur ? `${L.s[cur][0]}, Tiago Alves` : inicio.titulo;
  }, [cur, L, lang]);
  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', modo === 'noite' ? '#101216' : '#e9eef6');
  }, [modo]);

  const goTo = useCallback((i: number, quiet?: boolean) => {
    let d = (((i - S.sel) % N) + N) % N;
    if (d > N / 2) d -= N;
    if (d && !quiet) play('move');
    S.selAbs += d;
    S.sel = ((i % N) + N) % N;
    setSel(S.sel);
  }, []);
  const openSec = useCallback(
    (id: SecId, j?: Jump, fromHistory?: boolean) => {
      /* cada seção entra no histórico, para o Voltar do navegador fechar a seção em vez de sair do site */
      if (!fromHistory) history[S.scr === 'sec' ? 'replaceState' : 'pushState']({ tv: 'sec', id, n: CARGA }, '', '/' + id + location.search);
      const i = ORDER.indexOf(id);
      if (i !== S.sel) goTo(i, true);
      play(SECFX[id]);
      S.cur = id;
      S.scr = 'sec';
      S.openT = performance.now();
      S.mailFlag = false;
      setCur(id);
      setJump(j ?? null);
      setNonce((n) => n + 1);
      setScr('sec');
    },
    [goTo],
  );
  const close = useCallback(() => {
    play('back');
    S.scr = 'menu';
    S.cur = null;
    S.mailFlag = false;
    setScr('menu');
    setCur(null);
  }, []);
  const back = useCallback(() => {
    close();
    if (history.state?.tv) history.back();
  }, [close]);
  useEffect(() => {
    const pop = (e: PopStateEvent) => {
      if (!e.state?.tv || (e.state.tv === 'sec' && e.state.n !== CARGA)) {
        if (S.scr === 'sec') close();
      } else if (S.scr === 'menu') openSec(e.state.id, undefined, true);
    };
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, [close, openSec]);
  /* as abas do menu só aparecem para quem navega com Tab */
  useEffect(() => {
    const kd = (e: KeyboardEvent) => e.key === 'Tab' && (document.documentElement.dataset.tab = '1');
    const pd = () => delete document.documentElement.dataset.tab;
    addEventListener('keydown', kd);
    addEventListener('pointerdown', pd);
    return () => {
      removeEventListener('keydown', kd);
      removeEventListener('pointerdown', pd);
    };
  }, []);

  /* a cena 3D liga uma vez; ela avisa quando o boot acaba e quando um objeto do anel é clicado */
  useEffect(() => {
    startStage(bg.current!, top.current!, RM);
    const offs = [
      on('bootDone', () => {
        if (S.scr !== 'boot') return;
        S.scr = 'menu';
        setScr('menu');
        const qa = (Q.get('abrir') as SecId) ?? ROTA_SEC;
        if (ORDER.includes(qa)) openSec(qa);
      }),
      /* um objeto do lado primeiro vem para a frente; só o da frente abre */
      on('open', (i) => (i === S.sel ? openSec(ORDER[i]) : goTo(i))),
      on('step', (d) => goTo(S.sel + d)),
    ];
    wakeApi();
    return () => offs.forEach((f) => f());
  }, [goTo, openSec]);

  /* troca de tema: o novo tema se abre num círculo a partir do botão */
  const flip = () => {
    play('theme');
    const nx: Modo = modo === 'noite' ? 'claro' : 'noite';
    const apply = () => {
      save('tialves-modo', nx);
      root.dataset.modo = nx;
      flushSync(() => setModo(nx));
    };
    const d = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (RM || !d.startViewTransition || !nb.current) return apply();
    const r = nb.current.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    d.startViewTransition(apply)
      .ready.then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => undefined);
  };
  const nextLang = () => {
    const nx = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
    save('tialves-lang', nx);
    setLang(nx);
  };

  /* teclado e roda do mouse no nível do console; cada seção cuida das próprias setas */
  const flipRef = useRef(flip);
  flipRef.current = flip;
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (S.scr === 'boot') {
        if (S.wait) powerOn();
        else skipBoot();
        return;
      }
      const k = e.key, t = e.target as HTMLElement, typing = /input|textarea/i.test(t.tagName), btn = t.closest?.('button,a');
      if ((k === 'n' || k === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
        e.preventDefault();
        flipRef.current();
        return;
      }
      if (S.scr === 'menu') {
        if (k === 'ArrowRight' || k === 'ArrowDown') {
          e.preventDefault();
          goTo(S.sel + 1);
        } else if (k === 'ArrowLeft' || k === 'ArrowUp') {
          e.preventDefault();
          goTo(S.sel - 1);
        } else if (k === 'Enter' && !btn) {
          e.preventDefault();
          openSec(ORDER[S.sel]);
        }
        return;
      }
      if (k === 'Escape' || (k === 'Backspace' && !btn && !typing)) {
        e.preventDefault();
        back();
      }
    };
    let acc = 0, lock = 0;
    const wh = (e: WheelEvent) => {
      if (S.scr !== 'menu') return;
      const now = performance.now();
      acc += e.deltaY || e.deltaX;
      if (now < lock) return;
      if (Math.abs(acc) > 40) {
        goTo(S.sel + (acc > 0 ? 1 : -1));
        acc = 0;
        lock = now + 300;
      }
    };
    const pd = () => {
      if (S.scr === 'boot') {
        if (S.wait) powerOn();
        else skipBoot();
      }
    };
    addEventListener('keydown', kd);
    addEventListener('wheel', wh, { passive: true });
    addEventListener('pointerdown', pd);
    return () => {
      removeEventListener('keydown', kd);
      removeEventListener('wheel', wh);
      removeEventListener('pointerdown', pd);
    };
  }, [goTo, openSec, back]);

  return (
    <>
      <div id="blk" />
      <canvas className="full" id="cvBg" ref={bg} aria-hidden="true" />
      <div className={scr === 'boot' ? 'tg hid' : 'tg'}>
        <button
          className="mbtn"
          type="button"
          onClick={() => {
            setMuted(!mudo);
            setMudo(!mudo);
          }}
          aria-pressed={mudo}
          aria-label={mudo ? L.soundOn : L.soundOff}
          title={mudo ? L.soundOn : L.soundOff}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
            <path d={mudo ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'} />
          </svg>
        </button>
        <button
          className="mbtn"
          type="button"
          onClick={() => {
            save('tialves-crt', crt ? 'off' : 'on');
            setCrt(!crt);
          }}
          aria-pressed={!crt}
          aria-label={crt ? L.crtOff : L.crtOn}
          title={crt ? L.crtOff : L.crtOn}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="12.5" rx="3.5" />
            <path d={crt ? 'M7 9h10M7 12h10M7 15h6' : 'M8 21h8M12 17.5V21'} />
            {!crt && <path d="M3.5 3.5l17 17" />}
          </svg>
        </button>
        <button className="mbtn lg" type="button" onClick={nextLang} aria-label={`${L.lang}: ${LNAME[lang]}`}>
          <span>{lang.toUpperCase()}</span>
        </button>
        <button className="mbtn" type="button" ref={nb} onClick={flip} aria-pressed={modo === 'noite'} aria-label={modo === 'noite' ? L.day : L.night}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <g className="sun">
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
            </g>
            <path className="moon" d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z" />
          </svg>
        </button>
      </div>
      <div className="bootTool" id="bootTool" aria-hidden="true" />
      <div className="bootTxt" id="bootTxt" aria-hidden="true">
        <h1>Tiago Alves</h1>
        <p className="lbl">{L.role}</p>
      </div>
      {scr === 'boot' && (
        <button type="button" className="playBtn" id="playBtn" aria-label={L.power} onClick={() => S.wait && powerOn()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.2v13.6L19 12z" />
          </svg>
        </button>
      )}
      {scr === 'boot' && <p className="skip lbl" id="skipLbl" data-p={L.power} data-s={L.skip}>
          {L.power}
        </p>}
      {scr === 'menu' && <Menu L={L} sel={sel} onPick={(i) => (i === S.sel ? openSec(ORDER[i]) : goTo(i))} />}
      {scr === 'sec' && cur && <SectionWindow key={nonce} id={cur} L={L} lang={lang} jump={jump} back={back} openSec={openSec} />}
      <p className="aviso" role="status">
        {aviso}
      </p>
      <canvas className="full" id="cvTop" ref={top} aria-hidden="true" />
      <div className="crt" aria-hidden="true" />
    </>
  );
}
