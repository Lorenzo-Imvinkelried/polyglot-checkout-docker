window.MapaArq = window.MapaArq || {};

/**
 * Datos para la vista fija de 1 sola pantalla: "Cómo lo arma Docker".
 * Explica claramente que .env y docker-compose.yml solo arman y prenden el escenario.
 */
window.MapaArq.DOCKER_VIEW = {
  controlFiles: [
    {
      title: 'Claves y puertos locales',
      file: '.env (privado · ignorado en Git)',
      desc: 'Guarda en un solo lugar las contraseñas de bases y puertos (8088, 8025, etc.) para no repetirlas.'
    },
    {
      title: 'Director de orquesta',
      file: 'docker-compose.yml',
      desc: 'Al correr "docker compose up", construye las cajas, crea las 4 redes privadas, monta discos y enciende todo en orden.'
    },
    {
      title: 'Reglas y apuntes del repo',
      file: 'AGENTS.md · README.md · NOTAS.md · .gitignore',
      desc: 'Protegen .env de subirse a GitHub y dejan documentado todo el laboratorio.'
    }
  ],
  networks: [
    {
      name: 'checkout-net',
      role: 'Pasillo interno de microservicios',
      color: '#2563eb',
      members: ['gateway', 'frontend-web', 'store-php', 'payments-java', 'shipping-django', 'notifications-node'],
      note: 'Todos se encuentran por nombre interno sin exponer puertos a Windows.'
    },
    {
      name: 'payments-db-net',
      role: 'Red exclusiva de Base Pagos',
      color: '#ea580c',
      members: ['payments-java', 'payments-db'],
      volume: 'Disco persistente: payments-db-data',
      note: 'Invisible para Tienda y Envíos.'
    },
    {
      name: 'shipping-db-net',
      role: 'Red exclusiva de Base Envíos',
      color: '#15803d',
      members: ['shipping-django', 'shipping-db'],
      volume: 'Disco persistente: shipping-db-data',
      note: 'Invisible para Tienda y Pagos.'
    },
    {
      name: 'notifications-net',
      role: 'Red exclusiva de correo SMTP',
      color: '#ca8a04',
      members: ['notifications-node', 'mailpit'],
      note: 'Puerto SMTP 1025 cerrado al exterior; solo se publica la bandeja web 8025.'
    }
  ],
  optimizations: [
    { serviceId: 'payments-java',      name: 'Pagos (Java)',    size: '1.06GB → 385MB', tag: 'Multi-stage build (−64%) + .dockerignore' },
    { serviceId: 'store-php',          name: 'Tienda (PHP)',    size: '755MB',          tag: 'Caché Composer + exec PID 1 + .dockerignore' },
    { serviceId: 'shipping-django',    name: 'Envíos (Django)', size: '260MB',          tag: 'Caché pip + migrate automático + .dockerignore' },
    { serviceId: 'notifications-node', name: 'Correos (Node)',  size: '213MB',          tag: 'Node Alpine + caché npm + .dockerignore' },
    { serviceId: 'frontend-web',       name: 'Web (Nginx)',     size: '73.6MB',         tag: 'Solo archivos estáticos + .dockerignore' }
  ]
};
