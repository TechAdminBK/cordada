# Cordada — Definición de la plataforma agéntica · v10

**Versión:** v10 (reemplaza a v9) · **Fecha:** 18-dic-2026 · **Estado:** aprobada por Gustavo el 18-dic-2026 («Apruebo la v10»); reemplaza a la v9 como versión vigente
**Origen:** sesión de definición del 17-dic-2026 (pedidos de Gustavo, citados en cada sección). v2 suma todo lo que v1 dejaba afuera, por pedido de Gustavo: «Agrega todo lo omitido». v3 suma el staging de ataque (sección 5.4): «Agregalo en v3». v4 suma el monitoreo de los agentes en Claude Code y Codex (sección 7.8) y responde la pregunta abierta 1. v5 suma la lista completa de hooks de monitoreo. v6 saca las trazas, que van en Arcus app: «Saca lo de trazas porque eso va arcus app». v7 corrige y precisa el monitoreo (7.8) y el costo (7.5) con la investigación de «Arcus web 005». v8 pasa todo el monitoreo de los agentes a Arcus app: «Todo el monitoreo de la 7.8 a Arcus app». v9 incorpora las respuestas de Gustavo a las siete preguntas abiertas, del 18-dic-2026 (sección 11). v10 suma cuatro controles que faltaban frente al artículo «Agente o workflow ya no es la pregunta correcta» (Brian Montero, 17-dic-2026): parada total, tope de costo por tarea, autonomía que crece con la confianza y medición continua de la calidad de los agentes (7.5 y 7.6). Gustavo eligió sumarlos en una v10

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

**Entra en v10:** todo el ciclo de vida del proyecto, desde el alta del cliente hasta el cierre: el
ciclo de agentes (sección 4), la base de sandbox con DevSecOps y el staging de ataque (sección 5), los controles críticos
(sección 6), la gestión y la calidad del proyecto, que consume el monitoreo de los agentes desde Arcus app (sección 7) y la entrega, la operación y el cierre
(sección 8).

**Fuera de v10:** nada de lo identificado en la sesión de definición. Lo que aparezca después entra
como pedido de cambio de esta definición (sección 7.1). Las trazas y todo el monitoreo de los
agentes no son parte de Cordada: los provee Arcus app (7.8).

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
| 13 | Operación | **Health** y **Curador** | Producción | Diagnóstico y corrección con test, con el mejor esfuerzo (sin SLA al inicio, 8.3) | — |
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

**Primera versión comercial:** nube y serverless / PaaS. Kubernetes, on-premise y móvil se suman
después, cada uno como pedido de cambio de esta definición.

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
- **Pentest externo:** obligatorio solo para clientes regulados (por ejemplo, finanzas y salud):
  antes del primer pase a producción, hecho por personas de un proveedor externo, con su informe
  adjunto al acta de release. Para el resto de los clientes es opcional, con costo aparte.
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

**Responsable del proyecto:** al inicio, Gustavo en todos los clientes. Se delega cuando el volumen
lo justifique.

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
- Cada evento que entrega Arcus app lleva el proyecto, la historia y la sesión, así que el paso a paso
  de un agente se enlaza con esta cadena (7.8).

### 7.5 Costo, estimación y presupuesto

- **Unidad de estimación y de cotización:** la cantidad de necesidades, por nivel, que hace falta
  resolver para cada entregable. Los niveles son de complejidad (bajo, medio y alto), y el valor
  del entregable se estima a partir de cuántas necesidades tiene de cada nivel, con el precio de
  cada nivel en la tabla de Cordada. Se estima antes de la aprobación de la definición.
- **Consumo real medido por proyecto:** tokens por agente, infraestructura del sandbox y
  herramientas.
- **Tope de costo por tarea:** cada tarea de un agente tiene un tope de tokens según su nivel de
  complejidad. Al llegar al tope el agente se detiene y la tarea escala al responsable del
  proyecto, para que un agente en loop no consuma el presupuesto antes de la primera alerta.
