import { LANDMARKS } from '../data/worldData.js';

// ============================================================
// BRUNO-SIMON-INSPIRED SPLIT-PANE GAME MENU MODAL
// 7 Interactive Tabs:
// 1. Home (Mastermoh0's Home)
// 2. Options (Cabin Music + Track, SFX, Sky, Camera, Quality, Stuck Respawn, Reset, Horn)
// 3. Controls (Mouse/Keyboard · Mobile/Tablet · Gamepad sub-tabs)
// 4. Achievements (16 Tracked Achievements + 6 Unlockable Live SUV Paints!)
// 5. Circuit (Live Island Time-Trial Race + Country-Flag Leaderboard)
// 6. Leave a Whisper (Plant Glowing 3D Crystal Message Beacons in the World!)
// 7. Behind the Scenes (Stack, Audio, Credits & Links)
// ============================================================

export const SUV_PAINTS = [
  { id: 'emerald', name: 'Moh Forest', need: 0, swatch: '#246b53', body: 0x246b53, dark: 0x154233, trim: 0xd5ef86 },
  { id: 'terracotta', name: 'Abuja Crimson', need: 2, swatch: '#c2410c', body: 0xc2410c, dark: 0x7c2d12, trim: 0xfde047 },
  { id: 'cyber', name: 'Cyber Cyan', need: 4, swatch: '#0ea5e9', body: 0x1e293b, dark: 0x0f172a, trim: 0x38bdf8 },
  { id: 'gold', name: 'Reserve Gold', need: 6, swatch: '#ca8a04', body: 0xb45309, dark: 0x78350f, trim: 0xfef08a },
  { id: 'sakura', name: 'Blossom Pearl', need: 8, swatch: '#db2777', body: 0xbe185d, dark: 0x831843, trim: 0xfbcfe8 },
  { id: 'royal', name: 'Obsidian Violet', need: 11, swatch: '#6d28d9', body: 0x4c1d95, dark: 0x2e1065, trim: 0xd5ef86 },
];

export const ACHIEVEMENT_DEFS = [
  { id: 'adventure', title: "I'm going on an adventure!", desc: 'Drive out of Moh Square onto the open island.', max: 1 },
  { id: 'traveler', title: 'Traveler', desc: 'Visit all 5 handcrafted project cities.', max: 5, kind: 'cities' },
  { id: 'architect', title: 'Code Architect', desc: 'Inspect project landmarks across the island.', max: LANDMARKS.length, kind: 'landmarks' },
  { id: 'under-the-sea', title: 'Under the Sea', desc: 'Go make friends with the fishes — sink into deep water.', max: 1 },
  { id: 'hub-bowling', title: 'Plaza Strike!', desc: 'Knock down 6+ bowling pins at Moh Square.', max: 1 },
  { id: 'schoolama-goal', title: 'Goooal! Schoolama Cup', desc: 'Score a goal with the giant soccer ball on campus.', max: 1 },
  { id: 'feedback-overclock', title: 'AI Overclock Turbo', desc: 'Link all 3 cyan energy arches in Feedback Lab.', max: 1 },
  { id: 'moh-smash', title: 'Studio Pyramid Smash', desc: 'Blast through the Moh Studios brand block tower.', max: 1 },
  { id: 'bmo-coins', title: 'Zero-Based Jackpot', desc: 'Collect all 8 spinning gold coins in BMO Reserve.', max: 1 },
  { id: 'near-jump', title: 'Action! Take Recorded!', desc: 'Launch off the Near Studio director stunt ramp.', max: 1 },
  { id: 'journey-bridge', title: 'River Bridge Crossed', desc: 'Cross the arched stone bridge over the fish river.', max: 1 },
  { id: 'journey-windmill', title: 'Windmill Hay Smash', desc: 'Plow through the golden hay bales at Windmill Ridge.', max: 1 },
  { id: 'journey-duck', title: 'Lucky Golden Duck', desc: 'Honk your SUV horn near the crowned pond duck.', max: 1 },
  { id: 'journey-campfire', title: 'Campfire Rest Stop', desc: 'Discover the cozy whispering campfire glade.', max: 1 },
  { id: 'whisper-sent', title: "It's About Sending a Message", desc: 'Plant a glowing 3D Whisper beacon on the island.', max: 1 },
  { id: 'circuit-finisher', title: 'Island Circuit Champion', desc: 'Complete a full 8-gate Island Circuit time trial.', max: 1 },
];

