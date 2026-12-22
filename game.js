(() => {
  'use strict';

  const engine = window.TempleEngine;
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const layer = document.getElementById('room-layer');
  const hudRoom = document.getElementById('hud-room');
  const hudScore = document.getElementById('hud-score');
  const hudKeys = document.getElementById('hud-keys');
  const hudLives = document.getElementById('hud-lives');
  const hudTreasures = document.getElementById('hud-treasures');
  const message = document.getElementById('message');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayText = document.getElementById('overlay-text');
  const restartButton = document.getElementById('restart');
  const pressed = new Set();
  const justPressed = new Set();
  let state = engine.createInitialState();

  function svgElement(tag, attributes, parent = layer) {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    parent.appendChild(element);
    return element;
  }

  function drawRect(item, fill, stroke = 'none', radius = 0) {
    return svgElement('rect', {
      x: item.x,
      y: item.y,
      width: item.w,
      height: item.h,
      rx: radius,
      fill,
      stroke,
      'stroke-width': stroke === 'none' ? 0 : 2
    });
  }

  function drawBackground(room, roomIndex) {
    drawRect({ x: 0, y: 0, w: engine.VIEW_WIDTH, h: engine.VIEW_HEIGHT }, room.background);
    for (let index = 0; index < 18; index += 1) {
      svgElement('circle', {
        cx: (index * 83 + roomIndex * 41) % 940,
        cy: 35 + (index * 47) % 190,
        r: 2 + index % 3,
        fill: '#ffffff',
        opacity: 0.12
      });
    }
    svgElement('circle', {
      cx: 820 - roomIndex * 90,
      cy: 90,
      r: 42,
      fill: roomIndex === 1 ? '#d9f6ff' : '#f4c95d',
      opacity: 0.65
    });
  }

  function drawLadder(ladder) {
    svgElement('line', {
      x1: ladder.x + 6,
      y1: ladder.y,
      x2: ladder.x + 6,
      y2: ladder.y + ladder.h,
      stroke: '#d9a05b',
      'stroke-width': 5
    });
    svgElement('line', {
      x1: ladder.x + ladder.w - 6,
      y1: ladder.y,
      x2: ladder.x + ladder.w - 6,
      y2: ladder.y + ladder.h,
      stroke: '#d9a05b',
      'stroke-width': 5
    });
    for (let y = ladder.y + 12; y < ladder.y + ladder.h; y += 18) {
      svgElement('line', {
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
      svgElement('rect', {
        x: door.x,
        y: door.y,
        width: door.w,
        height: door.h,
        fill: '#70d6a5',
        opacity: 0.12,
        stroke: '#70d6a5',
        'stroke-width': 2,
        'stroke-dasharray': '7 7'
      });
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

  function drawEnemy(enemy) {
    const group = svgElement('g', {});
    svgElement('rect', {
      x: enemy.x,
      y: enemy.y,
      width: enemy.w,
      height: enemy.h,
      rx: 9,
      fill: '#ef6461',
      stroke: '#ffb4a2',
      'stroke-width': 2
    }, group);
    const eyeX = enemy.direction > 0 ? enemy.x + enemy.w - 10 : enemy.x + 10;
    svgElement('circle', { cx: eyeX, cy: enemy.y + 12, r: 5, fill: '#fff4d6' }, group);
    svgElement('circle', { cx: eyeX + enemy.direction * 2, cy: enemy.y + 12, r: 2, fill: '#241a2e' }, group);
    svgElement('path', {
      d: `M ${enemy.x + 7} ${enemy.y + enemy.h - 8} L ${enemy.x + enemy.w - 7} ${enemy.y + enemy.h - 8}`,
      stroke: '#7f1d1d',
      'stroke-width': 3
    }, group);
  }

  function drawPlayer(player) {
    const group = svgElement('g', {});
    svgElement('rect', {
      x: player.x,
      y: player.y,
      width: player.w,
      height: player.h,
      rx: 7,
      fill: player.climbing ? '#a7f3d0' : '#70d6ff',
      stroke: '#d9f6ff',
      'stroke-width': 3
    }, group);
    const eyeX = player.facing > 0 ? player.x + player.w - 9 : player.x + 9;
    svgElement('circle', { cx: eyeX, cy: player.y + 12, r: 4, fill: '#17121f' }, group);
    svgElement('rect', {
      x: player.x + 5,
      y: player.y + player.h - 10,
      width: player.w - 10,
      height: 4,
      rx: 2,
      fill: '#277da1'
    }, group);
  }

  function render() {
    const room = engine.rooms[state.roomIndex];
    const roomIndex = state.roomIndex;
    layer.replaceChildren();
    drawBackground(room, roomIndex);
    for (const platform of room.platforms) drawRect(platform, '#8a5a3b', '#c28a52', 6);
    for (const ladder of room.ladders) drawLadder(ladder);
    room.keys.forEach((key, index) => {
      if (!state.collectedKeys[roomIndex][index]) drawKey(key);
    });
    room.doors.forEach((door, index) => drawDoor(door, state.unlockedDoors[roomIndex][index]));
    room.treasures.forEach((treasure, index) => {
      if (!state.collectedTreasures[roomIndex][index]) drawTreasure(treasure);
    });
    for (const enemy of state.enemies[roomIndex]) drawEnemy(enemy);
    const remaining = engine.getRemainingTreasures(state);
    drawRect(room.exit, remaining === 0 ? '#70d6a5' : '#6c7280', '#d9f6ff', 5);
    svgElement('text', {
      x: room.exit.x + room.exit.w / 2,
      y: room.exit.y - 10,
      'text-anchor': 'middle',
      fill: '#fff4d6',
      'font-size': 14,
      'font-family': 'system-ui, sans-serif'
    }).textContent = 'WYJŚCIE';
    drawPlayer(state.player);

    hudRoom.textContent = `${roomIndex + 1}/${engine.rooms.length}: ${room.name}`;
    hudScore.textContent = `Punkty: ${state.score}`;
    hudKeys.textContent = `Klucze: ${state.keys}`;
    hudLives.textContent = `Życia: ${state.lives}`;
    hudTreasures.textContent = `Skarby: ${room.treasures.length - remaining}/${room.treasures.length}`;
    message.textContent = state.message;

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

  function frame() {
    engine.updateGame(state, readInput());
    render();
    justPressed.clear();
    requestAnimationFrame(frame);
  }

  render();
  requestAnimationFrame(frame);
})();
