import * as THREE from 'three';

// ============================================================
// MINECRAFT DUNGEONS–INSPIRED PAINTERLY PIXEL-TEXEL TEXTURES
// Crisp stylized stone bricks, cobblestone roads, meadow grass,
// roof shingles, timber planks, runes, shimmering water & foliage
// ============================================================

function makePixelCanvas(size, drawFn, repeatX = 1, repeatY = 1, crisp = true) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (crisp) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
  }
  tex.anisotropy = 8;
  return tex;
}

// Deterministic hash for consistent painterly tiles
function hash(x, y, s = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

// 1. Lush Minecraft Dungeons Meadow Grass (emerald tufts + clover + warm wildflowers!)
export function createMeadowGrassTexture(repeat = 44) {
  return makePixelCanvas(64, (ctx, S) => {
    const step = 4;
    for (let y = 0; y < S; y += step) {
      for (let x = 0; x < S; x += step) {
        const r = hash(x, y, 1);
        const palette = ['#6fa052', '#649448', '#78aa59', '#5c8a43', '#82b361'];
        ctx.fillStyle = palette[Math.floor(r * palette.length)];
        ctx.fillRect(x, y, step, step);
        // Occasional sunlit grass blade or tiny meadow flower
        if (r > 0.91) {
          ctx.fillStyle = '#97c76d';
          ctx.fillRect(x + 1, y, 2, 3);
        } else if (r < 0.03) {
          ctx.fillStyle = hash(x, y, 2) > 0.5 ? '#fde68a' : '#f8fafc';
          ctx.fillRect(x + 1, y + 1, 2, 2);
        }
      }
    }
  }, repeat, repeat, true);
}

// 2. Hand-Laid Cobblestone Road Texture (winding fantasy/modern town streets!)
export function createCobbleRoadTexture(repeatX = 2, repeatY = 24) {
  return makePixelCanvas(64, (ctx, S) => {
    // Warm slate mortar
    ctx.fillStyle = '#38433f';
    ctx.fillRect(0, 0, S, S);
    const stones = [
      [2, 2, 18, 12], [22, 2, 20, 12], [44, 2, 18, 12],
      [8, 16, 20, 12], [30, 16, 18, 12], [50, 16, 12, 12], [0, 16, 6, 12],
      [2, 30, 16, 14], [20, 30, 22, 14], [44, 30, 18, 14],
      [10, 46, 22, 15], [34, 46, 20, 15], [56, 46, 8, 15], [0, 46, 8, 15],
    ];
    stones.forEach(([x, y, w, h], idx) => {
      const shade = ['#56635e', '#4c5954', '#606e68', '#525f5a'][idx % 4];
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, w, h);
      // Top bevel highlight (Minecraft Dungeons signature crisp edge!)
      ctx.fillStyle = 'rgba(235, 240, 228, 0.16)';
      ctx.fillRect(x, y, w, 2);
      ctx.fillRect(x, y, 2, h);
      // Bottom shadow
      ctx.fillStyle = 'rgba(12, 20, 17, 0.25)';
      ctx.fillRect(x, y + h - 2, w, 2);
    });
    // Subtle moss flecks along outer curb edges
    ctx.fillStyle = '#628e4a';
    ctx.fillRect(0, 8, 3, 6);
    ctx.fillRect(S - 3, 38, 3, 7);
    // Warm sunlit center stone runner highlight
    ctx.fillStyle = 'rgba(213, 239, 134, 0.28)';
    ctx.fillRect(S / 2 - 2, 6, 4, 20);
    ctx.fillRect(S / 2 - 2, 38, 4, 20);
  }, repeatX, repeatY, true);
}

// 3. Hand-Painted Beveled Ashlar Stone Brick (Walls, Towers, Bridges, Plazas)
export function createStoneBrickTexture(basePalette = ['#c9b59d', '#bfa88f', '#d4c2ab', '#b49c82'], mortar = '#7c6a57', moss = true, rx = 2, ry = 2) {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, S, S);
    const rows = 4;
    const rowH = S / rows;
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : 16;
      for (let x = -16; x < S; x += 32) {
        const bx = x + offset;
        const by = r * rowH;
        const pick = Math.floor(hash(bx, by, 5) * basePalette.length);
        ctx.fillStyle = basePalette[pick];
        ctx.fillRect(bx + 1, by + 1, 30, rowH - 2);
        // Painterly top highlight & bottom shade
        ctx.fillStyle = 'rgba(255, 252, 240, 0.2)';
        ctx.fillRect(bx + 1, by + 1, 30, 2);
        ctx.fillStyle = 'rgba(20, 15, 10, 0.16)';
        ctx.fillRect(bx + 1, by + rowH - 3, 30, 2);
        if (moss && hash(bx, by, 9) > 0.78) {
          ctx.fillStyle = '#5c8a43';
          ctx.fillRect(bx + 3, by + rowH - 4, 7, 3);
        }
      }
    }
  }, rx, ry, true);
}

