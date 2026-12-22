const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');

function input(overrides = {}) {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    actionPressed: false,
    ...overrides
  };
}

test('overlaps wykrywa zachodzenie prostokątów', () => {
  assert.equal(engine.overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), true);
  assert.equal(engine.overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }), false);
});

test('stan początkowy zaczyna się z trzema życiami i sześcioma komnatami', () => {
  const state = engine.createInitialState();
  assert.equal(state.roomIndex, 0);
  assert.equal(state.lives, 3);
  assert.equal(state.status, 'playing');
  assert.equal(engine.rooms.length, 6);
  assert.equal(state.visitedRooms[0], true);
  assert.equal(state.quests.length, 3);
});

test('start nie powoduje natychmiastowego przejścia do innej komnaty', () => {
  const state = engine.createInitialState();
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 0);
});

test('klucz zostaje zebrany i dodany do ekwipunku', () => {
  const state = engine.createInitialState();
  const key = engine.rooms[0].keys[0];
  state.player.x = key.x;
  state.player.y = key.y;
  engine.updateGame(state, input());
  assert.equal(state.keys, 1);
  assert.equal(state.collectedKeys[0][0], true);
  assert.equal(state.score, 50);
});

test('drzwi wymagają klucza i zużywają go po odblokowaniu', () => {
  const state = engine.createInitialState();
  const door = engine.rooms[0].doors[0];
  state.player.x = door.x - state.player.w;
  state.player.y = door.y + door.h - state.player.h;
  assert.equal(engine.tryUnlockDoor(state), true);
  assert.equal(state.unlockedDoors[0][0], false);
  state.keys = 1;
  assert.equal(engine.tryUnlockDoor(state), true);
  assert.equal(state.keys, 0);
  assert.equal(state.unlockedDoors[0][0], true);
  assert.equal(state.score, 50);
});

test('drabina pozwala wejść na wyższy poziom', () => {
  const state = engine.createInitialState();
  const ladder = engine.rooms[0].ladders[0];
  state.player.x = ladder.x;
  state.player.y = ladder.y + ladder.h - state.player.h;
  const previousY = state.player.y;
  engine.updateGame(state, input({ up: true }));
  assert.equal(state.player.climbing, true);
  assert.equal(state.player.y, previousY - 3);
});

test('kontakt z przeciwnikiem kosztuje życie i resetuje pozycję', () => {
  const state = engine.createInitialState();
  const enemy = state.enemies[0][0];
  state.player.x = enemy.x;
  state.player.y = enemy.y;
  engine.updateGame(state, input());
  assert.equal(state.lives, 2);
  assert.equal(state.player.x, engine.rooms[0].spawn.x);
  assert.equal(state.player.y, engine.rooms[0].spawn.y);
});

test('przejście prowadzi do innej komnaty i zaznacza jej odwiedzenie', () => {
  const state = engine.createInitialState();
  const passage = engine.rooms[0].passages.find(item => item.targetRoom === 1);
  state.player.x = passage.x;
  state.player.y = passage.y;
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 1);
  assert.equal(state.visitedRooms[1], true);
  assert.equal(state.player.x, passage.targetSpawn.x);
});

test('przejście do serca wymaga trzech skarbów', () => {
  const state = engine.createInitialState();
  state.roomIndex = 2;
  const passage = engine.rooms[2].passages.find(item => item.requiresTreasures);
  state.player.x = passage.x;
  state.player.y = passage.y;
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 2);
  assert.match(state.message, /Potrzeba skarbów/);
});

test('sekret można odkryć i wejść do sekretnej komnaty', () => {
  const state = engine.createInitialState();
  state.roomIndex = 1;
  const secret = engine.rooms[1].secrets[0];
  state.player.x = secret.x;
  state.player.y = secret.y;
  engine.updateGame(state, input({ actionPressed: true }));
  assert.equal(state.secretsFound[1][0], true);
  state.passageCooldown = 0;
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 4);
  assert.equal(state.visitedRooms[4], true);
  assert.equal(state.quests[1].completed, true);
});

test('serce piramidy kończy grę po wykonaniu zadań', () => {
  const state = engine.createInitialState();
  state.roomIndex = 5;
  state.visitedRooms[4] = true;
  state.collectedTreasures[0][0] = true;
  state.collectedTreasures[1][0] = true;
  state.collectedTreasures[1][1] = true;
  const heart = engine.rooms[5].treasures[0];
  state.player.x = heart.x;
  state.player.y = heart.y;
  engine.updateGame(state, input());
  assert.equal(state.status, 'won');
  assert.equal(state.quests[2].completed, true);
});

test('serce piramidy pozostaje zamknięte bez odkrytej komnaty', () => {
  const state = engine.createInitialState();
  state.roomIndex = 5;
  state.collectedTreasures[0][0] = true;
  state.collectedTreasures[1][0] = true;
  state.collectedTreasures[1][1] = true;
  const heart = engine.rooms[5].treasures[0];
  state.player.x = heart.x;
  state.player.y = heart.y;
  engine.updateGame(state, input());
  assert.equal(state.status, 'playing');
  assert.match(state.message, /zamknięte/);
});
