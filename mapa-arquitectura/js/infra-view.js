window.MapaArq = window.MapaArq || {};

/**
 * Renderiza la vista secundaria de 1 sola pantalla a partir de data/infra.js.
 */
(function (ns) {
  const infraStageEl = document.getElementById('infra-stage');

  function renderInfraView() {
    const data = ns.INFRA_VIEW;
    if (!data) {
      infraStageEl.innerHTML = '';
      return;
    }

    const ctrl = data.controlBand;
    const grp = data.groupsBand;
    const hi = data.highlightsBand;

    const controlHtml = (ctrl.items || [])
      .map(
        (item) => `
          <div class="dk-card">
            <div class="dk-card-title">${ns.escapeHtml(item.title)}</div>
            <div class="dk-file">${ns.escapeHtml(item.file)}</div>
            <div class="dk-desc">${ns.escapeHtml(item.desc)}</div>
          </div>
        `
      )
      .join('');

    const groupsHtml = (grp.items || [])
      .map((net) => {
        const chips = (net.members || [])
          .map((id) => {
            const block = ns.getBlock(id);
            const label = block ? block.title : id;
            return `<button type="button" class="dk-chip" data-open-block="${ns.escapeHtml(id)}">${ns.escapeHtml(label)}</button>`;
          })
          .join('');

        return `
          <div class="dk-net" style="--net-color: ${net.color || '#475569'}">
            <div class="dk-net-head">
              <strong>${ns.escapeHtml(net.name)}</strong>
              <span>${ns.escapeHtml(net.role)}</span>
            </div>
            <div class="dk-chips">${chips}</div>
            ${net.storage ? `<div class="dk-vol">💾 ${ns.escapeHtml(net.storage)}</div>` : ''}
            <div class="dk-note">${ns.escapeHtml(net.note)}</div>
          </div>
        `;
      })
      .join('');

    const highlightsHtml = (hi.items || [])
      .map(
        (opt) => `
          <button type="button" class="dk-opt" data-open-block="${ns.escapeHtml(opt.blockId)}" data-open-tab="infra">
            <div class="dk-opt-top">
              <strong>${ns.escapeHtml(opt.name)}</strong>
              <span class="dk-size">${ns.escapeHtml(opt.metric)}</span>
            </div>
            <div class="dk-opt-tag">${ns.escapeHtml(opt.tag)}</div>
          </button>
        `
      )
      .join('');

    infraStageEl.innerHTML = `
      <section class="dk-band">
        <div class="dk-band-label">${ns.escapeHtml(ctrl.title)} <small>${ns.escapeHtml(ctrl.hint || '')}</small></div>
        <div class="dk-row" style="--cols: ${Math.max(1, (ctrl.items || []).length)}">${controlHtml}</div>
      </section>

      <section class="dk-band">
        <div class="dk-band-label">${ns.escapeHtml(grp.title)} <small>${ns.escapeHtml(grp.hint || '')}</small></div>
        <div class="dk-row stretch" style="--cols: ${Math.max(1, (grp.items || []).length)}">${groupsHtml}</div>
      </section>

      <section class="dk-band">
        <div class="dk-band-label">${ns.escapeHtml(hi.title)} <small>${ns.escapeHtml(hi.hint || '')}</small></div>
        <div class="dk-row" style="--cols: ${Math.max(1, (hi.items || []).length)}">${highlightsHtml}</div>
      </section>
    `;

    infraStageEl.querySelectorAll('[data-open-block]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = btn.dataset.openBlock;
        ns.state.drawerTab = btn.dataset.openTab || 'infra';
        ns.renderApp();
      });
    });
  }

  ns.renderInfraView = renderInfraView;
})(window.MapaArq);
