import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { inject } from '@vercel/analytics';
import { App } from './App';
import { esProduccion, iniciarMedicion } from './lib/medicion';
import './generated/base.css';
import './contacto.css';
import './demo.css';

const raiz = document.getElementById('root')!;
// La ruta real del navegador: de ella salen el idioma, la página de la demo y, con el formulario
// activo, la del aviso. El prerender le pasa a App la misma ruta (src/entry-server.tsx).
const arbol = (
  <StrictMode>
    <App ruta={window.location.pathname} />
  </StrictMode>
);

// El build deja el contenido ya escrito en el HTML (scripts/prerender.mjs): ahí se hidrata. En
// desarrollo el root viene vacío y se monta de cero.
if (raiz.hasChildNodes()) hydrateRoot(raiz, arbol);
else createRoot(raiz).render(arbol);

// Visitas y errores (src/lib/medicion.ts). Después de montar: no demora la primera pintura. Sentry
// se pide con import() para que quede fuera del paquete principal.
void iniciarMedicion({
  produccion: esProduccion(import.meta.env.PROD, import.meta.env.VITE_VERCEL_ENV),
  dsn: import.meta.env.VITE_SENTRY_DSN,
  entorno: 'production',
  inyectarAnalytics: inject,
  cargarSentry: () => import('./lib/medicion-sentry'),
});
