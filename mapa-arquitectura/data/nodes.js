window.MapaArq = window.MapaArq || {};

/**
 * Catálogo de archivos/nodos del proyecto.
 * Cada vez que el laboratorio agrega un archivo nuevo, se suma un objeto acá.
 */
window.MapaArq.NODES = [
  // --- Documentación y Git ---
  {
    id: 'agents',
    file: 'AGENTS.md',
    group: 'docs',
    x: 60,
    y: 70,
    comment: 'Reglas permanentes: infraestructura siempre manual en el chat, 5 etapas y cero runtimes locales.'
  },
  {
    id: 'readme',
    file: 'README.md',
    group: 'docs',
    x: 60,
    y: 230,
    comment: 'Arquitectura general del Circuito de Compra Online, flujo completo y tabla de puertos.'
  },
  {
    id: 'notas',
    file: 'NOTAS.md',
    group: 'docs',
    x: 60,
    y: 390,
    comment: 'Bitácora de aprendizaje con conceptos, comandos, flags y errores resueltos en cada etapa.'
  },
  {
    id: 'gw-readme',
    file: 'gateway/README.md',
    group: 'docs',
    x: 60,
    y: 550,
    comment: 'Carpeta reservada para nginx.conf en la Etapa 5 con el contrato de rutas /api/*.'
  },
  {
    id: 'gitignore',
    file: '.gitignore',
    group: 'docs',
    x: 60,
    y: 710,
    comment: 'Bloquea .env y artefactos locales para no subir secretos ni carpetas pesadas a Git.'
  },
  {
    id: 'mapa-dir',
    file: 'mapa-arquitectura/',
    group: 'docs',
    x: 60,
    y: 870,
    comment: 'Canvas visual modular (HTML + CSS + data/ + js/) para recorrer los archivos paso a paso.'
  },

  // --- Infraestructura Docker raíz ---
  {
    id: 'env',
    file: '.env',
    group: 'infra',
    x: 380,
    y: 70,
    comment: 'Variables locales (puertos y credenciales DB). Docker Compose lo lee automáticamente desde la raíz.'
  },
  {
    id: 'compose',
    file: 'docker-compose.yml',
    group: 'infra',
    x: 700,
    y: 70,
    comment: 'Orquesta contenedores, inyecta .env, declara volúmenes, healthchecks y orden con depends_on.'
  },

  // --- Servicio 1: store-php ---
  {
    id: 'store-df',
    file: 'services/store-php/Dockerfile',
    group: 'php',
    x: 380,
    y: 240,
    comment: 'Receta PHP 8.3 + Composer 2 con caché de capas (composer.json primero) y exec php en 0.0.0.0:8001.'
  },
  {
    id: 'store-ignore',
    file: 'services/store-php/.dockerignore',
    group: 'php',
    x: 700,
    y: 240,
    comment: 'Excluye vendor/, .env*, README.md y .git del contexto de build para no filtrar secretos ni romper caché.'
  },
  {
    id: 'store-composer',
    file: 'services/store-php/composer.json',
    group: 'php',
    x: 380,
    y: 410,
    comment: 'Dependencias reales de PHP: Slim 4, Slim PSR-7, Guzzle HTTP y phpdotenv.'
  },
  {
    id: 'store-index',
    file: 'services/store-php/public/index.php',
    group: 'php',
    x: 380,
    y: 575,
    comment: 'Front controller Slim: expone GET /health, GET /products y POST /checkout.'
  },
  {
    id: 'store-catalog',
    file: 'services/store-php/src/Catalog.php',
    group: 'php',
    x: 380,
    y: 740,
    comment: 'Catálogo fijo de 3 productos para mantener store-php 100% stateless en Etapa 1.'
  },
  {
    id: 'store-config',
    file: 'services/store-php/src/Config.php',
    group: 'php',
    x: 700,
    y: 410,
    comment: 'Lee PORT, PAYMENTS_SERVICE_URL y HTTP_TIMEOUT desde variables de entorno.'
  },
  {
    id: 'store-client',
    file: 'services/store-php/src/PaymentsClient.php',
    group: 'php',
    x: 700,
    y: 575,
    comment: 'Cliente Guzzle que envía POST /payments a payments-java y captura errores HTTP o de red.'
  },

  // --- Servicio 2: payments-java + PostgreSQL ---
  {
    id: 'pay-ignore',
    file: 'services/payments-java/.dockerignore',
    group: 'java',
    x: 1030,
    y: 70,
    comment: 'Excluye target/, .env*, README.md y .git del contexto de build de Maven.'
  },
  {
    id: 'pay-df',
    file: 'services/payments-java/Dockerfile',
    group: 'java',
    x: 1030,
    y: 240,
    comment: 'Multi-stage build: builder (Maven + JDK 21 + go-offline) → runtime eclipse-temurin:21-jre-alpine solo con app.jar.'
  },
  {
    id: 'pay-pom',
    file: 'services/payments-java/pom.xml',
    group: 'java',
    x: 1350,
    y: 240,
    comment: 'Configura Spring Boot 3, JPA, Validation y driver PostgreSQL generando payments-service.jar.'
  },
  {
    id: 'pay-props',
    file: 'services/payments-java/.../application.properties',
    group: 'java',
    x: 1350,
    y: 410,
    comment: 'Conecta PostgreSQL, puerto y URLs downstream leyendo variables de entorno sin localhost.'
  },
  {
    id: 'pay-ctrl',
    file: 'services/payments-java/.../PaymentController.java',
    group: 'java',
    x: 1030,
    y: 410,
    comment: 'Expone POST /payments y GET /payments/{id} (HealthController responde GET /health).'
  },
  {
    id: 'pay-svc',
    file: 'services/payments-java/.../PaymentService.java',
    group: 'java',
    x: 1030,
    y: 575,
    comment: 'Valida tarjeta mock (16 dígitos; 0000 rechaza), persiste pago y notifica a Shipping/Notifications.'
  },
  {
    id: 'pay-repo',
    file: 'services/payments-java/.../Payment.java + Repository',
    group: 'java',
    x: 1030,
    y: 740,
    comment: 'Entidad JPA y repositorio Spring Data para guardar filas en la tabla payments.'
  },
  {
    id: 'pay-db',
    file: 'payments-db (postgres:16-alpine + volumen)',
    group: 'java',
    x: 1350,
    y: 740,
    comment: 'Contenedor PostgreSQL propio de pagos con volumen payments-db-data persistente.'
  },

  // --- Servicio 3: shipping-django ---
  {
    id: 'ship-df',
    file: 'services/shipping-django/Dockerfile',
    group: 'django',
    x: 1680,
    y: 240,
    comment: 'Receta python:3.12-slim: instala requirements.txt, ejecuta migrate --noinput y arranca exec gunicorn :8002.'
  },
  {
    id: 'ship-req',
    file: 'services/shipping-django/requirements.txt',
    group: 'django',
    x: 1990,
    y: 240,
    comment: 'Dependencias Python reales: Django 5, psycopg[binary], Gunicorn y python-dotenv.'
  },
  {
    id: 'ship-ignore',
    file: 'services/shipping-django/.dockerignore',
    group: 'django',
    x: 2300,
    y: 240,
    comment: 'Excluye __pycache__, *.pyc, .venv/, .env* y README.md del contexto de build.'
  },
  {
    id: 'ship-views',
    file: 'services/shipping-django/shipments/views.py',
    group: 'django',
    x: 1680,
    y: 410,
    comment: 'Expone GET /health, POST /shipments (genera TRK-...) y GET /shipments/<id>.'
  },
  {
    id: 'ship-models',
    file: 'services/shipping-django/shipments/models.py',
    group: 'django',
    x: 1680,
    y: 575,
    comment: 'Modelo Shipment (status=IN_TRANSIT) + migración 0001_initial.py lista para PostgreSQL.'
  },
  {
    id: 'ship-settings',
    file: 'services/shipping-django/config/settings.py',
    group: 'django',
    x: 1990,
    y: 410,
    comment: 'Configuración Django 5 + conexión a su PostgreSQL aislado vía variables DB_*.'
  },
  {
    id: 'ship-db',
    file: 'shipping-db (postgres:16-alpine + volumen)',
    group: 'django',
    x: 1990,
    y: 575,
    comment: 'Segunda base PostgreSQL 100% aislada en shipping-db-net con volumen propio shipping-db-data.'
  },

  // --- Servicio 4: notifications-node ---
  {
    id: 'notif-df',
    file: 'services/notifications-node/Dockerfile',
    group: 'node',
    x: 1680,
    y: 910,
    comment: 'Receta node:20-alpine: ejecuta npm install --omit=dev y corre node src/index.js directo como PID 1.'
  },
  {
    id: 'notif-pkg',
    file: 'services/notifications-node/package.json',
    group: 'node',
    x: 1990,
    y: 910,
    comment: 'Dependencias Node.js reales: Express, Nodemailer y dotenv.'
  },
  {
    id: 'notif-ignore',
    file: 'services/notifications-node/.dockerignore',
    group: 'node',
    x: 2300,
    y: 910,
    comment: 'Excluye node_modules/, .env*, README.md y .git del contexto de build.'
  },
  {
    id: 'notif-index',
    file: 'services/notifications-node/src/index.js',
    group: 'node',
    x: 1680,
    y: 740,
    comment: 'API Express que expone GET /health y POST /notify para despachar correos.'
  },
  {
    id: 'notif-mailer',
    file: 'services/notifications-node/src/mailer.js',
    group: 'node',
    x: 1990,
    y: 740,
    comment: 'Arma correo HTML/texto con Nodemailer hacia SMTP_HOST/SMTP_PORT (Mailpit en Etapa 4).'
  },
  {
    id: 'mailpit',
    file: 'mailpit (axllent/mailpit)',
    group: 'node',
    x: 2300,
    y: 740,
    comment: 'Servidor SMTP privado (:1025 en notifications-net) + bandeja web publicada en http://localhost:8025.'
  },

  // --- Servicio 5: frontend-web (código base listo para Etapa 5) ---
  {
    id: 'fe-html',
    file: 'services/frontend-web/public/index.html',
    group: 'front',
    x: 380,
    y: 910,
    comment: 'Interfaz web para ver el catálogo, probar tarjeta y consultar tracking.'
  },
  {
    id: 'fe-js',
    file: 'services/frontend-web/public/app.js',
    group: 'front',
    x: 700,
    y: 910,
    comment: 'Llama por fetch a /api/store/* y /api/shipping/* (rutas relativas listas para Nginx).'
  },
  {
    id: 'fe-ignore',
    file: 'services/frontend-web/.dockerignore',
    group: 'front',
    x: 60,
    y: 1080,
    comment: 'Excluye .env*, README.md, package.json y .git del contexto de build del frontend.'
  },
  {
    id: 'fe-df',
    file: 'services/frontend-web/Dockerfile',
    group: 'front',
    x: 380,
    y: 1080,
    comment: 'Receta nginx:1.27-alpine (~45MB): copia public/ a /usr/share/nginx/html y expone puerto 80.'
  },
  {
    id: 'nginx-conf',
    file: 'gateway/nginx.conf',
    group: 'infra',
    x: 700,
    y: 1080,
    comment: 'Reverse proxy Nginx: enruta / a frontend-web, /api/store/ a store-php y /api/shipping/ a shipping-django.'
  }
];
