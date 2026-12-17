import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ==================== Seasons ====================
const SEASONS = [
  {
    name: 'بهار',
    ground: '#5a8f4a',
    groundDot: [90, 143, 74],
    sky: ['#2b5eb8', '#6cb3e0', '#cfe9f5'],
    grass: 0x5aa04a,
    leaf: 0x3a7a3a,
    fog: 0xc4e0ec,
    particles: null
  },
  {
    name: 'تابستان',
    ground: '#6a9a4a',
    groundDot: [110, 160, 80],
    sky: ['#1a4ab8', '#4aa8e0', '#d0e8f5'],
    grass: 0x6ab04a,
    leaf: 0x4a8a3a,
    fog: 0xc8e0ec,
    particles: null
  },
  {
    name: 'پاییز',
    ground: '#8a6a3a',
    groundDot: [150, 110, 60],
    sky: ['#8a5a3a', '#d0985a', '#f0d8a8'],
    grass: 0xc8883a,
    leaf: 0xd07020,
    fog: 0xe0b880,
    particles: null
  },
  {
    name: 'زمستان',
    ground: '#dce6f0',
    groundDot: [200, 210, 220],
    sky: ['#4a6a9a', '#8aa8c8', '#dfe8f0'],
    grass: 0xe0e8f0,
    leaf: 0x4a6a5a,
    fog: 0xd0dce8,
    particles: 'snow'
  }
];

const SEASON_LENGTH = 1500;

// ==================== Scene ====================
const scene = new THREE.Scene();

function makeSkyTexture(colors) {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.45, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 2, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

scene.background = makeSkyTexture(SEASONS[0].sky);
scene.fog = new THREE.Fog(SEASONS[0].fog, 50, 160);

// ==================== Renderer ====================
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

// ==================== Camera ====================
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
camera.position.set(0, 4.6, 9.5);
camera.lookAt(0, 1.6, -8);

// ==================== Lights ====================
scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x5a7a3a, 0.9));

const sun = new THREE.DirectionalLight(0xfff4d6, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -60; sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60; sun.shadow.camera.bottom = -60;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160;
sun.shadow.bias = -0.0004;
sun.position.set(18, 28, 12);
sun.target.position.set(0, 0, -25);
scene.add(sun, sun.target);

const rim = new THREE.DirectionalLight(0xaaddff, 0.4);
rim.position.set(-12, 14, -20);
scene.add(rim);

// ==================== Ground ====================
function makeGroundTexture(season) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 0, s, s);
  const [r, g, b] = season.groundDot;
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * s, y = Math.random() * s;
    const rad = 1 + Math.random() * 3;
    const sh = (Math.random() - 0.5) * 50;
    ctx.fillStyle = `rgb(${Math.max(0, r + sh)}, ${Math.max(0, g + sh)}, ${Math.max(0, b + sh)})`;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(15, 1818);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const GROUND_LENGTH = 20000;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(140, GROUND_LENGTH),
  new THREE.MeshStandardMaterial({ map: makeGroundTexture(SEASONS[0]), roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, 0, -GROUND_LENGTH / 2 + 100);
ground.receiveShadow = true;
scene.add(ground);

// ==================== Grass ====================
const GRASS_N = 600;
const GRASS_SPAN = 250;
const grassPos = [];

const grassGeo = new THREE.ConeGeometry(0.09, 0.5, 3);
const grassMat = new THREE.MeshStandardMaterial({ color: SEASONS[0].grass, roughness: 0.9 });
const grass = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_N);

{
  const d = new THREE.Object3D();
  for (let i = 0; i < GRASS_N; i++) {
    const x = (Math.random() - 0.5) * 90;
    const z = 15 - Math.random() * GRASS_SPAN;
    const ry = Math.random() * Math.PI;
    const rz = (Math.random() - 0.5) * 0.4;
    const s = 0.6 + Math.random() * 0.9;
    grassPos.push({ x, z, ry, rz, s });
    d.position.set(x, 0.25, z);
    d.rotation.set(0, ry, rz);
    d.scale.setScalar(Math.abs(x) < 4 ? 0 : s);
    d.updateMatrix();
    grass.setMatrixAt(i, d.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
}
grass.castShadow = true;
grass.receiveShadow = true;
scene.add(grass);

// ==================== Trees ====================
const trees = [];
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.95 });
const leafMat = new THREE.MeshStandardMaterial({ color: SEASONS[0].leaf, roughness: 0.85 });

