window.MapaArq = window.MapaArq || {};

/**
 * Historial compacto de las 5 etapas (15 pasos) — se abre solo bajo demanda.
 */
window.MapaArq.HISTORY = [
  { stage: 'Base',    step: 1,  title: 'Reglas y documentación',      created: ['AGENTS.md', 'README.md', 'NOTAS.md', 'gateway/README.md'], edited: [] },
  { stage: 'Base',    step: 2,  title: 'Código de los 5 servicios',   created: ['store-php/*', 'payments-java/*', 'shipping-django/*', 'notifications-node/*', 'frontend-web/*'], edited: [] },
  { stage: 'Etapa 1', step: 3,  title: 'Primera caja Docker (PHP)',   created: ['services/store-php/Dockerfile'], edited: ['NOTAS.md'] },
  { stage: 'Etapa 2', step: 4,  title: 'Receta Java + claves .env',   created: ['services/payments-java/Dockerfile', '.env'], edited: [] },
  { stage: 'Etapa 2', step: 5,  title: 'Compose + Base de Pagos',     created: ['docker-compose.yml', 'payments-db + volumen'], edited: ['NOTAS.md'] },
  { stage: 'Etapa 2', step: 6,  title: 'Git seguro + Mapa visual',    created: ['.gitignore', 'mapa-arquitectura/'], edited: ['NOTAS.md'] },
  { stage: 'Etapa 3', step: 7,  title: 'Caja Docker de Envíos',       created: ['services/shipping-django/Dockerfile'], edited: [] },
  { stage: 'Etapa 3', step: 8,  title: 'Base Envíos + 3 redes',       created: ['shipping-db + volumen'], edited: ['.env', 'docker-compose.yml', 'NOTAS.md'] },
  { stage: 'Etapa 3', step: 9,  title: 'Fix HTTP Java → Django',      created: [], edited: ['PaymentService.java (Content-Length)', 'NOTAS.md'] },
  { stage: 'Etapa 4', step: 10, title: 'Caja liviana de Correos',     created: ['services/notifications-node/Dockerfile'], edited: [] },
  { stage: 'Etapa 4', step: 11, title: 'Buzón Mailpit + SMTP',        created: ['mailpit (:8025)'], edited: ['.env', 'docker-compose.yml', 'NOTAS.md'] },
  { stage: 'Etapa 5', step: 12, title: 'Caja Web + Proxy Nginx',      created: ['services/frontend-web/Dockerfile', 'gateway/nginx.conf'], edited: [] },
  { stage: 'Etapa 5', step: 13, title: 'Puerta única :8088',          created: [], edited: ['.env', 'docker-compose.yml (puertos internos cerrados)', 'NOTAS.md'] },
  { stage: 'Etapa 5', step: 14, title: 'Caché de capas + filtros',    created: ['3 archivos .dockerignore'], edited: ['Dockerfiles PHP, Django y Node'] },
  { stage: 'Etapa 5', step: 15, title: 'Multi-stage Java (−64%)',     created: ['2 archivos .dockerignore'], edited: ['payments-java/Dockerfile (1.06GB → 385MB)', 'docker-compose.yml (wget)', 'NOTAS.md'] }
];
