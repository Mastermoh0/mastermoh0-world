import * as THREE from 'three';
import { CITIES, LANDMARKS } from './data/worldData.js';
import { createSkyAndLighting } from './engine/skyAndLighting.js';
import { createLuxurySUV } from './engine/vehicle.js';
import { createCharacterSystem } from './engine/characterSystem.js';
import { createAudioEngine } from './engine/audio.js';
import { createCabinMusicEngine } from './engine/music.js';
import { createWorldContext } from './engine/world/worldHelpers.js';
import { buildCampusAndHub } from './engine/world/buildCampus.js';
import { buildAllFiveCities } from './engine/world/buildCities.js';
import { buildLivingNature } from './engine/world/buildLivingNature.js';
import { createInputController } from './ui/controls.js';
import { createMinimapAndAtlas } from './ui/minimap.js';
import { createInspectorDrawer } from './ui/inspector.js';
import { createGameMenu, ACHIEVEMENT_DEFS, SUV_PAINTS, formatRaceTime } from './ui/gameMenu.js';

// ============================================================
// MASTERMOH0 WORLD V3 — LIVING 3D DEVELOPER ISLAND
// • Exact Tight OBB + 2-Sphere Capsule Collision (Zero Invisible Walls!)
// • Real Carved Water Depth, Underwater Fish & Sinking SUV Physics
// • Serene Acoustic Cabin Music + NOW PLAYING Pill
// • Bruno-Simon-Style 7-Tab Split-Pane Hamburger Menu
//   (Options, Unlockable Live SUV Paints, Circuit Time-Trial, 3D Whispers!)
// ============================================================

const isMobile = window.matchMedia('(max-width: 960px), (hover: none)').matches;

const host = document.getElementById('canvasHost');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 340);
camera.position.set(0, 17, 29);

function showWebGLFallback(reason = 'WebGL is unavailable on this browser or device.') {
  const el = document.createElement('div');
  el.className = 'webgl-fallback';
  el.innerHTML = `
    <div class="webgl-fallback-card">
      <span class="intro-kicker">GITHUB.COM/MASTERMOH0 · DEVELOPER PORTFOLIO</span>
      <h1>Muhammad Al-Amin Ibrahim</h1>
      <p>${reason} You can still explore all 5 featured engineering projects and reach out directly below:</p>
      <div class="webgl-fallback-links">
        <a href="https://github.com/Mastermoh0" target="_blank" rel="noopener">GitHub (@Mastermoh0) ↗</a>
        <a href="mailto:mkmdalamin2005@gmail.com">Email Me ↗</a>
        <a href="https://www.linkedin.com/in/muhammad-ibrahim-083639260/" target="_blank" rel="noopener">LinkedIn ↗</a>
        <a href="https://github.com/Mastermoh0/schoolama" target="_blank" rel="noopener">Schoolama ↗</a>
        <a href="https://github.com/Mastermoh0/intelligent-feedback-engine" target="_blank" rel="noopener">Feedback Engine ↗</a>
        <a href="https://mohstudio.com.ng/" target="_blank" rel="noopener">Moh Studios ↗</a>
        <a href="https://github.com/Mastermoh0/bmo-budget-app" target="_blank" rel="noopener">BMO Reserve ↗</a>
        <a href="https://github.com/Mastermoh0/near-teleprompter" target="_blank" rel="noopener">Near Teleprompter ↗</a>
      </div>
    </div>
  `;
  document.body.appendChild(el);
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (_) {
  showWebGLFallback('Your browser could not start a 3D WebGL context.');
  throw new Error('WebGL unavailable');
}
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
host.appendChild(renderer.domElement);

renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  showWebGLFallback('Your browser paused WebGL graphics memory. Reload the page to re-enter the 3D island.');
});

// Single Shared AudioContext (Safari-safe & suspends cleanly when tab hides!)
let sharedAudioCtx = null;
function getSharedAudioContext() {
  if (!sharedAudioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) sharedAudioCtx = new AudioCtor();
  }
  return sharedAudioCtx;
}

const bootSplash = document.getElementById('bootSplash');
const bootBarFill = document.getElementById('bootBarFill');
const bootStatus = document.getElementById('bootStatus');
function setBootProgress(pct, label) {
  if (bootBarFill) bootBarFill.style.width = `${pct}%`;
  if (bootStatus && label) bootStatus.textContent = label;
}
setBootProgress(28, 'BUILDING 3D ISLAND...');

// Build Core World Systems
const sky = createSkyAndLighting(scene, isMobile);
const audio = createAudioEngine(getSharedAudioContext);
const music = createCabinMusicEngine(getSharedAudioContext);
const suv = createLuxurySUV(scene);
const world = createWorldContext(scene, sky);

buildCampusAndHub(world);
buildAllFiveCities(world);
buildLivingNature(world, isMobile);
const characters = createCharacterSystem(scene, suv);

// Spawn Luxury SUV at Moh Square facing North toward the winding road & arched river bridge
suv.root.position.set(0, 0, 10);
suv.root.rotation.y = Math.PI;

// Cinematic Stepped Branded Startup Splash Curtain + Live 3D Orbital Camera Swoop!
let startupSwoopT = 0;
let startupActive = true;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
camera.position.set(24, 34, 46);
camera.lookAt(0, 2, 4);

if (prefersReducedMotion) {
  setBootProgress(100, 'READY TO DRIVE');
  setTimeout(() => {
    if (bootSplash) bootSplash.classList.add('is-done');
    const intro = document.getElementById('introOverlay');
    if (intro) intro.classList.remove('is-booting');
  }, 150);
} else {
  setBootProgress(32, 'BUILDING 3D ISLAND...');
  setTimeout(() => setBootProgress(68, 'WAKING BLUE & RED MOH...'), 380);
  setTimeout(() => setBootProgress(94, 'TUNING CABIN MUSIC...'), 820);
  setTimeout(() => setBootProgress(100, 'READY TO DRIVE'), 1180);
  setTimeout(() => {
    if (bootSplash) bootSplash.classList.add('is-done');
    // Smooth 1.1s unobstructed 3D swoop over Blue & Red Moh before floating in Welcome Card!
    setTimeout(() => {
      const intro = document.getElementById('introOverlay');
      if (intro) intro.classList.remove('is-booting');
    }, 1150);
  }, 1480);
}

// ============================================================
// PERSISTENT WHISPERS (Glowing 3D Crystal Beacons in the World!)
// ============================================================
let savedWhispers = [];
try {
  savedWhispers = JSON.parse(localStorage.getItem('mastermoh_whispers_v1') || '[]');
  if (!Array.isArray(savedWhispers)) savedWhispers = [];
} catch (_) {
  savedWhispers = [];
}
// Permanent Interactive Whisper Crystal Shrine right beside Moh Square!
world.addWhisperBeacon(10.5, 11.5, '🇳🇬', 'WELCOME TO MY 3D ISLAND!', true);
savedWhispers.forEach((w) => world.addWhisperBeacon(w.x, w.z, w.flag, w.message, false));

// 3D Floating Lime Race Guide Arrow (hovering above SUV during active Island Circuit Time Trial!)
const raceArrow = new THREE.Group();
const arrowCone = new THREE.Mesh(
  new THREE.ConeGeometry(0.62, 1.45, 6),
  new THREE.MeshStandardMaterial({ color: 0xd5ef86, emissive: 0xd5ef86, emissiveIntensity: 1.9, roughness: 0.25 })
);
arrowCone.rotation.x = Math.PI / 2;
arrowCone.position.z = 0.55;
const arrowStem = new THREE.Mesh(
  new THREE.BoxGeometry(0.32, 0.22, 0.95),
  new THREE.MeshStandardMaterial({ color: 0x0f241d, emissive: 0xa3e635, emissiveIntensity: 0.8 })
);
arrowStem.position.z = -0.35;
raceArrow.add(arrowCone, arrowStem);
raceArrow.visible = false;
scene.add(raceArrow);

