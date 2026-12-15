import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { ContactError, sendContact } from '../../api/client';
import { CONTATO } from '../content';
import type { SecProps } from '../SectionWindow';
import { S, emit } from '../store';
import { RM } from '../three/engine';
import { getIcon, icon } from '../three/stage';
import { play } from '../sound';

const ICO = {
  ext: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 16 16 8M10 8h6v6" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.8 6.6 12 13l8.2-6.4" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="fill">
      <path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.2-1.2-3.2-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.4-1.1-4.4-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.7 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.6 0 3.7-2.3 4.5-4.4 4.7.3.3.6.9.6 1.8v2.6c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="fill">
      <path d="M4.5 3h15A1.5 1.5 0 0 1 21 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3zm2.3 6.8v7.7h2.5V9.8H6.8zm1.3-4a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9zm3 4v7.7h2.4v-4c0-1.1.3-2.1 1.6-2.1s1.4 1.2 1.4 2.2v3.9h2.5v-4.4c0-2.2-.5-3.8-3-3.8-1.2 0-2 .6-2.4 1.3V9.8h-2.5z" />
    </svg>
  ),
};

/* selo: a logo de três faces do boot sobre o céu do console */
const LOGO: [string, string][] = [
  ['32,17 14,50 32,40', '#3d8bff'],
  ['32,17 32,40 50,50', '#1f5fd0'],
  ['14,50 50,50 32,40', '#9cc2ff'],
];
function Stamp() {
  const holes = [
    ...Array.from({ length: 10 }, (_, i) => [i * 7 + 0.5, 0]),
    ...Array.from({ length: 10 }, (_, i) => [i * 7 + 0.5, 76]),
    ...Array.from({ length: 11 }, (_, i) => [0, i * 7 + 3]),
    ...Array.from({ length: 11 }, (_, i) => [64, i * 7 + 3]),
  ];
  return (
    <svg className="stamp" viewBox="0 0 64 76" aria-hidden="true">
      <defs>
        <mask id="pic">
          <rect width="64" height="76" fill="#fff" />
          {holes.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.3" />
          ))}
        </mask>
        <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9cc6ff" />
          <stop offset="1" stopColor="#f4f7fb" />
        </linearGradient>
      </defs>
      <g mask="url(#pic)">
        <rect width="64" height="76" fill="#e6eaf1" />
        <rect x="6" y="6" width="52" height="64" fill="url(#ceu)" />
        <ellipse cx="32" cy="55" rx="20" ry="2.2" fill="#141a26" opacity=".14" />
        {LOGO.map(([pts, col]) => (
          <polygon key={pts} points={pts} fill={col} stroke="#0d0f14" strokeWidth=".9" strokeLinejoin="round" />
        ))}
        <rect x="6" y="60" width="52" height="10" fill="#141a26" />
        <text x="32" y="68.4" textAnchor="middle" fontFamily="Teko,sans-serif" fontWeight="600" fontSize="8.4" fill="#fff" letterSpacing=".8">
          BRASIL 2026
        </text>
      </g>
    </svg>
  );
}

const DRAFT = 'tialves-carta';
/* os mesmos limites valem na API (ContactRequest.java) */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
const FIELDS = ['name', 'email', 'message'] as const;
type Field = (typeof FIELDS)[number];
const ERR = { name: 'errName', email: 'errMail', message: 'errMsg' } as const;
const valid: Record<Field, (v: string) => boolean> = {
  name: (v) => v.length >= 2 && v.length <= 80,
  email: (v) => v.length <= 120 && EMAIL.test(v),
  message: (v) => v.length >= 10 && v.length <= 2000,
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
function mailClean() {
  document.querySelectorAll('#mbV,.envl').forEach((n) => n.remove());
  S.mailFlag = false;
  const caixa = getIcon('s:contato');
  if (caixa) caixa.ud.t0 = null;
}
/** A carta dobra, entra no envelope, voa até a caixa e a bandeira abaixa. */
async function postAnim(f: HTMLFormElement, name: string) {
  const sig = f.querySelector<HTMLElement>('.assina')!;
  sig.textContent = name;
  f.classList.add('colada');
  if (RM) {
    f.classList.add('sent', 'assinada');
    await wait(1200);
    return;
  }
  play('paper');
  await wait(450);
  f.classList.add('sent');
  play('paper');
  await wait(450);
  f.classList.add('assinada');
  await wait(1500);
  const stg = f.closest('.stg') as HTMLElement;
  const Sb = stg.getBoundingClientRect(), R = f.getBoundingClientRect();
  [...f.children].forEach((c) => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }));
  await f.animate([{ transform: 'none' }, { transform: 'perspective(1100px) rotateX(58deg) scale(.72,.55)', offset: 0.5 }, { transform: 'scale(.42,.26)' }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' }).finished;
  f.style.visibility = 'hidden';
  const env = document.createElement('div');
  env.className = 'envl';
  env.setAttribute('aria-hidden', 'true');
  env.innerHTML = '<i class="eb"></i><i class="ep"></i><i class="ef"></i><i class="efl"></i>';
  const cx = R.left - Sb.left + R.width / 2, cy = R.top - Sb.top + R.height / 2;
  env.style.left = cx - 150 + 'px';
  env.style.top = cy - 90 + 'px';
  stg.appendChild(env);
  env.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'both' });
  await env.querySelector('.ep')!.animate([{ transform: 'translateY(-78px)' }, { transform: 'none' }], { duration: 450, easing: 'ease-in', fill: 'both' }).finished;
  const fl = env.querySelector<HTMLElement>('.efl')!;
  fl.style.zIndex = '4';
  await fl.animate([{ transform: 'rotateX(180deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out', fill: 'both' }).finished;
  await wait(150);
  /* primeiro a carta some, só depois vem a caixa: o 3D é desenhado por cima de tudo e os dois não podem se cruzar */
  await env.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px) scale(.35)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }).finished;
  env.remove();
  /* daqui em diante é em 3D: a portinha abre, a carta entra e a bandeira sobe */
  const mb = document.createElement('span');
  mb.id = 'mbV';
  mb.className = 'vp mbv';
  mb.dataset.vp = 's:contato';
  mb.setAttribute('aria-hidden', 'true');
  stg.appendChild(mb);
  getIcon('s:contato')!.ud.t0 = performance.now();
  mb.animate([{ transform: 'translateY(40px) scale(.2)' }, { transform: 'scale(1.05)', offset: 0.7 }, { transform: 'none' }], { duration: 450, easing: 'ease-out', fill: 'both' });
  await wait(1500);
  play('slot');
  await wait(800);
  S.mailFlag = true;
  play('mail');
  await wait(1100);
}

