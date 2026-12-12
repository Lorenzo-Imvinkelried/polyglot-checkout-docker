# Gateway (Nginx Reverse Proxy)

Esta carpeta está reservada para la **Etapa 5**, donde vas a crear manualmente el archivo `nginx.conf` para exponer un único punto de entrada HTTP para todo el sistema.

## Rutas que espera el frontend

`services/frontend-web` realiza llamadas exclusivamente a rutas relativas (`/api/...`), por lo que el reverse proxy deberá enrutar:

| Ruta externa | Destino interno (red Docker) | Servicio |
| :--- | :--- | :--- |
| `/` | Archivos estáticos de `frontend-web` (o contenedor `frontend-web`) | Frontend Web |
| `/api/store/` | `http://store-php:8001/` (eliminando el prefijo `/api/store`) | Store PHP |
| `/api/shipping/` | `http://shipping-django:8002/` (eliminando el prefijo `/api/shipping`) | Shipping Django |
| `/api/payments/` *(opcional)* | `http://payments-java:8080/` (eliminando el prefijo `/api/payments`) | Payments Java |
| `/api/notifications/` *(opcional)* | `http://notifications-node:8003/` (eliminando el prefijo `/api/notifications`) | Notifications Node |

> Nota: Por regla de `AGENTS.md`, aquí no se incluye ningún `nginx.conf` ni `Dockerfile` precreado. Los vas a construir paso a paso en la Etapa 5.
