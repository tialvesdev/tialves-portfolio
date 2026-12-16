/* Conteúdo do console em português (padrão), inglês e alemão. */
export type Lang = 'pt' | 'en' | 'de';
export const LANGS: Lang[] = ['pt', 'en', 'de'];
export const LNAME: Record<Lang, string> = { pt: 'Português', en: 'English', de: 'Deutsch' };

export type SecId = 'sobre' | 'projetos' | 'experiencia' | 'stack' | 'contato';
export const ORDER: SecId[] = ['sobre', 'projetos', 'experiencia', 'stack', 'contato'];
/** Modelo 3D de cada seção no anel do menu. */
export const MODEL: Record<SecId, string> = { sobre: 'controle', projetos: 'cd', experiencia: 'impressora', stack: 'portatil', contato: 'correio' };

const pt = {
  role: 'Dev full stack e UX designer', skip: 'Clique ou aperte uma tecla para pular', power: 'Clique ou aperte uma tecla para ligar', pick: 'ou rolar escolhe', opens: 'abre', theme: 'tema',
  mouse: 'Só com o mouse: clique num objeto', back: 'Voltar ao menu', keyBack: 'volta ao menu', keyGame: 'ou rolar trocam o jogo', keyDetails: 'ou clique na capa: detalhes', touch: 'Deslize para escolher, toque para abrir', tapDetails: 'Deslize para trocar, toque na capa para ver detalhes', sending: 'Enviando a carta', sentMsg: 'Carta enviada. Respondo por e-mail.',
  keySaves: 'percorrem os saves', close: 'Fechar', night: 'Modo noturno', crtOn: 'Ligar o efeito de TV', crtOff: 'Desligar o efeito de TV', day: 'Modo claro', lang: 'Idioma', soundOn: 'Ligar o som', soundOff: 'Silenciar',
  view: 'Ver detalhes', shelfBack: 'Voltar à estante', tapPlay: 'Clique no disco para jogar', notYet: 'Ainda não está no ar', booting: 'Iniciando', newTab: 'Abrindo em uma nova aba', blocked: 'O navegador segurou a nova aba. Abra por aqui:', openG: 'Abrir',
  play: 'Jogar', soon: 'Jogar em breve', code: 'Ver código', built: 'Feito com', screens: 'Telas de',
  tool: {
    'React': 'Biblioteca para montar interfaces em componentes que se atualizam quando os dados mudam.',
    'TypeScript': 'JavaScript com tipos, que aponta erros antes de o código rodar.',
    'Angular': 'Framework completo para aplicações web, com rotas, formulários e injeção de dependências.',
    'Java': 'Linguagem tipada e orientada a objetos, muito usada em sistemas de servidor.',
    'Spring Boot': 'Ferramenta do ecossistema Java para criar APIs e serviços com pouca configuração.',
    'Node.js': 'Ambiente que executa JavaScript fora do navegador, usado no servidor.',
    'Figma': 'Ferramenta de design colaborativo para desenhar telas e protótipos.',
    'Docker': 'Empacota a aplicação em contêineres que rodam igual em qualquer máquina.',
    'CI/CD': 'Testar e publicar o código automaticamente a cada mudança.',
    'Vite': 'Ferramenta de build que sobe o projeto na hora e gera a versão final.',
    'Nest.js': 'Framework de Node.js que organiza APIs em módulos.',
    'PostgreSQL': 'Banco de dados relacional de código aberto.',
    'SQL': 'Linguagem para consultar e alterar dados em bancos relacionais.',
    'Redux': 'Guarda o estado da aplicação num lugar só, com mudanças previsíveis.',
    'Jest': 'Ferramenta para escrever e rodar testes em JavaScript.',
    'Testing Library': 'Testa componentes do jeito que a pessoa usa a tela.',
    'Fastify': 'Framework de Node.js enxuto e rápido para APIs.',
    'Socket.IO': 'Comunicação em tempo real entre navegador e servidor.',
    'Prisma': 'Camada entre o código e o banco, com consultas tipadas.',
    'Three.js': 'Biblioteca para desenhar 3D no navegador.',
    'Claude Code': 'Assistente de programação da Anthropic que roda no terminal e lê, edita e testa o projeto.',
    'Gemini': 'Modelo de inteligência artificial do Google para conversar, pesquisar e gerar código.',
    'DeepSeek': 'Modelo de inteligência artificial aberto. Uso para gerar ideias e entender melhor as mecânicas.',
  } as Record<string, string>,
  used: 'Onde usei', mainTools: 'Principais', alsoTools: 'Também uso', port: 'este portfólio', goTo: 'Ir para',
  to: 'Para', name: 'Seu nome', email: 'Seu e-mail', msg: 'Mensagem', send: 'Enviar mensagem', posted: 'Postada',
  errName: 'Escreva seu nome, com pelo menos 2 letras.', errMail: 'Confira o e-mail, no formato nome@dominio.com.', errMsg: 'A mensagem precisa ter pelo menos 10 letras.',
  fail: 'Não consegui enviar agora. Use o e-mail ao lado.', limit: 'Muitas cartas em pouco tempo. Tente mais tarde ou use o e-mail ao lado.', privacy: 'Seu nome e e-mail servem só para eu responder.', vcard: 'Salvar contato', copy: 'Copiar', copied: 'Copiado', copyFail: 'Selecione o e-mail',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Dados', ship: 'Entrega e qualidade', design: 'Design e 3D', ai: 'Inteligência artificial' },
  s: {
    sobre: ['Sobre', 'Quem eu sou e de onde veio este console.'],
    projetos: ['Projetos', 'Escolha um jogo. Cada disco é um projeto.'],
    experiencia: ['Experiência', 'O histórico sai impresso: trabalho, formação e idiomas.'],
    stack: ['Stack', 'O cartão de memória das ferramentas. Cada save é uma.'],
    contato: ['Contato', 'Deixe uma carta. Para vaga, projeto ou só para conversar.'],
  } as Record<SecId, [string, string]>,
  about: 'Desenvolvedor full stack e designer. Trabalho entre o código e o desenho da interface.',
  aboutBlocks: [
    ['Quem sou', 'Tenho 21 anos e sou de Ferraz de Vasconcelos, em São Paulo.'],
    ['Inspiração', 'Eu coleciono videogames, e este site nasceu disso. O menu é um círculo de objetos 3D e cada seção é uma opção de videogame.'],
    ['Como designer', 'Hoje os designs têm menos toque do que tinham antigamente. Um botão, uma caixa de jogo ou um menu de console tinham peso, textura e personalidade, e eu quero devolver essa sensação para a tela.'],
    ['Como desenvolvedor', 'Gosto do desafio de pensar em como encaixar esse design em código e deixá-lo da melhor forma possível para o usuário.'],
  ] as [string, string][],
  photo: 'Foto do Tiago Alves',
  games: [
    { tag: 'Mesa virtual', st: 'No ar', d: 'Mesa virtual para Tormenta 20, em português. Fichas, rolagens no servidor, mapa, tokens e iniciativa em tempo real.', shots: ['Mesa do jogador', 'Mesa do Mestre', 'Tela de entrada'],
      more: [
        ['A mesa inteira *numa tela*', 'Ficha completa em cinco abas, rolagens feitas no servidor e diário da sessão. Tudo muda em tempo real para o grupo inteiro.'],
        ['Quem mestra *vê além*', 'Mapas, cenas e bestiário, tokens escondidos, névoa e pontos de luz. No combate, régua, cone e área medem ao vivo.'],
        ['O grupo entra com *um código*', 'Você cria a campanha, convida por código, link ou e-mail e marca a próxima sessão na agenda.'],
        ['A mesa *cabe no bolso*', 'No celular, mapa, ficha e diário viram abas, e o mapa aproxima com dois dedos.'],
        ['Nada *vaza* para o jogador', 'O servidor monta uma visão para o Mestre e outra para os jogadores: fichas de NPC e tokens escondidos nunca chegam ao navegador deles. Os dados rolam no servidor, o Socket.IO leva as mudanças à mesa e as regras de Tormenta 20 ficam num pacote próprio, com testes.'],
      ],
    },
    { tag: 'Mural de fãs', st: 'No ar', d: 'Um mural de fãs para fãs, para encontrar e compartilhar artes de Hollow Knight.', shots: ['Início', 'Mural'],
      more: [
        ['Um mural feito *de fãs para fãs*', 'As artes aparecem em colunas. Dá para filtrar por atributo, pesquisar por título, descrição ou autor, salvar e baixar.'],
        ['Sua arte no ar, *sem rastro*', 'Você escreve o título, a descrição e os atributos. A imagem vira WebP e perde dados como a localização.'],
        ['Um perfil *com a sua cor*', 'Capa, publicações, salvos e estatísticas, com a cor de destaque escolhida na paleta do jogo.'],
        ['Começou *na faculdade*', 'Foi meu primeiro projeto individual na SPTech, em 2023. Esta é a versão 2.0, refeita do zero.'],
      ],
    },
    { tag: 'Hub de fãs', st: 'Em desenvolvimento', d: 'Hub de fãs de Silksong. Em vez de rolar um feed, você anda pelo mapa e encontra fanarts, mods e vídeos em cada lugar.', shots: ['Abertura', 'Posts dos fãs'],
      more: [
        ['O mapa *é o feed*', 'Cada ponto do mapa de Pharloom guarda o que os fãs fizeram ali: fanarts, mods, textos curtos, vídeos e áudios.'],
        ['A *continuação* da Hollow Page', 'Nasceu do mural de fanarts do disco ao lado e troca a lista por um reino para andar.'],
        ['Já dá para *entrar*', 'A página inicial e as contas, com e-mail e senha, já funcionam.'],
        ['O que *vem por aí*', 'O mapa com regiões e salas, a publicação dos posts, o perfil e as conquistas. Projeto de fã, sem ligação com a Team Cherry.'],
      ],
    },
  ],
  exp: {
    more: {
      'exp-pwc': ['Front-end e UI de setembro de 2023 a abril de 2026: estágio até dezembro de 2024 e depois júnior. Em um ambiente de micro-frontends com React, TypeScript, Angular e Nest.js.', 'As telas conversavam com APIs REST por Axios e Fetch, com o estado em Redux e Context API. Testei com Jest e Testing Library, trabalhei com pipelines de CI/CD, desenhei interfaces no Figma e montei soluções em Appian.'],
      'exp-eluti': ['Operador de caixa no setor de reciclagem de metais, de junho de 2020 a março de 2022.', 'Abria, fechava e conferia o caixa todos os dias, pagava os fornecedores a partir da pesagem e da cotação dos materiais, atendia o público e registrava as operações.'],
      'exp-sptech': ['Análise e Desenvolvimento de Sistemas, de 2023 a 2025.', 'Cursei a faculdade no mesmo período em que trabalhei na PwC Brasil.'],
      'exp-etec': ['Curso técnico, de janeiro de 2021 a junho de 2022.', 'Feito na mesma época em que eu trabalhava na ELUTI.'],
    } as Record<string, string[]>,
    work: 'Trabalho', edu: 'Formação', langs: 'Idiomas', line: 'Linha do tempo',
    pwcY: 'set. 2023 a abr. 2026', pwcR: 'Desenvolvedor júnior, front-end e UI, desde jan. 2025', pwcR0: 'Estagiário, set. 2023 a dez. 2024',
    pwc: ['React, TypeScript, Angular e Nest.js em micro-frontends', 'APIs REST com Axios e Fetch; Redux e Context API', 'Jest e Testing Library; pipelines de CI/CD', 'Interfaces no Figma e soluções em Appian'],
    gag: 'Caçador de bugs: na PwC eu era chamado para resolvê-los.',
    hint: 'Clique em alguma experiência para ver detalhes.',
    printCv: 'Imprimir meu currículo',
    printHint: 'Clique na impressora para baixar em PDF',
    elY: 'jun. 2020 a mar. 2022', elR: 'Operador de caixa, setor de reciclagem de metais',
    el: ['Abertura, fechamento e conferência diária do caixa', 'Pagamento a fornecedores a partir da pesagem e da cotação dos materiais', 'Atendimento ao público e registro das operações'],
    spY: '2023 a 2025', spR: 'Análise e Desenvolvimento de Sistemas', etY: 'jan. 2021 a jun. 2022', etR: 'Curso técnico',
    lgs: [['Português', 'Nativo'], ['Inglês', 'C2'], ['Alemão', 'A2']], todos: 'Português, inglês e alemão', story: 'Como foi', auto: 'Por conta própria',
    bio: ['Sou de Ferraz de Vasconcelos, no Alto Tietê, em São Paulo. Meu pai é baiano e meus avós maternos são de Alagoas e de Sergipe. Minha mãe já nasceu aqui em São Paulo.', 'Tenho altas habilidades e aprendo com muita facilidade, principalmente idiomas.', 'Inglês aprendi de forma autônoma, sem nunca ter feito uma aula específica, e sou certificado no nível C2.', 'Alemão eu comecei a estudar e estou trazendo para o dia a dia, com cursos e estudos por conta própria, que têm rendido bastante.'],
    sp: ['Primeiro contato com React e TypeScript', 'Primeiro contato com Spring Boot', 'Contato com Android', 'Aperfeiçoei o Figma, aqui e na PwC Brasil', 'Dei aula de banco de dados e de programação web'],
    et: ['Primeiro contato com programação, Java e JavaScript', 'PHP com Laravel', 'React Native', 'Líder de classe no segundo e no terceiro semestre'],
    aut: ['Dart e Flutter'],
  },
  contact: 'Para falar de vaga ou de projeto, escreva a carta ou me chame direto.',
};
export type Tx = typeof pt;