function makeTree(x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 2.8, 6), trunkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true; trunk.receiveShadow = true;
  g.add(trunk);

  for (let i = 0; i < 3; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.4 - i * 0.35, 1.4, 6), leafMat);
    leaf.position.y = 2.6 + i * 0.85;
    leaf.castShadow = true;
    g.add(leaf);
  }

  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  g.rotation.y = Math.random() * Math.PI * 2;
  g.userData.span = 210;
  return g;
}
for (let i = 0; i < 15; i++) {
  const side = Math.random() > 0.5 ? 1 : -1;
  const t = makeTree(side * (12 + Math.random() * 30), -10 - Math.random() * 190, 0.8 + Math.random() * 0.8);
  scene.add(t);
  trees.push(t);
}

// ==================== Clouds ====================
const clouds = [];

function makeCloud(x, y, z, s) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, transparent: true, opacity: 0.9
  });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.8 + Math.random() * 0.7, 6, 6), mat);
    puff.position.set((Math.random() - 0.5) * 3, Math.random() * 0.4, (Math.random() - 0.5) * 2);
    puff.scale.y = 0.65;
    g.add(puff);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  g.userData.span = 130;
  return g;
}
for (let i = 0; i < 10; i++) {
  const c = makeCloud(
    (Math.random() - 0.5) * 110,
    26 + Math.random() * 12,
    -40 - Math.random() * 110,
    1.6 + Math.random() * 1.4
  );
  scene.add(c);
  clouds.push(c);
}

// ==================== Hills ====================
const hills = [];

function makeHill(x, z, r, h, color) {
  const geo = new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  m.scale.y = h / r;
  m.position.set(x, 0, z);
  m.receiveShadow = true;
  m.userData.span = 100;
  return m;
}
for (let i = 0; i < 8; i++) {
  const side = Math.random() > 0.5 ? 1 : -1;
  const h = makeHill(
    side * (40 + Math.random() * 30),
    -140 - Math.random() * 80,
    20 + Math.random() * 15,
    8 + Math.random() * 9,
    0x4a7c3f
  );
  scene.add(h);
  hills.push(h);
}

// ==================== Dino ====================
const dino = new THREE.Group();
scene.add(dino);

const skinMat  = new THREE.MeshStandardMaterial({ color: 0x5a9a4a, roughness: 0.72 });
const bellyMat = new THREE.MeshStandardMaterial({ color: 0xa8c97a, roughness: 0.75 });
const darkMat  = new THREE.MeshStandardMaterial({ color: 0x2d5a2a, roughness: 0.8 });
const eyeMat   = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });

