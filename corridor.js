(() => {
  'use strict';

  const WORLD_WIDTH = 6000;
  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 540;
  const GROUND_Y = 500;
  const PLAYER_WIDTH = 60;
  const PLAYER_HEIGHT = 84;
  const PLAYER_FOOT_OFFSET = 6;
  const WALK_SPEED = 240;
  const GRAVITY = 1800;
  const JUMP_SPEED = 650;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function getJumpHeight(state) {
    return Math.max(0, GROUND_Y + PLAYER_FOOT_OFFSET - (state.player.y + state.player.h));
  }

  function getShadowScale(state) {
    return Math.max(0.35, 1 - getJumpHeight(state) / 200);
  }

  function isChunkVisible(start, end, cameraX, viewWidth = VIEW_WIDTH) {
    return start < cameraX + viewWidth && end > cameraX;
  }

  function createInitialState() {
    return {
      player: {
        x: 120,
        y: GROUND_Y + PLAYER_FOOT_OFFSET - PLAYER_HEIGHT,
        w: PLAYER_WIDTH,
        h: PLAYER_HEIGHT,
        facing: 1,
        vy: 0,
        walkPhase: 0,
        moving: false,
        onGround: true,
        climbing: false
      },
      cameraX: 0
    };
  }

  function update(state, input = {}) {
    const deltaTime = input.deltaTime || 1 / 60;
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const player = state.player;
    if (input.jumpPressed && player.onGround) {
      player.vy = -JUMP_SPEED;
      player.onGround = false;
    }
    if (!player.onGround) {
      player.y += player.vy * deltaTime;
      player.vy += GRAVITY * deltaTime;
      if (player.y + player.h >= GROUND_Y + PLAYER_FOOT_OFFSET && player.vy > 0) {
        player.y = GROUND_Y + PLAYER_FOOT_OFFSET - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
    player.moving = direction !== 0;
    if (direction !== 0) {
      player.facing = direction;
      player.x += direction * WALK_SPEED * deltaTime;
      player.walkPhase = (player.walkPhase + deltaTime * 10.8) % (Math.PI * 2);
    }
    player.x = clamp(player.x, 0, WORLD_WIDTH - player.w);
    state.cameraX = clamp(player.x - 360, 0, WORLD_WIDTH - VIEW_WIDTH);
    return state;
  }

  const api = {
    WORLD_WIDTH,
    VIEW_WIDTH,
    VIEW_HEIGHT,
    GROUND_Y,
    PLAYER_WIDTH,
    PLAYER_HEIGHT,
    PLAYER_FOOT_OFFSET,
    WALK_SPEED,
    GRAVITY,
    JUMP_SPEED,
    clamp,
    getJumpHeight,
    getShadowScale,
    isChunkVisible,
    createInitialState,
    update
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.CorridorEngine = api;
})();
