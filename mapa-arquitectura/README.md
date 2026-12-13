# Mapa de Arquitectura (Plantilla 100% Portable)

Visualizador interactivo de **1 sola pantalla (0 scroll, 0 zoom)** con **2 niveles de detalle** y **lenguaje natural**, diseñado para abrirse con doble clic en el navegador (`file://`) sin instalar dependencias ni levantar servidores.

## Todo vive dentro de esta única carpeta (todos los archivos ≤ 200 líneas)

```text
mapa-arquitectura/
├── AGENTS.md           # Punto de entrada automático para agentes
├── .agents/
│   └── skills/mapa-arquitectura/
│       ├── SKILL.md              # Procedimiento y reglas de diseño
│       └── references/schema.md  # Contrato de datos y validación
├── index.html          # Esqueleto genérico
├── css/                # Estilos modulares (base, diagram, infra-view, overlays)
├── data/               # <--- ÚNICA CARPETA QUE CAMBIA POR PROYECTO
│   ├── meta.js         # Títulos, tamaño de grilla y toggles
│   ├── blocks.js       # Nivel 1: bloques principales en (col, row)
│   ├── block-files.js  # Nivel 2: archivos internos de cada bloque
│   ├── connections.js  # Flechas en lenguaje natural
│   ├── tour.js         # Recorrido paso a paso del flujo principal
│   ├── infra.js        # Vista secuencial de armado y despliegue (4 pasos)
│   └── history.js      # Hitos de evolución (opcional)
└── js/                 # Motor genérico reutilizable sin modificaciones
```

## Cómo usarlo en cualquier otro repositorio (1 carpeta, 1 mensaje)

1. Copiá **únicamente la carpeta `mapa-arquitectura/`** a la raíz del otro proyecto (o clona esta carpeta como repo independiente).
2. Pedile al agente:
   > *"Leé `mapa-arquitectura/AGENTS.md` y adaptá `mapa-arquitectura/data/` a este repositorio."*
3. Abrí `mapa-arquitectura/index.html` con doble clic en tu navegador.