// ============================================================
// GAMEPLAY STATE, PERSISTENT PROGRESS, WATER SUBMERSION & CIRCUIT
// ============================================================
const PROGRESS_KEY = 'mastermoh_progress_v1';
const discoveredLandmarks = new Set();
const visitedCities = new Set();
const unlockedAchievements = new Set();
let savedPaintId = 'emerald';

try {
  const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    (saved.landmarks || []).forEach((id) => discoveredLandmarks.add(id));
    (saved.cities || []).forEach((id) => visitedCities.add(id));
    (saved.achievements || []).forEach((id) => unlockedAchievements.add(id));
    if (saved.paintId) savedPaintId = saved.paintId;
  }
} catch (_) {}

const initPaint = SUV_PAINTS.find((p) => p.id === savedPaintId);
if (initPaint) suv.setPaint(initPaint.body, initPaint.dark, initPaint.trim);

function saveProgress() {
  try {
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({
        landmarks: [...discoveredLandmarks],
        cities: [...visitedCities],
        achievements: [...unlockedAchievements],
        paintId: savedPaintId,
      })
    );
  } catch (_) {}
}
let activeLandmark = null;
let activeSpecialAction = null; // { kind: 'race' | 'whisper', ... }
let currentCityName = 'Moh Square';
let introOpen = true;
let overclockTimer = 0;
let qualityMode = 'high';

// Water Sinking State
let wasInWater = false;
let deepSinkTimer = 0;
let bubbleTimer = 0;

// Island Time-Trial Circuit State
const circuit = {
  active: false,
  nextGateIdx: 0,
  elapsedMs: 0,
};

const CAM_MODES = ['iso', 'chase', 'top'];
const CAM_LABELS = { iso: 'ISO', chase: 'CHASE', top: 'TOP' };

const driveState = {
  speed: 0,
  vx: 0,
  vz: 0,
  lateralSpeed: 0,
  driftCharge: 0,
  driftBoostTimer: 0,
  steer: 0,
  y: 0,
  vy: 0,
  maxSpeed: 23,
  boostSpeed: 33,
  reverseMax: -12,
  accel: 26,
  friction: 7.4,
  cameraMode: 'iso',
  dustTimer: 0,
  skidTimer: 0,
  lastDryPos: { x: 0, z: 10, rotY: Math.PI },
};

// HUD Elements
const introOverlay = document.getElementById('introOverlay');
const zonePrompt = document.getElementById('zonePrompt');
const promptDot = document.getElementById('promptDot');
const promptKicker = document.getElementById('promptKicker');
const promptTitle = document.getElementById('promptTitle');
const zoneStatusEl = document.getElementById('zoneStatus');
const speedReadoutEl = document.getElementById('speedReadout');
const toastEl = document.getElementById('achievementToast');
const toastBadge = document.getElementById('toastBadge');
const toastTitle = document.getElementById('toastTitle');
const toastDesc = document.getElementById('toastDesc');
const nowPlayingPill = document.getElementById('nowPlayingPill');
const nowPlayingTrack = document.getElementById('nowPlayingTrack');
const circuitHud = document.getElementById('circuitHud');
const circuitGateText = document.getElementById('circuitGateText');
const circuitTimeText = document.getElementById('circuitTimeText');

let toastTimer = null;
function showToast(badge, title, desc) {
  toastBadge.textContent = badge;
  toastTitle.textContent = title;
  toastDesc.textContent = desc;
  toastEl.classList.add('is-visible');
  toastEl.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
    toastEl.setAttribute('aria-hidden', 'true');
  }, 3800);
}

let nowPlayingTimer = null;
function flashNowPlaying(trackName) {
  nowPlayingTrack.textContent = trackName;
  nowPlayingPill.classList.add('is-visible');
  nowPlayingPill.setAttribute('aria-hidden', 'false');
  clearTimeout(nowPlayingTimer);
  nowPlayingTimer = setTimeout(() => {
    nowPlayingPill.classList.remove('is-visible');
    nowPlayingPill.setAttribute('aria-hidden', 'true');
  }, 4500);
}

function unlockAchievement(id, title, desc) {
  const isNew = !unlockedAchievements.has(id);
  if (isNew) {
    unlockedAchievements.add(id);
    saveProgress();
  }
  audio.playCelebrate();
  characters.triggerCelebration(2.8);
  const count = gameMenu ? gameMenu.getUnlockedCount() : unlockedAchievements.size;
  showToast(isNew ? `★ ACHIEVEMENT ${count}/${ACHIEVEMENT_DEFS.length}` : '★ BONUS', title, desc);
  if (gameMenu) gameMenu.refresh();
}

function markDiscovered(lm) {
  if (!discoveredLandmarks.has(lm.id)) {
    discoveredLandmarks.add(lm.id);
    saveProgress();
    if (gameMenu) gameMenu.refresh();
  }
}

// ============================================================
// INSPECTOR DRAWER, QUICK-TRAVEL ATLAS & SPLIT-PANE GAME MENU
// ============================================================
const inspector = createInspectorDrawer({
  onOpenChange: (isOpen, lm) => {
    if (isOpen && lm) {
      driveState.speed *= 0.15;
      markDiscovered(lm);
    }
  },
});

function teleportSUV(x, z, heading = Math.PI, openLm = null) {
  suv.root.position.set(x, 0.35, z);
  suv.root.rotation.y = heading;
  driveState.speed = 0;
  driveState.vx = 0;
  driveState.vz = 0;
  driveState.lateralSpeed = 0;
  driveState.driftCharge = 0;
  driveState.driftBoostTimer = 0;
  driveState.steer = 0;
  driveState.y = 0.35;
  driveState.vy = 0;
  wasInWater = false;
  deepSinkTimer = 0;
  input.resetOrbit();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    suv.spawnDust(x + Math.cos(a) * 1.4, 0.4, z + Math.sin(a) * 1.4, 1.3, 0xd5ef86);
  }
  audio.playChime();
  if (openLm) {
    markDiscovered(openLm);
    setTimeout(() => inspector.openLandmark(openLm), 220);
  }
}

const atlas = createMinimapAndAtlas({
  discoveredSet: discoveredLandmarks,
  roadPaths: world.roadPaths,
  specialPads: world.specialPads,
  getNextCircuitGate: () => (circuit.active ? world.circuitGates[circuit.nextGateIdx] : null),
  onTeleportCity: (city) => {
    closeIntro();
    inspector.close();
    gameMenu.close();
    teleportSUV(city.spawn.x, city.spawn.z, city.spawn.heading);
    showToast('TELEPORT', city.name, city.subtitle);
  },
  onTeleportLandmark: (lm) => {
    closeIntro();
    inspector.close();
    gameMenu.close();
    teleportSUV(lm.x, lm.z, Math.PI, lm);
  },
  onTeleportSpecial: (sp) => {
    closeIntro();
    inspector.close();
    gameMenu.close();
    if (sp.id === 'race-start') {
      teleportSUV(0, -11, Math.PI);
      showToast('🏁 RACE START', 'Island Circuit Arch', 'Drive under the checkered arch & press E to start!');
    } else if (sp.id === 'whisper-shrine') {
      teleportSUV(7.2, 11.5, Math.PI / 2);
      showToast('✦ WHISPER SHRINE', 'Leave a Message', 'Press E to plant your own glowing 3D crystal!');
    }
  },
});

// Island Time-Trial Circuit Functions
function updateCircuitGateVisuals() {
  world.circuitGates.forEach((g, idx) => {
    if (!circuit.active) {
      g.mesh.visible = false;
      return;
    }
    const isNext = idx === circuit.nextGateIdx;
    const isPassed = idx < circuit.nextGateIdx;
    g.mesh.visible = !isPassed;
    g.mat.color.setHex(isNext ? 0xd5ef86 : 0x38bdf8);
    g.mat.emissive.setHex(isNext ? 0xd5ef86 : 0x38bdf8);
    g.mat.emissiveIntensity = isNext ? 2.4 : 0.7;
    g.mat.opacity = isNext ? 0.95 : 0.35;
  });
}

