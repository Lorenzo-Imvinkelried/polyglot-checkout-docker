window.MapaArq = window.MapaArq || {};

/**
 * Nivel 1: bloques principales en la grilla fija (1 sola pantalla, sin scroll).
 * Coordenadas (col, row) empiezan en 1 y deben estar dentro de META.gridCols x META.gridRows.
 * kind: 'app' | 'proxy' | 'db' | 'infra'
 */
window.MapaArq.BLOCKS = [
  {
    id: 'frontend-web',
    col: 1,
    row: 1,
    kind: 'app',
    color: '#0891b2',
    badge: 'Navegador',
    title: 'Pantalla Web',
    summary: 'Muestra los 3 productos, el formulario de tarjeta y el buscador de envíos.',
    foot: 'Se abre en http://localhost:8088'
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
    foot: 'Evita CORS y oculta el backend'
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
    foot: 'Puerto interno 8001 (sin acceso externo)'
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
    foot: 'Multi-stage: bajó de 1.06GB a 385MB'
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
    foot: 'Puerto interno 8002 · migración automática'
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
    foot: 'Abrilo en http://localhost:8025'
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
    foot: 'Puerto interno 8003 · Node Alpine'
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
    foot: 'Volumen: payments-db-data'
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
    foot: 'Volumen: shipping-db-data'
  }
];
