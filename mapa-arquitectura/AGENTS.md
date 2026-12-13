# Instrucciones para agentes (`mapa-arquitectura/`)

Esta carpeta es una **plantilla portable** de mapa interactivo de arquitectura (1 sola pantalla sin scroll, 2 niveles de detalle y lenguaje natural).

Antes de crear, adaptar o actualizar este mapa para el repositorio actual:

1. Leé el procedimiento completo en [.agents/skills/mapa-arquitectura/SKILL.md](./.agents/skills/mapa-arquitectura/SKILL.md).
2. Consultá el contrato exacto de datos en [.agents/skills/mapa-arquitectura/references/schema.md](./.agents/skills/mapa-arquitectura/references/schema.md).
3. **Editá únicamente `data/`** (`meta.js`, `blocks.js`, `block-files.js`, `connections.js`, `tour.js`, `infra.js`, `history.js`), manteniendo `index.html`, `css/` y `js/` genéricos.
4. Mantené todos los archivos por debajo de **200 líneas** y 100% compatibles con apertura directa `file://` (sin servidor ni ES modules).
