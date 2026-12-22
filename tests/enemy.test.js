const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');
const enemyRenderer = require('../enemy.js');

test('strażnik animuje kończyny podczas patrolu', () => {
  const pose = enemyRenderer.poseFor({ walkPhase: Math.PI / 2 });
  assert.equal(pose.legFront, 30);
  assert.equal(pose.legBack, -30);
  assert.equal(pose.bob, 2);
});

test('silnik aktualizuje fazę animacji przeciwnika', () => {
  const state = engine.createInitialState();
  engine.updateGame(state, {});
  assert.equal(state.enemies[0][0].walkPhase, 0.16);
});

test('fazę animacji strażnika można odnieść do czasu', () => {
  const state = engine.createInitialState();
  engine.updateGame(state, { deltaTime: 0.5 });
  assert.equal(state.enemies[0][0].walkPhase, 4.8);
});
