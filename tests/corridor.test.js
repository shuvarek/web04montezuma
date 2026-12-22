const test = require('node:test');
const assert = require('node:assert/strict');
const corridor = require('../corridor.js');

test('Chłopek jest dwukrotnie większy niż w poprzednim prototypie', () => {
  const state = corridor.createInitialState();
  assert.equal(state.player.w, 60);
  assert.equal(state.player.h, 84);
});

test('chodzenie w prawo przesuwa kamerę', () => {
  const state = corridor.createInitialState();
  state.player.x = 500;
  corridor.update(state, { right: true, deltaTime: 1 });
  assert.equal(state.player.x, 740);
  assert.equal(state.cameraX, 380);
  assert.equal(state.player.moving, true);
});

test('chodzenie w lewo zmienia kierunek postaci', () => {
  const state = corridor.createInitialState();
  corridor.update(state, { left: true, deltaTime: 0.5 });
  assert.equal(state.player.x, 0);
  assert.equal(state.player.facing, -1);
});

test('kamera i postać zatrzymują się na końcu korytarza', () => {
  const state = corridor.createInitialState();
  state.player.x = corridor.WORLD_WIDTH - state.player.w;
  corridor.update(state, { right: true, deltaTime: 1 });
  assert.equal(state.player.x, corridor.WORLD_WIDTH - state.player.w);
  assert.equal(state.cameraX, corridor.WORLD_WIDTH - corridor.VIEW_WIDTH);
});

test('animacja chodu zależy od upływu czasu', () => {
  const state = corridor.createInitialState();
  corridor.update(state, { right: true, deltaTime: 0.5 });
  assert.equal(state.player.walkPhase, 5.4);
});
