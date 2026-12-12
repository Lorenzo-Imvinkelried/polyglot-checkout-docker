window.MapaArq = window.MapaArq || {};

/**
 * Renderiza el Nivel 1 en una grilla fija 4x3 (0 scroll, 0 zoom) y dibuja
 * las 9 flechas en SVG sobre los huecos libres sin ningún cruce.
 */
(function (ns) {
  const canvasEl = document.getElementById('diagram-canvas');
  const gridEl = document.getElementById('diagram-grid');
  const svgEl = document.getElementById('diagram-arrows');

  const cardEls = new Map();

  function buildRoundedPath(points, radius = 12) {
    if (points.length < 2) return '';
    if (points.length === 2) {
      return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
    }

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length - 1; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];

      const d1 = Math.hypot(curr.x - prev.x, curr.y - prev.y);
      const d2 = Math.hypot(next.x - curr.x, next.y - curr.y);
      const r = Math.min(radius, d1 / 2, d2 / 2);

      if (r < 1) {
        d += ` L ${curr.x} ${curr.y}`;
        continue;
      }

      const bx = curr.x - ((curr.x - prev.x) / d1) * r;
      const by = curr.y - ((curr.y - prev.y) / d1) * r;
      const ax = curr.x + ((next.x - curr.x) / d2) * r;
      const ay = curr.y + ((next.y - curr.y) / d2) * r;

      d += ` L ${bx} ${by} Q ${curr.x} ${curr.y} ${ax} ${ay}`;
    }

    const last = points[points.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
  }

  function getActiveHighlightSets() {
    const { tourIndex, selectedId, hoveredId } = ns.state;

    if (tourIndex >= 0) {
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
    ns.SERVICE_EDGES.forEach((e) => {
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

    const hl = getActiveHighlightSets();

    ns.SERVICES.forEach((svc) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `svc-card kind-${svc.kind}`;
      el.style.gridColumn = String(svc.col);
      el.style.gridRow = String(svc.row);
      el.style.setProperty('--svc-color', svc.color);

      if (ns.state.selectedId === svc.id) el.classList.add('selected');
      if (hl.mode === 'tour' && hl.nodes.has(svc.id)) el.classList.add('tour-active');
      if (hl.nodes && !hl.nodes.has(svc.id)) el.classList.add('dimmed');

      const fileCount = svc.appFiles.length;
      el.innerHTML = `
        <div class="svc-top">
          <span class="svc-badge">${ns.escapeHtml(svc.badge)}</span>
          <span class="svc-files">${fileCount} ${fileCount === 1 ? 'pieza' : 'archivos'}</span>
        </div>
        <div class="svc-title">${ns.escapeHtml(svc.title)}</div>
        <div class="svc-summary">${ns.escapeHtml(svc.summary)}</div>
        <div class="svc-foot">${ns.escapeHtml(svc.portNote)}</div>
      `;

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        ns.state.selectedId = ns.state.selectedId === svc.id ? null : svc.id;
        ns.renderApp();
      });

      el.addEventListener('mouseenter', () => {
        if (!ns.state.selectedId && ns.state.tourIndex < 0 && ns.state.hoveredId !== svc.id) {
          ns.state.hoveredId = svc.id;
          updateFocusStyles();
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!ns.state.selectedId && ns.state.tourIndex < 0 && ns.state.hoveredId === svc.id) {
          ns.state.hoveredId = null;
          updateFocusStyles();
        }
      });

      gridEl.appendChild(el);
      cardEls.set(svc.id, el);
    });
  }

  function relRect(el, containerRect) {
    const r = el.getBoundingClientRect();
    return {
      left: r.left - containerRect.left,
      right: r.right - containerRect.left,
      top: r.top - containerRect.top,
      bottom: r.bottom - containerRect.top,
      w: r.width,
      h: r.height,
      cx: r.left - containerRect.left + r.width / 2,
      cy: r.top - containerRect.top + r.height / 2
    };
  }

  function renderArrows() {
    const containerRect = canvasEl.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    svgEl.setAttribute('width', String(containerRect.width));
    svgEl.setAttribute('height', String(containerRect.height));

    const defs = svgEl.querySelector('defs').outerHTML;
    svgEl.innerHTML = defs;

    const hl = getActiveHighlightSets();
    const svgNs = 'http://www.w3.org/2000/svg';

    const sorted = [...ns.SERVICE_EDGES].sort((a, b) => {
      const aAct = hl.edges && hl.edges.has(a.id) ? 1 : 0;
      const bAct = hl.edges && hl.edges.has(b.id) ? 1 : 0;
      return aAct - bAct;
    });

    sorted.forEach((edge) => {
      const fromEl = cardEls.get(edge.from);
      const toEl = cardEls.get(edge.to);
      if (!fromEl || !toEl) return;

      const r1 = relRect(fromEl, containerRect);
      const r2 = relRect(toEl, containerRect);

      let points = [];
      let labelPos = { x: 0, y: 0 };

      if (edge.route === 'h') {
        points = [
          { x: r1.right + 2, y: r1.cy },
          { x: r2.left - 4, y: r2.cy }
        ];
        labelPos = { x: (r1.right + r2.left) / 2, y: r1.cy - 14 };
      } else if (edge.route === 'h-left') {
        points = [
          { x: r1.left - 2, y: r1.cy },
          { x: r2.right + 4, y: r2.cy }
        ];
        labelPos = { x: (r1.left + r2.right) / 2, y: r1.cy - 14 };
      } else if (edge.route === 'v') {
        points = [
          { x: r1.cx, y: r1.bottom + 2 },
          { x: r2.cx, y: r2.top - 4 }
        ];
        labelPos = { x: r1.cx, y: (r1.bottom + r2.top) / 2 };
      } else if (edge.route === 'right-then-down') {
        points = [
          { x: r1.right + 2, y: r1.cy },
          { x: r2.cx, y: r1.cy },
          { x: r2.cx, y: r2.top - 4 }
        ];
        labelPos = { x: (r1.right + r2.cx) / 2, y: r1.cy };
      } else if (edge.route === 'bottom-left-elbow') {
        const exitX = r1.left + r1.w * 0.2;
        const midY = (r1.bottom + r2.top) / 2;
        points = [
          { x: exitX, y: r1.bottom + 2 },
          { x: exitX, y: midY },
          { x: r2.cx, y: midY },
          { x: r2.cx, y: r2.top - 4 }
        ];
        labelPos = { x: (exitX + r2.cx) / 2, y: midY };
      }

      const isTour = hl.mode === 'tour' && hl.edges.has(edge.id);
      const isOut = hl.mode === 'focus' && edge.from === hl.focusId;
      const isIn = hl.mode === 'focus' && edge.to === hl.focusId;
      const isDimmed = Boolean(hl.edges && !hl.edges.has(edge.id));

      const group = document.createElementNS(svgNs, 'g');
      group.setAttribute(
        'class',
        'arrow-group' +
          (isDimmed ? ' dimmed' : '') +
          (isTour ? ' active-tour' : '') +
          (isOut ? ' active-out' : '') +
          (isIn ? ' active-in' : '')
      );

      const path = document.createElementNS(svgNs, 'path');
      path.setAttribute('d', buildRoundedPath(points, 12));
      path.setAttribute('class', 'arrow-path');
      path.setAttribute(
        'marker-end',
        isTour
          ? 'url(#arrow-tour)'
          : isOut
            ? 'url(#arrow-out)'
            : isIn
              ? 'url(#arrow-in)'
              : 'url(#arrow-default)'
      );
      group.appendChild(path);

      const labelW = Math.max(92, edge.label.length * 6.4 + 18);
      const rect = document.createElementNS(svgNs, 'rect');
      rect.setAttribute('x', labelPos.x - labelW / 2);
      rect.setAttribute('y', labelPos.y - 11);
      rect.setAttribute('width', labelW);
      rect.setAttribute('height', 22);
      rect.setAttribute('class', 'arrow-label-bg');
      group.appendChild(rect);

      const text = document.createElementNS(svgNs, 'text');
      text.setAttribute('x', labelPos.x);
      text.setAttribute('y', labelPos.y + 0.5);
      text.setAttribute('class', 'arrow-label-text');
      text.textContent = edge.label;
      group.appendChild(text);

      svgEl.appendChild(group);
    });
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
