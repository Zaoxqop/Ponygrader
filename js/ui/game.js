const WIDTH = 800;
const HEIGHT = 240;
const GROUND = 196;
const SPIKE_X = 70;

const GRAVITY = 0.6;
const JUMP_SPEED = 11.5;
const START_SPEED = 6;
const MAX_SPEED = 13;
const ACCELERATION = 0.0015;

const STAND = { w: 36, h: 44 };
const DUCK = { w: 48, h: 26 };

const COLORS = {
  purple: '#9b6bd6',
  purpleLight: '#b79bea',
  outline: '#5a3a96',
  green: '#5fd36b',
  belly: '#d3f0a0',
  ground: '#9c97c4',
};

let active = null;
let message = '';

function pad(value) {
  return String(Math.floor(value)).padStart(5, '0');
}

function random(min, max) {
  return min + Math.random() * (max - min);
}

function triangle(ctx, color, a, b, c) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.fill();
}

function ellipse(ctx, fill, cx, cy, rx, ry, stroke) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawSpikeSprite(ctx, { legPhase, airborne, dead }) {
  triangle(ctx, COLORS.green, [4, 26], [-3, 20], [6, 19]);
  triangle(ctx, COLORS.green, [7, 20], [2, 11], [12, 15]);

  ctx.fillStyle = COLORS.purple;
  ctx.beginPath();
  ctx.moveTo(6, 34);
  ctx.quadraticCurveTo(-8, 34, -10, 42);
  ctx.quadraticCurveTo(-2, 40, 8, 42);
  ctx.closePath();
  ctx.fill();
  triangle(ctx, COLORS.green, [-10, 42], [-14, 36], [-6, 38]);

  const frontLift = airborne ? 5 : legPhase === 0 ? 4 : 0;
  const backLift = airborne ? 5 : legPhase === 1 ? 4 : 0;
  ellipse(ctx, COLORS.purple, 24, 40.5 - frontLift, 7, 3.5, COLORS.outline);
  ellipse(ctx, COLORS.purple, 11, 40.5 - backLift, 7, 3.5, COLORS.outline);

  ellipse(ctx, COLORS.purple, 17, 31, 13, 12, COLORS.outline);
  ellipse(ctx, COLORS.belly, 22, 32, 6, 9);

  triangle(ctx, COLORS.green, [9, 12], [9, -2], [18, 4]);
  triangle(ctx, COLORS.green, [16, 5], [21, -7], [26, 2]);
  triangle(ctx, COLORS.green, [23, 2], [30, -4], [31, 6]);
  ellipse(ctx, COLORS.purple, 24, 14, 12, 11, COLORS.outline);
  ellipse(ctx, COLORS.purpleLight, 33, 18, 4, 3);

  if (dead) {
    ctx.strokeStyle = '#2a1650';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 8);
    ctx.lineTo(33, 15);
    ctx.moveTo(33, 8);
    ctx.lineTo(26, 15);
    ctx.stroke();
  } else {
    ellipse(ctx, '#ffffff', 29.5, 12, 4.5, 5);
    ellipse(ctx, '#3cc760', 31, 12.5, 2.6, 2.8);
    ellipse(ctx, '#10061f', 31.6, 12.5, 1.3, 1.5);
    ctx.strokeStyle = COLORS.outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 6.5);
    ctx.lineTo(34, 9);
    ctx.stroke();
  }
}

function drawCactus(ctx, obstacle) {
  const top = GROUND - obstacle.h;
  for (let i = 0; i < obstacle.count; i += 1) {
    const x = obstacle.x + i * 18;
    ctx.fillStyle = '#3fae6a';
    ctx.beginPath();
    ctx.roundRect(x + 3, top, 10, obstacle.h, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x - 1, top + obstacle.h * 0.35, 5, 14, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x + 12, top + obstacle.h * 0.2, 5, 14, 2);
    ctx.fill();
  }
}

