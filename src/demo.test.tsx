// La demo del panel (/demo): el archivo generado, la página con su mensaje y su CTA, el enlace del
// menú de la landing y lo que escribe el prerender.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { StrictMode } from 'react';
import { cleanup, render as montar, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App, RUTA_DEMO } from './App';
import { render } from './entry-server';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { construirDemo, convertir } from '../scripts/generar-demo.mjs';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { conBreakPoint, conDemo } from '../scripts/generar-landing.mjs';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { archivoDe, conCabecera, PAGINA_DEMO, PAGINAS, RUTA_AVISO, RUTA_DEMO as RUTA_DEL_PRERENDER, rutasAEscribir, URL_SITIO } from '../scripts/prerender.mjs';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const RAIZ = join(__dirname, '..');
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');
const sinCR = (s: string) => s.replace(/\r\n/g, '\n');
const ENV = { VITE_SUPABASE_URL: 'https://proj.supabase.co', VITE_SUPABASE_ANON_KEY: 'anon-test' };
const menu = (html: string) => html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
const boton = (html: string, href: string) => {
  const desde = html.indexOf(`<a href="${href}" class="cd-btn"`);
  expect(desde).toBeGreaterThan(-1);
  return html.slice(desde, html.indexOf('</a>', desde)).replace(`href="${href}"`, '');
};

describe('public/demo/panel.html sale del mockup aprobado', () => {
  const panel: string = construirDemo();

  it('está al día con el generador (si falla: node scripts/generar-demo.mjs)', () => {
    expect(sinCR(leer('public/demo/panel.html'))).toBe(panel);
  });

  it('lleva su título, no se indexa, apunta a /demo y no dice que es un mockup', () => {
    expect(panel.match(/<title>[^<]*<\/title>/g)).toEqual(['<title>Panel de control de Cordada, demo</title>']);
    expect(panel).toContain('<meta name="robots" content="noindex">');
    expect(panel).toContain(`<link rel="canonical" href="${URL_SITIO}/demo">`);
    expect(panel).toContain('Demo con empresas y datos de ejemplo. Tocá un pedido');
    expect(panel).not.toMatch(/mockup|\bv\d+\b|claude:search/i);
  });

  // Pedido de Gustavo: las empresas de la demo van sin país; queda solo la cantidad.
  it('no nombra ningún país y conserva cuántos son', () => {
    const paises = ['Colombia', 'Estados Unidos', 'EE. UU.', 'México', 'Argentina', 'Chile', 'Brasil'];
    expect(paises.filter((p) => panel.includes(p))).toEqual([]);
    expect(panel).toContain('24 empresas en 6 países');
  });

  // Medido en el navegador: con el nombre a la vista, «Comparar» lo pisa o le queda pegado hasta 389 px y de
  // 821 a 939; en 390 y en 940 ya entra. Límites exactos: un píxel de más esconde el nombre sin motivo.
  it('donde no entra el nombre, el logo queda en sus barras y conserva el nombre para el lector de pantalla', () => {
    expect(panel).toContain('<p class="brand"><i></i><i></i><i></i><span>CORDADA</span></p>');
    const [, hasta, desde, fin, regla] = /@media\(max-width:(\d+)px\),\(min-width:(\d+)px\) and \(max-width:(\d+)px\)\{\.brand span\{([^}]*)\}\}/.exec(panel) ?? [];
    expect([hasta, desde, fin]).toEqual(['389', '821', '939']);
    // Sin esto el nombre se sale de su caja y vuelve a acercarse al botón entre 940 y 960 px.
    expect(panel).toContain('.brand span{min-width:auto}@media');
    expect(regla).toMatch(/position:absolute.*clip-path:inset\(50%\)/);
    expect(regla).not.toMatch(/display|visibility/);
  });

  it('falla, en vez de publicar a medias, si el mockup cambia de forma', () => {
    const base = '<title>Cordada en vivo · v8</title><meta name="claude:search" content="x"><p>Mockup v8, con datos de ejemplo.</p><i></i>CORDADA</p>@media(max-height:660px){#work{display:none}}\n</style>';
    expect(() => convertir(base)).not.toThrow();
    expect(() => convertir(base.replace('en vivo', ''))).toThrow(/el título/);
    expect(() => convertir(base.replace('claude:search', 'otra'))).toThrow(/claude:search/);
    expect(() => convertir(base.replace('con datos', 'sin datos'))).toThrow(/la nota al pie/);
    expect(() => convertir(base.replace('CORDADA', 'OTRO'))).toThrow(/el nombre del logo/);
    expect(() => convertir(base.replace('660px', '700px'))).toThrow(/el fin de los estilos/);
    expect(() => convertir(`${base}<i>otro mockup</i>`)).toThrow(/quedó "mockup"/);
    for (const v of ['v7', 'v8', 'v12']) expect(() => convertir(`${base}<i id="${v}">x</i>`)).toThrow(`quedó "${v}"`);
    expect(() => convertir(`${base}<path d="M1 2 v8 h3"/><i>v2.4</i>`)).not.toThrow();
  });
});

