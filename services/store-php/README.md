# store-php

Microservicio de catálogo de productos y orquestación inicial de checkout construido con **PHP 8**, **Slim 4** y **Guzzle**.

## Puerto por defecto

- `8001` (configurable mediante la variable de entorno `PORT`)

## Variables de entorno

Ver `.env.example`:

- `PORT`: puerto HTTP del servicio (por defecto `8001`).
- `APP_ENV`: `development` o `production`.
- `PAYMENTS_SERVICE_URL`: URL base del servicio `payments-java` (sin barras finales obligatorias).
- `HTTP_TIMEOUT`: timeout en segundos para la llamada a pagos (por defecto `5`).

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Healthcheck del servicio (`200 {"status": "ok"}`) |
| `GET` | `/products` | Devuelve el catálogo fijo de 3 productos |
| `POST` | `/checkout` | Valida el pedido, calcula el total y llama a `payments-java` (`POST /payments`) |

### Ejemplo `POST /checkout`

```json
{
  "product_id": "prod-1",
  "quantity": 2,
  "customer_email": "cliente@ejemplo.com",
  "card_number": "4532015112830366"
}
```

> Nota: Para simular un rechazo de tarjeta en `payments-java`, usá una tarjeta de 16 dígitos terminada en `0000`.
