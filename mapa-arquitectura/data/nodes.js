window.MapaArq = window.MapaArq || {};

/**
 * Nodos expresados en lenguaje natural + nombre exacto del archivo.
 * - col: columna fija a la que pertenece (ver data/columns.js).
 * - row: fila fija dentro de esa columna (todas a la misma distancia).
 * - layer: 'app' (flujo de negocio) o 'infra' (Docker / docs / configuración).
 */
window.MapaArq.NODES = [
  // --- Columna: Guía y control ---
  {
    id: 'agents',
    col: 'docs',
    row: 0,
    layer: 'infra',
    title: 'Reglas del laboratorio',
    file: 'AGENTS.md',
    comment: 'Define que vos escribís toda la infraestructura paso a paso y en 5 etapas.'
  },
  {
    id: 'readme',
    col: 'docs',
    row: 1,
    layer: 'infra',
    title: 'Guía general del sistema',
    file: 'README.md',
    comment: 'Explica el recorrido de una compra, los servicios y el plan de aprendizaje.'
  },
  {
    id: 'notas',
    col: 'docs',
    row: 2,
    layer: 'infra',
    title: 'Cuaderno de apuntes',
    file: 'NOTAS.md',
    comment: 'Guarda en español todo lo aprendido, comandos usados y errores resueltos.'
  },
  {
    id: 'gw-readme',
    col: 'docs',
    row: 3,
    layer: 'infra',
    title: 'Mapa de rutas de entrada',
    file: 'gateway/README.md',
    comment: 'Documenta a qué servicio debe enviar cada dirección la puerta de entrada.'
  },
  {
    id: 'gitignore',
    col: 'docs',
    row: 4,
    layer: 'infra',
    title: 'Lista de archivos privados',
    file: '.gitignore',
    comment: 'Bloquea claves y archivos pesados para que nunca se suban por error a GitHub.'
  },
  {
    id: 'mapa-dir',
    col: 'docs',
    row: 5,
    layer: 'infra',
    title: 'Este mapa visual',
    file: 'mapa-arquitectura/',
    comment: 'Tablero modular que muestra cómo crece y se conecta el sistema paso a paso.'
  },

  // --- Columna: Web y puerta única ---
  {
    id: 'fe-ignore',
    col: 'front',
    row: 0,
    layer: 'infra',
    title: 'Filtro del empaquetado web',
    file: 'services/frontend-web/.dockerignore',
    comment: 'Deja afuera notas y archivos sobrantes al armar la caja de la web.'
  },
  {
    id: 'fe-df',
    col: 'front',
    row: 1,
    layer: 'infra',
    title: 'Receta de la caja web',
    file: 'services/frontend-web/Dockerfile',
    comment: 'Empaqueta la pantalla web dentro de un servidor liviano para mostrarla en el navegador.'
  },
  {
    id: 'fe-html',
    col: 'front',
    row: 2,
    layer: 'app',
    title: 'Pantalla de la tienda',
    file: 'services/frontend-web/public/index.html',
    comment: 'Lo que ve el comprador: productos, formulario de tarjeta y buscador de envío.'
  },
  {
    id: 'fe-js',
    col: 'front',
    row: 3,
    layer: 'app',
    title: 'Acciones de los botones',
    file: 'services/frontend-web/public/app.js',
    comment: 'Al tocar "Comprar" o "Consultar envío", envía el pedido a la puerta de entrada.'
  },
  {
    id: 'nginx-conf',
    col: 'front',
    row: 4,
    layer: 'app',
    title: 'Recepcionista del edificio',
    file: 'gateway/nginx.conf',
    comment: 'Recibe todo en el puerto 8088 y reparte cada pedido a la pantalla, la tienda o envíos.'
  },

  // --- Columna: Centro de control ---
  {
    id: 'env',
    col: 'infra',
    row: 0,
    layer: 'infra',
    title: 'Claves y puertos locales',
    file: '.env',
    comment: 'Guarda contraseñas de bases de datos y puertos en un solo lugar (nunca va a GitHub).'
  },
  {
    id: 'compose',
    col: 'infra',
    row: 1,
    layer: 'infra',
    title: 'Director de orquesta',
    file: 'docker-compose.yml',
    comment: 'Enciende todas las cajas en orden, crea redes privadas, discos seguros y chequeos de salud.'
  },

  // --- Columna: Tienda (PHP) ---
  {
    id: 'store-ignore',
    col: 'php',
    row: 0,
    layer: 'infra',
    title: 'Filtro de la caja tienda',
    file: 'services/store-php/.dockerignore',
    comment: 'Evita meter claves locales o carpetas pesadas al armar la caja de la tienda.'
  },
  {
    id: 'store-df',
    col: 'php',
    row: 1,
    layer: 'infra',
    title: 'Receta de la caja tienda',
    file: 'services/store-php/Dockerfile',
    comment: 'Trae PHP 8, instala sus herramientas reutilizando caché y enciende la tienda.'
  },
  {
    id: 'store-composer',
    col: 'php',
    row: 2,
    layer: 'infra',
    title: 'Lista de librerías PHP',
    file: 'services/store-php/composer.json',
    comment: 'Anota qué herramientas necesita la tienda para atender pedidos y hablar por red.'
  },
  {
    id: 'store-index',
    col: 'php',
    row: 3,
    layer: 'app',
    title: 'Mostrador de la tienda',
    file: 'services/store-php/public/index.php',
    comment: 'Muestra los productos disponibles y recibe cada pedido de compra para procesarlo.'
  },
  {
    id: 'store-catalog',
    col: 'php',
    row: 4,
    layer: 'app',
    title: 'Lista fija de 3 productos',
    file: 'services/store-php/src/Catalog.php',
    comment: 'Guarda el nombre y precio de los 3 productos que vende la tienda.'
  },
  {
    id: 'store-config',
    col: 'php',
    row: 5,
    layer: 'app',
    title: 'Lector de direcciones',
    file: 'services/store-php/src/Config.php',
    comment: 'Lee el puerto y dónde encontrar al servicio de pagos sin escribir direcciones fijas.'
  },
  {
    id: 'store-client',
    col: 'php',
    row: 6,
    layer: 'app',
    title: 'Mensajero hacia pagos',
    file: 'services/store-php/src/PaymentsClient.php',
    comment: 'Envía el monto y la tarjeta al área de pagos y avisa si fue aprobada o falló.'
  },

  // --- Columna: Pagos (Java + Base) ---
  {
    id: 'pay-ignore',
    col: 'java',
    row: 0,
    layer: 'infra',
    title: 'Filtro de la caja pagos',
    file: 'services/payments-java/.dockerignore',
    comment: 'Excluye compilaciones locales y claves antes de construir la caja de pagos.'
  },
  {
    id: 'pay-df',
    col: 'java',
    row: 1,
    layer: 'infra',
    title: 'Receta en 2 pasos (liviana)',
    file: 'services/payments-java/Dockerfile',
    comment: 'Compila el programa en una caja grande y copia solo el ejecutable a una caja chica.'
  },
  {
    id: 'pay-pom',
    col: 'java',
    row: 2,
    layer: 'infra',
    title: 'Lista de librerías Java',
    file: 'services/payments-java/pom.xml',
    comment: 'Declara las piezas de Java y PostgreSQL para compilar el programa de pagos.'
  },
  {
    id: 'pay-ctrl',
    col: 'java',
    row: 3,
    layer: 'app',
    title: 'Ventanilla de cobros',
    file: 'PaymentController.java',
    comment: 'Recibe las solicitudes de pago que manda la tienda y permite consultar pagos guardados.'
  },
  {
    id: 'pay-svc',
    col: 'java',
    row: 4,
    layer: 'app',
    title: 'Cerebro de pagos',
    file: 'PaymentService.java',
    comment: 'Revisa si la tarjeta es válida (0000 rechaza), guarda el pago y avisa a envíos y correos.'
  },
  {
    id: 'pay-props',
    col: 'java',
    row: 5,
    layer: 'app',
    title: 'Ajustes de conexión',
    file: 'application.properties',
    comment: 'Toma del entorno la clave de su base de datos y las direcciones de envíos y correos.'
  },
  {
    id: 'pay-repo',
    col: 'java',
    row: 6,
    layer: 'app',
    title: 'Archivador de pagos',
    file: 'Payment.java + Repository',
    comment: 'Traduce cada pago aprobado o rechazado para guardarlo prolijo en la base de datos.'
  },
  {
    id: 'pay-db',
    col: 'java',
    row: 7,
    layer: 'app',
    title: 'Base privada de pagos',
    file: 'payments-db (PostgreSQL)',
    comment: 'Guarda todos los pagos en un disco persistente que sobrevive si apagás las cajas.'
  },

  // --- Columna: Envíos (Django + Base) ---
  {
    id: 'ship-ignore',
    col: 'django',
    row: 0,
    layer: 'infra',
    title: 'Filtro de la caja envíos',
    file: 'services/shipping-django/.dockerignore',
    comment: 'Deja afuera archivos temporales de Python y claves al construir la caja.'
  },
  {
    id: 'ship-df',
    col: 'django',
    row: 1,
    layer: 'infra',
    title: 'Receta de la caja envíos',
    file: 'services/shipping-django/Dockerfile',
    comment: 'Instala Python y Django, crea las tablas al arrancar y enciende el servicio.'
  },
  {
    id: 'ship-req',
    col: 'django',
    row: 2,
    layer: 'infra',
    title: 'Lista de librerías Python',
    file: 'services/shipping-django/requirements.txt',
    comment: 'Enumera Django, el conector de PostgreSQL y el servidor web de Python.'
  },
  {
    id: 'ship-views',
    col: 'django',
    row: 3,
    layer: 'app',
    title: 'Despacho y seguimiento',
    file: 'shipments/views.py',
    comment: 'Recibe pagos aprobados para crear el código TRK-... y responde consultas de estado.'
  },
  {
    id: 'ship-models',
    col: 'django',
    row: 4,
    layer: 'app',
    title: 'Ficha del envío',
    file: 'shipments/models.py',
    comment: 'Define los datos de cada paquete (código de seguimiento y estado EN CAMINO).'
  },
  {
    id: 'ship-settings',
    col: 'django',
    row: 5,
    layer: 'app',
    title: 'Ajustes de envíos',
    file: 'config/settings.py',
    comment: 'Conecta Django con su propia base de datos leyendo las credenciales del entorno.'
  },
  {
    id: 'ship-db',
    col: 'django',
    row: 6,
    layer: 'app',
    title: 'Base privada de envíos',
    file: 'shipping-db (PostgreSQL)',
    comment: 'Base aislada solo para paquetes; ningún otro servicio puede entrar ni verla.'
  },

  // --- Columna: Correos (Node + Mailpit) ---
  {
    id: 'notif-ignore',
    col: 'node',
    row: 0,
    layer: 'infra',
    title: 'Filtro de la caja correos',
    file: 'services/notifications-node/.dockerignore',
    comment: 'Evita copiar carpetas locales pesadas o claves al armar la caja de correos.'
  },
  {
    id: 'notif-df',
    col: 'node',
    row: 1,
    layer: 'infra',
    title: 'Receta de la caja correos',
    file: 'services/notifications-node/Dockerfile',
    comment: 'Usa una caja liviana de Node, instala librerías y arranca el servidor de avisos.'
  },
  {
    id: 'notif-pkg',
    col: 'node',
    row: 2,
    layer: 'infra',
    title: 'Lista de librerías Node',
    file: 'services/notifications-node/package.json',
    comment: 'Declara las herramientas para recibir avisos y despachar correos electrónicos.'
  },
  {
    id: 'notif-index',
    col: 'node',
    row: 3,
    layer: 'app',
    title: 'Recepción de avisos',
    file: 'src/index.js',
    comment: 'Recibe el aviso de compra aprobada y verifica que haya un email de destino.'
  },
  {
    id: 'notif-mailer',
    col: 'node',
    row: 4,
    layer: 'app',
    title: 'Redactor del correo',
    file: 'src/mailer.js',
    comment: 'Arma el recibo bonito con el producto, monto y código de seguimiento y lo envía.'
  },
  {
    id: 'mailpit',
    col: 'node',
    row: 5,
    layer: 'app',
    title: 'Buzón local de pruebas',
    file: 'mailpit (puerto 8025)',
    comment: 'Atrapa los correos en local para que los veas en el navegador sin usar Gmail real.'
  }
];
