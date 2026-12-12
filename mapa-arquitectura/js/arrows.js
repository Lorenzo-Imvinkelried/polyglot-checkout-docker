window.MapaArq = window.MapaArq || {};

/**
 * Enrutador y dibujador de flechas SVG limpias sobre la grilla fija.
 * Soporta rutas explícitas y modo 'auto' para adaptarse a cualquier proyecto.
 */
(function (ns) {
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

  function inferRoute(fromBlock, toBlock) {
    if (!fromBlock || !toBlock) return 'h';
    const dc = toBlock.col - fromBlock.col;
    const dr = toBlock.row - fromBlock.row;
    if (dr === 0 && dc > 0) return 'h';
    if (dr === 0 && dc < 0) return 'h-left';
    if (dc === 0 && dr > 0) return 'v';
    if (dc === 0 && dr < 0) return 'v-up';
    if (dc > 0 && dr > 0) return dc > 1 ? 'right-then-down' : 'bottom-right-elbow';
    if (dc < 0 && dr > 0) return dc < -1 ? 'left-then-down' : 'bottom-left-elbow';
    return 'h';
  }

  function computeGeometry(route, r1, r2) {
    if (route === 'h') {
      return {
        points: [{ x: r1.right + 2, y: r1.cy }, { x: r2.left - 4, y: r2.cy }],
        labelPos: { x: (r1.right + r2.left) / 2, y: r1.cy - 14 }
      };
    }
    if (route === 'h-left') {
      return {
        points: [{ x: r1.left - 2, y: r1.cy }, { x: r2.right + 4, y: r2.cy }],
        labelPos: { x: (r1.left + r2.right) / 2, y: r1.cy - 14 }
      };
    }
    if (route === 'v') {
      return {
        points: [{ x: r1.cx, y: r1.bottom + 2 }, { x: r2.cx, y: r2.top - 4 }],
        labelPos: { x: r1.cx, y: (r1.bottom + r2.top) / 2 }
      };
    }
    if (route === 'v-up') {
      return {
        points: [{ x: r1.cx, y: r1.top - 2 }, { x: r2.cx, y: r2.bottom + 4 }],
        labelPos: { x: r1.cx, y: (r1.top + r2.bottom) / 2 }
      };
    }
    if (route === 'right-then-down') {
      return {
        points: [{ x: r1.right + 2, y: r1.cy }, { x: r2.cx, y: r1.cy }, { x: r2.cx, y: r2.top - 4 }],
        labelPos: { x: (r1.right + r2.cx) / 2, y: r1.cy }
      };
    }
    if (route === 'left-then-down') {
      return {
        points: [{ x: r1.left - 2, y: r1.cy }, { x: r2.cx, y: r1.cy }, { x: r2.cx, y: r2.top - 4 }],
        labelPos: { x: (r1.left + r2.cx) / 2, y: r1.cy }
      };
    }
    if (route === 'bottom-left-elbow' || route === 'bottom-right-elbow') {
      const exitX = route === 'bottom-left-elbow' ? r1.left + r1.w * 0.2 : r1.right - r1.w * 0.2;
      const midY = (r1.bottom + r2.top) / 2;
      return {
        points: [
          { x: exitX, y: r1.bottom + 2 },
          { x: exitX, y: midY },
          { x: r2.cx, y: midY },
          { x: r2.cx, y: r2.top - 4 }
        ],
        labelPos: { x: (exitX + r2.cx) / 2, y: midY }
      };
    }
    return computeGeometry('h', r1, r2);
  }

  function drawArrows(canvasEl, svgEl, cardEls, highlight) {
    const containerRect = canvasEl.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    svgEl.setAttribute('width', String(containerRect.width));
    svgEl.setAttribute('height', String(containerRect.height));

    const defs = svgEl.querySelector('defs').outerHTML;
    svgEl.innerHTML = defs;

    const svgNs = 'http://www.w3.org/2000/svg';
    const sorted = [...(ns.CONNECTIONS || [])].sort((a, b) => {
      const aAct = highlight.edges && highlight.edges.has(a.id) ? 1 : 0;
      const bAct = highlight.edges && highlight.edges.has(b.id) ? 1 : 0;
      return aAct - bAct;
    });

    sorted.forEach((edge) => {
      const fromEl = cardEls.get(edge.from);
      const toEl = cardEls.get(edge.to);
      if (!fromEl || !toEl) return;

      const r1 = relRect(fromEl, containerRect);
      const r2 = relRect(toEl, containerRect);
      const route = !edge.route || edge.route === 'auto'
        ? inferRoute(ns.getBlock(edge.from), ns.getBlock(edge.to))
        : edge.route;
      const { points, labelPos } = computeGeometry(route, r1, r2);

      const isTour = highlight.mode === 'tour' && highlight.edges.has(edge.id);
      const isOut = highlight.mode === 'focus' && edge.from === highlight.focusId;
      const isIn = highlight.mode === 'focus' && edge.to === highlight.focusId;
      const isDimmed = Boolean(highlight.edges && !highlight.edges.has(edge.id));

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
        isTour ? 'url(#arrow-tour)' : isOut ? 'url(#arrow-out)' : isIn ? 'url(#arrow-in)' : 'url(#arrow-default)'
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

  ns.drawArrows = drawArrows;
})(window.MapaArq);
