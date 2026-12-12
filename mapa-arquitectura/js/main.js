window.MapaArq = window.MapaArq || {};

(function (ns) {
  const liveStageEl = document.getElementById('live-stage');
  const dockerStageEl = document.getElementById('docker-stage');
  const liveBtn = document.getElementById('view-live');
  const dockerBtn = document.getElementById('view-docker');
  const tourBtn = document.getElementById('toggle-tour');
  const historyBtn = document.getElementById('toggle-history');
  const historyCloseBtn = document.getElementById('history-close');
  const historyModalEl = document.getElementById('history-modal');
  const diagramCanvasEl = document.getElementById('diagram-canvas');

  function renderApp() {
    const isLive = ns.state.view === 'live';
    liveBtn.classList.toggle('active', isLive);
    dockerBtn.classList.toggle('active', !isLive);
    liveStageEl.classList.toggle('hidden', !isLive);
    dockerStageEl.classList.toggle('hidden', isLive);

    if (isLive) {
      ns.renderLiveDiagram();
    } else {
      ns.renderDockerView();
    }

    ns.renderDrawer();
    ns.renderTourBar();
    ns.renderHistory();
  }

  liveBtn.addEventListener('click', () => {
    ns.state.view = 'live';
    renderApp();
  });

  dockerBtn.addEventListener('click', () => {
    if (ns.state.tourIndex >= 0) ns.stopTour();
    ns.state.view = 'docker';
    renderApp();
  });

  tourBtn.addEventListener('click', ns.toggleTour);

  historyBtn.addEventListener('click', () => {
    ns.state.historyOpen = !ns.state.historyOpen;
    ns.renderHistory();
  });

  historyCloseBtn.addEventListener('click', () => {
    ns.state.historyOpen = false;
    ns.renderHistory();
  });

  historyModalEl.addEventListener('click', (event) => {
    if (event.target === historyModalEl) {
      ns.state.historyOpen = false;
      ns.renderHistory();
    }
  });

  diagramCanvasEl.addEventListener('click', () => {
    if (ns.state.selectedId) {
      ns.state.selectedId = null;
      renderApp();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (ns.state.historyOpen) {
        ns.state.historyOpen = false;
        ns.renderHistory();
      } else if (ns.state.selectedId) {
        ns.state.selectedId = null;
        renderApp();
      } else if (ns.state.tourIndex >= 0) {
        ns.stopTour();
      }
    } else if (ns.state.tourIndex >= 0 && event.key === 'ArrowRight') {
      ns.stepTour(1);
    } else if (ns.state.tourIndex >= 0 && event.key === 'ArrowLeft') {
      ns.stepTour(-1);
    }
  });

  // Recalcula flechas al redimensionar pantalla o al abrir/cerrar el panel lateral
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => {
      if (ns.state.view === 'live') {
        requestAnimationFrame(ns.renderArrows);
      }
    });
    observer.observe(diagramCanvasEl);
  }
  window.addEventListener('resize', () => {
    if (ns.state.view === 'live') ns.renderArrows();
  });

  ns.renderApp = renderApp;
  renderApp();
})(window.MapaArq);
