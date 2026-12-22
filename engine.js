(() => {
  'use strict';

  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 540;
  const PLAYER_WIDTH = 30;
  const PLAYER_HEIGHT = 42;
  const MOVE_SPEED = 4;
  const CLIMB_SPEED = 3;
  const GRAVITY = 0.55;
  const JUMP_SPEED = -12;

  const rooms = [
    {
      name: 'Przedsionek',
      background: '#241a2e',
      spawn: { x: 40, y: 458 },
      platforms: [
        { x: 0, y: 500, w: 960, h: 40 },
        { x: 140, y: 400, w: 220, h: 20 },
        { x: 450, y: 320, w: 200, h: 20 },
        { x: 740, y: 420, w: 180, h: 20 }
      ],
      ladders: [
        { x: 300, y: 400, w: 36, h: 100 },
        { x: 560, y: 320, w: 36, h: 180 }
      ],
      keys: [
        { x: 200, y: 360, w: 26, h: 26 }
      ],
      doors: [
        { x: 430, y: 260, w: 30, h: 240 }
      ],
      treasures: [
        { x: 520, y: 280, w: 28, h: 28 }
      ],
      enemies: [
        { x: 650, y: 458, w: 36, h: 42, minX: 520, maxX: 880, speed: 1.6, direction: 1 }
      ],
      exit: { x: 900, y: 440, w: 40, h: 60 }
    },
    {
      name: 'Korytarz skarbów',
      background: '#1d2933',
      spawn: { x: 40, y: 458 },
      platforms: [
        { x: 0, y: 500, w: 960, h: 40 },
        { x: 100, y: 410, w: 180, h: 20 },
        { x: 360, y: 330, w: 180, h: 20 },
        { x: 620, y: 250, w: 180, h: 20 },
        { x: 760, y: 420, w: 160, h: 20 }
      ],
      ladders: [
        { x: 220, y: 410, w: 36, h: 90 },
        { x: 450, y: 330, w: 36, h: 170 },
        { x: 700, y: 250, w: 36, h: 250 }
      ],
      keys: [
        { x: 160, y: 370, w: 26, h: 26 },
        { x: 500, y: 288, w: 26, h: 26 }
      ],
      doors: [
        { x: 340, y: 250, w: 30, h: 250 },
        { x: 600, y: 180, w: 30, h: 320 }
      ],
      treasures: [
        { x: 390, y: 288, w: 28, h: 28 },
        { x: 810, y: 378, w: 28, h: 28 }
      ],
      enemies: [
        { x: 650, y: 458, w: 36, h: 42, minX: 620, maxX: 890, speed: 1.8, direction: 1 },
        { x: 380, y: 288, w: 36, h: 42, minX: 370, maxX: 530, speed: 1.4, direction: -1 },
        { x: 780, y: 378, w: 36, h: 42, minX: 770, maxX: 910, speed: 1.5, direction: 1 }
      ],
      exit: { x: 900, y: 440, w: 40, h: 60 }
    },
    {
      name: 'Skarbczyk',
      background: '#2b2135',
      spawn: { x: 40, y: 458 },
      platforms: [
        { x: 0, y: 500, w: 960, h: 40 },
        { x: 120, y: 420, w: 180, h: 20 },
        { x: 360, y: 340, w: 180, h: 20 },
        { x: 600, y: 260, w: 180, h: 20 },
        { x: 780, y: 380, w: 150, h: 20 }
      ],
      ladders: [
        { x: 240, y: 420, w: 36, h: 80 },
        { x: 450, y: 340, w: 36, h: 160 },
        { x: 690, y: 260, w: 36, h: 240 }
      ],
      keys: [
        { x: 180, y: 380, w: 26, h: 26 },
        { x: 480, y: 298, w: 26, h: 26 }
      ],
      doors: [
        { x: 330, y: 240, w: 30, h: 260 },
        { x: 570, y: 160, w: 30, h: 340 }
      ],
      treasures: [
        { x: 400, y: 298, w: 28, h: 28 },
        { x: 640, y: 218, w: 28, h: 28 },
        { x: 830, y: 338, w: 28, h: 28 }
      ],
      enemies: [
        { x: 500, y: 458, w: 36, h: 42, minX: 480, maxX: 890, speed: 2, direction: 1 },
        { x: 370, y: 298, w: 36, h: 42, minX: 370, maxX: 530, speed: 1.8, direction: -1 },
        { x: 620, y: 218, w: 36, h: 42, minX: 610, maxX: 770, speed: 2, direction: 1 }
      ],
      exit: { x: 900, y: 440, w: 40, h: 60 }
    }
  ];

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function createInitialState() {
    return {
      roomIndex: 0,
      player: {
        x: rooms[0].spawn.x,
        y: rooms[0].spawn.y,
        w: PLAYER_WIDTH,
        h: PLAYER_HEIGHT,
        vy: 0,
        onGround: false,
        climbing: false,
        facing: 1,
        walkPhase: 0,
        moving: false
      },
      lives: 3,
      score: 0,
      keys: 0,
      collectedKeys: rooms.map(room => room.keys.map(() => false)),
      collectedTreasures: rooms.map(room => room.treasures.map(() => false)),
      unlockedDoors: rooms.map(room => room.doors.map(() => false)),
      enemies: rooms.map(room => room.enemies.map(enemy => ({ ...enemy, walkPhase: 0 }))),
      status: 'playing',
      message: rooms[0].name
    };
  }

  function getRemainingTreasures(state, roomIndex = state.roomIndex) {
    return state.collectedTreasures[roomIndex].filter(collected => !collected).length;
  }

  function resetPlayer(state) {
    const spawn = rooms[state.roomIndex].spawn;
    state.player.x = spawn.x;
    state.player.y = spawn.y;
    state.player.vy = 0;
    state.player.onGround = false;
    state.player.climbing = false;
    state.player.walkPhase = 0;
    state.player.moving = false;
  }

  function resetEnemies(state, roomIndex) {
    state.enemies[roomIndex] = rooms[roomIndex].enemies.map(enemy => ({ ...enemy, walkPhase: 0 }));
  }

  function loadRoom(state, roomIndex) {
    state.roomIndex = roomIndex;
    resetPlayer(state);
    resetEnemies(state, roomIndex);
    state.message = rooms[roomIndex].name;
  }

  function loseLife(state) {
    state.lives -= 1;
    if (state.lives <= 0) {
      state.status = 'gameover';
      state.message = 'Koniec gry';
      return;
    }
    resetPlayer(state);
    resetEnemies(state, state.roomIndex);
    state.message = `Pozostały życia: ${state.lives}`;
  }

  function tryUnlockDoor(state) {
    const roomIndex = state.roomIndex;
    const room = rooms[roomIndex];
    const doorIndex = room.doors.findIndex((door, index) => {
      if (state.unlockedDoors[roomIndex][index]) return false;
      const interactionArea = { x: door.x - 28, y: door.y, w: door.w + 56, h: door.h };
      return overlaps(state.player, interactionArea);
    });
    if (doorIndex === -1) return false;
    if (state.keys < 1) {
      state.message = 'Potrzebujesz klucza';
      return true;
    }
    state.keys -= 1;
    state.unlockedDoors[roomIndex][doorIndex] = true;
    state.score += 50;
    state.message = 'Drzwi odblokowane';
    return true;
  }

  function updateGame(state, input = {}) {
    if (state.status !== 'playing') return state;
    const roomIndex = state.roomIndex;
    const room = rooms[roomIndex];
    const player = state.player;
    const deltaTime = input.deltaTime || 1 / 60;

    tryUnlockDoor(state);

    const previousX = player.x;
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (direction !== 0) {
      player.facing = direction;
      player.x += direction * (player.climbing ? MOVE_SPEED * 0.7 : MOVE_SPEED);
    }
    room.doors.forEach((door, index) => {
      if (!state.unlockedDoors[roomIndex][index] && overlaps(player, door)) player.x = previousX;
    });
    player.x = Math.max(0, Math.min(VIEW_WIDTH - player.w, player.x));

    const ladder = room.ladders.find(item => overlaps(player, item));
    if (!ladder) player.climbing = false;
    if (ladder && (input.up || input.down)) player.climbing = true;
    player.moving = direction !== 0 || (player.climbing && (input.up || input.down));
    if (player.moving) player.walkPhase = (player.walkPhase + deltaTime * 10.8) % (Math.PI * 2);

    const previousBottom = player.y + player.h;
    if (player.climbing) {
      player.vy = 0;
      if (input.up) player.y -= CLIMB_SPEED;
      if (input.down) player.y += CLIMB_SPEED;
      if (input.jumpPressed) {
        player.climbing = false;
        player.vy = JUMP_SPEED;
        player.onGround = false;
      }
    } else {
      if (input.jumpPressed && player.onGround) {
        player.vy = JUMP_SPEED;
        player.onGround = false;
      }
      player.vy += GRAVITY;
      player.y += player.vy;
      const solids = room.platforms.concat(
        room.doors.filter((door, index) => !state.unlockedDoors[roomIndex][index])
      );
      if (player.vy >= 0) {
        for (const solid of solids) {
          const horizontal = player.x + player.w > solid.x && player.x < solid.x + solid.w;
          if (horizontal && previousBottom <= solid.y + 8 && player.y + player.h >= solid.y) {
            player.y = solid.y - player.h;
            player.vy = 0;
            player.onGround = true;
          }
        }
      }
    }

    player.y = Math.max(0, player.y);
    if (player.y > VIEW_HEIGHT + 60) {
      loseLife(state);
      return state;
    }

    room.keys.forEach((key, index) => {
      if (!state.collectedKeys[roomIndex][index] && overlaps(player, key)) {
        state.collectedKeys[roomIndex][index] = true;
        state.keys += 1;
        state.score += 50;
        state.message = 'Zebrano klucz';
      }
    });

    room.treasures.forEach((treasure, index) => {
      if (!state.collectedTreasures[roomIndex][index] && overlaps(player, treasure)) {
        state.collectedTreasures[roomIndex][index] = true;
        state.score += 100;
        state.message = 'Zebrano skarb';
      }
    });

    state.enemies[roomIndex].forEach(enemy => {
      enemy.walkPhase = (enemy.walkPhase || 0) + deltaTime * 9.6;
      enemy.x += enemy.speed * enemy.direction;
      if (enemy.x < enemy.minX) {
        enemy.x = enemy.minX;
        enemy.direction = 1;
      }
      if (enemy.x + enemy.w > enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.direction = -1;
      }
    });

    for (const enemy of state.enemies[roomIndex]) {
      if (overlaps(player, enemy)) {
        loseLife(state);
        return state;
      }
    }

    if (overlaps(player, room.exit)) {
      const remaining = getRemainingTreasures(state);
      if (remaining > 0) {
        state.message = `Zostało skarbów: ${remaining}`;
      } else {
        state.score += 500;
        if (roomIndex === rooms.length - 1) {
          state.status = 'won';
          state.message = 'Wszystkie skarby odzyskane!';
        } else {
          loadRoom(state, roomIndex + 1);
        }
      }
    }

    return state;
  }

  const api = {
    VIEW_WIDTH,
    VIEW_HEIGHT,
    rooms,
    overlaps,
    createInitialState,
    getRemainingTreasures,
    tryUnlockDoor,
    updateGame
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.TempleEngine = api;
})();
