window.MapaArq = window.MapaArq || {};

/**
 * Renderiza la vista secundaria en 4 pasos secuenciales con flechas (izquierda → derecha).
 */
(function (ns) {
  const infraStageEl = document.getElementById('infra-stage');

  function renderFlowStage(stage) {
    const cards = (stage.cards || [])
      .map(
        (c, idx) => `
          <div class="inf-card">
            <div class="inf-card-title">${ns.escapeHtml(c.title)}</div>
            <div class="inf-tag">${ns.escapeHtml(c.tag)}</div>
            <div class="inf-desc">${ns.escapeHtml(c.desc)}</div>
          </div>
          ${idx < stage.cards.length - 1 ? '<div class="inf-down-arrow">↓ pasa variables</div>' : ''}
        `
      )
      .join('');
    return `<div class="inf-body">${cards}</div>`;
  }

  function renderBuildsStage(stage) {
    const rows = (stage.items || [])
      .map(
        (it) => `
          <button type="button" class="inf-build-btn" data-open-block="${ns.escapeHtml(it.blockId)}" data-open-tab="infra">
            <div class="inf-build-top">
              <strong>${ns.escapeHtml(it.name)}</strong>
              <span class="inf-metric">${ns.escapeHtml(it.metric)}</span>
            </div>
            <div class="inf-build-desc">${ns.escapeHtml(it.desc)}</div>
          </button>
        `
      )
      .join('');
    return `
      <div class="inf-body">
        <p class="inf-intro">${ns.escapeHtml(stage.intro || '')}</p>
        <div class="inf-build-list">${rows}</div>
      </div>
    `;
  }

  function renderBootStage(stage) {
    const waitLabel = stage.waitText || 'espera estado listo';
    const tiers = (stage.tiers || [])
      .map((tier, idx) => {
        const chips = (tier.members || [])
          .map(
            (m) =>
              `<button type="button" class="inf-chip" data-open-block="${ns.escapeHtml(m.blockId)}" data-open-tab="infra">${ns.escapeHtml(m.label)}</button>`
          )
          .join('');
        return `
          <div class="inf-tier">
            <div class="inf-tier-title">${ns.escapeHtml(tier.label)}</div>
            <div class="inf-tier-hint">${ns.escapeHtml(tier.hint || '')}</div>
            <div class="inf-chips">${chips}</div>
          </div>
          ${idx < stage.tiers.length - 1 ? `<div class="inf-down-arrow">↓ ${ns.escapeHtml(waitLabel)}</div>` : ''}
        `;
      })
      .join('');
    return `<div class="inf-body">${tiers}</div>`;
  }

  function renderAccessStage(stage) {
    const zones = (stage.zones || [])
      .map((z) => {
        let content = '';
        if (z.items) {
          content = z.items
            .map(
              (it) =>
                `<button type="button" class="inf-link-btn" data-open-block="${ns.escapeHtml(it.blockId)}" data-open-tab="app">${ns.escapeHtml(it.text)}</button>`
            )
            .join('');
        } else if (z.list) {
          content = `<ul class="inf-lock-list">${z.list.map((li) => `<li>${ns.escapeHtml(li)}</li>`).join('')}</ul>`;
        } else {
          content = `<div class="inf-desc">${ns.escapeHtml(z.desc || '')}</div>`;
        }
        return `
          <div class="inf-zone zone-${ns.escapeHtml(z.tone || 'internal')}">
            <div class="inf-zone-title">${ns.escapeHtml(z.title)}</div>
            ${content}
          </div>
        `;
      })
      .join('');
    return `<div class="inf-body">${zones}</div>`;
  }

  function renderStageBody(stage) {
    if (stage.kind === 'flow') return renderFlowStage(stage);
    if (stage.kind === 'builds') return renderBuildsStage(stage);
    if (stage.kind === 'boot') return renderBootStage(stage);
    return renderAccessStage(stage);
  }

  function renderInfraView() {
    const data = ns.INFRA_VIEW;
    if (!data || !Array.isArray(data.stages)) {
      infraStageEl.innerHTML = '';
      return;
    }

    const columnsHtml = data.stages
      .map(
        (stage, idx) => `
          <section class="inf-col" style="--st-color: ${stage.color || '#475569'}">
            <div class="inf-col-head">
              <span class="inf-step-num">${ns.escapeHtml(stage.step)}</span>
              <h2>${ns.escapeHtml(stage.title)}</h2>
            </div>
            ${renderStageBody(stage)}
            ${stage.note ? `<div class="inf-note">${ns.escapeHtml(stage.note)}</div>` : ''}
          </section>
          ${idx < data.stages.length - 1 ? '<div class="inf-step-arrow" aria-hidden="true">→</div>' : ''}
        `
      )
      .join('');

    infraStageEl.innerHTML = `
      ${data.banner ? `<div class="inf-banner">${ns.escapeHtml(data.banner)}</div>` : ''}
      <div class="inf-pipeline">${columnsHtml}</div>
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
