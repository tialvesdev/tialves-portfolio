/* Título, descrição e imagem de prévia de cada endereço. O build gera um index.html para cada um,
   porque quem monta a prévia de um link (WhatsApp, LinkedIn) não roda o JavaScript da página. */
export const SITE = 'https://www.tialves.com.br';

export type Pagina = { rota: string; lang: string; titulo: string; descricao: string; imagem: string; alt: string };

const p = (rota: string, titulo: string, descricao: string, imagem = rota || 'inicio', lang = 'pt-BR'): Pagina => ({
  rota, lang, titulo, descricao, imagem: `/og/${imagem}.jpg`, alt: titulo,
});

export const PAGINAS: Pagina[] = [
  p('', 'Tiago Alves, desenvolvedor full stack e designer', 'Meu portfólio liga como um videogame. Escolha um objeto e explore.'),
  p('sobre', 'Sobre Tiago Alves', 'Quem eu sou e de onde veio este console.'),
  p('projetos', 'Projetos de Tiago Alves', 'Thurisan, Hollow Page e Pharloom, na estante de jogos.'),
  p('experiencia', 'Experiência de Tiago Alves', 'PwC Brasil, SPTech e o currículo em PDF.'),
  p('stack', 'Stack de Tiago Alves', 'React, TypeScript, Java, Spring Boot e o que mais eu uso.'),
  p('contato', 'Fale com Tiago Alves', 'Escreva uma carta pelo site ou use o e-mail.'),
  p('en', 'Tiago Alves, full stack developer and designer', 'My portfolio boots like a video game. Pick an object and explore.', 'en', 'en'),
  p('de', 'Tiago Alves, Full-Stack-Entwickler und Designer', 'Mein Portfolio startet wie ein Videospiel. Wähl ein Objekt aus und schau dich um.', 'en', 'de'),
];
