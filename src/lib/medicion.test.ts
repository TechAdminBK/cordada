// @vitest-environment node
// Node y no jsdom: el test del define importa vite.config.ts, que carga vite y esbuild, y esbuild
// no arranca bajo jsdom (su TextEncoder no devuelve un Uint8Array de Node). Lo demás es puro.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Breadcrumb, BrowserOptions, ErrorEvent } from '@sentry/browser';
import {
  _reiniciarMedicion,
  esProduccion,
  iniciarMedicion,
  limpiarError,
  limpiarRastro,
  limpiarVisita,
  opcionesSentry,
  sinConsulta,
  type DepsMedicion,
} from './medicion';

// Lo que puede venir en la consulta de un enlace de campaña y no tiene que salir nunca.
const EMAIL = 'ana@empresa.com';
const CONSULTA = `utm_source=x&email=${EMAIL}`;
const SUPABASE = 'https://proyecto.supabase.co/rest/v1/contact_requests';

function deps(extra: Partial<DepsMedicion> = {}) {
  const init = vi.fn();
  const d: DepsMedicion = {
    produccion: true,
    dsn: 'https://clave@o1.ingest.sentry.io/1',
    entorno: 'production',
    inyectarAnalytics: vi.fn(),
    cargarSentry: vi.fn(async () => ({ init })),
    ...extra,
  };
  return { d, init };
}

beforeEach(() => _reiniciarMedicion());

describe('sinConsulta', () => {
  it('saca consulta y fragmento, absoluta o relativa', () => {
    expect(sinConsulta(`https://cordada.breakpoint.biz/?${CONSULTA}`)).toBe('https://cordada.breakpoint.biz/');
    expect(sinConsulta(`/en?${CONSULTA}#contacto`)).toBe('/en');
    expect(sinConsulta('/privacidad#arriba')).toBe('/privacidad');
    expect(sinConsulta('/demo')).toBe('/demo');
  });
});

describe('visitas', () => {
  it('a Vercel le llega la ruta sin la consulta del enlace', () => {
    const ev = limpiarVisita({ type: 'pageview', url: `https://cordada.breakpoint.biz/demo?${CONSULTA}#x` });
    expect(ev).toEqual({ type: 'pageview', url: 'https://cordada.breakpoint.biz/demo' });
  });
});

describe('errores', () => {
  const evento = (): ErrorEvent => ({
    type: undefined,
    message: 'falló',
    user: { email: EMAIL, ip_address: '1.2.3.4' },
    request: {
      url: `https://cordada.breakpoint.biz/?${CONSULTA}`,
      headers: { Cookie: 'x', 'User-Agent': 'y' },
      cookies: { a: 'b' },
      query_string: CONSULTA,
      data: { email: EMAIL },
    },
    breadcrumbs: [
      { category: 'console', message: EMAIL },
      // El envío del formulario: el cuerpo lleva nombre, email, empresa y mensaje.
      {
        category: 'fetch',
        data: { method: 'POST', url: `${SUPABASE}?select=id`, status_code: 201, request_body: JSON.stringify({ nombre: 'Ana', email: EMAIL, empresa: 'Empresa', mensaje: 'hola' }), response_body_size: 3 },
      },
      { category: 'navigation', data: { from: `/?${CONSULTA}`, to: '/privacidad' } },
    ],
  });

  it('no manda usuario, cookies, encabezados, consulta ni cuerpo', () => {
    const limpio = limpiarError(evento());
    const texto = JSON.stringify(limpio);
    expect(limpio.user).toBeUndefined();
    expect(limpio.request).toEqual({ url: 'https://cordada.breakpoint.biz/' });
    expect(texto).not.toContain('utm_source');
    expect(texto).not.toContain(EMAIL);
    expect(texto).not.toContain('Empresa');
    expect(texto).not.toMatch(/Cookie|User-Agent|request_body|response_body/);
    expect(limpio.message).toBe('falló');
  });

  it('descarta los pasos de consola y deja método y estado de los pedidos', () => {
    const limpio = limpiarError(evento());
    expect(limpio.breadcrumbs).toEqual([
      { category: 'fetch', data: { method: 'POST', url: SUPABASE, status_code: 201 } },
      { category: 'navigation', data: { from: '/', to: '/privacidad' } },
    ]);
  });

  it('un paso sin datos pasa igual', () => {
    const b: Breadcrumb = { category: 'ui.click', message: 'button.lp-btn' };
    expect(limpiarRastro(b)).toBe(b);
  });

  it('las opciones apagan trazas y datos personales y usan los mismos filtros', () => {
    const o = opcionesSentry('dsn', 'production') as Required<Pick<BrowserOptions, 'beforeSend' | 'beforeBreadcrumb'>> & BrowserOptions;
    expect(o).toMatchObject({ dsn: 'dsn', environment: 'production', tracesSampleRate: 0 });
    expect(o.dataCollection).toMatchObject({ userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false });
    expect(o.replaysSessionSampleRate).toBeUndefined();
    expect(JSON.stringify(o.beforeSend(evento(), {}))).not.toContain(EMAIL);
    expect(o.beforeBreadcrumb({ category: 'console', message: 'x' })).toBeNull();
  });
});

