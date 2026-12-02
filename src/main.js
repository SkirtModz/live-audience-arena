import * as THREE from "three";

const $ = (selector) => document.querySelector(selector);
const GOAL = 1_000_000;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d16);
scene.fog = new THREE.FogExp2(0x080d16, 0.025);

const camera = new THREE.PerspectiveCamera(
  76,
  window.innerWidth / window.innerHeight,
  0.08,
  100
);
camera.position.set(0, 1.65, 8);
camera.rotation.order = "YXZ";

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
$("#game").append(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbcd8ff, 0x18202a, 1.35));

const keyLight = new THREE.DirectionalLight(0xc0e9ff, 2.2);
keyLight.position.set(-7, 12, 4);
keyLight.castShadow = true;
scene.add(keyLight);

const cyanLight = new THREE.PointLight(0x62f5d5, 28, 17);
cyanLight.position.set(0, 3.8, -4);
scene.add(cyanLight);

const materials = {
  floor: new THREE.MeshStandardMaterial({
    color: 0x1c2630,
    roughness: 0.88,
    metalness: 0.24
  }),
  wall: new THREE.MeshStandardMaterial({
    color: 0x202c38,
    roughness: 0.82,
    metalness: 0.32
  }),
  dark: new THREE.MeshStandardMaterial({
    color: 0x101923,
    roughness: 0.58,
    metalness: 0.65
  }),
  trim: new THREE.MeshStandardMaterial({
    color: 0x657381,
    roughness: 0.42,
    metalness: 0.8
  }),
  glow: new THREE.MeshStandardMaterial({
    color: 0x68f0d2,
    emissive: 0x24b99b,
    emissiveIntensity: 2.4
  }),
  warning: new THREE.MeshStandardMaterial({
    color: 0xff5478,
    emissive: 0xb5163d,
    emissiveIntensity: 2
  }),
  blight: new THREE.MeshStandardMaterial({
    color: 0x623c83,
    emissive: 0x381047,
    emissiveIntensity: 0.65,
    roughness: 0.33
  }),
  core: new THREE.MeshStandardMaterial({
    color: 0xc98bff,
    emissive: 0x962dce,
    emissiveIntensity: 3.1
  })
};

function box(parent, x, y, z, sx, sy, sz, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, x, y, z, radius, height, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 20),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// Facility
box(scene, 0, -0.18, -10, 48, 0.35, 54, materials.floor);

const grid = new THREE.GridHelper(48, 48, 0x3e736e, 0x263844);
grid.position.y = 0.012;
scene.add(grid);

for (const side of [-1, 1]) {
  box(scene, side * 13, 3.2, -10, 0.45, 6.4, 54, materials.wall);

  for (let z = -35; z < 16; z += 8) {
    box(scene, side * 12.72, 4.7, z, 0.1, 0.12, 2.3, materials.glow);
    box(scene, side * 12.65, 2.8, z, 0.24, 3.7, 0.36, materials.trim);

    box(scene, side * 11.65, 1.7, z, 0.7, 2.2, 1.25, materials.dark);
    box(scene, side * 11.27, 1.8, z, 0.08, 1.2, 0.83, materials.trim);
  }
}

box(scene, 0, 6.2, -10, 26, 0.45, 54, materials.dark);

for (let z = 12; z > -36; z -= 8) {
  box(scene, 0, 5.85, z, 25.5, 0.15, 0.16, materials.trim);

  for (const x of [-7, 0, 7]) {
    box(scene, x, 5.68, z, 0.11, 0.13, 1.4, materials.glow);
  }
}

box(scene, 0, 3, -37, 26, 6, 0.45, materials.wall);
box(scene, 0, 2.8, -36.72, 5.8, 5.3, 0.12, materials.dark);

for (const x of [-3, 3]) {
  box(scene, x, 2.8, -36.6, 0.16, 5.2, 0.12, materials.glow);
}

// Purifier attached to the camera
const weapon = new THREE.Group();
camera.add(weapon);
scene.add(camera);

