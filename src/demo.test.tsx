// La demo del panel (/demo y /en/demo): los archivos generados, las páginas con su mensaje y su CTA, el enlace del
// menú de la landing y lo que escribe el prerender.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { StrictMode } from 'react';
import { cleanup, render as montar, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App, RUTA_DEMO, RUTA_DEMO_EN } from './App';
import { render } from './entry-server';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { traducirPanel } from '../scripts/demo-en.mjs';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { aIngles, construirDemos, convertir } from '../scripts/generar-demo.mjs';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { conBreakPoint, conDemo } from '../scripts/generar-landing.mjs';
// @ts-expect-error: módulo .mjs sin tipos; se prueba su comportamiento
import { archivoDe, conCabecera, PAGINA_DEMO, PAGINA_DEMO_EN, PAGINAS, RUTA_AVISO, RUTA_DEMO as RUTA_DEL_PRERENDER, RUTA_DEMO_EN as RUTA_EN_DEL_PRERENDER, rutasAEscribir, URL_SITIO } from '../scripts/prerender.mjs';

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

const { 'panel.html': panel, 'panel-en.html': panelEn }: Record<string, string> = construirDemos();

describe.each([
  ['panel.html', panel, 'Panel de control de Cordada, demo', '/demo', 'Demo con empresas y datos de ejemplo. Tocá un pedido', '24 empresas en 6 países'],
  ['panel-en.html', panelEn, 'Cordada control panel, demo', '/en/demo', 'Demo with sample companies and data. Tap a request', '24 companies in 6 countries'],
])('public/demo/%s sale del mockup aprobado', (archivo, html, titulo, ruta, nota, cantidad) => {
  it('está al día con el generador (si falla: node scripts/generar-demo.mjs)', () => {
    expect(sinCR(leer(`public/demo/${archivo}`))).toBe(html);
  });

  it('lleva su título, no se indexa, apunta a su página y no dice que es un mockup', () => {
    expect(html.match(/<title>[^<]*<\/title>/g)).toEqual([`<title>${titulo}</title>`]);
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html.match(/<link rel="canonical"[^>]*>/g)).toEqual([`<link rel="canonical" href="${URL_SITIO}${ruta}">`]);
    expect(html).toContain(nota);
    expect(html).not.toMatch(/mockup|\bv\d+\b|claude:search/i);
  });

  // Pedido de Gustavo: las empresas de la demo van sin país; queda solo la cantidad.
  it('no nombra ningún país y conserva cuántos son', () => {
    const paises = ['Colombia', 'Estados Unidos', 'EE. UU.', 'United States', 'México', 'Mexico', 'Argentina', 'Chile', 'Brasil', 'Brazil'];
    expect(paises.filter((p) => html.includes(p))).toEqual([]);
    expect(html).toContain(cantidad);
  });

  it('trae el selector de velocidad: cuatro valores y un nombre para el lector de pantalla', () => {
    const [vel = '', nombre] = /<div id="vel" role="group" aria-label="([^"]+)">.*?<\/div>/.exec(html) ?? [];
    expect(nombre).toBe(archivo === 'panel.html' ? 'Velocidad de la animación' : 'Animation speed');
    expect([...vel.matchAll(/<button data-v="([^"]+)">([^<]+)</g)].map((m) => [m[1], m[2]]))
      .toEqual([['0.5', archivo === 'panel.html' ? '0,5×' : '0.5×'], ['1', '1×'], ['2', '2×'], ['3', '3×']]);
  });

  it('elegir velocidad no reanuda una escena en pausa, y el modal también sigue la velocidad', () => {
    expect(html).toContain('velB.forEach(b=>b.onclick=()=>setVel(+b.dataset.v));');
    expect(html).toContain('const dt=paused?0:raw*vel;');
    expect(html).toContain('fabTick(dt,raw*(paused?1:vel));');
  });
});

