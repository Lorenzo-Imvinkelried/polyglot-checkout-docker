window.MapaArq = window.MapaArq || {};

/**
 * Nivel 1: los 9 bloques principales del sistema en una grilla fija 4x3 (0 scroll, 0 zoom).
 * Nivel 2: cada bloque guarda sus archivos internos explicados en lenguaje natural
 * (separando "Cómo trabaja adentro" y "Cómo se empaqueta con Docker").
 */
window.MapaArq.SERVICES = [
  {
    id: 'frontend-web',
    col: 1,
    row: 1,
    kind: 'app',
    color: '#0891b2',
    badge: 'Navegador',
    title: 'Pantalla Web',
    summary: 'Muestra los 3 productos, el formulario de tarjeta y el buscador de envíos.',
    portNote: 'Se abre en http://localhost:8088',
    appFiles: [
      {
        title: 'Estructura visual de la tienda',
        file: 'services/frontend-web/public/index.html',
        desc: 'Dibuja las tarjetas de productos, el botón Comprar y la caja de seguimiento.'
      },
      {
        title: 'Estilos y diseño',
        file: 'services/frontend-web/public/styles.css',
        desc: 'Da formato limpio a botones, badges de estado y diseño adaptable.'
      },
      {
        title: 'Acciones de los botones',
        file: 'services/frontend-web/public/app.js',
        desc: 'Cuando tocás un botón, envía el pedido a /api/... sin saber puertos internos.'
      }
    ],
    dockerFiles: [
      {
        title: 'Receta de la caja web',
        file: 'services/frontend-web/Dockerfile',
        desc: 'Usa Nginx liviano (~45MB) para servir únicamente los archivos de public/.'
      },
      {
        title: 'Filtro de empaquetado',
        file: 'services/frontend-web/.dockerignore',
        desc: 'Excluye README, package.json y archivos de entorno al armar la caja.'
      }
    ]
  },
  {
    id: 'gateway',
    col: 2,
    row: 1,
    kind: 'proxy',
    color: '#7c3aed',
    badge: 'Puerta única · :8088',
    title: 'Recepcionista (Nginx)',
    summary: 'Única puerta abierta al exterior: reparte cada visita a la web, la tienda o envíos.',
    portNote: 'Evita CORS y oculta el backend',
    appFiles: [
      {
        title: 'Reglas de derivación',
        file: 'gateway/nginx.conf',
        desc: 'Envía / a la web, /api/store/ a la Tienda PHP y /api/shipping/ a Envíos Django.'
      },
      {
        title: 'Contrato de rutas',
        file: 'gateway/README.md',
        desc: 'Documenta qué dirección externa corresponde a cada servicio interno.'
      }
    ],
    dockerFiles: [
      {
        title: 'Montaje en modo solo lectura',
        file: 'docker-compose.yml (servicio gateway)',
        desc: 'Usa la imagen oficial nginx:1.27-alpine y monta gateway/nginx.conf en solo lectura (:ro).'
      }
    ]
  },
  {
    id: 'store-php',
    col: 2,
    row: 2,
    kind: 'app',
    color: '#2563eb',
    badge: 'PHP 8 · privado',
    title: 'Tienda',
    summary: 'Devuelve el catálogo, calcula el total de la compra y le pide cobrar a Pagos.',
    portNote: 'Puerto interno 8001 (sin acceso externo)',
    appFiles: [
      {
        title: '1. Mostrador de pedidos',
        file: 'services/store-php/public/index.php',
        desc: 'Recibe las consultas de catálogo y los pedidos de compra y valida los datos.'
      },
      {
        title: '2. Lista fija de 3 productos',
        file: 'services/store-php/src/Catalog.php',
        desc: 'Guarda los 3 productos y sus precios para mantener la tienda sin estado.'
      },
      {
        title: '3. Lector de direcciones',
        file: 'services/store-php/src/Config.php',
        desc: 'Lee desde variables de entorno dónde está ubicado el servicio de Pagos.'
      },
      {
        title: '4. Mensajero hacia Pagos',
        file: 'services/store-php/src/PaymentsClient.php',
        desc: 'Envía el monto y la tarjeta a Pagos y devuelve el resultado al comprador.'
      }
    ],
    dockerFiles: [
      {
        title: 'Receta con caché de capas',
        file: 'services/store-php/Dockerfile',
        desc: 'Copia composer.json primero para cachear librerías y arranca PHP con exec (apagado limpio).'
      },
      {
        title: 'Lista de librerías PHP',
        file: 'services/store-php/composer.json',
        desc: 'Declara Slim 4, Guzzle HTTP y phpdotenv.'
      },
      {
        title: 'Filtro de contexto',
        file: 'services/store-php/.dockerignore',
        desc: 'Ignora vendor/, .env* y README.md al construir la imagen.'
      }
    ]
  },
  {
    id: 'payments-java',
    col: 3,
    row: 2,
    kind: 'app',
    color: '#ea580c',
    badge: 'Java 21 · privado',
    title: 'Pagos',
    summary: 'Valida la tarjeta (0000 rechaza), registra el pago y avisa a Envíos y Correos.',
    portNote: 'Multi-stage: bajó de 1.06GB a 385MB',
    appFiles: [
      {
        title: '1. Ventanilla de cobros',
        file: 'PaymentController.java',
        desc: 'Recibe el pedido desde la Tienda y permite listar o consultar pagos guardados.'
      },
      {
        title: '2. Cerebro de pagos',
        file: 'PaymentService.java',
        desc: 'Valida la tarjeta de 16 dígitos, guarda el pago y dispara Envíos y Correos con Content-Length exacto.'
      },
      {
        title: '3. Archivador en base de datos',
        file: 'Payment.java + PaymentRepository.java',
        desc: 'Guarda cada cobro (aprobado o rechazado) y actualiza su código de seguimiento.'
      },
      {
        title: '4. Ajustes de conexión',
        file: 'application.properties',
        desc: 'Toma del entorno la clave de PostgreSQL y las direcciones de Envíos y Correos.'
      }
    ],
    dockerFiles: [
      {
        title: 'Receta Multi-Stage (2 pasos)',
        file: 'services/payments-java/Dockerfile',
        desc: 'Compila con Maven/JDK 21 y copia solo app.jar a una imagen chica Alpine JRE 21.'
      },
      {
        title: 'Lista de librerías Java',
        file: 'services/payments-java/pom.xml',
        desc: 'Declara Spring Boot 3, JPA, validaciones y driver PostgreSQL.'
      },
      {
        title: 'Filtro de contexto',
        file: 'services/payments-java/.dockerignore',
        desc: 'Ignora target/, .env* y README.md.'
      }
    ]
  },
  {
    id: 'shipping-django',
    col: 4,
    row: 2,
    kind: 'app',
    color: '#15803d',
    badge: 'Python · privado',
    title: 'Envíos',
    summary: 'Genera el código de seguimiento TRK-... en estado EN CAMINO y responde consultas.',
    portNote: 'Puerto interno 8002 · migración automática',
    appFiles: [
      {
        title: '1. Despacho y seguimiento',
        file: 'services/shipping-django/shipments/views.py',
        desc: 'Crea envíos nuevos con código TRK-... y busca paquetes por ID o código.'
      },
      {
        title: '2. Ficha del paquete',
        file: 'services/shipping-django/shipments/models.py',
        desc: 'Define la tabla de envíos (pedido, email, producto, código y estado IN_TRANSIT).'
      },
      {
        title: '3. Creación inicial de tabla',
        file: 'shipments/migrations/0001_initial.py',
        desc: 'Se ejecuta sola al prender la caja para dejar lista la base de datos.'
      },
      {
        title: '4. Ajustes de Django',
        file: 'services/shipping-django/config/settings.py',
        desc: 'Conecta Django con su base PostgreSQL aislada leyendo variables del entorno.'
      }
    ],
    dockerFiles: [
      {
        title: 'Receta Python Slim',
        file: 'services/shipping-django/Dockerfile',
        desc: 'Cachea requirements.txt, ejecuta migrate --noinput y arranca Gunicorn como PID 1.'
      },
      {
        title: 'Lista de librerías Python',
        file: 'services/shipping-django/requirements.txt',
        desc: 'Declara Django 5, psycopg[binary], Gunicorn y python-dotenv.'
      },
      {
        title: 'Filtro de contexto',
        file: 'services/shipping-django/.dockerignore',
        desc: 'Ignora __pycache__, *.pyc, .venv/ y .env*.'
      }
    ]
  },
  {
    id: 'mailpit',
    col: 1,
    row: 3,
    kind: 'infra',
    color: '#b45309',
    badge: 'Bandeja · :8025',
    title: 'Buzón Mailpit',
    summary: 'Recibe todos los emails en local y te los muestra en una bandeja web de prueba.',
    portNote: 'Abrilo en http://localhost:8025',
    appFiles: [
      {
        title: 'Servidor de correo + web',
        file: 'Imagen oficial axllent/mailpit',
        desc: 'Escucha emails en el puerto privado 1025 y muestra la bandeja en el puerto 8025.'
      }
    ],
    dockerFiles: [
      {
        title: 'Red privada de correo',
        file: 'docker-compose.yml (notifications-net)',
        desc: 'Solo el servicio de Correos puede enviarle emails; chequeo nativo /mailpit readyz.'
      }
    ]
  },
  {
    id: 'notifications-node',
    col: 2,
    row: 3,
    kind: 'app',
    color: '#ca8a04',
    badge: 'Node 20 · privado',
    title: 'Correos',
    summary: 'Arma el recibo HTML con producto, total y código TRK-... y lo despacha por email.',
    portNote: 'Puerto interno 8003 · Node Alpine',
    appFiles: [
      {
        title: '1. Recepción de avisos',
        file: 'services/notifications-node/src/index.js',
        desc: 'Recibe la orden de Pagos, valida el email destino y responde si el envío salió bien.'
      },
      {
        title: '2. Redactor y envío SMTP',
        file: 'services/notifications-node/src/mailer.js',
        desc: 'Construye el correo en texto y HTML y lo entrega al servidor SMTP (Mailpit).'
      }
    ],
    dockerFiles: [
      {
        title: 'Receta Node 20 Alpine',
        file: 'services/notifications-node/Dockerfile',
        desc: 'Cachea package.json y corre node src/index.js directo como PID 1.'
      },
      {
        title: 'Lista de librerías Node',
        file: 'services/notifications-node/package.json',
        desc: 'Declara Express, Nodemailer y dotenv.'
      },
      {
        title: 'Filtro de contexto',
        file: 'services/notifications-node/.dockerignore',
        desc: 'Ignora node_modules/, .env* y README.md.'
      }
    ]
  },
  {
    id: 'payments-db',
    col: 3,
    row: 3,
    kind: 'db',
    color: '#c2410c',
    badge: 'PostgreSQL · aislada',
    title: 'Base de Pagos',
    summary: 'Guarda los cobros en un disco persistente que sobrevive si borrás las cajas.',
    portNote: 'Volumen: payments-db-data',
    appFiles: [
      {
        title: 'Tabla payments',
        file: 'Base payments_db (solo accesible por Pagos)',
        desc: 'Almacena pedido, producto, monto, últimos 4 dígitos, estado y tracking.'
      }
    ],
    dockerFiles: [
      {
        title: 'Persistencia + red exclusiva',
        file: 'docker-compose.yml (payments-db-net)',
        desc: 'Usa postgres:16-alpine con volumen payments-db-data; invisible para Tienda y Envíos.'
      }
    ]
  },
  {
    id: 'shipping-db',
    col: 4,
    row: 3,
    kind: 'db',
    color: '#166534',
    badge: 'PostgreSQL · aislada',
    title: 'Base de Envíos',
    summary: 'Guarda los códigos TRK-... y su estado en una base separada solo para Envíos.',
    portNote: 'Volumen: shipping-db-data',
    appFiles: [
      {
        title: 'Tabla shipments_shipment',
        file: 'Base shipping_db (solo accesible por Envíos)',
        desc: 'Almacena cada paquete generado con su código único y estado IN_TRANSIT.'
      }
    ],
    dockerFiles: [
      {
        title: 'Persistencia + red exclusiva',
        file: 'docker-compose.yml (shipping-db-net)',
        desc: 'Usa postgres:16-alpine con volumen shipping-db-data; aislada del resto del sistema.'
      }
    ]
  }
];

