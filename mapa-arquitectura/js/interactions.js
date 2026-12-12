window.MapaArq = window.MapaArq || {};

(function (ns) {
  const viewport = document.getElementById('viewport');
  const world = document.getElementById('world');

  function fitView() {
    const nodes = ns.getVisibleNodes();
    if (nodes.length === 0) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    nodes.forEach((n) => {
      const r = ns.getNodeRect(n);
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    });

    const toolbar = document.querySelector('.toolbar');
    const padTop = (toolbar ? toolbar.offsetHeight : 120) + 28;
    const padBottom = 78;
    const padX = 56;

    const availW = Math.max(200, window.innerWidth - padX * 2);
    const availH = Math.max(200, window.innerHeight - padTop - padBottom);
    const contentW = Math.max(1, maxX - minX);
    const contentH = Math.max(1, maxY - minY);

    ns.state.scale = Math.max(0.32, Math.min(1.02, Math.min(availW / contentW, availH / contentH)));
    ns.state.panX = padX + (availW - contentW * ns.state.scale) / 2 - minX * ns.state.scale;
    ns.state.panY = padTop + (availH - contentH * ns.state.scale) / 2 - minY * ns.state.scale;
    ns.applyTransform();
  }

  function initInteractions() {
    window.addEventListener('mousemove', (event) => {
      if (ns.state.draggingNode) {
        const rect = world.getBoundingClientRect();
        const worldX = (event.clientX - rect.left) / ns.state.scale;
        const worldY = (event.clientY - rect.top) / ns.state.scale;
        ns.state.draggingNode.x = Math.round(worldX - ns.state.dragOffsetX);
        ns.state.draggingNode.y = Math.round(worldY - ns.state.dragOffsetY);
        ns.state.dragMoved = true;

        const el = ns.nodeElements.get(ns.state.draggingNode.id);
        if (el) {
          el.style.left = `${ns.state.draggingNode.x}px`;
          el.style.top = `${ns.state.draggingNode.y}px`;
        }
        ns.renderEdges();
      } else if (ns.state.panning) {
        ns.state.panX = event.clientX - ns.state.panStartX;
        ns.state.panY = event.clientY - ns.state.panStartY;
        ns.applyTransform();
      }
    });

    window.addEventListener('mouseup', () => {
      ns.state.draggingNode = null;
      ns.state.panning = false;
      viewport.classList.remove('panning');
    });

    viewport.addEventListener('mousedown', (event) => {
      ns.state.panning = true;
      ns.state.panStartX = event.clientX - ns.state.panX;
      ns.state.panStartY = event.clientY - ns.state.panY;
      viewport.classList.add('panning');
    });

    viewport.addEventListener('click', () => {
      if (ns.state.selectedId) {
        ns.state.selectedId = null;
        ns.renderAll();
      }
    });

    viewport.addEventListener('wheel', (event) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.1 : 0.9;
      const newScale = Math.max(0.3, Math.min(1.6, ns.state.scale * factor));
      const mx = event.clientX;
      const my = event.clientY;
      ns.state.panX = mx - ((mx - ns.state.panX) / ns.state.scale) * newScale;
      ns.state.panY = my - ((my - ns.state.panY) / ns.state.scale) * newScale;
      ns.state.scale = newScale;
      ns.applyTransform();
    }, { passive: false });
  }

  ns.fitView = fitView;
  ns.initInteractions = initInteractions;
})(window.MapaArq);
