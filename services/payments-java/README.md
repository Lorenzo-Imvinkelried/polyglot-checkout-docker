# payments-java

Microservicio de validación y persistencia de pagos construido con **Java 21**, **Spring Boot 3**, **Maven** y **PostgreSQL**.

## Puerto por defecto

- `8080` (configurable mediante `PORT`)

## Variables de entorno

Ver `.env.example`:

- `PORT`: puerto HTTP del servicio (por defecto `8080`).
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: credenciales de la base PostgreSQL propia del servicio.
- `SHIPPING_SERVICE_URL`: URL base de `shipping-django` (opcional; si queda vacía se omite el aviso a envíos).
- `NOTIFICATIONS_SERVICE_URL`: URL base de `notifications-node` (opcional; si queda vacía se omite el envío de correo).
- `HTTP_TIMEOUT_MS`: timeout en milisegundos para las llamadas HTTP salientes (por defecto `5000`).

## Regla de validación mock de tarjeta

- Debe tener exactamente **16 dígitos** (se ignoran espacios y guiones).
- Si termina en `0000`, el pago se registra como `DECLINED` y responde HTTP `402`.
- Cualquier otra tarjeta de 16 dígitos se registra como `APPROVED`, avisa a `shipping-django` y `notifications-node` (si están configurados) y responde HTTP `201`.

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Healthcheck del servicio (`200 {"status": "ok"}`) |
| `POST` | `/payments` | Valida tarjeta mock, persiste en PostgreSQL y dispara envío + notificación |
| `GET` | `/payments` | Lista todos los pagos registrados (más recientes primero) |
| `GET` | `/payments/{id}` | Obtiene el detalle de un pago por su ID |
