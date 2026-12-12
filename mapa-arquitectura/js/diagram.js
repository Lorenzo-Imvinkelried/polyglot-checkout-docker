window.MapaArq = window.MapaArq || {};

/**
 * Renderiza los bloques de Nivel 1 sobre la grilla fija definida en META.gridCols x META.gridRows.
 */
(function (ns) {
  const canvasEl = document.getElementById('diagram-canvas');
  const gridEl = document.getElementById('diagram-grid');
  const svgEl = document.getElementById('diagram-arrows');

  const cardEls = new Map();

  function getActiveHighlightSets() {
    const { tourIndex, selectedId, hoveredId } = ns.state;

    if (tourIndex >= 0 && ns.TOUR && ns.TOUR[tourIndex]) {
      const step = ns.TOUR[tourIndex];
      return {
        mode: 'tour',
        nodes: new Set(step.nodes),
        edges: new Set(step.edges),
        focusId: null
      };
    }

    const focusId = selectedId || hoveredId;
    if (!focusId) {
      return { mode: 'none', nodes: null, edges: null, focusId: null };
    }

    const nodes = new Set([focusId]);
    const edges = new Set();
    (ns.CONNECTIONS || []).forEach((e) => {
      if (e.from === focusId || e.to === focusId) {
        edges.add(e.id);
        nodes.add(e.from);
        nodes.add(e.to);
      }
    });
    return { mode: 'focus', nodes, edges, focusId };
  }

  function renderCards() {
    gridEl.innerHTML = '';
    cardEls.clear();

    const meta = ns.META || {};
    gridEl.style.setProperty('--grid-cols', String(meta.gridCols || 4));
    gridEl.style.setProperty('--grid-rows', String(meta.gridRows || 3));

    const hl = getActiveHighlightSets();

    (ns.BLOCKS || []).forEach((block) => {
      const files = ns.getBlockFiles(block.id);
      const count = files.app.length;

      const el = document.createElement('button');
      el.type = 'button';
      el.className = `svc-card kind-${block.kind || 'app'}`;
      el.style.gridColumn = String(block.col);
      el.style.gridRow = String(block.row);
      el.style.setProperty('--svc-color', block.color || '#475569');

      if (ns.state.selectedId === block.id) el.classList.add('selected');
      if (hl.mode === 'tour' && hl.nodes.has(block.id)) el.classList.add('tour-active');
      if (hl.nodes && !hl.nodes.has(block.id)) el.classList.add('dimmed');

      el.innerHTML = `
        <div class="svc-top">
          <span class="svc-badge">${ns.escapeHtml(block.badge)}</span>
          <span class="svc-files">${count} ${count === 1 ? 'pieza' : 'archivos'}</span>
        </div>
        <div class="svc-title">${ns.escapeHtml(block.title)}</div>
        <div class="svc-summary">${ns.escapeHtml(block.summary)}</div>
        <div class="svc-foot">${ns.escapeHtml(block.foot)}</div>
      `;

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = ns.state.selectedId === block.id ? null : block.id;
        ns.renderApp();
      });

      el.addEventListener('mouseenter', () => {
        if (!ns.state.selectedId && ns.state.tourIndex < 0 && ns.state.hoveredId !== block.id) {
          ns.state.hoveredId = block.id;
          updateFocusStyles();
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!ns.state.selectedId && ns.state.tourIndex < 0 && ns.state.hoveredId === block.id) {
          ns.state.hoveredId = null;
          updateFocusStyles();
        }
      });

      gridEl.appendChild(el);
      cardEls.set(block.id, el);
    });
  }

  function renderArrows() {
    ns.drawArrows(canvasEl, svgEl, cardEls, getActiveHighlightSets());
  }

  function updateFocusStyles() {
    const hl = getActiveHighlightSets();
    cardEls.forEach((el, id) => {
      el.classList.toggle('selected', ns.state.selectedId === id);
      el.classList.toggle('tour-active', hl.mode === 'tour' && hl.nodes.has(id));
      el.classList.toggle('dimmed', Boolean(hl.nodes && !hl.nodes.has(id)));
    });
    renderArrows();
  }

  function renderLiveDiagram() {
    renderCards();
    requestAnimationFrame(renderArrows);
  }

  ns.renderLiveDiagram = renderLiveDiagram;
  ns.renderArrows = renderArrows;
})(window.MapaArq);
