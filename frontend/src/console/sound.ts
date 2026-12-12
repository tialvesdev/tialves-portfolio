/**
 * Som do console: música de menu e efeitos, tudo sintetizado com Web Audio (sem arquivos).
 * O navegador só libera áudio depois de um gesto, então a música começa no primeiro clique ou tecla.
 */
const KEY = 'tialves-som';
const MUSIC = 0.65, SFX = 0.7;

let ctx: AudioContext | null = null;
let master: GainNode, music: GainNode, sfx: GainNode, echo: GainNode;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
})();
let timer = 0, step = 0, nextAt = 0, lastFx = 0;

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

type Note = { at: number; midi: number; dur: number; vol: number; type?: OscillatorType; attack?: number; out?: AudioNode; to?: number; detune?: number };
function note({ at, midi, dur, vol, type = 'sine', attack = 0.008, out = sfx, to, detune = 0 }: Note) {
  const c = ctx!, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz(midi), at);
  if (to !== undefined) o.frequency.exponentialRampToValueAtTime(hz(to), at + dur);
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.05);
}

/* ---------- música: oito compassos calmos, no clima de menu de console ---------- */
const BPM = 84, EIGHTH = 60 / BPM / 2;
/* [baixo, acorde] por compasso */
const BARS: [number, number[]][] = [
  [41, [57, 60, 64, 69]], // Fá maj7
  [40, [55, 59, 62, 67]], // Mi m7
  [38, [53, 57, 60, 65]], // Ré m7
  [36, [55, 59, 64, 67]], // Dó maj7
  [41, [57, 60, 64, 69]],
  [43, [55, 59, 62, 64]], // Sol 6
  [45, [57, 60, 64, 67]], // Lá m7
  [43, [55, 60, 62, 67]], // Sol sus4
];
/* melodia: posição em colcheias dentro das 64 do ciclo, nota, duração em colcheias */
const TUNE: Record<number, [number, number]> = {
  0: [76, 3], 3: [79, 3], 6: [81, 4], 12: [74, 4], 16: [77, 3], 19: [76, 2], 22: [72, 6],
  32: [81, 3], 35: [84, 3], 38: [83, 4], 44: [79, 4], 48: [76, 6], 56: [74, 3], 59: [79, 5],
};
/* ordem das notas do acorde no arpejo */
const ARP = [0, 2, 1, 3, 2, 3, 1, 2];

function playStep(i: number, at: number) {
  const bar = Math.floor(i / 8), beat = i % 8, [bass, chord] = BARS[bar];
  if (beat === 0) {
    chord.forEach((n) =>
      [-6, 6].forEach((d) => note({ at, midi: n, dur: EIGHTH * 9, vol: 0.026, type: 'triangle', attack: 0.7, out: music, detune: d })),
    );
  }
  if (beat === 0 || beat === 5) note({ at, midi: bass, dur: EIGHTH * (beat ? 2.5 : 4.5), vol: 0.2, attack: 0.03, out: music });
  note({ at, midi: chord[ARP[beat]] + 12, dur: 0.32, vol: beat % 2 ? 0.028 : 0.045, out: echo });
  const m = TUNE[i];
  if (m) {
    note({ at, midi: m[0], dur: EIGHTH * m[1] + 0.35, vol: 0.085, attack: 0.02, out: echo });
    note({ at, midi: m[0] + 12, dur: 0.5, vol: 0.016, out: echo });
  }
}
function pump() {
  if (!ctx || ctx.state !== 'running') return;
  /* depois de uma pausa longa, recomeça daqui em vez de despejar as notas atrasadas */
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.35) {
    playStep(step, nextAt);
    step = (step + 1) % (BARS.length * 8);
    nextAt += EIGHTH;
  }
}

