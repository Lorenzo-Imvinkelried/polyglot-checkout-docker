window.MapaArq = window.MapaArq || {};

(function (ns) {
  const servicesById = new Map(ns.SERVICES.map((s) => [s.id, s]));

  const state = {
    view: 'live',          // 'live' (Cómo funciona) | 'docker' (Cómo lo arma Docker)
    selectedId: null,      // ID del bloque abierto en el panel lateral
    drawerTab: 'app',      // 'app' (Cómo trabaja adentro) | 'docker' (Receta Docker)
    hoveredId: null,
    tourIndex: -1,         // -1 = inactivo | 0..TOUR.length-1 = paso activo
    tourPlaying: false,
    historyOpen: false
  };

  function getService(id) {
    return servicesById.get(id) || null;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  ns.state = state;
  ns.getService = getService;
  ns.escapeHtml = escapeHtml;
})(window.MapaArq);
