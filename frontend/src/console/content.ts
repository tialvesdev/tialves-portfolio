/* Conteúdo do console em português (padrão), inglês e alemão. */
export type Lang = 'pt' | 'en' | 'de';
export const LANGS: Lang[] = ['pt', 'en', 'de'];
export const LNAME: Record<Lang, string> = { pt: 'Português', en: 'English', de: 'Deutsch' };

export type SecId = 'sobre' | 'projetos' | 'experiencia' | 'stack' | 'contato';
export const ORDER: SecId[] = ['sobre', 'projetos', 'experiencia', 'stack', 'contato'];
/** Modelo 3D de cada seção no anel do menu. */
export const MODEL: Record<SecId, string> = { sobre: 'controle', projetos: 'cd', experiencia: 'impressora', stack: 'portatil', contato: 'correio' };

const pt = {
  role: 'Desenvolvedor full stack', skip: 'Clique ou aperte uma tecla para pular', pick: 'ou rolar escolhe', opens: 'abre', theme: 'tema',
  mouse: 'Só com o mouse: clique num objeto', back: 'Voltar ao menu', keyBack: 'volta ao menu', keyGame: 'ou rolar trocam o jogo',
  keySaves: 'percorrem os saves', night: 'Modo noturno', day: 'Modo claro', lang: 'Idioma', soundOn: 'Ligar o som', soundOff: 'Silenciar',
  play: 'Jogar', soon: 'Jogar em breve', code: 'Ver código', platform: 'Plataforma', browser: 'Navegador', built: 'Feito com', screens: 'Telas de',
  save: 'Save', of: 'de', used: 'Onde usei', port: 'este portfólio', goTo: 'Ir para',
  to: 'Para', name: 'Seu nome', email: 'Seu e-mail', msg: 'Mensagem', send: 'Pôr na caixa', posted: 'Postada',
  errName: 'Escreva seu nome.', errMail: 'Confira o seu e-mail.', errMsg: 'A mensagem precisa ter pelo menos 10 letras.',
  sent: 'Eu respondo no seu e-mail.', fail: 'Não consegui enviar agora. Use o e-mail ao lado.', copy: 'Copiar', copied: 'Copiado', copyFail: 'Selecione o e-mail',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Dados', ship: 'Entrega e qualidade', design: 'Design e 3D' },
  s: {
    sobre: ['Sobre', 'Quem eu sou e de onde veio este console.'],
    projetos: ['Projetos', 'Escolha um jogo. Cada disco é um projeto.'],
    experiencia: ['Experiência', 'O histórico sai impresso: trabalho, formação e idiomas.'],
    stack: ['Stack', 'O cartão de memória das ferramentas. Cada save é uma.'],
    contato: ['Contato', 'Deixe uma carta. Para vaga, projeto ou só para conversar.'],
  } as Record<SecId, [string, string]>,
  about: [
    'Desenvolvedor full stack. Trabalho entre o código e o desenho da interface.',
    'Eu coleciono videogames, e este site nasceu disso. Ele liga como um console, o menu é um anel de objetos e cada seção é uma peça da coleção.',
    'Na PwC Brasil fiz front-end e UI em micro-frontends. Nos projetos pessoais vou do componente à API, e os dois que estão na estante são feitos para quem joga.',
  ],
  photo: 'Foto do Tiago Alves',
  games: [
    { tag: 'Mesa virtual', st: 'No ar', d: 'Mesa virtual para Tormenta 20, em português. Fichas, rolagens no servidor, mapa, tokens e iniciativa em tempo real.', shots: ['Tela de entrada'] },
    { tag: 'Hub de fãs', st: 'Em desenvolvimento', d: 'Hub de fãs de Silksong. Em vez de rolar um feed, você anda pelo mapa e encontra fanarts, mods e vídeos em cada lugar.', shots: ['Abertura', 'Posts dos fãs'] },
  ],
  exp: {
    work: 'Trabalho', edu: 'Formação', langs: 'Idiomas', line: 'Linha do tempo',
    pwcY: '2023 a abr. 2026', pwcR: 'Estagiário, front-end e UI',
    pwc: ['React, TypeScript, Angular e Nest.js em micro-frontends', 'APIs REST com Axios e Fetch; Redux e Context API', 'Jest e Testing Library; pipelines de CI/CD', 'Interfaces no Figma e soluções em Appian'],
    gag: 'Caçador de bugs: na PwC eu era chamado para resolvê-los.',
    elY: 'jun. 2020 a mar. 2022', elR: 'Operador de caixa, setor de reciclagem de metais',
    el: ['Abertura, fechamento e conferência diária do caixa', 'Pagamento a fornecedores a partir da pesagem e da cotação dos materiais', 'Atendimento ao público e registro das operações'],
    spY: '2023 a 2025', spR: 'Análise e Desenvolvimento de Sistemas', etY: '2021 a 2022', etR: 'Curso técnico',
    lg: 'Português nativo, inglês fluente, alemão básico',
  },
  contact: 'Para falar de vaga ou de projeto, escreva a carta ou me chame direto.',
  stage: 'Pule os espinhos com ▲ ou espaço. Embaixo das estalactites, fique no chão. Clicar no jogo ou no controle também pula.',
  stageL: 'Jogo: o Tiago pula os triângulos', runGo: 'Aperte ▲ para começar', runOver: 'Bateu! ▲ recomeça', runSc: 'Pontos', runBest: 'Recorde',
  boxT: 'Carta na caixa', again: 'Escrever outra',
};
export type Tx = typeof pt;

