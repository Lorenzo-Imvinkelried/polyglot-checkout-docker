window.MapaArq = window.MapaArq || {};

(function (ns) {
  const liveStageEl = document.getElementById('live-stage');
  const infraStageEl = document.getElementById('infra-stage');
  const liveBtn = document.getElementById('view-live');
  const infraBtn = document.getElementById('view-infra');
  const viewSwitchEl = document.getElementById('view-switch');
  const tourBtn = document.getElementById('toggle-tour');
  const historyBtn = document.getElementById('toggle-history');
  const historyCloseBtn = document.getElementById('history-close');
  const historyModalEl = document.getElementById('history-modal');
  const diagramCanvasEl = document.getElementById('diagram-canvas');

  function applyMeta() {
    const m = ns.META || {};
    document.title = m.pageTitle || m.projectTitle || 'Mapa de Arquitectura';
    document.getElementById('brand-title').textContent = m.projectTitle || 'Arquitectura';
    document.getElementById('brand-subtitle').textContent = m.subtitle || '';
    liveBtn.textContent = m.liveViewLabel || 'Cómo funciona';
    infraBtn.textContent = m.infraViewLabel || 'Infraestructura';
    tourBtn.textContent = m.tourButtonLabel || '▶ Recorrido';
    historyBtn.textContent = m.historyButtonLabel || 'Historial';
    document.getElementById('history-title').textContent = m.historyModalTitle || 'Historial';
    document.getElementById('history-subtitle').textContent = m.historyModalSubtitle || '';

    const hasInfra = m.enableInfraView !== false && Boolean(ns.INFRA_VIEW);
    const hasTour = m.enableTour !== false && Array.isArray(ns.TOUR) && ns.TOUR.length > 0;
    const hasHistory = m.enableHistory !== false && Array.isArray(ns.HISTORY) && ns.HISTORY.length > 0;

    viewSwitchEl.classList.toggle('hidden', !hasInfra);
    tourBtn.classList.toggle('hidden', !hasTour);
    historyBtn.classList.toggle('hidden', !hasHistory);
  }

  function renderApp() {
    const isLive = ns.state.view === 'live';
    liveBtn.classList.toggle('active', isLive);
    infraBtn.classList.toggle('active', !isLive);
    liveStageEl.classList.toggle('hidden', !isLive);
    infraStageEl.classList.toggle('hidden', isLive);

    if (isLive) {
      ns.renderLiveDiagram();
    } else {
      ns.renderInfraView();
    }

    ns.renderDrawer();
    ns.renderTourBar();
    ns.renderHistory();
  }

  liveBtn.addEventListener('click', () => {
    ns.state.view = 'live';
    renderApp();
  });

  infraBtn.addEventListener('click', () => {
    if (ns.state.tourIndex >= 0) ns.stopTour();
    ns.state.view = 'infra';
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

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => {
      if (ns.state.view === 'live') requestAnimationFrame(ns.renderArrows);
    });
    observer.observe(diagramCanvasEl);
  }
  window.addEventListener('resize', () => {
    if (ns.state.view === 'live') ns.renderArrows();
  });

  ns.renderApp = renderApp;
  applyMeta();
  renderApp();
})(window.MapaArq);
