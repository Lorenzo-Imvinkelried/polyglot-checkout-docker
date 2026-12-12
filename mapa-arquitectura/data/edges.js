window.MapaArq = window.MapaArq || {};

/**
 * Conexiones dirigidas en lenguaje natural directo ("qué le pide / pasa a qué").
 * - layer: 'app' (flujo de compra) o 'infra' (armado / Docker / reglas).
 */
window.MapaArq.EDGES = [
  // --- Reglas y documentación ---
  { from: 'agents', to: 'notas', label: 'guía las 5 etapas', layer: 'infra', addedAtStep: 1 },
  { from: 'readme', to: 'gw-readme', label: 'define rutas de entrada', layer: 'infra', addedAtStep: 1 },
  { from: 'gitignore', to: 'env', label: 'oculta claves de GitHub', layer: 'infra', addedAtStep: 6 },

  // --- Flujo de compra (lenguaje natural de punta a punta) ---
  { from: 'fe-html', to: 'fe-js', label: 'activa los botones', layer: 'app', addedAtStep: 2 },
  { from: 'fe-js', to: 'nginx-conf', label: 'envía pedido o consulta', layer: 'app', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'fe-html', label: 'muestra la web', layer: 'app', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'store-index', label: 'pasa compras y catálogo', layer: 'app', addedAtStep: 12 },
  { from: 'nginx-conf', to: 'ship-views', label: 'pasa consulta de envío', layer: 'app', addedAtStep: 12 },

  // Tienda PHP
  { from: 'store-index', to: 'store-catalog', label: 'busca los 3 productos', layer: 'app', addedAtStep: 2 },
  { from: 'store-index', to: 'store-config', label: 'consulta dirección de pagos', layer: 'app', addedAtStep: 2 },
  { from: 'store-index', to: 'store-client', label: 'pide cobrar la compra', layer: 'app', addedAtStep: 2 },
  { from: 'store-client', to: 'pay-ctrl', label: 'manda monto y tarjeta', layer: 'app', addedAtStep: 2 },

  // Pagos Java
  { from: 'pay-ctrl', to: 'pay-svc', label: 'pide validar y cobrar', layer: 'app', addedAtStep: 2 },
  { from: 'pay-props', to: 'pay-svc', label: 'entrega rutas de servicios', layer: 'app', addedAtStep: 2 },
  { from: 'pay-svc', to: 'pay-repo', label: 'pide guardar el pago', layer: 'app', addedAtStep: 2 },
  { from: 'pay-repo', to: 'pay-db', label: 'guarda pago en disco', layer: 'app', addedAtStep: 5 },
  { from: 'pay-props', to: 'pay-db', label: 'conecta con credenciales', layer: 'app', addedAtStep: 5 },

  // Pagos -> Envíos y Correos
  { from: 'pay-svc', to: 'ship-views', label: 'pide crear el envío', layer: 'app', addedAtStep: 2 },
  { from: 'pay-svc', to: 'notif-index', label: 'pide mandar email', layer: 'app', addedAtStep: 2 },

  // Envíos Django
  { from: 'ship-views', to: 'ship-models', label: 'genera ficha del paquete', layer: 'app', addedAtStep: 2 },
  { from: 'ship-models', to: 'ship-db', label: 'guarda envío en disco', layer: 'app', addedAtStep: 8 },
  { from: 'ship-settings', to: 'ship-db', label: 'conecta con credenciales', layer: 'app', addedAtStep: 8 },

  // Correos Node + Mailpit
  { from: 'notif-index', to: 'notif-mailer', label: 'pide redactar recibo', layer: 'app', addedAtStep: 2 },
  { from: 'notif-mailer', to: 'mailpit', label: 'entrega el email', layer: 'app', addedAtStep: 11 },

  // --- Armado de cajas Docker y orquestación ---
  { from: 'env', to: 'compose', label: 'pasa puertos y claves', layer: 'infra', addedAtStep: 5 },
  { from: 'compose', to: 'store-df', label: 'arma y prende tienda', layer: 'infra', addedAtStep: 5 },
  { from: 'compose', to: 'pay-df', label: 'arma y prende pagos', layer: 'infra', addedAtStep: 5 },
  { from: 'compose', to: 'pay-db', label: 'crea base + disco seguro', layer: 'infra', addedAtStep: 5 },
  { from: 'compose', to: 'ship-df', label: 'arma y prende envíos', layer: 'infra', addedAtStep: 8 },
  { from: 'compose', to: 'ship-db', label: 'crea base aislada', layer: 'infra', addedAtStep: 8 },
  { from: 'compose', to: 'notif-df', label: 'arma y prende correos', layer: 'infra', addedAtStep: 11 },
  { from: 'compose', to: 'mailpit', label: 'prende buzón web', layer: 'infra', addedAtStep: 11 },
  { from: 'compose', to: 'fe-df', label: 'arma y prende la web', layer: 'infra', addedAtStep: 13 },
  { from: 'compose', to: 'nginx-conf', label: 'monta reglas del proxy', layer: 'infra', addedAtStep: 13 },

  // Recetas -> Librerías y punto de arranque
  { from: 'store-df', to: 'store-composer', label: 'instala librerías PHP', layer: 'infra', addedAtStep: 3 },
  { from: 'store-df', to: 'store-index', label: 'enciende mostrador', layer: 'infra', addedAtStep: 3 },
  { from: 'pay-df', to: 'pay-pom', label: 'compila librerías Java', layer: 'infra', addedAtStep: 4 },
  { from: 'pay-df', to: 'pay-ctrl', label: 'arranca ventanilla', layer: 'infra', addedAtStep: 4 },
  { from: 'ship-df', to: 'ship-req', label: 'instala librerías Python', layer: 'infra', addedAtStep: 7 },
  { from: 'ship-df', to: 'ship-views', label: 'crea tablas y arranca', layer: 'infra', addedAtStep: 7 },
  { from: 'notif-df', to: 'notif-pkg', label: 'instala librerías Node', layer: 'infra', addedAtStep: 10 },
  { from: 'notif-df', to: 'notif-index', label: 'arranca recepción', layer: 'infra', addedAtStep: 10 },
  { from: 'fe-df', to: 'fe-html', label: 'publica pantalla web', layer: 'infra', addedAtStep: 12 },

  // Filtros .dockerignore
  { from: 'store-ignore', to: 'store-df', label: 'ignora basura y claves', layer: 'infra', addedAtStep: 14 },
  { from: 'ship-ignore', to: 'ship-df', label: 'ignora basura y claves', layer: 'infra', addedAtStep: 14 },
  { from: 'notif-ignore', to: 'notif-df', label: 'ignora basura y claves', layer: 'infra', addedAtStep: 14 },
  { from: 'pay-ignore', to: 'pay-df', label: 'ignora basura y claves', layer: 'infra', addedAtStep: 15 },
  { from: 'fe-ignore', to: 'fe-df', label: 'ignora basura y claves', layer: 'infra', addedAtStep: 15 }
];
