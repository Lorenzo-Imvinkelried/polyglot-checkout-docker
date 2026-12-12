# Mapa de Arquitectura (Plantilla Portable)

Visualizador interactivo de **1 sola pantalla (0 scroll, 0 zoom)** con **2 niveles de detalle** y **lenguaje natural**, diseñado para abrirse con doble clic en el navegador (`file://`) sin instalar dependencias ni levantar servidores.

## Estructura modular (todos los archivos < 200 líneas)

```text
mapa-arquitectura/
├── index.html          # Esqueleto genérico (sin textos específicos del proyecto)
├── css/
│   ├── base.css        # Variables, layout 100vh y barra superior
│   ├── diagram.css     # Grilla fija, tarjetas, flechas SVG y barra de recorrido
│   ├── infra-view.css  # Vista secundaria de infraestructura en 3 bandas
│   └── overlays.css    # Panel lateral de archivos internos + modal de historial
├── data/               # <--- ÚNICA CARPETA QUE CAMBIA POR PROYECTO
│   ├── meta.js         # Títulos, tamaño de grilla y toggles de funciones
│   ├── blocks.js       # Bloques de Nivel 1 y sus posiciones (col, row)
│   ├── block-files.js  # Nivel 2: archivos internos de cada bloque
│   ├── connections.js  # Flechas en lenguaje natural entre bloques
│   ├── tour.js         # Recorrido paso a paso del flujo principal
│   ├── infra.js        # Vista de redes, despliegue, volúmenes y optimizaciones
│   └── history.js      # Hitos de creación/edición del proyecto
└── js/                 # Motor genérico reutilizable sin modificaciones
    ├── state.js
    ├── arrows.js
    ├── diagram.js
    ├── infra-view.js
    ├── drawer.js
    ├── tour.js
    ├── history.js
    └── main.js
```

## Cómo llevarlo a cualquier otro repositorio

1. Copiá las carpetas `mapa-arquitectura/` y `.agents/skills/mapa-arquitectura/` a la raíz del nuevo repositorio.
2. Pedile a tu agente: *"Usá la skill `mapa-arquitectura` para adaptar `mapa-arquitectura/data/` a este repositorio"*.
3. Abrí `mapa-arquitectura/index.html` con doble clic en tu navegador.
