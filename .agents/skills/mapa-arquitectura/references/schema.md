# Esquema de datos de `mapa-arquitectura/data/`

Todos los archivos registran propiedades sobre `window.MapaArq = window.MapaArq || {};`.

## 1. `data/meta.js` → `window.MapaArq.META`

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `pageTitle`, `projectTitle`, `subtitle` | `string` | Título de pestaña y encabezado superior |
| `gridCols`, `gridRows` | `number` | Tamaño de la grilla fija del Nivel 1 (recomendado `3..5` × `2..3`) |
| `liveViewLabel`, `infraViewLabel` | `string` | Nombres de las dos vistas principales |
| `tourButtonLabel`, `historyButtonLabel` | `string` | Textos de botones en barra superior |
| `drawerAppTabLabel`, `drawerInfraTabLabel` | `string` | Pestañas del panel lateral de detalle |
| `enableInfraView`, `enableTour`, `enableHistory` | `boolean` | Ocultan automáticamente funciones que no apliquen al repo |

## 2. `data/blocks.js` → `window.MapaArq.BLOCKS[]`

```js
{
  id: 'api-pagos',          // Identificador único
  col: 2,                   // Columna 1..META.gridCols
  row: 2,                   // Fila 1..META.gridRows
  kind: 'app',              // 'app' | 'proxy' | 'db' | 'infra' (db/infra usan borde punteado)
  color: '#2563eb',         // Color acento superior
  badge: 'Node · API',      // Etiqueta corta
  title: 'Cobros',          // Nombre en lenguaje natural (2-4 palabras)
  summary: '...',           // Qué hace en 1 frase cotidiana
  foot: 'Puerto 3000'       // Dato clave al pie (URL, volumen, métrica)
}
```

## 3. `data/block-files.js` → `window.MapaArq.BLOCK_FILES`

Mapa `{ [blockId]: { app: FileItem[], infra: FileItem[] } }`:

```js
{
  title: '1. Recibe el pedido',
  file: 'src/routes/checkout.ts',
  desc: 'Valida el carrito y llama al servicio de cobros.'
}
```

## 4. `data/connections.js` → `window.MapaArq.CONNECTIONS[]`

```js
{
  id: 'e-web-api',
  from: 'frontend',
  to: 'api',
  label: 'envía el formulario', // Acción natural (2-5 palabras)
  route: 'auto'
}
```

Valores admitidos para `route`:
- `'auto'`: infiere la ruta según `(col, row)`.
- `'h'` / `'h-left'`: horizontal directo derecha / izquierda.
- `'v'` / `'v-up'`: vertical directo abajo / arriba.
- `'right-then-down'` / `'left-then-down'`: sale horizontal por espacio libre superior y baja al destino.
- `'bottom-left-elbow'` / `'bottom-right-elbow'`: baja al pasillo horizontal entre filas, dobla y entra arriba del destino.

## 5. `data/tour.js` → `window.MapaArq.TOUR[]`

```js
{
  step: 1,
  title: '1. El cliente toca comprar',
  text: 'Explicación breve en 1 frase.',
  nodes: ['frontend', 'api'],
  edges: ['e-web-api']
}
```

## 6. `data/infra.js` → `window.MapaArq.INFRA_VIEW`

Secuencia intuitiva de 3 a 4 pasos de izquierda a derecha conectados con flechas (`→`) en 1 sola pantalla:

```js
{
  banner: 'Frase aclaratoria superior (cuándo corre esta fase).',
  stages: [
    { step: '1', title: '...', color: '#7c3aed', kind: 'flow',   cards: [{ title, tag, desc }], note },
    { step: '2', title: '...', color: '#2563eb', kind: 'builds', intro, items: [{ blockId, name, metric, desc }], note },
    { step: '3', title: '...', color: '#ea580c', kind: 'boot',   waitText, tiers: [{ label, hint, members: [{ blockId, label }] }] },
    { step: '4', title: '...', color: '#15803d', kind: 'access', zones: [{ tone: 'public'|'internal'|'private', title, items?|desc?|list? }] }
  ]
}
```

## 7. `data/history.js` → `window.MapaArq.HISTORY[]`

```js
{
  stage: 'Etapa 1',
  step: 1,
  title: 'Título corto del hito',
  created: ['archivo1.ts'],
  edited: ['archivo2.ts']
}
```

## Validación rápida (PowerShell)

```powershell
Get-ChildItem .\mapa-arquitectura -Recurse -File | ForEach-Object {
  "{0,-38} {1,4} lineas" -f $_.Name, (Get-Content $_.FullName).Count
}
```
