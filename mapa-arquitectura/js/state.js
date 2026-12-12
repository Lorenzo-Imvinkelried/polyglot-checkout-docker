window.MapaArq = window.MapaArq || {};

(function (ns) {
  const blocksById = new Map((ns.BLOCKS || []).map((b) => [b.id, b]));

  const state = {
    view: 'live',          // 'live' | 'infra'
    selectedId: null,
    drawerTab: 'app',      // 'app' | 'infra'
    hoveredId: null,
    tourIndex: -1,
    tourPlaying: false,
    historyOpen: false
  };

  function getBlock(id) {
    return blocksById.get(id) || null;
  }

  function getBlockFiles(id) {
    const entry = (ns.BLOCK_FILES && ns.BLOCK_FILES[id]) || {};
    return {
      app: Array.isArray(entry.app) ? entry.app : [],
      infra: Array.isArray(entry.infra) ? entry.infra : []
    };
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
  ns.getBlock = getBlock;
  ns.getBlockFiles = getBlockFiles;
  ns.escapeHtml = escapeHtml;
})(window.MapaArq);
