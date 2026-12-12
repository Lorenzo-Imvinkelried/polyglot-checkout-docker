---
name: mapa-arquitectura
description: >-
  Use this skill when the user asks to create, adapt, update, or maintain the
  interactive single-screen natural-language architecture map (`mapa-arquitectura/`)
  for the current repository.
---

# Mapa de Arquitectura (1 Pantalla · Lenguaje Natural)

Esta skill guía al agente para adaptar la plantilla modular `mapa-arquitectura/` a **cualquier repositorio** (apps web, APIs, microservicios, automatizaciones con IA, pipelines, etc.) sin escribir archivos gigantes ni romper la vista de un solo vistazo.

## Principios irrenunciables

1. **Una sola pantalla fija (0 scroll, 0 zoom):** el Nivel 1 debe entrar completo en `100vh` sobre una grilla ordenada (`3×2`, `3×3`, `4×3` o máximo `5×3`) con entre **4 y 12 bloques**. Nunca pongas 30–50 archivos individuales en el diagrama principal.
2. **Dos niveles de detalle:**
   - **Nivel 1 (`data/blocks.js` + `data/connections.js`):** bloques grandes del sistema conectados con flechas sin cruces.
   - **Nivel 2 (`data/block-files.js`):** al hacer clic en un bloque, el panel lateral muestra sus archivos reales ordenados paso a paso (pestaña app + pestaña despliegue/infra).
3. **Lenguaje natural cotidiano:** títulos de bloques y etiquetas de flechas deben explicar **qué hace y qué le pide** en español claro (ej. `"busca el cliente"`, `"guarda la factura"`, `"envía aviso por WhatsApp"`), dejando las rutas de archivo reales solo como subtítulo técnico.
4. **Cero archivos gigantes:** mantené cada archivo de `mapa-arquitectura/` por debajo de **200 líneas**. Si un archivo crece demasiado, dividilo por responsabilidad.
5. **100% portable sin servidor (`file://`):** no uses bundlers, CDN externos ni `<script type="module">` (falla por CORS al abrir con doble clic). Usá siempre scripts clásicos compartiendo `window.MapaArq`.

## Procedimiento para adaptar a otro repositorio

1. **Inspeccionar el proyecto real:** identificá los bloques principales (pantalla/cliente, gateway/router, servicios/módulos de negocio, bases de datos, colas, APIs externas, despliegue).
2. **Diseñar la grilla sin cruces:** ubicá los bloques en coordenadas `(col, row)` de izquierda a derecha siguiendo el flujo natural de uso y dejando bloques conectados adyacentes siempre que sea posible.
3. **Editar únicamente `mapa-arquitectura/data/`:** no modifiques `index.html`, `css/` ni `js/` salvo que necesites un nuevo patrón visual. Consultá el contrato exacto de cada archivo en [references/schema.md](./references/schema.md):
   - `data/meta.js`: título, tamaño de grilla (`gridCols`, `gridRows`), textos de pestañas y flags para ocultar vistas que no apliquen (`enableInfraView`, `enableTour`, `enableHistory`).
   - `data/blocks.js`: bloques del Nivel 1 con `(col, row)`.
   - `data/block-files.js`: archivos internos reales (`app` e `infra`) de cada bloque.
   - `data/connections.js`: flechas en lenguaje natural y su `route`.
   - `data/tour.js`: recorrido guiado de 4 a 8 pasos del flujo principal del negocio.
   - `data/infra.js`: vista secundaria en 3 bandas (control/config, entornos o redes/almacenamiento, métricas u optimizaciones).
   - `data/history.js`: hitos de evolución (`created` y `edited`), o array vacío si no aplica.
4. **Mantener actualizado al evolucionar el repo:** cuando el proyecto sume un módulo importante, cambie conexiones o reciba un fix arquitectónico, actualizá `data/blocks.js`, `data/block-files.js`, `data/connections.js` y agregá un hito en `data/history.js`.

## Verificación obligatoria antes de terminar

Antes de entregar cambios en `mapa-arquitectura/`, verificá:
1. Todos los `from`/`to` de `connections.js`, todos los `nodes` de `tour.js`, todas las claves de `block-files.js` y los `members`/`blockId` de `infra.js` existen en `blocks.js`.
2. Todos los `edges` referenciados en `tour.js` existen en `connections.js`.
3. No hay dos bloques compartiendo la misma celda `(col, row)`, y todas las celdas caen dentro de `1..gridCols` y `1..gridRows`.
4. Ningún archivo dentro de `mapa-arquitectura/` supera las ~200 líneas (consultá el script rápido de chequeo en [references/schema.md](./references/schema.md)).
