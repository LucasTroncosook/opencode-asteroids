'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Skins ─────────────────────────────────────────────────────────────────────
const SKINS = [
  { name: 'Clásica', stroke: '#ffffff', flame: 'rgba(255, 130, 0, 0.85)',   boostFlame: 'rgba(0, 220, 255, 0.9)',   shape: 'classic', scale: 1, scoreMultiplier: 1 },
  { name: 'Neón',    stroke: '#00ffff', flame: 'rgba(120, 255, 255, 0.9)',  boostFlame: 'rgba(255, 255, 255, 0.95)', shape: 'classic', scale: 1, scoreMultiplier: 1 },
  { name: 'Fénix',   stroke: '#ff7043', flame: 'rgba(255, 220, 80, 0.9)',   boostFlame: 'rgba(255, 120, 0, 0.95)',  shape: 'delta',   scale: 1, scoreMultiplier: 1 },
  { name: 'Lima',    stroke: '#b6ff4a', flame: 'rgba(80, 255, 140, 0.85)',  boostFlame: 'rgba(220, 255, 120, 0.95)', shape: 'delta',   scale: 1, scoreMultiplier: 1 },
  { name: 'Morada',  stroke: '#c084fc', flame: 'rgba(216, 130, 255, 0.9)',  boostFlame: 'rgba(255, 180, 255, 0.95)', shape: 'classic', scale: 2, scoreMultiplier: 2 },
];
const SKIN_STORAGE_KEY = 'asteroids_skin';

function loadSkinIndex() {
  try {
    const raw = localStorage.getItem(SKIN_STORAGE_KEY);
    if (raw === null) return 0;
    const idx = Number(raw);
    if (Number.isInteger(idx) && idx >= 0 && idx < SKINS.length) return idx;
  } catch (_) {
    // localStorage no disponible
  }
  return 0;
}

function saveSkinIndex(idx) {
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, String(idx));
  } catch (_) {
    // localStorage no disponible
  }
}

let currentSkinIndex = loadSkinIndex();
const currentSkin = () => SKINS[currentSkinIndex];

function cycleSkin() {
  currentSkinIndex = (currentSkinIndex + 1) % SKINS.length;
  saveSkinIndex(currentSkinIndex);
  if (ship && !ship.dead) {
    ship.radius = 12 * (currentSkin().scale || 1);
  }
}

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII  = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS = [0, 100, 50, 20];  // puntos por tamaño

// ── Estrella fugaz (asteroide especial) ──────────────────────────────────────
const SHOOTING_STAR_SPEED     = 280;  // px/s, mucho más rápido que asteroides normales
const SHOOTING_STAR_RADIUS    = 11;
const SHOOTING_STAR_TTL       = 2.8;  // segundos antes de desaparecer
const SHOOTING_STAR_POINTS    = 150;
const SHOOTING_STAR_SPAWN_MIN = 8;    // segundos (mínimo entre apariciones)
const SHOOTING_STAR_SPAWN_MAX = 16;   // segundos (máximo entre apariciones)

class Asteroid {
  constructor(x, y, size = 3) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.radius = RADII[size];
    this.points = POINTS[size];
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

class ShootingStar {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.radius = SHOOTING_STAR_RADIUS;
    this.points = SHOOTING_STAR_POINTS;
    this.dead = false;
    this.isShootingStar = true;
    this.size = 1; // usado para calcular partículas de explosión

    const speed = SHOOTING_STAR_SPEED + rand(-20, 20);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rot = angle;
    this.ttl = SHOOTING_STAR_TTL;
    this.life = SHOOTING_STAR_TTL;

    // Forma de estrella pequeña (4 puntas)
    this.verts = [];
    const spikes = 4;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? this.radius : this.radius * 0.45;
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  split() {
    return [];
  }