function startCircuit() {
  closeIntro();
  inspector.close();
  atlas.closeAtlas();
  circuit.active = true;
  circuit.nextGateIdx = 0;
  circuit.elapsedMs = 0;
  const rs = world.specialPads.raceStart;
  const sx = rs ? rs.x - Math.sin(rs.rotY) * 5.2 : 0;
  const sz = rs ? rs.z - Math.cos(rs.rotY) * 5.2 : -14;
  teleportSUV(sx, sz, rs ? rs.rotY : Math.PI);
  updateCircuitGateVisuals();
  raceArrow.visible = true;
  circuitGateText.textContent = `GATE 1 / ${world.circuitGates.length}`;
  circuitTimeText.textContent = '00:00:000';
  circuitHud.classList.add('is-visible');
  circuitHud.setAttribute('aria-hidden', 'false');
  characters.triggerCelebration(1.8);
  showToast('🏁 TIME TRIAL', 'ISLAND CIRCUIT STARTED!', 'Follow the glowing lime arrow above your SUV!');
}

function stopCircuit() {
  circuit.active = false;
  raceArrow.visible = false;
  updateCircuitGateVisuals();
  circuitHud.classList.remove('is-visible');
  circuitHud.setAttribute('aria-hidden', 'true');
}

document.getElementById('circuitAbortBtn').addEventListener('click', stopCircuit);

function respawnToDryShore(reasonTitle = 'RESPAWNED', reasonDesc = 'Luxury SUV returned to dry ground!') {
  const safe = driveState.lastDryPos;
  teleportSUV(safe.x, safe.z, safe.rotY);
  showToast('RESCUE', reasonTitle, reasonDesc);
}

function resetWorld() {
  inspector.close();
  atlas.closeAtlas();
  gameMenu.close();
  stopCircuit();
  world.resetDynamicProps();
  overclockTimer = 0;
  world.easterObjects.boostGates.forEach((g) => (g.hit = false));
  teleportSUV(0, 10, Math.PI);
  showToast('RESET', 'Moh Square', 'Luxury SUV & world props restored');
}

function setCameraMode(mode) {
  if (!CAM_MODES.includes(mode)) return;
  driveState.cameraMode = mode;
  input.resetOrbit();
  showToast('CAMERA', `${CAM_LABELS[mode]} View`, 'Drag anywhere to orbit · Scroll/pinch to zoom');
}

function toggleCamera() {
  const next = CAM_MODES[(CAM_MODES.indexOf(driveState.cameraMode) + 1) % CAM_MODES.length];
  setCameraMode(next);
  gameMenu.refresh();
}

function setSkyMode(mode) {
  sky.setMode(mode);
  showToast('SKY', `${mode.toUpperCase()} Lighting`, 'Dynamic sky, clouds & city lights updated');
}

function cycleSky() {
  const mode = sky.cycleMode();
  showToast('SKY', `${mode.toUpperCase()} Lighting`, 'Press T anytime to cycle');
  gameMenu.refresh();
}

function toggleQuality() {
  qualityMode = qualityMode === 'high' ? 'eco' : 'high';
  renderer.shadowMap.enabled = qualityMode === 'high';
  renderer.setPixelRatio(qualityMode === 'high' ? Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2) : 1);
  showToast('QUALITY', qualityMode === 'high' ? 'High Graphics' : 'Eco Performance', 'Graphics settings updated live');
}

const gameMenu = createGameMenu({
  initialPaintId: savedPaintId,
  getState: () => ({
    musicOn: music.isEnabled(),
    trackName: music.getTrackName(),
    sfxOn: audio.isEnabled(),
    skyMode: sky.skyState.mode,
    cameraMode: driveState.cameraMode,
    quality: qualityMode,
    currentCityName,
    discoveredLandmarks,
    visitedCities,
    unlockedAchievements,
    circuitActive: circuit.active,
    whispers: savedWhispers,
  }),
  openAtlas: () => atlas.openAtlas(),
  toggleMusic: () => {
    const on = music.toggle();
    if (on) flashNowPlaying(music.getTrackName());
  },
  nextMusicTrack: () => {
    const name = music.nextTrack();
    if (!music.isEnabled()) music.start();
    flashNowPlaying(name);
  },
  toggleSfx: () => audio.toggle(),
  setSkyMode,
  setCameraMode,
  toggleQuality,
  respawnSUV: () => respawnToDryShore('RESCUED!', 'Returned cleanly to the nearest dry road.'),
  resetWorld,
  triggerHorn: () => triggerHorn(),
  applyPaint: (paint) => {
    savedPaintId = paint.id;
    saveProgress();
    suv.setPaint(paint.body, paint.dark, paint.trim);
    audio.playChime();
    showToast('SUV PAINT', paint.name, 'Your Luxury SUV has been repainted live!');
  },
  startCircuit,
  plantWhisper: (flag, message) => {
    const x = suv.root.position.x + Math.sin(suv.root.rotation.y) * 3.5;
    const z = suv.root.position.z + Math.cos(suv.root.rotation.y) * 3.5;
    world.addWhisperBeacon(x, z, flag, message);
    savedWhispers.push({ x, z, flag, message });
    if (savedWhispers.length > 30) savedWhispers = savedWhispers.slice(-30);
    try {
      localStorage.setItem('mastermoh_whispers_v1', JSON.stringify(savedWhispers));
    } catch (_) {}
    unlockAchievement('whisper-sent', 'WHISPER PLANTED!', `${flag} "${message}" is now glowing in 3D!`);
  },
  showToast,
});

function closeIntro() {
  if (!introOpen) return;
  introOpen = false;
  startupActive = false;
  if (bootSplash) bootSplash.classList.add('is-done');
  introOverlay.classList.remove('is-booting');
  introOverlay.classList.add('is-hidden');
  characters.seatBlueInSUV();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    suv.spawnDust(suv.root.position.x + Math.cos(a) * 1.4, 0.5, suv.root.position.z + Math.sin(a) * 1.4, 1.0, 0x2e5bd6);
  }
  music.start();
  audio.setEnabled(true);
  flashNowPlaying(music.getTrackName());
}

function triggerJump() {
  if (introOpen || inspector.isOpen() || atlas.isAtlasOpen() || gameMenu.isOpen()) return;
  const surfaceY = getSurfaceHeightAt(suv.root.position.x, suv.root.position.z).height;
  const inWater = driveState.y < world.WATER_Y;
  if (driveState.y <= surfaceY + 0.22 || inWater) {
    driveState.vy = inWater ? 8.2 : 9.8;
    audio.playJump();
    if (inWater) suv.spawnSplash(suv.root.position.x, world.WATER_Y, suv.root.position.z, 8);
    else {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        suv.spawnDust(suv.root.position.x + Math.cos(a) * 1.25, driveState.y + 0.25, suv.root.position.z + Math.sin(a) * 1.25, 1.15, 0xd5ef86);
      }
    }
  }
}

function triggerHorn() {
  suv.triggerHornFlash();
  audio.playHorn();
  const surprised = characters.onHornNear(suv.root.position);
  if (surprised) {
    showToast('RED MOH', 'WHOA!!', 'You startled Red Moh with that luxury SUV horn!');
  }
  const duck = world.easterObjects.luckyDuck;
  if (duck && Math.hypot(suv.root.position.x - duck.x, suv.root.position.z - duck.z) < 16) {
    duck.jumpPhase = 1.0;
    setTimeout(() => audio.playDuckQuack(), 260);
    unlockAchievement('journey-duck', 'LUCKY GOLDEN DUCK!', 'You honked at the crowned pond relic—quack!');
  }
}