describe('la página /demo', () => {
  const html = render('/demo', {});

  it('trae el mensaje, el panel a pantalla completa permitida y la vuelta a la landing', () => {
    expect(html.match(/<h1[^>]*>([^<]*)<\/h1>/g)).toEqual(['<h1>Navegando el panel de control de Cordada</h1>']);
    expect(html).toContain('Demo con empresas y datos de ejemplo');
    expect(html).toContain('<a href="/" class="cd-demo__volver">');
    const principal = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(principal).toMatch(/<iframe src="\/demo\/panel\.html" title="Panel de control de Cordada" allow="fullscreen"><\/iframe>/);
    // Con las dos formas a la vez el navegador avisa en la consola que una pisa a la otra.
    expect(html).not.toMatch(/allowfullscreen/i);
  });

  it('su CTA es el botón del menú de la landing y lleva a una sección que existe en /', () => {
    const landing = render('/', {});
    // Iguales salvo el destino: en la landing es un ancla de la misma página.
    expect(boton(html, '/#empezar')).toBe(boton(landing, '#empezar'));
    expect(landing.match(/id="empezar"/g)).toHaveLength(1);
  });

  // El orden de lectura es el que se ve, en todos los anchos: la hoja de estilos no reubica piezas.
  it('el orden del HTML es volver, mensaje y CTA, y el CSS no lo cambia', () => {
    const lugares = ['cd-demo__volver"', '<h1', 'cd-btn'].map((s) => html.indexOf(s));
    expect(lugares).not.toContain(-1);
    expect(lugares).toEqual([...lugares].sort((a, b) => a - b));
    const css = leer('src/demo.css').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toContain('.cd-demo__barra');
    // Lo único admitido es que el CTA, que va último, ocupe todo el ancho de su fila.
    const reubican = css.match(/(?<![\w-])(order|grid-(area|row|column)(-start|-end)?|grid-template-areas|grid-auto-flow|flex-direction|flex-flow|direction)\s*:[^;}]*/g) ?? [];
    expect(reubican).toEqual(['flex-direction: column', 'grid-column: 1 / -1']);
    expect(css).toMatch(/\.cd-btn \{ grid-column: 1 \/ -1;/);
  });

  it('el enlace de vuelta conserva su nombre aunque en el celular se vea solo la flecha', () => {
    montar(<App ruta="/demo" env={{}} />);
    expect(screen.getByRole('link', { name: 'Volver a Cordada' }).getAttribute('href')).toBe('/');
    const regla = /\.cd-demo__volver-texto \{([^}]*)\}/.exec(leer('src/demo.css'))?.[1] ?? '';
    expect(regla).toContain('clip-path');
    expect(regla).not.toMatch(/display|visibility/);
  });

  it('es la misma con barra final, con index.html y con el formulario activo', () => {
    for (const ruta of ['/demo/', '/demo/index.html']) expect(render(ruta, {})).toBe(html);
    expect(render('/demo', ENV)).toBe(html);
    // Solo esa ruta: otra parecida sigue siendo la landing.
    expect(render('/demos', {})).toBe(render('/', {}));
  });

  it('lo prerenderizado hidrata sin diferencias', () => {
    const errores = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const antes = container.innerHTML;
    montar(<StrictMode><App ruta="/demo" env={{}} /></StrictMode>, { container, hydrate: true });
    expect(errores.mock.calls).toEqual([]);
    expect(container.innerHTML).toBe(antes);
    container.remove();
  });
});

