import * as THREE from 'three';

// ============================================================
// LIVING AUTOMATIC DAY / SUNSET / STARRY NIGHT SKY + 3D CLOUDS
// Lights up streets, city windows, fiber conduits & SUV headlights at dusk!
// ============================================================

export function createSkyAndLighting(scene, isMobile) {
  // 1. Custom Gradient Sky Dome Shader
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#4aa3e8') },
    uHorizonColor: { value: new THREE.Color('#dcecf7') },
    uSunDir: { value: new THREE.Vector3(0.5, 0.65, 0.4).normalize() },
    uSunColor: { value: new THREE.Color('#fff5d6') },
    uSunStrength: { value: 0.9 },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunStrength;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.35 + 0.08, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.68));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 24.0) * 0.45 * uSunStrength;
        col += uSunColor * pow(sunAmt, 220.0) * 1.15 * uSunStrength;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(230, 28, 20), skyMat);
  scene.add(skyDome);

  // 2. Twinkling Starfield (fades in automatically at dusk/night)
  const starCount = isMobile ? 220 : 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 205;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf4f8ff,
    size: isMobile ? 1.8 : 2.1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3. Fluffy Sculpted 3D Cumulus Clouds drifting across the sky!
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfffdf8,
    emissiveIntensity: 0.22,
    roughness: 0.9,
    metalness: 0.0,
    transparent: true,
    opacity: 0.95,
    fog: false,
  });

  const clouds = [];
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);

  for (let i = 0; i < (isMobile ? 26 : 44); i++) {
    const g = new THREE.Group();
    const puffs = 3 + Math.floor(Math.random() * 4);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const sx = 4.2 + Math.random() * 4.4;
      const sy = 2.0 + Math.random() * 1.9;
      const sz = 3.4 + Math.random() * 3.6;
      m.scale.set(sx, sy, sz);
      m.position.set((p - (puffs - 1) * 0.5) * 4.0, (Math.random() - 0.25) * 1.1, (Math.random() - 0.5) * 2.8);
      g.add(m);
    }
    const cx = (Math.random() - 0.5) * 260;
    const cy = 17 + Math.random() * 16;
    const cz = (Math.random() - 0.5) * 260;
    g.position.set(cx, cy, cz);
    scene.add(g);
    clouds.push({ group: g, speed: 1.2 + Math.random() * 1.5 });
  }

  // 5 Atmospheric City Night Lights (0 cost in daylight, bathes each city in warm/neon glow at night!)
  const cityNightLights = [
    { x: 0, z: 0, color: 0xffd685, max: 14 },       // Moh Square
    { x: 0, z: -78, color: 0xffc46b, max: 18 },     // Schoolama Campus
    { x: 76, z: -48, color: 0x38bdf8, max: 20 },    // Feedback Engine Lab
    { x: 82, z: 22, color: 0xd5ef86, max: 16 },     // Moh Studios Town
    { x: 44, z: 76, color: 0xf4c150, max: 18 },     // BMO Reserve
    { x: -76, z: 8, color: 0xffb347, max: 18 },     // Near Studio Lot
  ].map((cfg) => {
    const pl = new THREE.PointLight(cfg.color, 0, 52, 1.35);
    pl.position.set(cfg.x, 12, cfg.z);
    scene.add(pl);
    return { light: pl, max: cfg.max };
  });

  // 4. Hemisphere + Car-Following Directional Sun Light
  const hemiLight = new THREE.HemisphereLight(0xdff2ff, 0xcabaa0, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4da, 1.55);
  sunLight.position.set(40, 52, 32);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 140;
  const frustum = 38;
  sunLight.shadow.camera.left = -frustum;
  sunLight.shadow.camera.right = frustum;
  sunLight.shadow.camera.top = frustum;
  sunLight.shadow.camera.bottom = -frustum;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Dynamic Fog synced to Sky Horizon!
  scene.fog = new THREE.FogExp2(0xdcecf7, 0.0046);

  // Color Keyframes (0 = Noon Day, 0.38 = Golden Sunset, 0.65 = Starry Night, 0.92 = Dawn)
  const PALETTES = {
    day: {
      top: new THREE.Color('#449ee6'),
      horizon: new THREE.Color('#d9eaf7'),
      fog: new THREE.Color('#d7e6f0'),
      sun: new THREE.Color('#fff6dc'),
      hemiSky: new THREE.Color('#e3f4ff'),
      hemiGround: new THREE.Color('#c7b89c'),
      cloud: new THREE.Color('#ffffff'),
    },
    sunset: {
      top: new THREE.Color('#2c325c'),
      horizon: new THREE.Color('#f08a52'),
      fog: new THREE.Color('#d98d64'),
      sun: new THREE.Color('#ffaa5c'),
      hemiSky: new THREE.Color('#ffbe88'),
      hemiGround: new THREE.Color('#7a5143'),
      cloud: new THREE.Color('#ffd3ad'),
    },
    night: {
      top: new THREE.Color('#070f1c'),
      horizon: new THREE.Color('#132438'),
      fog: new THREE.Color('#102033'),
      sun: new THREE.Color('#9cc4ff'),
      hemiSky: new THREE.Color('#304c75'),
      hemiGround: new THREE.Color('#141c24'),
      cloud: new THREE.Color('#22344a'),
    },
  };

  // Cycle State: starts in bright sunny morning so day looks vibrant right away, then glides into sunset & starry night!
  const skyState = {
    mode: 'auto', // 'auto' | 'day' | 'sunset' | 'night'
    phase: 0.06,  // 0..1 continuous cycle (~105s full loop)
    nightFactor: 0,
  };

  const cTop = new THREE.Color();
  const cHor = new THREE.Color();
  const cFog = new THREE.Color();
  const cSun = new THREE.Color();
  const cHSky = new THREE.Color();
  const cHGnd = new THREE.Color();
  const cCloud = new THREE.Color();

  // Registries of city materials that light up automatically at night!
  const nightWindowMats = [];
  const streetLampBulbMats = [];
  const streetLampPoolMats = [];
  const nightGlowMats = [];

  function registerNightWindow(mat, maxIntensity = 1.45) {
    nightWindowMats.push({ mat, maxIntensity });
  }
  function registerStreetLamp(bulbMat, poolMat) {
    if (bulbMat) streetLampBulbMats.push(bulbMat);
    if (poolMat) streetLampPoolMats.push(poolMat);
  }
  function registerNightGlow(mat, dayIntensity = 0.25, nightIntensity = 1.65) {
    nightGlowMats.push({ mat, dayIntensity, nightIntensity });
  }

  function setMode(mode) {
    if (!['auto', 'day', 'sunset', 'night'].includes(mode)) return skyState.mode;
    skyState.mode = mode;
    if (mode === 'day') skyState.phase = 0.05;
    if (mode === 'sunset') skyState.phase = 0.37;
    if (mode === 'night') skyState.phase = 0.68;
    return skyState.mode;
  }

  function cycleMode() {
    const order = ['auto', 'day', 'sunset', 'night'];
    const next = order[(order.indexOf(skyState.mode) + 1) % order.length];
    return setMode(next);
  }

  function update(dt, carPos) {
    if (skyState.mode === 'auto') {
      skyState.phase = (skyState.phase + dt / 105) % 1;
    }

    const p = skyState.phase;
    // Blend factors across Day (0..0.28) -> Sunset (0.28..0.46) -> Night (0.46..0.82) -> Sunrise (0.82..1.0)
    let sunsetW = 0;
    let nightW = 0;

    if (p < 0.24) {
      sunsetW = 0;
      nightW = 0;
    } else if (p < 0.38) {
      sunsetW = THREE.MathUtils.smoothstep(p, 0.24, 0.38);
    } else if (p < 0.52) {
      const t = THREE.MathUtils.smoothstep(p, 0.38, 0.52);
      sunsetW = 1 - t;
      nightW = t;
    } else if (p < 0.8) {
      nightW = 1;
    } else if (p < 0.9) {
      const t = THREE.MathUtils.smoothstep(p, 0.8, 0.9);
      nightW = 1 - t;
      sunsetW = t;
    } else {
      sunsetW = 1 - THREE.MathUtils.smoothstep(p, 0.9, 1.0);
    }

    const dayW = Math.max(0, 1 - sunsetW - nightW);
    skyState.nightFactor = Math.min(1, nightW + sunsetW * 0.52);

    const blend = (out, k) => {
      const d = PALETTES.day[k];
      const s = PALETTES.sunset[k];
      const n = PALETTES.night[k];
      out.setRGB(
        d.r * dayW + s.r * sunsetW + n.r * nightW,
        d.g * dayW + s.g * sunsetW + n.g * nightW,
        d.b * dayW + s.b * sunsetW + n.b * nightW
      );
      return out;
    };

    skyUniforms.uTopColor.value.copy(blend(cTop, 'top'));
    skyUniforms.uHorizonColor.value.copy(blend(cHor, 'horizon'));
    skyUniforms.uSunColor.value.copy(blend(cSun, 'sun'));
    skyUniforms.uSunStrength.value = Math.max(0.18, dayW * 1.0 + sunsetW * 1.25 + nightW * 0.15);

    scene.fog.color.copy(blend(cFog, 'fog'));
    scene.fog.density = 0.0042 + nightW * 0.0018;

    hemiLight.color.copy(blend(cHSky, 'hemiSky'));
    hemiLight.groundColor.copy(blend(cHGnd, 'hemiGround'));
    hemiLight.intensity = 0.98 * dayW + 0.72 * sunsetW + 0.45 * nightW;

    cloudMat.color.copy(blend(cCloud, 'cloud'));
    cloudMat.emissiveIntensity = 0.24 * dayW + 0.14 * sunsetW + 0.02 * nightW;
    starMat.opacity = Math.max(0, (nightW - 0.15) * 1.15);

    // City night lights illuminate all 5 skylines smoothly at sunset/night!
    for (const cnl of cityNightLights) {
      cnl.light.intensity = skyState.nightFactor * cnl.max;
    }

    // Sun / Moon arc position
    const angle = p * Math.PI * 2;
    const sunX = Math.cos(angle) * 58;
    const sunY = Math.max(14, Math.sin(angle + 0.9) * 54 + 28);
    const sunZ = Math.sin(angle) * 44;

    skyUniforms.uSunDir.value.set(sunX, sunY * (1 - nightW * 0.5), sunZ).normalize();
    sunLight.color.copy(cSun);
    sunLight.intensity = 1.6 * dayW + 1.25 * sunsetW + 0.46 * nightW;

    // Track sky dome & tight shadow frustum cleanly around the SUV!
    skyDome.position.set(carPos.x, 0, carPos.z);
    stars.position.set(carPos.x, 0, carPos.z);
    sunLight.target.position.set(carPos.x, 0, carPos.z);
    sunLight.position.set(carPos.x + sunX * 0.65, sunY, carPos.z + sunZ * 0.65);

    // Drift fluffy 3D clouds smoothly across the sky
    for (const c of clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 135) c.group.position.x = -135;
    }

    // Automatically turn ON building windows, streetlights & cyber glow at sunset/night!
    const nf = skyState.nightFactor;
    for (const item of nightWindowMats) {
      item.mat.emissiveIntensity = nf * item.maxIntensity;
    }
    for (const bm of streetLampBulbMats) {
      bm.emissiveIntensity = nf * 2.4;
    }
    for (const pm of streetLampPoolMats) {
      pm.opacity = nf * 0.34;
    }
    for (const gm of nightGlowMats) {
      gm.mat.emissiveIntensity = THREE.MathUtils.lerp(gm.dayIntensity, gm.nightIntensity, nf);
    }

    return nf;
  }

  return {
    skyState,
    setMode,
    cycleMode,
    update,
    registerNightWindow,
    registerStreetLamp,
    registerNightGlow,
  };
}
