// Genera el archivo de la demo del panel a partir del mockup aprobado, sin retipear nada.
//
//   node scripts/generar-demo.mjs
//
// Lee docs/mockups/cordada-en-vivo-v8.html (autocontenido) y escribe public/demo/panel.html, que la
// página /demo (src/Demo.tsx) muestra en un <iframe>. Va en un iframe y no dentro de React porque
// trae su propio CSS global y su propio WebGL: mezclarlos con la landing rompería los dos.
//
// Cada cambio es un reemplazo que tiene que encontrar su texto exactamente una vez: si el mockup
// cambia de forma, esto falla en vez de publicar un archivo a medio convertir.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEN = join(RAIZ, 'docs', 'mockups', 'cordada-en-vivo-v8.html');
export const SALIDA_DEMO = join(RAIZ, 'public', 'demo', 'panel.html');

// El panel suelto no se indexa: la página con el mensaje y el CTA es /demo, y a ella apunta la canonical.
const CABECERA = '<meta name="robots" content="noindex">\n<link rel="canonical" href="https://cordada.breakpoint.biz/demo">';

// El botón «Comparar» pisaba el nombre del logo, o le quedaba pegado, en dos tramos de ancho. Ahí
// quedan a la vista solo las tres barras; el nombre se recorta en vez de sacarse, así el lector de
// pantalla lo sigue leyendo (/demo ya lo muestra arriba). Separación medida entre nombre y botón:
// - hasta 389 px: a 380 se pisan (-0,8 px), a 389 quedan a 8,3 y desde 390 a más de 9.
// - de 821 a 939, con los botones en su texto largo: a 821 se pisan (-95 px), a 939 quedan a 15,7 y
//   desde 940 a los 16 px normales del encabezado.
// El min-width: el panel le pone min-width:0 a todo, y sin esto el nombre, ahora en un <span>, se
// encogería y se saldría de su caja; como texto suelto no lo alcanzaba.
const LOGO_ANGOSTO = '.brand span{min-width:auto}@media(max-width:389px),(min-width:821px) and (max-width:939px){.brand span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}';

// Lo que delataría que la demo es un mockup: la palabra o su versión, sea cual sea el número. No cuentan
// como versión del mockup los trazos de un SVG (d="… v8 …") ni una versión con decimales, como las del producto (v2.4).
const DELATA = /mockup|\bv\d+\b(?!\.\d)(?<!\sd="[^"]*)/i;

const CAMBIOS = [
  ['el título', /<title>Cordada en vivo · v8<\/title>/g, '<title>Panel de control de Cordada, demo</title>'],
  // Una descripción interna para buscar el mockup: no le sirve a quien visita la demo.
  ['la meta claude:search', /<meta name="claude:search" content="[^"]*">/g, CABECERA],
  ['la nota al pie', /Mockup v8, con datos de ejemplo\./g, 'Demo con empresas y datos de ejemplo.'],
  ['el nombre del logo', /<\/i>CORDADA<\/p>/g, '</i><span>CORDADA</span></p>'],
  ['el fin de los estilos', /(?<=@media\(max-height:660px\)\{#work\{display:none\}\}\n)<\/style>/g, `${LOGO_ANGOSTO}\n</style>`],
];

export function convertir(mockup) {
  let out = mockup.replace(/\r\n/g, '\n');
  for (const [que, re, nuevo] of CAMBIOS) {
    const veces = (out.match(re) ?? []).length;
    if (veces !== 1) throw new Error(`esperaba una vez ${que} en el mockup y hay ${veces}`);
    out = out.replace(re, () => nuevo);
  }
  const resto = out.match(DELATA);
  if (resto) throw new Error(`quedó "${resto[0]}" en el archivo de la demo`);
  return out;
}

// Devuelve el contenido sin escribirlo: lo usa el test que detecta si public/demo/panel.html quedó
// desactualizado o alguien lo editó a mano.
export function construirDemo() {
  return convertir(readFileSync(ORIGEN, 'utf8'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = construirDemo();
  mkdirSync(dirname(SALIDA_DEMO), { recursive: true });
  writeFileSync(SALIDA_DEMO, html);
  console.log(`public/demo/panel.html: ${html.length} caracteres`);
}
