window.MapaArq = window.MapaArq || {};

/**
 * Nivel 2: panel lateral a demanda al hacer clic en cualquier bloque.
 * Muestra los archivos internos en lenguaje natural y su conexión con vecinos.
 */
(function (ns) {
  const drawerEl = document.getElementById('detail-drawer');

  function renderDrawer() {
    const svc = ns.getService(ns.state.selectedId);
    if (!svc) {
      drawerEl.classList.add('hidden');
      return;
    }

    const activeTab = ns.state.drawerTab;
    const files = activeTab === 'docker' ? svc.dockerFiles : svc.appFiles;

    const incoming = ns.SERVICE_EDGES.filter((e) => e.to === svc.id);
    const outgoing = ns.SERVICE_EDGES.filter((e) => e.from === svc.id);

    const filesHtml = files
      .map(
        (item, idx) => `
          <li class="file-step">
            <div class="file-step-title">${ns.escapeHtml(item.title)}</div>
            <div class="file-step-path">${ns.escapeHtml(item.file)}</div>
            <div class="file-step-desc">${ns.escapeHtml(item.desc)}</div>
            ${idx < files.length - 1 && activeTab === 'app' ? '<div class="file-step-arrow">↓</div>' : ''}
          </li>
        `
      )
      .join('');

    const renderConnections = (edges, dir) => {
      if (edges.length === 0) return '<span class="conn-empty">Ninguno</span>';
      return edges
        .map((e) => {
          const other = ns.getService(dir === 'in' ? e.from : e.to);
          if (!other) return '';
          return `
            <button type="button" class="conn-btn ${dir}" data-jump="${ns.escapeHtml(other.id)}">
              <strong>${ns.escapeHtml(other.title)}</strong>
              <span>${ns.escapeHtml(e.label)}</span>
            </button>
          `;
        })
        .join('');
    };

    drawerEl.classList.remove('hidden');
    drawerEl.style.setProperty('--svc-color', svc.color);
    drawerEl.innerHTML = `
      <div class="drawer-head">
        <div>
          <span class="drawer-badge">${ns.escapeHtml(svc.badge)}</span>
          <h2 class="drawer-title">${ns.escapeHtml(svc.title)}</h2>
          <p class="drawer-summary">${ns.escapeHtml(svc.summary)}</p>
        </div>
        <button type="button" class="drawer-close" id="drawer-close" title="Cerrar (Esc)">✕</button>
      </div>

      <div class="drawer-tabs">
        <button type="button" class="${activeTab === 'app' ? 'active' : ''}" data-tab="app">
          Cómo trabaja adentro (${svc.appFiles.length})
        </button>
        <button type="button" class="${activeTab === 'docker' ? 'active' : ''}" data-tab="docker">
          Receta Docker (${svc.dockerFiles.length})
        </button>
      </div>

      <ul class="file-steps">${filesHtml}</ul>

      <div class="drawer-conns">
        <div class="conn-group">
          <div class="conn-label in">Quién lo llama</div>
          <div class="conn-list">${renderConnections(incoming, 'in')}</div>
        </div>
        <div class="conn-group">
          <div class="conn-label out">A quién llama</div>
          <div class="conn-list">${renderConnections(outgoing, 'out')}</div>
        </div>
      </div>
    `;

    document.getElementById('drawer-close').addEventListener('click', (event) => {
      event.stopPropagation();
      ns.state.selectedId = null;
      ns.renderApp();
    });

    drawerEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.drawerTab = btn.dataset.tab;
        renderDrawer();
      });
    });

    drawerEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = btn.dataset.jump;
        ns.renderApp();
      });
    });
  }

  ns.renderDrawer = renderDrawer;
})(window.MapaArq);
