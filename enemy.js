(() => {
  'use strict';

  const svgNamespace = 'http://www.w3.org/2000/svg';

  function poseFor(enemy) {
    const phase = enemy.walkPhase || 0;
    const swing = Math.sin(phase) * 30;
    return {
      legFront: swing,
      legBack: -swing,
      armFront: -swing * 0.8,
      armBack: swing * 0.8,
      bob: Math.abs(Math.sin(phase)) * 2
    };
  }

  function element(tag, attributes, parent) {
    const node = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.appendChild(node);
    return node;
  }

  function drawLimb(parent, x, y, angle, path, color, width) {
    const group = element('g', {
      transform: `translate(${x} ${y}) rotate(${angle.toFixed(1)})`
    }, parent);
    element('path', {
      d: path,
      stroke: color,
      'stroke-width': width,
      fill: 'none',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }, group);
  }

  function draw(parent, enemy) {
    const pose = poseFor(enemy);
    const scale = enemy.h / 84;
    const facing = enemy.direction || 1;
    const outer = element('g', {
      transform: `translate(${enemy.x + enemy.w / 2} ${enemy.y + enemy.h}) scale(${facing * scale} ${scale})`
    }, parent);
    element('ellipse', {
      cx: 0,
      cy: 2,
      rx: 24,
      ry: 5,
      fill: '#000000',
      opacity: 0.3
    }, outer);
    const character = element('g', {
      transform: `translate(0 ${-28 - pose.bob})`
    }, outer);
    element('title', {}, character).textContent = 'Strażnik';
    drawLimb(character, -5, 0, pose.legBack, 'M0 0 L0 28 L6 28', '#3f2d20', 6);
    drawLimb(character, -7, -22, pose.armBack, 'M0 0 L0 22', '#6b3f2a', 5);
    element('rect', { x: -10, y: -28, width: 20, height: 30, rx: 5, fill: '#7f1d1d' }, character);
    element('circle', { cx: 0, cy: -38, r: 10, fill: '#a3b18a' }, character);
    element('path', { d: 'M-9 -44 L-14 -56 L-4 -50 Z', fill: '#e0ac1b' }, character);
    element('path', { d: 'M9 -44 L14 -56 L4 -50 Z', fill: '#e0ac1b' }, character);
    element('path', { d: 'M-10 -42 L-7 -52 L7 -52 L10 -42 Z', fill: '#4a4e69' }, character);
    element('circle', { cx: -4, cy: -38, r: 2, fill: '#ff4d4d' }, character);
    element('circle', { cx: 4, cy: -38, r: 2, fill: '#ff4d4d' }, character);
    element('path', { d: 'M-4 -32 L4 -32', stroke: '#3f2d20', 'stroke-width': 2 }, character);
    drawLimb(character, 5, 0, pose.legFront, 'M0 0 L0 28 L6 28', '#5b3a29', 6);
    drawLimb(character, 7, -22, pose.armFront, 'M0 0 L0 22', '#a86f3d', 5);
  }

  const api = { poseFor, draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.EnemyRenderer = api;
})();
