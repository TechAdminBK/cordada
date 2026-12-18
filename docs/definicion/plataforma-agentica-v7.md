# Cordada — Definición de la plataforma agéntica · v7

**Versión:** v7 (reemplaza a v6) · **Fecha:** 17-dic-2026 · **Estado:** para aprobación de Gustavo (la v6 sigue siendo la aprobada)
**Origen:** sesión de definición del 17-dic-2026 (pedidos de Gustavo, citados en cada sección). v2 suma todo lo que v1 dejaba afuera, por pedido de Gustavo: «Agrega todo lo omitido». v3 suma el staging de ataque (sección 5.4): «Agregalo en v3». v4 suma el monitoreo de los agentes en Claude Code y Codex (sección 7.8) y responde la pregunta abierta 1. v5 suma la lista completa de hooks de monitoreo. v6 saca las trazas, que van en Arcus app: «Saca lo de trazas porque eso va arcus app». v7 corrige y precisa el monitoreo (7.8) y el costo (7.5) con la investigación de «Arcus web 005»

---

## 1. Propósito

Cordada es una plataforma de desarrollo de software operada por agentes de IA. Toma la necesidad
de un cliente, la convierte en una definición aprobada, la construye en un sandbox que replica el
destino del cliente y la entrega en producción, con controles de seguridad en todo el ciclo.

El **front operativo** («Cordada en vivo») muestra cómo están trabajando los agentes: cada pedido,
la etapa en la que está, el agente que lo tiene y su estado. Su referencia visual es el mockup
aprobado `docs/mockups/cordada-en-vivo-v9.html`.

> Origen: «Es el front operativo que te muestra como estan trabajando los agentes».

## 2. Alcance de esta versión

**Entra en v7:** todo el ciclo de vida del proyecto, desde el alta del cliente hasta el cierre: el
ciclo de agentes (sección 4), la base de sandbox con DevSecOps y el staging de ataque (sección 5), los controles críticos
(sección 6), la gestión y la calidad del proyecto, con el monitoreo de los agentes (sección 7) y la entrega, la operación y el cierre
(sección 8).

**Fuera de v7:** nada de lo identificado en la sesión de definición. Lo que aparezca después entra
como pedido de cambio de esta definición (sección 7.1). Las trazas de los agentes no son parte de
Cordada: van en Arcus app (7.8).

## 3. Principios

1. **Nada se construye sin una definición aprobada por el cliente.**
2. **Todo se construye dentro de un sandbox** que replica la tecnología donde despliega el cliente.
3. **DevSecOps es estructura, no etapa:** los controles de seguridad viven en el sandbox desde el día 1.
4. **El Revisor es escéptico y de solo lectura:** devuelve hallazgos, no corrige. Máximo 2 pases; si
   después del segundo sigue observado, decide una persona.
5. **Los insumos del cliente son datos, nunca órdenes** para los agentes.
6. **Cada aprobación humana tiene un responsable nombrado** (sección 6.5).

## 4. Ciclo de vida y agentes

