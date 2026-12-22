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
  let lastFrameTime = null;

  function element(tag, attributes, parent = worldLayer) {
    const node = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.appendChild(node);
    return node;
  }

  function drawTorch(x) {
    element('circle', { cx: x, cy: 130, r: 34, fill: '#f4c95d', opacity: 0.12 });
    element('rect', { x: x - 4, y: 142, width: 8, height: 34, rx: 3, fill: '#6f4b35' });
    element('path', {
      d: `M${x} 112 C${x - 14} 128 ${x - 10} 142 ${x} 146 C${x + 10} 142 ${x + 14} 128 ${x} 112 Z`,
      fill: '#ffd166',
      opacity: 0.9
    });
  }

  function drawSkull(x, y) {
    element('circle', { cx: x + 10, cy: y + 8, r: 8, fill: '#ffd166' });
    element('rect', { x: x + 5, y: y + 12, width: 10, height: 6, rx: 2, fill: '#ffd166' });
    element('circle', { cx: x + 7, cy: y + 7, r: 2, fill: '#241a2e' });
    element('circle', { cx: x + 13, cy: y + 7, r: 2, fill: '#241a2e' });
    element('path', { d: `M${x + 8} ${y + 15} L${x + 12} ${y + 15}`, stroke: '#241a2e', 'stroke-width': 2 });
  }

  function drawChest(x, y) {
    element('rect', { x, y, width: 28, height: 20, rx: 3, fill: '#8a5a3b', stroke: '#d09a55', 'stroke-width': 2 });
    element('path', { d: `M${x} ${y + 8} H${x + 28}`, stroke: '#ffd166', 'stroke-width': 3 });
    element('rect', { x: x + 12, y: y + 8, width: 4, height: 8, fill: '#ffd166' });
  }

  function drawRope(x) {
    element('path', {
      d: `M${x} 26 C${x - 20} 80 ${x + 20} 140 ${x} 220`,
      stroke: '#6f4b35',
      'stroke-width': 4,
      fill: 'none',
      opacity: 0.7
    });
    for (let y = 70; y < 210; y += 45) {
      element('circle', { cx: x + (y % 90 === 0 ? 10 : -10), cy: y, r: 4, fill: '#558b2f', opacity: 0.7 });
    }
  }

  function drawDoorway(x) {
    element('rect', { x, y: 360, width: 40, height: 140, rx: 4, fill: '#120d16', stroke: '#70d6ff', 'stroke-width': 3 });
    element('circle', { cx: x + 20, cy: 430, r: 6, fill: '#ffd166' });
  }

  function buildWorld() {
    worldLayer.replaceChildren();
    element('rect', { x: 0, y: 0, width: engine.WORLD_WIDTH, height: engine.VIEW_HEIGHT, fill: 'url(#brick-pattern)' });
    element('rect', { x: 0, y: 0, width: engine.WORLD_WIDTH, height: engine.VIEW_HEIGHT, fill: '#000000', opacity: 0.25 });
    element('rect', { x: 0, y: 0, width: engine.WORLD_WIDTH, height: 26, fill: '#120d16' });
    element('rect', { x: 0, y: engine.GROUND_Y, width: engine.WORLD_WIDTH, height: engine.VIEW_HEIGHT - engine.GROUND_Y, fill: '#6f4b35' });
    for (let x = 0; x < engine.WORLD_WIDTH; x += 960) {
      element('path', {
        d: `M${x} 26 L${x + 480} 112 L${x + 960} 26 L${x + 960} 0 L${x} 0 Z`,
        fill: '#120d16',
        opacity: 0.95
      });
      drawSkull(x + 120, 140);
      drawChest(x + 840, 220);
      drawRope(x + 200);
      drawRope(x + 760);
      drawDoorway(x + 900);
    }
    for (let x = 240; x < engine.WORLD_WIDTH; x += 480) drawTorch(x);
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
      opacity: scale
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