describe('la solapa "Demo" del menú', () => {
  it.each([['/', 'Rules|Reglas', 'Volver a Break Point'], ['/en', 'Rules|Reglas', 'Back to Break Point']])('en %s enlaza una vez a /demo, entre las reglas y la vuelta a Break Point', (ruta, antes, despues) => {
    const html = render(ruta, {});
    expect(html.match(/href="\/demo"/g)).toHaveLength(1);
    const textos = [...menu(html).matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map((m) => [m[2], m[1]]);
    const i = textos.findIndex(([t]) => t === 'Demo');
    expect(textos[i - 1][0]).toMatch(new RegExp(`^(${antes})$`));
    expect(textos[i + 1][0]).toBe(despues);
    // El destino está en español también desde /en; el estilo es el de los demás enlaces.
    expect(textos[i][1]).toMatch(/href="\/demo" hreflang="es"/i);
    expect(textos[i][1]).toContain((/style="[^"]*"/.exec(textos[i - 1][1]) ?? ['sin estilo'])[0]);
  });

  it('el generador falla si no encuentra dónde ponerla', () => {
    const base = '<nav><a href="#reglas" style="color: #4A4A46; text-decoration: none">Reglas</a></nav><footer><div>x</div></footer>';
    expect(conDemo(conBreakPoint(base)).match(/href="\/demo"/g)).toHaveLength(1);
    expect(() => conDemo(base)).toThrow(/para sumar la demo/);
  });
});

describe('prerender y sitemap', () => {
  it('escribe /demo siempre, con y sin formulario, en la ruta que enruta la app', () => {
    expect(RUTA_DEL_PRERENDER).toBe(RUTA_DEMO);
    expect(rutasAEscribir(false)).toContain(RUTA_DEMO);
    expect(rutasAEscribir(true)).toEqual([RUTA_AVISO, RUTA_DEMO, ...Object.keys(PAGINAS)]);
    expect(archivoDe(RUTA_DEMO)).toBe(join(RAIZ, 'dist', 'demo', 'index.html'));
  });

  it('lleva cabecera propia, en español y sin hreflang', () => {
    const h: string = conCabecera(leer('index.html'), RUTA_DEMO);
    const de = (re: RegExp) => (re.exec(h) ?? [])[1];
    expect(de(/<html lang="([^"]*)"/)).toBe('es');
    expect(de(/<title>([^<]*)<\/title>/)).toBe('Demo del panel de control — Cordada');
    expect(de(/property="og:title" content="([^"]*)"/)).toBe('Demo del panel de control — Cordada');
    expect(de(/name="description" content="([^"]*)"/)).toBe(PAGINA_DEMO.description);
    expect(PAGINA_DEMO.description).not.toBe(PAGINAS['/'].description);
    expect(de(/rel="canonical" href="([^"]*)"/)).toBe(`${URL_SITIO}/demo`);
    expect(de(/property="og:url" content="([^"]*)"/)).toBe(`${URL_SITIO}/demo`);
    expect(h).not.toMatch(/hreflang=|noindex/);
  });

  it('el sitemap la lista una vez y sin alternas', () => {
    const entradas = leer('public/sitemap.xml').split('<url>').filter((u) => u.includes(`<loc>${URL_SITIO}/demo</loc>`));
    expect(entradas).toHaveLength(1);
    expect(entradas[0]).not.toContain('hreflang');
  });
});
