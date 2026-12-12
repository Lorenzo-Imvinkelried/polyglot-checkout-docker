window.MapaArq = window.MapaArq || {};

(function (ns) {
  function goToStep(stepNumber) {
    const minStep = ns.STEPS[0].step;
    const maxStep = ns.STEPS[ns.STEPS.length - 1].step;
    const clamped = Math.max(minStep, Math.min(maxStep, stepNumber));
    if (clamped === ns.state.currentStep) return;

    ns.state.currentStep = clamped;
    ns.state.selectedId = null;
    ns.state.hoveredId = null;

    if (ns.state.viewMode === 'app' && ns.getVisibleNodes().length === 0) {
      ns.state.viewMode = 'all';
    }

    ns.renderAll();
    ns.fitView();
  }

  function setViewMode(mode) {
    if (ns.state.viewMode === mode) return;
    ns.state.viewMode = mode;
    ns.state.selectedId = null;
    ns.state.hoveredId = null;

    if (mode === 'app' && ns.getVisibleNodes().length === 0) {
      ns.state.currentStep = ns.state.latestStep;
    }

    ns.renderAll();
    ns.fitView();
  }

  function toggleHistory() {
    ns.state.historyMode = !ns.state.historyMode;
    ns.state.selectedId = null;
    ns.state.hoveredId = null;

    if (!ns.state.historyMode) {
      ns.state.currentStep = ns.state.latestStep;
    } else if (ns.state.viewMode === 'app' && ns.getVisibleNodes().length === 0) {
      ns.state.viewMode = 'all';
    }

    ns.renderAll();
    ns.fitView();
  }

  document.getElementById('step-pills').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-step]');
    if (!btn) return;
    goToStep(Number(btn.dataset.step));
  });

  document.getElementById('step-prev').addEventListener('click', () => {
    goToStep(ns.state.currentStep - 1);
  });

  document.getElementById('step-next').addEventListener('click', () => {
    goToStep(ns.state.currentStep + 1);
  });

  document.getElementById('mode-app').addEventListener('click', () => setViewMode('app'));
  document.getElementById('mode-all').addEventListener('click', () => setViewMode('all'));
  document.getElementById('toggle-history').addEventListener('click', toggleHistory);

  document.getElementById('zoom-in').addEventListener('click', () => {
    ns.state.scale = Math.min(1.6, ns.state.scale * 1.15);
    ns.applyTransform();
  });

  document.getElementById('zoom-out').addEventListener('click', () => {
    ns.state.scale = Math.max(0.25, ns.state.scale * 0.85);
    ns.applyTransform();
  });

  document.getElementById('zoom-fit').addEventListener('click', ns.fitView);

  window.addEventListener('keydown', (event) => {
    if (ns.state.historyMode && event.key === 'ArrowLeft') {
      goToStep(ns.state.currentStep - 1);
    } else if (ns.state.historyMode && event.key === 'ArrowRight') {
      goToStep(ns.state.currentStep + 1);
    } else if (event.key === 'Escape' && ns.state.selectedId) {
      ns.state.selectedId = null;
      ns.renderAll();
    }
  });

  ns.initInteractions();
  ns.renderAll();
  ns.fitView();
})(window.MapaArq);