describe('el logo del panel', () => {
  // Medido en el navegador de a un píxel, de 320 a 1500: en esos tramos, con el nombre a la vista,
  // «Comparar» / «Compare» lo pisa o le queda pegado. Los textos del encabezado miden distinto en cada
  // idioma. Límites exactos: un píxel de más esconde el nombre sin motivo.
  it.each([['español', panel, ['389', '821', '939']], ['inglés', panelEn, ['386', '821', '928']]])('en %s, donde no entra el nombre quedan las barras y el nombre sigue para el lector de pantalla', (_, html, tramos) => {
    expect(html).toContain('<p class="brand"><i></i><i></i><i></i><span>CORDADA</span></p>');
    const [, hasta, desde, fin, regla] = /@media\(max-width:(\d+)px\),\(min-width:(\d+)px\) and \(max-width:(\d+)px\)\{\.brand span\{([^}]*)\}\}/.exec(html) ?? [];
    expect([hasta, desde, fin]).toEqual(tramos);
    // Sin esto el nombre se sale de su caja y vuelve a acercarse al botón pasado el segundo tramo.
    expect(html.split('.brand span{min-width:auto}@media')).toHaveLength(2);
    expect(regla).toMatch(/position:absolute.*clip-path:inset\(50%\)/);
    expect(regla).not.toMatch(/display|visibility/);
  });
});

describe('el generador falla en vez de publicar a medias', () => {
  it('si el mockup cambia de forma', () => {
    const base = '<title>Cordada en vivo · v9</title><meta name="claude:search" content="x"><p>Mockup v9, con datos de ejemplo.</p><i></i>CORDADA</p>@media(max-height:660px){#work{display:none}}\n</style>';
    expect(() => convertir(base)).not.toThrow();
    expect(() => convertir(base.replace('en vivo', ''))).toThrow(/el título/);
    expect(() => convertir(base.replace('claude:search', 'otra'))).toThrow(/claude:search/);
    expect(() => convertir(base.replace('con datos', 'sin datos'))).toThrow(/la nota al pie/);
    expect(() => convertir(base.replace('CORDADA', 'OTRO'))).toThrow(/el nombre del logo/);
    expect(() => convertir(base.replace('660px', '700px'))).toThrow(/el fin de los estilos/);
    expect(() => convertir(`${base}<i>otro mockup</i>`)).toThrow(/quedó "mockup"/);
    for (const v of ['v7', 'v9', 'v12']) expect(() => convertir(`${base}<i id="${v}">x</i>`)).toThrow(`quedó "${v}"`);
    // Solo los trazos quedan exentos: la versión en cualquier otro atributo d, o en otro del <path>, se detecta.
    for (const t of ['<i d="v7">x</i>', '<path d="M1 2"/><i d="v7">x</i>', '<path id="v7" d="M1 2"/>']) expect(() => convertir(`${base}${t}`)).toThrow('quedó "v7"');
    expect(() => convertir(`${base}<path d="M1 2 v8 h3"/><i>v2.4</i>`)).not.toThrow();
  });

  it('si un texto traducido ya no está en el panel, o la canonical no es una', () => {
    expect(() => traducirPanel(panel)).not.toThrow();
    expect(() => traducirPanel(panel.replace('Elegir una empresa', 'Otro texto'))).toThrow(/ya no están en el panel: Elegir una empresa$/);
    expect(() => traducirPanel(panel.replace('rel="canonical" href="https://cordada.breakpoint.biz/demo"', ''))).toThrow(/canonical/);
  });

  // El control de versión corre también sobre la salida en inglés, y la regla del logo tiene que estar.
  it('si el panel en inglés queda con la versión del mockup o sin la regla del logo', () => {
    expect(aIngles(panel)).toBe(panelEn);
    expect(() => aIngles(panel.replace('</body>', '<i>v9</i></body>'))).toThrow('quedó "v9"');
    expect(() => aIngles(panel.replace('max-width:389px', 'max-width:388px'))).toThrow(/la regla del logo/);
  });
});