function M(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

dino.add(M(new THREE.CapsuleGeometry(0.6, 1.3, 6, 10), skinMat, 0, 1.5, 0, 0, 0, Math.PI / 2));
const belly = M(new THREE.SphereGeometry(0.5, 10, 8), bellyMat, 0, 1.28, 0);
belly.scale.set(1.65, 0.7, 0.95);
dino.add(belly);
dino.add(M(new THREE.CapsuleGeometry(0.32, 0.65, 4, 8), skinMat, 0, 1.95, -1.05, -0.45));
const head = M(new THREE.SphereGeometry(0.45, 10, 10), skinMat, 0, 2.45, -1.6);
head.scale.set(1.05, 0.85, 1.3);
dino.add(head);

for (const s of [-1, 1]) {
  dino.add(M(new THREE.SphereGeometry(0.1, 8, 8), eyeMat, s * 0.28, 2.52, -1.85));
}

const arms = [];
for (const s of [-1, 1]) {
  const pivot = new THREE.Group();
  pivot.position.set(s * 0.55, 1.65, -0.75);
  pivot.add(M(new THREE.CapsuleGeometry(0.07, 0.25, 4, 6), skinMat, 0, -0.15, 0));
  pivot.rotation.set(0.5, 0, s * 0.15);
  dino.add(pivot);
  arms.push(pivot);
}

const tailRefs = [];
const tailSegs = [
  { y: 1.55, z: 1.05, s: 0.42 },
  { y: 1.62, z: 1.55, s: 0.32 },
  { y: 1.66, z: 2.00, s: 0.23 },
  { y: 1.68, z: 2.40, s: 0.16 },
];
tailSegs.forEach(seg => {
  const t = M(new THREE.SphereGeometry(seg.s, 8, 8), skinMat, 0, seg.y, seg.z);
  t.scale.set(1, 0.9, 1.25);
  dino.add(t);
  tailRefs.push({ mesh: t, baseZ: seg.z });
});

const legs = [];
for (const s of [-1, 1]) {
  const pivot = new THREE.Group();
  pivot.position.set(s * 0.4, 1.15, 0.15);
  pivot.add(M(new THREE.CapsuleGeometry(0.22, 0.4, 4, 8), skinMat, 0, -0.32, 0));
  pivot.add(M(new THREE.CapsuleGeometry(0.15, 0.35, 4, 8), skinMat, 0, -0.77, 0.05));
  pivot.add(M(new THREE.BoxGeometry(0.32, 0.14, 0.55), darkMat, 0, -1.05, -0.08));
  dino.add(pivot);
  legs.push(pivot);
}

// ==================== Obstacles ====================
const obstacles = [];

function makeCactus(x, z, size = 'narrow') {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a8a4a, roughness: 0.85 });

  if (size === 'medium') {
    const h = 1.8 + Math.random() * 0.5;
    for (let i = 0; i < 2; i++) {
      const main = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, h, 8), mat);
      main.position.set((i - 0.5) * 0.6, h / 2, 0);
      main.castShadow = true; main.receiveShadow = true;
      g.add(main);
    }
    g.position.set(x, 0, z);
    scene.add(g);
    return { mesh: g, halfX: 0.65, halfY: h / 2, halfZ: 0.35, centerY: h / 2, type: 'cactus' };
  }

  const h = 1.6 + Math.random() * 0.9;
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, h, 8), mat);
  main.position.y = h / 2;
  main.castShadow = true; main.receiveShadow = true;
  g.add(main);

  const top = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), mat);
  top.position.y = h; top.scale.y = 0.6; top.castShadow = true;
  g.add(top);

  g.position.set(x, 0, z);
  scene.add(g);
  return { mesh: g, halfX: 0.4, halfY: h / 2, halfZ: 0.35, centerY: h / 2, type: 'cactus' };
}

function makeBird(x, z) {
  const g = new THREE.Group();
  const mat  = new THREE.MeshStandardMaterial({ color: 0x8b3a3a, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a1e1e, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 6), mat);
  body.scale.set(1.2, 0.7, 0.8);
  body.castShadow = true;
  g.add(body);

  const wings = [];
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.4), dark);
    wing.position.set(s * 0.5, 0.15, 0);
    wing.rotation.z = s * -0.3;
    wing.castShadow = true;
    g.add(wing);
    wings.push({ wing, side: s });
  }

  g.position.set(x, 2.4, z);
  scene.add(g);
  return { mesh: g, halfX: 0.6, halfY: 0.4, halfZ: 0.4, centerY: 0, type: 'bird', wings };
}

// ==================== Dust ====================
const dustParticles = [];

function spawnDust(x, y, z) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd8c8a8, transparent: true, opacity: 0.5, roughness: 1
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 4, 4), mat);
  m.position.set(x, y, z);
  scene.add(m);
  dustParticles.push({
    mesh: m, life: 0.6, maxLife: 0.6,
    vel: new THREE.Vector3(
      (Math.random() - 0.5) * 0.6,
      0.5 + Math.random() * 0.5,
      (Math.random() - 0.5) * 0.6
    )
  });
}

// ==================== Snow particles ====================
const snowParticles = [];
const snowGeo = new THREE.SphereGeometry(0.06, 4, 4);
const snowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

function spawnSnow() {
  if (snowParticles.length >= 80) return;
  const m = new THREE.Mesh(snowGeo, snowMat);
  m.position.set(
    (Math.random() - 0.5) * 30,
    15 + Math.random() * 5,
    dino.position.z - 5 - Math.random() * 40
  );
  scene.add(m);
  snowParticles.push({
    mesh: m,
    vy: -4 - Math.random() * 2,
    vx: (Math.random() - 0.5) * 1.5
  });
}

// ==================== Track & movement ====================
const TRACK_HALF = 3.5;
const MOVE_SPEED = 8;

