window.MapaArq = window.MapaArq || {};

(function (ns) {
  function goToStep(stepNumber) {
    const minStep = ns.STEPS[0].step;
    const maxStep = ns.STEPS[ns.STEPS.length - 1].step;
    const clamped = Math.max(minStep, Math.min(maxStep, stepNumber));
    if (clamped === ns.state.currentStep) return;

    ns.state.currentStep = clamped;
    ns.state.selectedId = null;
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

  document.getElementById('zoom-in').addEventListener('click', () => {
    ns.state.scale = Math.min(1.6, ns.state.scale * 1.15);
    ns.applyTransform();
  });

  document.getElementById('zoom-out').addEventListener('click', () => {
    ns.state.scale = Math.max(0.3, ns.state.scale * 0.85);
    ns.applyTransform();
  });

  document.getElementById('zoom-fit').addEventListener('click', ns.fitView);

  document.getElementById('reset-layout').addEventListener('click', () => {
    ns.resetPositions();
    ns.state.selectedId = null;
    ns.renderAll();
    ns.fitView();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      goToStep(ns.state.currentStep - 1);
    } else if (event.key === 'ArrowRight') {
      goToStep(ns.state.currentStep + 1);
    }
  });

  ns.initInteractions();
  ns.renderAll();
  ns.fitView();
})(window.MapaArq);