// Corner & Prompt Button Bindings
document.getElementById('startDriveBtn').addEventListener('click', closeIntro);
document.getElementById('menuToggleBtn').addEventListener('click', () => {
  closeIntro();
  inspector.close();
  atlas.closeAtlas();
  gameMenu.toggle();
});
document.getElementById('openMapBtn').addEventListener('click', () => {
  closeIntro();
  inspector.close();
  gameMenu.close();
  atlas.toggleAtlas();
});
document.getElementById('minimapCard').addEventListener('click', () => {
  closeIntro();
  inspector.close();
  gameMenu.close();
  atlas.toggleAtlas();
});
function triggerContextAction() {
  if (activeLandmark) {
    inspector.openLandmark(activeLandmark);
  } else if (activeSpecialAction && activeSpecialAction.kind === 'race') {
    startCircuit();
  } else if (activeSpecialAction && activeSpecialAction.kind === 'whisper') {
    gameMenu.open('whisper');
  } else {
    atlas.openAtlas();
  }
}

document.getElementById('enterZoneBtn').addEventListener('click', triggerContextAction);

const input = createInputController({
  isIntroOpen: () => introOpen,
  isModalOpen: () => inspector.isOpen() || atlas.isAtlasOpen() || gameMenu.isOpen(),
  closeIntro,
  onEscape: () => {
    if (inspector.isOpen() || atlas.isAtlasOpen() || gameMenu.isOpen()) {
      inspector.close();
      atlas.closeAtlas();
      gameMenu.close();
    } else {
      gameMenu.open();
    }
  },
  toggleAtlas: () => {
    inspector.close();
    gameMenu.close();
    atlas.toggleAtlas();
  },
  onJump: triggerJump,
  onHorn: triggerHorn,
  onToggleCamera: toggleCamera,
  onCycleSky: cycleSky,
  onReset: resetWorld,
  onActionE: triggerContextAction,
});

// ============================================================
// EXACT OBB + CIRCLE COLLISION SOLVER (2-SPHERE SUV CAPSULE!)
// Zero invisible diagonal walls, smooth wall sliding, zero getting stuck!
// ============================================================
function shortestAngleDiff(current, target) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function getRampHeightAt(x, z) {
  for (const r of world.ramps) {
    const dx = x - r.x;
    const dz = z - r.z;
    const cos = Math.cos(r.rotY);
    const sin = Math.sin(r.rotY);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lx) <= r.width * 0.52 && Math.abs(lz) <= r.length * 0.52) {
      const progress = THREE.MathUtils.clamp((lz + r.length * 0.5) / r.length, 0, 1);
      return { height: progress * r.height, progress, ramp: r };
    }
  }
  return { height: -Infinity, progress: 0, ramp: null };
}

function getSurfaceHeightAt(x, z) {
  const terrainY = world.getTerrainHeight(x, z);
  const bridgeY = world.getBridgeHeightAt(x, z);
  const rampCheck = getRampHeightAt(x, z);
  const height = Math.max(terrainY, bridgeY, rampCheck.height);
  return {
    height,
    terrainY,
    onBridge: bridgeY >= terrainY && bridgeY > -50,
    ramp: rampCheck.height >= terrainY && rampCheck.height >= bridgeY ? rampCheck.ramp : null,
    rampProgress: rampCheck.progress,
  };
}

function resolveStaticCollisions() {
  if (driveState.y >= 2.3) return;
  const sinH = Math.sin(suv.root.rotation.y);
  const cosH = Math.cos(suv.root.rotation.y);
  // 2-Sphere Capsule matching exact SUV silhouette (width ~2.16m, length ~4.4m)
  const sphereOffsets = [1.08, -1.08];
  const sphereR = 1.06;

  let hitNormalX = 0;
  let hitNormalZ = 0;
  let hitAny = false;

  for (let pass = 0; pass < 2; pass++) {
    for (const off of sphereOffsets) {
      const sx = suv.root.position.x + sinH * off;
      const sz = suv.root.position.z + cosH * off;

      for (const col of world.staticColliders) {
        if (col.type === 'circle') {
          const dx = sx - col.x;
          const dz = sz - col.z;
          const minD = col.r + sphereR;
          const d2 = dx * dx + dz * dz;
          if (d2 < minD * minD && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const nz = dz / d;
            const push = minD - d;
            suv.root.position.x += nx * push;
            suv.root.position.z += nz * push;
            hitNormalX += nx;
            hitNormalZ += nz;
            hitAny = true;
          }
        } else {
          // Exact Oriented Bounding Box (OBB) collision in local collider space!
          const dx = sx - col.x;
          const dz = sz - col.z;
          const c = Math.cos(col.rotY);
          const s = Math.sin(col.rotY);
          // Transform world delta into collider local coordinates (matching Three.js rotation.y)
          const lx = dx * c - dz * s;
          const lz = dx * s + dz * c;
          const cx = THREE.MathUtils.clamp(lx, -col.hx, col.hx);
          const cz = THREE.MathUtils.clamp(lz, -col.hz, col.hz);
          const rx = lx - cx;
          const rz = lz - cz;
          const d2 = rx * rx + rz * rz;

          if (d2 < sphereR * sphereR) {
            let nlx = 0;
            let nlz = 0;
            let push = 0;
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2);
              nlx = rx / d;
              nlz = rz / d;
              push = sphereR - d;
            } else {
              // Deep overlap fallback: eject cleanly along shallowest local axis!
              const penX = col.hx - Math.abs(lx);
              const penZ = col.hz - Math.abs(lz);
              if (penX < penZ) {
                nlx = lx >= 0 ? 1 : -1;
                push = penX + sphereR;
              } else {
                nlz = lz >= 0 ? 1 : -1;
                push = penZ + sphereR;
              }
            }
            // Transform push normal back into world coordinates
            const wnx = nlx * c + nlz * s;
            const wnz = -nlx * s + nlz * c;
            suv.root.position.x += wnx * push;
            suv.root.position.z += wnz * push;
            hitNormalX += wnx;
            hitNormalZ += wnz;
            hitAny = true;
          }
        }
      }
    }
  }

  // Smooth Wall-Sliding Response: removes ONLY head-on inward velocity component — preserves drift momentum cleanly!
  if (hitAny) {
    const nLen = Math.hypot(hitNormalX, hitNormalZ);
    if (nLen > 1e-4) {
      const nx = hitNormalX / nLen;
      const nz = hitNormalZ / nLen;
      const inward = driveState.vx * nx + driveState.vz * nz;
      if (inward < 0) {
        driveState.vx -= nx * inward * 1.15;
        driveState.vz -= nz * inward * 1.15;
        driveState.speed = driveState.vx * sinH + driveState.vz * cosH;
      }
    }
  }
}