let dinoX = 0;
let leftPressed = false;
let rightPressed = false;

// ==================== State ====================
let running = true;
let distance = 0;
let speed = 18;
let vy = 0;
let dinoPhysicsY = 0;
let onGround = true;
let wasOnGround = true;
let ducking = false;
let spawnTimer = 0.5;
let runCycle = 0;

let lastDuckKeyTime = 0;
const DUCK_HOLD_MS = 400;

// ==================== High score ====================
let highScore = parseInt(localStorage.getItem('dino-high-score') || '0', 10);

// ==================== Season ====================
let currentSeasonIndex = 0;

// ==================== UI ====================
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const seasonEl = document.getElementById('season');
const highScoreEl = document.getElementById('highScore');
const overlay = document.getElementById('overlay');
const finalScore = document.getElementById('finalScore');
const finalHighScore = document.getElementById('finalHighScore');
const seasonToastEl = document.getElementById('seasonToast');

highScoreEl.textContent = highScore;
seasonEl.textContent = SEASONS[0].name;

// ==================== Season functions ====================
function showSeasonToast(name) {
  seasonToastEl.textContent = '🌸 فصل جدید: ' + name;
  seasonToastEl.classList.add('show');
  setTimeout(() => seasonToastEl.classList.remove('show'), 2000);
}

function applySeason(index) {
  const s = SEASONS[index];

  // آسمان
  scene.background = makeSkyTexture(s.sky);

  // مه
  scene.fog.color.setHex(s.fog);

  // زمین
  if (ground.material.map) ground.material.map.dispose();
  ground.material.map = makeGroundTexture(s);
  ground.material.needsUpdate = true;

  // چمن
  grassMat.color.setHex(s.grass);

  // برگ درخت‌ها
  leafMat.color.setHex(s.leaf);

  // برچسب فصل
  seasonEl.textContent = s.name;

  // اگه زمستون نیست، برف‌ها رو پاک کن
  if (s.particles !== 'snow') {
    for (let i = snowParticles.length - 1; i >= 0; i--) {
      scene.remove(snowParticles[i].mesh);
    }
    snowParticles.length = 0;
  }

  showSeasonToast(s.name);
}

function checkSeasonChange() {
  const newIndex = Math.floor(distance / SEASON_LENGTH) % SEASONS.length;
  if (newIndex !== currentSeasonIndex) {
    currentSeasonIndex = newIndex;
    applySeason(newIndex);
  }
}

// ==================== Game logic ====================
function getDifficulty() {
  return Math.min(1, Math.max(0, (distance - 500) / 1500));
}

function levelName(d) {
  if (distance < 500) return 'مبتدی';
  if (d < 0.35)       return 'آسان';
  if (d < 0.7)        return 'متوسط';
  return 'متوسط رو به بالا';
}

function jump() {
  if (!running || !onGround) return;
  vy = 15.5;
  onGround = false;
  ducking = false;
}

function onDuckDown() {
  lastDuckKeyTime = performance.now();
  if (running && onGround) ducking = true;
}

function onDuckUp() {
  // خالی — حلقه‌ی بازی بعد از DUCK_HOLD_MS خودش رها می‌کنه
}

function nextGap() {
  const d = getDifficulty();
  const minGap = 54 - d * 6;
  const maxGap = 74 - d * 12;
  const gap = minGap + Math.random() * (maxGap - minGap);
  return gap / speed;
}

function spawnObstacle(distanceAhead = 45) {
  const d = getDifficulty();
  const z = dino.position.z - distanceAhead;
  const rand = Math.random();

  const birdChance = 0.20 + d * 0.05;
  const mediumChance = 0.28;

  if (rand < birdChance) {
    const x = (Math.random() - 0.5) * (TRACK_HALF * 1.8);
    obstacles.push(makeBird(x, z));
  } else if (rand < birdChance + mediumChance) {
    const x = (Math.random() - 0.5) * (TRACK_HALF * 1.6);
    obstacles.push(makeCactus(x, z, 'medium'));
  } else {
    const x = (Math.random() - 0.5) * (TRACK_HALF * 1.8);
    obstacles.push(makeCactus(x, z, 'narrow'));
  }
}

