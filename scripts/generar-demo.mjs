// Genera el archivo de la demo del panel a partir del mockup aprobado, sin retipear nada.
//
//   node scripts/generar-demo.mjs
//
// Lee docs/mockups/cordada-en-vivo-v9.html (autocontenido, en español) y escribe los dos paneles que
// las páginas /demo y /en/demo (src/Demo.tsx) muestran en un <iframe>:
//   public/demo/panel.html      en español
//   public/demo/panel-en.html   el mismo, con los textos traducidos por scripts/demo-en.mjs
// Van en un iframe y no dentro de React porque traen su propio CSS global y su propio WebGL:
// mezclarlos con la landing rompería los dos.
//
// Cada cambio es un reemplazo que tiene que encontrar su texto exactamente una vez: si el mockup
// cambia de forma, esto falla en vez de publicar un archivo a medio convertir.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { traducirPanel } from './demo-en.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEN = join(RAIZ, 'docs', 'mockups', 'cordada-en-vivo-v9.html');
const SALIDA = join(RAIZ, 'public', 'demo');

// El panel suelto no se indexa: la página con el mensaje y el CTA es /demo, y a ella apunta la canonical
// (la del panel en inglés, a /en/demo: la cambia traducirPanel).
const CABECERA = '<meta name="robots" content="noindex">\n<link rel="canonical" href="https://cordada.breakpoint.biz/demo">';

// El botón «Comparar» pisaba el nombre del logo, o le quedaba pegado, en dos tramos de ancho. Ahí
// quedan a la vista solo las tres barras; el nombre se recorta en vez de sacarse, así el lector de
// pantalla lo sigue leyendo (/demo ya lo muestra arriba). Separación medida entre nombre y botón:
// - hasta 389 px: a 380 se pisan (-0,8 px), a 389 quedan a 8,3 y desde 390 a más de 9.
// - de 821 a 939, con los botones en su texto largo: a 821 se pisan (-95 px), a 939 quedan a 15,7 y
//   desde 940 a los 16 px normales del encabezado.
// El min-width: el panel le pone min-width:0 a todo, y sin esto el nombre, ahora en un <span>, se
// encogería y se saldría de su caja; como texto suelto no lo alcanzaba.
const logoAngosto = (tramos) => `.brand span{min-width:auto}@media${tramos}{.brand span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}`;
const LOGO_ES = logoAngosto('(max-width:389px),(min-width:821px) and (max-width:939px)');
// En inglés los botones son más cortos y los tramos también. Cuenta con «Resume», que aparece al pausar
// y es más ancho que «Pause» (en español «Seguir» es más angosto que «Pausar»):
// - hasta 386 px: a 377 se pisan, a 386 quedan a 8,5 y desde 387 a más de 9.
// - de 821 a 928: a 911 se pisan, a 928 quedan a 15,4 y desde 929 a los 16 px del encabezado.
const LOGO_EN = logoAngosto('(max-width:386px),(min-width:821px) and (max-width:928px)');

// Lo que delataría que la demo es un mockup: la palabra o su versión, sea cual sea el número. No cuentan
// como versión del mockup los trazos de un SVG (<path d="… v8 …">) ni una versión con decimales, como las del producto (v2.4).
const DELATA = /mockup|\bv\d+\b(?!\.\d)(?<!<path\b[^>]*\sd="[^"]*)/i;
function controlar(html) {
  const resto = html.match(DELATA);
  if (resto) throw new Error(`quedó "${resto[0]}" en el archivo de la demo`);
  return html;
}

const CAMBIOS = [
  ['el título', /<title>Cordada en vivo · v9<\/title>/g, '<title>Panel de control de Cordada, demo</title>'],
  // Una descripción interna para buscar el mockup: no le sirve a quien visita la demo.
  ['la meta claude:search', /<meta name="claude:search" content="[^"]*">/g, CABECERA],
  ['la nota al pie', /Mockup v9, con datos de ejemplo\./g, 'Demo con empresas y datos de ejemplo.'],
  ['el nombre del logo', /<\/i>CORDADA<\/p>/g, '</i><span>CORDADA</span></p>'],
  ['el fin de los estilos', /(?<=@media\(max-height:660px\)\{#work\{display:none\}\}\n)<\/style>/g, `${LOGO_ES}\n</style>`],
];

export function convertir(mockup) {
  let out = mockup.replace(/\r\n/g, '\n');
  for (const [que, re, nuevo] of CAMBIOS) {
    const veces = (out.match(re) ?? []).length;
    if (veces !== 1) throw new Error(`esperaba una vez ${que} en el mockup y hay ${veces}`);
    out = out.replace(re, () => nuevo);
  }
  return controlar(out);
}

// El panel en inglés a partir del ya convertido: la traducción más los tramos del logo de ese idioma.
export function aIngles(panel) {
  const partes = traducirPanel(panel).split(LOGO_ES);
  if (partes.length !== 2) throw new Error(`esperaba una vez la regla del logo en el panel y hay ${partes.length - 1}`);
  return controlar(partes.join(LOGO_EN));
}

// Devuelve el contenido de los dos sin escribirlos: lo usa el test que detecta si public/demo/ quedó
// desactualizado o alguien lo editó a mano.
export function construirDemos() {
  const es = convertir(readFileSync(ORIGEN, 'utf8'));
  return { 'panel.html': es, 'panel-en.html': aIngles(es) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // Primero se arman los dos: si uno falla, no queda escrito el otro solo.
  const demos = construirDemos();
  mkdirSync(SALIDA, { recursive: true });
  for (const [nombre, html] of Object.entries(demos)) {
    writeFileSync(join(SALIDA, nombre), html);
    console.log(`public/demo/${nombre}: ${html.length} caracteres`);
  }
}