// ============================================================
// PHYSICS, WATER DEPTH SUBMERSION, PROPS, CIRCUIT & ACHIEVEMENTS
// ============================================================
function updatePhysics(dt, elapsed, nightFactor) {
  const paused = introOpen || inspector.isOpen() || atlas.isAtlasOpen() || gameMenu.isOpen();
  const pad = paused ? null : input.pollGamepad(dt);

  const handbrake = !paused && (input.keys.brake || input.joy.brake || (pad && pad.brake));
  const dualPedalDrift = !paused && input.keys.up && input.keys.down;
  const driftInput = handbrake || dualPedalDrift;
  const mobileReversing = !paused && input.joy.reverse;
  if (overclockTimer > 0) overclockTimer = Math.max(0, overclockTimer - dt);
  if (driveState.driftBoostTimer > 0) driveState.driftBoostTimer = Math.max(0, driveState.driftBoostTimer - dt);
  const boosting =
    !paused &&
    !mobileReversing &&
    (input.keys.boost || input.joy.boost || (pad && pad.boost) || overclockTimer > 0 || driveState.driftBoostTimer > 0);

  // Check Current Water Depth Submersion!
  const submersion = THREE.MathUtils.clamp((world.WATER_Y - driveState.y) / 1.65, 0, 1);
  const inWater = driveState.y < world.WATER_Y - 0.04;

  // Heavy water resistance so you CANNOT zip across water — you splash & sink cleanly!
  const waterDragSpeedMul = inWater ? THREE.MathUtils.lerp(0.68, 0.24, submersion) : 1.0;
  const topSpeed = (overclockTimer > 0 ? 38 : boosting ? driveState.boostSpeed : driveState.maxSpeed) * waterDragSpeedMul;

  let throttle = 0;
  let steerInput = 0;

  if (!paused) {
    if (pad && (Math.abs(pad.throttle) > 0.05 || Math.abs(pad.steer) > 0.05)) {
      throttle = pad.throttle;
      steerInput = pad.steer;
    } else if (mobileReversing) {
      throttle = -1;
      if (input.joy.active && Math.abs(input.joy.x) > 0.1) steerInput = -input.joy.x;
    } else if (input.joy.active && input.joy.mag > 0.12) {
      if (driveState.cameraMode === 'chase') {
        steerInput = -input.joy.x;
        throttle = -input.joy.y;
      } else {
        const camForward = new THREE.Vector3();
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        camForward.normalize();
        const camRight = new THREE.Vector3(-camForward.z, 0, camForward.x);
        const moveVec = new THREE.Vector3()
          .addScaledVector(camRight, input.joy.x)
          .addScaledVector(camForward, -input.joy.y);
        const desiredHeading = Math.atan2(moveVec.x, moveVec.z);
        const diff = shortestAngleDiff(suv.root.rotation.y, desiredHeading);
        steerInput = THREE.MathUtils.clamp(diff * 2.35, -1, 1);
        throttle = input.joy.mag * (Math.abs(diff) > 2.15 ? 0.35 : 1.0);
      }
    } else {
      if (dualPedalDrift) {
        // Holding BOTH Gas (W) + Brake (S) + Steer triggers GTA Sports Drifting!
        throttle = 1;
      } else {
        if (input.keys.up || boosting) throttle += 1;
        if (input.keys.down) throttle -= 1;
      }
      if (input.keys.left) steerInput += 1;
      if (input.keys.right) steerInput -= 1;
    }
  }

  const reversing = throttle < -0.05;

  // ============================================================
  // GTA / REAL SPORTS DRIFTING — TRUE 2D VELOCITY + LATERAL SLIP!
  // Hold Gas (W) + Brake/Handbrake (Space or S) + Left/Right to kick
  // the rear tail wide sideways with continuous smoke & rubber skids!
  // ============================================================
  const h = suv.root.rotation.y;
  const fx = Math.sin(h);
  const fz = Math.cos(h);
  const rx = Math.cos(h);
  const rz = -Math.sin(h);

  let forwardSpeed = driveState.vx * fx + driveState.vz * fz;
  let lateralSpeed = driveState.vx * rx + driveState.vz * rz;

  const isPowerDrift = !inWater && driftInput && throttle > 0.05;
  const isPureBrake = !inWater && handbrake && throttle <= 0.05;

  if (isPureBrake) {
    forwardSpeed = THREE.MathUtils.damp(forwardSpeed, 0, 5.2, dt);
  } else if (throttle > 0.01) {
    const accelMul = (boosting ? 1.55 : isPowerDrift ? 0.96 : 1.0) * (inWater ? 0.55 : 1.0);
    forwardSpeed += throttle * driveState.accel * accelMul * dt;
    // Slight sports-drift speed cap so you hold sweeping slides & donuts smoothly!
    if (isPowerDrift && forwardSpeed > topSpeed * 0.86) {
      forwardSpeed = THREE.MathUtils.damp(forwardSpeed, topSpeed * 0.86, 2.2, dt);
    }
  } else if (throttle < -0.01) {
    forwardSpeed += throttle * (driveState.accel * (inWater ? 0.55 : 0.9)) * dt;
  } else {
    forwardSpeed = THREE.MathUtils.damp(forwardSpeed, 0, driveState.friction * (inWater ? 1.35 : 0.45), dt);
  }

  forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, driveState.reverseMax * waterDragSpeedMul, topSpeed);

  // Responsive steering & sports drift tail-whip yaw rate
  driveState.steer = THREE.MathUtils.damp(driveState.steer, steerInput * 0.62, 11, dt);
  const totalSpeed = Math.hypot(forwardSpeed, lateralSpeed);
  const speedFactor = isPowerDrift ? Math.min(1, Math.max(0.45, totalSpeed / 4.2)) : Math.min(1, totalSpeed / 4.6);
  const dirSign = forwardSpeed >= -0.2 ? 1 : -1;
  const turnMul = isPowerDrift ? 3.35 : handbrake ? 2.9 : 2.3;
  suv.root.rotation.y += driveState.steer * turnMul * speedFactor * dirSign * dt;

  // Extra rear tail kick-out when powersliding + steering (enables tight GTA donuts & sweeping corners!)
  if (isPowerDrift && Math.abs(steerInput) > 0.1) {
    lateralSpeed -= steerInput * Math.min(11, Math.max(3.5, Math.abs(forwardSpeed) * 0.48)) * dt;
  }

  // Tire Lateral Grip: high grip when cruising, loose buttery slip when GTA drifting!
  const lateralGrip = inWater ? 6.5 : isPowerDrift ? 1.65 : handbrake ? 2.4 : 9.4;
  lateralSpeed = THREE.MathUtils.damp(lateralSpeed, 0, lateralGrip, dt);
  lateralSpeed = THREE.MathUtils.clamp(lateralSpeed, -17, 17);

  // Reconstruct world velocity along NEW heading so inertia physically swings the rear tail wide!
  const nh = suv.root.rotation.y;
  const nfx = Math.sin(nh);
  const nfz = Math.cos(nh);
  const nrx = Math.cos(nh);
  const nrz = -Math.sin(nh);
  driveState.vx = nfx * forwardSpeed + nrx * lateralSpeed;
  driveState.vz = nfz * forwardSpeed + nrz * lateralSpeed;
  driveState.speed = forwardSpeed;
  driveState.lateralSpeed = lateralSpeed;

  if (Math.hypot(driveState.vx, driveState.vz) < 0.05 && Math.abs(throttle) < 0.05) {
    driveState.vx = driveState.vz = driveState.speed = driveState.lateralSpeed = 0;
  }

  suv.root.position.x += driveState.vx * dt;
  suv.root.position.z += driveState.vz * dt;

  // Vertical Surface, Bridge Arch, Stunt Ramp & Deep Water Sinking Physics!
  const surf = getSurfaceHeightAt(suv.root.position.x, suv.root.position.z);
  const gravity = inWater ? 8.5 : 24;
  driveState.vy -= gravity * dt;
  if (inWater && driveState.vy < -3.2) driveState.vy = -3.2; // Water cushions sink rate smoothly!
  driveState.y += driveState.vy * dt;

  if (driveState.y <= surf.height) {
    const wasAirborne = driveState.vy < -5.2;
    driveState.y = surf.height;
    if (surf.ramp && surf.rampProgress > 0.78 && Math.abs(driveState.speed) > 13) {
      driveState.vy = Math.min(13.8, Math.abs(driveState.speed) * 0.47);
      audio.playJump();
      if (surf.ramp.tag === 'near-stunt') {
        unlockAchievement('near-jump', 'ACTION! TAKE RECORDED!', 'Epic airborne stunt past Near Studio Camera!');
      }
    } else {
      driveState.vy = 0;
    }
    if (wasAirborne && !inWater) {
      audio.playLand();
      for (let i = 0; i < 4; i++) {
        suv.spawnDust(suv.root.position.x + (Math.random() - 0.5) * 2, driveState.y + 0.2, suv.root.position.z + (Math.random() - 0.5) * 2, 1.15);
      }
    }
  }

  // Gentle underwater buoyancy bob when submerged!
  const waterBob = inWater ? Math.sin(elapsed * 3.8) * 0.08 * submersion : 0;
  suv.root.position.y = driveState.y + waterBob;

  // Track last dry safe coordinate so "I'm stuck!" or deep-ocean auto-rescue always puts you back dry!
  if (!inWater && surf.height >= -0.02 && Math.hypot(suv.root.position.x, suv.root.position.z) < 113) {
    driveState.lastDryPos = {
      x: suv.root.position.x,
      z: suv.root.position.z,
      rotY: suv.root.rotation.y,
    };
  }

  // Water Plunge Splash, Underwater Bubbles, UNDER THE SEA Achievement & Deep Ocean Rescue!
  if (inWater && !wasInWater) {
    audio.playSplash(Math.min(1.4, 0.7 + Math.abs(driveState.speed) * 0.05));
    suv.spawnSplash(suv.root.position.x, world.WATER_Y, suv.root.position.z, 12);
    driveState.vx *= 0.48;
    driveState.vz *= 0.48;
    driveState.speed *= 0.48;
  }
  wasInWater = inWater;

  if (inWater) {
    bubbleTimer -= dt;
    if (bubbleTimer <= 0) {
      bubbleTimer = 0.14;
      suv.spawnDust(
        suv.root.position.x + (Math.random() - 0.5) * 2.2,
        Math.max(driveState.y + 0.6, world.WATER_Y - 0.3),
        suv.root.position.z + (Math.random() - 0.5) * 2.2,
        0.55 + Math.random() * 0.45,
        0xcffafe
      );
    }
    if (submersion > 0.42 && !unlockedAchievements.has('under-the-sea')) {
      unlockAchievement('under-the-sea', 'UNDER THE SEA!', 'You sunk right down with the swimming fishes!');
    }
    // Auto-rescue gently if deeply sunk in deep ocean/river for > 4.5s or far offshore
    const rFromCenter = Math.hypot(suv.root.position.x, suv.root.position.z);
    if (driveState.y < -1.85 || rFromCenter > 134) {
      deepSinkTimer += dt;
      if (deepSinkTimer > 4.2 || rFromCenter > 140) {
        deepSinkTimer = 0;
        respawnToDryShore('WATER RESCUE!', 'Towed your Luxury SUV safely back onto dry land!');
      }
    } else {
      deepSinkTimer = Math.max(0, deepSinkTimer - dt);
    }
  } else {
    deepSinkTimer = 0;
  }

  // Resolve Exact Tight OBB & Circle Collisions (2-Sphere SUV Capsule!)
  resolveStaticCollisions();

  // Dynamic Knockable Props (Pins, Soccer Ball, Moh Blocks, Windmill Hay Bales!)
  const carPropR = 1.45;
  let hitPropThisFrame = false;
  for (const prop of world.dynamicProps) {
    const dx = prop.mesh.position.x - suv.root.position.x;
    const dz = prop.mesh.position.z - suv.root.position.z;
    const dist = Math.hypot(dx, dz);
    const minDist = carPropR + prop.radius;
    if (dist < minDist && dist > 0.001 && driveState.y < 2.6) {
      const nx = dx / dist;
      const nz = dz / dist;
      const boostMul = prop.isBall ? 1.45 : 1.05;
      const impact = Math.max(7, Math.abs(driveState.speed) * boostMul);
      prop.vx += nx * impact;
      prop.vz += nz * impact;
      prop.vy = Math.min(9.5, impact * (prop.isBall ? 0.34 : 0.44));
      prop.vrx = (Math.random() - 0.5) * 14;
      prop.vrz = (Math.random() - 0.5) * 14;
      if (!prop.knocked) hitPropThisFrame = true;
      prop.knocked = true;
    }

    const floorY = prop.isBall ? prop.radius : prop.isBox ? 0.72 : 0;
    if (Math.abs(prop.vx) > 0.02 || Math.abs(prop.vz) > 0.02 || prop.mesh.position.y > floorY + 0.01) {
      prop.mesh.position.x += prop.vx * dt;
      prop.mesh.position.z += prop.vz * dt;
      prop.mesh.position.y += prop.vy * dt;
      prop.vy -= 19 * dt;
      if (prop.mesh.position.y <= floorY) {
        prop.mesh.position.y = floorY;
        prop.vy = Math.abs(prop.vy) > 2 ? -prop.vy * (prop.isBall ? 0.58 : 0.32) : 0;
        prop.vx *= prop.isBall ? 0.96 : 0.87;
        prop.vz *= prop.isBall ? 0.96 : 0.87;
        prop.vrx *= 0.84;
        prop.vrz *= 0.84;
      }
      prop.mesh.rotation.x += prop.vrx * dt;
      prop.mesh.rotation.z += prop.vrz * dt;
    }
  }
  if (hitPropThisFrame) audio.playPropHit();

  checkAchievementsAndCircuit(dt);

  // GTA Sports Drift Skid Marks, Billowing Twin-Tire Smoke & Mini-Turbo Exit Surge!
  driveState.dustTimer -= dt;
  driveState.skidTimer -= dt;
  const onDryGround = !inWater && driveState.y <= surf.height + 0.14;
  const absLat = Math.abs(driveState.lateralSpeed);
  const absTotal = Math.hypot(driveState.vx, driveState.vz);
  const drifting = onDryGround && ((isPowerDrift && absTotal > 3.8) || (absLat > 2.3 && absTotal > 4.5));
  const driftIntensity = drifting ? THREE.MathUtils.clamp((absLat + (isPowerDrift ? 3.5 : 0)) / 9.5, 0.25, 1.0) : 0;

  if (drifting && absLat > 2.0) {
    driveState.driftCharge = Math.min(1.6, driveState.driftCharge + dt);
  } else {
    // Release Space/Drift after a sustained sideways slide for a crisp sports exit surge!
    if (driveState.driftCharge > 0.75 && onDryGround && throttle > 0.05) {
      driveState.driftBoostTimer = 0.75;
    }
    driveState.driftCharge = 0;
  }

  const sin = Math.sin(suv.root.rotation.y);
  const cos = Math.cos(suv.root.rotation.y);
  if (drifting && driveState.skidTimer <= 0) {
    driveState.skidTimer = 0.028;
    const travelYaw = absTotal > 1.2 ? Math.atan2(driveState.vx, driveState.vz) : suv.root.rotation.y;
    [-1.08, 1.08].forEach((side) => {
      suv.stampSkid(
        suv.root.position.x - sin * 1.42 + cos * side,
        suv.root.position.z - cos * 1.42 - sin * side,
        travelYaw
      );
    });
  }

  if (onDryGround && driveState.dustTimer <= 0 && (drifting || absTotal > 11 || boosting)) {
    driveState.dustTimer = drifting ? 0.028 : boosting ? 0.045 : 0.11;
    if (drifting) {
      // Billowing white tire smoke + warm road dust pouring out from BOTH rear tires!
      [-1.08, 1.08].forEach((side, idx) => {
        const wx = suv.root.position.x - sin * 1.55 + cos * side;
        const wz = suv.root.position.z - cos * 1.55 - sin * side;
        const smokeColor = (idx + Math.floor(elapsed * 10)) % 2 === 0 ? 0xf1f5f9 : 0xe5dcc8;
        suv.spawnDust(
          wx + (Math.random() - 0.5) * 0.45,
          driveState.y + 0.24,
          wz + (Math.random() - 0.5) * 0.45,
          1.15 + driftIntensity * 0.65,
          smokeColor,
          0.72
        );
      });
    } else {
      const bx = suv.root.position.x - sin * 2.25;
      const bz = suv.root.position.z - cos * 2.25;
      suv.spawnDust(
        bx + (Math.random() - 0.5) * 0.9,
        driveState.y + 0.25,
        bz + (Math.random() - 0.5) * 0.9,
        0.9,
        boosting ? 0x7ef9ff : 0xf4ecd8
      );
    }
  }

  suv.updateVisuals(dt, {
    speed: driveState.speed,
    steer: driveState.steer,
    lateralSpeed: driveState.lateralSpeed,
    throttle,
    braking: handbrake || dualPedalDrift,
    drifting,
    reversing,
    boosting,
    airborneHeight: Math.max(0, driveState.y - surf.height),
    nightFactor,
    elapsed,
  });
  audio.updateEngine(absTotal, boosting, driftIntensity, submersion);
  speedReadoutEl.textContent = `${Math.round(absTotal * 3.6)} KM/H`;
}