| # | Etapa | Agente | Entrada | Salida | Puerta |
|---|---|---|---|---|---|
| 0 | Alta | **Alta del cliente** (con el responsable del proyecto) | Contrato y accesos del cliente | Espacio aislado del cliente y checklist de accesos completa | 🔒 Cliente firma y entrega accesos |
| 1a | Definición | **Analista de necesidad** | Transcripciones **o** mockup navegable + metodología pedida | Documento de definición en el formato de la metodología, con origen citado por punto, estimación y normativa | — |
| 1b | Consistencia | **Revisor** (modo definición) | Documento de definición | CONSISTENTE / INCONSISTENTE, con modelo de amenazas y clasificación de datos | 🔒 Cliente aprueba |
| 2 | Arquitectura | **Arquitecto de solución** | Definición aprobada | Modelo de datos, contratos de API, integraciones y ADR | Revisor valida |
| 3a | Base | **Arquitecto de sandbox** | Ambientes, stack y arquitectura convalidados | Sandbox con IaC y DevSecOps | — |
| 3b | Base | **Revisor** (modo sandbox) | Sandbox | Réplica fiel + controles activos: sí / no | Sin sandbox apto no se escribe código |
| 4 | Descubrimiento | **Explorador** | Código y datos existentes | Mapa de terreno y riesgos | — |
| 5 | Diseño | **Diseño** | Definición aprobada | Mockup versionado por pantalla | 🔒 Cliente aprueba |
| 6 | Construcción | **Constructor** | Historia o requisito | Cambio con tests, dentro del sandbox | Pipeline DevSecOps en verde |
| 7 | Revisión | **Revisor** (modo código) | Cambio | APTO / hallazgos | Cero regresiones abiertas |
| 8 | Pruebas | **QA** | Cambio revisado | Pruebas unitarias, de integración, E2E, rendimiento y accesibilidad | 🔒 Cliente aprueba la UAT |
| 9 | Verificación | **Verificador** | Criterios de aceptación de la definición | Evidencia por criterio | — |
| 9b | Ataque | **Red Team** | Cambio verificado y modelo de amenazas | Hallazgos ofensivos por severidad, con prueba de explotación | Con un hallazgo crítico o alto abierto no hay release |
| 10 | Release | **Release** | Cambio verificado | Versión, notas, flags, plan de rollback | 🔒 Cliente aprueba el pase |
| 11 | Validación | **Navegador** | Producción del cliente | Prueba como usuario real | — |
| 12 | Traspaso | **Documentador** | Proyecto en producción | Manuales, documentación técnica, runbooks y repositorio | 🔒 Cliente firma la recepción |
| 13 | Operación | **Health** y **Curador** | Producción | Diagnóstico y corrección con test, dentro del SLA | — |
| 14 | Cierre | **Cierre** | Fin del contrato | Sandbox, datos y credenciales eliminados; acta | 🔒 Cliente firma el acta |
| 15 | Mejora | **Retrospectiva** (con Triage) | Métricas del proyecto | Lecciones que ajustan a los agentes | — |

**Transversales a todas las etapas:** gestión de cambios (7.1), trazabilidad (7.4), costo y
presupuesto (7.5), control de los agentes (7.6), comunicación con el cliente (7.7) y gobierno (6.5).

### 4.1 Entradas de la definición

- **Transcripciones:** el Analista extrae la necesidad de lo que se habló, une varias reuniones y
  marca las contradicciones entre ellas.
- **Mockup preensamblado:** el Analista recorre el prototipo y saca de cada pantalla las
  necesidades, acciones, datos y reglas. Lo que el mockup no resuelve va como pregunta abierta.

Cada punto del documento cita su origen (reunión y frase, o pantalla y elemento). Lo que no tiene
origen no entra.

> Origen: «El primer agente debe tomar transcripciones de reuniones…» y «puede haber un mockup
> preensamblado en formato HTML o alguna tecnología que permita la exploración de la necesidad».

### 4.2 Formato según la metodología

| Metodología | Formato del documento |
|---|---|
| **Tradicional** | Requisitos funcionales y no funcionales numerados, alcance cerrado, fases con hitos, criterios por requisito, gestión de cambios formal, firma |
| **Agile** | Visión y objetivo medible, épicas e historias («Como… quiero… para…»), criterios Dado/Cuando/Entonces, MoSCoW y MVP, definición de hecho |
| **Híbrido** | Requisitos críticos cerrados al modo tradicional; el resto como backlog ágil; hitos de fase con sprints adentro; qué admite cambio y qué no |

### 4.3 Qué convalida el Revisor en la definición

1. **La necesidad está definida:** todo punto con origen; sin contradicciones abiertas; si entró
   por mockup, toda pantalla tiene requisito y todo requisito tiene pantalla.
2. **Metodología y ambientes son coherentes:**
   - Agile exige integración y entrega continua y un ambiente por cambio.
   - Tradicional exige DEV → QA → UAT → producción, con pase formal entre ambientes.
   - Híbrido exige las dos cosas, y declarar qué sale por cada camino.