const en: Tx = {
  role: 'Full stack dev and UX designer', skip: 'Click or press any key to skip', power: 'Click or press any key to turn on', pick: 'or scroll to choose', opens: 'opens', theme: 'theme',
  mouse: 'Mouse only: click an object', back: 'Back to menu', keyBack: 'back to menu', keyGame: 'or scroll to switch games', keyDetails: 'or click the cover: details', touch: 'Swipe to choose, tap to open', tapDetails: 'Swipe to switch, tap the cover for details', sending: 'Sending the letter', sentMsg: 'Letter sent. I will reply by email.',
  keySaves: 'move through the saves', close: 'Close', night: 'Night mode', crtOn: 'Turn on the TV effect', crtOff: 'Turn off the TV effect', day: 'Light mode', lang: 'Language', soundOn: 'Turn sound on', soundOff: 'Mute',
  view: 'See details', shelfBack: 'Back to the shelf', tapPlay: 'Click the disc to play', notYet: 'Not live yet', booting: 'Starting', newTab: 'Opening in a new tab', blocked: 'Your browser held the new tab. Open it here:', openG: 'Open',
  play: 'Play', soon: 'Coming soon', code: 'View code', built: 'Built with', screens: 'Screens of',
  tool: {
    'React': 'Library for building interfaces out of components that update when data changes.',
    'TypeScript': 'JavaScript with types, which catches mistakes before the code runs.',
    'Angular': 'Full framework for web apps, with routing, forms and dependency injection.',
    'Java': 'Typed, object-oriented language widely used in server systems.',
    'Spring Boot': 'Java tool for building APIs and services with little setup.',
    'Node.js': 'Runtime that executes JavaScript outside the browser, used on the server.',
    'Figma': 'Collaborative design tool for screens and prototypes.',
    'Docker': 'Packs an app into containers that run the same on any machine.',
    'CI/CD': 'Testing and publishing code automatically on every change.',
    'Vite': 'Build tool that starts a project instantly and produces the final bundle.',
    'Nest.js': 'Node.js framework that organizes APIs into modules.',
    'PostgreSQL': 'Open source relational database.',
    'SQL': 'Language for querying and changing data in relational databases.',
    'Redux': 'Keeps the app state in one place, with predictable changes.',
    'Jest': 'Tool for writing and running JavaScript tests.',
    'Testing Library': 'Tests components the way a person uses the screen.',
    'Fastify': 'Lean and fast Node.js framework for APIs.',
    'Socket.IO': 'Real-time communication between browser and server.',
    'Prisma': 'Layer between code and database, with typed queries.',
    'Three.js': 'Library for drawing 3D in the browser.',
    'Claude Code': 'Anthropic coding assistant that runs in the terminal and reads, edits and tests the project.',
    'Gemini': 'Google artificial intelligence model for chatting, searching and generating code.',
    'DeepSeek': 'Open artificial intelligence model. I use it to generate ideas and understand mechanics better.',
  } as Record<string, string>,
  used: 'Where I used it', mainTools: 'Main', alsoTools: 'Also use', port: 'this portfolio', goTo: 'Go to',
  to: 'To', name: 'Your name', email: 'Your email', msg: 'Message', send: 'Send message', posted: 'Posted',
  errName: 'Write your name, at least 2 letters.', errMail: 'Check the email, like name@domain.com.', errMsg: 'The message needs at least 10 characters.',
  fail: 'Could not send it right now. Use the email on the side.', limit: 'Too many letters in a short time. Try later or use the email on the side.', privacy: 'Your name and email are only used so I can reply.', vcard: 'Save contact', copy: 'Copy', copied: 'Copied', copyFail: 'Select the email',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Data', ship: 'Delivery and quality', design: 'Design and 3D', ai: 'Artificial intelligence' },
  s: {
    sobre: ['About', 'Who I am and where this console came from.'],
    projetos: ['Projects', 'Pick a game. Each disc is a project.'],
    experiencia: ['Experience', 'The record comes out printed: work, education and languages.'],
    stack: ['Stack', 'The memory card of my tools. Each save is one.'],
    contato: ['Contact', 'Leave a letter. For a job, a project or just to talk.'],
  },
  about: 'Full stack developer and designer. I work between the code and the interface design.',
  aboutBlocks: [
    ['Who I am', 'I am 21 and I am from Ferraz de Vasconcelos, in São Paulo.'],
    ['Inspiration', 'I collect video games, and this site grew out of that. The menu is a circle of 3D objects and every section is a video game option.'],
    ['As a designer', 'Today designs have less touch than they used to. A button, a game case or a console menu had weight, texture and personality, and I want to bring that feeling back to the screen.'],
    ['As a developer', 'I enjoy the challenge of working out how to fit this design into code and leave it in the best possible shape for the user.'],
  ] as [string, string][],
  photo: 'Photo of Tiago Alves',
  games: [
    { tag: 'Virtual tabletop', st: 'Live', d: 'Virtual tabletop for Tormenta 20, in Portuguese. Character sheets, server-side rolls, map, tokens and initiative in real time.', shots: ['Player table', 'Game master table', 'Login screen'],
      more: [
        ['The whole table *on one screen*', 'A full character sheet in five tabs, dice rolled on the server and a session log. Everything updates live for the whole group.'],
        ['The game master *sees more*', 'Maps, scenes and a bestiary, hidden tokens, fog and light sources. In combat, ruler, cone and area measure live.'],
        ['The group joins with *a code*', 'You create the campaign, invite by code, link or email and put the next session on the calendar.'],
        ['The table *fits in your pocket*', 'On phones, map, sheet and log become tabs, and the map zooms with two fingers.'],
        ['Nothing *leaks* to players', 'The server builds one view for the game master and another for the players: NPC sheets and hidden tokens never reach their browsers. Dice roll on the server, Socket.IO pushes changes to the table and the Tormenta 20 rules live in their own tested package.'],
      ],
    },
    { tag: 'Fan wall', st: 'Live', d: 'A wall made by fans for fans, to find and share Hollow Knight art. The site is in Portuguese.', shots: ['Home', 'Wall'],
      more: [
        ['A board made *by fans, for fans*', 'Artwork sits in columns. Filter by attribute, search by title, description or author, save and download.'],
        ['Your art online, *with no trace*', 'You write the title, description and attributes. The image becomes WebP and loses data such as location.'],
        ['A profile *in your colour*', 'Cover, posts, saved pieces and stats, with the accent colour picked from the game\'s palette.'],
        ['It started *at college*', 'It was my first solo project at SPTech, in 2023. This is version 2.0, rebuilt from scratch.'],
      ],
    },
    { tag: 'Fan hub', st: 'In development', d: 'A fan hub for Silksong. Instead of scrolling a feed, you walk the map and find fan art, mods and videos in each place.', shots: ['Opening', 'Fan posts'],
      more: [
        ['The map *is the feed*', 'Each spot on the map of Pharloom holds what fans made there: fanart, mods, short texts, videos and audio.'],
        ['The Hollow Page *sequel*', 'It grew out of the fanart board on the next disc and swaps the list for a kingdom you walk through.'],
        ['You can already *get in*', 'The home page and accounts, with email and password, already work.'],
        ['What is *coming*', 'The map with regions and rooms, publishing posts, the profile and achievements. A fan project, not affiliated with Team Cherry.'],
      ],
    },
  ],
  exp: {
    more: {
      'exp-pwc': ['Front-end and UI from September 2023 to April 2026: intern until December 2024, then junior. In a micro-frontend setup with React, TypeScript, Angular and Nest.js.', 'The screens talked to REST APIs through Axios and Fetch, with state in Redux and Context API. I tested with Jest and Testing Library, worked with CI/CD pipelines, designed interfaces in Figma and built solutions in Appian.'],
      'exp-eluti': ['Cashier in a metal recycling business, from June 2020 to March 2022.', 'I opened, closed and checked the till every day, paid suppliers based on the weight and price of the materials, served the public and recorded the transactions.'],
      'exp-sptech': ['Systems Analysis and Development, from 2023 to 2025.', 'I studied during the same period I worked at PwC Brasil.'],
      'exp-etec': ['Technical course, from January 2021 to June 2022.', 'Taken while I was working at ELUTI.'],
    } as Record<string, string[]>,
    work: 'Work', edu: 'Education', langs: 'Languages', line: 'Timeline',
    pwcY: 'Sep. 2023 to Apr. 2026', pwcR: 'Junior developer, front-end and UI, from Jan. 2025', pwcR0: 'Intern, Sep. 2023 to Dec. 2024',
    pwc: ['React, TypeScript, Angular and Nest.js in micro-frontends', 'REST APIs with Axios and Fetch; Redux and Context API', 'Jest and Testing Library; CI/CD pipelines', 'Interfaces in Figma and solutions in Appian'],
    gag: 'Bug hunter: at PwC I was the one called to fix them.',
    hint: 'Click an experience to see the details.',
    printCv: 'Print my résumé',
    printHint: 'Click the printer to download the PDF',
    elY: 'Jun. 2020 to Mar. 2022', elR: 'Cashier, metal recycling',
    el: ['Opening, closing and daily reconciliation of the register', 'Paying suppliers based on the weighing and pricing of materials', 'Customer service and record keeping of every transaction'],
    spY: '2023 to 2025', spR: 'Systems Analysis and Development', etY: 'Jan 2021 to Jun 2022', etR: 'Technical course',
    lgs: [['Portuguese', 'Native'], ['English', 'C2'], ['German', 'A2']], todos: 'Portuguese, English and German', story: 'How it went', auto: 'On my own',
    bio: ['I am from Ferraz de Vasconcelos, in the Alto Tietê region of São Paulo. My father is from Bahia and my maternal grandparents are from Alagoas and Sergipe. My mother was born here in São Paulo.', 'I am gifted, so I learn very easily, especially languages.', 'I learned English on my own, without ever taking a dedicated class, and I am certified at level C2.', 'I have started studying German and I am bringing it into my daily life, with courses and self-study, which have been paying off.'],
    sp: ['First contact with React and TypeScript', 'First contact with Spring Boot', 'Contact with Android', 'Sharpened my Figma here and at PwC Brasil', 'Taught databases and web programming'],
    et: ['First contact with programming, Java and JavaScript', 'PHP with Laravel', 'React Native', 'Class representative in the second and third semesters'],
    aut: ['Dart and Flutter'],
  },
  contact: 'To talk about a job or a project, write the letter or reach me directly.',
};

