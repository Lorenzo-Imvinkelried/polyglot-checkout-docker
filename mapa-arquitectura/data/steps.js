window.MapaArq = window.MapaArq || {};

/**
 * Línea de tiempo real de cada paso del laboratorio.
 * - created: IDs de archivos creados en ese paso (se pintan VERDE).
 * - edited: diccionario { nodeId: "qué se modificó en este paso" } (se pintan NARANJA).
 */
window.MapaArq.STEPS = [
  {
    step: 1,
    shortTitle: 'Paso 1 · Base y reglas',
    title: 'Paso 1 — Reglas permanentes y documentación inicial',
    description: 'Se establecen las reglas del laboratorio (AGENTS.md), la arquitectura general, la plantilla de notas y la carpeta del futuro gateway.',
    created: ['agents', 'readme', 'notas', 'gw-readme'],
    edited: {}
  },
  {
    step: 2,
    shortTitle: 'Paso 2 · 5 Microservicios',
    title: 'Paso 2 — Estructura base de los 5 microservicios desacoplados',
    description: 'Se crea el código mínimo y real de PHP, Java, Django, Node y Frontend con /health, gestores de dependencias y cero URLs hardcodeadas.',
    created: [
      'store-composer', 'store-index', 'store-catalog', 'store-config', 'store-client',
      'pay-pom', 'pay-props', 'pay-ctrl', 'pay-svc', 'pay-repo',
      'ship-req', 'ship-views', 'ship-models', 'ship-settings',
      'notif-pkg', 'notif-index', 'notif-mailer',
      'fe-html', 'fe-js'
    ],
    edited: {}
  },
  {
    step: 3,
    shortTitle: 'Paso 3 · Etapa 1 (PHP)',
    title: 'Paso 3 — Etapa 1: Contenerizar store-php con su Dockerfile',
    description: 'Se escribe services/store-php/Dockerfile, se construye store-php:v1, se prueba con docker run y se documenta todo en NOTAS.md.',
    created: ['store-df'],
    edited: {
      notas: 'Editado: se anotaron conceptos stateless, Dockerfile, build/run, logs, stop/rm y errores de WSL/Windows.'
    }
  },
  {
    step: 4,
    shortTitle: 'Paso 4 · Java Dockerfile + .env',
    title: 'Paso 4 — Etapa 2: Dockerfile de payments-java y archivo .env raíz',
    description: 'Se crea la receta Maven + Java 21 para payments-java y el archivo .env en la raíz con puertos y credenciales compartidas.',
    created: ['pay-df', 'env'],
    edited: {}
  },
  {
    step: 5,
    shortTitle: 'Paso 5 · Compose + Postgres',
    title: 'Paso 5 — Etapa 2: Orquestación en docker-compose.yml + payments-db',
    description: 'Se conectan store-php, payments-java y PostgreSQL con volumen persistente, healthchecks y depends_on service_healthy.',
    created: ['compose', 'pay-db'],
    edited: {
      notas: 'Editado: se sumaron los apuntes de Docker Compose, volúmenes, .env, DNS interno y healthchecks.'
    }
  },
  {
    step: 6,
    shortTitle: 'Paso 6 · Git + Mapa modular',
    title: 'Paso 6 — Control de versiones (.gitignore) y mapa visual modular',
    description: 'Se protege .env con .gitignore, se hacen commits por etapa en español imperativo y se organiza este canvas paso a paso por responsabilidades.',
    created: ['gitignore', 'mapa-dir'],
    edited: {
      notas: 'Editado: bitácora sincronizada con cada avance y commit del repositorio.'
    }
  },
  {
    step: 7,
    shortTitle: 'Paso 7 · Django Dockerfile',
    title: 'Paso 7 — Etapa 3: Dockerfile de shipping-django (Python + Gunicorn)',
    description: 'Se crea la receta Docker de shipping-django sobre python:3.12-slim con pip install, migrate automático y exec gunicorn como PID 1.',
    created: ['ship-df'],
    edited: {}
  },
  {
    step: 8,
    shortTitle: 'Paso 8 · Shipping + Redes',
    title: 'Paso 8 — Etapa 3: shipping-db aislado y 3 redes internas en Compose',
    description: 'Se conecta payments-java con shipping-django por DNS interno (checkout-net) y se aísla cada PostgreSQL en su propia red privada.',
    created: ['ship-db'],
    edited: {
      env: 'Editado: se sumaron SHIPPING_PORT, DJANGO_SECRET_KEY y SHIPPING_DB_* para la segunda base PostgreSQL.',
      compose: 'Editado: se agregaron shipping-db, shipping-django, SHIPPING_SERVICE_URL y 3 redes aisladas (checkout-net, payments-db-net, shipping-db-net).',
      notas: 'Editado: se documentaron redes internas bridge, DNS interno, aislamiento de bases de datos y migraciones Django.'
    }
  },
  {
    step: 9,
    shortTitle: 'Paso 9 · Fix HTTP Java→Django',
    title: 'Paso 9 — Fix de compatibilidad HTTP (Content-Length) entre Spring y Gunicorn/WSGI',
    description: 'Se corrige PaymentService.java para enviar Content-Length explícito en lugar de chunked encoding y evitar que Django/WSGI reciba body vacío.',
    created: [],
    edited: {
      'pay-svc': 'Editado (fix): serializa JSON a byte[] y envía Content-Length explícito para compatibilidad con Gunicorn/Django WSGI.',
      notas: 'Editado: se registró el bug real de Transfer-Encoding chunked entre Spring RestClient y Django WSGI.'
    }
  },
  {
    step: 10,
    shortTitle: 'Paso 10 · Node Dockerfile',
    title: 'Paso 10 — Etapa 4: Dockerfile de notifications-node (Node 20 Alpine)',
    description: 'Se crea la receta liviana node:20-alpine para notifications-node ejecutando node src/index.js directo como PID 1.',
    created: ['notif-df'],
    edited: {}
  },
  {
    step: 11,
    shortTitle: 'Paso 11 · Mailpit + SMTP',
    title: 'Paso 11 — Etapa 4: Mailpit SMTP local y notifications-node en Compose',
    description: 'Se suman axllent/mailpit y notifications-node en la red privada notifications-net, cerrando el flujo completo del backend desde payments-java.',
    created: ['mailpit'],
    edited: {
      env: 'Editado: se agregaron NOTIFICATIONS_PORT, MAILPIT_UI_PORT y MAIL_FROM.',
      compose: 'Editado: se sumaron mailpit (readyz), notifications-node (fetch healthcheck), red notifications-net y NOTIFICATIONS_SERVICE_URL en payments-java.',
      notas: 'Editado: se documentaron Node Alpine, PID 1 sin npm, Mailpit SMTP privado y bandeja web :8025.'
    }
  },
  {
    step: 12,
    shortTitle: 'Paso 12 · Frontend + Nginx',
    title: 'Paso 12 — Etapa 5: Dockerfile de frontend-web y gateway/nginx.conf',
    description: 'Se crea la imagen estática Nginx de frontend-web y la configuración de reverse proxy para unificar todo bajo un solo origen sin CORS.',
    created: ['fe-df', 'nginx-conf'],
    edited: {}
  },
  {
    step: 13,
    shortTitle: 'Paso 13 · Gateway en Compose',
    title: 'Paso 13 — Etapa 5: Punto único de entrada en docker-compose.yml',
    description: 'Se suman frontend-web y gateway (bind mount solo lectura de nginx.conf) y se cierran los puertos directos de los 4 backends.',
    created: [],
    edited: {
      env: 'Editado: se agregó GATEWAY_PORT=8088.',
      compose: 'Editado: se agregaron frontend-web y gateway (:ro) y se quitaron ports: de los 4 backends para centralizar todo el tráfico.',
      notas: 'Editado: se documentaron reverse proxy Nginx, barra final en proxy_pass, bind mount :ro y cierre de puertos backend.'
    }
  },
  {
    step: 14,
    shortTitle: 'Paso 14 · Caché + .dockerignore',
    title: 'Paso 14 — Etapa 5: .dockerignore y caché de capas en PHP, Django y Node',
    description: 'Se excluyen archivos locales/secretos del build context y se copian los manifiestos de dependencias antes del código fuente.',
    created: ['store-ignore', 'ship-ignore', 'notif-ignore'],
    edited: {
      'store-df': 'Editado: COPY composer.json antes de COPY . . (caché) y exec php como PID 1.',
      'ship-df': 'Editado: COPY requirements.txt antes de COPY . . para cachear pip install.',
      'notif-df': 'Editado: COPY package.json antes de COPY . . para cachear npm install.'
    }
  },
  {
    step: 15,
    shortTitle: 'Paso 15 · Multi-stage Java',
    title: 'Paso 15 — Etapa 5 (final): Multi-stage build en Java y .dockerignore restantes',
    description: 'Se separa compilación (Maven + JDK 21) de ejecución (JRE 21 Alpine) en payments-java, se suma wget healthcheck y se completan todos los .dockerignore.',
    created: ['pay-ignore', 'fe-ignore'],
    edited: {
      'pay-df': 'Editado: multi-stage build (AS builder con mvn dependency:go-offline → eclipse-temurin:21-jre-alpine solo con app.jar).',
      compose: 'Editado: healthcheck de payments-java actualizado de curl a wget sobre 127.0.0.1 por cambio a Alpine JRE.',
      notas: 'Editado: se documentaron .dockerignore, caché de capas, multi-stage build y tabla de tamaños antes/después.'
    }
  }
];
