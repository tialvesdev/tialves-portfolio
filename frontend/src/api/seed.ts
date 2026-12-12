import type { Profile, Project, Skill } from './types';

/**
 * Dados locais usados quando a API Spring Boot está desligada.
 * Mantenha em sincronia com backend/src/main/java/dev/tiago/portfolio/service/PortfolioSeed.java.
 * Os níveis de habilidade são valores de exemplo: ajuste antes de publicar.
 */
export const seedProfile: Profile = {
  name: 'Tiago Alves da Silva',
  role: 'Desenvolvedor Full Stack',
  tagline: 'Interfaces em React e TypeScript, APIs em Java e Spring Boot.',
  location: 'Brasil',
  links: [
    { label: 'Projetos', href: '#projetos' },
    { label: 'Contato', href: '#contato' },
  ],
};

export const seedProjects: Project[] = [
  {
    id: 'thurisan',
    title: 'Thurisan',
    description: 'Mesa virtual para Tormenta 20, em português. Fichas, rolagens no servidor, mapa, tokens e iniciativa em tempo real.',
    tags: ['React', 'TypeScript', 'Vite', 'Fastify', 'Prisma', 'Socket.IO', 'PostgreSQL'],
    room: 'save',
    featured: true,
    status: 'PUBLISHED',
    repoUrl: null,
    liveUrl: 'https://thurisan.com.br',
  },
  {
    id: 'portfolio-api',
    title: 'API do Portfólio',
    description: 'Back-end Spring Boot que serve perfil, projetos e habilidades e recebe mensagens de contato com validação.',
    tags: ['Java 21', 'Spring Boot', 'REST'],
    room: 'atelie_arquiteto',
    featured: false,
    status: 'IN_PROGRESS',
    repoUrl: null,
    liveUrl: null,
  },
  {
    id: 'proximo-projeto',
    title: 'Próximo projeto',
    description: 'Espaço reservado. Cadastre seus projetos em PortfolioSeed.java e eles aparecem aqui.',
    tags: [],
    room: 'vitral',
    featured: false,
    status: 'PLANNED',
    repoUrl: null,
    liveUrl: null,
  },
];

export const seedSkills: Skill[] = [
  { name: 'React', level: 80, category: 'FRONTEND', tone: 'ciano' },
  { name: 'TypeScript', level: 75, category: 'FRONTEND', tone: 'ciano' },
  { name: 'Java', level: 75, category: 'BACKEND', tone: 'carmim' },
  { name: 'Spring Boot', level: 70, category: 'BACKEND', tone: 'carmim' },
  { name: 'UI / pixel art', level: 70, category: 'TOOLS', tone: 'ouro' },
];
