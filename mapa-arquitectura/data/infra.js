window.MapaArq = window.MapaArq || {};

/**
 * Datos de la vista secundaria de 1 pantalla (infraestructura / despliegue / arquitectura).
 * Es genérica: sirve para Docker, Vercel + Supabase, VPS, AWS o cualquier stack.
 */
window.MapaArq.INFRA_VIEW = {
  controlBand: {
    title: '1. Armado y encendido',
    hint: '(solo actúa al correr docker compose up · ningún pedido de usuario pasa por acá)',
    items: [
      {
        title: 'Claves y puertos locales',
        file: '.env (privado · ignorado en Git)',
        desc: 'Guarda contraseñas de bases y puertos (8088, 8025) en un solo lugar.'
      },
      {
        title: 'Director de orquesta',
        file: 'docker-compose.yml',
        desc: 'Construye las cajas, crea 4 redes privadas, monta discos y enciende todo en orden.'
      },
      {
        title: 'Reglas y apuntes del repo',
        file: 'AGENTS.md · README.md · NOTAS.md · .gitignore',
        desc: 'Evitan subir secretos a GitHub y documentan todo el laboratorio.'
      }
    ]
  },
  groupsBand: {
    title: '2. Aislamiento en 4 redes privadas + 2 discos persistentes',
    hint: '(tocá cualquier caja para ver sus archivos)',
    items: [
      {
        name: 'checkout-net',
        role: 'Pasillo interno de microservicios',
        color: '#2563eb',
        members: ['gateway', 'frontend-web', 'store-php', 'payments-java', 'shipping-django', 'notifications-node'],
        note: 'Se encuentran por nombre interno sin abrir puertos a Windows.'
      },
      {
        name: 'payments-db-net',
        role: 'Red exclusiva de Base Pagos',
        color: '#ea580c',
        members: ['payments-java', 'payments-db'],
        storage: 'Disco persistente: payments-db-data',
        note: 'Invisible para Tienda y Envíos.'
      },
      {
        name: 'shipping-db-net',
        role: 'Red exclusiva de Base Envíos',
        color: '#15803d',
        members: ['shipping-django', 'shipping-db'],
        storage: 'Disco persistente: shipping-db-data',
        note: 'Invisible para Tienda y Pagos.'
      },
      {
        name: 'notifications-net',
        role: 'Red exclusiva de correo SMTP',
        color: '#ca8a04',
        members: ['notifications-node', 'mailpit'],
        note: 'SMTP 1025 privado; solo se expone la bandeja web 8025.'
      }
    ]
  },
  highlightsBand: {
    title: '3. Imágenes optimizadas',
    hint: '(tocá cualquiera para inspeccionar su Dockerfile y .dockerignore)',
    items: [
      { blockId: 'payments-java',      name: 'Pagos (Java)',    metric: '1.06GB → 385MB', tag: 'Multi-stage (−64%) + .dockerignore' },
      { blockId: 'store-php',          name: 'Tienda (PHP)',    metric: '755MB',          tag: 'Caché Composer + exec PID 1' },
      { blockId: 'shipping-django',    name: 'Envíos (Django)', metric: '260MB',          tag: 'Caché pip + migrate automático' },
      { blockId: 'notifications-node', name: 'Correos (Node)',  metric: '213MB',          tag: 'Node Alpine + caché npm' },
      { blockId: 'frontend-web',       name: 'Web (Nginx)',     metric: '73.6MB',         tag: 'Solo archivos estáticos' }
    ]
  }
};
