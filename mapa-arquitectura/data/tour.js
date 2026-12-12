window.MapaArq = window.MapaArq || {};

/**
 * Recorrido guiado de una compra de principio a fin (7 pasos claros).
 */
window.MapaArq.TOUR = [
  {
    step: 1,
    title: '1. El comprador toca "Comprar"',
    text: 'Desde la Pantalla Web elige un producto, ingresa su email y tarjeta de prueba y envía el pedido.',
    nodes: ['frontend-web', 'gateway'],
    edges: ['e-web-gw']
  },
  {
    step: 2,
    title: '2. El recepcionista deriva a la Tienda',
    text: 'Nginx (:8088) ve que la dirección empieza con /api/store/ y pasa el pedido por red interna a la Tienda PHP.',
    nodes: ['gateway', 'store-php'],
    edges: ['e-gw-store']
  },
  {
    step: 3,
    title: '3. La Tienda calcula el total y manda a cobrar',
    text: 'PHP verifica el producto en su catálogo fijo, calcula el precio total y le manda el cobro a Pagos.',
    nodes: ['store-php', 'payments-java'],
    edges: ['e-store-pay']
  },
  {
    step: 4,
    title: '4. Pagos valida la tarjeta y guarda el cobro',
    text: 'Java verifica los 16 dígitos (si termina en 0000 rechaza) y guarda el pago en su Base de Pagos privada.',
    nodes: ['payments-java', 'payments-db'],
    edges: ['e-pay-db']
  },
  {
    step: 5,
    title: '5. Envíos crea el código TRK-... y lo guarda',
    text: 'Pagos avisa a Django, que genera un código único TRK-... en estado IN_TRANSIT y lo guarda en su Base de Envíos aislada.',
    nodes: ['payments-java', 'shipping-django', 'shipping-db'],
    edges: ['e-pay-ship', 'e-ship-db']
  },
  {
    step: 6,
    title: '6. Correos envía el recibo al buzón',
    text: 'Pagos le pasa el resumen + código TRK-... a Node, que arma el correo HTML y lo entrega al Buzón Mailpit (:8025).',
    nodes: ['payments-java', 'notifications-node', 'mailpit'],
    edges: ['e-pay-notif', 'e-notif-mp']
  },
  {
    step: 7,
    title: '7. Consulta del envío en vivo',
    text: 'El comprador pega su TRK-... en la web; Nginx deriva /api/shipping/ directo a Envíos y muestra el estado en vivo.',
    nodes: ['frontend-web', 'gateway', 'shipping-django', 'shipping-db'],
    edges: ['e-web-gw', 'e-gw-ship', 'e-ship-db']
  }
];
