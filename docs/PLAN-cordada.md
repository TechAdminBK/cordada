# Plan — Cordada (landing y plataforma)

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

## Construcción de la plataforma (definición v9)

Plan para construir lo que define `docs/definicion/plataforma-agentica-v9.md` (aprobada el 18-dic-2026). Gustavo aprobó este plan el 18-dic-2026: «Apruebo el plan». Siete olas en orden: ninguna arranca sin la anterior cerrada en producción. Cada ola se cierra con los criterios de la sección 10 de la definición que nombra, y lleva el ciclo de su nivel de riesgo. **Se puede vender desde la ola 2** («de la reunión a la definición aprobada, viéndolo en vivo»), así que las olas 3 a 6 se construyen con el primer cliente piloto ya adentro.

**Supuestos (regla B):**
- La plataforma es una app nueva, en un repo propio: `TechAdminBK/cordada-app`. Este repo sigue siendo solo la landing.
- El stack es Next.js + Supabase + Vercel, el de los otros productos de Break Point, y coincide con lo que la definición ofrece primero: nube y serverless.
- Es español e inglés desde el primer commit, como la landing.

1. **Ola 0 · Cimientos** 🔴.
   - Repo y app con el estándar de sesión J completo desde el día 1: cookie httpOnly, PKCE, un único choke point server-side, gate de página server-side, MFA aal2 que falla cerrado, nada de `service_role` en el cliente y guard tests que miran comportamiento.
   - Espacio por cliente con RLS y un test de aislamiento.
   - Registro de auditoría append-only y secretos en un gestor.
   - Roles: responsable del proyecto (Gustavo) y cliente de solo lectura.
   - Cierra el criterio 11.
2. **Ola 1 · Front operativo con datos reales** 🟡.
   - Modelo de proyecto, pedido, etapa, agente y aprobación.
   - El front se construye sobre el mockup aprobado `cordada-en-vivo-v9`.
   - Lee los eventos, el estado y los tokens de cada agente desde Arcus app, con el token que emite Arcus app (7.8); el token vive solo en el servidor.
   - Vista de solo lectura del cliente.
   - Cierra los criterios 5 y 13.
   - Depende de que Arcus app exponga el contrato de la 7.8 (sesión arcus-monitoreo, su PR #8).
3. **Ola 2 · Motor de etapas y definición** 🔴, porque toca datos personales de los insumos.
   - Orquestador de etapas con compuertas humanas.
   - Etapas: Alta (0), Analista de necesidad (1a), Revisor en modo definición (1b) y aprobación del cliente.
   - Los insumos se anonimizan al entrar y se defienden contra prompt injection (6.3).
   - Estimación por necesidades × nivel de complejidad (7.5).
   - Gestión de cambios de la definición (7.1).
   - Cierra los criterios 1, 2, 3 y 6.
4. **Ola 3 · Sandbox y DevSecOps** 🔴.
   - Sandbox para nube y serverless, definido con IaC: un proyecto por cliente y ramas de preview.
   - Pipeline con SAST, SCA, secretos e IaC.
   - Revisor en modo sandbox.
   - Semáforo DevSecOps en el front.
   - Etapas 3a y 3b.
5. **Ola 4 · Construcción** 🔴.
   - Etapas 2 y 4 a 9: Arquitecto, Explorador, Diseño, Constructor, Revisor de código, QA y Verificador.
   - Trazabilidad de cada historia, desde la cita del insumo hasta el test y producción (7.4).
   - Presupuesto con alertas, a partir de los tokens que entrega Arcus app (7.5).
   - Vigilancia y relanzamiento de agentes (7.6).
   - Cierra los criterios 7, 8 y 9.
6. **Ola 5 · Ataque, release y producción** 🔴.
   - Etapas 9b a 11: el Red Team en un staging de ataque aislado, y Release con rollback probado y aprobación del cliente.
   - Las credenciales del cliente nunca quedan a la vista.
   - Navegador sobre producción.
   - El pentest externo es solo para clientes regulados.
   - Cierra los criterios 4 y 12.
7. **Ola 6 · Traspaso, operación, cierre y mejora** 🟡.
   - Etapas 12 a 15: Documentador, Health y Curador (sin SLA al inicio).
   - Cierre que destruye el sandbox, los datos y las credenciales, y archiva la trazabilidad 12 meses.
   - Retrospectiva y métricas DORA.
   - Cierra el criterio 10.

## Mockups

- **Panel de control (Cordada en vivo), v9.** La v7 la aprobó Gustavo el 12-dic-2026: «queda aprobado». Las siguientes llevan solo cambios pedidos por él ese día: v8, «saca el nombre de los paises»; v9, «agrega un boton para seleccionar la velocidad de la animacion». Archivo: `docs/mockups/cordada-en-vivo-v9.html`; se ve en `/demo` y, en inglés, en `/en/demo`. Manda sobre las versiones anteriores de esa carpeta. Definiciones: pedidos a la izquierda con su origen, flujos ordenados de agentes a la derecha, capas técnicas sin marcas, producto facturador al final, sin fondo negro, clientes 55% grandes y 45% medianas en seis países, sin nombrarlos.

## Cables de Gustavo

- **Crear el repo `TechAdminBK/cordada-app`** (privado, vacío) en GitHub: desde esta sesión `gh` no puede crear repos en la org. Arranca la ola 0.
- **OK para crear el proyecto de Supabase de `cordada-app`** (tiene costo mensual; plan y región a elegir por Gustavo). Arranca la ola 0.
- **(Opcional) Que Sentry no guarde la IP de quien ve un error:** en sentry.io, organización breakpoint-59 → Settings → Security & Privacy → «Prevent Storing of IP Addresses». El conector no puede cambiarlo. El aviso `cordada-v2` no promete nada sobre la IP, así que no bloquea; vale también para Arcus.
- **Marcar como descartado el lead de prueba** «Prueba de envio (descartar)» (`prueba-cordada@example.com`, 24-nov-2026) en `arcus.breakpoint.biz/admin` → Leads. El panel no tiene forma de borrarlo (propuesta C8).

## Bloqueado

Nada.

## Decisiones abiertas

Ninguna.
