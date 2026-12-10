import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';

// O portfólio é o console low-poly; o catálogo de componentes do kit fica em /kit.
const isKit = window.location.pathname.replace(/\/+$/, '') === '/kit';
const Page = isKit ? lazy(() => import('./KitPage')) : lazy(() => import('./console/ConsoleApp'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  </StrictMode>,
);
