/**
 * Som do console: música de menu e efeitos, tudo sintetizado com Web Audio (sem arquivos).
 * O navegador só libera áudio depois de um gesto, então a música começa no primeiro clique ou tecla.
 */
const KEY = 'tialves-som';
const MUSIC = 0.32, SFX = 0.7;

let ctx: AudioContext | null = null;
let master: GainNode, music: GainNode, sfx: GainNode, echo: GainNode;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
})();
let timer = 0, step = 0, nextAt = 0, lastFx = 0, musicWanted = false;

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
const BPM = 66, EIGHTH = 60 / BPM / 2;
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
      [-6, 6].forEach((d) => note({ at, midi: n, dur: EIGHTH * 10, vol: 0.03, type: 'triangle', attack: 1.4, out: music, detune: d })),
    );
    note({ at, midi: bass, dur: EIGHTH * 7, vol: 0.12, attack: 0.5, out: music });
  }
  /* só um toque de arpejo, bem baixo, para a música não virar ruído de fundo cansativo */
  if (beat === 0 || beat === 4) note({ at, midi: chord[ARP[beat]] + 12, dur: 0.6, vol: 0.016, attack: 0.05, out: echo });
  const m = TUNE[i];
  if (m && Math.floor(i / 32) === 0 && m[1] >= 4) note({ at, midi: m[0] - 12, dur: EIGHTH * m[1] + 0.6, vol: 0.03, attack: 0.18, out: echo });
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
  if (musicWanted) music.gain.exponentialRampToValueAtTime(MUSIC, ctx.currentTime + 1.4);
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 1500;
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

export type Fx = 'click' | 'move' | 'open' | 'back' | 'theme' | 'send' | 'sent' | 'error' | 'jump' | 'hit' | 'boot' | 'printer' | 'power' | 'mail' | 'disc' | 'pad' | 'orbit' | 'spark' | 'leaf' | 'steam' | 'vortex' | 'bolt' | 'confetti' | 'tv' | 'load' | 'shatter' | 'paper' | 'slot';
/* ruído branco, para os efeitos de máquina (impressora, relé, aba da caixa de correio) */
let nbuf: AudioBuffer | null = null;
type Noise = { at: number; dur: number; vol: number; f: number; to?: number; q?: number; type?: BiquadFilterType };
function noise({ at, dur, vol, f, to, q = 1, type = 'bandpass' }: Noise) {
  const c = ctx!;
  if (!nbuf) {
    nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = nbuf;
  s.loop = true;
  fl.type = type;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f, at);
  if (to) fl.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(fl).connect(g).connect(sfx);
  s.start(at, Math.random() * 0.5);
  s.stop(at + dur + 0.05);
}
/* uma pancada metálica: parciais que não são múltiplos uns dos outros */
function clank(at: number, base: number, vol: number, dur: number) {
  [1, 2.76, 5.4, 8.9].forEach((m, i) => note({ at, midi: 69 + 12 * Math.log2((base * m) / 440), dur: dur / (1 + i * 0.7), vol: vol / (1 + i), type: 'sine', attack: 0.002 }));
  noise({ at, dur: 0.04, vol: vol * 0.8, f: 3500, type: 'highpass' });
}