describe('esProduccion', () => {
  it.each([
    [true, 'production', true],
    [true, 'preview', false],
    [true, 'development', false],
    [true, '', false],
    [true, undefined, false],
    [false, 'production', false],
  ])('build %s en Vercel %s: %s', (prod, entorno, esperado) => {
    expect(esProduccion(prod, entorno)).toBe(esperado);
  });
});

// El entorno de Vercel llega al código solo por el define de vite.config.ts. Si ese define se
// pierde, VITE_VERCEL_ENV queda vacío y la medición se apaga en producción sin que nada avise.
describe('vite.config.ts pasa el entorno de Vercel', () => {
  const definido = async (entorno: string | undefined) => {
    const antes = process.env.VERCEL_ENV;
    if (entorno === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = entorno;
    try {
      vi.resetModules();
      const config = (await import('../../vite.config')).default as { define?: Record<string, unknown> };
      return config.define?.['import.meta.env.VITE_VERCEL_ENV'];
    } finally {
      if (antes === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = antes;
    }
  };

  it('en producción, "production"', async () => {
    expect(await definido('production')).toBe('"production"');
  });

  it('en un preview, "preview", y no se mide', async () => {
    expect(await definido('preview')).toBe('"preview"');
    expect(esProduccion(true, 'preview')).toBe(false);
  });

  it('sin la variable (build local), vacío', async () => {
    expect(await definido(undefined)).toBe('""');
  });
});

describe('iniciarMedicion', () => {
  it('en producción inyecta Analytics con el filtro y arranca Sentry', async () => {
    const { d, init } = deps();
    await iniciarMedicion(d);
    expect(d.inyectarAnalytics).toHaveBeenCalledWith({ mode: 'production', beforeSend: limpiarVisita });
    expect(init).toHaveBeenCalledTimes(1);
    expect(init.mock.calls[0][0]).toMatchObject({ dsn: 'https://clave@o1.ingest.sentry.io/1', dataCollection: { userInfo: false } });
  });

  it('sin DSN no baja Sentry', async () => {
    const { d } = deps({ dsn: '  ' });
    await iniciarMedicion(d);
    expect(d.inyectarAnalytics).toHaveBeenCalledTimes(1);
    expect(d.cargarSentry).not.toHaveBeenCalled();
  });

  it('fuera de producción no hace nada', async () => {
    const { d } = deps({ produccion: false });
    await iniciarMedicion(d);
    expect(d.inyectarAnalytics).not.toHaveBeenCalled();
    expect(d.cargarSentry).not.toHaveBeenCalled();
  });

  it('arranca una sola vez', async () => {
    const { d } = deps();
    await iniciarMedicion(d);
    await iniciarMedicion(d);
    expect(d.inyectarAnalytics).toHaveBeenCalledTimes(1);
  });

  it('si Sentry no carga, la página sigue', async () => {
    const { d } = deps({ cargarSentry: vi.fn(async () => Promise.reject(new Error('sin red'))) });
    await expect(iniciarMedicion(d)).resolves.toBeUndefined();
  });
});

describe('un solo punto de entrada', () => {
  const SRC = join(__dirname, '..');
  const archivos = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const r = join(dir, n);
      return statSync(r).isDirectory() ? archivos(r) : /\.(ts|tsx)$/.test(n) && !/\.test\./.test(n) ? [r] : [];
    });

  it('Sentry y Analytics se importan solo desde main.tsx y los dos módulos de medición, nunca desde el prerender', () => {
    const lista = archivos(SRC);
    // Cordada tiene 13 archivos de código en src (contados el 17-dic-2026): con menos de 10 el
    // recorrido se rompió y el test pasaría en vacío.
    expect(lista.length).toBeGreaterThanOrEqual(10);
    const usan = lista
      .filter((r) => /['"]@sentry\/|['"]@vercel\/analytics/.test(readFileSync(r, 'utf8')))
      .map((r) => relative(SRC, r).replace(/\\/g, '/'))
      .sort();
    expect(usan).toEqual(['lib/medicion-sentry.ts', 'lib/medicion.ts', 'main.tsx']);
    // El prerender corre en Node, sin window: no puede llegar a la medición ni por un import propio.
    expect(readFileSync(join(SRC, 'entry-server.tsx'), 'utf8')).not.toMatch(/medicion|@sentry\/|@vercel\/analytics/);
  });

  it('Sentry se carga aparte: main.tsx no lo importa de forma estática', () => {
    const main = readFileSync(join(SRC, 'main.tsx'), 'utf8');
    expect(main).not.toMatch(/^import[^;]*['"]@sentry\//m);
    expect(main).toContain("import('./lib/medicion-sentry')");
    expect(readFileSync(join(SRC, 'lib/medicion.ts'), 'utf8')).not.toMatch(/^import (?!type)[^;]*['"]@sentry\//m);
  });
});
