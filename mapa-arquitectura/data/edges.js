window.MapaArq = window.MapaArq || {};

/**
 * Conexiones dirigidas entre archivos.
 * addedAtStep indica desde qué paso esta flecha empieza a existir/conectarse.
 */
window.MapaArq.EDGES = [
  // Documentación y protección Git
  { from: 'agents', to: 'notas', label: 'guía 5 etapas', addedAtStep: 1 },
  { from: 'readme', to: 'gw-readme', label: 'define rutas proxy', addedAtStep: 1 },
  { from: 'gitignore', to: 'env', label: 'excluye de Git', addedAtStep: 6 },

  // Store PHP (código base - Paso 2)
  { from: 'store-index', to: 'store-catalog', label: 'lee productos', addedAtStep: 2 },
  { from: 'store-index', to: 'store-config', label: 'lee env vars', addedAtStep: 2 },
  { from: 'store-index', to: 'store-client', label: 'POST /checkout', addedAtStep: 2 },

  // Store PHP -> Payments Java (contrato HTTP - Paso 2, activo en Compose Paso 5)
  { from: 'store-client', to: 'pay-ctrl', label: 'HTTP POST /payments', addedAtStep: 2 },

  // Payments Java (código base - Paso 2)
  { from: 'pay-ctrl', to: 'pay-svc', label: 'procesa pago', addedAtStep: 2 },
  { from: 'pay-props', to: 'pay-svc', label: 'inyecta URLs/timeout', addedAtStep: 2 },
  { from: 'pay-svc', to: 'pay-repo', label: 'guarda Payment', addedAtStep: 2 },
  { from: 'pay-svc', to: 'ship-views', label: 'HTTP POST /shipments', addedAtStep: 2 },
  { from: 'pay-svc', to: 'notif-index', label: 'HTTP POST /notify', addedAtStep: 2 },

  // Shipping Django y Notifications Node (código base - Paso 2)
  { from: 'ship-views', to: 'ship-models', label: 'ORM Shipment', addedAtStep: 2 },
  { from: 'ship-settings', to: 'ship-models', label: 'configura DB', addedAtStep: 2 },
  { from: 'notif-index', to: 'notif-mailer', label: 'envía SMTP', addedAtStep: 2 },

  // Frontend (código base - Paso 2)
  { from: 'fe-html', to: 'fe-js', label: 'carga app.js', addedAtStep: 2 },
  { from: 'fe-js', to: 'gw-readme', label: 'fetch /api/* (Etapa 5)', addedAtStep: 2 },

  // Paso 3 (Etapa 1): Dockerfile de store-php
  { from: 'store-df', to: 'store-composer', label: 'composer install', addedAtStep: 3 },
  { from: 'store-df', to: 'store-index', label: 'CMD php -S :8001', addedAtStep: 3 },

  // Paso 4 (Etapa 2): Dockerfile de payments-java + .env
  { from: 'pay-df', to: 'pay-pom', label: 'mvn package', addedAtStep: 4 },
  { from: 'pay-df', to: 'pay-ctrl', label: 'java -jar :8080', addedAtStep: 4 },

  // Paso 5 (Etapa 2): docker-compose.yml + payments-db
  { from: 'env', to: 'compose', label: 'inyecta ${VARS}', addedAtStep: 5 },
  { from: 'compose', to: 'store-df', label: 'build + healthcheck', addedAtStep: 5 },
  { from: 'compose', to: 'pay-df', label: 'build + depends_on', addedAtStep: 5 },
  { from: 'compose', to: 'pay-db', label: 'image + volumen', addedAtStep: 5 },
  { from: 'pay-props', to: 'pay-db', label: 'JDBC :5432', addedAtStep: 5 },
  { from: 'pay-repo', to: 'pay-db', label: 'SQL tabla payments', addedAtStep: 5 },

  // Paso 7 (Etapa 3): Dockerfile de shipping-django
  { from: 'ship-df', to: 'ship-req', label: 'pip install', addedAtStep: 7 },
  { from: 'ship-df', to: 'ship-views', label: 'migrate + gunicorn :8002', addedAtStep: 7 },

  // Paso 8 (Etapa 3): shipping-db, Compose y redes aisladas
  { from: 'compose', to: 'ship-df', label: 'build + checkout-net', addedAtStep: 8 },
  { from: 'compose', to: 'ship-db', label: 'image + shipping-db-net', addedAtStep: 8 },
  { from: 'ship-settings', to: 'ship-db', label: 'DB_* :5432', addedAtStep: 8 },
  { from: 'ship-models', to: 'ship-db', label: 'SQL tabla shipments', addedAtStep: 8 },

  // Paso 10 (Etapa 4): Dockerfile de notifications-node
  { from: 'notif-df', to: 'notif-pkg', label: 'npm install --omit=dev', addedAtStep: 10 },
  { from: 'notif-df', to: 'notif-index', label: 'node src/index.js :8003', addedAtStep: 10 },

  // Paso 11 (Etapa 4): mailpit + notifications-node en Compose
  { from: 'compose', to: 'notif-df', label: 'build + checkout/notif-net', addedAtStep: 11 },
  { from: 'compose', to: 'mailpit', label: 'image + UI :8025', addedAtStep: 11 },
  { from: 'notif-mailer', to: 'mailpit', label: 'SMTP :1025', addedAtStep: 11 },

  // Paso 12 (Etapa 5): frontend-web Dockerfile + gateway/nginx.conf
  { from: 'fe-df', to: 'fe-html', label: 'sirve public/ :80', addedAtStep: 12 },
  { from: 'fe-js', to: 'nginx-conf', label: 'fetch /api/*', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'fe-df', label: 'proxy /', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'store-index', label: 'proxy /api/store/', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'ship-views', label: 'proxy /api/shipping/', addedAtStep: 12 },

  // Paso 13 (Etapa 5): frontend-web + gateway en Compose
  { from: 'compose', to: 'fe-df', label: 'build + checkout-net', addedAtStep: 13 },
  { from: 'compose', to: 'nginx-conf', label: 'bind mount :ro (:8088)', addedAtStep: 13 },

  // Paso 14 (Etapa 5): .dockerignore y caché de capas (PHP, Django, Node)
  { from: 'store-ignore', to: 'store-df', label: 'filtra build context', addedAtStep: 14 },
  { from: 'ship-ignore', to: 'ship-df', label: 'filtra build context', addedAtStep: 14 },
  { from: 'notif-ignore', to: 'notif-df', label: 'filtra build context', addedAtStep: 14 },

  // Paso 15 (Etapa 5): Multi-stage build en Java + .dockerignore Java y Frontend
  { from: 'pay-ignore', to: 'pay-df', label: 'filtra build context', addedAtStep: 15 },
  { from: 'fe-ignore', to: 'fe-df', label: 'filtra build context', addedAtStep: 15 }
];