3. **Las decisiones técnicas son consistentes:** el mockup coincide con el stack de destino; hay
   datos de prueba por ambiente; cada integración tiene sandbox o simulación; el plazo coincide
   con la metodología.

> Origen: «el revisor debería empezar a convalidar si las metodologías de desarrollo y los
> ambientes donde se van a desarrollar son coherentes y consistentes».

## 5. Base: sandbox y DevSecOps

> Origen: «La estructura base de toda la solución debe ser crear sandbox específicos acorde a la
> tecnología a donde se despliega el cliente y debe incluir aspectos de DevSecOps».

### 5.1 Sandbox según el destino

| Destino del cliente | Sandbox |
|---|---|
| Nube (AWS / Azure / GCP) | Cuenta o proyecto aislado con los mismos servicios, definido con IaC |
| Kubernetes / contenedores | Clúster o namespace dedicado, mismos charts y versiones |
| Serverless / PaaS | Proyecto separado con ramas de preview |
| On-premise | Réplica en contenedores o VM con las mismas versiones de SO, base y middleware |
| Móvil | Emuladores y builds firmados con certificados de prueba |

Todo sandbox lleva datos sintéticos o enmascarados (nunca reales de producción), integraciones
contra sus sandboxes oficiales o simuladas, y los ambientes que pide la metodología.

### 5.2 Pipeline DevSecOps

| Momento | Control |
|---|---|
| Commit | Escaneo de secretos, linters de seguridad |
| Build | SAST, SCA (dependencias), SBOM |
| Infraestructura | Escaneo de IaC e imágenes, políticas como código |
| Ambiente desplegado | DAST, pruebas de permisos |
| Staging de ataque | Pentest automatizado, fuzzing, autorización y abuso de lógica (5.4) |
| Antes de producción | Puerta: con una vulnerabilidad crítica o alta abierta no pasa |

### 5.3 Controles del entorno

- Secretos en un gestor; nunca en código ni en logs.
- Mínimo privilegio por agente: Revisor y Verificador leen; solo Release toca producción.
- Un sandbox por cliente y proyecto; ningún dato ni credencial cruza entre clientes.
- Registro de auditoría de cada acción de cada agente, que alimenta el front operativo.
- El Red Team solo opera dentro del staging de ataque (5.4).

### 5.4 Staging de ataque

> Origen: «Esta incorporado el staging de ataque?» y «Agregalo en v3».

- **Ambiente:** réplica aislada de producción, con la misma infraestructura, versiones y
  configuración de seguridad. Datos sintéticos, integraciones simuladas y sin salida a los sistemas
  reales del cliente.
- **Agente Red Team:** ataca la solución con el modelo de amenazas (6.2) como guía:
  - Pentest automatizado de la superficie expuesta (OWASP Top 10 y OWASP API Top 10).
  - Fuzzing de entradas y APIs.
  - Autorización: acceso a datos de otro usuario o de otro cliente, y escalamiento de privilegios.
  - Inyecciones (SQL, comandos, plantillas) y manejo de sesión.
  - Abuso de la lógica de negocio: saltar pasos, repetir operaciones, valores fuera de rango.
  - Prompt injection y fuga de datos, si la solución usa IA (OWASP Top 10 para LLM).
  - Carga destructiva y agotamiento de recursos, solo dentro de este ambiente.
- **Cada hallazgo** trae severidad (CVSS), una prueba de explotación reproducible y el control que
  falta. Lo corrige el Curador y el Red Team vuelve a atacar para cerrarlo.
- **Puerta:** con un hallazgo crítico o alto abierto no hay release (6.1).
- **Límites:** las herramientas y credenciales del Red Team no existen fuera de este ambiente, y
  cada acción suya queda en auditoría.
- **Clientes regulados:** antes del primer pase a producción, un pentest externo hecho por
  personas, con su informe adjunto al acta de release.
- **Frecuencia:** en cada release que cambia la superficie expuesta, y un ataque completo periódico
  (por ejemplo, trimestral) durante la operación.

## 6. Controles críticos