- **Presupuesto con alertas** al 50%, 80% y 100%. Al 100% se frena lo no crítico y decide el
  responsable del proyecto.
- Alimenta la facturación al cliente con los tokens medidos y la tabla de precios de Cordada; el
  costo que estiman Claude Code y Codex no sirve para facturar.
- El consumo real sale de los tokens por turno que entrega Arcus app (7.8).

### 7.6 Control de los agentes

- **Autonomía por rol:** qué puede leer, escribir y desplegar cada agente (mínimo privilegio, 5.3).
- **Modelo asignado por rol, con versión fija.** Cambiarlo queda registrado.
- **Vigilancia:** un agente sin avance pasado un umbral se revisa y se relanza; las fallas
  repetidas escalan a una persona.
- **Evaluación:** cada agente tiene un conjunto de casos que se corre al cambiar su modelo o sus
  instrucciones. Se mide además la tasa de hallazgos del Revisor por Constructor.
- Cada decisión de un agente queda en el registro de auditoría (5.3).
- **Parada total:** un botón en el front detiene al instante todos los agentes de un proyecto o de
  un cliente. Lo puede usar el responsable del proyecto o el cliente en su proyecto; solo el
  responsable lo reanuda, y la parada y la reanudación quedan en auditoría.
- **Autonomía que crece con la confianza:** cada compuerta interna empieza como aprobación previa
  de una persona y pasa a revisión posterior cuando el agente acumula historial sin regresiones en
  ese tipo de tarea. Ante una regresión vuelve a aprobación previa. Las aprobaciones del cliente y
  todo lo irreversible (pase a producción, borrado, cierre) nunca se automatizan.
- **Calidad medida en continuo:** por agente se miden la tasa de devoluciones del Revisor, las
  fallas del Verificador y los hallazgos del Red Team. Si una empeora contra su línea base, se
  avisa al responsable y ese agente vuelve a aprobación previa hasta corregirse.
- La vigilancia usa el estado de cada agente que entrega Arcus app (7.8).

### 7.7 Comunicación con el cliente

- **Informe de avance automático** (semanal, o por sprint o fase), generado desde el front.
- **Demo** al cierre de cada sprint (Agile) o fase (tradicional).
- **Canal de feedback** que alimenta la gestión de cambios (7.1).
- El cliente ve su proyecto en el front con una vista de solo lectura.

### 7.8 Monitoreo de los agentes: lo provee Arcus app

> Origen: Gustavo, 17-dic-2026: «Todo el monitoreo de la 7.8 a Arcus app, el punto 1 ya esta afuera». Las trazas ya habían salido en v6. La especificación que estaba en v7 (eventos en vivo por hooks y `codex exec --json`, costo, transcripciones, enmascarado y estado «trabado») se transfirió a Arcus app.

**Cordada no captura ni guarda el monitoreo de los agentes.** Lo hace Arcus app, el control plane: eventos en vivo, métricas y costo, transcripciones, trazas, enmascarado y cálculo del estado «trabado», para agentes que corren en Claude Code o en Codex.

**Cordada lo consume** para:

- el paso a paso en vivo y el estado de cada agente en el front (9);
- la vigilancia de los agentes (7.6);
- el consumo real por proyecto, que alimenta presupuesto y facturación (7.5);
- el enlace entre lo que hizo un agente y la cadena de trazabilidad (7.4).

**Lo que Cordada necesita de Arcus app** (contrato entre los dos productos):

| Necesidad | Para qué en Cordada |
|---|---|
| Eventos de cada agente con proyecto, cliente, historia, sesión, motor, tipo y fecha, en tiempo real | Front y vigilancia |
| Estado de cada agente: trabajando, esperando aprobación, trabado, terminado o con error | Front y vigilancia |
| Tokens por turno, deduplicados y con el modelo, por proyecto | Presupuesto y facturación con la tabla de precios de Cordada |
| Sin contenido de prompts ni de resultados de herramientas, sin secretos ni datos personales del cliente | Control 6.3 |
| Datos separados por cliente, sin acceso cruzado | Aislamiento 8.1 |

