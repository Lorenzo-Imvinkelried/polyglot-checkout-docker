# notifications-node

Microservicio de envío de notificaciones por correo electrónico construido con **Node.js**, **Express** y **Nodemailer** sobre SMTP configurable (pensado para integrarse con `axllent/mailpit` en la Etapa 4).

## Puerto por defecto

- `8003` (configurable mediante `PORT`)

## Variables de entorno

Ver `.env.example`:

- `PORT`: puerto HTTP del servicio (por defecto `8003`).
- `SMTP_HOST`: host del servidor SMTP (por ejemplo `mailpit` en la red interna de Docker).
- `SMTP_PORT`: puerto SMTP (por defecto `1025`).
- `SMTP_SECURE`: `true` para TLS implícito, `false` para SMTP sin TLS (por defecto `false`).
- `SMTP_USER` / `SMTP_PASS`: credenciales opcionales (dejar vacías para Mailpit).
- `MAIL_FROM`: remitente por defecto de los correos.

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Healthcheck del servicio (`200 {"status": "ok"}`) |
| `POST` | `/notify` | Envía un correo electrónico de confirmación vía SMTP |

### Ejemplo `POST /notify`

```json
{
  "to": "cliente@ejemplo.com",
  "subject": "Confirmación de compra ORD-1A2B3C4D",
  "order_id": "ORD-1A2B3C4D",
  "payment_id": "1",
  "product_name": "Teclado Mecánico 75%",
  "quantity": 1,
  "amount": 89.9,
  "currency": "USD",
  "tracking_code": "TRK-9F8E7D6C"
}
```