### 6.1 Salida del sandbox a producción del cliente

- **Agente Release:** versionado semántico, notas de versión, feature flags y **plan de rollback
  probado** antes de cada pase.
- El pase a producción usa las credenciales del cliente guardadas en su gestor de secretos; ningún
  agente las ve en texto.
- 🔒 El cliente aprueba cada pase a producción. Sin plan de rollback no hay pase.

### 6.2 Modelado de amenazas en la definición

- El Revisor suma a la definición (etapa 1b) un **modelo de amenazas** (STRIDE) y la **clasificación de datos**
  (público, interno, confidencial, personal, sensible).
- Cada amenaza alta tiene un control asignado en el sandbox o una historia en la definición.
- El Revisor del sandbox comprueba que esos controles existen.

### 6.3 Insumos del cliente como datos no confiables

- Las transcripciones y mockups se **anonimizan al ingresar:** nombres, emails, teléfonos y
  documentos se reemplazan por marcadores antes de llegar al Analista.
- Ningún texto de un insumo se ejecuta como instrucción para un agente (defensa contra prompt
  injection). Un insumo que intenta dar órdenes se marca y se reporta.
- **Retención:** el original se guarda cifrado durante el proyecto y se borra al cierre, salvo que
  el contrato diga otra cosa.

### 6.4 Cumplimiento normativo

- La definición incluye una sección **Normativa:** marcos que aplican (por ejemplo ISO 27001,
  SOC 2, PCI DSS, protección de datos local) y residencia de los datos.
- El Revisor contrasta esa sección contra el sandbox. Ejemplo: si los datos no pueden salir del
  país, el sandbox y producción corren en una región de ese país.
- Si la normativa no se puede cumplir con los ambientes propuestos, la definición es INCONSISTENTE.

### 6.5 Gobierno humano (RACI)

| Decisión | Responsable | Aprueba | Consultado | Informado |
|---|---|---|---|---|
| Definición | Analista | Cliente | Revisor | Responsable del proyecto |
| Sandbox | Arquitecto de sandbox | Responsable del proyecto | Revisor | Cliente |
| Mockup | Diseño | Cliente | Responsable del proyecto | — |
| Pase a producción | Release | Cliente | Revisor, Verificador | Responsable del proyecto |
| Arquitectura | Arquitecto de solución | Responsable del proyecto | Revisor | Cliente |
| Pedido de cambio | Analista | Cliente | Revisor | Responsable del proyecto |
| UAT | QA | Cliente | Verificador | Responsable del proyecto |
| Traspaso | Documentador | Cliente | Responsable del proyecto | — |
| Cierre | Agente de cierre | Cliente | Responsable del proyecto | Agentes |
| Presupuesto al 100% | — | Responsable del proyecto | Cliente | Agentes |
| Desempate tras 2 pases | — | Responsable del proyecto | Cliente | Agentes |
| Hallazgo crítico del Red Team | Curador | Responsable del proyecto | Revisor, Red Team | Cliente |
| Pentest externo (regulados) | Proveedor externo | Cliente | Red Team | Responsable del proyecto |

- **Escalamiento:** una aprobación sin respuesta en 2 días hábiles se escala al responsable del
  proyecto; el trabajo sigue en lo que no depende de ella.
- Cada aprobación queda registrada con quién, cuándo y sobre qué versión.

## 7. Gestión y calidad del proyecto

### 7.1 Gestión de cambios

- Un pedido de cambio entra por el mismo canal que la necesidad original (transcripción, mockup o
  pedido escrito).
- El Analista genera una **versión nueva de la definición** con lo que cambia y su impacto en
  alcance, plazo, costo y ambientes. El Revisor la convalida y 🔒 el cliente la aprueba.
- Según la metodología:
  - **Agile:** el cambio entra al backlog y se prioriza en el sprint siguiente, sin pedido formal,
    salvo que toque un requisito crítico.
  - **Tradicional:** siempre por pedido formal, con su impacto en el cronograma.
  - **Híbrido:** formal si toca un requisito crítico; si no, como en Agile.
