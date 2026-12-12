# Propuestas — Cordada

Funcionalidad que hoy no existe (clase ALCANCE). Una línea por propuesta. Nada de acá se construye sin OK explícito de Gustavo.

## Posicionamiento (informe del 23-nov-2026, https://claude.ai/artifact/CSAnAPC5cRapMhySxw8F2B)

Medido en producción. Orden por impacto.

- **C8. Camino para borrar un lead.** El aviso dice «salvo que pidas que los borremos» y el panel de Arcus no tiene forma de borrar un contacto (revisor, 24-nov-2026). Se construye en `arcus-web`, con doble confirmación.

## Panel de agentes en vivo (pedido de Gustavo, 11-dic-2026)

- **C9. Front de cara al cliente: pedidos, compuerta, agentes y producto en vivo.** Mockup v7, con datos de ejemplo, público con OK de Gustavo (12-dic-2026): https://claude.ai/artifact/2dopgYj2by8hHzBGbk6h4e (copias de cada versión en `docs/mockups/`). Escena 3D con el look de la landing. Definido por Gustavo el 12-dic-2026: a la izquierda los pedidos, a la derecha los flujos ordenados de agentes, que terminan en las capas técnicas (sin marcas) y en el producto, una app para facturar y cobrar; sin fondo negro. Los pedidos muestran de dónde vienen (Jira, Slack, Trello, Zendesk, WhatsApp, correo, formulario web), Datos va al final de la barra y al pararse en un agente se abre su sala de operaciones (v3): barra superior con lo que hace y sus números, flujograma con robots trabajando en cada estación, líneas de otros clientes, un gráfico propio de su función y los 24 clientes en paralelo. Al tocar un pedido, un hilo o un bloque se enciende su camino de punta a punta y aparece el producto pedido (v4). También al elegir uno de los 24 clientes; a la derecha las etapas se encienden en paralelo y en degradé hasta el stack, y el mismo efecto funciona dentro del modal (v5). Cliente objetivo definido por Gustavo el 12-dic-2026: 55% empresas grandes y 45% medianas, de Estados Unidos y Latinoamérica, en banca, fintech, retail, comunicaciones, publicidad, automotriz, energía y metalmecánica; las 24 del mockup son inventadas (13 grandes y 11 medianas, en seis países) (v7). El botón «Comparar» corre una fábrica tradicional y la de Cordada lado a lado, con una simulación de supuestos ajustables (v4): antes de usarla con clientes hay que reemplazar los valores de ejemplo por datos medidos. Falta decidir de dónde salen los datos reales (bitácora, pasajes, git, despliegues) y dónde vive (una ruta de la landing o una app aparte). Espera el OK del mockup. La v1 (tablero oscuro, https://claude.ai/artifact/Ji4aXAbBfF6VmWW1DhK9TH) fue descartada por Gustavo el 12-dic-2026.