/** A folha cresce junto com o texto, de linha em linha. */
function crescer(t: HTMLTextAreaElement) {
  if (t.scrollHeight > t.clientHeight) t.style.height = Math.ceil(t.scrollHeight / 32) * 32 + 'px';
}

/** Contato: os canais no painel e a carta no palco. A carta vai pela API do portfólio (Resend). */
export function Contato({ L, lang, back }: SecProps) {
  icon('s:contato', 'correio');
  const f = useRef<HTMLFormElement>(null);
  const [st, setSt] = useState<{ k: '' | 'erro'; t: string }>({ k: '', t: '' });
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<Field[]>([]);
  const [cp, setCp] = useState(L.copy);
  const alive = useRef(true);

  useEffect(() => {
    setCp(L.copy);
  }, [L]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      mailClean();
    };
  }, []);

  /* o rascunho fica guardado nesta aba: sair da seção não apaga o que foi digitado */
  useEffect(() => {
    const el = f.current;
    if (!el) return;
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) || '{}') as Record<string, string>;
      Object.entries(d).forEach(([k, v]) => {
        const field = el.elements.namedItem(k) as HTMLInputElement | null;
        if (field) field.value = v;
        if (field instanceof HTMLTextAreaElement) crescer(field);
      });
    } catch {
      /* sem armazenamento */
    }
  }, []);
  const keep = (e: FormEvent<HTMLFormElement>) => {
    /* o aviso some assim que o campo fica certo */
    const t = e.target as HTMLInputElement, k = t.name as Field;
    if (bad.includes(k) && valid[k](t.value.trim())) setBad((b) => b.filter((x) => x !== k));
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(new FormData(f.current!))));
    } catch {
      /* sem armazenamento */
    }
  };

  const restore = () => {
    const el = f.current;
    mailClean();
    if (!el) return;
    el.style.cssText = '';
    el.classList.remove('colada', 'sent', 'assinada');
    /* pelo documento: a busca pelo próprio elemento deixava passar as animações já terminadas,
       e a carta continuava encolhida depois de um envio recusado */
    document.getAnimations().forEach((a) => {
      const alvo = (a.effect as KeyframeEffect | null)?.target;
      if (alvo && el.contains(alvo)) a.cancel();
    });
  };
  const copy = () => {
    (navigator.clipboard ? navigator.clipboard.writeText(CONTATO.email) : Promise.reject())
      .then(() => {
        setCp(L.copied);
        setTimeout(() => setCp(L.copy), 1600);
      })
      .catch(() => setCp(L.copyFail));
  };
  const aviso = (k: Field) =>
    bad.includes(k) && (
      <small className="ferr" id={'err-' + k}>
        {L[ERR[k]]}
      </small>
    );
  const marca = (k: Field) => ({ 'aria-invalid': bad.includes(k) || undefined, 'aria-describedby': bad.includes(k) ? 'err-' + k : undefined });
  const marcar = (errados: Field[]) => {
    setBad(errados);
    (f.current!.elements.namedItem(errados[0]) as HTMLElement).focus();
    play('error');
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = f.current!;
    if (busy) return;
    const d = Object.fromEntries(new FormData(el)) as Record<string, string>;
    const msg = { name: d.name.trim(), email: d.email.trim(), message: d.message.trim(), website: d.website };
    const errados = FIELDS.filter((k) => !valid[k](msg[k]));
    if (errados.length) {
      setSt({ k: '', t: '' });
      return marcar(errados);
    }
    setBad([]);
    play('send');
    setSt({ k: '', t: '' });
    setBusy(true);
    const send = sendContact(msg);
    send.catch(() => undefined);
    await postAnim(el, d.name.trim());
    emit('aviso', L.sending);
    try {
      await send;
    } catch (err) {
      emit('aviso', alive.current ? '' : L.fail);
      if (!alive.current) return;
      setBusy(false);
      restore();
      /* se a API recusou um campo, o aviso vai para ele */
      const recusados = err instanceof ContactError ? FIELDS.filter((k) => k in err.fieldErrors) : [];
      if (recusados.length) return marcar(recusados);
      play('error');
      setSt({ k: 'erro', t: err instanceof ContactError && err.status === 429 ? L.limit : L.fail });
      return;
    }
    try {
      sessionStorage.removeItem(DRAFT);
    } catch {
      /* sem armazenamento */
    }
    emit('aviso', L.sentMsg);
    /* quem saiu da seção no meio do envio não é puxado de volta */
    if (!alive.current) return;
    play('sent');
    setTimeout(() => alive.current && back(), 450);
  };

  const date = new Date().toLocaleDateString(lang === 'pt' ? 'pt-BR' : lang);
  return (
    <div className="sbody">
      <div className="stg">
        <div className="smain" id="sMain">
          <form className="carta" ref={f} noValidate onSubmit={submit} onInput={keep}>
            <div className="cab">
              <div>
                <span className="lbl">{L.to}</span>
                <b>Tiago Alves</b>
              </div>
              <div className="sl">
                <Stamp />
                <svg className="ondas" viewBox="0 0 90 40" aria-hidden="true">
                  <path d="M0 8q7.5-6 15 0t15 0 15 0 15 0 15 0 15 0M0 20q7.5-6 15 0t15 0 15 0 15 0 15 0 15 0M0 32q7.5-6 15 0t15 0 15 0 15 0 15 0 15 0" />
                </svg>
                <span className="carimbo" aria-hidden="true">
                  <b>{L.posted}</b>
                  <i>{date}</i>
                </span>
              </div>
            </div>
            <div className="duo">
              <div className="campo">
                <label>
                  {L.name}
                  <input name="name" autoComplete="name" minLength={2} maxLength={80} required {...marca('name')} />
                </label>
                {aviso('name')}
              </div>
              <div className="campo">
                <label>
                  {L.email}
                  <input name="email" type="email" autoComplete="email" maxLength={120} required {...marca('email')} />
                </label>
                {aviso('email')}
              </div>
            </div>
            <div className="campo">
              <label>
                {L.msg}
                <textarea name="message" rows={6} minLength={10} maxLength={2000} required {...marca('message')} onInput={(ev) => crescer(ev.currentTarget)} />
              </label>
              {aviso('message')}
            </div>
            {/* isca para robôs: fora da tela e fora do Tab, uma pessoa nunca preenche */}
            <input className="isca" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="priv">{L.privacy}</p>
            <div className="env">
              <button className="btn go" type="submit">
                {L.send}
              </button>
              <p className="fst" role="status" data-k={st.k}>
                {st.t}
              </p>
              <span className="assina" aria-hidden="true" />
            </div>
          </form>
        </div>
      </div>
      <div className="sc" id="sC">
        <p className="lead">{L.contact}</p>
        <a className="btn vcf" href="/console/tiago-alves.vcf" download="Tiago-Alves.vcf">
          {L.vcard}
        </a>
        <ul className="canais">
          <li style={{ '--k': '#d92b25' } as CSSProperties}>
            <span className="ic">{ICO.mail}</span>
            <span className="lbl">E-mail</span>
            <a href={`mailto:${CONTATO.email}`}>{CONTATO.email}</a>
            <button className="btn cp" type="button" onClick={copy}>
              {cp}
            </button>
          </li>
          <li style={{ '--k': '#141a26' } as CSSProperties}>
            <span className="ic">{ICO.github}</span>
            <span className="lbl">GitHub</span>
            <a href={CONTATO.github} target="_blank" rel="noopener">
              @tialvesdev
            </a>
            <a className="ext" href={CONTATO.github} target="_blank" rel="noopener" aria-label="GitHub">
              {ICO.ext}
            </a>
          </li>
          <li style={{ '--k': '#0a66c2' } as CSSProperties}>
            <span className="ic">{ICO.linkedin}</span>
            <span className="lbl">LinkedIn</span>
            <a href={CONTATO.linkedin} target="_blank" rel="noopener">
              in/ti-alves
            </a>
            <a className="ext" href={CONTATO.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
              {ICO.ext}
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