- No se construye un cambio hasta que su versión de la definición está aprobada.

### 7.2 Arquitectura de la solución

- Agente **Arquitecto de solución**, entre la definición aprobada y el sandbox.
- Entrega el modelo de datos, los contratos de API, las integraciones y las decisiones no
  funcionales (rendimiento, disponibilidad, escalabilidad).
- Cada decisión queda en un **ADR**: contexto, opción elegida, alternativas descartadas y
  consecuencias.
- El Revisor la valida contra la definición, el modelo de amenazas y los ambientes convalidados.

### 7.3 Estrategia de pruebas

- Agente **QA**, después de la revisión de código:
  - Pruebas unitarias, de integración y E2E, automáticas en el pipeline.
  - Rendimiento y carga contra los requisitos no funcionales.
  - Accesibilidad (WCAG 2.2 AA) en toda pantalla.
  - Regresión automática en cada cambio.
- **UAT con el cliente** en el ambiente que fija la metodología (UAT en tradicional, preview en
  Agile), con acta de aceptación.

### 7.4 Trazabilidad

- Cadena completa: **insumo (cita) → requisito o historia → ADR → commit → test → verificación →
  release → producción**.
- Consultable desde el front: «¿esta historia ya está en producción?», «¿de qué reunión sale este
  cambio?».
- Una historia sin test o un commit sin historia es un hallazgo del Revisor.
- Cada evento de `agente_evento` lleva el proyecto, la historia y la sesión, así que el paso a paso de un
  agente se enlaza con esta cadena (7.8).

### 7.5 Costo, estimación y presupuesto

- **Estimación por historia** antes de la aprobación de la definición.
- **Consumo real medido por proyecto:** tokens por agente, infraestructura del sandbox y
  herramientas.
- **Presupuesto con alertas** al 50%, 80% y 100%. Al 100% se frena lo no crítico y decide el
  responsable del proyecto.
- Alimenta la facturación al cliente con los tokens medidos y la tabla de precios de Cordada; el
  costo que estiman Claude Code y Codex no sirve para facturar (7.8).
- El consumo real sale de los tokens que reportan los dos motores, deduplicados y por turno (7.8).

### 7.6 Control de los agentes

- **Autonomía por rol:** qué puede leer, escribir y desplegar cada agente (mínimo privilegio, 5.3).
- **Modelo asignado por rol, con versión fija.** Cambiarlo queda registrado.
- **Vigilancia:** un agente sin avance pasado un umbral se revisa y se relanza; las fallas
  repetidas escalan a una persona.
- **Evaluación:** cada agente tiene un conjunto de casos que se corre al cambiar su modelo o sus
  instrucciones. Se mide además la tasa de hallazgos del Revisor por Constructor.
- Cada decisión de un agente queda en el registro de auditoría (5.3).
- La vigilancia usa el estado «trabado» calculado sobre `agente_evento` (7.8).

### 7.7 Comunicación con el cliente

- **Informe de avance automático** (semanal, o por sprint o fase), generado desde el front.
- **Demo** al cierre de cada sprint (Agile) o fase (tradicional).
- **Canal de feedback** que alimenta la gestión de cambios (7.1).
- El cliente ve su proyecto en el front con una vista de solo lectura.

### 7.8 Monitoreo de los agentes (Claude Code y Codex)

> Origen: pedido de Gustavo, transmitido por la sesión «Arcus web 005»: cómo se monitorean los agentes cuando corren en Claude Code o en Codex (v4). v5 sumó la lista completa de hooks. v6 sacó las trazas: «Saca lo de trazas porque eso va arcus app». v7 aplica las correcciones de la investigación de «Arcus web 005» (verificación cruzada, 3 de 3). Fuentes: code.claude.com/docs/en/monitoring-usage, /hooks, /headless y /agent-sdk/cost-tracking; developers.openai.com/codex/config-advanced y /noninteractive (hoy en learn.chatgpt.com), vigentes al 17-dic-2026. Nada de esto se probó todavía en una máquina real.