const de: Tx = {
  role: 'Full-Stack-Dev und UX-Designer', skip: 'Klicken oder eine Taste drücken zum Überspringen', power: 'Klicken oder eine Taste drücken zum Einschalten', pick: 'oder scrollen zum Wählen', opens: 'öffnet', theme: 'Thema',
  mouse: 'Nur mit der Maus: ein Objekt anklicken', back: 'Zurück zum Menü', keyBack: 'zurück zum Menü', keyGame: 'oder scrollen wechselt das Spiel', keyDetails: 'oder Cover anklicken: Details', touch: 'Wischen zum Wählen, tippen zum Öffnen', tapDetails: 'Wischen zum Wechseln, Cover antippen für Details', sending: 'Brief wird gesendet', sentMsg: 'Brief gesendet. Ich antworte per E-Mail.',
  keySaves: 'durch die Spielstände', close: 'Schließen', night: 'Nachtmodus', crtOn: 'TV-Effekt einschalten', crtOff: 'TV-Effekt ausschalten', day: 'Hellmodus', lang: 'Sprache', soundOn: 'Ton einschalten', soundOff: 'Stummschalten',
  view: 'Details ansehen', shelfBack: 'Zurück zum Regal', tapPlay: 'Zum Spielen auf die Disc klicken', notYet: 'Noch nicht online', booting: 'Startet', newTab: 'Wird in einem neuen Tab geöffnet', blocked: 'Der Browser hat den neuen Tab blockiert. Hier öffnen:', openG: 'Öffnen',
  play: 'Spielen', soon: 'Bald spielbar', code: 'Code ansehen', built: 'Gebaut mit', screens: 'Bilder von',
  tool: {
    'React': 'Bibliothek für Oberflächen aus Komponenten, die sich bei Datenänderungen aktualisieren.',
    'TypeScript': 'JavaScript mit Typen, das Fehler vor dem Ausführen findet.',
    'Angular': 'Vollständiges Framework für Web-Apps mit Routing, Formularen und Dependency Injection.',
    'Java': 'Typisierte, objektorientierte Sprache, oft für Serversysteme genutzt.',
    'Spring Boot': 'Java-Werkzeug, um APIs und Dienste mit wenig Konfiguration zu bauen.',
    'Node.js': 'Laufzeit, die JavaScript außerhalb des Browsers ausführt, auf dem Server.',
    'Figma': 'Gemeinsames Design-Werkzeug für Screens und Prototypen.',
    'Docker': 'Verpackt Anwendungen in Container, die überall gleich laufen.',
    'CI/CD': 'Code bei jeder Änderung automatisch testen und veröffentlichen.',
    'Vite': 'Build-Tool, das Projekte sofort startet und das Endergebnis erzeugt.',
    'Nest.js': 'Node.js-Framework, das APIs in Module gliedert.',
    'PostgreSQL': 'Relationale Open-Source-Datenbank.',
    'SQL': 'Sprache zum Abfragen und Ändern von Daten in relationalen Datenbanken.',
    'Redux': 'Hält den App-Zustand an einem Ort, mit vorhersehbaren Änderungen.',
    'Jest': 'Werkzeug zum Schreiben und Ausführen von JavaScript-Tests.',
    'Testing Library': 'Testet Komponenten so, wie ein Mensch den Screen benutzt.',
    'Fastify': 'Schlankes, schnelles Node.js-Framework für APIs.',
    'Socket.IO': 'Echtzeit-Kommunikation zwischen Browser und Server.',
    'Prisma': 'Schicht zwischen Code und Datenbank mit typisierten Abfragen.',
    'Three.js': 'Bibliothek für 3D-Grafik im Browser.',
    'Claude Code': 'Programmierassistent von Anthropic, der im Terminal läuft und das Projekt liest, ändert und testet.',
    'Gemini': 'KI-Modell von Google zum Chatten, Recherchieren und Erzeugen von Code.',
    'DeepSeek': 'Offenes KI-Modell. Ich nutze es für Ideen und um Spielmechaniken besser zu verstehen.',
  } as Record<string, string>,
  used: 'Wo ich es genutzt habe', mainTools: 'Schwerpunkte', alsoTools: 'Außerdem', port: 'dieses Portfolio', goTo: 'Gehe zu',
  to: 'An', name: 'Dein Name', email: 'Deine E-Mail', msg: 'Nachricht', send: 'Nachricht senden', posted: 'Versandt',
  errName: 'Schreib deinen Namen, mindestens 2 Buchstaben.', errMail: 'Prüf die E-Mail, im Format name@domain.com.', errMsg: 'Die Nachricht braucht mindestens 10 Zeichen.',
  fail: 'Senden hat gerade nicht geklappt. Nutz die E-Mail daneben.', limit: 'Zu viele Briefe in kurzer Zeit. Versuch es später oder nutz die E-Mail daneben.', privacy: 'Name und E-Mail nutze ich nur, um dir zu antworten.', vcard: 'Kontakt speichern', copy: 'Kopieren', copied: 'Kopiert', copyFail: 'E-Mail markieren',
  cats: { front: 'Front-end', back: 'Back-end', data: 'Daten', ship: 'Auslieferung und Qualität', design: 'Design und 3D', ai: 'Künstliche Intelligenz' },
  s: {
    sobre: ['Über mich', 'Wer ich bin und woher diese Konsole kommt.'],
    projetos: ['Projekte', 'Wähl ein Spiel. Jede Disc ist ein Projekt.'],
    experiencia: ['Erfahrung', 'Der Lebenslauf kommt gedruckt heraus: Arbeit, Ausbildung und Sprachen.'],
    stack: ['Stack', 'Die Memory Card meiner Tools. Jeder Spielstand ist eins.'],
    contato: ['Kontakt', 'Hinterlass einen Brief. Für einen Job, ein Projekt oder einfach zum Reden.'],
  },
  about: 'Full-Stack-Entwickler und Designer. Ich arbeite zwischen Code und Interface-Design.',
  aboutBlocks: [
    ['Wer ich bin', 'Ich bin 21 und komme aus Ferraz de Vasconcelos in São Paulo.'],
    ['Inspiration', 'Ich sammle Videospiele, und daraus ist diese Seite entstanden. Das Menü ist ein Kreis aus 3D-Objekten und jeder Bereich ist eine Videospiel-Option.'],
    ['Als Designer', 'Heutigen Designs fehlt oft der Charakter von früher. Ein Knopf, eine Spielehülle oder ein Konsolenmenü hatten Gewicht, Textur und Persönlichkeit, und dieses Gefühl will ich auf den Bildschirm zurückbringen.'],
    ['Als Entwickler', 'Mir gefällt die Herausforderung, dieses Design in Code umzusetzen und es für die Nutzer so gut wie möglich zu machen.'],
  ] as [string, string][],
  photo: 'Foto von Tiago Alves',
  games: [
    { tag: 'Virtueller Spieltisch', st: 'Online', d: 'Virtueller Spieltisch für Tormenta 20, auf Portugiesisch. Charakterbögen, Würfe auf dem Server, Karte, Tokens und Initiative in Echtzeit.', shots: ['Spielertisch', 'Tisch der Spielleitung', 'Anmeldeseite'],
      more: [
        ['Der ganze Tisch *auf einem Bildschirm*', 'Vollständiger Charakterbogen in fünf Tabs, Würfelwürfe auf dem Server und ein Sitzungsprotokoll. Alles ändert sich live für die ganze Gruppe.'],
        ['Die Spielleitung *sieht mehr*', 'Karten, Szenen und Bestiarium, versteckte Tokens, Nebel und Lichtquellen. Im Kampf messen Lineal, Kegel und Fläche live.'],
        ['Die Gruppe kommt mit *einem Code*', 'Du erstellst die Kampagne, lädst per Code, Link oder E-Mail ein und trägst die nächste Sitzung in den Kalender ein.'],
        ['Der Tisch *passt in die Tasche*', 'Am Handy werden Karte, Bogen und Protokoll zu Tabs, und die Karte zoomt mit zwei Fingern.'],
        ['Nichts *sickert* zu den Spielern', 'Der Server baut eine Ansicht für die Spielleitung und eine für die Spieler: NPC-Bögen und versteckte Tokens erreichen nie ihren Browser. Gewürfelt wird auf dem Server, Socket.IO bringt die Änderungen an den Tisch, und die Regeln von Tormenta 20 liegen in einem eigenen Paket mit Tests.'],
      ],
    },
    { tag: 'Fan-Wand', st: 'Online', d: 'Eine Wand von Fans für Fans, um Kunst zu Hollow Knight zu finden und zu teilen. Die Seite ist auf Portugiesisch.', shots: ['Startseite', 'Wand'],
      more: [
        ['Eine Wand *von Fans für Fans*', 'Die Werke stehen in Spalten. Nach Attribut filtern, nach Titel, Beschreibung oder Autor suchen, speichern und herunterladen.'],
        ['Deine Kunst online, *ohne Spuren*', 'Du schreibst Titel, Beschreibung und Attribute. Das Bild wird zu WebP und verliert Daten wie den Standort.'],
        ['Ein Profil *in deiner Farbe*', 'Titelbild, Beiträge, Gespeichertes und Statistiken, mit der Akzentfarbe aus der Palette des Spiels.'],
        ['Begonnen *im Studium*', 'Es war mein erstes Einzelprojekt an der SPTech, 2023. Dies ist Version 2.0, komplett neu gebaut.'],
      ],
    },
    { tag: 'Fan-Hub', st: 'In Entwicklung', d: 'Ein Fan-Hub für Silksong. Statt durch einen Feed zu scrollen, läufst du über die Karte und findest an jedem Ort Fanart, Mods und Videos.', shots: ['Startbildschirm', 'Fan-Beiträge'],
      more: [
        ['Die Karte *ist der Feed*', 'Jeder Punkt auf der Karte von Pharloom bewahrt, was Fans dort gemacht haben: Fanart, Mods, kurze Texte, Videos und Audios.'],
        ['Die *Fortsetzung* der Hollow Page', 'Sie ist aus der Fanart-Wand auf der Disc nebenan entstanden und tauscht die Liste gegen ein Königreich zum Durchlaufen.'],
        ['Man kann schon *rein*', 'Startseite und Konten mit E-Mail und Passwort funktionieren bereits.'],
        ['Was *noch kommt*', 'Die Karte mit Regionen und Räumen, das Veröffentlichen von Beiträgen, Profil und Erfolge. Ein Fanprojekt ohne Verbindung zu Team Cherry.'],
      ],
    },
  ],
  exp: {
    more: {
      'exp-pwc': ['Front-end und UI von September 2023 bis April 2026: Praktikum bis Dezember 2024, danach Junior. In einer Micro-Frontend-Umgebung mit React, TypeScript, Angular und Nest.js.', 'Die Oberflächen sprachen über Axios und Fetch mit REST-APIs, der Zustand lag in Redux und der Context API. Ich habe mit Jest und Testing Library getestet, mit CI/CD-Pipelines gearbeitet, Oberflächen in Figma entworfen und Lösungen in Appian gebaut.'],
      'exp-eluti': ['Kassierer in einem Betrieb für Metallrecycling, von Juni 2020 bis März 2022.', 'Ich habe täglich die Kasse geöffnet, geschlossen und geprüft, Lieferanten nach Gewicht und Preis des Materials bezahlt, Kunden bedient und die Vorgänge erfasst.'],
      'exp-sptech': ['Systemanalyse und -entwicklung, von 2023 bis 2025.', 'Studiert während meiner Zeit bei PwC Brasil.'],
      'exp-etec': ['Technische Ausbildung, von Januar 2021 bis Juni 2022.', 'Während meiner Zeit bei ELUTI.'],
    } as Record<string, string[]>,
    work: 'Arbeit', edu: 'Ausbildung', langs: 'Sprachen', line: 'Zeitleiste',
    pwcY: 'Sep. 2023 bis Apr. 2026', pwcR: 'Junior-Entwickler, Front-end und UI, ab Jan. 2025', pwcR0: 'Praktikant, Sep. 2023 bis Dez. 2024',
    pwc: ['React, TypeScript, Angular und Nest.js in Micro-Frontends', 'REST-APIs mit Axios und Fetch; Redux und Context API', 'Jest und Testing Library; CI/CD-Pipelines', 'Interfaces in Figma und Lösungen in Appian'],
    gag: 'Bugjäger: bei PwC wurde ich gerufen, um sie zu lösen.',
    hint: 'Klicke auf eine Station, um Details zu sehen.',
    printCv: 'Lebenslauf drucken',
    printHint: 'Auf den Drucker klicken, um das PDF zu laden',
    elY: 'Jun. 2020 bis Mär. 2022', elR: 'Kassierer, Metallrecycling',
    el: ['Öffnen, Abschließen und täglicher Abgleich der Kasse', 'Bezahlung von Lieferanten nach Wiegen und Bewertung der Materialien', 'Kundenbetreuung und Erfassung aller Vorgänge'],
    spY: '2023 bis 2025', spR: 'Systemanalyse und -entwicklung', etY: 'Jan. 2021 bis Juni 2022', etR: 'Technische Ausbildung',
    lgs: [['Portugiesisch', 'Muttersprache'], ['Englisch', 'C2'], ['Deutsch', 'A2']], todos: 'Portugiesisch, Englisch und Deutsch', story: 'Wie es war', auto: 'Auf eigene Faust',
    bio: ['Ich komme aus Ferraz de Vasconcelos in der Region Alto Tietê in São Paulo. Mein Vater stammt aus Bahia, meine Großeltern mütterlicherseits aus Alagoas und Sergipe. Meine Mutter wurde schon hier in São Paulo geboren.', 'Ich bin hochbegabt und lerne sehr leicht, vor allem Sprachen.', 'Englisch habe ich selbstständig gelernt, ohne je einen eigenen Kurs besucht zu haben, und ich bin auf Niveau C2 zertifiziert.', 'Deutsch habe ich angefangen zu lernen und hole es in meinen Alltag, mit Kursen und Selbststudium, was sich schon deutlich auszahlt.'],
    sp: ['Erster Kontakt mit React und TypeScript', 'Erster Kontakt mit Spring Boot', 'Kontakt mit Android', 'Figma vertieft, hier und bei PwC Brasil', 'Datenbanken und Webprogrammierung unterrichtet'],
    et: ['Erster Kontakt mit Programmieren, Java und JavaScript', 'PHP mit Laravel', 'React Native', 'Klassensprecher im zweiten und dritten Semester'],
    aut: ['Dart und Flutter'],
  },
  contact: 'Für einen Job oder ein Projekt schreib den Brief oder melde dich direkt.',
};

