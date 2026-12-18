# Handoff — cordada (landing de Cordada)

**Cerrado**: 2026-12-18T09:10-03:00 · **Cwd**: `C:\dev\cordada` · **Branch**: `main` · **HEAD**: `91f0d9a` (antes del handoff) · **Remote**: `git@github-techadminbk:TechAdminBK/cordada.git`

**Sesión**: esta fue la **Cordada 003**. La próxima `/abroSesion` abre la **Cordada 004**.

## Contexto activo (última tarea)

La sesión arrancó como sesión hija de «Arcus web 005». Primero agregó al sitio la medición y el enlace a Arcus. Después escribió, versión por versión, la **definición de la plataforma agéntica** hasta la **v10, que Gustavo aprobó el 18-dic-2026** y hoy es la vigente.

El plan de construcción en siete olas, también aprobado, ya no vive en este repo. Se le entregó a la sesión «Cordada app 001» del producto nuevo **Cordada App** (`TechAdminBK/cordada-app`), junto con el texto completo de la v10, y salió del plan de la landing. Acá no queda nada a medio hacer.

## Cambios pusheados en la sesión

- **Medición y pie (17-dic):**
  - 940c13c feat(pie): enlace a Arcus en el pie, en español e inglés
  - 8c24730 feat(medicion): visitas con Vercel Web Analytics y errores con Sentry; aviso cordada-v2
  - a68e275 docs: medición del sitio y enlace a Arcus, cerrado y evidencia
  - 020af60 docs(evidencia): medición verificada en producción
- **Definición de la plataforma agéntica, v1 a v8 (17-dic):**
  - 111391c v1
  - 9bc1603 v2
  - 05107d0 v3, staging de ataque
  - 2a6a4aa v4, monitoreo de agentes
  - 6b192cc v5, OTel y hooks
  - 3712a00 v6, las trazas salen a Arcus app
  - 97508a3 y 6c1265b, aprobación de la v6
  - 4836fd5 v7
  - 174cc9c v8, todo el monitoreo pasa a Arcus app
- **v9 y v10 (18-dic):**
  - 87390f7 v9 con las 7 respuestas de Gustavo
  - 3796cfa confirma que los niveles de estimación son de complejidad
  - ec3b629 y 3723e1d, aprobación de la v9
  - 23baab5 v10 con cuatro controles: parada total, tope de costo por tarea, autonomía graduada y calidad continua
  - 77081d7 y 91f0d9a, aprobación de la v10
- **Plan de construcción (18-dic):**
  - bd88cab plan en siete olas
  - e70b8f2 aprobación del plan
  - d0bebe4 y 12abd63, el plan pasa a Cordada App

## Cambios locales sin push

Ninguno.

## Working tree

Limpio, salvo este handoff.

## Migraciones en DB

- **Aplicadas en la sesión**: ninguna.
- **Pendientes de aplicar**: ninguna.
- **Verificaciones críticas**: ninguna. La sesión no tocó bases.

## Edges (Supabase Functions)

- **Redeployados en la sesión**: ninguno.
- **Pendientes de redeploy**: ninguno.

## Deploys (Vercel u otro)

- **Último commit deployado en prod**: `91f0d9a` (Vercel `breakpoint1/cordada`, cada push a `main` despliega).
- **Vercel/otro status**: verde (`success`).
- La medición quedó verificada en producción el 17-dic (`020af60`).

## Configuración manual pendiente (usuario)

Las dos son tareas de Gustavo ya anotadas en el plan, y las dos son opcionales:

- **Sentry: dejar de guardar la IP de quien ve un error.** En sentry.io, org `breakpoint-59` → Settings → Security & Privacy → «Prevent Storing of IP Addresses». El conector no puede cambiarlo.
- **Descartar el lead de prueba** «Prueba de envio (descartar)» en `arcus.breakpoint.biz/admin` → Leads.

## Constructores/agentes al cierre

0 agentes activos de esta sesión.

- En la fase A se lanzaron revisor y verificador para la medición; los dos cerraron.
- En la fase de definición se lanzaron un claude-code-guide y un web-fetch, este último para leer el artículo de agente vs workflow.
- El tablero de `equipo.mjs` muestra lanzamientos parados de **otros productos** (frames-media y esg-top), no de Cordada.

## Decisiones pendientes de Gustavo

Ninguna sobre la landing.

Las decisiones de la construcción de Cordada App son ahora de esa sesión: dominio de la app, proveedor de email para invitaciones, OK al proyecto de Supabase y vincular Vercel.

## Bugs abiertos y follow-ups

En `docs/PLAN-cordada.md` hay siete ítems de prioridad baja, todos del conversor, de los tests y del favicon:

- **`scripts/generar-landing.mjs:91` y `:86`**: el descarte de `hint-*` y los falsos positivos del chequeo de comillas. Baja.
- **`src/landing.test.tsx:104`**: el test de literales solo mira comillas simples. Baja.
- **`index.html:9`**: `/favicon.ico` responde 404. Baja.
- **`src/ingles.test.tsx:150`**: la cabecera fija y el chequeo de idioma se prueban por texto, no por comportamiento. Baja.
- **`src/aviso.ts:15`**: el aviso nombra un formulario que no está en esa página; lo decide Gustavo. Baja.

## Próximo paso propuesto

En la landing no hay orden pendiente. La construcción sigue en la sesión de Cordada App, que debería arrancar la ola 0 apenas tenga el OK de Supabase, el dominio y el proveedor de email.

Si Gustavo vuelve acá, lo útil es cerrar los ítems de prioridad baja del plan en un solo pase de OR-Curador.

## Referencias vivas

- **Plan**: `docs/PLAN-cordada.md` (pendiente) y `docs/CERRADO-cordada.md` (cerrado)
- **Definición vigente**: `docs/definicion/plataforma-agentica-v10.md`. Doc en Claude: https://claude.ai/artifact/AekUbGACFbSKmvikCdgZfz
- **Notas transferidas a Arcus app**: `docs/definicion/monitoreo-agentes-para-arcus-app.md` y `trazas-agentes-para-arcus-app.md`
- **KB**: `~/.claude/kb/cordada.md`, actualizada el 18-dic. También `~/.claude/kb/_contrato-equipo.md` y `_productos.md`, donde está la fila de Cordada App.
- **Bitácora**: `~/.claude/kb/audit/cordada.jsonl`, con las entradas `medicion`, `link-arcus` y `definicion-plataforma`
- **Evidencia**: `docs/evidencia/pasajes.jsonl`
- **Mockup vigente del panel**: `docs/mockups/cordada-en-vivo-v9.html`, que se ve en `/demo` y `/en/demo`

## Rate/costo (opcional)

Unos 27 commits.

Agentes: unos 4 en la fase A (revisor y verificador en dos rondas) y 2 de investigación en la fase de definición. El grueso de la sesión fue edición de documentos, hecha en solitario por el orquestador. La sesión pasó por dos compactaciones.