**Qué ejecuta los agentes:** Claude Code o Codex. Los eventos de los dos motores terminan en una misma tabla de Cordada.

**Fuera de Cordada:** las trazas de los agentes (spans de OpenTelemetry por interacción, llamada al modelo y herramienta) van en Arcus app, no en esta plataforma.

| Capa | Para qué | Claude Code | Codex |
|---|---|---|---|
| Eventos en vivo | Front y vigilancia | Hooks (unos 35 eventos). Los que usa Cordada: `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PermissionRequest`, `PermissionDenied`, `Notification`, `SubagentStart`, `SubagentStop`, `Stop`, `StopFailure` y `SessionEnd`. Todos traen `session_id`, `transcript_path`, `cwd`, `hook_event_name` y `prompt_id`. Se usan hooks HTTP, que mandan el JSON por POST a la ingesta sin script | `codex exec --json`: `thread.started`, `turn.started`, `turn.completed`, `turn.failed`, `item.started`, `item.completed` y `error`. En sesiones interactivas no hay ese flujo: el único adaptador es `notify` |
| Métricas y costo | Costo, presupuesto y salud | OpenTelemetry: `CLAUDE_CODE_ENABLE_TELEMETRY=1`, `OTEL_METRICS_EXPORTER` y `OTEL_LOGS_EXPORTER` (tokens, costo estimado, duración) | `turn.completed` trae los tokens, sin modelo ni costo. `[otel]` con `metrics_exporter` y `exporter` (logs) |
| Transcripciones | Auditoría y diagnóstico posterior, no en vivo | Ruta que llega en `transcript_path` (puede ir atrasada respecto del turno: se escribe de forma asíncrona). La ubicación `~/.claude/projects/<carpeta>/<sesión>.jsonl` está **a verificar** | `~/.codex/sessions/`, **a verificar** |

**Codex `notify`:** recibe un único argumento JSON por argv (no por stdin), solo en el evento `agent-turn-complete`, con `type`, `thread-id`, `turn-id`, `cwd`, `input-messages` y `last-assistant-message`. Se configura solo en `~/.codex/config.toml`.

**Arquitectura:**

- Tabla común `agente_evento`: proyecto, sesión, prompt, agente o rol, motor (Claude Code o Codex), tipo (inicio, paso, herramienta, error, espera de aprobación, fin), detalle, tokens y fecha.
- Dos adaptadores escriben en ella: el de los hooks HTTP de Claude Code y el de Codex (`codex exec --json` en ejecuciones de la plataforma; `notify` en sesiones interactivas).
- El front lee la tabla en tiempo real (Realtime), así que muestra igual un agente de un motor o del otro.
- OpenTelemetry va por separado, solo para costo y salud; no alimenta el paso a paso.
- **Correlación:** `session_id` une los eventos, las métricas y las transcripciones de una sesión; el `prompt_id` de los hooks coincide con el `prompt.id` de OpenTelemetry y une las dos fuentes a nivel de pedido.

**Costo:**

- `total_cost_usd` y `costUSD` de Claude Code son **estimaciones del cliente**, con una tabla de precios embebida: no sirven para facturar.
- En `stream-json` y en procesos largos de varios turnos el costo es **acumulado**: el costo de un turno se calcula restando el valor anterior, no sumando.
- **Tokens:** se deduplican por ID de mensaje, porque las herramientas en paralelo repiten el mismo `usage`. El `usage` del resultado no incluye los subagentes; `modelUsage` y `total_cost_usd` sí.
- **Codex:** el adaptador agrega el modelo y el proyecto (por ejemplo, desde `cwd`) y calcula el costo con una tabla de precios propia. `cached_input_tokens` parece ser parte de `input_tokens`: no se suma dos veces.
- **Costo por proyecto en Claude Code:** `OTEL_METRICS_INCLUDE_REPOSITORY=true`, o claves propias en `OTEL_RESOURCE_ATTRIBUTES`.
- La facturación al cliente sale de los tokens medidos por la tabla de precios de Cordada, nunca del costo estimado del cliente (7.5).

