# Plan — Cordada (landing)

Pendiente de esta landing. Lo cerrado vive en `docs/CERRADO-cordada.md`; el detalle, en git.

**Regla:** un ítem sale de este plan en el mismo commit en que se cierra: se borra acá y se escribe una línea en el cerrado.

## Backlog vivo

1. **El conversor chequea "atributo sin valor" antes de descartar `hint-*` y `data-canvas-*`.** Ancla: `scripts/generar-landing.mjs:91`. Premisa: un `hint-*` sin valor lanza error aunque el código dice que se descarta (hoy el diseño no trae ninguno). Salida: el descarte va primero y un test lo cubre. Prioridad baja.
2. **Falsos positivos y mensaje engañoso del conversor.** Ancla: `scripts/generar-landing.mjs:86`. Premisa: `title="a = 'b'"` lanza por comilla simple, y `x=a` o `x= "a"` se reportan como "booleano". Falla cerrado; hoy el diseño no trae esos casos. Salida: el chequeo mira solo el delimitador del valor y el mensaje nombra el caso real. Prioridad baja.
3. **El test de literales del diseño solo mira comillas simples.** Ancla: `src/landing.test.tsx:104`. Premisa: un literal con comillas dobles o backtick en el guion del diseño no se compara contra `src/datos.ts` (hoy hay 0). Salida: el test cubre los tres delimitadores. Prioridad baja.
4. **`/favicon.ico` responde 404.** Ancla: `index.html:9`. Premisa: el ícono real es `/favicon.svg` y carga bien, pero los navegadores piden además `/favicon.ico` y eso deja un error de consola en cada visita (visto en producción, 23-nov-2026). Salida: `/favicon.ico` responde 200. Prioridad baja.
5. **El generador deja pasar sin traducir un atributo con texto que no esté en su lista.** Ancla: `scripts/generar-landing.mjs:91`. Premisa: solo `placeholder`, `aria-label`, `title` y `alt` pasan por `t()`; un `value` o `aria-valuetext` con texto saldría en español en `/en` y ningún test lo vería (hoy el diseño no trae ninguno). Salida: el generador falla ante un atributo con letras fuera de la lista. Prioridad baja.
6. **La cabecera fija y el chequeo de idioma se prueban por texto, no por comportamiento.** Ancla: `src/ingles.test.tsx:150`. Premisa: el test de C6 mira la regla CSS como cadena, y el de «sin palabras en español» quita las etiquetas antes de mirar, así que no ve atributos. Salida: un test que mida la cabecera tras hacer scroll, y el chequeo de idioma con atributos incluidos. Prioridad baja.
7. **El texto del aviso dice «el formulario de contacto de esta página» en «Qué datos recibimos».** Ancla: `src/aviso.ts:15`. Premisa: la página del aviso no tiene formulario; el texto está aprobado y congelado como `cordada-v1`. Salida: Gustavo decide si se corrige, y en ese caso sale como `cordada-v2`. Prioridad baja.

## Mockups

- **Panel de control (Cordada en vivo), v9.** La v7 la aprobó Gustavo el 12-dic-2026: «queda aprobado». Las siguientes llevan solo cambios pedidos por él ese día: v8, «saca el nombre de los paises»; v9, «agrega un boton para seleccionar la velocidad de la animacion». Archivo: `docs/mockups/cordada-en-vivo-v9.html`; se ve en `/demo` y, en inglés, en `/en/demo`. Manda sobre las versiones anteriores de esa carpeta. Definiciones: pedidos a la izquierda con su origen, flujos ordenados de agentes a la derecha, capas técnicas sin marcas, producto facturador al final, sin fondo negro, clientes 55% grandes y 45% medianas en seis países, sin nombrarlos.

## Cables de Gustavo

- **Aprobar la definición v9 de la plataforma agéntica** (`docs/definicion/plataforma-agentica-v9.md`, también como doc en Claude: https://claude.ai/artifact/AekUbGACFbSKmvikCdgZfz). Incorpora las respuestas de Gustavo del 18-dic-2026 a las siete preguntas abiertas: token de Arcus app, Gustavo como responsable, nube y serverless primero, sin SLA al inicio, retención de 12 meses, estimación por cantidad de necesidades por nivel y pentest externo solo para regulados. Los niveles son de complejidad (bajo, medio y alto) y con ellos se estima el valor, confirmado por Gustavo el mismo día. Reemplaza a la v8, que no llegó a aprobarse. Mientras no se apruebe, la aprobada es la v6.
- **(Opcional) Que Sentry no guarde la IP de quien ve un error:** en sentry.io, organización breakpoint-59 → Settings → Security & Privacy → «Prevent Storing of IP Addresses». El conector no puede cambiarlo. El aviso `cordada-v2` no promete nada sobre la IP, así que no bloquea; vale también para Arcus.
- **Marcar como descartado el lead de prueba** «Prueba de envio (descartar)» (`prueba-cordada@example.com`, 24-nov-2026) en `arcus.breakpoint.biz/admin` → Leads. El panel no tiene forma de borrarlo (propuesta C8).

## Bloqueado

Nada.

## Decisiones abiertas

Ninguna.