box(weapon, 0.42, -0.39, -0.78, 0.24, 0.24, 0.62, materials.dark);
box(weapon, 0.42, -0.32, -0.75, 0.27, 0.08, 0.55, materials.trim);
box(weapon, 0.42, -0.55, -0.62, 0.15, 0.35, 0.19, materials.dark);

const barrel = cylinder(weapon, 0.42, -0.32, -1.12, 0.13, 0.45, materials.trim);
barrel.rotation.x = Math.PI / 2;

const emitter = cylinder(weapon, 0.42, -0.32, -1.27, 0.085, 0.12, materials.glow);
emitter.rotation.x = Math.PI / 2;

// Targets
const targets = [];
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);

function createTarget() {
  let x;
  let z;
  let tries = 0;

  do {
    x = (Math.random() - 0.5) * 19;
    z = -2 - Math.random() * 27;
    tries++;
  } while (
    tries < 20 &&
    Math.hypot(x - camera.position.x, z - camera.position.z) < 6
  );

  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const body = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 1),
    materials.blight
  );
  body.position.y = 0.9;
  body.castShadow = true;
  group.add(body);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.16, 1),
    materials.core
  );
  core.position.copy(body.position);
  group.add(core);

  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    const shard = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.7, 5),
      materials.blight
    );

    shard.position.set(
      Math.cos(angle) * 0.42,
      0.8 + Math.random() * 0.35,
      Math.sin(angle) * 0.42
    );
    shard.castShadow = true;
    group.add(shard);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.025, 6, 32),
    materials.warning
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  const target = {
    group,
    body,
    hp: 4,
    phase: Math.random() * 7,
    alive: true
  };

  targets.push(target);
  scene.add(group);
  return target;
}

for (let i = 0; i < 20; i++) createTarget();

// Input
const keys = new Set();
let pointerLocked = false;
let started = false;
let firing = false;
let lastShot = 0;
let removed = 0;
let likes = 0;
let giftEnergy = 0;
let likeRemainder = 0;

const viewers = new Set();
const viewerModes = new Map();

function updateHud() {
  const percent = Math.min(100, removed / GOAL * 100);

  $("#removed").textContent = Math.floor(removed).toLocaleString();
  $("#percent").textContent = percent.toFixed(2) + "%";
  $("#progress").style.width = percent + "%";
  $("#viewers").textContent = viewers.size;
  $("#likes").textContent = likes.toLocaleString();
  $("#gifts").textContent = giftEnergy.toLocaleString();
}

function addActivity(name, text, bad = false) {
  const row = document.createElement("div");
  row.className = `event${bad ? " bad" : ""}`;

  const strong = document.createElement("strong");
  strong.textContent = String(name).slice(0, 32);
  row.append(strong, document.createTextNode(` ${text}`));

  $("#feed").prepend(row);
  while ($("#feed").children.length > 4) {
    $("#feed").lastElementChild.remove();
  }
}

function destroyTarget(target) {
  target.alive = false;
  scene.remove(target.group);
  removed = Math.min(GOAL, removed + 300);
  updateHud();

  setTimeout(() => {
    if (started && removed < GOAL) {
      createTarget();
    }
  }, 1400);
}

function shoot() {
  if (!started || !pointerLocked) return;

  const now = performance.now();
  if (now - lastShot < 180) return;
  lastShot = now;

  raycaster.setFromCamera(center, camera);

  const hits = raycaster.intersectObjects(
    targets.filter((target) => target.alive).map((target) => target.group),
    true
  );

  if (!hits.length) return;

  let hit = hits[0].object;

  while (hit.parent && !targets.some((target) =>
    target.group === hit
  )) {
    hit = hit.parent;
  }

  const target = targets.find((item) =>
    item.alive && item.group === hit
  );

  if (!target) return;

  target.hp -= 1;
  target.body.material = materials.core;
  setTimeout(() => {
    if (target.alive) target.body.material = materials.blight;
  }, 80);

  if (target.hp <= 0) destroyTarget(target);
}

$("#start").addEventListener("click", () => {
  started = true;
  $("#screen").classList.add("hidden");
  renderer.domElement.requestPointerLock();
});