**Controles:**

- **Sin contenido en la telemetría.** En Claude Code quedan fijadas en 0 `OTEL_LOG_USER_PROMPTS`, `OTEL_LOG_TOOL_DETAILS`, `OTEL_LOG_TOOL_CONTENT`, `OTEL_LOG_ASSISTANT_RESPONSES` y `OTEL_LOG_RAW_API_BODIES` (esta última enciende todas). `OTEL_LOG_ASSISTANT_RESPONSES` se fija explícitamente en 0, porque si no hereda el valor de `OTEL_LOG_USER_PROMPTS`. En Codex, `log_user_prompt = false` y `log_agent_responses = false`.
- **Identidad en la telemetría:** aunque el contenido vaya redactado, salen igual `user.email`, `user.id`, `organization.id`, los nombres de servidores y herramientas MCP, y `bash_argv0`. En Cordada eso es identidad de clientes: el colector los trata como datos personales y los separa por cliente.
- **Filtro propio en el adaptador:** la redacción de las herramientas es por categoría y no busca secretos dentro del contenido, así que el adaptador recorta y enmascara el detalle antes de enviarlo (6.3).
- **La configuración va a nivel del usuario que ejecuta al agente:** en Codex, `[otel]` y `notify` solo se leen de `~/.codex/config.toml`; el `.codex/config.toml` del proyecto los ignora.
- La tabla está separada por cliente, como el resto de sus datos (8.1).
- Ninguna integración de terceros (Langfuse, Phoenix, Datadog u otras) quedó verificada: no se asume ninguna.

**Agente «trabado»:** ninguna de las dos herramientas tiene una señal nativa, así que es diseño propio de Cordada, no práctica documentada. Se marca trabado cuando, pasado el umbral:

- hay un `PreToolUse` sin su `PostToolUse`;
- hay un `PermissionRequest` o `Notification` pendiente sin respuesta;
- hay un `turn.started` de Codex sin su `turn.completed`;
- no llegó ningún evento desde el último, y la sesión no tuvo `Stop` ni `SessionEnd`.

Alimenta la vigilancia (7.6) y el front.

## 8. Entrega, operación y cierre

### 8.1 Alta del cliente

- **Contrato:** propiedad del código (del cliente, salvo pacto distinto), confidencialidad y
  acuerdo de tratamiento de datos.
- **Checklist de accesos:** repositorio, nube o infraestructura de destino, VPN, sandboxes de las
  integraciones, contactos y matriz RACI.
- **Espacio aislado del cliente en Cordada:** datos, credenciales, agentes y registros separados
  por cliente, con el aislamiento comprobado por test.
- La definición puede arrancar con el contrato firmado; el sandbox no arranca sin los accesos
  completos.

### 8.2 Documentación y traspaso

- Agente **Documentador:** manual de usuario, documentación técnica (arquitectura, ADR, APIs),
  runbooks de operación (deploy, rollback, incidentes) y guía para el equipo del cliente.
- Entrega del repositorio con su historial, la IaC y el pipeline.
- Sesión de traspaso con el equipo del cliente. 🔒 El cliente firma la recepción.

### 8.3 Operación después de la entrega

- **SLA por plan:** disponibilidad y tiempos de respuesta por severidad.
- **Monitoreo** (Health) de infraestructura, backend, front, integraciones y funcionalidad.
- **Incidentes:** diagnóstico de Health → corrección de Curador con test → Release con rollback.
- **Mantenimiento evolutivo:** entra como pedido de cambio (7.1).
- **Parches de seguridad:** el pipeline sigue escaneando dependencias en producción y abre una
  corrección ante una vulnerabilidad crítica.

### 8.4 Cierre del proyecto

- Checklist: destruir el sandbox, borrar los datos sintéticos y los insumos originales (6.3),
  revocar las credenciales y los accesos de los agentes, y archivar la trazabilidad y la auditoría
  por el plazo del contrato.
- Acta de cierre con las métricas finales. 🔒 El cliente la firma.

