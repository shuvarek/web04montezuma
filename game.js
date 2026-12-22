(() => {
  'use strict';

  const engine = window.TempleEngine;
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const layer = document.getElementById('room-layer');
  const staticLayer = document.getElementById('static-layer');
  const hudRoom = document.getElementById('hud-room');
  const hudScore = document.getElementById('hud-score');
  const hudKeys = document.getElementById('hud-keys');
  const hudLives = document.getElementById('hud-lives');
  const hudTreasures = document.getElementById('hud-treasures');
  const mapNodes = document.getElementById('map-nodes');
  const questList = document.getElementById('quest-list');
  const message = document.getElementById('message');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayText = document.getElementById('overlay-text');
  const restartButton = document.getElementById('restart');
  const pressed = new Set();
  const justPressed = new Set();
  let state = engine.createInitialState();
  let renderedRoomIndex = -1;
  let lastFrameTime = null;
  let renderedMapKey = '';
  let renderedQuestKey = '';

  function svgElement(tag, attributes, parent = layer) {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    parent.appendChild(element);
    return element;
  }

  function drawRect(item, fill, stroke = 'none', radius = 0, parent = layer) {
    return svgElement('rect', {
      x: item.x,
      y: item.y,
      width: item.w,
      height: item.h,
      rx: radius,
      fill,
      stroke,
      'stroke-width': stroke === 'none' ? 0 : 2
    }, parent);
  }

  function drawBackground(room, roomIndex, parent = layer) {
    const rect = (item, fill, stroke = 'none', radius = 0) => drawRect(item, fill, stroke, radius, parent);
    const element = (tag, attributes) => svgElement(tag, attributes, parent);
    rect({ x: 0, y: 0, w: engine.VIEW_WIDTH, h: engine.VIEW_HEIGHT }, room.background);
    for (let row = 0; row < 11; row += 1) {
      const y = 28 + row * 44;
      const offset = row % 2 === 0 ? 0 : -44;
      for (let x = offset; x < engine.VIEW_WIDTH; x += 88) {
        element('rect', {
          x,
          y,
          width: 84,
          height: 40,
          rx: 3,
          fill: row % 2 === 0 ? '#ffffff' : '#000000',
          opacity: 0.025
        });
        element('rect', {
          x,
          y,
          width: 84,
          height: 40,
          rx: 3,
          fill: 'none',
          stroke: '#d8c9a8',
          'stroke-width': 1,
          opacity: 0.08
        });
      }
    }
    rect({ x: 0, y: 0, w: engine.VIEW_WIDTH, h: 26 }, '#120d16');
    element('path', {
      d: 'M0 26 L480 112 L960 26 L960 0 L0 0 Z',
      fill: '#120d16',
      opacity: 0.95
    });
    rect({ x: 0, y: 0, w: 24, h: engine.VIEW_HEIGHT }, '#171019');
    rect({ x: engine.VIEW_WIDTH - 24, y: 0, w: 24, h: engine.VIEW_HEIGHT }, '#171019');
    for (const x of [48, 888]) {
      element('circle', { cx: x, cy: 130, r: 34, fill: '#f4c95d', opacity: 0.08 });
      element('rect', { x: x - 4, y: 142, width: 8, height: 34, rx: 3, fill: '#6f4b35' });
      element('path', {
        d: `M${x} 112 C${x - 14} 128 ${x - 10} 142 ${x} 146 C${x + 10} 142 ${x + 14} 128 ${x} 112 Z`,
        fill: roomIndex === 1 ? '#70d6ff' : '#ffd166',
        opacity: 0.9
      });
    }
  }

  function drawLadder(ladder, parent = layer) {
    const element = (tag, attributes) => svgElement(tag, attributes, parent);
    element('line', {
      x1: ladder.x + 6,
      y1: ladder.y,
      x2: ladder.x + 6,
      y2: ladder.y + ladder.h,
      stroke: '#d9a05b',
      'stroke-width': 5
    });
    element('line', {
      x1: ladder.x + ladder.w - 6,
      y1: ladder.y,
      x2: ladder.x + ladder.w - 6,
      y2: ladder.y + ladder.h,
      stroke: '#d9a05b',
      'stroke-width': 5
    });
    for (let y = ladder.y + 12; y < ladder.y + ladder.h; y += 18) {
      element('line', {
        x1: ladder.x + 6,
        y1: y,
        x2: ladder.x + ladder.w - 6,
        y2: y,
        stroke: '#f0c27a',
        'stroke-width': 4
      });
    }
  }

  function drawKey(key) {
    const group = svgElement('g', {});
    svgElement('circle', {
      cx: key.x + 8,
      cy: key.y + 8,
      r: 7,
      fill: 'none',
      stroke: '#ffd166',
      'stroke-width': 4
    }, group);
    svgElement('rect', {
      x: key.x + 13,
      y: key.y + 12,
      width: 5,
      height: 14,
      rx: 2,
      fill: '#ffd166'
    }, group);
    svgElement('rect', {
      x: key.x + 17,
      y: key.y + 20,
      width: 7,
      height: 4,
      fill: '#ffd166'
    }, group);
  }

  function drawDoor(door, unlocked) {
    if (unlocked) {
      drawRect(door, '#120d16', '#70d6a5', 4);
      return;
    }
    drawRect(door, '#5b3a29', '#d09a55', 4);
    svgElement('circle', {
      cx: door.x + door.w / 2,
      cy: door.y + door.h / 2,
      r: 8,
      fill: '#ffd166'
    });
    svgElement('rect', {
      x: door.x + door.w / 2 - 2,
      y: door.y + door.h / 2 + 5,
      width: 4,
      height: 10,
      fill: '#5b3a29'
    });
  }

  function drawTreasure(treasure) {
    const centerX = treasure.x + treasure.w / 2;
    const centerY = treasure.y + treasure.h / 2;
    svgElement('polygon', {
      points: `${centerX},${treasure.y} ${treasure.x + treasure.w},${centerY} ${centerX},${treasure.y + treasure.h} ${treasure.x},${centerY}`,
      fill: '#ffd166',
      stroke: '#fff0b3',
      'stroke-width': 3
    });
  }

  function drawPassage(passage) {
    const locked = engine.isPassageLocked(state, passage);
    drawRect(passage, locked ? '#6c7280' : '#70d6a5', '#d9f6ff', 5);
    if (locked) {
      svgElement('circle', {
        cx: passage.x + passage.w / 2,
        cy: passage.y + passage.h / 2,
        r: 8,
        fill: '#ffd166'
      });
      return;
    }
    svgElement('text', {
      x: passage.x + passage.w / 2,
      y: passage.y - 10,
      'text-anchor': 'middle',
      fill: '#fff4d6',
      'font-size': 12,
      'font-family': 'system-ui, sans-serif'
    }).textContent = passage.label;
  }

  function drawSecret(secret, found) {
    if (found) {
      drawRect(secret, '#120d16', '#70d6a5', 4);
      svgElement('text', {
        x: secret.x + secret.w / 2,
        y: secret.y - 10,
        'text-anchor': 'middle',
        fill: '#70d6a5',
        'font-size': 12,
        'font-family': 'system-ui, sans-serif'
      }).textContent = 'SEKRET';
      return;
    }
    drawRect(secret, '#3b2b35', '#d09a55', 4);
    svgElement('path', {
      d: `M${secret.x + 8} ${secret.y + 8} L${secret.x + 20} ${secret.y + 24} L${secret.x + 12} ${secret.y + 40} L${secret.x + 28} ${secret.y + 52}`,
      stroke: '#d09a55',
      'stroke-width': 3,
      fill: 'none'
    });
  }

  function drawEnemy(enemy) {
    window.EnemyRenderer.draw(layer, enemy);
  }

  function drawPlayer(player) {
    window.ChlopekRenderer.draw(layer, player);
  }

  function renderMap() {
    const key = `${state.roomIndex}:${state.visitedRooms.join('')}`;
    if (key === renderedMapKey) return;
    renderedMapKey = key;
    mapNodes.replaceChildren();
    engine.rooms.forEach((room, index) => {
      const node = document.createElement('span');
      const secretHidden = index === 4 && !state.visitedRooms[index];
      node.className = `map-node${state.visitedRooms[index] ? ' visited' : ''}${index === state.roomIndex ? ' current' : ''}${secretHidden ? ' secret' : ''}`;
      node.textContent = secretHidden ? '?' : String(index + 1);
      node.title = secretHidden ? 'Nieodkryta komnata' : room.name;
      node.setAttribute('aria-label', node.title);
      mapNodes.appendChild(node);
    });
  }

  function renderQuests() {
    const key = state.quests.map(quest => quest.completed).join('');
    if (key === renderedQuestKey) return;
    renderedQuestKey = key;
    questList.replaceChildren();
    state.quests.forEach(quest => {
      const item = document.createElement('li');
      item.textContent = `${quest.completed ? '✓' : '○'} ${quest.title}`;
      if (quest.completed) item.className = 'completed';
      questList.appendChild(item);
    });
  }

  function renderStaticRoom(room, roomIndex) {
    staticLayer.replaceChildren();
    drawBackground(room, roomIndex, staticLayer);
    for (const platform of room.platforms) drawRect(platform, '#8a5a3b', '#c28a52', 6, staticLayer);
    for (const ladder of room.ladders) drawLadder(ladder, staticLayer);
  }

  function render() {
    const room = engine.rooms[state.roomIndex];
    const roomIndex = state.roomIndex;
    if (renderedRoomIndex !== roomIndex) {
      renderStaticRoom(room, roomIndex);
      renderedRoomIndex = roomIndex;
    }
    layer.replaceChildren();
    room.keys.forEach((key, index) => {
      if (!state.collectedKeys[roomIndex][index]) drawKey(key);
    });
    room.doors.forEach((door, index) => drawDoor(door, state.unlockedDoors[roomIndex][index]));
    room.treasures.forEach((treasure, index) => {
      if (!state.collectedTreasures[roomIndex][index]) drawTreasure(treasure);
    });
    for (const enemy of state.enemies[roomIndex]) drawEnemy(enemy);
    const remaining = engine.getRemainingTreasures(state);
    room.passages.forEach(passage => drawPassage(passage));
    room.secrets.forEach((secret, index) => drawSecret(secret, state.secretsFound[roomIndex][index]));
    drawPlayer(state.player);

    hudRoom.textContent = `${roomIndex + 1}/${engine.rooms.length}: ${room.name}`;
    hudScore.textContent = `Punkty: ${state.score}`;
    hudKeys.textContent = `Klucze: ${state.keys}`;
    hudLives.textContent = `Życia: ${state.lives}`;
    hudTreasures.textContent = `Skarby: ${room.treasures.length - remaining}/${room.treasures.length}`;
    message.textContent = state.message;
    renderMap();
    renderQuests();

    if (state.status === 'playing') {
      overlay.hidden = true;
    } else {
      overlay.hidden = false;
      overlayTitle.textContent = state.status === 'won' ? 'Świątynia ocalona!' : 'Koniec gry';
      overlayText.textContent = state.status === 'won'
        ? `Zdobyłeś ${state.score} punktów. Możesz zagrać ponownie.`
        : `Zdobyłeś ${state.score} punktów. Spróbuj jeszcze raz.`;
    }
  }

  function readInput() {
    return {
      left: pressed.has('ArrowLeft') || pressed.has('KeyA') || pressed.has('touch-left'),
      right: pressed.has('ArrowRight') || pressed.has('KeyD') || pressed.has('touch-right'),
      up: pressed.has('ArrowUp') || pressed.has('KeyW') || pressed.has('touch-up'),
      down: pressed.has('ArrowDown') || pressed.has('KeyS') || pressed.has('touch-down'),
      jumpPressed: justPressed.has('Space') || justPressed.has('ArrowUp') || justPressed.has('KeyW') || justPressed.has('touch-jump'),
      actionPressed: justPressed.has('KeyE') || justPressed.has('Enter') || justPressed.has('touch-action')
    };
  }

  const gameCodes = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
    'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyE', 'Enter'
  ]);

  window.addEventListener('keydown', event => {
    if (gameCodes.has(event.code)) event.preventDefault();
    if (!event.repeat) justPressed.add(event.code);
    pressed.add(event.code);
  });
  window.addEventListener('keyup', event => pressed.delete(event.code));
  window.addEventListener('blur', () => pressed.clear());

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

  restartButton.addEventListener('click', () => {
    state = engine.createInitialState();
    pressed.clear();
    justPressed.clear();
    render();
  });

  function frame(now) {
    const deltaTime = lastFrameTime === null ? 1 / 60 : Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    engine.updateGame(state, { ...readInput(), deltaTime });
    render();
    justPressed.clear();
    requestAnimationFrame(frame);
  }

  render();
  requestAnimationFrame(frame);
})();
