# Handoff — cordada (landing de Cordada)

**Cerrado**: 2026-12-12T06:21-03:00 · **Cwd**: `C:\dev\cordada` · **Branch**: `main` · **HEAD**: `400e5ff` (antes del handoff) · **Remote**: `git@github-techadminbk:TechAdminBK/cordada.git`

## Contexto activo (última tarea)

Se construyó y publicó la demo del panel de control («Cordada en vivo») en la landing: `/demo` en español y `/en/demo` en inglés, sin nombres de países y con selector de velocidad. Está en producción, revisada y probada. No hay nada a medio construir.

## Cambios pusheados en la sesión

- **Accesibilidad del formulario (11-dic)**: `aeff317`, `3be5c03`, `0ef9cbd` y sus docs.
- **Repo personal de Cordada borrado**, con OK de Gustavo: `88e956f` (registro).
- **Mockups v1 a v7 de «Cordada en vivo»**: `5898b35` a `fb7607c`. La v7 quedó aprobada.
- **Demo en la landing** (lanzamiento `demo-panel`): `ea0b38e`, `2893dfe`, `dc08064`, `fc2a934`, `3a2c997` y sus docs, hasta `5670f77`.
- **Sin países, velocidad e inglés** (lanzamiento `demo-sin-paises`): `5f01fa9` (v8), `78e6025`, `5580f40` (v9), `717b2f9`, `da72cf2`, `f20e319` y sus docs, hasta `400e5ff`.

## Cambios locales sin push

Ninguno.

## Working tree

Limpio. Siguen las 7 ramas locales viejas, ya contenidas en `main`: `feat/aviso-aprobado`, `feat/cabecera-escritorio`, `feat/contacto`, `feat/contacto-integrado`, `feat/ingles-y-cabecera`, `feat/main-landmark`, `feat/posicionamiento`.

## Migraciones en DB

Ninguna aplicada ni pendiente. El repo no tiene base propia: el formulario escribe en la de Arcus.

## Edges (Supabase Functions)

No aplica.

## Deploys (Vercel u otro)

- **Proyecto**: Vercel `breakpoint1/cordada`. Cada push a `main` despliega producción.
- **Último commit con cambios del sitio**: `f20e319`, publicado con `133846b`. `400e5ff` es solo evidencia, con estado verde.
- **Medido en producción**: las 4 páginas y los 2 paneles responden 200 y los paneles son iguales a los del repo; velocidad, pausa, movimiento reducido, botón al formulario, anchos y teclado funcionan.
- **Sin probar**: teléfono real, Safari, Firefox y lector de pantalla real. No se envió el formulario en esta tanda.

## Configuración manual pendiente (usuario)

- Descartar el contacto de prueba `prueba-cordada@example.com` en `arcus.breakpoint.biz/admin` → Leads.

## Constructores/agentes al cierre

0 agentes activos. Se lanzaron OR-constructor, OR-revisor y OR-navegador para `demo-panel` y `demo-sin-paises`, más un OR-explorador. Los dos lanzamientos están cerrados.

## Decisiones pendientes de Gustavo

Nada bloquea trabajo empezado. Esperan su OK antes de construirse:
- **C9, panel real con datos de verdad**: falta definir de dónde salen los datos y dónde vive.
- **C8, camino para borrar un contacto**: se construye en `arcus-web`.
- **Texto del aviso (ítem 7 del plan)**: corregirlo como `cordada-v2` o dejarlo.

Ya decidido, no volver a preguntar: el link público del mockup queda en la v7, con los nombres de países (Gustavo, 12-dic-2026: «Dejalo así»).

## Bugs abiertos y follow-ups

- **Logo del panel**: las barras de color se ven aplastadas cerca de 940–967 y 1181–1228 px de ancho. Viene de antes; solo cosmético. BAJA.
- **Ítems 1 a 6 del plan**: todos de prioridad baja.
- **Permisos de `gh`**: la cuenta activa tiene solo lectura en `TechAdminBK/cordada`, así que no se pueden abrir PR. Se publica con merge fast-forward a `main` y push por SSH, con OK de Gustavo («Push directo a main»).

## Próximo paso propuesto

Probar la demo en un teléfono real y en Safari. Después, si Gustavo quiere avanzar con el panel real (C9), definir primero la fuente de los datos.

## Referencias vivas

- **Plan**: `docs/PLAN-cordada.md` y `docs/CERRADO-cordada.md`
- **Propuestas**: `docs/PROPUESTAS.md`
- **KB**: `~/.claude/kb/cordada.md` (creada en este cierre) y `~/.claude/kb/_contrato-equipo.md`
- **Bitácora**: `~/.claude/kb/audit/cordada.jsonl`
- **Evidencia**: `docs/evidencia/pasajes.jsonl`
- **Mockup vigente**: `docs/mockups/cordada-en-vivo-v9.html`. Artifacts: https://claude.ai/artifact/2dopgYj2by8hHzBGbk6h4e (público, v7) y https://claude.ai/artifact/Gmj1qBNGPGuJMpRmLJUU51 (privado, v7)
