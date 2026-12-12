# frontend-web

Interfaz web ligera construida en **HTML5**, **CSS3** y **JavaScript vanilla** sin paso de compilación, lista para servirse como archivos estáticos (`public/`) detrás del reverse proxy Nginx en la **Etapa 5**.

## Puerto por defecto

- `80` (al servirse desde Nginx en contenedor o detrás del servicio `gateway`)

## Rutas relativas que consume

El código JavaScript en `public/app.js` apunta exclusivamente a rutas relativas (sin URLs ni puertos hardcodeados):

| Operación en UI | Petición HTTP | Servicio destino (vía `gateway`) |
| :--- | :--- | :--- |
| Cargar catálogo | `GET /api/store/products` | `store-php` -> `GET /products` |
| Ejecutar compra | `POST /api/store/checkout` | `store-php` -> `POST /checkout` |
| Consultar tracking | `GET /api/shipping/shipments/<id>` | `shipping-django` -> `GET /shipments/<id>` |

## Estructura

- `public/index.html`: estructura de catálogo, formulario de compra, resultado del circuito y buscador de tracking.
- `public/styles.css`: estilos responsivos limpios.
- `public/app.js`: lógica de interacción con la API mediante `fetch`.