const en: Tx = {
  role: 'Full stack developer', skip: 'Click or press any key to skip', pick: 'or scroll to choose', opens: 'opens', theme: 'theme',
  mouse: 'Mouse only: click an object', back: 'Back to menu', keyBack: 'back to menu', keyGame: 'or scroll to switch games',
  keySaves: 'move through the saves', night: 'Night mode', day: 'Light mode', lang: 'Language', soundOn: 'Turn sound on', soundOff: 'Mute',
  play: 'Play', soon: 'Coming soon', code: 'View code', platform: 'Platform', browser: 'Browser', built: 'Built with', screens: 'Screens of',
  save: 'Save', of: 'of', used: 'Where I used it', port: 'this portfolio', goTo: 'Go to',
  to: 'To', name: 'Your name', email: 'Your email', msg: 'Message', send: 'Drop it in the box', posted: 'Posted',
  errName: 'Write your name.', errMail: 'Check your email.', errMsg: 'The message needs at least 10 characters.',
  sent: 'I will reply to your email.', fail: 'Could not send it right now. Use the email on the side.', copy: 'Copy', copied: 'Copied', copyFail: 'Select the email',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Data', ship: 'Delivery and quality', design: 'Design and 3D' },
  s: {
    sobre: ['About', 'Who I am and where this console came from.'],
    projetos: ['Projects', 'Pick a game. Each disc is a project.'],
    experiencia: ['Experience', 'The record comes out printed: work, education and languages.'],
    stack: ['Stack', 'The memory card of my tools. Each save is one.'],
    contato: ['Contact', 'Leave a letter. For a job, a project or just to talk.'],
  },
  about: [
    'Full stack developer. I work between the code and the interface design.',
    'I collect video games, and this site grew out of that. It boots like a console, the menu is a ring of objects and every section is a piece of the collection.',
    'At PwC Brasil I did front-end and UI work on micro-frontends. In personal projects I go from the component to the API, and the two on the shelf are made for people who play.',
  ],
  photo: 'Photo of Tiago Alves',
  games: [
    { tag: 'Virtual tabletop', st: 'Live', d: 'Virtual tabletop for Tormenta 20, in Portuguese. Character sheets, server-side rolls, map, tokens and initiative in real time.', shots: ['Login screen'] },
    { tag: 'Fan hub', st: 'In development', d: 'A fan hub for Silksong. Instead of scrolling a feed, you walk the map and find fan art, mods and videos in each place.', shots: ['Opening', 'Fan posts'] },
  ],
  exp: {
    work: 'Work', edu: 'Education', langs: 'Languages', line: 'Timeline',
    pwcY: '2023 to Apr. 2026', pwcR: 'Intern, front-end and UI',
    pwc: ['React, TypeScript, Angular and Nest.js in micro-frontends', 'REST APIs with Axios and Fetch; Redux and Context API', 'Jest and Testing Library; CI/CD pipelines', 'Interfaces in Figma and solutions in Appian'],
    gag: 'Bug hunter: at PwC I was the one called to fix them.',
    elY: 'Jun. 2020 to Mar. 2022', elR: 'Cashier, metal recycling',
    el: ['Opening, closing and daily reconciliation of the register', 'Paying suppliers based on the weighing and pricing of materials', 'Customer service and record keeping of every transaction'],
    spY: '2023 to 2025', spR: 'Systems Analysis and Development', etY: '2021 to 2022', etR: 'Technical course',
    lg: 'Native Portuguese, fluent English, basic German',
  },
  contact: 'To talk about a job or a project, write the letter or reach me directly.',
  stage: 'Jump the spikes with ▲ or space. Under the stalactites, stay on the ground. Clicking the game or the controller also jumps.',
  stageL: 'Game: Tiago jumps over triangles', runGo: 'Press ▲ to start', runOver: 'Hit! ▲ restarts', runSc: 'Score', runBest: 'Best',
  boxT: 'Letter in the box', again: 'Write another',
};