export const TX: Record<Lang, Tx> = { pt, en, de };

/** fotos: uma ou duas por bloco de texto da tela do projeto, na mesma ordem de `more` */
export type Game = { n: string; c: string; lomba: string; bg: string; fg: string; sc: string; play: string; code: string; img: string[]; k: string[]; fotos: string[][] };
export const GAMES: Game[] = [
  { n: 'Thurisan', c: '#d9a514', lomba: '#d4a53a', bg: '#1a1220', fg: '#f2c75c', sc: '#3c9a4c', play: 'https://thurisan.com.br', img: ['/console/t2.jpg', '/console/t3.jpg', '/console/t1.jpg'], code: '', k: ['React', 'TypeScript', 'Vite', 'Fastify', 'Prisma', 'Socket.IO', 'PostgreSQL'], fotos: [['t-jogador-c', 't-jogador'], ['t-mestre-c', 't-mestre'], ['t-campanhas-c', 't-campanhas'], ['t-celular'], ['t-login-c', 't-login']] },
  { n: 'Hollow Page', c: '#3f7fb8', lomba: '#3f7fb8', bg: '#0a0d1c', fg: '#f3f5fb', sc: '#3c9a4c', play: 'https://hollow-page.onrender.com', img: ['/console/o1.jpg', '/console/o2.jpg'], code: 'https://github.com/tialvesdev/hollow-page', k: ['React', 'TypeScript', 'Vite', 'Node.js', 'Express', 'PostgreSQL'], fotos: [['o-artes', 'o-mural'], ['o-conta'], [], ['o-secoes', 'o-inicio']] },
  { n: 'Pharloom', c: '#b5272d', lomba: '#b5272d', bg: '#0c0706', fg: '#f3eee8', sc: '#f2aa57', play: '', img: ['/console/h2.jpg', '/console/h1.jpg'], code: 'https://github.com/tialvesdev/hollow-page-pharloom', k: ['React', 'Redux Toolkit', 'Java', 'Spring Boot', 'PostgreSQL'], fotos: [['p-regioes', 'p-mapa'], ['o-inicio'], ['p-conta', 'p-capa'], ['p-sala']] },
];

