import type { SecId } from './content';

export type Scr = 'boot' | 'menu' | 'sec';

/** Estado que a cena 3D lê a cada quadro. O React escreve aqui junto com o próprio estado. */
export const S = {
  scr: 'boot' as Scr,
  sel: 0,
  selAbs: 0,
  cur: null as SecId | null,
  openT: 0,
  mailFlag: false,
  T0: 0,
  /** A abertura espera o primeiro gesto, que é o que libera o áudio no navegador. */
  wait: false,
};

type Events = { bootDone: []; open: [number]; step: [number]; aviso: [string] };
type Fn<K extends keyof Events> = (...a: Events[K]) => void;
const subs: { [K in keyof Events]: Set<Fn<K>> } = { bootDone: new Set(), open: new Set(), step: new Set(), aviso: new Set() };

export function on<K extends keyof Events>(ev: K, fn: Fn<K>) {
  subs[ev].add(fn);
  return () => {
    subs[ev].delete(fn);
  };
}
export function emit<K extends keyof Events>(ev: K, ...a: Events[K]) {
  subs[ev].forEach((fn) => fn(...a));
}