const FX: Record<Fx, (t: number) => void> = {
  /* impressora matricial: o cabeçote vai e volta e o papel anda aos trancos */
  printer: (t) => {
    for (let i = 0; i < 12; i++) {
      noise({ at: t + i * 0.085, dur: 0.07, vol: 0.13, f: 2200 + (i % 2) * 900, q: 4 });
      note({ at: t + i * 0.085, midi: 43 + (i % 3), dur: 0.07, vol: 0.035, type: 'square', attack: 0.004 });
    }
    noise({ at: t + 0.55, dur: 0.28, vol: 0.1, f: 700, to: 3200, q: 2 });
    [1.05, 1.13, 1.21].forEach((d) => noise({ at: t + d, dur: 0.03, vol: 0.16, f: 1500, q: 6 }));
  },
  /* videogame ligando: relé, zumbido subindo e o toque de abertura */
  power: (t) => {
    noise({ at: t, dur: 0.12, vol: 0.2, f: 260, type: 'lowpass' });
    note({ at: t, midi: 33, dur: 0.16, vol: 0.2, attack: 0.002 });
    note({ at: t + 0.1, midi: 40, to: 64, dur: 0.55, vol: 0.07, type: 'sawtooth', attack: 0.1 });
    [72, 79, 84, 91].forEach((n, i) => note({ at: t + 0.62 + i * 0.09, midi: n, dur: 0.55, vol: 0.14, type: 'triangle' }));
    note({ at: t + 0.62, midi: 48, dur: 0.9, vol: 0.12, attack: 0.05 });
  },
  /* caixa de correio: a abinha de metal abre e fecha */
  mail: (t) => {
    clank(t, 520, 0.2, 0.32);
    clank(t + 0.2, 380, 0.14, 0.22);
    note({ at: t + 0.42, midi: 91, dur: 0.6, vol: 0.09 });
  },
  /* disco entrando: bandeja, giro subindo e um brilho */
  disc: (t) => {
    noise({ at: t, dur: 0.4, vol: 0.09, f: 500, to: 2400, q: 1.5 });
    note({ at: t + 0.12, midi: 52, to: 79, dur: 0.5, vol: 0.06, type: 'triangle', attack: 0.15 });
    note({ at: t + 0.55, midi: 96, dur: 0.45, vol: 0.1 });
    note({ at: t + 0.63, midi: 100, dur: 0.4, vol: 0.06 });
  },
  /* estouro dos triângulos: um som por cor */
  orbit: (t) => [84, 91, 96].forEach((n, i) => note({ at: t + i * 0.05, midi: n, dur: 0.3, vol: 0.12, type: 'triangle' })),
  spark: (t) => {
    noise({ at: t, dur: 0.22, vol: 0.2, f: 3800, to: 1200, q: 2 });
    note({ at: t, midi: 70, to: 46, dur: 0.18, vol: 0.12, type: 'square' });
  },
  leaf: (t) => [0, 0.07, 0.15].forEach((d) => noise({ at: t + d, dur: 0.12, vol: 0.09, f: 5200, q: 1.2 })),
  steam: (t) => noise({ at: t, dur: 0.5, vol: 0.12, f: 1800, to: 700, q: 0.8 }),
  vortex: (t) => {
    note({ at: t, midi: 84, to: 48, dur: 0.35, vol: 0.12, type: 'sine' });
    note({ at: t + 0.35, midi: 48, to: 88, dur: 0.18, vol: 0.14, type: 'triangle' });
  },
  bolt: (t) => {
    note({ at: t, midi: 96, to: 55, dur: 0.12, vol: 0.12, type: 'sawtooth' });
    noise({ at: t, dur: 0.1, vol: 0.14, f: 5000, type: 'highpass' });
  },
  confetti: (t) => {
    noise({ at: t, dur: 0.06, vol: 0.2, f: 900, to: 300, q: 0.8 });
    [88, 93, 97].forEach((n, i) => note({ at: t + 0.04 + i * 0.04, midi: n, dur: 0.18, vol: 0.09 }));
  },
  /* abertura: TV de tubo ligando, blips de carregamento e o estouro da logo */
  tv: (t) => {
    noise({ at: t, dur: 0.35, vol: 0.16, f: 7000, to: 900, q: 1.2 });
    note({ at: t, midi: 36, to: 28, dur: 0.3, vol: 0.2, attack: 0.003 });
    note({ at: t + 0.04, midi: 111, to: 104, dur: 0.9, vol: 0.025, attack: 0.05 });
  },
  load: (t) => note({ at: t, midi: 76, dur: 0.05, vol: 0.07, type: 'square', attack: 0.002 }),
  shatter: (t) => {
    noise({ at: t, dur: 0.7, vol: 0.2, f: 2500, to: 9000, q: 0.7, type: 'highpass' });
    [96, 91, 88, 84, 79, 76].forEach((n, i) => note({ at: t + 0.04 + i * 0.045, midi: n, dur: 0.22, vol: 0.08, type: 'triangle' }));
  },
  /* carta: papel dobrando e escorregando para dentro da caixa */
  paper: (t) => {
    noise({ at: t, dur: 0.16, vol: 0.12, f: 3400, to: 1400, q: 0.9 });
    noise({ at: t + 0.12, dur: 0.1, vol: 0.09, f: 2600, to: 1800, q: 1.2 });
  },
  slot: (t) => {
    noise({ at: t, dur: 0.3, vol: 0.12, f: 2400, to: 500, q: 1 });
    note({ at: t + 0.28, midi: 40, to: 34, dur: 0.14, vol: 0.18, attack: 0.003 });
    noise({ at: t + 0.28, dur: 0.06, vol: 0.12, f: 400, type: 'lowpass' });
  },
  /* controle: dois cliques de botão */
  pad: (t) => {
    [0, 0.09].forEach((d, i) => {
      noise({ at: t + d, dur: 0.025, vol: 0.18, f: 3200, type: 'highpass' });
      note({ at: t + d, midi: 55 - i * 2, dur: 0.06, vol: 0.16, attack: 0.002 });
    });
  },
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

/** A música entra quando a abertura estoura; antes disso só tocam os efeitos do boot. */
export function musicIn() {
  musicWanted = true;
  if (!ctx) return;
  music.gain.cancelScheduledValues(ctx.currentTime);
  music.gain.setValueAtTime(Math.max(0.0001, music.gain.value), ctx.currentTime);
  music.gain.exponentialRampToValueAtTime(MUSIC, ctx.currentTime + 1.4);
}

export function play(fx: Fx) {
  lastFx = performance.now();
  /* com o áudio ainda travado, o efeito ficaria na fila e dispararia todo junto ao liberar */
  if (!ctx || muted || ctx.state !== 'running') return;
  FX[fx](ctx.currentTime + 0.005);
}

export const isMuted = () => muted;
/** O navegador já deixa tocar? */
export const audioReady = () => !!ctx && ctx.state === 'running';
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
  /* se o navegador já deixa tocar (visita anterior), a abertura chega com som */
  build();
  void ctx!.resume().catch(() => undefined);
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