La llave común entre los dos productos es el identificador de sesión del agente.

**Acceso:** Arcus app le da a Cordada un token de acceso, con el que Cordada lee esos datos. El
token vive como secreto del lado servidor de Cordada, nunca en el navegador ni en el front del
cliente, solo permite leer y se puede revocar y rotar desde Arcus app. Cómo se emite el token y
cómo se transportan los datos lo define Arcus app.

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

- **Sin SLA al inicio:** la operación es con el mejor esfuerzo hasta tener métricas reales de
  disponibilidad y tiempos de respuesta. Los planes de SLA se definen después, con esas métricas.
- **Monitoreo** (Health) de infraestructura, backend, front, integraciones y funcionalidad.
- **Incidentes:** diagnóstico de Health → corrección de Curador con test → Release con rollback.
- **Mantenimiento evolutivo:** entra como pedido de cambio (7.1).
- **Parches de seguridad:** el pipeline sigue escaneando dependencias en producción y abre una
  corrección ante una vulnerabilidad crítica.

### 8.4 Cierre del proyecto

- Checklist: destruir el sandbox, borrar los datos sintéticos y los insumos originales (6.3),
  revocar las credenciales y los accesos de los agentes, y archivar la trazabilidad y la auditoría
  durante 12 meses desde el cierre. Pasado ese plazo se borran, con aviso previo al cliente.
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
- **Salud de los agentes:** cuál está trabajando, cuál está trabado y cuál escaló, su calidad
  contra la línea base y su nivel de autonomía.
- **Parada total** del proyecto o del cliente, siempre visible (7.6).
- **Métricas DORA** del proyecto.
- **Staging de ataque:** último ataque, hallazgos abiertos por severidad y si bloquean el release.
- **Vista del cliente:** su proyecto, de solo lectura.
- **Paso a paso en vivo** de cada agente, del motor que sea (Claude Code o Codex), con los datos que
  entrega Arcus app (7.8).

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
13. Un agente que corre en Claude Code y otro en Codex se ven en el front con el mismo formato, con los
    datos que entrega Arcus app, y
    ningún evento lleva secretos ni datos del cliente sin enmascarar.
14. La parada total detiene a todos los agentes del proyecto o del cliente, y ninguno vuelve a
    actuar hasta que el responsable lo reanuda.
15. Una tarea que llega a su tope de tokens se detiene y escala sin seguir consumiendo.
16. Un agente cuya calidad cae contra su línea base vuelve a aprobación previa, y ninguna
    aprobación del cliente ni acción irreversible queda en revisión posterior.

## 11. Preguntas abiertas

No quedan preguntas abiertas. Gustavo contestó las siete el 18-dic-2026, y cada respuesta quedó
escrita en la sección donde aplica:

| # | Pregunta | Respuesta de Gustavo | Dónde quedó |
|---|---|---|---|
| 1 | Interfaz de Arcus app a Cordada | «Arcus app le da una token» | 7.8 |
| 2 | Responsable del proyecto | Gustavo al inicio | 6.5 |
| 3 | Tecnologías de destino | Cloud y serverless primero | 5.1 |
| 4 | SLA | Sin SLA al inicio | 8.3 y etapa 13 |
| 5 | Retención | 12 meses | 8.4 |
| 6 | Unidad de estimación | «Cantidad de necesidades por nivel para realizar entregables» | 7.5 |
| 7 | Pentest externo | Solo clientes regulados | 5.4 |

Gustavo confirmó el 18-dic-2026 que los «niveles» de la respuesta 6 son de complejidad: «Sí,
niveles de complejidad y en base a eso se estima el valor».