document.addEventListener("pointerlockchange", () => {
  pointerLocked =
    document.pointerLockElement === renderer.domElement;
});

document.addEventListener("mousemove", (event) => {
  if (!pointerLocked) return;

  camera.rotation.y -= event.movementX * 0.0022;
  camera.rotation.x -= event.movementY * 0.0022;
  camera.rotation.x = Math.max(-1.35, Math.min(1.35, camera.rotation.x));
});

document.addEventListener("keydown", (event) => {
  keys.add(event.code);
});

document.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

document.addEventListener("mousedown", (event) => {
  if (event.button !== 0) return;

  if (!pointerLocked) {
    renderer.domElement.requestPointerLock();
  } else {
    firing = true;
    shoot();
  }
});

document.addEventListener("mouseup", (event) => {
  if (event.button === 0) firing = false;
});

document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

function handleLiveEvent(event) {
  if (!event || !["chat", "gift", "like", "follow"].includes(event.type)) {
    return;
  }

  const name = String(event.user || event.username || "Viewer")
    .replace(/[<>]/g, "")
    .slice(0, 32);

  viewers.add(name);

  if (event.type === "chat") {
    const command = String(event.message || "").trim().toLower();

    if (command === "!help" || command === "!purge") {
      viewerModes.set(name, "help");
      addActivity(name, "joined the purge");
    }

    if (command === "!sabotage" || command === "!corrupt") {
      viewerModes.set(name, "sabotage");
      addActivity(name, "summoned blight", true);
    }
  }

  if (event.type === "gift") {
    const count = Math.min(
      100,
      Math.max(1, Number(event.count) || 1)
    );

    giftEnergy += count;

    const sabotage =
      viewerModes.get(name) === "sabotage" ||
      /bomb|poison|devil|corrupt|sabotage/i.test(event.giftName || "");

    if (sabotage) {
      for (let i = 0; i < Math.min(count, 5); i++) {
        createTarget();
      }

      addActivity(
        name,
        `spawned ${Math.min(count, 5)} blight forms`,
        true
      );
    } else {
      removed = Math.min(GOAL, removed + count * 500);
      addActivity(name, `purged ${count * 500}`);
    }
  }

  if (event.type === "like") {
    const count = Math.min(
      100_000,
      Math.max(1, Number(event.count) || 1)
    );

    likes += count;
    likeRemainder += count;

    const pulses = Math.floor(likeRemainder / 100);
    likeRemainder %= 100;

    if (pulses) {
      removed = Math.min(GOAL, removed + pulses * 100);
      addActivity(name, `likes charged ${pulses} purge pulse(s)`);
    }
  }

  if (event.type === "follow") {
    removed = Math.min(GOAL, removed + 1000);
    addActivity(name, "followed · purge +1,000");
  }

  updateHud();
}

window.addEventListener("live-event", (event) => {
  handleLiveEvent(event.detail);
});

window.voidSweep = {
  dispatch: handleLiveEvent
};

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  for (const target of targets) {
    if (!target.alive) continue;

    target.group.position.y =
      Math.sin(time * 1.2 + target.phase) * 0.08;
    target.group.rotation.y += dt * 0.18;
  }

  if (started) {
    const forward =
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown"));

    const strafe =
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));

    const direction = new THREE.Vector3(strafe, 0, forward)
      .normalize()
      .applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        camera.rotation.y
      );

    const speed =
      keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8.5 : 5.2;

    camera.position.x = THREE.MathUtils.clamp(
      camera.position.x + direction.x * speed * dt,
      -11.8,
      11.8
    );

    camera.position.z = THREE.MathUtils.clamp(
      camera.position.z + direction.z * speed * dt,
      -35,
      13
    );

    camera.position.y =
      1.65 +
      Math.sin(time * 10) *
      Math.min(
        0.035,
        (Math.abs(forward) + Math.abs(strafe)) * 0.012
      );

    if (firing) shoot();
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.75)
  );
});

updateHud();
animate();