function checkAchievementsAndCircuit(dt) {
  const { bowlingPins, soccerBall, soccerGoal, boostGates, mohBlocks, bmoCoins, hayBales, campfire, bridgeZone } =
    world.easterObjects;
  const cx = suv.root.position.x;
  const cz = suv.root.position.z;

  // Adventure: Leave Moh Square landing plaza
  if (!unlockedAchievements.has('adventure') && Math.hypot(cx, cz) > 26) {
    unlockAchievement('adventure', "I'M GOING ON AN ADVENTURE!", 'Left Moh Square to explore the island!');
  }

  // #1 Moh Square Bowling Strike
  if (!unlockedAchievements.has('hub-bowling')) {
    const down = bowlingPins.filter((p) => p.knocked).length;
    if (down >= 6) unlockAchievement('hub-bowling', 'PLAZA STRIKE!', `Knocked down ${down}/10 Moh Square pins!`);
  }

  // #2 Schoolama Soccer Goal
  if (soccerBall && soccerGoal) {
    if (soccerGoal.scoredCooldown > 0) soccerGoal.scoredCooldown -= dt;
    if (
      soccerGoal.scoredCooldown <= 0 &&
      soccerBall.mesh.position.z <= soccerGoal.z &&
      soccerBall.mesh.position.z >= soccerGoal.z - 3.5 &&
      Math.abs(soccerBall.mesh.position.x - soccerGoal.x) <= soccerGoal.halfW
    ) {
      soccerGoal.scoredCooldown = 3.5;
      unlockAchievement('schoolama-goal', 'GOOOAL! SCHOOLAMA CUP!', 'Top-corner finish on the Schoolama quad!');
      setTimeout(() => {
        soccerBall.mesh.position.set(soccerBall.homeX, soccerBall.homeY, soccerBall.homeZ);
        soccerBall.vx = soccerBall.vy = soccerBall.vz = 0;
      }, 2400);
    }
  }

  // #3 Feedback Lab 3 Energy Arches
  for (const g of boostGates) {
    if (!g.hit && Math.hypot(cx - g.x, cz - g.z) < 3.6) {
      g.hit = true;
      audio.playCoin(g.idx * 2);
      const hitCount = boostGates.filter((x) => x.hit).length;
      if (hitCount === boostGates.length) {
        overclockTimer = 4.5;
        unlockAchievement('feedback-overclock', 'AI OVERCLOCK TURBO!', 'All 3 Feedback Lab arches linked — MAX BOOST!');
      } else {
        showToast('LAB ARCH', `Energy Gate ${hitCount}/3`, 'Hit all 3 cyan arches for Overclock Turbo!');
      }
    }
  }

  // #4 Moh Studios Pyramid Smash
  if (!unlockedAchievements.has('moh-smash')) {
    if (mohBlocks.filter((b) => b.knocked).length >= 5) {
      unlockAchievement('moh-smash', 'STUDIO PYRAMID SMASH!', 'Scattered the Moh Studios architectural blocks!');
    }
  }

  // #5 BMO Reserve 8 Golden Coins
  for (const c of bmoCoins) {
    if (!c.collected && Math.hypot(cx - c.x, cz - c.z) < 2.65) {
      c.collected = true;
      c.mesh.visible = false;
      const got = bmoCoins.filter((x) => x.collected).length;
      audio.playCoin(got - 1);
      if (got === bmoCoins.length) {
        unlockAchievement('bmo-coins', 'ZERO-BASED JACKPOT!', 'Collected all 8 BMO Reserve Golden Coins!');
      } else {
        showToast('BMO COIN', `${got} / ${bmoCoins.length} Coins`, 'Keep drifting around BMO Reserve!');
      }
    }
  }

  // #7 Arched River Bridge Crossing
  if (bridgeZone && !unlockedAchievements.has('journey-bridge') && Math.hypot(cx - bridgeZone.x, cz - bridgeZone.z) < bridgeZone.r) {
    unlockAchievement('journey-bridge', 'RIVER BRIDGE CROSSED!', 'Scenic arched stone crossing over the fish river!');
  }

  // #8 Windmill Hay Bale Smash
  if (!unlockedAchievements.has('journey-windmill') && hayBales.filter((h) => h.knocked).length >= 3) {
    unlockAchievement('journey-windmill', 'WINDMILL HAY SMASH!', 'You plowed right through the Windmill Ridge bales!');
  }

  // #10 Whispering Campfire Rest Stop
  if (campfire && !unlockedAchievements.has('journey-campfire') && Math.hypot(cx - campfire.x, cz - campfire.z) < campfire.r) {
    unlockAchievement('journey-campfire', 'CAMPFIRE REST STOP!', 'Cozy fireside clearing on the road to Near Studio Lot!');
  }

  // Active Island Circuit Time-Trial Logic + 3D Floating Guide Arrow!
  if (circuit.active) {
    circuit.elapsedMs += dt * 1000;
    circuitTimeText.textContent = formatRaceTime(circuit.elapsedMs);
    const gate = world.circuitGates[circuit.nextGateIdx];
    if (gate) {
      raceArrow.visible = true;
      raceArrow.position.set(cx, suv.root.position.y + 4.15 + Math.sin(circuit.elapsedMs * 0.008) * 0.22, cz);
      raceArrow.rotation.y = Math.atan2(gate.x - cx, gate.z - cz);
      if (Math.hypot(cx - gate.x, cz - gate.z) < 6.2) {
        audio.playCoin(circuit.nextGateIdx);
        circuit.nextGateIdx++;
        if (circuit.nextGateIdx >= world.circuitGates.length) {
          const finalMs = circuit.elapsedMs;
          stopCircuit();
          gameMenu.recordCircuitTime(finalMs);
          unlockAchievement('circuit-finisher', 'CIRCUIT FINISHED!', `Lap Time: ${formatRaceTime(finalMs)} — Added to Leaderboard!`);
        } else {
          updateCircuitGateVisuals();
          circuitGateText.textContent = `GATE ${circuit.nextGateIdx + 1} / ${world.circuitGates.length}`;
        }
      }
    }
  }
}

