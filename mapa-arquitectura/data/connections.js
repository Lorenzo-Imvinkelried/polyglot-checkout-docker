window.MapaArq = window.MapaArq || {};

/**
 * Flechas entre bloques de Nivel 1 en lenguaje natural.
 * route: 'auto' | 'h' | 'h-left' | 'v' | 'v-up' | 'right-then-down' | 'left-then-down' | 'bottom-left-elbow' | 'bottom-right-elbow'
 */
window.MapaArq.CONNECTIONS = [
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
