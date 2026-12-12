window.MapaArq = window.MapaArq || {};

/**
 * Línea de tiempo paso a paso en lenguaje natural.
 * - created: archivos creados en ese paso (se pintan VERDE).
 * - edited: archivos modificados en ese paso con nota clara (se pintan NARANJA).
 */
window.MapaArq.STEPS = [
  {
    step: 1,
    shortTitle: '1 · Reglas',
    title: 'Paso 1 — Reglas del laboratorio y guía inicial',
    description: 'Se definen las reglas para trabajar paso a paso, el plano general y el cuaderno de apuntes.',
    created: ['agents', 'readme', 'notas', 'gw-readme'],
    edited: {}
  },
  {
    step: 2,
    shortTitle: '2 · 5 Servicios',
    title: 'Paso 2 — Código base de los 5 servicios',
    description: 'Se arma el código mínimo de Tienda, Pagos, Envíos, Correos y Web, todos preparados para conectarse sin direcciones fijas.',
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
    shortTitle: '3 · Caja Tienda',
    title: 'Paso 3 (Etapa 1) — Primera caja Docker para la Tienda',
    description: 'Se arma la receta Docker de PHP y se prueba encender la tienda sin instalar PHP en Windows.',
    created: ['store-df'],
    edited: {
      notas: 'Editado: se anotaron los conceptos de cajas sin estado, armado, arranque y apagado.'
    }
  },
  {
    step: 4,
    shortTitle: '4 · Caja Pagos + Claves',
    title: 'Paso 4 (Etapa 2) — Receta de Pagos y archivo de claves',
    description: 'Se prepara la receta Docker de Java y el archivo privado donde viven los puertos y contraseñas.',
    created: ['pay-df', 'env'],
    edited: {}
  },
  {
    step: 5,
    shortTitle: '5 · Orquesta + Base Pagos',
    title: 'Paso 5 (Etapa 2) — Encender Tienda + Pagos + Base de datos juntos',
    description: 'Se suman el director de orquesta y la base de pagos con disco persistente y chequeos de salud.',
    created: ['compose', 'pay-db'],
    edited: {
      notas: 'Editado: se documentaron discos persistentes, orden de encendido y variables compartidas.'
    }
  },
  {
    step: 6,
    shortTitle: '6 · Git + Mapa',
    title: 'Paso 6 — Protección de claves y mapa paso a paso',
    description: 'Se bloquea la subida de claves a GitHub y se crea este tablero visual organizado por módulos.',
    created: ['gitignore', 'mapa-dir'],
    edited: {
      notas: 'Editado: cuaderno sincronizado con cada avance.'
    }
  },
  {
    step: 7,
    shortTitle: '7 · Caja Envíos',
    title: 'Paso 7 (Etapa 3) — Receta Docker para Envíos (Python)',
    description: 'Se prepara la caja de Django que crea sus tablas automáticamente al prenderse.',
    created: ['ship-df'],
    edited: {}
  },
  {
    step: 8,
    shortTitle: '8 · Base Envíos + Redes',
    title: 'Paso 8 (Etapa 3) — Base aislada de Envíos y redes privadas',
    description: 'Se conecta Pagos con Envíos por nombre interno y se encierra cada base de datos en su propia red.',
    created: ['ship-db'],
    edited: {
      env: 'Editado: se sumaron puerto y contraseña de la base de envíos.',
      compose: 'Editado: se agregaron Envíos, su base privada y 3 redes separadas.',
      notas: 'Editado: se anotó cómo Docker separa las redes y traduce nombres internos.'
    }
  },
  {
    step: 9,
    shortTitle: '9 · Arreglo Pagos→Envíos',
    title: 'Paso 9 — Corrección de mensaje entre Java y Python',
    description: 'Se corrige el envío de datos de Pagos para indicar el tamaño exacto del mensaje y evitar que Envíos lo reciba vacío.',
    created: [],
    edited: {
      'pay-svc': 'Editado: ahora envía el tamaño exacto del pedido para que Django lo lea completo.',
      notas: 'Editado: se guardó el diagnóstico del error real entre Java y Python.'
    }
  },
  {
    step: 10,
    shortTitle: '10 · Caja Correos',
    title: 'Paso 10 (Etapa 4) — Receta Docker liviana para Correos',
    description: 'Se arma la caja de Node sobre Alpine para mandar confirmaciones por correo.',
    created: ['notif-df'],
    edited: {}
  },
  {
    step: 11,
    shortTitle: '11 · Buzón + Emails',
    title: 'Paso 11 (Etapa 4) — Buzón local Mailpit conectado a Pagos',
    description: 'Al aprobarse una compra, Pagos avisa a Correos y llega el recibo completo con código de seguimiento al buzón web.',
    created: ['mailpit'],
    edited: {
      env: 'Editado: se agregaron puerto de correos, buzón web y remitente.',
      compose: 'Editado: se sumaron Mailpit, Correos y su red privada de email.',
      notas: 'Editado: se documentaron el buzón local y los chequeos de salud sin curl.'
    }
  },
  {
    step: 12,
    shortTitle: '12 · Web + Recepcionista',
    title: 'Paso 12 (Etapa 5) — Caja Web y reglas del recepcionista Nginx',
    description: 'Se empaqueta la pantalla web y se escriben las reglas para entrar a todo desde una sola dirección.',
    created: ['fe-df', 'nginx-conf'],
    edited: {}
  },
  {
    step: 13,
    shortTitle: '13 · Puerta Única',
    title: 'Paso 13 (Etapa 5) — Todo centralizado detrás del recepcionista',
    description: 'Se cierran las puertas traseras de los servicios internos y todo entra limpio por el puerto 8088.',
    created: [],
    edited: {
      env: 'Editado: se sumó el puerto único 8088 de entrada.',
      compose: 'Editado: se sumaron Web y Gateway y se ocultaron los puertos internos.',
      notas: 'Editado: se explicó cómo el recepcionista evita CORS y protege el backend.'
    }
  },
  {
    step: 14,
    shortTitle: '14 · Filtros + Caché',
    title: 'Paso 14 (Etapa 5) — Rebuilds rápidos y filtros de basura',
    description: 'Se agregan filtros .dockerignore y se reordenan las recetas para no reinstalar librerías al tocar código.',
    created: ['store-ignore', 'ship-ignore', 'notif-ignore'],
    edited: {
      'store-df': 'Editado: instala librerías antes de copiar el código y apaga limpio.',
      'ship-df': 'Editado: guarda las librerías Python en caché.',
      'notif-df': 'Editado: guarda las librerías Node en caché.'
    }
  },
  {
    step: 15,
    shortTitle: '15 · Java Liviano',
    title: 'Paso 15 (Etapa 5 final) — Caja de Pagos en 2 pasos (1.06GB → 385MB)',
    description: 'Se separa la compilación de Java de la caja final liviana y se completan todos los filtros.',
    created: ['pay-ignore', 'fe-ignore'],
    edited: {
      'pay-df': 'Editado: compila en una caja y copia solo el ejecutable final (ahorra ~675 MB).',
      compose: 'Editado: chequeo de salud de Pagos adaptado a la caja liviana Alpine.',
      notas: 'Editado: se anotó el antes y después real del peso de todas las cajas.'
    }
  }
];
