window.MapaArq = window.MapaArq || {};

(function (ns) {
  const world = document.getElementById('world');
  const nodesLayer = document.getElementById('nodes-layer');
  const edgesLayer = document.getElementById('edges-layer');
  const stepPillsEl = document.getElementById('step-pills');
  const stepBannerEl = document.getElementById('step-banner');
  const prevBtn = document.getElementById('step-prev');
  const nextBtn = document.getElementById('step-next');

  const nodeElements = new Map();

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

  function getNodeRect(node) {
    const el = nodeElements.get(node.id);
    const w = el ? el.offsetWidth : 246;
    const h = el ? el.offsetHeight : 112;
    return { x: node.x, y: node.y, w, h, cx: node.x + w / 2, cy: node.y + h / 2 };
  }

  function rectAnchor(rect, targetX, targetY) {
    const dx = targetX - rect.cx;
    const dy = targetY - rect.cy;
    if (dx === 0 && dy === 0) return { x: rect.cx, y: rect.cy };

    const halfW = rect.w / 2 + 4;
    const halfH = rect.h / 2 + 4;
    const scale = Math.max(Math.abs(dx) / halfW, Math.abs(dy) / halfH);

    return {
      x: rect.cx + dx / scale,
      y: rect.cy + dy / scale
    };
  }

  function renderStepBar() {
    const { currentStep } = ns.state;
    const stepDef = ns.getStepDef(currentStep);
    const visibleCount = ns.getVisibleNodes().length;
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
        <span class="count-pill count-created">+${createdCount} creados</span>
        <span class="count-pill count-edited">~${editedCount} editados</span>
        <span class="count-pill count-total">${visibleCount} archivos visibles</span>
      </div>
    `;
  }

  function renderNodes() {
    nodesLayer.innerHTML = '';
    nodeElements.clear();

    const { currentStep, selectedId } = ns.state;
    const visibleNodes = ns.getVisibleNodes();
    const visibleIds = new Set(visibleNodes.map((n) => n.id));

    const connected = new Set();
    if (selectedId) {
      connected.add(selectedId);
      ns.EDGES.forEach((e) => {
        if (e.addedAtStep <= currentStep && visibleIds.has(e.from) && visibleIds.has(e.to)) {
          if (e.from === selectedId) connected.add(e.to);
          if (e.to === selectedId) connected.add(e.from);
        }
      });
    }

    visibleNodes.forEach((node) => {
      const { status, changeNote } = ns.getNodeStatusInCurrentStep(node.id);
      const badgeLabel = status === 'created' ? 'Nuevo' : status === 'edited' ? 'Editado' : 'Previo';

      const el = document.createElement('div');
      el.className = `node status-${status}` +
        (selectedId === node.id ? ' selected' : '') +
        (selectedId && !connected.has(node.id) ? ' dimmed' : '');
      el.dataset.id = node.id;
      el.dataset.group = node.group;
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;

      el.innerHTML = `
        <div class="node-meta">
          <span class="node-badge badge-${status}">${badgeLabel}</span>
          <span class="node-origin">Paso ${node.createdAtStep}</span>
        </div>
        <div class="node-file">${escapeHtml(node.file)}</div>
        <div class="node-comment">${escapeHtml(node.comment)}</div>
        ${changeNote ? `<div class="node-change-note">${escapeHtml(changeNote)}</div>` : ''}
      `;

      el.addEventListener('mousedown', (event) => {
        event.stopPropagation();
        const rect = world.getBoundingClientRect();
        const worldX = (event.clientX - rect.left) / ns.state.scale;
        const worldY = (event.clientY - rect.top) / ns.state.scale;

        ns.state.draggingNode = node;
        ns.state.dragOffsetX = worldX - node.x;
        ns.state.dragOffsetY = worldY - node.y;
        ns.state.dragMoved = false;
      });

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        if (ns.state.dragMoved) return;
        ns.state.selectedId = ns.state.selectedId === node.id ? null : node.id;
        renderAll();
      });

      nodesLayer.appendChild(el);
      nodeElements.set(node.id, el);
    });
  }

  function renderEdges() {
    const defs = edgesLayer.querySelector('defs').outerHTML;
    edgesLayer.innerHTML = defs;

    const { currentStep, selectedId } = ns.state;
    const visibleNodes = ns.getVisibleNodes();
    const visibleIds = new Set(visibleNodes.map((n) => n.id));
    const nodeById = new Map(visibleNodes.map((n) => [n.id, n]));
    const svgNs = 'http://www.w3.org/2000/svg';

    ns.EDGES.forEach((edge) => {
      if (edge.addedAtStep > currentStep) return;
      if (!visibleIds.has(edge.from) || !visibleIds.has(edge.to)) return;

      const fromNode = nodeById.get(edge.from);
      const toNode = nodeById.get(edge.to);
      if (!fromNode || !toNode) return;

      const r1 = getNodeRect(fromNode);
      const r2 = getNodeRect(toNode);
      const p1 = rectAnchor(r1, r2.cx, r2.cy);
      const p2 = rectAnchor(r2, r1.cx, r1.cy);

      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.min(26, dist * 0.08);
      const ctrlX = midX - (dy / dist) * curve;
      const ctrlY = midY + (dx / dist) * curve;

      const labelX = 0.25 * p1.x + 0.5 * ctrlX + 0.25 * p2.x;
      const labelY = 0.25 * p1.y + 0.5 * ctrlY + 0.25 * p2.y;

      const isOut = selectedId && edge.from === selectedId;
      const isIn = selectedId && edge.to === selectedId;
      const isDimmed = selectedId && !isOut && !isIn;
      const isNew = !selectedId && edge.addedAtStep === currentStep;

      const group = document.createElementNS(svgNs, 'g');
      group.setAttribute('class', `edge-group${isDimmed ? ' dimmed' : ''}`);

      const path = document.createElementNS(svgNs, 'path');
      path.setAttribute('d', `M ${p1.x} ${p1.y} Q ${ctrlX} ${ctrlY} ${p2.x} ${p2.y}`);
      path.setAttribute(
        'class',
        'edge-path' +
          (isNew ? ' edge-new' : '') +
          (isOut ? ' highlight-out' : '') +
          (isIn ? ' highlight-in' : '') +
          (isDimmed ? ' dimmed' : '')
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

      const labelWidth = Math.max(72, edge.label.length * 6.5 + 14);
      const rect = document.createElementNS(svgNs, 'rect');
      rect.setAttribute('x', labelX - labelWidth / 2);
      rect.setAttribute('y', labelY - 10);
      rect.setAttribute('width', labelWidth);
      rect.setAttribute('height', 20);
      rect.setAttribute('class', 'edge-label-bg');
      group.appendChild(rect);

      const text = document.createElementNS(svgNs, 'text');
      text.setAttribute('x', labelX);
      text.setAttribute('y', labelY + 0.5);
      text.setAttribute('class', 'edge-label-text');
      text.textContent = edge.label;
      group.appendChild(text);

      edgesLayer.appendChild(group);
    });
  }

  function renderAll() {
    renderStepBar();
    renderNodes();
    renderEdges();
  }

  ns.nodeElements = nodeElements;
  ns.applyTransform = applyTransform;
  ns.getNodeRect = getNodeRect;
  ns.renderEdges = renderEdges;
  ns.renderAll = renderAll;
})(window.MapaArq);
