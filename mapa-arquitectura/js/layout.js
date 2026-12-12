window.MapaArq = window.MapaArq || {};

/**
 * Calcula posiciones fijas en grilla por columnas/bloques y enruta cada flecha
 * estrictamente por los pasillos verticales y corredores superior/inferior
 * para que NINGUNA flecha pase por debajo de una caja.
 */
(function (ns) {
  const METRICS = {
    cardW: 252,
    cardH: 136,
    colPadX: 16,
    colHeaderH: 58,
    colPadBottom: 18,
    rowGap: 54,
    colGap: 168,
    marginX: 80,
    topHighwayBase: 190,
    highwayLaneGap: 26,
    gutterLaneGap: 14
  };

  function computeLayout(visibleNodes, visibleEdges) {
    const activeColumns = [];
    const colMap = new Map();

    ns.COLUMNS.forEach((colDef) => {
      const colNodes = visibleNodes
        .filter((n) => n.col === colDef.id)
        .sort((a, b) => a.row - b.row);

      if (colNodes.length > 0) {
        activeColumns.push({ def: colDef, nodes: colNodes });
      }
    });

    const colBoxW = METRICS.cardW + METRICS.colPadX * 2;
    const colStride = colBoxW + METRICS.colGap;
    const colTopY = METRICS.topHighwayBase;

    const nodeRects = new Map();
    const columnBoxes = [];
    let maxColBottom = colTopY + METRICS.colHeaderH + METRICS.cardH + METRICS.colPadBottom;

    activeColumns.forEach((entry, colIdx) => {
      const boxX = METRICS.marginX + colIdx * colStride;
      const cardsHeight =
        entry.nodes.length * METRICS.cardH +
        Math.max(0, entry.nodes.length - 1) * METRICS.rowGap;
      const boxH = METRICS.colHeaderH + cardsHeight + METRICS.colPadBottom;

      const colInfo = {
        id: entry.def.id,
        colIdx,
        def: entry.def,
        x: boxX,
        y: colTopY,
        w: colBoxW,
        h: boxH
      };
      columnBoxes.push(colInfo);
      colMap.set(entry.def.id, colInfo);
      maxColBottom = Math.max(maxColBottom, colTopY + boxH);

      entry.nodes.forEach((node, rowIdx) => {
        const x = boxX + METRICS.colPadX;
        const y = colTopY + METRICS.colHeaderH + rowIdx * (METRICS.cardH + METRICS.rowGap);
        nodeRects.set(node.id, {
          node,
          colIdx,
          rowIdx,
          x,
          y,
          w: METRICS.cardW,
          h: METRICS.cardH,
          cx: x + METRICS.cardW / 2,
          cy: y + METRICS.cardH / 2
        });
      });
    });

    // Contadores de carriles para separar flechas que comparten pasillo o autopista
    let topHighwayCount = 0;
    let bottomHighwayCount = 0;
    const gutterUsage = new Map();
    const portUsage = new Map();

    function nextGutterLane(gutterKey) {
      const count = gutterUsage.get(gutterKey) || 0;
      gutterUsage.set(gutterKey, count + 1);
      return count;
    }

    function nextPortOffset(nodeId, side) {
      const key = `${nodeId}:${side}`;
      const count = portUsage.get(key) || 0;
      portUsage.set(key, count + 1);
      // Desplazamiento simétrico: 0, -18, +18, -36, +36
      if (count === 0) return 0;
      const magnitude = Math.ceil(count / 2) * 18;
      return count % 2 === 1 ? -magnitude : magnitude;
    }

    function gutterCenterX(leftColIdx) {
      const leftBox = columnBoxes[leftColIdx];
      return leftBox.x + leftBox.w + METRICS.colGap / 2;
    }

    const routedEdges = [];

    visibleEdges.forEach((edge) => {
      const r1 = nodeRects.get(edge.from);
      const r2 = nodeRects.get(edge.to);
      if (!r1 || !r2) return;

      const colDiff = r2.colIdx - r1.colIdx;
      const rowDiff = r2.rowIdx - r1.rowIdx;
      let points = [];
      let labelPos = { x: 0, y: 0 };

      // Caso 1: Misma columna, filas vecinas (directo por el espacio libre de 54px)
      if (colDiff === 0 && Math.abs(rowDiff) === 1) {
        const goingDown = rowDiff > 0;
        const offsetX = nextPortOffset(edge.from, goingDown ? 'bottom' : 'top');
        const startX = r1.cx + offsetX;
        const startY = goingDown ? r1.y + r1.h : r1.y;
        const endY = goingDown ? r2.y : r2.y + r2.h;

        points = [
          { x: startX, y: startY },
          { x: startX, y: endY }
        ];
        labelPos = { x: startX, y: (startY + endY) / 2 };
      }
      // Caso 2: Misma columna, salta cajas -> sale al pasillo derecho libre
      else if (colDiff === 0) {
        const lane = nextGutterLane(`same:${r1.colIdx}`);
        const colBox = columnBoxes[r1.colIdx];
        const channelX = colBox.x + colBox.w + 26 + lane * METRICS.gutterLaneGap;
        const y1 = r1.cy + nextPortOffset(edge.from, 'right');
        const y2 = r2.cy + nextPortOffset(edge.to, 'right');

        points = [
          { x: r1.x + r1.w, y: y1 },
          { x: channelX, y: y1 },
          { x: channelX, y: y2 },
          { x: r2.x + r2.w, y: y2 }
        ];
        labelPos = { x: channelX, y: (y1 + y2) / 2 };
      }
      // Caso 3: Columnas vecinas -> cruza por el pasillo intermedio de 168px
      else if (Math.abs(colDiff) === 1) {
        const goingRight = colDiff > 0;
        const leftCol = goingRight ? r1.colIdx : r2.colIdx;
        const lane = nextGutterLane(`adj:${leftCol}`);
        const laneShift = (lane % 2 === 0 ? 1 : -1) * Math.ceil(lane / 2) * METRICS.gutterLaneGap;
        const midX = gutterCenterX(leftCol) + laneShift;

        const startX = goingRight ? r1.x + r1.w : r1.x;
        const endX = goingRight ? r2.x : r2.x + r2.w;
        const y1 = r1.cy + nextPortOffset(edge.from, goingRight ? 'right' : 'left');
        const y2 = r2.cy + nextPortOffset(edge.to, goingRight ? 'left' : 'right');

        points = [
          { x: startX, y: y1 },
          { x: midX, y: y1 },
          { x: midX, y: y2 },
          { x: endX, y: y2 }
        ];
        labelPos = { x: midX, y: (y1 + y2) / 2 };
      }
      // Caso 4: Salta 1 o más columnas -> usa autopista superior o inferior libre
      else {
        const goingRight = colDiff > 0;
        const useTop = r1.rowIdx <= 1 && r2.rowIdx <= 1;

        let highwayY;
        if (useTop) {
          highwayY = colTopY - 34 - topHighwayCount * METRICS.highwayLaneGap;
          topHighwayCount += 1;
        } else {
          highwayY = maxColBottom + 36 + bottomHighwayCount * METRICS.highwayLaneGap;
          bottomHighwayCount += 1;
        }

        const exitColBox = columnBoxes[r1.colIdx];
        const enterColBox = columnBoxes[r2.colIdx];
        const exitLane = nextGutterLane(`hw-exit:${r1.colIdx}:${goingRight ? 'r' : 'l'}`);
        const enterLane = nextGutterLane(`hw-enter:${r2.colIdx}:${goingRight ? 'l' : 'r'}`);

        const startX = goingRight ? r1.x + r1.w : r1.x;
        const exitX = goingRight
          ? exitColBox.x + exitColBox.w + 22 + exitLane * 12
          : exitColBox.x - 22 - exitLane * 12;

        const endX = goingRight ? r2.x : r2.x + r2.w;
        const enterX = goingRight
          ? enterColBox.x - 22 - enterLane * 12
          : enterColBox.x + enterColBox.w + 22 + enterLane * 12;

        const y1 = r1.cy + nextPortOffset(edge.from, goingRight ? 'right' : 'left');
        const y2 = r2.cy + nextPortOffset(edge.to, goingRight ? 'left' : 'right');

        points = [
          { x: startX, y: y1 },
          { x: exitX, y: y1 },
          { x: exitX, y: highwayY },
          { x: enterX, y: highwayY },
          { x: enterX, y: y2 },
          { x: endX, y: y2 }
        ];
        labelPos = { x: (exitX + enterX) / 2, y: highwayY };
      }

      routedEdges.push({ edge, points, labelPos });
    });

    const minY = Math.min(colTopY - 40, colTopY - 44 - topHighwayCount * METRICS.highwayLaneGap);
    const maxY = Math.max(maxColBottom + 40, maxColBottom + 56 + bottomHighwayCount * METRICS.highwayLaneGap);
    const minX = columnBoxes.length > 0 ? columnBoxes[0].x - 60 : 0;
    const maxX =
      columnBoxes.length > 0
        ? columnBoxes[columnBoxes.length - 1].x + columnBoxes[columnBoxes.length - 1].w + 100
        : 900;

    return {
      columnBoxes,
      nodeRects,
      routedEdges,
      bounds: { minX, minY, maxX, maxY }
    };
  }

  /**
   * Convierte una polilínea ortogonal en un path SVG con esquinas redondeadas limpias.
   */
  function buildRoundedOrthogonalPath(points, radius = 10) {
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

      const pBeforeX = curr.x - ((curr.x - prev.x) / d1) * r;
      const pBeforeY = curr.y - ((curr.y - prev.y) / d1) * r;
      const pAfterX = curr.x + ((next.x - curr.x) / d2) * r;
      const pAfterY = curr.y + ((next.y - curr.y) / d2) * r;

      d += ` L ${pBeforeX} ${pBeforeY} Q ${curr.x} ${curr.y} ${pAfterX} ${pAfterY}`;
    }

    const last = points[points.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
  }

  ns.computeLayout = computeLayout;
  ns.buildRoundedOrthogonalPath = buildRoundedOrthogonalPath;
})(window.MapaArq);
