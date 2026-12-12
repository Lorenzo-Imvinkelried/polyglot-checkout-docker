window.MapaArq = window.MapaArq || {};

/**
 * Nivel 2: panel lateral con los archivos internos del bloque seleccionado.
 */
(function (ns) {
  const drawerEl = document.getElementById('detail-drawer');

  function renderDrawer() {
    const block = ns.getBlock(ns.state.selectedId);
    if (!block) {
      drawerEl.classList.add('hidden');
      return;
    }

    const meta = ns.META || {};
    const allFiles = ns.getBlockFiles(block.id);
    const activeTab = ns.state.drawerTab;
    const files = activeTab === 'infra' ? allFiles.infra : allFiles.app;

    const incoming = (ns.CONNECTIONS || []).filter((e) => e.to === block.id);
    const outgoing = (ns.CONNECTIONS || []).filter((e) => e.from === block.id);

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
          const other = ns.getBlock(dir === 'in' ? e.from : e.to);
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

    const appLabel = meta.drawerAppTabLabel || 'Cómo trabaja adentro';
    const infraLabel = meta.drawerInfraTabLabel || 'Empaquetado / Infra';

    drawerEl.classList.remove('hidden');
    drawerEl.style.setProperty('--svc-color', block.color || '#475569');
    drawerEl.innerHTML = `
      <div class="drawer-head">
        <div>
          <span class="drawer-badge">${ns.escapeHtml(block.badge)}</span>
          <h2 class="drawer-title">${ns.escapeHtml(block.title)}</h2>
          <p class="drawer-summary">${ns.escapeHtml(block.summary)}</p>
        </div>
        <button type="button" class="drawer-close" id="drawer-close" title="Cerrar (Esc)">✕</button>
      </div>

      <div class="drawer-tabs">
        <button type="button" class="${activeTab === 'app' ? 'active' : ''}" data-tab="app">
          ${ns.escapeHtml(appLabel)} (${allFiles.app.length})
        </button>
        <button type="button" class="${activeTab === 'infra' ? 'active' : ''}" data-tab="infra">
          ${ns.escapeHtml(infraLabel)} (${allFiles.infra.length})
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
