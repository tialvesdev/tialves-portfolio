/* O que fiz com cada ferramenta, por lugar: [português, inglês, alemão]. Só o que está nos projetos e no currículo. */
export const USES: Record<string, Record<string, [string, string, string]>> = {
  React: {
    'PwC Brasil': ['Telas e componentes do front-end em micro-frontends.', 'Front-end screens and components in micro-frontends.', 'Oberflächen und Komponenten im Front-end mit Micro-Frontends.'],
    Thurisan: ['A mesa inteira: ficha, mapa, tokens, iniciativa e diário de rolagens.', 'The whole table: sheet, map, tokens, initiative and roll log.', 'Der ganze Tisch: Charakterbogen, Karte, Tokens, Initiative und Würfeltagebuch.'],
    'Hollow Page': ['O mural em colunas, com filtros, pesquisa e publicação.', 'The wall in columns, with filters, search and publishing.', 'Die Wand in Spalten, mit Filtern, Suche und Veröffentlichen.'],
    Pharloom: ['A página inicial e as telas de entrar e criar conta.', 'The home page and the sign in and sign up screens.', 'Die Startseite und die Seiten zum Anmelden und Registrieren.'],
  },
  TypeScript: {
    'PwC Brasil': ['O código das telas em React e Angular.', 'The code behind the React and Angular screens.', 'Der Code der Oberflächen in React und Angular.'],
    Thurisan: ['Front, servidor e as regras de Tormenta 20.', 'Front end, server and the Tormenta 20 rules.', 'Front-end, Server und die Regeln von Tormenta 20.'],
    'Hollow Page': ['Front, API e um pacote compartilhado entre os dois.', 'Front end, API and a package shared by both.', 'Front-end, API und ein gemeinsames Paket für beide.'],
  },
  Angular: {
    'PwC Brasil': ['Telas dentro do ambiente de micro-frontends.', 'Screens inside the micro-frontend setup.', 'Oberflächen in der Micro-Frontend-Umgebung.'],
  },
  Java: {
    Pharloom: ['A API do projeto, em Java 21.', 'The project API, in Java 21.', 'Die API des Projekts, in Java 21.'],
  },
  'Spring Boot': {
    Pharloom: ['As contas e a sessão: Spring Security, JPA, Flyway e token JWT.', 'Accounts and sessions: Spring Security, JPA, Flyway and JWT.', 'Konten und Sitzungen: Spring Security, JPA, Flyway und JWT.'],
  },
  'Node.js': {
    'Hollow Page': ['A API com Express: contas, publicações e envio de imagens.', 'The Express API: accounts, posts and image uploads.', 'Die API mit Express: Konten, Beiträge und Bild-Uploads.'],
  },
  Figma: {
    'PwC Brasil': ['Desenho das interfaces antes de virarem código.', 'Designing the interfaces before they became code.', 'Entwurf der Oberflächen, bevor sie Code wurden.'],
    PORT: ['Rascunhos de telas deste portfólio.', 'Screen drafts for this portfolio.', 'Entwürfe für die Seiten dieses Portfolios.'],
  },
  Docker: {
    'Hollow Page': ['O ambiente de desenvolvimento com o banco em contêiner.', 'A local development setup with the database in a container.', 'Lokale Entwicklungsumgebung mit der Datenbank im Container.'],
  },
  'CI/CD': {
    'PwC Brasil': ['Trabalho com pipelines que testam e publicam o código.', 'Working with pipelines that test and ship the code.', 'Arbeit mit Pipelines, die den Code testen und ausliefern.'],
  },
  Vite: {
    Thurisan: ['Servidor de desenvolvimento e build do front.', 'Development server and front-end build.', 'Entwicklungsserver und Build des Front-ends.'],
    'Hollow Page': ['Servidor de desenvolvimento e build do front.', 'Development server and front-end build.', 'Entwicklungsserver und Build des Front-ends.'],
  },
  'Nest.js': {
    'PwC Brasil': ['Serviços em Node.js no ambiente de micro-frontends.', 'Node.js services in the micro-frontend setup.', 'Node.js-Dienste in der Micro-Frontend-Umgebung.'],
  },
  PostgreSQL: {
    Thurisan: ['Guarda as campanhas, as fichas e os mapas.', 'Stores campaigns, character sheets and maps.', 'Speichert Kampagnen, Charakterbögen und Karten.'],
    'Hollow Page': ['Guarda as contas e as publicações.', 'Stores accounts and posts.', 'Speichert Konten und Beiträge.'],
    Pharloom: ['Guarda as contas, com migrações em Flyway.', 'Stores accounts, with Flyway migrations.', 'Speichert Konten, mit Migrationen über Flyway.'],
  },
  SQL: {
    Thurisan: ['A base do modelo de dados de campanhas e fichas.', 'The basis of the campaign and sheet data model.', 'Grundlage des Datenmodells für Kampagnen und Bögen.'],
    'Hollow Page': ['Consultas e migrações das publicações.', 'Queries and migrations for the posts.', 'Abfragen und Migrationen für die Beiträge.'],
    Pharloom: ['Migrações do banco escritas para o Flyway.', 'Database migrations written for Flyway.', 'Datenbank-Migrationen für Flyway.'],
  },
  Redux: {
    'PwC Brasil': ['Estado compartilhado das telas, junto com a Context API.', 'Shared screen state, together with the Context API.', 'Gemeinsamer Zustand der Oberflächen, zusammen mit der Context API.'],
    Pharloom: ['Redux Toolkit com RTK Query para falar com a API.', 'Redux Toolkit with RTK Query to talk to the API.', 'Redux Toolkit mit RTK Query für die API.'],
  },
  Jest: {
    'PwC Brasil': ['Testes do front-end.', 'Front-end tests.', 'Tests im Front-end.'],
  },
  'Testing Library': {
    'PwC Brasil': ['Testes de componentes do jeito que a pessoa usa a tela.', 'Component tests that use the screen the way a person does.', 'Komponententests, die die Seite wie ein Mensch benutzen.'],
  },
  Fastify: {
    Thurisan: ['A API da mesa, que decide o que cada papel pode ver.', 'The table API, which decides what each role can see.', 'Die API des Tisches, die festlegt, was jede Rolle sieht.'],
  },
  'Socket.IO': {
    Thurisan: ['Leva as mudanças para o grupo em tempo real.', 'Pushes changes to the group in real time.', 'Bringt Änderungen in Echtzeit zur Gruppe.'],
  },
  Prisma: {
    Thurisan: ['Acesso ao PostgreSQL com consultas tipadas.', 'Typed queries to PostgreSQL.', 'Typisierte Abfragen an PostgreSQL.'],
  },
  'Claude Code': {
    PORT: ['Usei na construção deste portfólio.', 'I used it to build this portfolio.', 'Ich habe es beim Bau dieses Portfolios genutzt.'],
    Thurisan: ['Usei também no Thurisan.', 'I used it on Thurisan too.', 'Ich habe es auch bei Thurisan genutzt.'],
  },
  Gemini: {
    PORT: ['Suporte secundário para codificação.', 'Secondary support for coding.', 'Zweite Unterstützung beim Programmieren.'],
    Thurisan: ['Suporte secundário para codificação.', 'Secondary support for coding.', 'Zweite Unterstützung beim Programmieren.'],
  },
  'Three.js': {
    PORT: ['Toda a cena 3D: o menu em anel, as caixas, os CDs e os logos.', 'The whole 3D scene: the ring menu, the cases, the discs and the logos.', 'Die ganze 3D-Szene: Ringmenü, Hüllen, Discs und Logos.'],
  },
};
