# Circuito de Compra Online — Laboratorio Políglota de Docker

Proyecto de laboratorio con arquitectura de microservicios políglotas totalmente desacoplados, diseñado para aprender Docker desde cero hasta un entorno multi-contenedor optimizado con reverse proxy.

## Arquitectura general

```text
                        ┌───────────────────────────┐
   Navegador            │      gateway (Nginx)      │  <-- Etapa 5 (reverse proxy)
  ───────────► :80 ────►│  /            -> frontend │
                        │  /api/store/  -> store    │
                        │  /api/shipping/ -> ship   │
                        └──────┬────────────┬───────┘
                               │            │
              ┌────────────────┘            └────────────────────────┐
              ▼                                                      ▼
 ┌─────────────────────────┐                            ┌─────────────────────────┐
 │      frontend-web       │                            │        store-php        │
 │   (HTML + CSS + JS)     │                            │   PHP 8 + Slim (8001)   │
 └─────────────────────────┘                            │  GET  /health           │
                                                        │  GET  /products         │
                                                        │  POST /checkout         │
                                                        └────────────┬────────────┘
                                                                     │ HTTP
                                                                     ▼
                                                        ┌─────────────────────────┐
                                                        │      payments-java      │
                                                        │ Spring Boot 3 (8080)    │
                                                        │  GET  /health           │
                                                        │  POST /payments         │
                                                        │  GET  /payments/{id}    │
                                                        └─┬──────────┬──────────┬─┘
                                                          │          │          │
                                    ┌─────────────────────┘          │          └─────────────────────┐
                                    ▼                                ▼                                ▼
                     ┌─────────────────────────┐      ┌─────────────────────────┐      ┌─────────────────────────┐
                     │       payments-db       │      │     shipping-django     │      │   notifications-node    │
                     │   PostgreSQL (5432)     │      │  Python + Django (8002) │      │ Node + Express (8003)   │
                     └─────────────────────────┘      │  GET  /health           │      │  GET  /health           │
                                                      │  POST /shipments        │      │  POST /notify           │
                                                      │  GET  /shipments/<id>   │      └────────────┬────────────┘
                                                      └────────────┬────────────┘                   │ SMTP (1025)
                                                                   ▼                                ▼
                                                      ┌─────────────────────────┐      ┌─────────────────────────┐
                                                      │       shipping-db       │      │         mailpit         │
                                                      │   PostgreSQL (5432)     │      │   SMTP + Web UI (8025)  │
                                                      └─────────────────────────┘      └─────────────────────────┘
```

## Flujo de una compra

1. El usuario abre `frontend-web` y consulta el catálogo (`GET /api/store/products` -> `store-php`).
2. Al hacer clic en **Comprar**, el frontend envía `POST /api/store/checkout` a `store-php` con `product_id`, `quantity`, `customer_email` y `card_number`.
3. `store-php` valida el producto en su catálogo fijo, calcula el monto total y llama a `POST /payments` en `payments-java`.
4. `payments-java` valida la tarjeta mock (16 dígitos; las terminadas en `0000` se rechazan), persiste el registro en su propia base PostgreSQL y, si el pago se aprueba:
   - Llama a `POST /shipments` en `shipping-django`, que genera un `tracking_code` único y guarda el envío con estado `IN_TRANSIT` en su propia base PostgreSQL aislada.
   - Llama a `POST /notify` en `notifications-node`, que envía el email de confirmación por SMTP a `mailpit`.
5. La respuesta consolidada vuelve hasta el frontend mostrando el estado del pago, el código de seguimiento y el estado de la notificación.
6. Opcionalmente, el usuario consulta el estado del envío en vivo mediante `GET /api/shipping/shipments/<id_o_tracking>`.

## Servicios del repositorio

| Servicio | Carpeta | Stack | Puerto por defecto | Base de datos / Dependencia |
| :--- | :--- | :--- | :---: | :--- |
| Store | `services/store-php` | PHP 8 + Slim 4 + Guzzle | `8001` | Llama a `payments-java` |
| Payments | `services/payments-java` | Java 21 + Spring Boot 3 + Maven | `8080` | PostgreSQL propio (`payments_db`) |
| Shipping | `services/shipping-django` | Python 3 + Django 5 + Gunicorn | `8002` | PostgreSQL propio (`shipping_db`) |
| Notifications | `services/notifications-node` | Node.js + Express + Nodemailer | `8003` | SMTP (`axllent/mailpit`) |
| Frontend | `services/frontend-web` | HTML5 + CSS3 + JS Vanilla | `80` (vía Nginx) | Consume `/api/...` vía `gateway` |
| Gateway | `gateway/` | Nginx (Reverse Proxy) | `80` | Enruta frontend y APIs (Etapa 5) |

Todos los servicios backend exponen `GET /health` devolviendo HTTP `200` y `{"status": "ok"}`.

## Hoja de ruta de aprendizaje (5 etapas)

- **Etapa 1:** `store-php` standalone (`Dockerfile`, `docker build`, `docker run`).
- **Etapa 2:** `payments-java` + PostgreSQL + `docker-compose.yml` (volúmenes, `.env`, `healthcheck`).
- **Etapa 3:** `shipping-django` + PostgreSQL aislado + redes internas Docker (DNS por nombre de servicio).
- **Etapa 4:** `notifications-node` + `axllent/mailpit` (SMTP local + bandeja web).
- **Etapa 5:** `frontend-web` + `gateway` (Nginx reverse proxy) + optimización de Dockerfiles (`.dockerignore`, caché de capas, multi-stage build en Java).
