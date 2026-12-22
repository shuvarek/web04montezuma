(() => {
  'use strict';

  const svgNamespace = 'http://www.w3.org/2000/svg';

  function poseFor(player) {
    const phase = player.walkPhase || 0;
    if (!player.onGround) {
      return { legFront: -30, legBack: 30, armFront: -160, armBack: 160, bob: 0 };
    }
    if (player.climbing) {
      const swing = player.moving ? Math.sin(phase) * 25 : 0;
      return { legFront: swing, legBack: -swing, armFront: -swing * 0.7, armBack: swing * 0.7, bob: 0 };
    }
    if (!player.moving) {
      return { legFront: 0, legBack: 0, armFront: 0, armBack: 0, bob: 0 };
    }
    const swing = Math.sin(phase) * 35;
    return {
      legFront: swing,
      legBack: -swing,
      armFront: -swing * 0.7,
      armBack: swing * 0.7,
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

  function draw(parent, player) {
    const pose = poseFor(player);
    const scale = player.h / 96;
    const facing = player.facing || 1;
    const outer = element('g', {
      transform: `translate(${player.x + player.w / 2} ${player.y + player.h}) scale(${facing * scale} ${scale})`
    }, parent);
    element('ellipse', {
      cx: 0,
      cy: 2,
      rx: 30,
      ry: 5,
      fill: '#000000',
      opacity: player.onGround ? 0.35 : 0.15
    }, outer);
    const character = element('g', {
      transform: `translate(0 ${-32 - pose.bob})`
    }, outer);
    element('title', {}, character).textContent = 'Chłopek';
    drawLimb(character, -5, 0, pose.legBack, 'M0 0 L0 32 L7 32', '#4e342e', 6);
    drawLimb(character, -6, -26, pose.armBack, 'M0 0 L0 24', '#33691e', 5);
    element('rect', { x: -9, y: -32, width: 18, height: 34, rx: 5, fill: '#558b2f' }, character);
    element('circle', { cx: 0, cy: -46, r: 11, fill: '#f1c27d' }, character);
    element('circle', { cx: 1, cy: -47, r: 1.4, fill: '#333333' }, character);
    element('circle', { cx: 6, cy: -47, r: 1.4, fill: '#333333' }, character);
    element('path', { d: 'M-8 -54 L-6 -64 L6 -64 L8 -54 Z', fill: '#d4a017' }, character);
    element('ellipse', { cx: 0, cy: -54, rx: 17, ry: 4, fill: '#e0ac1b' }, character);
    drawLimb(character, 5, 0, pose.legFront, 'M0 0 L0 32 L7 32', '#6d4c41', 6);
    drawLimb(character, 6, -26, pose.armFront, 'M0 0 L0 24', '#7cb342', 5);
  }

  const api = { poseFor, draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ChlopekRenderer = api;
})();