const FLAGS = ['🇳🇬', '🇬🇧', '🇺🇸', '🇨🇦', '🇫🇷', '🇩🇪', '🇯🇵', '🇰🇷', '🇧🇷', '🇿🇦', '🇬🇭', '🇰🇪', '🇦🇪', '🇪🇸'];

const DEFAULT_LEADERBOARD = [
  { flag: '🇳🇬', code: 'MOH', ms: 34820 },
  { flag: '🇳🇬', code: 'ABJ', ms: 38410 },
  { flag: '🇬🇧', code: 'LDN', ms: 41290 },
  { flag: '🇺🇸', code: 'SFO', ms: 43950 },
  { flag: '🇫🇷', code: 'PAR', ms: 46120 },
  { flag: '🇯🇵', code: 'TYO', ms: 49380 },
  { flag: '🇨🇦', code: 'TOR', ms: 52640 },
  { flag: '🇿🇦', code: 'CPT', ms: 56900 },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatRaceTime(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = Math.floor(ms % 1000);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(rem).padStart(3, '0')}`;
}

export function createGameMenu(api) {
  const overlay = document.getElementById('gameMenuOverlay');
  const visualPane = document.getElementById('gmVisualPane');
  const contentPane = document.getElementById('gmContentPane');
  const closeBtn = document.getElementById('menuCloseBtn');
  const toggleBtn = document.getElementById('menuToggleBtn');
  const tabBtns = Array.from(overlay.querySelectorAll('.gm-tab'));

  let isOpen = false;
  let activeTab = 'home';
  let controlsSubTab = 'keyboard';
  let selectedFlag = '🇳🇬';
  let whisperDraft = '';
  let activePaintId = api.initialPaintId || 'emerald';

  // Persistent Leaderboard
  let leaderboard = [...DEFAULT_LEADERBOARD];
  try {
    const savedLb = JSON.parse(localStorage.getItem('mastermoh_circuit_lb_v1') || 'null');
    if (Array.isArray(savedLb) && savedLb.length) leaderboard = savedLb;
  } catch (_) {}

  function recordCircuitTime(ms, code = 'YOU', flag = selectedFlag) {
    leaderboard.push({ flag, code, ms: Math.round(ms), isPlayer: true });
    leaderboard.sort((a, b) => a.ms - b.ms);
    leaderboard = leaderboard.slice(0, 10);
    try {
      localStorage.setItem('mastermoh_circuit_lb_v1', JSON.stringify(leaderboard));
    } catch (_) {}
    if (isOpen && activeTab === 'circuit') render();
  }

  function getUnlockedCount() {
    const st = api.getState();
    let count = 0;
    for (const def of ACHIEVEMENT_DEFS) {
      if (getAchievementProgress(def, st) >= def.max) count++;
    }
    return count;
  }

  function getAchievementProgress(def, st) {
    if (def.kind === 'cities') return st.visitedCities.size;
    if (def.kind === 'landmarks') return st.discoveredLandmarks.size;
    return st.unlockedAchievements.has(def.id) ? 1 : 0;
  }

  // Real Captured 3D World Renders for the Left Split-Pane (Authentic, High-Craft, Personal Mastermoh0 Branding!)
  function renderVisualPane() {
    const st = api.getState();
    const paint = SUV_PAINTS.find((p) => p.id === activePaintId) || SUV_PAINTS[0];
    const safeCity = escapeHtml(st.currentCityName);
    const safeTrack = escapeHtml(st.trackName);
    const safeWhisper = escapeHtml((whisperDraft.trim() || 'YOUR MESSAGE HERE').toUpperCase());

    const scenes = {
      home: {
        img: './assets/menu/home.jpg',
        kicker: 'ABUJA · NIGERIA',
        title: safeCity,
        extra: '',
      },
      options: {
        img: './assets/menu/options.jpg',
        kicker: `${st.skyMode.toUpperCase()} SKY · ${st.cameraMode.toUpperCase()} CAM`,
        title: `♪ ${safeTrack}`,
        extra: `
          <div class="dio-brand-overlay">
            <div class="dio-m0-badge" aria-hidden="true">M0</div>
            <div class="dio-3d-title">MASTERMOH0</div>
          </div>
        `,
      },
      controls: {
        img: './assets/menu/controls.jpg',
        kicker: 'MULTI-INPUT READY',
        title: 'Keyboard · Touch · Gamepad',
        extra: '',
      },
      achievements: {
        img: './assets/menu/achievements.jpg',
        kicker: `ACTIVE PAINT: ${paint.name.toUpperCase()}`,
        title: `${getUnlockedCount()} / ${ACHIEVEMENT_DEFS.length} Unlocked`,
        extra: `
          <div class="dio-paint-chip">
            <span class="dio-paint-dot" style="background:${paint.swatch}"></span>
            <span>${paint.name} Finish</span>
          </div>
        `,
      },
      circuit: {
        img: './assets/menu/circuit.jpg',
        kicker: '8-GATE ISLAND LOOP',
        title: 'Checkered Start Arch · North Road',
        extra: '',
      },
      whisper: {
        img: './assets/menu/whisper.jpg',
        kicker: 'LIVE 3D CRYSTAL BEACON',
        title: 'Planted right where your SUV sits!',
        extra: `
          <div class="dio-whisper-live">
            <div class="dio-whisper-bubble">
              <span>${escapeHtml(selectedFlag)}</span>
              <strong>${safeWhisper}</strong>
            </div>
          </div>
        `,
      },
      about: {
        img: './assets/menu/about.jpg',
        kicker: '100% OPEN WEBGL · ZERO PAYWALLS',
        title: 'Built with Three.js & Web Audio',
        extra: '',
      },
    };

    const s = scenes[activeTab] || scenes.home;
    visualPane.innerHTML = `
      <div class="gm-diorama gm-diorama-photo">
        <img src="${s.img}" alt="${s.title}" class="dio-photo" loading="eager" />
        <div class="dio-vignette"></div>
        ${s.extra}
        <div class="dio-caption">
          <span class="mono">${s.kicker}</span>
          <strong>${s.title}</strong>
        </div>
      </div>
    `;
  }

  function renderContentPane() {
    const st = api.getState();

    if (activeTab === 'home') {
      const unlocked = getUnlockedCount();
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title">Mastermoh0's Home</h2>
          <p class="gm-lead">Welcome!</p>
          <p class="gm-copy">
            My name is <strong>Muhammad Al-Amin Ibrahim</strong> (<code>@Mastermoh0</code>), a full-stack software engineer &amp; creative developer based in Abuja, Nigeria.
          </p>
          <p class="gm-copy">
            This living 3D island is my interactive portfolio. Drive your luxury SUV across 5 handcrafted project cities, plunge into the fish-filled river, unlock custom SUV paint finishes, and discover all ${ACHIEVEMENT_DEFS.length} achievements!
          </p>
          <p class="gm-copy gm-muted">And try not to break too many hay bales.</p>

          <div class="gm-home-stats">
            <div><span class="mono">LANDMARKS</span><strong>${st.discoveredLandmarks.size} / ${LANDMARKS.length}</strong></div>
            <div><span class="mono">ACHIEVEMENTS</span><strong>${unlocked} / ${ACHIEVEMENT_DEFS.length}</strong></div>
            <div><span class="mono">CITIES</span><strong>${st.visitedCities.size} / 5</strong></div>
          </div>

          <div class="gm-home-actions">
            <button class="gm-btn-accent" id="gmOpenAtlasBtn">Open Island Map (M) ↗</button>
            <a class="gm-btn-ghost" href="https://github.com/Mastermoh0" target="_blank" rel="noopener">GitHub ↗</a>
            <a class="gm-btn-ghost" href="mailto:mkmdalamin2005@gmail.com">Email Me ↗</a>
          </div>
        </div>
      `;
      document.getElementById('gmOpenAtlasBtn').addEventListener('click', () => {
        close();
        api.openAtlas();
      });
    } else if (activeTab === 'options') {
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title gm-title-center">OPTIONS</h2>
          <div class="gm-opt-list">
            <div class="gm-opt-row">
              <span>Cabin Music</span>
              <div class="gm-opt-controls">
                <button class="gm-opt-btn ${st.musicOn ? 'is-on' : ''}" id="gmMusicBtn">${st.musicOn ? '🔊 Playing' : '🔇 Muted'}</button>
                <button class="gm-opt-btn" id="gmTrackBtn" title="Switch cabin soundtrack">♪ Next</button>
              </div>
            </div>
            <div class="gm-opt-row">
              <span>Engine &amp; SFX</span>
              <button class="gm-opt-btn ${st.sfxOn ? 'is-on' : ''}" id="gmSfxBtn">${st.sfxOn ? '🔊 On' : '🔇 Off'}</button>
            </div>
            <div class="gm-opt-row">
              <span>Sky Cycle</span>
              <div class="gm-seg">
                ${['auto', 'day', 'sunset', 'night']
                  .map((m) => `<button class="gm-seg-btn ${st.skyMode === m ? 'is-active' : ''}" data-sky="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`)
                  .join('')}
              </div>
            </div>
            <div class="gm-opt-row">
              <span>Camera View</span>
              <div class="gm-seg">
                ${['iso', 'chase', 'top']
                  .map((m) => `<button class="gm-seg-btn ${st.cameraMode === m ? 'is-active' : ''}" data-cam="${m}">${m.toUpperCase()}</button>`)
                  .join('')}
              </div>
            </div>
            <div class="gm-opt-row">
              <span>Quality</span>
              <button class="gm-opt-btn ${st.quality === 'high' ? 'is-on' : ''}" id="gmQualityBtn">${st.quality === 'high' ? 'High' : 'Eco'}</button>
            </div>
            <div class="gm-opt-row">
              <span>I'm stuck!</span>
              <button class="gm-opt-btn" id="gmRespawnBtn">Respawn</button>
            </div>
            <div class="gm-opt-row">
              <span>Reset World</span>
              <button class="gm-opt-btn" id="gmResetBtn">Reset</button>
            </div>
            <div class="gm-opt-row">
              <span>SUV Horn</span>
              <button class="gm-opt-btn" id="gmHornBtn">Honk (H)</button>
            </div>
            <div class="gm-opt-row">
              <span>Renderer</span>
              <span class="gm-badge-ok">WebGL 2 · Three.js</span>
            </div>
            <div class="gm-opt-row">
              <span>World</span>
              <span class="gm-badge-ok">Online</span>
            </div>
          </div>
        </div>
      `;

      document.getElementById('gmMusicBtn').addEventListener('click', () => {
        api.toggleMusic();
        render();
      });
      document.getElementById('gmTrackBtn').addEventListener('click', () => {
        api.nextMusicTrack();
        render();
      });
      document.getElementById('gmSfxBtn').addEventListener('click', () => {
        api.toggleSfx();
        render();
      });
      contentPane.querySelectorAll('[data-sky]').forEach((b) =>
        b.addEventListener('click', () => {
          api.setSkyMode(b.dataset.sky);
          render();
        })
      );
      contentPane.querySelectorAll('[data-cam]').forEach((b) =>
        b.addEventListener('click', () => {
          api.setCameraMode(b.dataset.cam);
          render();
        })
      );
      document.getElementById('gmQualityBtn').addEventListener('click', () => {
        api.toggleQuality();
        render();
      });
      document.getElementById('gmRespawnBtn').addEventListener('click', () => {
        close();
        api.respawnSUV();
      });
      document.getElementById('gmResetBtn').addEventListener('click', () => {
        close();
        api.resetWorld();
      });
      document.getElementById('gmHornBtn').addEventListener('click', () => api.triggerHorn());
    } else if (activeTab === 'controls') {
      const rows =
        controlsSubTab === 'keyboard'
          ? [
              ['WASD or ARROWS', 'Drive & Reverse'],
              ['W + SPACE (or S) + A/D', 'GTA Sports Powerslide Drift'],
              ['SHIFT', 'Nitro Boost'],
              ['F', 'Hydraulic Jump'],
              ['E or ENTER', 'Inspect Landmark / Map'],
              ['M', 'Open Island Map'],
              ['C', 'Switch Camera (ISO / Chase / Top)'],
              ['LEFT CLICK (DRAG)', 'Orbit Camera 360°'],
              ['SCROLL WHEEL', 'Zoom Camera In / Out'],
              ['V', 'Recenter Camera'],
              ['T', 'Cycle Sky (Auto / Day / Sunset / Night)'],
              ['H', 'Honk Luxury SUV Horn'],
              ['R', 'Respawn / Reset World'],
            ]
          : controlsSubTab === 'mobile'
          ? [
              ['Left Joystick', 'Steer & Drive 360°'],
              ['REV Pedal', 'Drive in Reverse'],
              ['JUMP / BOOST', 'Hydraulic Jump & Nitro'],
              ['DRIFT Pedal', 'Handbrake Drift'],
              ['Drag Screen', 'Orbit Camera 360°'],
              ['Two-Finger Pinch', 'Zoom Camera In / Out'],
              ['Tap Island Map', 'Quick-Travel Teleport'],
            ]
          : [
              ['R2 / RT', 'Accelerate Forward'],
              ['L2 / LT', 'Reverse'],
              ['Left Stick', 'Steer Wheels'],
              ['Right Stick', 'Orbit Camera 360°'],
              ['A / × Button', 'Hydraulic Jump'],
              ['B / ○ Button', 'Nitro Boost'],
              ['X / □ Button', 'Handbrake Drift'],
              ['L3 / Y Button', 'Honk SUV Horn'],
              ['Start / Menu', 'Toggle Game Menu'],
            ];

      contentPane.innerHTML = `
        <div class="gm-pane">
          <div class="gm-subtabs">
            <button class="gm-subtab ${controlsSubTab === 'keyboard' ? 'is-active' : ''}" data-sub="keyboard">⌨ Mouse / Keyboard</button>
            <button class="gm-subtab ${controlsSubTab === 'mobile' ? 'is-active' : ''}" data-sub="mobile">📱 Mobile / Tablet</button>
            <button class="gm-subtab ${controlsSubTab === 'gamepad' ? 'is-active' : ''}" data-sub="gamepad">🎮 Gamepad</button>
          </div>
          <div class="gm-controls-table">
            ${rows.map(([k, v]) => `<div class="gm-ctrl-row"><kbd>${k}</kbd><span>${v}</span></div>`).join('')}
          </div>
        </div>
      `;
      contentPane.querySelectorAll('[data-sub]').forEach((b) =>
        b.addEventListener('click', () => {
          controlsSubTab = b.dataset.sub;
          renderContentPane();
        })
      );
    } else if (activeTab === 'achievements') {
      const unlockedCount = getUnlockedCount();
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title gm-title-center">ACHIEVEMENTS</h2>
          <div class="gm-ach-count">${unlockedCount} / ${ACHIEVEMENT_DEFS.length}</div>

          <div class="gm-rewards-label">REWARDS — CLICK TO REPAINT YOUR SUV</div>
          <div class="gm-swatches">
            ${SUV_PAINTS.map((p) => {
              const ok = unlockedCount >= p.need;
              const active = activePaintId === p.id;
              return `
                <button
                  class="gm-swatch ${active ? 'is-selected' : ''} ${ok ? '' : 'is-locked'}"
                  data-paint="${p.id}"
                  style="--sw:${p.swatch}"
                  title="${ok ? `Paint SUV: ${p.name}` : `Unlock at ${p.need} achievements`}"
                >
                  ${ok ? (active ? '✓' : '') : `🔒<small>${p.need}</small>`}
                </button>
              `;
            }).join('')}
          </div>

          <div class="gm-ach-list">
            ${ACHIEVEMENT_DEFS.map((def) => {
              const prog = Math.min(def.max, getAchievementProgress(def, st));
              const done = prog >= def.max;
              const pct = Math.round((prog / def.max) * 100);
              return `
                <div class="gm-ach-item ${done ? 'is-done' : ''}">
                  <div class="gm-ach-top">
                    <strong>${def.title}</strong>
                    <span class="mono">${done ? '✓ ' : ''}${prog}/${def.max}</span>
                  </div>
                  <p>${def.desc}</p>
                  <div class="gm-ach-bar"><span style="width:${pct}%"></span></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      contentPane.querySelectorAll('[data-paint]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const paint = SUV_PAINTS.find((p) => p.id === btn.dataset.paint);
          if (!paint) return;
          if (unlockedCount < paint.need) {
            api.showToast('LOCKED PAINT', paint.name, `Unlock ${paint.need} achievements to equip this finish!`);
            return;
          }
          activePaintId = paint.id;
          api.applyPaint(paint);
          render();
        })
      );
    } else if (activeTab === 'circuit') {
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title gm-title-center">CIRCUIT</h2>
          <p class="gm-copy gm-center">Race through all 8 glowing island checkpoints around Moh Square, Schoolama, Feedback Lab, Moh Studios &amp; BMO Reserve!</p>
          <div class="gm-circuit-cta">
            <button class="gm-btn-accent" id="gmStartCircuitBtn">${st.circuitActive ? 'Restart Time Trial 🏁' : 'Start Island Time Trial 🏁'}</button>
          </div>
          <div class="gm-lb-list">
            ${leaderboard
              .map(
                (row, i) => `
              <div class="gm-lb-row ${row.isPlayer ? 'is-player' : ''}">
                <span class="mono lb-rank">${i + 1}</span>
                <span class="lb-flag">${escapeHtml(row.flag)}</span>
                <strong class="mono lb-code">${escapeHtml(row.code)}</strong>
                <span class="mono lb-time">${formatRaceTime(row.ms)}</span>
              </div>
            `
              )
              .join('')}
          </div>
          <p class="gm-copy gm-muted gm-center">Personal best laps are saved locally in your browser.</p>
        </div>
      `;
      document.getElementById('gmStartCircuitBtn').addEventListener('click', () => {
        close();
        api.startCircuit();
      });
    } else if (activeTab === 'whisper') {
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title gm-title-center">LEAVE A WHISPER</h2>
          <p class="gm-copy">Whispers are glowing 3D crystal beacons planted right where your SUV sits.</p>
          <ul class="gm-whisper-rules">
            <li>Choose your flag &amp; drop a message in the 3D world</li>
            <li>Saved locally so your beacons greet you every visit</li>
            <li>Max 30 characters — keep it friendly!</li>
          </ul>

          <div class="gm-flag-picker">
            ${FLAGS.map(
              (fl) => `<button type="button" class="gm-flag-btn ${selectedFlag === fl ? 'is-active' : ''}" data-flag="${fl}">${fl}</button>`
            ).join('')}
          </div>

          <form class="gm-whisper-form" id="gmWhisperForm">
            <span class="gm-whisper-active-flag">${escapeHtml(selectedFlag)}</span>
            <input
              id="gmWhisperInput"
              type="text"
              maxlength="30"
              placeholder="Your message..."
              value="${escapeHtml(whisperDraft)}"
              autocomplete="off"
            />
            <button type="submit" class="gm-whisper-send" title="Plant 3D Whisper Beacon">✦</button>
          </form>

          ${
            st.whispers.length
              ? `<div class="gm-whisper-recent"><span class="mono">SAVED IN YOUR BROWSER (${st.whispers.length})</span>${st.whispers
                  .slice(-4)
                  .reverse()
                  .map((w) => `<div>${escapeHtml(w.flag)} ${escapeHtml(w.message)}</div>`)
                  .join('')}</div>`
              : ''
          }
        </div>
      `;

      contentPane.querySelectorAll('[data-flag]').forEach((b) =>
        b.addEventListener('click', () => {
          selectedFlag = b.dataset.flag;
          render();
        })
      );

      const inp = document.getElementById('gmWhisperInput');
      inp.addEventListener('input', () => {
        whisperDraft = inp.value;
        renderVisualPane();
      });

      document.getElementById('gmWhisperForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const text = inp.value.trim();
        if (!text) return;
        whisperDraft = '';
        api.plantWhisper(selectedFlag, text);
        close();
      });
    } else if (activeTab === 'about') {
      contentPane.innerHTML = `
        <div class="gm-pane">
          <h2 class="gm-title gm-title-center">BEHIND THE SCENE</h2>
          <p class="gm-copy">Thank you for exploring <strong>Mastermoh0 World</strong>! Built 100% free on open web technology — zero Spline subscriptions or watermarks.</p>

          <h3 class="gm-subhead">THREE.JS &amp; CRAFT</h3>
          <p class="gm-copy">Rendered with <strong>Three.js</strong> WebGL, vertex-sculpted water basins with underwater fish, GPU vertex-wind grass instancing, and procedural Minecraft Dungeons–inspired pixel canvas textures.</p>

          <h3 class="gm-subhead">CABIN MUSIC &amp; AUDIO</h3>
          <p class="gm-copy">Cozy acoustic fingerpicking &amp; felt piano soundtrack synthesized live via Web Audio API (adapts automatically to Day/Night), paired with a real CC0 car horn sample and layered V8 SUV physics audio.</p>

          <h3 class="gm-subhead">CREATOR &amp; LINKS</h3>
          <ul class="gm-about-links">
            <li>Author → <a href="https://github.com/Mastermoh0" target="_blank" rel="noopener">Muhammad Al-Amin Ibrahim (@Mastermoh0)</a></li>
            <li>Email → <a href="mailto:mkmdalamin2005@gmail.com">mkmdalamin2005@gmail.com</a></li>
            <li>Agency → <a href="https://mohstudio.com.ng" target="_blank" rel="noopener">Moh Studios (Abuja &amp; Worldwide)</a></li>
            <li>Engine → Three.js (MIT) · Native Web Audio API · HTML5 Gamepad API</li>
          </ul>
          <p class="gm-sig">— Mastermoh0</p>
        </div>
      `;
    }
  }

  function render() {
    tabBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.tab === activeTab));
    renderVisualPane();
    renderContentPane();
  }

  function open(tab) {
    if (tab) activeTab = tab;
    isOpen = true;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    render();
    if (activeTab === 'whisper') {
      setTimeout(() => {
        const inp = document.getElementById('gmWhisperInput');
        if (inp) inp.focus();
      }, 60);
    }
  }

  function close() {
    isOpen = false;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  tabBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render();
    })
  );

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  return {
    open,
    close,
    toggle,
    isOpen: () => isOpen,
    refresh: () => {
      if (isOpen) render();
    },
    recordCircuitTime,
    getUnlockedCount,
  };
}
