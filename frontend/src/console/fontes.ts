/* A tela de cada projeto usa as fontes do próprio projeto. Elas são lidas do site publicado na hora
   (pelo atalho /fonte/..., ver vite.config.ts e vercel.json): se o projeto trocar de fonte, aqui troca junto. */
import { useEffect, useState } from 'react';

export type Fontes = { titulo: string; texto: string };

/** Na ordem de GAMES. `padrao` vale enquanto o site não responde, ou se o projeto não está no ar.
    `antiga`: o que o site publicado ainda mostra antes de uma reestilização; enquanto for isso, vale o `padrao`. */
const PROJETOS: { padrao: Fontes; antiga?: Fontes; site?: string; titulo?: string; texto?: string }[] = [
  {
    padrao: { titulo: 'Alegreya Sans SC', texto: 'Alegreya Sans' },
    antiga: { titulo: 'Cinzel', texto: 'Fira Sans' },
    site: '/fonte/thurisan', titulo: '--f-title', texto: '--f-ui',
  },
  { padrao: { titulo: 'Cinzel', texto: 'Poppins' }, site: '/fonte/hollow', titulo: '--f-titulo', texto: '--f-texto' },
  { padrao: { titulo: 'Cinzel', texto: 'Alegreya Sans' } },
];

/** A primeira família da variável, só se for um nome simples de fonte. */
const familia = (css: string, nome: string) => {
  const v = new RegExp(nome + '\\s*:\\s*([^;}]+)').exec(css)?.[1].split(',')[0].replace(/["']/g, '').trim();
  return v && /^[A-Z][A-Za-z0-9 ]{1,40}$/.test(v) ? v : undefined;
};

const pedidas = new Set<string>();
/** Pede a fonte ao Google Fonts pelo nome; sem os pesos 400 e 700, pede a que houver. */
function carregar(nome: string, pesos = ':wght@400;700') {
  if (pedidas.has(nome + pesos)) return;
  pedidas.add(nome + pesos);
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${nome.replace(/ /g, '+')}${pesos}&display=swap`;
  if (pesos) l.onerror = () => carregar(nome, '');
  document.head.appendChild(l);
}

const lidas = new Map<number, Promise<Partial<Fontes>>>();
async function ler(i: number): Promise<Partial<Fontes>> {
  const p = PROJETOS[i];
  if (!p.site) return {};
  const pega = async (caminho: string) => {
    const r = await fetch(p.site + caminho);
    return r.ok ? r.text() : '';
  };
  let css = await pega('/');
  /* a variável pode estar na própria página ou na folha de estilo dela */
  if (!familia(css, p.titulo!)) {
    const folhas = [...css.matchAll(/<link[^>]+href="(\/[^"]+\.css)"/g)].map((m) => m[1]);
    css = (await Promise.all(folhas.map(pega))).join('\n');
  }
  let titulo = familia(css, p.titulo!), texto = familia(css, p.texto!);
  if (titulo === p.antiga?.titulo) titulo = undefined;
  if (texto === p.antiga?.texto) texto = undefined;
  return { ...(titulo && { titulo }), ...(texto && { texto }) };
}

export function useFontes(i: number): Fontes {
  const [f, setF] = useState(PROJETOS[i].padrao);
  useEffect(() => {
    let vivo = true;
    setF(PROJETOS[i].padrao);
    if (!lidas.has(i)) lidas.set(i, ler(i).catch(() => ({})));
    void lidas.get(i)!.then((x) => vivo && setF({ ...PROJETOS[i].padrao, ...x }));
    return () => {
      vivo = false;
    };
  }, [i]);
  useEffect(() => {
    carregar(f.titulo);
    carregar(f.texto);
  }, [f]);
  return f;
}
