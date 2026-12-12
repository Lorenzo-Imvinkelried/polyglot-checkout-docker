window.MapaArq = window.MapaArq || {};

/**
 * Vista de 1 sola pantalla: "Cómo lo arma Docker" (sin scroll).
 * Muestra el armado (control), las 4 redes privadas con volúmenes y las recetas optimizadas.
 */
(function (ns) {
  const dockerStageEl = document.getElementById('docker-stage');

  function renderDockerView() {
    const data = ns.DOCKER_VIEW;

    const controlHtml = data.controlFiles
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

    const networksHtml = data.networks
      .map((net) => {
        const chips = net.members
          .map((id) => {
            const svc = ns.getService(id);
            const label = svc ? svc.title : id;
            return `<button type="button" class="dk-chip" data-open-service="${ns.escapeHtml(id)}">${ns.escapeHtml(label)}</button>`;
          })
          .join('');

        return `
          <div class="dk-net" style="--net-color: ${net.color}">
            <div class="dk-net-head">
              <strong>${ns.escapeHtml(net.name)}</strong>
              <span>${ns.escapeHtml(net.role)}</span>
            </div>
            <div class="dk-chips">${chips}</div>
            ${net.volume ? `<div class="dk-vol">💾 ${ns.escapeHtml(net.volume)}</div>` : ''}
            <div class="dk-note">${ns.escapeHtml(net.note)}</div>
          </div>
        `;
      })
      .join('');

    const optHtml = data.optimizations
      .map(
        (opt) => `
          <button type="button" class="dk-opt" data-open-service="${ns.escapeHtml(opt.serviceId)}" data-open-tab="docker">
            <div class="dk-opt-top">
              <strong>${ns.escapeHtml(opt.name)}</strong>
              <span class="dk-size">${ns.escapeHtml(opt.size)}</span>
            </div>
            <div class="dk-opt-tag">${ns.escapeHtml(opt.tag)}</div>
          </button>
        `
      )
      .join('');

    dockerStageEl.innerHTML = `
      <section class="dk-band">
        <div class="dk-band-label">1. Armado y encendido <small>(solo actúa al correr docker compose up · ningún pedido de usuario pasa por acá)</small></div>
        <div class="dk-row-3">${controlHtml}</div>
      </section>

      <section class="dk-band">
        <div class="dk-band-label">2. Aislamiento en 4 redes privadas + 2 discos persistentes <small>(tocá cualquier caja para ver sus archivos)</small></div>
        <div class="dk-row-4">${networksHtml}</div>
      </section>

      <section class="dk-band">
        <div class="dk-band-label">3. Imágenes optimizadas <small>(tocá cualquiera para inspeccionar su Dockerfile y .dockerignore)</small></div>
        <div class="dk-row-5">${optHtml}</div>
      </section>
    `;

    dockerStageEl.querySelectorAll('[data-open-service]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = btn.dataset.openService;
        ns.state.drawerTab = btn.dataset.openTab || 'docker';
        ns.renderApp();
      });
    });
  }

  ns.renderDockerView = renderDockerView;
})(window.MapaArq);
