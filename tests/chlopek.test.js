const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');
const chlopek = require('../chlopek.js');

test('Chłopek ma neutralną pozę bezczynności', () => {
  const pose = chlopek.poseFor({ onGround: true, climbing: false, moving: false, walkPhase: 1 });
  assert.deepEqual(pose, { legFront: 0, legBack: 0, armFront: 0, armBack: 0, bob: 0 });
});

test('Chłopek przyjmuje pozę skoku', () => {
  const pose = chlopek.poseFor({ onGround: false, climbing: false, moving: false, walkPhase: 0 });
  assert.deepEqual(pose, { legFront: -30, legBack: 30, armFront: -160, armBack: 160, bob: 0 });
});

test('Chłopek animuje kończyny podczas chodzenia', () => {
  const pose = chlopek.poseFor({ onGround: true, climbing: false, moving: true, walkPhase: Math.PI / 2 });
  assert.equal(pose.legFront, 35);
  assert.equal(pose.legBack, -35);
  assert.equal(pose.bob, 2);
});

test('silnik aktualizuje fazę animacji podczas ruchu', () => {
  const state = engine.createInitialState();
  state.player.onGround = true;
  engine.updateGame(state, { right: true });
  assert.equal(state.player.moving, true);
  assert.equal(state.player.walkPhase, 0.18);
});
