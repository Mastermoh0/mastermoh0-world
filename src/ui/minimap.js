import { CITIES, LANDMARKS } from '../data/worldData.js';

// ============================================================
// ILLUSTRATED ISLAND MINI-MAP + CLICKABLE DIAMOND WAYPOINTS ATLAS
// Inspired by Bruno Simon's visual Island Map:
// Ocean surround, warm sandy shore, lush island, river, winding roads,
// clickable white ◆ diamond Fast-Travel markers & live SUV icon!
// ============================================================

export function createMinimapAndAtlas({
  onTeleportCity,
  onTeleportLandmark,
  onTeleportSpecial,
  discoveredSet,
  roadPaths = [],
  specialPads = {},
  getNextCircuitGate = () => null,
}) {
  const miniCanvas = document.getElementById('minimapCanvas');
  const miniCtx = miniCanvas.getContext('2d');
  const atlasCanvas = document.getElementById('atlasMapCanvas');
  const atlasCtx = atlasCanvas.getContext('2d');
  const atlasOverlay = document.getElementById('atlasOverlay');
  const atlasBody = document.getElementById('atlasBody');
  const atlasHoverHint = document.getElementById('atlasHoverHint');

  let atlasOpen = false;
  let lastCarPos = { x: 0, z: 10 };
  let lastCarRot = Math.PI;
  let hoveredWaypoint = null;

  // Shared Island Map Renderer (draws both Mini-Map AND Full Clickable Atlas!)
  function renderIslandCanvas(ctx, W, H, carPos, carRotY, isLarge) {
    ctx.clearRect(0, 0, W, H);

    // 1. Deep Ocean Gradient Backdrop
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.15, W * 0.5, H * 0.5, W * 0.72);
    bgGrad.addColorStop(0, '#1c4d73');
    bgGrad.addColorStop(1, '#0b1e33');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const toPt = (wx, wz) => ({
      x: W * 0.5 + (wx / 252) * W,
      y: H * 0.5 + (wz / 252) * H,
    });

    // 2. Soft Ocean Glow + Warm Sandy Island Coastline + Lush Green Island Interior
    const center = toPt(0, 0);
    const islandR = (118 / 252) * W;

    // Shallow turquoise shoal glow
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.arc(center.x, center.y, islandR * 1.07, 0, Math.PI * 2);
    ctx.fill();

    // Warm sandy beach edge
    ctx.fillStyle = '#c8ae82';
    ctx.beginPath();
    ctx.arc(center.x, center.y, islandR * 1.01, 0, Math.PI * 2);
    ctx.fill();

    // Lush emerald island grass
    ctx.fillStyle = '#3f6e44';
    ctx.beginPath();
    ctx.arc(center.x, center.y, islandR * 0.94, 0, Math.PI * 2);
    ctx.fill();

    // 3. Shimmering Turquoise River + Duck Pond
    ctx.strokeStyle = '#38a7c7';
    ctx.lineWidth = isLarge ? 13 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    [[-110, -40], [-58, -34], [-18, -36], [14, -34], [42, -14], [110, -10]].forEach(([rx, rz], i) => {
      const p = toPt(rx, rz);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    const pondP = toPt(28, 37);
    ctx.fillStyle = '#38a7c7';
    ctx.beginPath();
    ctx.arc(pondP.x, pondP.y, isLarge ? 12 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    // 4. Curved Cobblestone Winding Roads
    ctx.strokeStyle = '#2d3a35';
    ctx.lineWidth = isLarge ? 11 : 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    roadPaths.forEach((path) => {
      ctx.beginPath();
      path.forEach(([rx, rz], i) => {
        const p = toPt(rx, rz);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    });

    // 5. Colored City District Plazas
    CITIES.forEach((c) => {
      const p = toPt(c.x, c.z);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isLarge ? 25 : 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 6. Crisp Bruno-Simon White Diamond Waypoints (◆)
    const drawDiamond = (x, y, size, fill, stroke, active = false) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = active ? 3 : isLarge ? 2.2 : 1.3;
      ctx.fillRect(-size, -size, size * 2, size * 2);
      ctx.strokeRect(-size, -size, size * 2, size * 2);
      ctx.restore();
    };

    if (isLarge) {
      // Draw clickable ◆ diamond for every City
      CITIES.forEach((c) => {
        const p = toPt(c.x, c.z);
        const isHov = hoveredWaypoint && hoveredWaypoint.id === c.id;
        drawDiamond(p.x, p.y, isHov ? 10 : 8, isHov ? '#d5ef86' : '#ffffff', '#0f241d', isHov);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px "Manrope", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.name.replace(' District', '').replace(' Campus', ''), p.x, p.y + 22);
      });

      // Draw clickable Race Start & Whisper Shrine special markers!
      if (specialPads.raceStart) {
        const rp = toPt(specialPads.raceStart.x, specialPads.raceStart.z);
        const isHov = hoveredWaypoint && hoveredWaypoint.id === 'race-start';
        drawDiamond(rp.x, rp.y, isHov ? 9.5 : 7.5, '#f43f5e', '#ffffff', isHov);
        ctx.fillStyle = '#fda4af';
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RACE START', rp.x, rp.y - 13);
      }
      if (specialPads.whisperShrine) {
        const wp = toPt(specialPads.whisperShrine.x, specialPads.whisperShrine.z);
        const isHov = hoveredWaypoint && hoveredWaypoint.id === 'whisper-shrine';
        drawDiamond(wp.x, wp.y, isHov ? 9.5 : 7.5, '#f472b6', '#ffffff', isHov);
        ctx.fillStyle = '#fbcfe8';
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('WHISPERS', wp.x + 14, wp.y + 21);
      }
    } else {
      CITIES.forEach((c) => {
        const p = toPt(c.x, c.z);
        drawDiamond(p.x, p.y, 3.6, '#ffffff', '#0f241d');
      });
      if (specialPads.raceStart) {
        const rp = toPt(specialPads.raceStart.x, specialPads.raceStart.z);
        drawDiamond(rp.x, rp.y, 3.5, '#f43f5e', '#ffffff');
      }
      if (specialPads.whisperShrine) {
        const wp = toPt(specialPads.whisperShrine.x, specialPads.whisperShrine.z);
        drawDiamond(wp.x, wp.y, 3.2, '#f472b6', '#ffffff');
      }
    }

    // Active Circuit Next-Gate Target Beacon!
    const nextGate = getNextCircuitGate();
    if (nextGate) {
      const gp = toPt(nextGate.x, nextGate.z);
      ctx.strokeStyle = '#d5ef86';
      ctx.lineWidth = isLarge ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, isLarge ? 14 : 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d5ef86';
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, isLarge ? 5.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Live Luxury SUV Icon on the Island Map!
    const cp = toPt(carPos.x, carPos.z);
    ctx.save();
    ctx.translate(cp.x, cp.y);
    ctx.rotate(-carRotY);
    const s = isLarge ? 1.55 : 0.95;
    ctx.scale(s, s);
    // Crisp white outline SUV silhouette
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -9, 12, 18);
    ctx.fillStyle = '#246b53';
    ctx.fillRect(-4.5, -7.5, 9, 15);
    ctx.fillStyle = '#d5ef86';
    ctx.fillRect(-3.5, 3, 7, 3);
    ctx.restore();
  }

  function renderAtlasCards() {
    atlasBody.innerHTML = CITIES.map((city) => {
      const cityLandmarks = LANDMARKS.filter((l) => l.cityId === city.id);
      return `
        <section class="atlas-city-card">
          <div class="atlas-city-top">
            <div>
              <div class="atlas-city-badge">
                <span class="atlas-city-dot" style="background:${city.color}"></span>
                <span>${city.id === 'hub' ? 'CAPITAL HUB' : 'CITY'}</span>
              </div>
              <h3>${city.name}</h3>
            </div>
            <button class="atlas-tp-btn" data-tp-city="${city.id}">WARP ↗</button>
          </div>
          <p>${city.description}</p>
          <p style="color:#d5ef86;font-size:10.5px;font-family:'JetBrains Mono',monospace;">★ ${city.easterEgg}</p>
          <div class="atlas-landmarks">
            ${cityLandmarks
              .map((lm) => {
                const seen = discoveredSet.has(lm.id);
                return `
                  <button class="atlas-lm-btn" data-tp-lm="${lm.id}">
                    <span>${lm.shortTitle}</span>
                    <span class="lm-check">${seen ? '✓' : '→'}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>
      `;
    }).join('');

    atlasBody.querySelectorAll('[data-tp-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const city = CITIES.find((c) => c.id === btn.dataset.tpCity);
        closeAtlas();
        if (city) onTeleportCity(city);
      });
    });

    atlasBody.querySelectorAll('[data-tp-lm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lm = LANDMARKS.find((l) => l.id === btn.dataset.tpLm);
        closeAtlas();
        if (lm) onTeleportLandmark(lm);
      });
    });
  }

  // Click / Hover Interactive ◆ Waypoints Directly on the Visual Island Map!
  function getHoveredWaypointOnAtlas(e) {
    const r = atlasCanvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * atlasCanvas.width;
    const my = ((e.clientY - r.top) / r.height) * atlasCanvas.height;
    let best = null;
    let bestDist = 28;
    const candidates = [
      ...CITIES.map((c) => ({ ...c, kind: 'city' })),
      ...(specialPads.raceStart
        ? [{ id: 'race-start', kind: 'special', name: 'Island Circuit Race Start', subtitle: '8-Gate Timed Loop', x: specialPads.raceStart.x, z: specialPads.raceStart.z }]
        : []),
      ...(specialPads.whisperShrine
        ? [{ id: 'whisper-shrine', kind: 'special', name: 'Whisper Crystal Shrine', subtitle: 'Leave a 3D Message Beacon', x: specialPads.whisperShrine.x, z: specialPads.whisperShrine.z }]
        : []),
    ];
    for (const c of candidates) {
      const px = atlasCanvas.width * 0.5 + (c.x / 252) * atlasCanvas.width;
      const py = atlasCanvas.height * 0.5 + (c.z / 252) * atlasCanvas.height;
      const d = Math.hypot(mx - px, my - py);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  atlasCanvas.addEventListener('pointermove', (e) => {
    const hit = getHoveredWaypointOnAtlas(e);
    if (hit !== hoveredWaypoint) {
      hoveredWaypoint = hit;
      atlasHoverHint.textContent = hit
        ? `Click to teleport to ${hit.name} — ${hit.subtitle}`
        : 'Click any white ◆ (Cities), red ◆ (Race), or pink ◆ (Whispers) to teleport';
      renderIslandCanvas(atlasCtx, atlasCanvas.width, atlasCanvas.height, lastCarPos, lastCarRot, true);
    }
  });

  atlasCanvas.addEventListener('click', (e) => {
    const hit = getHoveredWaypointOnAtlas(e);
    if (hit) {
      closeAtlas();
      if (hit.kind === 'special' && onTeleportSpecial) onTeleportSpecial(hit);
      else onTeleportCity(hit);
    }
  });

  function openAtlas() {
    renderAtlasCards();
    atlasOpen = true;
    atlasOverlay.classList.add('is-open');
    atlasOverlay.setAttribute('aria-hidden', 'false');
    renderIslandCanvas(atlasCtx, atlasCanvas.width, atlasCanvas.height, lastCarPos, lastCarRot, true);
  }

  function closeAtlas() {
    atlasOpen = false;
    atlasOverlay.classList.remove('is-open');
    atlasOverlay.setAttribute('aria-hidden', 'true');
  }

  function toggleAtlas() {
    if (atlasOpen) closeAtlas();
    else openAtlas();
  }

  document.getElementById('atlasClose').addEventListener('click', closeAtlas);
  atlasOverlay.addEventListener('click', (e) => {
    if (e.target === atlasOverlay) closeAtlas();
  });

  function drawMinimap(carPos, carRotY) {
    lastCarPos = carPos;
    lastCarRot = carRotY;
    renderIslandCanvas(miniCtx, miniCanvas.width, miniCanvas.height, carPos, carRotY, false);
    if (atlasOpen) {
      renderIslandCanvas(atlasCtx, atlasCanvas.width, atlasCanvas.height, carPos, carRotY, true);
    }
  }

  return {
    openAtlas,
    closeAtlas,
    toggleAtlas,
    isAtlasOpen: () => atlasOpen,
    drawMinimap,
  };
}