describe('la traducción del panel', () => {
  // Las 24 empresas del selector, las del resto del panel y lo que se dice igual en los dos idiomas.
  const EMPRESAS = ['Banco Altamar', 'Veldane Motors', 'Kivanta', 'Cauquén Energía', 'Tiendas Maravera', 'Sulvox', 'Telvanta', 'Norvane Bank', 'Mercalume', 'Zentavia', 'Banco Quilén', 'Pagora', 'Luz del Magdalena', 'Brightfold', 'Automotriz Ixtal', 'Agencia Fulgor', 'Energía Patagua', 'Estúdio Aurela', 'Metalúrgica Sabana', 'Harlow Kite', 'Aceros Tarasco', 'Redalia Móvil', 'Forja Maipiré', 'Montadora Itaverá'];
  const OTRAS = ['Grupo Andamar', 'Norte Logística', 'Hoteles Brisa', 'Red Farmavida', 'Colegio Cóndora', 'Puerto Central', 'Obras Tolar'];
  const IGUALES = ['Auditor', 'Tester', 'Jira', 'WhatsApp', 'Slack', 'Trello', 'Zendesk', 'Manual', 'Fintech', 'Retail', 'Cordada', 'CORDADA', 'JetBrains Mono', 'Escape'];
  // La pantalla «La app en 3 idiomas» muestra los tres a propósito, también en inglés.
  const TRES_IDIOMAS = ['Español', 'English', 'Português', 'Factura pagada', 'Gracias', 'Invoice paid', 'Thank you', 'Fatura paga', 'Obrigado'];

  const literales = (html: string) => {
    const codigo = html.replace(/<style>[\s\S]*?<\/style>/g, '');
    const textos = [/'([^'\\\n]*)'/g, /`([^`]*)`/g, /"([^"\n]*)"/g, />([^<>{}$;=]+)</g].flatMap((re) => [...codigo.matchAll(re)].map((m) => m[1].trim()));
    return [...new Set(textos)].filter((s) => /\p{L}{3}/u.test(s));
  };

  it('los nombres de las empresas quedan intactos en los dos', () => {
    expect(EMPRESAS).toHaveLength(24);
    for (const html of [panel, panelEn]) expect([...EMPRESAS, ...OTRAS].filter((n) => !html.includes(n))).toEqual([]);
  });

  // Si el mockup suma un texto y no su traducción, sale igual en los dos archivos: es lo que esto busca.
  it('ningún texto visible quedó igual que en español fuera de los nombres propios', () => {
    const en = new Set(literales(panelEn));
    const sinTraducir = literales(panel).filter((s) => en.has(s) && /^[^\p{L}#]*\p{Lu}/u.test(s) && !/Math\.|#version|&&/.test(s));
    expect(sinTraducir.length).toBeGreaterThan(30);
    expect(sinTraducir.filter((s) => ![...EMPRESAS, ...OTRAS, ...IGUALES, ...TRES_IDIOMAS].includes(s))).toEqual([]);
  });

  it('no quedan tildes ni palabras sueltas en español fuera de los nombres propios', () => {
    const limpio = (s: string) => [...EMPRESAS, ...OTRAS, ...TRES_IDIOMAS, 'Lucía'].reduce((x, n) => x.split(n).join(' '), s);
    expect(limpio(panelEn).match(/[^\s<>'"]*[áéíóúñ¿¡][^\s<>'"]*/gi) ?? []).toEqual([]);
    const ES = /(?<![\p{L}.-])(el|los|las|un|una|que|con|para|por|del|sin|su|más|pedidos?|empresas?|cobros?|facturas?|días|hoy|listo|monto|reembolsos?)(?![\p{L}-])/iu;
    expect(ES.test('un pedido')).toBe(true);
    expect(literales(limpio(panelEn)).filter((s) => ES.test(s) && !/#version|[;{}]/.test(s))).toEqual([]);
  });

  it('los importes llevan coma de miles', () => {
    const importes = panelEn.match(/US\$ *\d[\d.,]*\d/g) ?? [];
    expect(importes.length).toBeGreaterThan(10);
    expect(importes.filter((s) => !/^US\$ *\d{1,3}(,\d{3})*$/.test(s))).toEqual([]);
    expect(panelEn).not.toContain('es-AR');
  });
});

describe.each([
  { ruta: '/demo', landing: '/', titulo: 'Navegando el panel de control de Cordada', nota: 'Demo con empresas y datos de ejemplo', volver: 'Volver a Cordada', cta: 'Empezar un proyecto', iframe: '<iframe src="/demo/panel.html" title="Panel de control de Cordada" allow="fullscreen"></iframe>' },
  { ruta: '/en/demo', landing: '/en', titulo: 'Exploring the Cordada control panel', nota: 'Demo with sample companies and data', volver: 'Back to Cordada', cta: 'Start a project', iframe: '<iframe src="/demo/panel-en.html" title="Cordada control panel" allow="fullscreen"></iframe>' },
])('la página $ruta', ({ ruta, landing, titulo, nota, volver, cta, iframe }) => {
  const html = render(ruta, {});

  it('trae el mensaje, el panel a pantalla completa permitida y la vuelta a la landing', () => {
    expect(html.match(/<h1[^>]*>([^<]*)<\/h1>/g)).toEqual([`<h1>${titulo}</h1>`]);
    expect(html).toContain(`<p>${nota}</p>`);
    expect(html).toContain(`<a href="${landing}" class="cd-demo__volver">`);
    const principal = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(principal).toContain(iframe);
    // Con las dos formas a la vez el navegador avisa en la consola que una pisa a la otra.
    expect(html).not.toMatch(/allowfullscreen/i);
  });

  it('su CTA es el botón del menú de la landing y lleva a una sección que existe en ella', () => {
    const casa = render(landing, {});
    // Iguales salvo el destino: en la landing es un ancla de la misma página.
    expect(boton(html, `${landing}#empezar`)).toBe(boton(casa, '#empezar'));
    expect(boton(html, `${landing}#empezar`)).toContain(cta);
    expect(casa.match(/id="empezar"/g)).toHaveLength(1);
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
    montar(<App ruta={ruta} env={{}} />);
    expect(screen.getByRole('link', { name: volver }).getAttribute('href')).toBe(landing);
    const regla = /\.cd-demo__volver-texto \{([^}]*)\}/.exec(leer('src/demo.css'))?.[1] ?? '';
    expect(regla).toContain('clip-path');
    expect(regla).not.toMatch(/display|visibility/);
  });

  it('es la misma con barra final, con index.html y con el formulario activo', () => {
    for (const final of ['/', '/index.html']) expect(render(`${ruta}${final}`, {})).toBe(html);
    expect(render(ruta, ENV)).toBe(html);
    // Solo esa ruta: otra parecida sigue siendo la landing.
    expect(render(`${ruta}s`, {})).toBe(render(landing, {}));
  });

  it('lo prerenderizado hidrata sin diferencias', () => {
    const errores = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const antes = container.innerHTML;
    montar(<StrictMode><App ruta={ruta} env={{}} /></StrictMode>, { container, hydrate: true });
    expect(errores.mock.calls).toEqual([]);
    expect(container.innerHTML).toBe(antes);
    container.remove();
  });
});

describe('la solapa "Demo" del menú', () => {
  it.each([['/', '/demo', 'Reglas', 'Volver a Break Point'], ['/en', '/en/demo', 'Rules', 'Back to Break Point']])('en %s enlaza una vez a %s, entre las reglas y la vuelta a Break Point', (ruta, destino, antes, despues) => {
    const html = render(ruta, {});
    expect(html.match(/href="[^"]*\/demo"/g)).toEqual([`href="${destino}"`]);
    const textos = [...menu(html).matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map((m) => [m[2], m[1]]);
    const i = textos.findIndex(([t]) => t === 'Demo');
    expect(textos[i - 1][0]).toBe(antes);
    expect(textos[i + 1][0]).toBe(despues);
    // Está en el idioma de la página, así que no lleva hreflang; el estilo es el de los demás enlaces.
    expect(textos[i][1]).not.toMatch(/hreflang/i);
    expect(textos[i][1]).toContain((/style="[^"]*"/.exec(textos[i - 1][1]) ?? ['sin estilo'])[0]);
  });

  it('el generador falla si no encuentra dónde ponerla', () => {
    const base = '<nav><a href="#reglas" style="color: #4A4A46; text-decoration: none">Reglas</a></nav><footer><div>x</div></footer>';
    expect(conDemo(conBreakPoint(base)).match(/href="\{\{demo\}\}"/g)).toHaveLength(1);
    expect(() => conDemo(base)).toThrow(/para sumar la demo/);
  });
});

describe('prerender y sitemap', () => {
  it('escribe las dos demos siempre, con y sin formulario, en las rutas que enruta la app', () => {
    expect([RUTA_DEL_PRERENDER, RUTA_EN_DEL_PRERENDER]).toEqual([RUTA_DEMO, RUTA_DEMO_EN]);
    expect(rutasAEscribir(false)).toEqual([RUTA_DEMO, RUTA_DEMO_EN, ...Object.keys(PAGINAS)]);
    expect(rutasAEscribir(true)).toEqual([RUTA_AVISO, RUTA_DEMO, RUTA_DEMO_EN, ...Object.keys(PAGINAS)]);
    expect(archivoDe(RUTA_DEMO)).toBe(join(RAIZ, 'dist', 'demo', 'index.html'));
    expect(archivoDe(RUTA_DEMO_EN)).toBe(join(RAIZ, 'dist', 'en', 'demo', 'index.html'));
  });

  const ALTERNAS = [['es', '/demo'], ['en', '/en/demo'], ['x-default', '/demo']].map(([l, r]) => `hreflang="${l}" href="${URL_SITIO}${r}"`);

  it.each([
    { ruta: RUTA_DEMO, landing: '/', pagina: PAGINA_DEMO, lang: 'es', locale: 'es_AR', titulo: 'Demo del panel de control — Cordada' },
    { ruta: RUTA_DEMO_EN, landing: '/en', pagina: PAGINA_DEMO_EN, lang: 'en', locale: 'en_US', titulo: 'Control panel demo — Cordada' },
  ])('$ruta lleva cabecera propia en su idioma y los hreflang de las dos demos', ({ ruta, landing, pagina, lang, locale, titulo }) => {
    const h: string = conCabecera(leer('index.html'), ruta);
    const de = (re: RegExp) => (re.exec(h) ?? [])[1];
    expect(de(/<html lang="([^"]*)"/)).toBe(lang);
    expect(de(/"inLanguage": "([^"]*)"/)).toBe(lang);
    expect(de(/property="og:locale" content="([^"]*)"/)).toBe(locale);
    expect(de(/<title>([^<]*)<\/title>/)).toBe(titulo);
    expect(de(/property="og:title" content="([^"]*)"/)).toBe(titulo);
    expect(de(/name="description" content="([^"]*)"/)).toBe(pagina.description);
    expect(de(/property="og:description" content="([^"]*)"/)).toBe(pagina.description);
    expect(pagina.description).not.toBe(PAGINAS[landing as '/' | '/en'].description);
    expect(de(/property="og:image" content="([^"]*)"/)).toBe(`${URL_SITIO}${PAGINAS[landing as '/' | '/en'].imagen}`);
    expect(de(/rel="canonical" href="([^"]*)"/)).toBe(`${URL_SITIO}${ruta}`);
    expect(de(/property="og:url" content="([^"]*)"/)).toBe(`${URL_SITIO}${ruta}`);
    expect(h.match(/hreflang="[^"]*" href="[^"]*"/g)).toEqual(ALTERNAS);
    expect(h).not.toContain('noindex');
  });

  it('el sitemap lista cada demo una vez, con las mismas alternas', () => {
    for (const ruta of [RUTA_DEMO, RUTA_DEMO_EN]) {
      const entradas = leer('public/sitemap.xml').split('<url>').filter((u) => u.includes(`<loc>${URL_SITIO}${ruta}</loc>`));
      expect(entradas).toHaveLength(1);
      expect(entradas[0].match(/hreflang="[^"]*" href="[^"]*"/g)).toEqual(ALTERNAS);
    }
  });
});
