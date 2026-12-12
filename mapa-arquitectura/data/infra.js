window.MapaArq = window.MapaArq || {};

/**
 * Vista secundaria en 4 pasos secuenciales de izquierda a derecha (1 sola pantalla, 0 scroll).
 * Es genérica: sirve para explicar cómo se construye y despliega cualquier proyecto.
 */
window.MapaArq.INFRA_VIEW = {
  banner: 'Todo esto corre solo cuando ejecutás "docker compose up". Una vez encendidas las cajas, ningún pedido de compra pasa por estos archivos.',
  stages: [
    {
      step: '1',
      title: 'Lee tu configuración',
      color: '#7c3aed',
      kind: 'flow',
      cards: [
        {
          title: 'Claves y puertos locales',
          tag: '.env (privado)',
          desc: 'Guarda contraseñas de bases y puertos (8088, 8025). Bloqueado por .gitignore para no subirlo a GitHub.'
        },
        {
          title: 'Director de orquesta',
          tag: 'docker-compose.yml',
          desc: 'Toma los datos de .env y coordina todo el armado, el orden de arranque y las redes privadas.'
        }
      ],
      note: 'Si cambiás un puerto en .env, todo se adapta sin tocar código.'
    },
    {
      step: '2',
      title: 'Construye las cajas',
      color: '#2563eb',
      kind: 'builds',
      intro: 'Cada receta arma una imagen liviana y filtra archivos basura con .dockerignore:',
      items: [
        { blockId: 'payments-java',      name: 'Pagos (Java)',    metric: '1.06GB → 385MB', desc: 'Compila en 2 pasos (multi-stage, −64%)' },
        { blockId: 'store-php',          name: 'Tienda (PHP)',    metric: '755 MB',         desc: 'Librerías cacheadas + apagado limpio' },
        { blockId: 'shipping-django',    name: 'Envíos (Django)', metric: '260 MB',         desc: 'Librerías cacheadas + tablas automáticas' },
        { blockId: 'notifications-node', name: 'Correos (Node)',  metric: '213 MB',         desc: 'Caja liviana Alpine + librería en caché' },
        { blockId: 'frontend-web',       name: 'Pantalla Web',    metric: '73.6 MB',        desc: 'Servidor estático Nginx mínimo' }
      ],
      note: 'Tocá cualquiera para inspeccionar su Dockerfile.'
    },
    {
      step: '3',
      title: 'Enciende en orden',
      color: '#ea580c',
      kind: 'boot',
      tiers: [
        {
          label: '1° Cimientos y discos seguros',
          hint: 'Guardan datos en volúmenes aunque borres las cajas',
          members: [
            { blockId: 'payments-db', label: '💾 Base Pagos' },
            { blockId: 'shipping-db', label: '💾 Base Envíos' },
            { blockId: 'mailpit',     label: '📬 Mailpit' }
          ]
        },
        {
          label: '2° Microservicios de negocio',
          hint: 'Recién arrancan cuando su base responde OK',
          members: [
            { blockId: 'shipping-django',    label: 'Envíos' },
            { blockId: 'notifications-node', label: 'Correos' },
            { blockId: 'payments-java',      label: 'Pagos' },
            { blockId: 'store-php',          label: 'Tienda' }
          ]
        },
        {
          label: '3° Entrada para el usuario',
          hint: 'Último en prender para evitar errores de ruta',
          members: [
            { blockId: 'frontend-web', label: 'Pantalla Web' },
            { blockId: 'gateway',      label: 'Recepcionista Nginx' }
          ]
        }
      ],
      waitText: 'espera chequeo de salud (healthy)'
    },
    {
      step: '4',
      title: 'Aísla y abre 2 puertas',
      color: '#15803d',
      kind: 'access',
      zones: [
        {
          tone: 'public',
          title: '🌐 Abierto en tu navegador (solo 2)',
          items: [
            { blockId: 'gateway', text: 'localhost:8088 → Toda la app y sus APIs' },
            { blockId: 'mailpit', text: 'localhost:8025 → Bandeja de correos local' }
          ]
        },
        {
          tone: 'internal',
          title: '🔗 Pasillo interno (checkout-net)',
          desc: 'Web, Nginx, Tienda, Pagos, Envíos y Correos se llaman por nombre sin abrir puertos a tu PC.'
        },
        {
          tone: 'private',
          title: '🔒 3 cuartos cerrados con llave',
          list: [
            'Base Pagos → solo puede entrar Pagos',
            'Base Envíos → solo puede entrar Envíos',
            'SMTP :1025 → solo puede entrar Correos'
          ]
        }
      ]
    }
  ]
};
