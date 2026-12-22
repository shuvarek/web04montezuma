const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');

function placePlayerAtDoor(state) {
  const door = engine.rooms[0].doors[0];
  state.player.x = door.x - state.player.w;
  state.player.y = door.y + door.h - state.player.h;
  state.player.onGround = true;
}

test('drzwi otwierają się automatycznie po podejściu z kluczem', () => {
  const state = engine.createInitialState();
  state.keys = 1;
  placePlayerAtDoor(state);
  engine.updateGame(state, {});
  assert.equal(state.unlockedDoors[0][0], true);
  assert.equal(state.keys, 0);
  assert.equal(state.score, 50);
});

test('drzwi pozostają zamknięte bez klucza', () => {
  const state = engine.createInitialState();
  placePlayerAtDoor(state);
  engine.updateGame(state, {});
  assert.equal(state.unlockedDoors[0][0], false);
  assert.equal(state.message, 'Potrzebujesz klucza');
});