const de: Tx = {
  role: 'Full-Stack-Entwickler', skip: 'Klicken oder eine Taste drücken zum Überspringen', pick: 'oder scrollen zum Wählen', opens: 'öffnet', theme: 'Thema',
  mouse: 'Nur mit der Maus: ein Objekt anklicken', back: 'Zurück zum Menü', keyBack: 'zurück zum Menü', keyGame: 'oder scrollen wechselt das Spiel',
  keySaves: 'durch die Spielstände', night: 'Nachtmodus', day: 'Hellmodus', lang: 'Sprache', soundOn: 'Ton einschalten', soundOff: 'Stummschalten',
  play: 'Spielen', soon: 'Bald spielbar', code: 'Code ansehen', platform: 'Plattform', browser: 'Browser', built: 'Gebaut mit', screens: 'Bilder von',
  save: 'Spielstand', of: 'von', used: 'Wo ich es genutzt habe', port: 'dieses Portfolio', goTo: 'Gehe zu',
  to: 'An', name: 'Dein Name', email: 'Deine E-Mail', msg: 'Nachricht', send: 'Einwerfen', posted: 'Versandt',
  errName: 'Schreib deinen Namen.', errMail: 'Prüf deine E-Mail.', errMsg: 'Die Nachricht braucht mindestens 10 Zeichen.',
  sent: 'Ich antworte per E-Mail.', fail: 'Senden hat gerade nicht geklappt. Nutz die E-Mail daneben.', copy: 'Kopieren', copied: 'Kopiert', copyFail: 'E-Mail markieren',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Daten', ship: 'Auslieferung und Qualität', design: 'Design und 3D' },
  s: {
    sobre: ['Über mich', 'Wer ich bin und woher diese Konsole kommt.'],
    projetos: ['Projekte', 'Wähl ein Spiel. Jede Disc ist ein Projekt.'],
    experiencia: ['Erfahrung', 'Der Lebenslauf kommt gedruckt heraus: Arbeit, Ausbildung und Sprachen.'],
    stack: ['Stack', 'Die Memory Card meiner Tools. Jeder Spielstand ist eins.'],
    contato: ['Kontakt', 'Hinterlass einen Brief. Für einen Job, ein Projekt oder einfach zum Reden.'],
  },
  about: [
    'Full-Stack-Entwickler. Ich arbeite zwischen Code und Interface-Design.',
    'Ich sammle Videospiele, und daraus ist diese Seite entstanden. Sie startet wie eine Konsole, das Menü ist ein Ring aus Objekten und jeder Bereich ist ein Stück der Sammlung.',
    'Bei PwC Brasil habe ich Front-end und UI in Micro-Frontends gemacht. In eigenen Projekten gehe ich von der Komponente bis zur API, und die zwei im Regal sind für Leute gemacht, die spielen.',
  ],
  photo: 'Foto von Tiago Alves',
  games: [
    { tag: 'Virtueller Spieltisch', st: 'Online', d: 'Virtueller Spieltisch für Tormenta 20, auf Portugiesisch. Charakterbögen, Würfe auf dem Server, Karte, Tokens und Initiative in Echtzeit.', shots: ['Anmeldeseite'] },
    { tag: 'Fan-Hub', st: 'In Entwicklung', d: 'Ein Fan-Hub für Silksong. Statt durch einen Feed zu scrollen, läufst du über die Karte und findest an jedem Ort Fanart, Mods und Videos.', shots: ['Startbildschirm', 'Fan-Beiträge'] },
  ],
  exp: {
    work: 'Arbeit', edu: 'Ausbildung', langs: 'Sprachen', line: 'Zeitleiste',
    pwcY: '2023 bis Apr. 2026', pwcR: 'Praktikant, Front-end und UI',
    pwc: ['React, TypeScript, Angular und Nest.js in Micro-Frontends', 'REST-APIs mit Axios und Fetch; Redux und Context API', 'Jest und Testing Library; CI/CD-Pipelines', 'Interfaces in Figma und Lösungen in Appian'],
    gag: 'Bugjäger: bei PwC wurde ich gerufen, um sie zu lösen.',
    elY: 'Jun. 2020 bis Mär. 2022', elR: 'Kassierer, Metallrecycling',
    el: ['Öffnen, Abschließen und täglicher Abgleich der Kasse', 'Bezahlung von Lieferanten nach Wiegen und Bewertung der Materialien', 'Kundenbetreuung und Erfassung aller Vorgänge'],
    spY: '2023 bis 2025', spR: 'Systemanalyse und -entwicklung', etY: '2021 bis 2022', etR: 'Technische Ausbildung',
    lg: 'Portugiesisch als Muttersprache, fließend Englisch, Grundkenntnisse in Deutsch',
  },
  contact: 'Für einen Job oder ein Projekt schreib den Brief oder melde dich direkt.',
  stage: 'Spring über die Stacheln mit ▲ oder Leertaste. Unter den Stalaktiten bleib am Boden. Ein Klick aufs Spiel oder den Controller springt auch.',
  stageL: 'Spiel: Tiago springt über Dreiecke', runGo: 'Drück ▲ zum Starten', runOver: 'Getroffen! ▲ startet neu', runSc: 'Punkte', runBest: 'Rekord',
  boxT: 'Brief im Kasten', again: 'Noch einen schreiben',
};

