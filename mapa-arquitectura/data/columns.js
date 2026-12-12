window.MapaArq = window.MapaArq || {};

/**
 * Bloques/columnas fijas del canvas.
 * Todos los archivos se alinean automáticamente dentro de su columna y fila
 * manteniendo distancias idénticas y pasillos libres para las flechas.
 */
window.MapaArq.COLUMNS = [
  { id: 'docs',   title: 'Guía y control',        subtitle: 'Reglas, notas y Git',           color: '#475569' },
  { id: 'front',  title: 'Web y puerta única',    subtitle: 'Pantalla + Nginx recepcionista', color: '#0891b2' },
  { id: 'infra',  title: 'Centro de control',     subtitle: 'Claves y orquestación Docker',   color: '#7c3aed' },
  { id: 'php',    title: 'Tienda (PHP)',           subtitle: 'Catálogo y recepción de compra', color: '#2563eb' },
  { id: 'java',   title: 'Pagos (Java + Base)',    subtitle: 'Cobro de tarjeta y registro',    color: '#ea580c' },
  { id: 'django', title: 'Envíos (Django + Base)', subtitle: 'Código de seguimiento',          color: '#15803d' },
  { id: 'node',   title: 'Correos (Node + Mail)',  subtitle: 'Confirmación por email',         color: '#ca8a04' }
];
