import { useEffect } from 'react';
import './ui/theme.css';
import './showcase/showcase.css';
import App from './App';

/** Catálogo do UI kit (antiga página inicial), agora em /kit. */
export default function KitPage() {
  useEffect(() => {
    document.body.classList.add('gx-root');
    document.title = 'Ateliê Gótico · UI Kit';
    /* as fontes do kit antigo só são pedidas aqui, não no portfólio */
    const fontes = document.createElement('link');
    fontes.rel = 'stylesheet';
    fontes.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DotGothic16&family=Jost:wght@400;500;700&family=Silkscreen&family=Jacquard+24&family=Mr+Dafoe&family=Pixelify+Sans:wght@400;600&display=swap';
    document.head.appendChild(fontes);
    const robos = document.createElement('meta');
    robos.name = 'robots';
    robos.content = 'noindex';
    document.head.appendChild(robos);
    return () => document.body.classList.remove('gx-root');
  }, []);
  return <App />;
}