  draw() {
    const alpha = Math.max(0.25, Math.min(1, this.ttl / (this.life * 0.35)));

    ctx.save();
    ctx.translate(this.x, this.y);

    // Estela detrás del movimiento
    const tail = 28;
    const nx = -Math.cos(this.rot);
    const ny = -Math.sin(this.rot);
    ctx.strokeStyle = `rgba(255, 220, 120, ${0.55 * alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nx * this.radius, ny * this.radius);
    ctx.lineTo(nx * tail, ny * tail);
    ctx.stroke();

    // Núcleo/estrella
    ctx.rotate(this.rot);
    ctx.strokeStyle = `rgba(255, 245, 170, ${alpha.toFixed(2)})`;
    ctx.fillStyle = `rgba(255, 230, 120, ${(0.12 * alpha).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Ship ──────────────────────────────────────────────────────────────────────
const SPEED_BOOST_DURATION = 5;   // segundos
const SPEED_BOOST_MULT     = 2;   // multiplicador de empuje
const TRIPLE_SHOT_DURATION = 5;   // segundos
const TRIPLE_SHOT_SPREAD   = 0.12; // radianes (~7°), abanico estrecho
const SHIELD_DURATION      = 6;    // segundos de escudo al recogerlo

class Ship {
  constructor() { this.reset(); }

  reset() {
    const scale = currentSkin().scale || 1;
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12 * scale;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.speedBoost    = 0;
    this.tripleShot    = 0;
    this.shield        = 0;
    this.dead          = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedBoost    > 0) this.speedBoost     = Math.max(0, this.speedBoost - dt);
    if (this.tripleShot    > 0) this.tripleShot     = Math.max(0, this.tripleShot - dt);
    if (this.shield        > 0) this.shield         = Math.max(0, this.shield - dt);

    const ROT   = 3.5;   // rad/s
    const THRUST = 260;  // px/s²
    const DRAG   = 0.987;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      const thrust = this.speedBoost > 0 ? THRUST * SPEED_BOOST_MULT : THRUST;
      this.vx += Math.cos(this.angle) * thrust * dt;
      this.vy += Math.sin(this.angle) * thrust * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const scale = currentSkin().scale || 1;
    const NOSE = 21 * scale;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;
    if (this.tripleShot > 0) {
      return [
        new Bullet(ox, oy, this.angle - TRIPLE_SHOT_SPREAD),
        new Bullet(ox, oy, this.angle),
        new Bullet(ox, oy, this.angle + TRIPLE_SHOT_SPREAD),
      ];
    }
    return [new Bullet(ox, oy, this.angle)];
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    const skin = currentSkin();
    const s = skin.scale || 1;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Escudo protector (absorbe un impacto)
    if (this.shield > 0) {
      const blink = this.shield < 1.2 && Math.floor(this.shield * 10) % 2 === 0;
      if (!blink) {
        ctx.strokeStyle = 'rgba(0, 220, 255, 0.95)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 8 * s, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.rotate(this.angle);
    ctx.strokeStyle = skin.stroke;
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';

    // Silueta según skin (tamaño según scale, hitbox acorde)
    ctx.beginPath();
    if (skin.shape === 'delta') {
      ctx.moveTo( 20 * s,  0);       // nariz
      ctx.lineTo(-12 * s, -10 * s);  // ala izquierda
      ctx.lineTo( -4 * s,  0);       // muesca trasera
      ctx.lineTo(-12 * s,  10 * s);  // ala derecha
    } else {
      ctx.moveTo( 20 * s,  0);      // nariz
      ctx.lineTo(-12 * s, -9 * s);  // ala izquierda
      ctx.lineTo( -7 * s,  0);      // muesca trasera
      ctx.lineTo(-12 * s,  9 * s);  // ala derecha
    }
    ctx.closePath();
    ctx.stroke();

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      ctx.beginPath();
      ctx.moveTo(-8 * s, -4 * s);
      ctx.lineTo(-8 * s - rand(6, 14) * s, 0);
      ctx.lineTo(-8 * s,  4 * s);
      ctx.strokeStyle = this.speedBoost > 0 ? skin.boostFlame : skin.flame;
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// ── Power-up ──────────────────────────────────────────────────────────────────
const POWERUP_DROP_CHANCE = 0.15; // probabilidad al destruir un asteroide
const POWERUP_TTL         = 10;   // segundos en pantalla

class PowerUp {
  constructor(x, y, type = 'speed') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = 13;
    this.ttl = POWERUP_TTL;
    this.dead = false;

    // Deriva leve
    const angle = rand(0, Math.PI * 2);
    const speed = rand(10, 25);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    // Parpadeo cuando queda poco tiempo en pantalla
    if (this.ttl < 2 && Math.floor(this.ttl * 10) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    const color = this.type === 'triple' ? '#f0f' : (this.type === 'shield' ? '#6cf' : '#0ff');
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';

    // Círculo exterior
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (this.type === 'shield') {
      // Icono de escudo
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(6, -3);
      ctx.lineTo(5, 3);
      ctx.lineTo(0, 8);
      ctx.lineTo(-5, 3);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.stroke();
    } else if (this.type === 'triple') {
      // Icono de abanico (3 disparos)
      ctx.beginPath();
      ctx.moveTo(-6, 6); ctx.lineTo(-2, -7);
      ctx.moveTo(0, 7);  ctx.lineTo(0, -8);
      ctx.moveTo(6, 6);  ctx.lineTo(2, -7);
      ctx.stroke();
    } else {
      // Icono de rayo (velocidad)
      ctx.beginPath();
      ctx.moveTo(3, -8);
      ctx.lineTo(-4, 1);
      ctx.lineTo(0, 1);
      ctx.lineTo(-3, 8);
      ctx.lineTo(4, -1);
      ctx.lineTo(0, -1);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, powerUps;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;
let shootingStarTimer;

function scorePoints(base) {
  const mult = currentSkin().scoreMultiplier || 1;
  return base * mult;
}

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function spawnShootingStar() {
  // Aparece desde un borde y cruza la pantalla rápidamente
  const edge = randInt(0, 3);
  let x, y;
  if (edge === 0) { x = -SHOOTING_STAR_RADIUS; y = rand(0, H); }
  else if (edge === 1) { x = W + SHOOTING_STAR_RADIUS; y = rand(0, H); }
  else if (edge === 2) { x = rand(0, W); y = -SHOOTING_STAR_RADIUS; }
  else { x = rand(0, W); y = H + SHOOTING_STAR_RADIUS; }

  const tx = rand(W * 0.2, W * 0.8);
  const ty = rand(H * 0.2, H * 0.8);
  const angle = Math.atan2(ty - y, tx - x);
  asteroids.push(new ShootingStar(x, y, angle));
}

function initGame() {
  ship      = new Ship();
  bullets   = [];
  asteroids = [];
  particles = [];
  powerUps  = [];
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets   = [];
  particles = [];
  powerUps  = [];
  ship.reset();
  shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  spawnAsteroids(3 + level);
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  ship.speedBoost = 0;
  ship.tripleShot = 0;
  ship.shield = 0;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function update(dt) {
  // Cambio de skin (persiste en localStorage)
  if (state === 'playing' && pressed('KeyC')) cycleSkin();

  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    asteroids = asteroids.filter(a => !a.dead);
    powerUps.forEach(p => p.update(dt));
    powerUps = powerUps.filter(p => !p.dead);
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  // Aparición periódica de estrella fugaz
  shootingStarTimer -= dt;
  if (shootingStarTimer <= 0) {
    spawnShootingStar();
    shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  }

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  powerUps.forEach(p => p.update(dt));

  bullets   = bullets.filter(b => !b.dead);
  particles = particles.filter(p => !p.dead);
  powerUps  = powerUps.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += scorePoints(a.points || POINTS[a.size] || 0);
        explode(a.x, a.y, (a.size || 1) * 5);
        if (!a.isShootingStar && Math.random() < POWERUP_DROP_CHANCE) {
          const r = Math.random();
          let type = 'speed';
          if (r < 0.33) type = 'speed';
          else if (r < 0.66) type = 'shield';
          else type = 'triple';
          powerUps.push(new PowerUp(a.x, a.y, type));
        }
        newAsteroids.push(...a.split());
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead);
  bullets   = bullets.filter(b => !b.dead);

  // Nave vs power-up
  for (const p of powerUps) {
    if (!p.dead && !ship.dead && dist(ship, p) < ship.radius + p.radius) {
      p.dead = true;
      if (p.type === 'shield') {
        ship.shield = SHIELD_DURATION;
      } else if (p.type === 'triple') {
        ship.tripleShot = TRIPLE_SHOT_DURATION;
      } else {
        ship.speedBoost = SPEED_BOOST_DURATION;
      }
      explode(p.x, p.y, 6);
    }
  }
  powerUps = powerUps.filter(p => !p.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0) {
    for (const a of asteroids) {
      if (!a.dead && dist(ship, a) < ship.radius + a.radius * 0.82) {
        if (ship.shield > 0) {
          // El escudo absorbe el impacto y destruye la amenaza
          ship.shield = 0;
          a.dead = true;
          score += scorePoints(a.points || POINTS[a.size] || 0);
          explode(a.x, a.y, (a.size || 1) * 5);
          if (!a.isShootingStar && Math.random() < POWERUP_DROP_CHANCE) {
            const r = Math.random();
            let type = 'speed';
            if (r < 0.33) type = 'speed';
            else if (r < 0.66) type = 'shield';
            else type = 'triple';
            powerUps.push(new PowerUp(a.x, a.y, type));
          }
          newAsteroids.push(...a.split());
        } else {
          killShip();
        }
        break;
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  const skin = currentSkin();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = skin.stroke;
  ctx.lineWidth   = 1.2;
  ctx.lineJoin    = 'round';
  ctx.beginPath();
  if (skin.shape === 'delta') {
    ctx.moveTo( 9,  0);
    ctx.lineTo(-6, -5.5);
    ctx.lineTo(-2,  0);
    ctx.lineTo(-6,  5.5);
  } else {
    ctx.moveTo( 9,  0);
    ctx.lineTo(-6, -5);
    ctx.lineTo(-3,  0);
    ctx.lineTo(-6,  5);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  const skin = currentSkin();

  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '12px monospace';
  const mult = skin.scoreMultiplier > 1 ? `  x${skin.scoreMultiplier} PTS` : '';
  ctx.fillText(`SKIN  ${skin.name}${mult}  (C)`, 14, 42);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

  // Barra de tiempo del power-up de velocidad
  if (ship.speedBoost > 0 && !ship.dead) {
    const barW = 120;
    const barH = 8;
    const barX = 14;
    const barY = 60;
    const ratio = Math.max(0, Math.min(1, ship.speedBoost / SPEED_BOOST_DURATION));

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0ff';
    ctx.font = '12px monospace';
    ctx.fillText(`VELOCIDAD ${ship.speedBoost.toFixed(1)}s`, barX, barY - 4);

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#0ff';
    ctx.fillRect(barX, barY, barW * ratio, barH);
  }

  // Barra de tiempo del power-up de triple disparo
  if (ship.tripleShot > 0 && !ship.dead) {
    const barW = 120;
    const barH = 8;
    const barX = 14;
    const barY = ship.speedBoost > 0 ? 84 : 60;
    const ratio = Math.max(0, Math.min(1, ship.tripleShot / TRIPLE_SHOT_DURATION));

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f0f';
    ctx.font = '12px monospace';
    ctx.fillText(`TRIPLE x3 ${ship.tripleShot.toFixed(1)}s`, barX, barY - 4);

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#f0f';
    ctx.fillRect(barX, barY, barW * ratio, barH);
  }

  // Barra de tiempo del escudo
  if (ship.shield > 0 && !ship.dead) {
    const barW = 120;
    const barH = 8;
    const barX = 14;
    let barY = 60;
    if (ship.speedBoost > 0 && ship.tripleShot > 0) barY = 108;
    else if (ship.speedBoost > 0 || ship.tripleShot > 0) barY = 84;

    const ratio = Math.max(0, Math.min(1, ship.shield / SHIELD_DURATION));

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6cf';
    ctx.font = '12px monospace';
    ctx.fillText(`ESCUDO ${ship.shield.toFixed(1)}s`, barX, barY - 4);

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#6cf';
    ctx.fillRect(barX, barY, barW * ratio, barH);
  }
}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  powerUps.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  bullets.forEach(b => b.draw());
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}  —  C: SKIN (${currentSkin().name})  —  ESPACIO REINICIA`);
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