function resetGame() {
  lastDuckKeyTime = 0;

  obstacles.forEach(o => scene.remove(o.mesh));
  obstacles.length = 0;
  dustParticles.forEach(p => scene.remove(p.mesh));
  dustParticles.length = 0;
  snowParticles.forEach(p => scene.remove(p.mesh));
  snowParticles.length = 0;

  distance = 0; speed = 18; vy = 0; dinoPhysicsY = 0;
  onGround = true; wasOnGround = true; ducking = false;
  runCycle = 0;

  dinoX = 0;
  leftPressed = false;
  rightPressed = false;

  dino.position.set(0, 0, 0);
  dino.rotation.set(0, 0, 0);
  dino.scale.set(1, 1, 1);

  // برگشت به بهار
  if (currentSeasonIndex !== 0) {
    currentSeasonIndex = 0;
    applySeason(0);
  }

  running = true;
  overlay.classList.add('hidden');
  scoreEl.textContent = '0';
  levelEl.textContent = 'مبتدی';

  spawnObstacle(45);
  spawnTimer = nextGap();
}

function gameOver() {
  running = false;
  const score = Math.floor(distance);
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('dino-high-score', highScore.toString());
    highScoreEl.textContent = highScore;
  }
  finalScore.textContent = score;
  finalHighScore.textContent = highScore;
  overlay.classList.remove('hidden');
  document.getElementById('restart').focus();
}

// ==================== Input ====================
window.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'NumpadEnter') {
    e.preventDefault();
    if (!running) { resetGame(); return; }
    jump();
  }
  if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    onDuckDown();
  }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    e.preventDefault();
    leftPressed = true;
  }
  if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    e.preventDefault();
    rightPressed = true;
  }
  if (e.code === 'KeyR') {
    e.preventDefault();
    resetGame();
  }
});

window.addEventListener('keyup', e => {
  if (e.code === 'ArrowDown' || e.code === 'KeyS') onDuckUp();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftPressed = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') rightPressed = false;
});

document.getElementById('restart').addEventListener('click', resetGame);

// ==================== Recycle environment ====================
const _d = new THREE.Object3D();