// 4. Stepped Painterly Roof Shingles (Terracotta, Slate, Emerald Copper, Amber!)
export function createRoofShingleTexture(colorA = '#c45b41', colorB = '#aa4932', highlight = '#dc795e', rx = 3, ry = 3) {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = colorB;
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 16) {
      const shift = (y / 16) % 2 === 0 ? 0 : 8;
      for (let x = -8; x < S; x += 16) {
        ctx.fillStyle = hash(x, y, 3) > 0.45 ? colorA : colorB;
        ctx.fillRect(x + shift + 1, y + 1, 14, 13);
        ctx.fillStyle = highlight;
        ctx.fillRect(x + shift + 1, y + 1, 14, 2);
        ctx.fillStyle = 'rgba(15, 10, 8, 0.26)';
        ctx.fillRect(x + shift + 1, y + 13, 14, 3);
      }
    }
  }, rx, ry, true);
}

// 5. Warm Oak / Walnut Timber Plank Texture (Beams, Bridges, Fences, Windmill!)
export function createTimberPlankTexture(base = '#946743', dark = '#6f4a2e', light = '#ad7e56', rx = 2, ry = 2) {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 16) {
      ctx.fillStyle = base;
      ctx.fillRect(0, y + 1, S, 14);
      ctx.fillStyle = light;
      ctx.fillRect(0, y + 1, S, 2);
      // Wood grain streaks
      ctx.fillStyle = 'rgba(40, 22, 10, 0.14)';
      ctx.fillRect(6, y + 6, 26, 2);
      ctx.fillRect(38, y + 10, 20, 2);
      // Nail pegs
      ctx.fillStyle = '#3b281a';
      ctx.fillRect(4, y + 7, 2, 2);
      ctx.fillRect(S - 6, y + 7, 2, 2);
    }
  }, rx, ry, true);
}

// 6. Feedback Engine Lab Carved Rune-Circuit Obsidian Floor & Walls
export function createCircuitGroundTexture() {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = '#172230';
    ctx.fillRect(0, 0, S, S);
    // Carved dark stone tiles
    for (let y = 0; y < S; y += 32) {
      for (let x = 0; x < S; x += 32) {
        ctx.fillStyle = (x + y) % 64 === 0 ? '#1c2a3b' : '#182433';
        ctx.fillRect(x + 1, y + 1, 30, 30);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, 26, 26);
      }
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(30, 30, 4, 4);
    ctx.fillRect(0, 30, 4, 4);
    ctx.fillRect(30, 0, 4, 4);
  }, 8, 8, true);
}

// 7. Schoolama Campus Terracotta Courtyard Paving
export function createBrickGroundTexture() {
  return createStoneBrickTexture(['#d8b391', '#cfa682', '#e0be9f', '#c59975'], '#8d6548', true, 7, 7);
}

// 8. Shimmering Stylized River Water Texture (animated UV scroll!)
export function createWaterTexture() {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = '#359db8';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 8) {
      for (let x = 0; x < S; x += 8) {
        const r = hash(x, y, 11);
        ctx.fillStyle = r > 0.6 ? '#42b0cc' : r < 0.25 ? '#2c8aa3' : '#359db8';
        ctx.fillRect(x, y, 8, 8);
      }
    }
    // Crisp white/cyan water shimmer streaks
    ctx.fillStyle = 'rgba(220, 250, 255, 0.45)';
    ctx.fillRect(8, 12, 18, 3);
    ctx.fillRect(36, 30, 20, 3);
    ctx.fillRect(14, 50, 22, 3);
  }, 3, 18, true);
}