/**
 * Flechas en lenguaje natural sobre la grilla 4x3 (sin cruces ni solapamientos).
 * route: 'h' (horizontal directo), 'v' (vertical directo), 'top-right-down' (puente arriba), 'left-down-left' (codo limpio).
 */
window.MapaArq.SERVICE_EDGES = [
  { id: 'e-web-gw',    from: 'frontend-web',       to: 'gateway',            label: 'envía compra o consulta', route: 'h' },
  { id: 'e-gw-store',  from: 'gateway',            to: 'store-php',          label: 'pasa compras y catálogo', route: 'v' },
  { id: 'e-gw-ship',   from: 'gateway',            to: 'shipping-django',    label: 'pasa consulta de envío',  route: 'right-then-down' },
  { id: 'e-store-pay', from: 'store-php',          to: 'payments-java',      label: 'manda a cobrar',          route: 'h' },
  { id: 'e-pay-ship',  from: 'payments-java',      to: 'shipping-django',    label: 'pide crear envío',        route: 'h' },
  { id: 'e-pay-db',    from: 'payments-java',      to: 'payments-db',        label: 'guarda el pago',          route: 'v' },
  { id: 'e-ship-db',   from: 'shipping-django',    to: 'shipping-db',        label: 'guarda el envío',         route: 'v' },
  { id: 'e-pay-notif', from: 'payments-java',      to: 'notifications-node', label: 'pide mandar email',       route: 'bottom-left-elbow' },
  { id: 'e-notif-mp',  from: 'notifications-node', to: 'mailpit',            label: 'entrega el email',        route: 'h-left' }
];
