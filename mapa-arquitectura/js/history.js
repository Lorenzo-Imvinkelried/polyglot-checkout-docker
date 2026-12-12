window.MapaArq = window.MapaArq || {};

/**
 * Modal limpio y opcional con los 15 pasos de construcción (verde = nuevo, naranja = editado).
 */
(function (ns) {
  const modalEl = document.getElementById('history-modal');
  const bodyEl = document.getElementById('history-body');
  const toggleBtn = document.getElementById('toggle-history');

  function renderHistory() {
    const open = ns.state.historyOpen;
    toggleBtn.classList.toggle('active', open);
    modalEl.classList.toggle('hidden', !open);
    if (!open) return;

    bodyEl.innerHTML = ns.HISTORY.map((item) => {
      const createdPills = item.created
        .map((f) => `<span class="hist-pill created">+ ${ns.escapeHtml(f)}</span>`)
        .join('');
      const editedPills = item.edited
        .map((f) => `<span class="hist-pill edited">~ ${ns.escapeHtml(f)}</span>`)
        .join('');

      return `
        <div class="hist-item">
          <div class="hist-head">
            <span class="hist-stage">${ns.escapeHtml(item.stage)} · Paso ${item.step}</span>
            <strong>${ns.escapeHtml(item.title)}</strong>
          </div>
          <div class="hist-pills">${createdPills}${editedPills}</div>
        </div>
      `;
    }).join('');
  }

  ns.renderHistory = renderHistory;
})(window.MapaArq);