export const TX: Record<Lang, Tx> = { pt, en, de };

export type Game = { n: string; c: string; bg: string; fg: string; sc: string; play: string; code: string; img: string[]; k: string[] };
export const GAMES: Game[] = [
  { n: 'Thurisan', c: '#b5272d', bg: '#1a1220', fg: '#f2c75c', sc: '#3c9a4c', play: 'https://thurisan.com.br', img: ['/console/t1.jpg'], code: '', k: ['React', 'TypeScript', 'Vite', 'Fastify', 'Prisma', 'Socket.IO', 'PostgreSQL'] },
  { n: 'Hollow Page', c: '#c9773e', bg: '#0c0706', fg: '#f3eee8', sc: '#f2aa57', play: '', img: ['/console/h2.jpg', '/console/h1.jpg'], code: 'https://github.com/tialvesdev/hollow-page-pharloom', k: ['React', 'Redux Toolkit', 'Java', 'Spring Boot', 'PostgreSQL'] },
];

export type Cat = keyof Tx['cats'];
export type Tool = { n: string; c: string; where: string[]; cat: Cat };
/* As 8 primeiras montam o emblema do boot. PORT vira "este portfólio" no idioma da vez. */
const T = (n: string, c: string, where: string[], cat: Cat): Tool => ({ n, c, where, cat });
export const TOOLS: Tool[] = [
  T('React', '#5ec8e8', ['PwC Brasil', 'Blume', 'Thurisan', 'Hollow Page'], 'front'),
  T('TypeScript', '#3a7fd6', ['PwC Brasil', 'Thurisan'], 'front'),
  T('Angular', '#d92b25', ['PwC Brasil'], 'front'),
  T('Java', '#f08a24', ['Hollow Page'], 'back'),
  T('Spring Boot', '#3c9a4c', ['Hollow Page'], 'back'),
  T('Node.js', '#7cb342', ['Blume'], 'back'),
  T('Figma', '#a259ff', ['PwC Brasil', 'PORT'], 'design'),
  T('Docker', '#2b8fd0', ['Blume'], 'ship'),
  T('CI/CD', '#23a495', ['PwC Brasil'], 'ship'),
  T('Vite', '#646cff', ['Thurisan'], 'front'),
  T('Nest.js', '#e0234e', ['PwC Brasil'], 'back'),
  T('PostgreSQL', '#336791', ['Thurisan', 'Hollow Page'], 'data'),
  T('SQL', '#2f6fb0', ['Thurisan', 'Hollow Page'], 'data'),
  T('Redux', '#7a5ac8', ['PwC Brasil', 'Hollow Page'], 'front'),
  T('Jest', '#a8326e', ['PwC Brasil'], 'ship'),
  T('Testing Library', '#e33332', ['PwC Brasil'], 'ship'),
  T('Fastify', '#4a4f5c', ['Thurisan'], 'back'),
  T('Socket.IO', '#2f3440', ['Thurisan'], 'back'),
  T('Prisma', '#3f5873', ['Thurisan'], 'data'),
  T('Three.js', '#2a2f3a', ['PORT'], 'design'),
];

/** Para onde cada "Onde usei" leva. Sem entrada, o item fica só como texto. */
export type Jump = { sec: SecId; game?: number; anchor?: string };
export const WHERE_TO: Record<string, Jump> = {
  'PwC Brasil': { sec: 'experiencia', anchor: 'exp-pwc' },
  Thurisan: { sec: 'projetos', game: 0 },
  'Hollow Page': { sec: 'projetos', game: 1 },
  PORT: { sec: 'sobre' },
};

export const CONTATO = { email: 'tialves.dev@gmail.com', github: 'https://github.com/tialvesdev', linkedin: 'https://www.linkedin.com/in/ti-alves/' };
