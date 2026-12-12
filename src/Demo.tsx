import type { CSSProperties } from 'react';

// Página /demo: el panel de control de Cordada, navegable, con la vuelta a la landing y su CTA.
//
// Existe solo en español porque el panel que muestra (public/demo/panel.html, generado desde el
// mockup aprobado por scripts/generar-demo.mjs) está solo en español: una barra en inglés sobre un
// panel en español prometería una versión que no hay. El menú de /en enlaza acá con hreflang="es".

// El mismo botón del menú de la landing, con sus mismos estilos (allá son inline, del diseño). Un
// test compara los dos, así que si el diseño cambia el suyo, este se entera.
const BOTON: CSSProperties = { background: '#0F1020', color: '#FFFFFF', fontWeight: '700', padding: '11px 18px', borderRadius: '999px', textDecoration: 'none', minHeight: '44px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', gap: '8px' };
const PUNTO: CSSProperties = { width: '8px', height: '8px', borderRadius: '50%', background: '#B4CC3A' };

export function Demo() {
  return (
    <div className="cd-demo">
      <header className="cd-demo__barra">
        {/* En el celular queda a la vista solo la flecha: el texto sigue siendo el nombre del enlace. */}
        <a href="/" className="cd-demo__volver"><span aria-hidden="true">←</span><span className="cd-demo__volver-texto">Volver a Cordada</span></a>
        <div className="cd-demo__mensaje">
          <h1>Navegando el panel de control de Cordada</h1>
          <p>Demo con empresas y datos de ejemplo</p>
        </div>
        {/* A la sección final de la landing, la misma a la que lleva el botón de su menú. */}
        <a href="/#empezar" className="cd-btn" style={BOTON}>{'Empezar un proyecto '}<span aria-hidden="true" style={PUNTO}></span></a>
      </header>
      <main className="cd-demo__panel">
        <iframe src="/demo/panel.html" title="Panel de control de Cordada" allow="fullscreen" allowFullScreen />
      </main>
    </div>
  );
}
