# Cordada — Definición de la plataforma agéntica · v1

**Versión:** v1 · **Fecha:** 17-dic-2026 · **Estado:** para aprobación de Gustavo
**Origen:** sesión de definición del 17-dic-2026 (pedidos de Gustavo, citados en cada sección)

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

**Entra en v1:** el ciclo completo de agentes (sección 4), la base de sandbox con DevSecOps
(sección 5) y los cinco controles críticos (sección 6).

**Fuera de v1** (sección 9, para una versión siguiente): gestión de cambios, arquitectura de la
solución, QA completo, trazabilidad, costo, control de agentes, comunicación con el cliente,
documentación, operación posterior, cierre, mejora continua y alta del cliente.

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
| 0a | Definición | **Analista de necesidad** | Transcripciones de reuniones **o** mockup navegable (HTML u otra tecnología) + metodología pedida | Documento de definición en el formato de la metodología, con origen citado por punto | — |
| 0b | Consistencia | **Revisor** (modo definición) | Documento de definición | CONSISTENTE / INCONSISTENTE con hallazgos | 🔒 Cliente aprueba |
| 1a | Base | **Arquitecto de sandbox** | Ambientes y stack convalidados | Sandbox con IaC y DevSecOps | — |
| 1b | Base | **Revisor** (modo sandbox) | Sandbox | Réplica fiel + controles activos: sí / no | Sin sandbox apto no se escribe código |
| 2 | Descubrimiento | **Explorador** | Código y datos existentes | Mapa de terreno y riesgos | — |
| 3 | Diseño | **Diseño** | Definición aprobada | Mockup versionado por pantalla | 🔒 Cliente aprueba |
| 4 | Construcción | **Constructor** | Historia o requisito | Cambio con tests, dentro del sandbox | Pipeline DevSecOps en verde |
| 5 | Revisión | **Revisor** (modo código) | Cambio | APTO / hallazgos | Cero regresiones abiertas |
| 6 | Verificación | **Verificador** | Criterios de aceptación de la definición | Evidencia por criterio | — |
| 7 | Release | **Release** | Cambio verificado | Versión, notas, flags, plan de rollback | 🔒 Cliente aprueba el pase |
| 8 | Validación | **Navegador** | Producción del cliente | Prueba como usuario real | — |
| 9 | Operación | **Health** y **Curador** | Producción | Diagnóstico y corrección con test | — |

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
| Antes de producción | Puerta: con una vulnerabilidad crítica o alta abierta no pasa |

### 5.3 Controles del entorno

- Secretos en un gestor; nunca en código ni en logs.
- Mínimo privilegio por agente: Revisor y Verificador leen; solo Release toca producción.
- Un sandbox por cliente y proyecto; ningún dato ni credencial cruza entre clientes.
- Registro de auditoría de cada acción de cada agente, que alimenta el front operativo.

## 6. Controles críticos

### 6.1 Salida del sandbox a producción del cliente

- **Agente Release:** versionado semántico, notas de versión, feature flags y **plan de rollback
  probado** antes de cada pase.
- El pase a producción usa las credenciales del cliente guardadas en su gestor de secretos; ningún
  agente las ve en texto.
- 🔒 El cliente aprueba cada pase a producción. Sin plan de rollback no hay pase.

### 6.2 Modelado de amenazas en la definición

- El Revisor suma a la etapa 0 un **modelo de amenazas** (STRIDE) y la **clasificación de datos**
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
| Desempate tras 2 pases | — | Responsable del proyecto | Cliente | Agentes |

- **Escalamiento:** una aprobación sin respuesta en 2 días hábiles se escala al responsable del
  proyecto; el trabajo sigue en lo que no depende de ella.
- Cada aprobación queda registrada con quién, cuándo y sobre qué versión.

## 7. El front operativo

Por pedido muestra:

- **Entrada** (transcripción o mockup), **metodología** y **ambientes**.
- **Etapa actual y agente a cargo**, con su estado: analizando → en revisión → devuelto (pase 1/2)
  → listo para el cliente → aprobado → en sandbox → construyendo → en release → en producción.
- **Sandbox:** tecnología de destino, ambientes y estado.
- **Semáforo DevSecOps:** vulnerabilidades abiertas por severidad, último escaneo y si la puerta
  a producción está abierta o cerrada.
- **Aprobaciones pendientes:** quién debe aprobar qué y desde cuándo.

## 8. Criterios de aceptación de esta definición

1. Un pedido entra por transcripción o por mockup y sale con un documento de definición cuyo
   formato corresponde a la metodología pedida.
2. El Revisor marca INCONSISTENTE una definición Agile sobre un ambiente sin entrega continua.
3. Ningún dato personal de un insumo llega sin anonimizar al Analista.
4. Ningún cambio llega a producción con una vulnerabilidad crítica o alta abierta, sin plan de
   rollback o sin aprobación registrada del cliente.
5. El front operativo muestra, para cada pedido, su etapa, su agente y sus aprobaciones pendientes.

## 9. Fuera de v1 (próxima versión)

| # | Tema |
|---|---|
| 6 | Gestión de cambios después de la aprobación |
| 7 | Arquitectura de la solución y registro de decisiones (ADR) |
| 8 | Estrategia de pruebas completa y UAT con el cliente |
| 9 | Trazabilidad requisito → historia → commit → test → deploy |
| 10 | Costo, estimación y presupuesto |
| 11 | Control de los propios agentes (autonomía, vigilancia, evaluación) |
| 12 | Comunicación con el cliente |
| 13 | Documentación y traspaso |
| 14 | Operación después de la entrega (SLA, soporte) |
| 15 | Cierre del proyecto (destrucción del sandbox y los datos) |
| 16 | Mejora continua (métricas DORA, retrospectiva) |
| 17 | Alta del cliente y aislamiento entre clientes en Cordada |

## 10. Preguntas abiertas

1. ¿Qué sistema ejecuta los agentes y dónde quedan sus eventos? Lo necesita el front operativo.
2. ¿Quién es el «responsable del proyecto» del lado de Break Point en cada cliente?
3. ¿Qué tecnologías de destino se ofrecen en la primera versión comercial (todas las de 5.1 o un
   subconjunto)?
