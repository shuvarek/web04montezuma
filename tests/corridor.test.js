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

test('skok unosi Chłopka, a cień się zmniejsza i pozwala wylądować', () => {
  const state = corridor.createInitialState();
  const groundY = state.player.y;
  assert.equal(corridor.getJumpHeight(state), 0);
  assert.equal(corridor.getShadowScale(state), 1);
  corridor.update(state, { jumpPressed: true, deltaTime: 1 / 60 });
  assert.equal(state.player.onGround, false);
  assert.ok(state.player.y < groundY);
  assert.ok(corridor.getJumpHeight(state) > 0);
  assert.ok(corridor.getShadowScale(state) < 1);
  for (let frame = 0; frame < 120; frame += 1) corridor.update(state, { deltaTime: 1 / 60 });
  assert.equal(state.player.onGround, true);
  assert.equal(state.player.y, corridor.GROUND_Y + corridor.PLAYER_FOOT_OFFSET - state.player.h);
  assert.equal(corridor.getShadowScale(state), 1);
});
