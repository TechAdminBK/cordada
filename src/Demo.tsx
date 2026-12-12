import type { CSSProperties } from 'react';
import type { Lang } from './App';

// Páginas /demo y /en/demo: el panel de control de Cordada, navegable, con la vuelta a la landing y
// su CTA. Cada idioma muestra su panel y vuelve a su landing. Los dos paneles (public/demo/) los
// genera scripts/generar-demo.mjs desde el mockup aprobado.
const TEXTOS = {
  es: {
    landing: '/',
    volver: 'Volver a Cordada',
    titulo: 'Navegando el panel de control de Cordada',
    nota: 'Demo con empresas y datos de ejemplo',
    cta: 'Empezar un proyecto ',
    panel: '/demo/panel.html',
    tituloPanel: 'Panel de control de Cordada',
  },
  en: {
    landing: '/en',
    volver: 'Back to Cordada',
    titulo: 'Exploring the Cordada control panel',
    nota: 'Demo with sample companies and data',
    cta: 'Start a project ',
    panel: '/demo/panel-en.html',
    tituloPanel: 'Cordada control panel',
  },
} as const;

// El mismo botón del menú de la landing, con sus mismos estilos (allá son inline, del diseño). Un
// test compara los dos, así que si el diseño cambia el suyo, este se entera.
const BOTON: CSSProperties = { background: '#0F1020', color: '#FFFFFF', fontWeight: '700', padding: '11px 18px', borderRadius: '999px', textDecoration: 'none', minHeight: '44px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', gap: '8px' };
const PUNTO: CSSProperties = { width: '8px', height: '8px', borderRadius: '50%', background: '#B4CC3A' };

export function Demo({ lang }: { lang: Lang }) {
  const x = TEXTOS[lang];
  return (
    <div className="cd-demo">
      <header className="cd-demo__barra">
        {/* En el celular queda a la vista solo la flecha: el texto sigue siendo el nombre del enlace. */}
        <a href={x.landing} className="cd-demo__volver"><span aria-hidden="true">←</span><span className="cd-demo__volver-texto">{x.volver}</span></a>
        <div className="cd-demo__mensaje">
          <h1>{x.titulo}</h1>
          <p>{x.nota}</p>
        </div>
        {/* A la sección final de la landing, la misma a la que lleva el botón de su menú. */}
        <a href={`${x.landing}#empezar`} className="cd-btn" style={BOTON}>{x.cta}<span aria-hidden="true" style={PUNTO}></span></a>
      </header>
      <main className="cd-demo__panel">
        <iframe src={x.panel} title={x.tituloPanel} allow="fullscreen" />
      </main>
    </div>
  );
}