function build() {
  ctx = new AudioContext();
  const comp = ctx.createDynamicsCompressor();
  comp.connect(ctx.destination);
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(comp);
  music = ctx.createGain();
  music.gain.setValueAtTime(0.0001, ctx.currentTime);
  music.gain.exponentialRampToValueAtTime(MUSIC, ctx.currentTime + 2.5);
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 2600;
  music.connect(soft).connect(master);
  sfx = ctx.createGain();
  sfx.gain.value = SFX;
  sfx.connect(master);
  /* eco do arpejo e da melodia */
  echo = ctx.createGain();
  const delay = ctx.createDelay(1), back = ctx.createGain();
  delay.delayTime.value = EIGHTH * 3;
  back.gain.value = 0.34;
  echo.connect(music);
  echo.connect(delay);
  delay.connect(back).connect(delay);
  delay.connect(music);
  timer = window.setInterval(pump, 90);
}

export type Fx = 'click' | 'move' | 'open' | 'back' | 'theme' | 'send' | 'sent' | 'error' | 'jump' | 'hit' | 'boot';
const FX: Record<Fx, (t: number) => void> = {
  click: (t) => note({ at: t, midi: 84, to: 79, dur: 0.07, vol: 0.22, type: 'triangle' }),
  move: (t) => {
    note({ at: t, midi: 76, dur: 0.09, vol: 0.2, type: 'triangle' });
    note({ at: t + 0.035, midi: 83, dur: 0.1, vol: 0.11 });
  },
  open: (t) => [72, 79, 84].forEach((n, i) => note({ at: t + i * 0.055, midi: n, dur: 0.28, vol: 0.2, type: 'triangle' })),
  back: (t) => [79, 72, 67].forEach((n, i) => note({ at: t + i * 0.055, midi: n, dur: 0.18, vol: 0.18, type: 'triangle' })),
  theme: (t) => [72, 76, 79, 83, 88].forEach((n, i) => note({ at: t + i * 0.06, midi: n, dur: 0.45, vol: 0.1 })),
  send: (t) => note({ at: t, midi: 55, to: 84, dur: 0.6, vol: 0.14, attack: 0.15 }),
  sent: (t) => {
    note({ at: t, midi: 84, dur: 0.4, vol: 0.2 });
    note({ at: t + 0.13, midi: 91, dur: 0.7, vol: 0.18 });
  },
  error: (t) => [0, 0.13].forEach((d) => note({ at: t + d, midi: 50, dur: 0.11, vol: 0.14, type: 'square' })),
  jump: (t) => note({ at: t, midi: 64, to: 79, dur: 0.14, vol: 0.1, type: 'square' }),
  boot: (t) => {
    [60, 67, 72, 76, 79, 84].forEach((n, i) => note({ at: t + i * 0.11, midi: n, dur: 0.7, vol: 0.14, type: 'triangle' }));
    note({ at: t, midi: 36, to: 60, dur: 1.4, vol: 0.2, attack: 0.5 });
  },
  hit: (t) => note({ at: t, midi: 60, to: 36, dur: 0.38, vol: 0.14, type: 'square' }),
};

export function play(fx: Fx) {
  lastFx = performance.now();
  if (!ctx || muted) return;
  FX[fx](ctx.currentTime + 0.005);
}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(KEY, m ? 'off' : 'on');
  } catch {
    /* modo privado: segue sem guardar */
  }
  if (!ctx) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
}

/** Liga os ouvintes globais; devolve a função que desliga tudo. */
export function startSound() {
  const unlock = () => {
    if (!ctx) build();
    if (ctx!.state === 'suspended' && !document.hidden) void ctx!.resume();
  };
  const hidden = () => {
    if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume());
  };
  /* todo botão ou link sem som próprio faz o clique padrão */
  const click = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest?.('button,a') && performance.now() - lastFx > 40) play('click');
  };
  const gestures = ['pointerdown', 'keydown', 'touchend'] as const;
  gestures.forEach((g) => addEventListener(g, unlock, true));
  addEventListener('click', click);
  document.addEventListener('visibilitychange', hidden);
  return () => {
    gestures.forEach((g) => removeEventListener(g, unlock, true));
    removeEventListener('click', click);
    document.removeEventListener('visibilitychange', hidden);
    clearInterval(timer);
    void ctx?.close();
    ctx = null;
  };
}