function recycleGrass() {
  const dz = dino.position.z;
  for (let i = 0; i < grassPos.length; i++) {
    const g = grassPos[i];
    while (g.z > dz + 25) g.z -= GRASS_SPAN;
    while (g.z < dz - GRASS_SPAN - 25) g.z += GRASS_SPAN;
    _d.position.set(g.x, 0.25, g.z);
    _d.rotation.set(0, g.ry, g.rz);
    _d.scale.setScalar(Math.abs(g.x) < 4 ? 0 : g.s);
    _d.updateMatrix();
    grass.setMatrixAt(i, _d.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
}

function recycleList(list, margin) {
  const dz = dino.position.z;
  for (let i = 0; i < list.length; i++) {
    const obj = list[i];
    const span = obj.userData.span;
    while (obj.position.z > dz + margin) obj.position.z -= span;
    while (obj.position.z < dz - span - margin) obj.position.z += span;
  }
}

// ==================== Loop ====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (running) {
    const step = speed * dt;
    distance += step;
    dino.position.z = -distance;
    speed = 18 + Math.min(distance * 0.015, 20);

    const currentScore = Math.floor(distance);
    scoreEl.textContent = currentScore;
    levelEl.textContent = levelName(getDifficulty());
    highScoreEl.textContent = Math.max(highScore, currentScore);

    checkSeasonChange();

    runCycle += dt * speed * 0.35;

    // حرکت چپ/راست دایناسور
    const dx = (rightPressed ? 1 : 0) - (leftPressed ? 1 : 0);
    if (dx !== 0) {
      dinoX += dx * MOVE_SPEED * dt;
      dinoX = Math.max(-TRACK_HALF, Math.min(TRACK_HALF, dinoX));
    }
    dino.position.x = dinoX;

    // فیزیک پرش
    vy -= 34 * dt;
    dinoPhysicsY += vy * dt;
    if (dinoPhysicsY <= 0) { dinoPhysicsY = 0; vy = 0; onGround = true; }
    else { onGround = false; }

    if (onGround && !wasOnGround) {
      for (let i = 0; i < 4; i++) {
        spawnDust(
          dino.position.x + (Math.random() - 0.5) * 1.4,
          0.1,
          dino.position.z + (Math.random() - 0.5) * 0.9
        );
      }
    }
    wasOnGround = onGround;

    // رها کردن خم شدن
    if (performance.now() - lastDuckKeyTime > DUCK_HOLD_MS) {
      ducking = false;
    }

    const targetScaleY = (ducking && onGround) ? 0.55 : 1;
    dino.scale.y += (targetScaleY - dino.scale.y) * Math.min(1, dt * 14);
    dino.rotation.x += ((onGround ? 0 : -0.15) - dino.rotation.x) * Math.min(1, dt * 8);

    // کج شدن به چپ/راست هنگام حرکت
    const targetTiltY = -dx * 0.3;
    dino.rotation.y += (targetTiltY - dino.rotation.y) * Math.min(1, dt * 10);

    if (onGround && !ducking) {
      legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(runCycle + (i === 0 ? 0 : Math.PI)) * 0.7;
      });
      arms.forEach((arm, i) => {
        arm.rotation.x = 0.5 + Math.sin(runCycle + i * Math.PI) * 0.15;
      });
      tailRefs.forEach((t, i) => {
        t.mesh.position.z = t.baseZ + Math.sin(runCycle * 0.5 + i * 0.4) * 0.06;
      });
      dino.rotation.z = Math.sin(runCycle * 0.5) * 0.025;

      if (Math.random() < dt * 6) {
        spawnDust(
          dino.position.x + (Math.random() - 0.5) * 0.7,
          0.05,
          dino.position.z + 0.2 + Math.random() * 0.4
        );
      }
    } else if (!onGround) {
      legs.forEach(leg => {
        leg.rotation.x += (0.4 - leg.rotation.x) * Math.min(1, dt * 10);
      });
      dino.rotation.z *= 0.9;
    }

    const bob = (onGround && !ducking) ? Math.abs(Math.sin(runCycle)) * 0.05 : 0;
    dino.position.y = dinoPhysicsY + bob;

    // ساخت مانع
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle(45);
      spawnTimer = nextGap();
    }

    // برف (اگه زمستون باشه)
    if (SEASONS[currentSeasonIndex].particles === 'snow') {
      if (Math.random() < dt * 40) spawnSnow();
      for (let i = snowParticles.length - 1; i >= 0; i--) {
        const p = snowParticles[i];
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.x += p.vx * dt;
        if (p.mesh.position.y < 0 || p.mesh.position.z > dino.position.z + 15) {
          scene.remove(p.mesh);
          snowParticles.splice(i, 1);
        }
      }
    }

    // برخورد
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];

      if (o.type === 'bird' && o.wings) {
        o.wings.forEach((w, j) => {
          w.wing.rotation.z = w.side * (-0.3 + Math.sin(clock.elapsedTime * 8 + j) * 0.5);
        });
      }

      if (o.mesh.position.z > dino.position.z + 12) {
        scene.remove(o.mesh);
        obstacles.splice(i, 1);
        continue;
      }

      const pY = dinoPhysicsY + (ducking ? 0.6 : 1.25);
      const pH = ducking ? 0.7 : 1.1;
      const pHX = 0.5, pHZ = 0.55;
      const oPos = o.mesh.position;
      const oY = oPos.y + o.centerY;

      if (
        Math.abs(oPos.x - dino.position.x) < pHX + o.halfX &&
        Math.abs(oPos.z - dino.position.z) < pHZ + o.halfZ &&
        Math.abs(pY - oY) < pH + o.halfY
      ) {
        gameOver();
        break;
      }
    }

    // دوربین
    camera.position.set(dinoX * 0.25, 4.6 + dinoPhysicsY * 0.2, dino.position.z + 9.5);
    camera.lookAt(dinoX * 0.25, 1.6 + dinoPhysicsY * 0.3, dino.position.z - 8);

    sun.target.position.z = dino.position.z - 25;
    sun.position.z = dino.position.z + 12;

    recycleGrass();
    recycleList(trees, 30);
    recycleList(clouds, 50);
    recycleList(hills, 30);
  }

  // گرد و خاک
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      dustParticles.splice(i, 1);
      continue;
    }
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.material.opacity = (p.life / p.maxLife) * 0.5;
    p.mesh.scale.setScalar(1 + (1 - p.life / p.maxLife) * 2);
  }

  renderer.render(scene, camera);
}

resetGame();
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