export type Cat = keyof Tx['cats'];
/** Uma cor por área, usada no quadradinho da Stack. */
export const CATC: Record<Cat, string> = { front: '#3a7fd6', back: '#3c9a4c', data: '#a259ff', ship: '#f08a24', design: '#e0457b', ai: '#d97757' };
export type Tool = { n: string; c: string; where: string[]; cat: Cat };
/* As 8 primeiras dão nome e cor à carga do boot e aos estilhaços do menu. PORT vira "este portfólio" no idioma da vez. */
const T = (n: string, c: string, where: string[], cat: Cat): Tool => ({ n, c, where, cat });
export const TOOLS: Tool[] = [
  T('React', '#5ec8e8', ['PwC Brasil', 'Thurisan', 'Hollow Page', 'Pharloom'], 'front'),
  T('TypeScript', '#3a7fd6', ['PwC Brasil', 'Thurisan', 'Hollow Page'], 'front'),
  T('Angular', '#d92b25', ['PwC Brasil'], 'front'),
  T('Java', '#f08a24', ['Pharloom'], 'back'),
  T('Spring Boot', '#3c9a4c', ['Pharloom'], 'back'),
  T('Node.js', '#7cb342', ['Hollow Page'], 'back'),
  T('Figma', '#a259ff', ['PwC Brasil', 'PORT'], 'design'),
  T('Docker', '#2b8fd0', ['Hollow Page'], 'ship'),
  T('CI/CD', '#23a495', ['PwC Brasil'], 'ship'),
  T('Vite', '#646cff', ['Thurisan', 'Hollow Page'], 'front'),
  T('Nest.js', '#e0234e', ['PwC Brasil'], 'back'),
  T('PostgreSQL', '#336791', ['Thurisan', 'Hollow Page', 'Pharloom'], 'data'),
  T('SQL', '#2f6fb0', ['Thurisan', 'Hollow Page', 'Pharloom'], 'data'),
  T('Redux', '#7a5ac8', ['PwC Brasil', 'Pharloom'], 'front'),
  T('Jest', '#a8326e', ['PwC Brasil'], 'ship'),
  T('Testing Library', '#e33332', ['PwC Brasil'], 'ship'),
  T('Fastify', '#e8912a', ['Thurisan'], 'back'),
  T('Socket.IO', '#1fb38f', ['Thurisan'], 'back'),
  T('Prisma', '#5a67d8', ['Thurisan'], 'data'),
  T('Three.js', '#049ef4', ['PORT'], 'design'),
  T('Claude Code', '#d97757', ['PORT', 'Thurisan'], 'ai'),
  T('Gemini', '#4285f4', ['PORT', 'Thurisan'], 'ai'),
  T('DeepSeek', '#4d6bfe', [], 'ai'),
];

