window.MapaArq = window.MapaArq || {};

(function (ns) {
  const viewport = document.getElementById('viewport');

  function fitView() {
    const bounds = ns.getLayoutBounds();
    if (!bounds) return;

    const toolbar = document.querySelector('.toolbar');
    const padTop = (toolbar ? toolbar.offsetHeight : 130) + 22;
    const padBottom = 68;
    const padX = 48;

    const availW = Math.max(240, window.innerWidth - padX * 2);
    const availH = Math.max(220, window.innerHeight - padTop - padBottom);
    const contentW = Math.max(1, bounds.maxX - bounds.minX);
    const contentH = Math.max(1, bounds.maxY - bounds.minY);

    ns.state.scale = Math.max(0.28, Math.min(1.0, Math.min(availW / contentW, availH / contentH)));
    ns.state.panX = padX + (availW - contentW * ns.state.scale) / 2 - bounds.minX * ns.state.scale;
    ns.state.panY = padTop + (availH - contentH * ns.state.scale) / 2 - bounds.minY * ns.state.scale;
    ns.applyTransform();
  }

  function initInteractions() {
    window.addEventListener('mousemove', (event) => {
      if (!ns.state.panning) return;
      ns.state.panX = event.clientX - ns.state.panStartX;
      ns.state.panY = event.clientY - ns.state.panStartY;
      ns.applyTransform();
    });

    window.addEventListener('mouseup', () => {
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
      const newScale = Math.max(0.25, Math.min(1.6, ns.state.scale * factor));
      const mx = event.clientX;
      const my = event.clientY;
      ns.state.panX = mx - ((mx - ns.state.panX) / ns.state.scale) * newScale;
      ns.state.panY = my - ((my - ns.state.panY) / ns.state.scale) * newScale;
      ns.state.scale = newScale;
      ns.applyTransform();
    }, { passive: false });

    window.addEventListener('resize', fitView);
  }

  ns.fitView = fitView;
  ns.initInteractions = initInteractions;
})(window.MapaArq);
