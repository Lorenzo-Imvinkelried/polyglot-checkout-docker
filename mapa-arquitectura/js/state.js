window.MapaArq = window.MapaArq || {};

(function (ns) {
  function buildCreatedAtMap(steps) {
    const map = new Map();
    steps.forEach((stepDef) => {
      stepDef.created.forEach((id) => {
        if (!map.has(id)) {
          map.set(id, stepDef.step);
        }
      });
    });
    return map;
  }

  const createdAtMap = buildCreatedAtMap(ns.STEPS);

  const state = {
    nodes: ns.NODES.map((n) => ({
      ...n,
      createdAtStep: createdAtMap.get(n.id) || 1
    })),
    currentStep: ns.STEPS[ns.STEPS.length - 1].step,
    viewMode: 'app', // 'app' = solo flujo de compra en lenguaje natural | 'all' = app + Docker + docs
    selectedId: null,
    hoveredId: null,
    panX: 0,
    panY: 0,
    scale: 0.85,
    panning: false,
    panStartX: 0,
    panStartY: 0
  };

  function getStepDef(stepNumber) {
    return ns.STEPS.find((s) => s.step === stepNumber) || ns.STEPS[0];
  }

  function getVisibleNodes() {
    return state.nodes.filter((n) => {
      if (n.createdAtStep > state.currentStep) return false;
      if (state.viewMode === 'app' && n.layer !== 'app') return false;
      return true;
    });
  }

  function getVisibleEdges() {
    const visibleIds = new Set(getVisibleNodes().map((n) => n.id));
    return ns.EDGES.filter((e) => {
      if (e.addedAtStep > state.currentStep) return false;
      if (state.viewMode === 'app' && e.layer !== 'app') return false;
      return visibleIds.has(e.from) && visibleIds.has(e.to);
    });
  }

  function getNodeStatusInCurrentStep(nodeId) {
    const stepDef = getStepDef(state.currentStep);
    if (stepDef.created.includes(nodeId)) {
      return { status: 'created', changeNote: null };
    }
    if (stepDef.edited && Object.prototype.hasOwnProperty.call(stepDef.edited, nodeId)) {
      return { status: 'edited', changeNote: stepDef.edited[nodeId] };
    }
    return { status: 'existing', changeNote: null };
  }

  ns.state = state;
  ns.getStepDef = getStepDef;
  ns.getVisibleNodes = getVisibleNodes;
  ns.getVisibleEdges = getVisibleEdges;
  ns.getNodeStatusInCurrentStep = getNodeStatusInCurrentStep;
})(window.MapaArq);