// 9. Painterly Leaf Canopy Texture (Minecraft Dungeons Lush Trees!)
export function createFoliageTexture(base = '#326b44', light = '#4d8f58', deep = '#224f32') {
  return makePixelCanvas(32, (ctx, S) => {
    for (let y = 0; y < S; y += 4) {
      for (let x = 0; x < S; x += 4) {
        const r = hash(x, y, 17);
        ctx.fillStyle = r > 0.68 ? light : r < 0.28 ? deep : base;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }, 2, 2, true);
}

// 10. Photovoltaic Solar Panel Grid Texture (for Rubitec Solar!)
export function createSolarCellTexture() {
  return makePixelCanvas(64, (ctx, S) => {
    ctx.fillStyle = '#102e59';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = '#94c5f8';
    ctx.lineWidth = 2;
    for (let i = 0; i <= S; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(180, 220, 255, 0.12)';
    ctx.fillRect(0, 0, S, 16);
  }, 1, 1, true);
}

// 11. Hay Bale Texture (for Windmill Ridge Easter Egg!)
export function createHayTexture() {
  return makePixelCanvas(32, (ctx, S) => {
    ctx.fillStyle = '#dfb54c';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? '#cfa13a' : '#ecd070';
      ctx.fillRect(0, y, S, 2);
    }
    // Red twine straps
    ctx.fillStyle = '#b93829';
    ctx.fillRect(0, 8, S, 3);
    ctx.fillRect(0, 21, S, 3);
  }, 1, 1, true);
}

// 12. Luxury SUV Rear Spare Tire Emblem Badge — Personal Mastermoh0 (M0) Crest!
export function createSuvSpareBadgeTexture() {
  return makePixelCanvas(128, (ctx, S) => {
    ctx.fillStyle = '#0f241d';
    ctx.fillRect(0, 0, S, S);
    // Subtle outer lime ring
    ctx.strokeStyle = 'rgba(213, 239, 134, 0.38)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();

    // Bold geometric M0 monogram
    ctx.fillStyle = '#d5ef86';
    ctx.font = '800 46px "Manrope", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M0', 64, 66);
  }, 1, 1, false);
}

let cachedContactShadowTex = null;
export function getContactShadowTexture() {
  if (cachedContactShadowTex) return cachedContactShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  g.addColorStop(0, 'rgba(12, 24, 19, 0.44)');
  g.addColorStop(0.58, 'rgba(12, 24, 19, 0.18)');
  g.addColorStop(1, 'rgba(12, 24, 19, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  cachedContactShadowTex = new THREE.CanvasTexture(c);
  return cachedContactShadowTex;
}

export function addContactShadow(parent, w, d, y = 0.04, opacity = 0.85) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}

export function createSignTexture(kicker, title, subtitle, { bg = '#152821', accent = '#d5ef86', fg = '#f6f3e8' } = {}) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 420;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle carved border frame
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.32;
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.fillRect(42, 42, 92, 8);

  ctx.fillStyle = accent;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(kicker, 42, 102);

  ctx.fillStyle = fg;
  ctx.font = '600 54px Georgia, serif';
  const words = title.split(' ');
  let line1 = title;
  let line2 = '';
  if (title.length > 16 && words.length > 1) {
    const mid = Math.ceil(words.length / 2);
    line1 = words.slice(0, mid).join(' ');
    line2 = words.slice(mid).join(' ');
  }
  ctx.fillText(line1, 42, 176);
  if (line2) ctx.fillText(line2, 42, 238);

  ctx.fillStyle = 'rgba(246, 243, 232, 0.84)';
  ctx.font = '500 25px "Manrope", sans-serif';
  ctx.fillText(subtitle, 42, line2 ? 302 : 254);

  ctx.fillStyle = accent;
  ctx.fillRect(42, 340, 310, 46);
  ctx.fillStyle = '#0f241d';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText('PARK ON PAD · PRESS E', 64, 370);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createGantryTexture(cityName, subtitle, accent = '#d5ef86') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 240;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#182b23';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, c.width, 16);
  ctx.fillRect(0, c.height - 16, c.width, 16);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6f3e8';
  ctx.font = '800 72px "Manrope", sans-serif';
  ctx.fillText(cityName.toUpperCase(), 512, 122);

  ctx.fillStyle = accent;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText(subtitle.toUpperCase(), 512, 184);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createGroundLabelTexture(text, sub = '', color = '#f6f3e8') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(15, 36, 29, 0.72)';
  ctx.fillRect(140, 42, 744, 164);
  ctx.strokeStyle = '#d5ef86';
  ctx.lineWidth = 6;
  ctx.strokeRect(146, 48, 732, 152);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = '800 66px "Manrope", sans-serif';
  ctx.fillText(text, 512, 122);
  if (sub) {
    ctx.fillStyle = '#d5ef86';
    ctx.font = '600 28px "JetBrains Mono", monospace';
    ctx.fillText(sub, 512, 174);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAnimatedTeleprompter() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 384;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const lines = [
    'NEAR · OFFLINE ANDROID TELEPROMPTER',
    '-----------------------------------',
    'Keep eye contact right next to your',
    'front camera lens while recording.',
    'Built natively in Java for Android.',
    'Zero cloud accounts. Zero watermarks.',
    'Tap preview to focus · Hold AE/AF lock.',
    'Pause script keeps recording live.',
    'Quick Retake rewinds in one tap.',
    'Available now on GitHub Releases.',
  ];

  function update(elapsed) {
    ctx.fillStyle = 'rgba(14, 22, 26, 0.88)';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fillRect(0, 148, c.width, 64);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(14, 172, 12, 16);
    ctx.fillRect(c.width - 26, 172, 12, 16);

    ctx.font = '600 28px "Manrope", sans-serif';
    ctx.textAlign = 'center';
    const scroll = (elapsed * 36) % (lines.length * 48);
    for (let pass = 0; pass < 2; pass++) {
      lines.forEach((line, idx) => {
        const y = idx * 48 + pass * lines.length * 48 - scroll + 80;
        if (y < -20 || y > c.height + 30) return;
        const distCenter = Math.abs(y - 184);
        ctx.fillStyle = distCenter < 42 ? '#fef3c7' : 'rgba(243, 244, 236, 0.52)';
        ctx.fillText(line, c.width / 2, y);
      });
    }

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(36, 32, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3f4ec';
    ctx.textAlign = 'left';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText('REC · NEAR STUDIO', 52, 38);

    tex.needsUpdate = true;
  }

  update(0);
  return { texture: tex, update };
}
