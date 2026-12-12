window.MapaArq = window.MapaArq || {};

/**
 * Nivel 2: archivos internos de cada bloque explicados en lenguaje natural.
 * - app: flujo interno paso a paso ("Cómo trabaja adentro").
 * - infra: empaquetado / despliegue ("Receta Docker" o equivalente).
 */
window.MapaArq.BLOCK_FILES = {
  'frontend-web': {
    app: [
      { title: 'Estructura visual', file: 'services/frontend-web/public/index.html', desc: 'Dibuja catálogo, formulario de tarjeta y buscador de envíos.' },
      { title: 'Estilos y diseño', file: 'services/frontend-web/public/styles.css', desc: 'Da formato limpio a botones, badges y tarjetas.' },
      { title: 'Acciones de los botones', file: 'services/frontend-web/public/app.js', desc: 'Envía cada clic a /api/... sin saber puertos internos.' }
    ],
    infra: [
      { title: 'Receta de la caja web', file: 'services/frontend-web/Dockerfile', desc: 'Usa Nginx liviano (~45MB) para servir únicamente public/.' },
      { title: 'Filtro de contexto', file: 'services/frontend-web/.dockerignore', desc: 'Excluye README, package.json y archivos de entorno.' }
    ]
  },
  gateway: {
    app: [
      { title: 'Reglas de derivación', file: 'gateway/nginx.conf', desc: 'Envía / a la web, /api/store/ a Tienda y /api/shipping/ a Envíos.' },
      { title: 'Contrato de rutas', file: 'gateway/README.md', desc: 'Documenta el mapeo entre rutas externas y servicios internos.' }
    ],
    infra: [
      { title: 'Montaje solo lectura', file: 'docker-compose.yml (servicio gateway)', desc: 'Monta gateway/nginx.conf en :ro dentro de nginx:1.27-alpine.' }
    ]
  },
  'store-php': {
    app: [
      { title: '1. Mostrador de pedidos', file: 'services/store-php/public/index.php', desc: 'Recibe consultas de catálogo y compras y valida los datos.' },
      { title: '2. Lista fija de productos', file: 'services/store-php/src/Catalog.php', desc: 'Guarda los 3 productos y precios para mantener la tienda sin estado.' },
      { title: '3. Lector de direcciones', file: 'services/store-php/src/Config.php', desc: 'Lee desde variables de entorno dónde está el servicio de Pagos.' },
      { title: '4. Mensajero hacia Pagos', file: 'services/store-php/src/PaymentsClient.php', desc: 'Envía monto y tarjeta a Pagos y devuelve el resultado.' }
    ],
    infra: [
      { title: 'Receta con caché de capas', file: 'services/store-php/Dockerfile', desc: 'Copia composer.json antes del código y arranca PHP con exec.' },
      { title: 'Lista de librerías PHP', file: 'services/store-php/composer.json', desc: 'Declara Slim 4, Guzzle HTTP y phpdotenv.' },
      { title: 'Filtro de contexto', file: 'services/store-php/.dockerignore', desc: 'Ignora vendor/, .env* y README.md.' }
    ]
  },
  'payments-java': {
    app: [
      { title: '1. Ventanilla de cobros', file: 'PaymentController.java', desc: 'Recibe pagos desde Tienda y permite consultar pagos guardados.' },
      { title: '2. Cerebro de pagos', file: 'PaymentService.java', desc: 'Valida tarjeta (0000 rechaza), guarda y avisa a Envíos y Correos.' },
      { title: '3. Archivador en base', file: 'Payment.java + PaymentRepository.java', desc: 'Persiste cada pago y actualiza su código de seguimiento.' },
      { title: '4. Ajustes de conexión', file: 'application.properties', desc: 'Lee credenciales de PostgreSQL y direcciones de servicios.' }
    ],
    infra: [
      { title: 'Receta Multi-Stage (2 pasos)', file: 'services/payments-java/Dockerfile', desc: 'Compila con Maven/JDK 21 y copia solo app.jar a Alpine JRE 21.' },
      { title: 'Lista de librerías Java', file: 'services/payments-java/pom.xml', desc: 'Declara Spring Boot 3, JPA, Validation y driver PostgreSQL.' },
      { title: 'Filtro de contexto', file: 'services/payments-java/.dockerignore', desc: 'Ignora target/, .env* y README.md.' }
    ]
  },
  'shipping-django': {
    app: [
      { title: '1. Despacho y seguimiento', file: 'services/shipping-django/shipments/views.py', desc: 'Crea envíos con código TRK-... y busca por ID o código.' },
      { title: '2. Ficha del paquete', file: 'services/shipping-django/shipments/models.py', desc: 'Define la tabla de envíos y estado inicial IN_TRANSIT.' },
      { title: '3. Migración inicial', file: 'shipments/migrations/0001_initial.py', desc: 'Crea la tabla automáticamente al arrancar la caja.' },
      { title: '4. Ajustes de Django', file: 'services/shipping-django/config/settings.py', desc: 'Conecta Django con su PostgreSQL aislado vía variables DB_*.' }
    ],
    infra: [
      { title: 'Receta Python Slim', file: 'services/shipping-django/Dockerfile', desc: 'Cachea requirements.txt, corre migrate y arranca exec gunicorn.' },
      { title: 'Lista de librerías Python', file: 'services/shipping-django/requirements.txt', desc: 'Declara Django 5, psycopg[binary], Gunicorn y python-dotenv.' },
      { title: 'Filtro de contexto', file: 'services/shipping-django/.dockerignore', desc: 'Ignora __pycache__, *.pyc, .venv/ y .env*.' }
    ]
  },
  mailpit: {
    app: [
      { title: 'Servidor SMTP + bandeja web', file: 'Imagen oficial axllent/mailpit', desc: 'Recibe emails en puerto interno 1025 y los muestra en :8025.' }
    ],
    infra: [
      { title: 'Red privada de correo', file: 'docker-compose.yml (notifications-net)', desc: 'Solo Correos puede enviarle emails; chequeo nativo /mailpit readyz.' }
    ]
  },
  'notifications-node': {
    app: [
      { title: '1. Recepción de avisos', file: 'services/notifications-node/src/index.js', desc: 'Recibe la orden de Pagos, valida destino y responde estado.' },
      { title: '2. Redactor y envío SMTP', file: 'services/notifications-node/src/mailer.js', desc: 'Arma el correo HTML/texto con el TRK-... y lo entrega a Mailpit.' }
    ],
    infra: [
      { title: 'Receta Node 20 Alpine', file: 'services/notifications-node/Dockerfile', desc: 'Cachea package.json y corre node src/index.js como PID 1.' },
      { title: 'Lista de librerías Node', file: 'services/notifications-node/package.json', desc: 'Declara Express, Nodemailer y dotenv.' },
      { title: 'Filtro de contexto', file: 'services/notifications-node/.dockerignore', desc: 'Ignora node_modules/, .env* y README.md.' }
    ]
  },
  'payments-db': {
    app: [
      { title: 'Tabla payments', file: 'Base payments_db (exclusiva de Pagos)', desc: 'Guarda pedido, monto, tarjeta (últimos 4), estado y tracking.' }
    ],
    infra: [
      { title: 'Persistencia + red aislada', file: 'docker-compose.yml (payments-db-net)', desc: 'postgres:16-alpine con volumen payments-db-data.' }
    ]
  },
  'shipping-db': {
    app: [
      { title: 'Tabla shipments_shipment', file: 'Base shipping_db (exclusiva de Envíos)', desc: 'Guarda cada código TRK-... y su estado IN_TRANSIT.' }
    ],
    infra: [
      { title: 'Persistencia + red aislada', file: 'docker-compose.yml (shipping-db-net)', desc: 'postgres:16-alpine con volumen shipping-db-data.' }
    ]
  }
};
