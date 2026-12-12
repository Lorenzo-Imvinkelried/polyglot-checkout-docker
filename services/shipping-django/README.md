# shipping-django

Microservicio de gestión de envíos y seguimiento construido con **Python 3**, **Django 5**, **Gunicorn** y **PostgreSQL** aislado.

## Puerto por defecto

- `8002` (configurable mediante `PORT`)

## Variables de entorno

Ver `.env.example`:

- `PORT`: puerto HTTP del servidor WSGI (por defecto `8002`).
- `DJANGO_SECRET_KEY`: clave secreta de Django.
- `DJANGO_DEBUG`: `true` o `false` (por defecto `false`).
- `DJANGO_ALLOWED_HOSTS`: hosts permitidos separados por coma (por defecto `*`).
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: credenciales de su propia base PostgreSQL (`shipping_db`).

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Healthcheck del servicio (`200 {"status": "ok"}`) |
| `POST` | `/shipments` | Genera un código de seguimiento único (`TRK-...`) y guarda el envío con estado `IN_TRANSIT` |
| `GET` | `/shipments` | Lista los envíos registrados (más recientes primero) |
| `GET` | `/shipments/<id>` | Consulta un envío por su ID numérico o por su `tracking_code` |

> Nota: Antes de iniciar el servidor HTTP, el contenedor debe ejecutar `python manage.py migrate` contra su PostgreSQL.