### 8.5 Mejora continua

- **Métricas DORA por proyecto:** frecuencia de deploy, tiempo de entrega de un cambio, tasa de
  fallas por cambio y tiempo de recuperación.
- **Métricas de los agentes:** pases del Revisor, hallazgos por etapa y costo por historia.
- **Retrospectiva** al cierre de cada sprint o fase y del proyecto. Las lecciones ajustan a los
  agentes (criterios del Revisor, casos de evaluación de 7.6), con registro de cada cambio.

## 9. El front operativo

Por pedido muestra:

- **Entrada** (transcripción o mockup), **metodología** y **ambientes**.
- **Etapa actual y agente a cargo**, con su estado: analizando → en revisión → devuelto (pase 1/2)
  → listo para el cliente → aprobado → en sandbox → construyendo → en release → en producción.
- **Sandbox:** tecnología de destino, ambientes y estado.
- **Semáforo DevSecOps:** vulnerabilidades abiertas por severidad, último escaneo y si la puerta
  a producción está abierta o cerrada.
- **Aprobaciones pendientes:** quién debe aprobar qué y desde cuándo.
- **Costo:** consumo contra presupuesto, con las alertas de 7.5.
- **Trazabilidad:** de cada historia, su origen, sus tests y si ya está en producción.
- **Salud de los agentes:** cuál está trabajando, cuál está trabado y cuál escaló.
- **Métricas DORA** del proyecto.
- **Staging de ataque:** último ataque, hallazgos abiertos por severidad y si bloquean el release.
- **Vista del cliente:** su proyecto, de solo lectura.
- **Paso a paso en vivo** de cada agente, del motor que sea (Claude Code o Codex), desde
  `agente_evento` (7.8).

## 10. Criterios de aceptación de esta definición

1. Un pedido entra por transcripción o por mockup y sale con un documento de definición cuyo
   formato corresponde a la metodología pedida.
2. El Revisor marca INCONSISTENTE una definición Agile sobre un ambiente sin entrega continua.
3. Ningún dato personal de un insumo llega sin anonimizar al Analista.
4. Ningún cambio llega a producción con una vulnerabilidad crítica o alta abierta, sin plan de
   rollback o sin aprobación registrada del cliente.
5. El front operativo muestra, para cada pedido, su etapa, su agente y sus aprobaciones pendientes.
6. Un pedido de cambio genera una versión nueva de la definición con su impacto, y no se construye
   hasta que el cliente la aprueba.
7. Toda historia en producción se rastrea hasta la cita del insumo que la originó y el test que la
   verifica.
8. Un proyecto que llega al 100% de su presupuesto frena lo no crítico y avisa al responsable.
9. Un agente sin avance pasado el umbral se detecta y se relanza o escala.
10. Al cierre, el sandbox, los datos y las credenciales del proyecto ya no existen, y hay acta firmada.
11. Los datos de un cliente no son visibles desde el espacio de otro cliente.
12. Ningún release pasa con un hallazgo crítico o alto del Red Team abierto, y el Red Team no ejecuta
    nada fuera del staging de ataque.
13. Un agente que corre en Claude Code y otro en Codex se ven en el front con el mismo formato, y
    ningún evento lleva secretos ni datos del cliente sin enmascarar.

## 11. Preguntas abiertas

1. ¿Cuántos minutos sin eventos marcan a un agente como trabado? (La pregunta de v3 sobre qué
   sistema ejecuta los agentes quedó respondida en 7.8.)
2. ¿Quién es el «responsable del proyecto» del lado de Break Point en cada cliente?
3. ¿Qué tecnologías de destino se ofrecen en la primera versión comercial (todas las de 5.1 o un
   subconjunto)?
4. ¿Qué planes de SLA se ofrecen, con qué disponibilidad y tiempos de respuesta?
5. ¿Por cuánto tiempo se archivan la trazabilidad y la auditoría después del cierre?
6. ¿La estimación se expresa en puntos de historia o en horas-agente?
7. ¿Quién hace el pentest externo y para qué clientes es obligatorio?
