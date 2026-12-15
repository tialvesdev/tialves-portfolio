import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { PAGINAS, SITE } from './seo';

/** Um index.html por endereço, cada um com seu título e sua imagem de prévia; e o sitemap. */
function paginas(): Plugin {
  return {
    name: 'paginas',
    apply: 'build',
    closeBundle() {
      const base = readFileSync('dist/index.html', 'utf8');
      const home = PAGINAS[0];
      for (const p of PAGINAS.slice(1)) {
        const url = `${SITE}/${p.rota}`;
        const html = base
          .replace('<html lang="pt-BR">', `<html lang="${p.lang}">`)
          .split(home.titulo).join(p.titulo)
          .split(home.descricao).join(p.descricao)
          .split(home.imagem).join(p.imagem)
          .replace(`rel="canonical" href="${SITE}/"`, `rel="canonical" href="${url}"`)
          .replace(`property="og:url" content="${SITE}/"`, `property="og:url" content="${url}"`)
          .replace('content="pt_BR"', `content="${p.lang === 'en' ? 'en_US' : p.lang === 'de' ? 'de_DE' : 'pt_BR'}"`);
        mkdirSync(`dist/${p.rota}`, { recursive: true });
        writeFileSync(`dist/${p.rota}/index.html`, html);
      }
      const urls = PAGINAS.map((p) => `  <url><loc>${SITE}/${p.rota}</loc></url>`).join('\n');
      writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    },
  };
}

// /api é encaminhado para o Spring Boot (backend/) em desenvolvimento.
export default defineConfig({
  plugins: [react(), paginas()],
  // bundles em /static para não misturar com os PNGs de public/assets
  build: {
    assetsDir: 'static',
    /* o motor 3D e o React mudam pouco: em arquivos separados, ficam no cache entre uma publicação e outra */
    rollupOptions: { output: { manualChunks: { three: ['three'], react: ['react', 'react-dom'] } } },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
      /* as fontes dos projetos vêm dos sites publicados (ver src/console/fontes.ts) */
      '/fonte/thurisan': { target: 'https://thurisan.com.br', changeOrigin: true, rewrite: (p) => p.replace('/fonte/thurisan', '') },
      '/fonte/hollow': { target: 'https://hollow-page.onrender.com', changeOrigin: true, rewrite: (p) => p.replace('/fonte/hollow', '') },
    },
  },
});
