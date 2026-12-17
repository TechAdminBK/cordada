// Medición del sitio: visitas con Vercel Web Analytics y errores del navegador con Sentry.
// Se arranca una sola vez, desde src/main.tsx (nunca desde el prerender: no hay window).
//
// QUÉ NO SALE NUNCA. Ni la consulta ni el fragmento de la URL: ahí viajan los utm de una campaña y
// cualquier dato que alguien pegue en un enlace. Ni cookies, encabezados, usuario o cuerpo de un
// pedido: el formulario de contacto manda nombre, email, empresa y mensaje a la base de Arcus, y eso
// jamás llega a la medición. Ni los mensajes de consola, que podrían repetir lo que se escribió.
//
// Vercel Web Analytics no usa cookies. Sentry se carga solo si hay VITE_SENTRY_DSN, y aparte del
// paquete principal: sin DSN, el sitio no baja ni un byte de Sentry.
import type { BeforeSendEvent } from '@vercel/analytics';
import type { Breadcrumb, BrowserOptions, ErrorEvent } from '@sentry/browser';

/** La URL sin consulta ni fragmento. Una URL relativa queda relativa. Pura. */
export function sinConsulta(url: string): string {
  return url.replace(/[?#].*$/s, '');
}

/** Lo que se le manda a Vercel por cada visita: la ruta, nada más. Pura. */
export function limpiarVisita(ev: BeforeSendEvent): BeforeSendEvent {
  return { ...ev, url: sinConsulta(ev.url) };
}

/** Un error, sin nada que identifique a la persona ni lo que mandó. Pura. */
export function limpiarError(ev: ErrorEvent): ErrorEvent {
  const limpio: ErrorEvent = { ...ev };
  delete limpio.user;
  if (ev.request) limpio.request = ev.request.url ? { url: sinConsulta(ev.request.url) } : {};
  if (ev.breadcrumbs) limpio.breadcrumbs = ev.breadcrumbs.map(limpiarRastro).filter((b): b is Breadcrumb => b !== null);
  return limpio;
}

const CLAVES_URL = ['url', 'from', 'to'] as const;

/** Un paso previo al error. Los de consola se descartan; a los demás se les saca la consulta. Pura. */
export function limpiarRastro(b: Breadcrumb): Breadcrumb | null {
  if (b.category === 'console') return null;
  if (!b.data) return b;
  const data: Record<string, unknown> = {};
  for (const [clave, valor] of Object.entries(b.data)) {
    // Ni cuerpos ni respuestas: solo método, estado y la URL limpia.
    if (/body|response|request_body/i.test(clave)) continue;
    data[clave] = (CLAVES_URL as readonly string[]).includes(clave) && typeof valor === 'string' ? sinConsulta(valor) : valor;
  }
  return { ...b, data };
}

/** Las opciones de Sentry. Sin trazas, sin repeticiones de sesión, sin datos personales. Los filtros
 * de abajo se aplican igual: no dependen de que Sentry respete dataCollection. Pura. */
export function opcionesSentry(dsn: string, entorno: string): BrowserOptions {
  return {
    dsn,
    environment: entorno,
    // Todas las categorías, una por una: si una versión nueva de Sentry agrega otra, el build se
    // rompe acá y alguien decide antes de que se recolecte.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 0,
    } satisfies Required<NonNullable<BrowserOptions['dataCollection']>>,
    tracesSampleRate: 0,
    beforeSend: (ev) => limpiarError(ev),
    beforeBreadcrumb: (b) => limpiarRastro(b),
  };
}

/** Solo el sitio publicado en producción: ni dev, ni un build local, ni los previews de Vercel. Pura. */
export function esProduccion(prod: boolean, entornoVercel: string | undefined): boolean {
  return prod && entornoVercel === 'production';
}

export type DepsMedicion = {
  produccion: boolean;
  dsn: string | undefined;
  entorno: string;
  inyectarAnalytics: (opciones: { mode: 'production'; beforeSend: (ev: BeforeSendEvent) => BeforeSendEvent | null }) => void;
  cargarSentry: () => Promise<{ init: (o: BrowserOptions) => unknown }>;
};

let iniciada = false;

/** Arranca la medición. Fuera de producción no hace nada. Una falla de Sentry nunca rompe la página. */
export async function iniciarMedicion(deps: DepsMedicion): Promise<void> {
  if (iniciada || !deps.produccion) return;
  iniciada = true;
  deps.inyectarAnalytics({ mode: 'production', beforeSend: limpiarVisita });
  const dsn = deps.dsn?.trim();
  if (!dsn) return;
  try {
    (await deps.cargarSentry()).init(opcionesSentry(dsn, deps.entorno));
  } catch {
    // Sin registro de errores: el sitio sigue igual.
  }
}

/** Solo para los tests. */
export function _reiniciarMedicion() {
  iniciada = false;
}
