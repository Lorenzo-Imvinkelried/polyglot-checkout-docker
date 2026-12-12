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
    selectedId: null,
    panX: 0,
    panY: 0,
    scale: 0.85,
    draggingNode: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    dragMoved: false,
    panning: false,
    panStartX: 0,
    panStartY: 0
  };

  function getStepDef(stepNumber) {
    return ns.STEPS.find((s) => s.step === stepNumber) || ns.STEPS[0];
  }

  function getVisibleNodes() {
    return state.nodes.filter((n) => n.createdAtStep <= state.currentStep);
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

  function resetPositions() {
    const defaults = new Map(ns.NODES.map((n) => [n.id, n]));
    state.nodes.forEach((n) => {
      const orig = defaults.get(n.id);
      if (orig) {
        n.x = orig.x;
        n.y = orig.y;
      }
    });
  }

  ns.state = state;
  ns.getStepDef = getStepDef;
  ns.getVisibleNodes = getVisibleNodes;
  ns.getNodeStatusInCurrentStep = getNodeStatusInCurrentStep;
  ns.resetPositions = resetPositions;
})(window.MapaArq);