// ============================================================
// FREE ORBIT + ZOOM CAMERA RIG (ISO / CHASE / TOP)
// ============================================================
const camTarget = new THREE.Vector3();
const camLook = new THREE.Vector3();

function updateCamera(dt) {
  // Smooth Cinematic 3D Crane Swoop during startup & welcome overlay!
  if (introOpen && startupActive) {
    startupSwoopT = Math.min(1, startupSwoopT + dt / (prefersReducedMotion ? 0.2 : 2.3));
    const ease = 1 - Math.pow(1 - startupSwoopT, 3);
    const orbitAngle = (1 - ease) * 0.72 + Math.sin(clock.elapsedTime * 0.28) * 0.12 * ease;
    const dist = THREE.MathUtils.lerp(46, isMobile ? 26 : 21, ease);
    const height = THREE.MathUtils.lerp(34, 13.5, ease);
    camTarget.set(
      suv.root.position.x + Math.sin(orbitAngle) * dist,
      height,
      suv.root.position.z + Math.cos(orbitAngle) * dist
    );
    camLook.set(suv.root.position.x, 1.8, suv.root.position.z - 2.5);
    camera.position.lerp(camTarget, 1 - Math.exp(-4.5 * dt));
    camera.lookAt(camLook);
    return;
  }

  const boosting = !introOpen && !inspector.isOpen() && !gameMenu.isOpen() && (input.keys.boost || input.joy.boost || overclockTimer > 0);
  const targetFov = boosting && Math.abs(driveState.speed) > 10 ? 54 : 46;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
    camera.updateProjectionMatrix();
  }

  const inspected = inspector.getCurrentLandmark();
  if (inspected) {
    const off = inspected.camOffset || { x: 0, y: 8.5, z: 11 };
    camTarget.set(inspected.x + off.x, off.y, inspected.z + off.z);
    camLook.set(inspected.x, 2.8, inspected.z - 2);
  } else {
    const o = input.orbit;
    if (driveState.cameraMode === 'chase' && !o.dragging && Math.abs(driveState.speed) > 4) {
      o.idleTimer += dt;
      if (o.idleTimer > 3.5) {
        o.yawOffset = THREE.MathUtils.damp(o.yawOffset, 0, 2.2, dt);
        o.pitchOffset = THREE.MathUtils.damp(o.pitchOffset, 0, 2.2, dt);
      }
    }

    let baseYaw = 0;
    let basePitch = 0.62;
    let baseDist = isMobile ? 28 : 24.5;
    let lookAhead = 2.0;

    if (driveState.cameraMode === 'chase') {
      baseYaw = suv.root.rotation.y + Math.PI;
      basePitch = 0.34;
      baseDist = isMobile ? 14.5 : 12.2;
      lookAhead = 7.5;
    } else if (driveState.cameraMode === 'top') {
      baseYaw = 0;
      basePitch = 1.18;
      baseDist = isMobile ? 38 : 34;
      lookAhead = 0.5;
    }

    const yaw = baseYaw + o.yawOffset;
    const pitch = THREE.MathUtils.clamp(basePitch + o.pitchOffset, 0.16, 1.38);
    const dist = baseDist * o.zoomDistance;

    const horiz = Math.cos(pitch) * dist;
    const vert = Math.sin(pitch) * dist;

    camTarget.set(
      suv.root.position.x + Math.sin(yaw) * horiz,
      Math.max(2.2, suv.root.position.y + vert + 1.4),
      suv.root.position.z + Math.cos(yaw) * horiz
    );

    camLook.set(
      suv.root.position.x + Math.sin(suv.root.rotation.y) * lookAhead,
      Math.max(-0.4, suv.root.position.y + 1.7),
      suv.root.position.z + Math.cos(suv.root.rotation.y) * lookAhead
    );
  }

  camera.position.lerp(camTarget, 1 - Math.exp(-6.2 * dt));
  camera.lookAt(camLook);
}

