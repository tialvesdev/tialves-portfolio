# Portfólio TiAlves

Meu portfólio liga como um videogame: o menu é um círculo de objetos 3D, e cada objeto abre uma seção.

**No ar em [www.tialves.com.br](https://www.tialves.com.br)**

[![Menu do portfólio: controle, disco, impressora, portátil e caixa de correio em 3D](frontend/public/og/inicio.jpg)](https://www.tialves.com.br)

Conceito, identidade visual, interface e código são meus. O front-end é em **React, TypeScript e Three.js**, e a API de contato em **Java e Spring Boot**.

## O que tem no site

| Seção | Objeto no menu | Conteúdo |
|---|---|---|
| Sobre | Controle | Quem eu sou e de onde veio a ideia do site |
| Projetos | Disco | Uma estante de jogos em que cada disco é um projeto |
| Experiência | Impressora | Trabalho, formação, idiomas e o currículo em PDF |
| Stack | Portátil | Um cartão de memória em que cada save é uma ferramenta |
| Contato | Caixa de correio | Uma carta que chega ao meu e-mail |

- **Três idiomas:** português, inglês (`/en`) e alemão (`/de`).
- **Modo claro e noturno**, com botões para desligar o som e o efeito de TV.
- **Navegação** por mouse, toque ou teclado, com suporte a `prefers-reduced-motion`.
- **Endereço próprio por seção**, com título e imagem de prévia para links compartilhados.
- **Impressão:** `Ctrl+P` imprime o currículo.

No menu, tente: cima, cima, baixo, baixo, esquerda, direita, esquerda, direita, B, A.

## Tecnologias

- **Front-end:** React 18, TypeScript, Three.js e Vite
- **Back-end:** Java 21, Spring Boot 3.3 e Maven
- **E-mail:** Resend
- **Publicação:** Vercel (site), Render com Docker (API) e GitHub Actions (integração contínua)

## Como rodar

Você precisa de Node.js 22, Java 21 e Maven.

**API**, na porta 8080:

```bash
cd backend
mvn spring-boot:run
```

**Site**, na porta 5173, em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O Vite encaminha `/api` para a porta 8080, então não é preciso definir `VITE_API_URL` em desenvolvimento. Sem `RESEND_API_KEY`, a API aceita as mensagens e só registra no log que elas chegaram.

Para conferir antes de publicar:

```bash
cd backend && mvn test
```

```bash
cd frontend && npm run build
```

## Estrutura

```
frontend/
  src/console/       o site: menu, seções, sons e textos nos três idiomas
  src/console/three/ a cena 3D: abertura, modelos e palco
  src/api/           cliente da API
  seo.ts             título, descrição e imagem de prévia de cada endereço
  vercel.json        cabeçalhos de segurança, cache e redirecionamentos internos
backend/             API em Spring Boot
render.yaml          configuração da API no Render
.github/workflows/   integração contínua e aviso de queda do site
```

## API

| Método | Rota | Resposta |
|---|---|---|
| GET | `/api/profile` | Perfil; o site também usa esta rota para acordar a API |
| GET | `/api/projects?tag=` | Projetos, com filtro opcional por tag |
| GET | `/api/projects/{id}` | Um projeto, ou 404 se não existir |
| GET | `/api/skills` | Habilidades |
| POST | `/api/contact` | Envia a mensagem do formulário |

O contato responde `201` quando a mensagem é aceita, `400` com os erros de cada campo, `413` se o envio passar de 16 KB, `429` se passar do limite e `502` se o e-mail não sair.

**Proteções do formulário:** 5 mensagens por hora para cada visitante, 60 por dia no total, campo isca contra robôs e limite de tamanho.

## Publicação

A `main` publica direto em produção. Antes disso, a integração contínua compila o site, roda os testes da API e procura vulnerabilidades nas dependências do front-end.

**API no Render:** crie um Blueprint a partir do repositório, que lê o `render.yaml`, e preencha:

| Variável | Para que serve |
|---|---|
| `RESEND_API_KEY` | Chave da conta no [Resend](https://resend.com) |
| `CORS_ALLOWED_ORIGINS` | Endereços do site que podem chamar a API, separados por vírgula |
| `CONTACT_TO` | E-mail que recebe as mensagens |
| `CONTACT_FROM` | Remetente; exige um domínio verificado no Resend |

Sem `CONTACT_FROM`, o remetente de teste do Resend só entrega para o e-mail dono da conta.

**Site na Vercel:** importe o repositório com **Root Directory** `frontend` e defina `VITE_API_URL` com o endereço da API terminado em `/api`.

Se for usar outro domínio, troque também o endereço do site em `frontend/seo.ts` e `frontend/index.html`, e o da API na política de segurança do `frontend/vercel.json`.

## Versão anterior

A primeira versão era um castelo gótico em pixel art. O código dela continua em `frontend/src/castle/`, e o catálogo de componentes que ela usava está em [`/kit`](https://www.tialves.com.br/kit).

## Contato

[LinkedIn](https://www.linkedin.com/in/ti-alves/) · [tialves.dev@gmail.com](mailto:tialves.dev@gmail.com)