/** Para onde cada "Onde usei" leva. Sem entrada, o item fica só como texto. */
export type Jump = { sec: SecId; game?: number; anchor?: string };
export const WHERE_TO: Record<string, Jump> = {
  'PwC Brasil': { sec: 'experiencia', anchor: 'exp-pwc' },
  Thurisan: { sec: 'projetos', game: 0 },
  'Hollow Page': { sec: 'projetos', game: 1 },
  Pharloom: { sec: 'projetos', game: 2 },
  PORT: { sec: 'sobre' },
};

export const CONTATO = { email: 'tialves.dev@gmail.com', github: 'https://github.com/tialvesdev', linkedin: 'https://www.linkedin.com/in/ti-alves/' };

/** Escola: como foi cada uma (o que aprendi está nos tópicos, em exp.sp e exp.et). */
export const ESCOLA: Record<'exp-sptech' | 'exp-etec', Record<Lang, { story: string[] }>> = {
  'exp-sptech': {
    pt: { story: [
      'Fiz parte de uma organização criada pelos próprios alunos para ensinar programação a quem entrava na faculdade sem nunca ter programado. Dei aula de banco de dados e de programação web: HTML, CSS e JavaScript.',
      'No ano e meio de estágio na PwC Brasil, passei por uma simbiose entre a empresa e a SPTech: as duas se mantinham em contato, trocavam feedbacks sobre mim e me guiavam para um bom plano de carreira.',
    ] },
    en: { story: [
      'I was part of an organisation the students created to teach programming to people who arrived at college having never coded. I taught databases and web programming: HTML, CSS and JavaScript.',
      'During the year and a half I interned at PwC Brasil, the company and SPTech worked together on my development: they stayed in touch, exchanged feedback about me and guided me towards a good career plan.',
    ] },
    de: { story: [
      'Ich war Teil einer von Studierenden gegründeten Organisation, die denen Programmieren beibrachte, die ohne Vorkenntnisse ins Studium kamen. Ich habe Datenbanken und Webprogrammierung unterrichtet: HTML, CSS und JavaScript.',
      'In den anderthalb Jahren meines Praktikums bei PwC Brasil haben das Unternehmen und die SPTech zusammengearbeitet: Sie blieben in Kontakt, tauschten Feedback über mich aus und begleiteten mich zu einem guten Karriereplan.',
    ] },
  },
  'exp-etec': {
    pt: { story: [
      'Foi onde comecei a programar e onde me encontrei no front-end.',
      'Fui líder de classe por um ano, no segundo e no terceiro semestre.',
    ] },
    en: { story: [
      'It is where I started coding and where I found my place in front-end.',
      'I was class representative for a year, in the second and third semesters.',
    ] },
    de: { story: [
      'Dort habe ich angefangen zu programmieren und mich im Front-End gefunden.',
      'Ein Jahr lang war ich Klassensprecher, im zweiten und dritten Semester.',
    ] },
  },
};
