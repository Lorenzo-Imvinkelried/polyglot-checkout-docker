window.MapaArq = window.MapaArq || {};

(function (ns) {
  const world = document.getElementById('world');
  const columnsLayer = document.getElementById('columns-layer');
  const nodesLayer = document.getElementById('nodes-layer');
  const edgesLayer = document.getElementById('edges-layer');
  const historyDrawerEl = document.getElementById('history-drawer');
  const historyLegendEl = document.getElementById('history-legend');
  const stepPillsEl = document.getElementById('step-pills');
  const stepBannerEl = document.getElementById('step-banner');
  const inspectorEl = document.getElementById('inspector');
  const prevBtn = document.getElementById('step-prev');
  const nextBtn = document.getElementById('step-next');
  const modeAppBtn = document.getElementById('mode-app');
  const modeAllBtn = document.getElementById('mode-all');
  const historyBtn = document.getElementById('toggle-history');

  let currentLayout = null;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyTransform() {
    const { panX, panY, scale } = ns.state;
    world.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }

  function activeFocusId() {
    return ns.state.selectedId || ns.state.hoveredId;
  }

  function renderToolbar(visibleNodes) {
    const { currentStep, viewMode, historyMode } = ns.state;

    modeAppBtn.classList.toggle('active', viewMode === 'app');
    modeAllBtn.classList.toggle('active', viewMode === 'all');
    historyBtn.classList.toggle('active', historyMode);
    historyBtn.setAttribute('aria-pressed', String(historyMode));

    historyDrawerEl.classList.toggle('hidden', !historyMode);
    historyLegendEl.classList.toggle('hidden', !historyMode);

    if (!historyMode) return;

    const stepDef = ns.getStepDef(currentStep);
    const createdCount = stepDef.created.length;
    const editedCount = Object.keys(stepDef.edited || {}).length;

    stepPillsEl.innerHTML = '';
    ns.STEPS.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.step = String(s.step);
      btn.textContent = s.shortTitle;
      if (s.step === currentStep) btn.classList.add('active');
      stepPillsEl.appendChild(btn);
    });

    prevBtn.disabled = currentStep <= ns.STEPS[0].step;
    nextBtn.disabled = currentStep >= ns.STEPS[ns.STEPS.length - 1].step;

    stepBannerEl.innerHTML = `
      <div>
        <strong>${escapeHtml(stepDef.title)}</strong>
        <span class="step-banner-desc"> — ${escapeHtml(stepDef.description)}</span>
      </div>
      <div class="step-counts">
        <span class="count-pill count-created">+${createdCount} nuevos</span>
        <span class="count-pill count-edited">~${editedCount} editados</span>
        <span class="count-pill count-total">${visibleNodes.length} bloques</span>
      </div>
    `;
  }

  function renderColumns(columnBoxes) {
    columnsLayer.innerHTML = '';
    columnBoxes.forEach((box) => {
      const el = document.createElement('div');
      el.className = 'column-block';
      el.style.left = `${box.x}px`;
      el.style.top = `${box.y}px`;
      el.style.width = `${box.w}px`;
      el.style.height = `${box.h}px`;
      el.style.setProperty('--col-color', box.def.color);

      el.innerHTML = `
        <div class="column-header">
          <div class="column-title">${escapeHtml(box.def.title)}</div>
          <div class="column-subtitle">${escapeHtml(box.def.subtitle)}</div>
        </div>
      `;
      columnsLayer.appendChild(el);
    });
  }

  function renderNodes(nodeRects, visibleEdges) {
    nodesLayer.innerHTML = '';
    const { historyMode } = ns.state;
    const focusId = activeFocusId();

    const connected = new Set();
    if (focusId) {
      connected.add(focusId);
      visibleEdges.forEach((e) => {
        if (e.from === focusId) connected.add(e.to);
        if (e.to === focusId) connected.add(e.from);
      });
    }

    nodeRects.forEach((rect) => {
      const node = rect.node;
      const { status, changeNote } = ns.getNodeStatusInCurrentStep(node.id);
      const badgeLabel = status === 'created' ? 'Nuevo' : status === 'edited' ? 'Editado' : 'Previo';

      const el = document.createElement('div');
      el.className = `node status-${status}` +
        (ns.state.selectedId === node.id ? ' selected' : '') +
        (focusId && !connected.has(node.id) ? ' dimmed' : '');
      el.dataset.id = node.id;
      el.style.left = `${rect.x}px`;
      el.style.top = `${rect.y}px`;
      el.style.width = `${rect.w}px`;
      el.style.height = `${rect.h}px`;

      const metaRow = historyMode
        ? `<div class="node-meta">
             <span class="node-badge badge-${status}">${badgeLabel}</span>
             <span class="node-origin">Paso ${node.createdAtStep}</span>
           </div>`
        : '';

      el.innerHTML = `
        ${metaRow}
        <div class="node-title">${escapeHtml(node.title)}</div>
        <div class="node-file">${escapeHtml(node.file)}</div>
        <div class="node-comment">${escapeHtml(changeNote || node.comment)}</div>
      `;

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = ns.state.selectedId === node.id ? null : node.id;
        renderAll();
      });

      el.addEventListener('mouseenter', () => {
        if (!ns.state.selectedId && ns.state.hoveredId !== node.id) {
          ns.state.hoveredId = node.id;
          renderFocusOnly();
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!ns.state.selectedId && ns.state.hoveredId === node.id) {
          ns.state.hoveredId = null;
          renderFocusOnly();
        }
      });

      nodesLayer.appendChild(el);
    });
  }

  function renderEdges(routedEdges) {
    const defs = edgesLayer.querySelector('defs').outerHTML;
    edgesLayer.innerHTML = defs;

    const { currentStep, historyMode } = ns.state;
    const focusId = activeFocusId();
    const svgNs = 'http://www.w3.org/2000/svg';

    const sorted = [...routedEdges].sort((a, b) => {
      const aActive = focusId && (a.edge.from === focusId || a.edge.to === focusId) ? 1 : 0;
      const bActive = focusId && (b.edge.from === focusId || b.edge.to === focusId) ? 1 : 0;
      return aActive - bActive;
    });

    sorted.forEach(({ edge, points, labelPos }) => {
      const isOut = focusId && edge.from === focusId;
      const isIn = focusId && edge.to === focusId;
      const isDimmed = Boolean(focusId && !isOut && !isIn);
      const isNew = historyMode && !focusId && edge.addedAtStep === currentStep;

      const group = document.createElementNS(svgNs, 'g');
      group.setAttribute(
        'class',
        'edge-group' +
          (isDimmed ? ' dimmed' : '') +
          (isOut ? ' active-out' : '') +
          (isIn ? ' active-in' : '')
      );

      const path = document.createElementNS(svgNs, 'path');
      path.setAttribute('d', ns.buildRoundedOrthogonalPath(points, 10));
      path.setAttribute(
        'class',
        'edge-path' +
          (isNew ? ' edge-new' : '') +
          (isOut ? ' highlight-out' : '') +
          (isIn ? ' highlight-in' : '')
      );
      path.setAttribute(
        'marker-end',
        isOut
          ? 'url(#arrow-out)'
          : isIn
            ? 'url(#arrow-in)'
            : isNew
              ? 'url(#arrow-new)'
              : 'url(#arrow-default)'
      );
      group.appendChild(path);

      const labelWidth = Math.max(84, edge.label.length * 6.3 + 16);
      const rect = document.createElementNS(svgNs, 'rect');
      rect.setAttribute('x', labelPos.x - labelWidth / 2);
      rect.setAttribute('y', labelPos.y - 11);
      rect.setAttribute('width', labelWidth);
      rect.setAttribute('height', 22);
      rect.setAttribute('class', 'edge-label-bg');
      group.appendChild(rect);

      const text = document.createElementNS(svgNs, 'text');
      text.setAttribute('x', labelPos.x);
      text.setAttribute('y', labelPos.y + 0.5);
      text.setAttribute('class', 'edge-label-text');
      text.textContent = edge.label;
      group.appendChild(text);

      edgesLayer.appendChild(group);
    });
  }

  function renderInspector(visibleNodes, visibleEdges) {
    const selectedId = ns.state.selectedId;
    if (!selectedId) {
      inspectorEl.classList.add('hidden');
      return;
    }

    const byId = new Map(visibleNodes.map((n) => [n.id, n]));
    const node = byId.get(selectedId);
    if (!node) {
      inspectorEl.classList.add('hidden');
      return;
    }

    const { status, changeNote } = ns.getNodeStatusInCurrentStep(node.id);
    const incoming = visibleEdges.filter((e) => e.to === selectedId);
    const outgoing = visibleEdges.filter((e) => e.from === selectedId);

    const renderList = (edges, dir) => {
      if (edges.length === 0) {
        return '<li class="inspector-empty">Ninguno en esta vista.</li>';
      }
      return edges
        .map((e) => {
          const other = byId.get(dir === 'in' ? e.from : e.to);
          if (!other) return '';
          return `
            <li>
              <button type="button" class="inspector-jump" data-jump="${escapeHtml(other.id)}">
                <strong>${escapeHtml(other.title)}</strong>
                <span class="inspector-rel">${escapeHtml(e.label)}</span>
              </button>
            </li>
          `;
        })
        .join('');
    };

    inspectorEl.classList.remove('hidden');
    inspectorEl.innerHTML = `
      <div class="inspector-header">
        <div>
          <div class="inspector-title">${escapeHtml(node.title)}</div>
          <div class="inspector-file">${escapeHtml(node.file)}</div>
        </div>
        <button type="button" class="inspector-close" id="inspector-close" title="Cerrar">✕</button>
      </div>
      <p class="inspector-desc">${escapeHtml(node.comment)}</p>
      ${status === 'edited' && changeNote ? `<div class="inspector-edit">${escapeHtml(changeNote)}</div>` : ''}
      <div class="inspector-section">
        <div class="inspector-section-title in">Quién lo llama o usa (${incoming.length})</div>
        <ul class="inspector-list">${renderList(incoming, 'in')}</ul>
      </div>
      <div class="inspector-section">
        <div class="inspector-section-title out">A quién llama o conecta (${outgoing.length})</div>
        <ul class="inspector-list">${renderList(outgoing, 'out')}</ul>
      </div>
    `;

    const closeBtn = document.getElementById('inspector-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = null;
        renderAll();
      });
    }

    inspectorEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = btn.dataset.jump;
        renderAll();
      });
    });
  }

  function renderFocusOnly() {
    if (!currentLayout) return;
    const visibleEdges = ns.getVisibleEdges();
    renderNodes(currentLayout.nodeRects, visibleEdges);
    renderEdges(currentLayout.routedEdges);
  }

  function renderAll() {
    const visibleNodes = ns.getVisibleNodes();
    const visibleEdges = ns.getVisibleEdges();
    currentLayout = ns.computeLayout(visibleNodes, visibleEdges);

    const worldW = Math.max(1200, currentLayout.bounds.maxX + 120);
    const worldH = Math.max(900, currentLayout.bounds.maxY + 120);
    world.style.width = `${worldW}px`;
    world.style.height = `${worldH}px`;
    edgesLayer.setAttribute('width', String(worldW));
    edgesLayer.setAttribute('height', String(worldH));

    renderToolbar(visibleNodes);
    renderColumns(currentLayout.columnBoxes);
    renderNodes(currentLayout.nodeRects, visibleEdges);
    renderEdges(currentLayout.routedEdges);
    renderInspector(visibleNodes, visibleEdges);
  }

  function getLayoutBounds() {
    return currentLayout ? currentLayout.bounds : null;
  }

  ns.applyTransform = applyTransform;
  ns.renderAll = renderAll;
  ns.getLayoutBounds = getLayoutBounds;
})(window.MapaArq);
