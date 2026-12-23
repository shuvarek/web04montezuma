(() => {
  'use strict';

  const engine = window.CorridorEngine;
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const worldLayer = document.getElementById('world-layer');
  const playerLayer = document.getElementById('player-layer');
  const shadowLayer = document.getElementById('shadow-layer');
  const distance = document.getElementById('hud-distance');
  const pressed = new Set();
  const justPressed = new Set();
  const state = engine.createInitialState();
  const chunks = [];
  let lastFrameTime = null;
  let renderedChunksKey = '';

  function element(tag, attributes, parent = worldLayer) {
    const node = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.appendChild(node);
    return node;
  }

  function drawTorch(x, parent = worldLayer) {
    const draw = (tag, attributes) => element(tag, attributes, parent);
    draw('circle', { cx: x, cy: 130, r: 34, fill: '#f4c95d', opacity: 0.12 });
    draw('rect', { x: x - 4, y: 142, width: 8, height: 34, rx: 3, fill: '#6f4b35' });
    draw('path', {
      d: `M${x} 112 C${x - 14} 128 ${x - 10} 142 ${x} 146 C${x + 10} 142 ${x + 14} 128 ${x} 112 Z`,
      fill: '#ffd166',
      opacity: 0.9
    });
  }

  function drawSkull(x, y, parent = worldLayer) {
    const draw = (tag, attributes) => element(tag, attributes, parent);
    draw('circle', { cx: x + 10, cy: y + 8, r: 8, fill: '#ffd166' });
    draw('rect', { x: x + 5, y: y + 12, width: 10, height: 6, rx: 2, fill: '#ffd166' });
    draw('circle', { cx: x + 7, cy: y + 7, r: 2, fill: '#241a2e' });
    draw('circle', { cx: x + 13, cy: y + 7, r: 2, fill: '#241a2e' });
    draw('path', { d: `M${x + 8} ${y + 15} L${x + 12} ${y + 15}`, stroke: '#241a2e', 'stroke-width': 2 });
  }

  function drawChest(x, y, parent = worldLayer) {
    const draw = (tag, attributes) => element(tag, attributes, parent);
    draw('rect', { x, y, width: 28, height: 20, rx: 3, fill: '#8a5a3b', stroke: '#d09a55', 'stroke-width': 2 });
    draw('path', { d: `M${x} ${y + 8} H${x + 28}`, stroke: '#ffd166', 'stroke-width': 3 });
    draw('rect', { x: x + 12, y: y + 8, width: 4, height: 8, fill: '#ffd166' });
  }

  function drawRope(x, parent = worldLayer) {
    const draw = (tag, attributes) => element(tag, attributes, parent);
    draw('path', {
      d: `M${x} 26 C${x - 20} 80 ${x + 20} 140 ${x} 220`,
      stroke: '#6f4b35',
      'stroke-width': 4,
      fill: 'none',
      opacity: 0.7
    });
    for (let y = 70; y < 210; y += 45) {
      draw('circle', { cx: x + (y % 90 === 0 ? 10 : -10), cy: y, r: 4, fill: '#558b2f', opacity: 0.7 });
    }
  }

  function drawDoorway(x, parent = worldLayer) {
    const draw = (tag, attributes) => element(tag, attributes, parent);
    draw('rect', { x, y: 360, width: 40, height: 140, rx: 4, fill: '#120d16', stroke: '#70d6ff', 'stroke-width': 3 });
    draw('circle', { cx: x + 20, cy: 430, r: 6, fill: '#ffd166' });
  }

  function drawChunkBackground(group, start, end) {
    element('rect', { x: start, y: 0, width: end - start, height: engine.VIEW_HEIGHT, fill: 'url(#brick-pattern)' }, group);
    element('rect', { x: start, y: 0, width: end - start, height: engine.VIEW_HEIGHT, fill: '#000000', opacity: 0.25 }, group);
    element('rect', { x: start, y: 0, width: end - start, height: 26, fill: '#120d16' }, group);
    element('rect', { x: start, y: engine.GROUND_Y, width: end - start, height: engine.VIEW_HEIGHT - engine.GROUND_Y, fill: '#6f4b35' }, group);
    const middle = (start + end) / 2;
    element('path', {
      d: `M${start} 26 L${middle} 112 L${end} 26 L${end} 0 L${start} 0 Z`,
      fill: '#120d16',
      opacity: 0.95
    }, group);
  }

  function updateChunkVisibility() {
    const visibleChunks = chunks.filter(chunk => engine.isChunkVisible(chunk.start, chunk.end, state.cameraX));
    const key = visibleChunks.map(chunk => chunk.index).join(',');
    if (key === renderedChunksKey) return;
    renderedChunksKey = key;
    for (const chunk of chunks) {
      chunk.element.setAttribute('display', visibleChunks.includes(chunk) ? 'inline' : 'none');
    }
  }

  function buildWorld() {
    worldLayer.replaceChildren();
    chunks.length = 0;
    renderedChunksKey = '';
    for (let start = 0; start < engine.WORLD_WIDTH; start += engine.VIEW_WIDTH) {
      const end = Math.min(start + engine.VIEW_WIDTH, engine.WORLD_WIDTH);
      const group = element('g', {}, worldLayer);
      chunks.push({ element: group, start, end, index: chunks.length });
      drawChunkBackground(group, start, end);
      if (start + 120 < end) drawSkull(start + 120, 140, group);
      if (start + 840 < end) drawChest(start + 840, 220, group);
      if (start + 200 < end) drawRope(start + 200, group);
      if (start + 760 < end) drawRope(start + 760, group);
      if (start + 900 < end) drawDoorway(start + 900, group);
      for (let x = start + 240; x < end; x += 480) drawTorch(x, group);
    }
    updateChunkVisibility();
  }

  const gameCodes = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS']);
  window.addEventListener('keydown', event => {
    if (gameCodes.has(event.code)) event.preventDefault();
    if (!event.repeat) justPressed.add(event.code);
    pressed.add(event.code);
  });
  window.addEventListener('keyup', event => pressed.delete(event.code));
  window.addEventListener('blur', () => {
    pressed.clear();
    justPressed.clear();
  });

  document.querySelectorAll('[data-control]').forEach(button => {
    const control = button.dataset.control;
    const release = () => pressed.delete(control);
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      if (!pressed.has(control)) justPressed.add(control);
      pressed.add(control);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointerleave', release);
    button.addEventListener('pointercancel', release);
  });

  function renderShadow() {
    shadowLayer.replaceChildren();
    const scale = engine.getShadowScale(state);
    element('ellipse', {
      cx: state.player.x + state.player.w / 2,
      cy: engine.GROUND_Y + 8,
      rx: 30 * scale,
      ry: 5 * scale,
      fill: '#000000',
      opacity: 0.75
    }, shadowLayer);
  }

  function frame(now) {
    const deltaTime = lastFrameTime === null ? 1 / 60 : Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    engine.update(state, {
      left: pressed.has('ArrowLeft') || pressed.has('KeyA') || pressed.has('touch-left'),
      right: pressed.has('ArrowRight') || pressed.has('KeyD') || pressed.has('touch-right'),
      jumpPressed: justPressed.has('Space') || justPressed.has('ArrowUp') || justPressed.has('KeyW') || justPressed.has('touch-jump'),
      deltaTime
    });
    updateChunkVisibility();
    const transform = `translate(${-state.cameraX} 0)`;
    worldLayer.setAttribute('transform', transform);
    shadowLayer.setAttribute('transform', transform);
    playerLayer.setAttribute('transform', transform);
    playerLayer.replaceChildren();
    window.ChlopekRenderer.draw(playerLayer, state.player);
    renderShadow();
    distance.textContent = `Długość: ${Math.floor(state.player.x / 10)} m`;
    justPressed.clear();
    requestAnimationFrame(frame);
  }

  buildWorld();
  window.ChlopekRenderer.draw(playerLayer, state.player);
  renderShadow();
  distance.textContent = `Długość: ${Math.floor(state.player.x / 10)} m`;
  requestAnimationFrame(frame);
})();