function drawParasprite(ctx, obstacle, frame) {
  const cx = obstacle.x + obstacle.w / 2;
  const cy = GROUND - obstacle.y - obstacle.h / 2;
  const flap = Math.floor(frame / 5) % 2 === 0 ? -9 : 5;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy - 6, 10, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + 5, cy - 6, 8, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.ellipse(-3, flap, 9, 4, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();
  ctx.restore();

  ellipse(ctx, '#ff8fcf', cx, cy, 14, 9, '#b9488f');
  ellipse(ctx, '#ffffff', cx + 7, cy - 2, 3.5, 3.5);
  ellipse(ctx, '#2a0f3a', cx + 8, cy - 2, 1.6, 1.6);
  ellipse(ctx, '#ffd36a', cx - 8, cy + 3, 3, 2);
}

function createRun(canvas, onOver) {
  const ctx = canvas.getContext('2d');
  const stars = Array.from({ length: 30 }, () => ({ x: random(0, WIDTH), y: random(8, 120), r: random(0.6, 1.6) }));
  const clouds = Array.from({ length: 4 }, () => ({ x: random(0, WIDTH), y: random(24, 90), w: random(40, 70) }));
  const pebbles = Array.from({ length: 24 }, () => ({ x: random(0, WIDTH), y: random(6, 22), w: random(2, 7) }));

  let status = 'idle';
  let stopped = false;
  let rafId = 0;
  let lastTime = performance.now();
  let frame = 0;
  let speed = START_SPEED;
  let distance = 0;
  let score = 0;
  let nextSpawn = 520;
  let obstacles = [];
  const spike = { height: 0, velocity: 0, ducking: false };

  function onGround() {
    return spike.height === 0;
  }

  function jump() {
    if (status === 'over') {
      return;
    }
    if (status === 'idle') {
      status = 'running';
    }
    if (onGround()) {
      spike.velocity = JUMP_SPEED;
      spike.height = 0.01;
    }
  }

  function duck(isDucking) {
    spike.ducking = isDucking;
  }

  function spawn() {
    const canFly = score > 250 && Math.random() < 0.35;
    if (canFly) {
      const low = Math.random() < 0.4;
      obstacles.push({ type: 'bird', x: WIDTH + 10, w: 34, h: 22, y: low ? 6 : 34 });
    } else {
      const count = Math.random() < 0.6 ? 1 : Math.random() < 0.6 ? 2 : 3;
      obstacles.push({
        type: 'cactus', x: WIDTH + 10, count, w: count * 18 - 2, h: Math.round(random(32, 50)), y: 0,
      });
    }
    nextSpawn = speed * 26 + 130 + random(0, 320);
  }

  function hitBox() {
    const size = spike.ducking && onGround() ? DUCK : STAND;
    const bottom = GROUND - spike.height;
    return { left: SPIKE_X + 6, right: SPIKE_X + size.w - 6, top: bottom - size.h + 5, bottom: bottom - 2 };
  }

  function collides() {
    const box = hitBox();
    return obstacles.some((o) => {
      const left = o.x + 3;
      const right = o.x + o.w - 3;
      const bottom = GROUND - o.y - 2;
      const top = GROUND - o.y - o.h + 3;
      return box.left < right && box.right > left && box.top < bottom && box.bottom > top;
    });
  }

  function die() {
    status = 'over';
    const finalScore = Math.floor(score);
    setTimeout(() => {
      if (!stopped) {
        onOver(finalScore);
      }
    }, 800);
  }

  function update(dt) {
    speed = Math.min(MAX_SPEED, speed + ACCELERATION * dt);
    distance += speed * dt;
    score = distance * 0.1;
    frame += dt;

    if (!onGround()) {
      const gravity = spike.ducking ? GRAVITY * 3 : GRAVITY;
      spike.velocity -= gravity * dt;
      spike.height += spike.velocity * dt;
      if (spike.height <= 0) {
        spike.height = 0;
        spike.velocity = 0;
      }
    }

    nextSpawn -= speed * dt;
    if (nextSpawn <= 0) {
      spawn();
    }
    for (const obstacle of obstacles) {
      obstacle.x -= speed * dt;
    }
    obstacles = obstacles.filter((o) => o.x + o.w > -30);

    for (const cloud of clouds) {
      cloud.x -= speed * 0.15 * dt;
      if (cloud.x + cloud.w < 0) {
        cloud.x = WIDTH + random(0, 100);
        cloud.y = random(24, 90);
      }
    }
    for (const pebble of pebbles) {
      pebble.x -= speed * dt;
      if (pebble.x + pebble.w < 0) {
        pebble.x = WIDTH + random(0, 60);
      }
    }

    if (collides()) {
      die();
    }
  }

  function drawSpike() {
    const dead = status === 'over';
    const legPhase = Math.floor(frame / 6) % 2;
    const airborne = !onGround();
    const ducking = spike.ducking && !airborne && status !== 'idle';

    ctx.save();
    if (ducking) {
      ctx.translate(SPIKE_X, GROUND);
      ctx.scale(1.3, 0.6);
      ctx.translate(0, -STAND.h);
    } else {
      ctx.translate(SPIKE_X, GROUND - spike.height - STAND.h);
    }
    drawSpikeSprite(ctx, { legPhase, airborne, dead });
    ctx.restore();
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#0d0a20');
    sky.addColorStop(1, '#241a4a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (const star of stars) {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(181, 123, 255, 0.18)';
    for (const cloud of clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.w / 2, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + cloud.w * 0.2, cloud.y - 7, cloud.w / 3, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, GROUND, WIDTH, 2);
    for (const pebble of pebbles) {
      ctx.fillRect(pebble.x, GROUND + pebble.y, pebble.w, 2);
    }

    for (const obstacle of obstacles) {
      if (obstacle.type === 'cactus') {
        drawCactus(ctx, obstacle);
      } else {
        drawParasprite(ctx, obstacle, frame);
      }
    }
    drawSpike();

    ctx.font = '16px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.ground;
    ctx.fillText(`HI ${pad(state.dinoBest || 0)}   ${pad(score)}`, WIDTH - 16, 28);

    ctx.textAlign = 'center';
    ctx.font = '700 20px "Segoe UI", sans-serif';
    ctx.fillStyle = '#f1efff';
    if (status === 'idle') {
      ctx.fillText('Натисни пробіл або клікни, щоб Spike побіг', WIDTH / 2, 90);
    } else if (status === 'over') {
      ctx.fillText('Game over', WIDTH / 2, 90);
    }
  }

  function frameLoop(now) {
    if (stopped || !canvas.isConnected) {
      return;
    }
    const dt = Math.min((now - lastTime) / 16.667, 2.5);
    lastTime = now;
    if (status === 'running') {
      update(dt);
    } else {
      frame += dt;
    }
    draw();
    rafId = requestAnimationFrame(frameLoop);
  }

  rafId = requestAnimationFrame(frameLoop);

  return {
    canvas,
    jump,
    duck,
    stop() {
      stopped = true;
      cancelAnimationFrame(rafId);
    },
  };
}

window.addEventListener('keydown', (event) => {
  if (!active || !active.canvas.isConnected) {
    return;
  }
  if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
    event.preventDefault();
    active.jump();
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    event.preventDefault();
    active.duck(true);
  }
});

window.addEventListener('keyup', (event) => {
  if (!active || !active.canvas.isConnected) {
    return;
  }
  if (event.code === 'Space') {
    event.preventDefault();
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    active.duck(false);
  }
});

function renderGame(rerender) {
  if (active) {
    active.stop();
  }

  const canvas = h('canvas', { class: 'dino', width: WIDTH, height: HEIGHT });
  const run = createRun(canvas, (score) => {
    const reward = finishRun(score);
    message = `Забіг: ${score} очок. +${reward.toFixed(2)} монети`;
    rerender();
  });
  active = run;
  canvas.onpointerdown = () => run.jump();

  return h('section', { class: 'game' },
    h('p', { class: 'muted' }, `↑ — стрибок, ↓ — присісти · ${GAME_REWARD_PER_100.toFixed(2)} монети за 100 очок`),
    canvas,
    h('p', { class: 'game__message' }, message),
  );
}