function updateZonesAndCityLabel(elapsed) {
  world.padRings.forEach(({ ring, fill, landmark }, idx) => {
    const pulse = 1 + Math.sin(elapsed * 2.8 + idx) * 0.045;
    ring.scale.setScalar(pulse);
    fill.material.opacity = activeLandmark && activeLandmark.id === landmark.id ? 0.44 : 0.2;
  });

  let nearestCity = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = Math.hypot(suv.root.position.x - c.x, suv.root.position.z - c.z);
    if (d < bestD) {
      bestD = d;
      nearestCity = c;
    }
  }

  if (bestD < 30 && nearestCity.id !== 'hub' && !visitedCities.has(nearestCity.id)) {
    visitedCities.add(nearestCity.id);
    saveProgress();
    if (visitedCities.size >= 5) {
      unlockAchievement('traveler', 'ISLAND TRAVELER!', 'Visited all 5 Mastermoh0 project cities!');
    }
  }

  currentCityName = bestD < 32 ? nearestCity.name : 'Scenic Island Road';
  if (!activeLandmark) {
    const shortStatus = driveState.y < world.WATER_Y - 0.1 ? 'UNDERWATER' : bestD < 32 ? nearestCity.name.toUpperCase() : 'SCENIC ROAD';
    if (zoneStatusEl.textContent !== shortStatus) zoneStatusEl.textContent = shortStatus;
  }

  let found = null;
  for (const lm of LANDMARKS) {
    if (Math.hypot(suv.root.position.x - lm.x, suv.root.position.z - lm.z) <= lm.radius) {
      found = lm;
      break;
    }
  }

  // Also detect Interactive 3D Race Start Arch & ANY Whisper Crystal!
  let special = null;
  if (!found) {
    const rs = world.specialPads.raceStart;
    if (!circuit.active && rs && Math.hypot(suv.root.position.x - rs.x, suv.root.position.z - rs.z) <= rs.radius) {
      special = {
        kind: 'race',
        id: 'race-start',
        color: '#f43f5e',
        kicker: '🏁 ISLAND CIRCUIT · 8-GATE TIME TRIAL',
        title: 'Start Island Race',
        btnText: 'Start Race',
      };
    } else {
      for (const wb of world.whisperBeacons) {
        if (Math.hypot(suv.root.position.x - wb.x, suv.root.position.z - wb.z) <= 5.0) {
          special = {
            kind: 'whisper',
            id: `whisper-${wb.x.toFixed(0)}`,
            color: '#f472b6',
            kicker: '✦ WHISPER CRYSTAL · VISITOR BEACON',
            title: 'Leave a Whisper on the Island',
            btnText: 'Leave Whisper',
          };
          break;
        }
      }
    }
  }

  const prevKey = activeLandmark ? activeLandmark.id : activeSpecialAction ? activeSpecialAction.id : null;
  const nextKey = found ? found.id : special ? special.id : null;

  if (prevKey !== nextKey) {
    activeLandmark = found;
    activeSpecialAction = special;
    const btnSpan = document.querySelector('#enterZoneBtn span');
    if (activeLandmark) {
      markDiscovered(activeLandmark);
      audio.playChime();
      promptDot.style.background = activeLandmark.color;
      promptKicker.textContent = activeLandmark.kicker;
      promptTitle.textContent = activeLandmark.title;
      if (btnSpan) btnSpan.textContent = 'Inspect';
      zoneStatusEl.textContent = activeLandmark.shortTitle.toUpperCase();
      zonePrompt.classList.add('is-visible');
      zonePrompt.setAttribute('aria-hidden', 'false');
    } else if (activeSpecialAction) {
      audio.playChime();
      promptDot.style.background = activeSpecialAction.color;
      promptKicker.textContent = activeSpecialAction.kicker;
      promptTitle.textContent = activeSpecialAction.title;
      if (btnSpan) btnSpan.textContent = activeSpecialAction.btnText;
      zonePrompt.classList.add('is-visible');
      zonePrompt.setAttribute('aria-hidden', 'false');
    } else {
      zonePrompt.classList.remove('is-visible');
      zonePrompt.setAttribute('aria-hidden', 'true');
    }
  }
}

// ============================================================
// MAIN DETERMINISTIC LOOP
// ============================================================
const clock = new THREE.Clock();
let tabHidden = false;
document.addEventListener('visibilitychange', () => {
  tabHidden = document.hidden;
  if (sharedAudioCtx) {
    if (tabHidden) sharedAudioCtx.suspend().catch(() => {});
    else if (music.isEnabled() || audio.isEnabled()) sharedAudioCtx.resume().catch(() => {});
  }
  if (!tabHidden) clock.getDelta();
});

function animate() {
  requestAnimationFrame(animate);
  if (tabHidden) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const nightFactor = sky.update(dt, suv.root.position);
  music.setNightFactor(nightFactor);
  updatePhysics(dt, elapsed, nightFactor);
  const surfCheck = getSurfaceHeightAt(suv.root.position.x, suv.root.position.z);
  characters.update(elapsed, dt, {
    carPos: suv.root.position,
    steer: driveState.steer,
    speed: driveState.speed,
    boosting: !introOpen && (input.keys.boost || input.joy.boost || overclockTimer > 0),
    airborne: driveState.y - surfCheck.height > 0.35,
    inWater: driveState.y < world.WATER_Y - 0.1,
  });
  for (const fn of world.animatedUpdates) fn(elapsed, dt, nightFactor);
  updateCamera(dt);
  updateZonesAndCityLabel(elapsed);
  atlas.drawMinimap(suv.root.position, suv.root.rotation.y);
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(qualityMode === 'high' ? Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2) : 1);
});
