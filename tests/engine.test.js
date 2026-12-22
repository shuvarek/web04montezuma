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

test('stan początkowy zaczyna się z trzema życiami', () => {
  const state = engine.createInitialState();
  assert.equal(state.roomIndex, 0);
  assert.equal(state.lives, 3);
  assert.equal(state.status, 'playing');
  assert.equal(engine.rooms.length, 3);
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

test('wyjście po zebraniu skarbu prowadzi do następnego pokoju', () => {
  const state = engine.createInitialState();
  state.collectedTreasures[0][0] = true;
  const exit = engine.rooms[0].exit;
  state.player.x = exit.x;
  state.player.y = exit.y;
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 1);
  assert.equal(state.score, 500);
});

test('wyjście pozostaje zablokowane bez wszystkich skarbów', () => {
  const state = engine.createInitialState();
  const exit = engine.rooms[0].exit;
  state.player.x = exit.x;
  state.player.y = exit.y;
  engine.updateGame(state, input());
  assert.equal(state.roomIndex, 0);
  assert.match(state.message, /Zostało skarbów/);
});

test('zejście z ostatniego pokoju kończy grę wygraną', () => {
  const state = engine.createInitialState();
  state.roomIndex = engine.rooms.length - 1;
  state.collectedTreasures[state.roomIndex] = state.collectedTreasures[state.roomIndex].map(() => true);
  const exit = engine.rooms[state.roomIndex].exit;
  state.player.x = exit.x;
  state.player.y = exit.y;
  engine.updateGame(state, input());
  assert.equal(state.status, 'won');
  assert.equal(state.score, 500);
});
