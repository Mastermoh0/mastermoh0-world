import * as THREE from 'three';
import { createWaterTexture } from '../textures.js';

// ============================================================
// LIVING ANIMATED NATURE + DEEP TRANSLUCENT WATER + UNDERWATER FISH
// • Translucent shimmering water plane at WATER_Y (-0.22) over carved
//   deep riverbed (-2.45m), duck pond (-2.25m) & surrounding ocean (-3.6m)
// • Underwater river pebbles, swaying kelp & 24 swimming fish beneath the surface!
// • 2,800+ wind-rippling 3D grass blades (1 draw call GPU vertex wave)
// • Pulsing shoreline foam ripples, lily pads, soaring birds, butterflies,
//   drifting blossom petals, chimney smoke & 8 Island Time-Trial Circuit Gates!
// ============================================================

export function buildLivingNature(ctx, isMobile) {
  const { scene, roadPaths, riverCurve, WATER_Y, getTerrainHeight } = ctx;

  let seed = 777;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // ============================================================
  // 1. TRANSLUCENT SHIMMERING WATER SURFACE (River + Pond + Ocean!)
  // ============================================================
  // Deep Abyss Ocean Floor well beyond terrain edges
  const abyss = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760),
    new THREE.MeshStandardMaterial({ color: 0x103c59, roughness: 0.9 })
  );
  abyss.rotation.x = -Math.PI / 2;
  abyss.position.y = -3.95;
  scene.add(abyss);

  // Crystal-Clear Translucent Water Surface so you SEE the sandy riverbed, kelp & fish below!
  const waterTex = createWaterTexture();
  waterTex.repeat.set(28, 28);
  const waterSurfaceMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: 0x2cb4d8,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(720, 720), waterSurfaceMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = WATER_Y;
  waterSurface.renderOrder = 2;
  scene.add(waterSurface);

  // Crisp Shoreline Ocean Foam Ring hugging the sandy beach water's edge!
  const foamRing = new THREE.Mesh(
    new THREE.RingGeometry(118.5, 122.2, 72),
    new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.56, side: THREE.DoubleSide, depthWrite: false })
  );
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = WATER_Y + 0.03;
  scene.add(foamRing);

  ctx.animatedUpdates.push((elapsed, dt) => {
    waterTex.offset.x += dt * 0.055;
    waterTex.offset.y -= dt * 0.042;
    const s = 1 + Math.sin(elapsed * 1.5) * 0.008;
    foamRing.scale.set(s, s, 1);
  });

  // ============================================================
  // 2. UNDERWATER RIVERBED PEBBLES & SWAYING AQUATIC KELP!
  // ============================================================
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x627d7a, roughness: 0.85 });
  const kelpMat = new THREE.MeshStandardMaterial({ color: 0x267554, roughness: 0.75 });
  const kelpStalks = [];

  // Scatter pebbles & swaying underwater kelp along the sunken river channel & pond bed
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    const p = riverCurve.getPointAt(t);
    const tan = riverCurve.getTangentAt(t).normalize();
    const rx = -tan.z;
    const rz = tan.x;
    const off = (rand() - 0.5) * 6.2;
    const px = p.x + rx * off;
    const pz = p.z + rz * off;
    const py = getTerrainHeight(px, pz);
    if (py < -0.9) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + rand() * 0.55, 0), pebbleMat);
      rock.position.set(px, py + 0.15, pz);
      rock.scale.y = 0.55;
      scene.add(rock);

      if (i % 2 === 0) {
        const h = 0.9 + rand() * 0.8;
        const kelp = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18), kelpMat);
        kelp.position.set(px + 0.5, py + h * 0.5, pz - 0.3);
        scene.add(kelp);
        kelpStalks.push({ mesh: kelp, phase: rand() * Math.PI * 2 });
      }
    }
  }
  // Pond underwater boulders & kelp
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 2.2 + rand() * 3.4;
    const px = 28 + Math.cos(a) * r;
    const pz = 37 + Math.sin(a) * r;
    const py = getTerrainHeight(px, pz);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + rand() * 0.4, 0), pebbleMat);
    rock.position.set(px, py + 0.12, pz);
    rock.scale.y = 0.55;
    scene.add(rock);
  }

  // ============================================================
  // 3. WIND-FLOWING 3D GRASS TUFTS (Dry Land Only, GPU Vertex Wave!)
  // ============================================================
  const grassCount = isMobile ? 1400 : 2800;
  const bladeA = new THREE.ConeGeometry(0.18, 0.95, 3);
  bladeA.translate(0, 0.47, 0);

  const windUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vec4 instWorld = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float swayFactor = clamp(position.y / 0.95, 0.0, 1.0);
      float gust = sin(uTime * 2.1 + instWorld.x * 0.14 + instWorld.z * 0.11) * 0.24
                 + cos(uTime * 3.4 + instWorld.x * 0.25) * 0.08;
      transformed.x += gust * swayFactor * swayFactor;
      transformed.z += gust * 0.55 * swayFactor * swayFactor;
      `
    );
  };

  const grassInst = new THREE.InstancedMesh(bladeA, grassMat, grassCount);
  grassInst.receiveShadow = true;

  const clearCircles = [
    { x: 0, z: 0, r: 18 },
    { x: 0, z: -76, r: 25.5 },
    { x: 74, z: -48, r: 25.5 },
    { x: 82, z: 22, r: 25.5 },
    { x: 44, z: 74, r: 24.5 },
    { x: -76, z: 8, r: 25.5 },
    { x: 28, z: 37, r: 9.2 },
  ];

  const isClearForGrass = (x, z) => {
    if (Math.hypot(x, z) > 111) return false;
    if (getTerrainHeight(x, z) < -0.02) return false;
    for (const c of clearCircles) {
      if (Math.hypot(x - c.x, z - c.z) < c.r) return false;
    }
    for (const path of roadPaths) {
      for (let i = 0; i < path.length; i += 2) {
        if (Math.hypot(x - path[i][0], z - path[i][1]) < 4.6) return false;
      }
    }
    return true;
  };

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const grassPalette = [0x6fa84e, 0x82b859, 0x5c9445, 0x9ec462, 0xb8b251];

  let placed = 0;
  for (let cluster = 0; cluster < 190 && placed < grassCount; cluster++) {
    const cx = (rand() - 0.5) * 212;
    const cz = (rand() - 0.5) * 212;
    if (!isClearForGrass(cx, cz)) continue;
    const bladesInCluster = Math.min(grassCount - placed, 14 + Math.floor(rand() * 14));
    for (let b = 0; b < bladesInCluster; b++) {
      const gx = cx + (rand() - 0.5) * 9.5;
      const gz = cz + (rand() - 0.5) * 9.5;
      if (!isClearForGrass(gx, gz)) continue;
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(0.8 + rand() * 0.7, 0.7 + rand() * 0.85, 0.8 + rand() * 0.7);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placed, dummy.matrix);
      col.setHex(grassPalette[Math.floor(rand() * grassPalette.length)]);
      grassInst.setColorAt(placed, col);
      placed++;
    }
  }
  grassInst.count = placed;
  scene.add(grassInst);

  // ============================================================
  // 4. UNDERWATER SWIMMING FISH + WATER RIPPLES & FLOATING LILY PADS!
  // ============================================================
  const pondRipples = [];
  for (let i = 0; i < 3; i++) {
    const rip = new THREE.Mesh(
      new THREE.RingGeometry(5.6 + i * 0.65, 5.88 + i * 0.65, 36),
      new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
    );
    rip.rotation.x = -Math.PI / 2;
    rip.position.set(28, WATER_Y + 0.03, 37);
    scene.add(rip);
    pondRipples.push({ mesh: rip, phase: i * 0.33 });
  }

  // Floating Green Lily Pads resting right on WATER_Y!
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x3b8c4e, roughness: 0.7 });
  const lilySpots = [
    [24.5, 34.5], [31.2, 39.5], [25.8, 40.8], [32.4, 34.2],
    [-12, -36], [10, -34], [24, -27], [52, -12], [-34, -34],
  ];
  lilySpots.forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 10, 1, false, 0.25, Math.PI * 1.85), lilyMat);
    pad.position.set(lx, WATER_Y + 0.04, lz);
    pad.rotation.y = rand() * Math.PI * 2;
    scene.add(pad);
  });

  // 24 Vivid Underwater Animated Fish (12 River Fish + 6 Pond Koi + 6 Coastal Ocean Fish!)
  const fishes = [];
  const fishColors = [0xff6b35, 0xfacc15, 0xf43f5e, 0x38bdf8, 0xfb923c, 0xa3e635];

  function createFish(colorHex, scale = 1.0) {
    const g = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.28,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.94), fMat);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 4), fMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.66;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.28), fMat);
    fin.position.set(0, -0.02, 0.08);
    g.add(body, tail, fin);
    g.scale.setScalar(scale);
    scene.add(g);
    return { group: g, tail };
  }

  // 12 River Fish swimming INSIDE the deep river (-1.35m to -0.65m) + occasional splashes!
  for (let i = 0; i < 12; i++) {
    const f = createFish(fishColors[i % fishColors.length], 1.0 + rand() * 0.35);
    fishes.push({
      ...f,
      mode: 'river',
      t: i / 12,
      speed: 0.017 + rand() * 0.012,
      laneOffset: (rand() - 0.5) * 4.6,
      swimDepth: -0.75 - rand() * 0.65,
      jumpPhase: rand() * 14,
    });
  }
  // 6 Koi swimming INSIDE the deep Golden Duck Pond!
  for (let i = 0; i < 6; i++) {
    const f = createFish(fishColors[(i + 1) % fishColors.length], 1.05);
    fishes.push({
      ...f,
      mode: 'pond',
      angle: (i / 6) * Math.PI * 2,
      radius: 2.3 + (i % 3) * 1.45,
      swimDepth: -0.72 - (i % 2) * 0.5,
      speed: (i % 2 === 0 ? 1 : -1) * (0.45 + rand() * 0.28),
    });
  }
  // 6 Larger Coastal Ocean Fish circling peacefully just off the sandy island shore!
  for (let i = 0; i < 6; i++) {
    const f = createFish(fishColors[(i + 3) % fishColors.length], 1.45);
    fishes.push({
      ...f,
      mode: 'ocean',
      angle: (i / 6) * Math.PI * 2,
      radius: 126 + (i % 2) * 5,
      swimDepth: -1.1 - (i % 3) * 0.45,
      speed: 0.055 + rand() * 0.025,
    });
  }

  // ============================================================
  // 5. SOARING FLOCKS OF ANIMATED WING-FLAPPING BIRDS!
  // ============================================================
  const birds = [];
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const birdWingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });

  for (let i = 0; i < (isMobile ? 9 : 14); i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.95), birdMat);
    const wingL = new THREE.Group();
    wingL.position.set(-0.15, 0.04, 0);
    const wMeshL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.45), birdWingMat);
    wMeshL.position.x = -0.58;
    wingL.add(wMeshL);

    const wingR = new THREE.Group();
    wingR.position.set(0.15, 0.04, 0);
    const wMeshR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.45), birdWingMat);
    wMeshR.position.x = 0.58;
    wingR.add(wMeshR);

    g.add(body, wingL, wingR);
    scene.add(g);
    birds.push({
      group: g,
      wingL,
      wingR,
      cx: (rand() - 0.5) * 90,
      cz: (rand() - 0.5) * 90,
      rx: 24 + rand() * 34,
      rz: 18 + rand() * 30,
      alt: 13 + rand() * 11,
      angle: rand() * Math.PI * 2,
      speed: 0.22 + rand() * 0.16,
      flapOffset: rand() * Math.PI * 2,
    });
  }

  // ============================================================
  // 6. DAYTIME BUTTERFLIES + BLOSSOM PETALS + CHIMNEY SMOKE!
  // ============================================================
  const butterflies = [];
  const bfColors = [0xfde047, 0xf472b6, 0x38bdf8, 0xc084fc];
  for (let i = 0; i < (isMobile ? 12 : 22); i++) {
    const g = new THREE.Group();
    const bm = new THREE.MeshBasicMaterial({ color: bfColors[i % bfColors.length], side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), bm);
    wl.position.x = -0.16;
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), bm);
    wr.position.x = 0.16;
    g.add(wl, wr);
    scene.add(g);
    butterflies.push({
      group: g,
      wl,
      wr,
      bx: (rand() - 0.5) * 145,
      bz: (rand() - 0.5) * 145,
      phase: rand() * Math.PI * 2,
    });
  }

  const petalCount = isMobile ? 45 : 85;
  const petalPos = new Float32Array(petalCount * 3);
  const petalVel = [];
  for (let i = 0; i < petalCount; i++) {
    petalPos[i * 3] = (rand() - 0.5) * 190;
    petalPos[i * 3 + 1] = 1.5 + rand() * 14;
    petalPos[i * 3 + 2] = (rand() - 0.5) * 190;
    petalVel.push({ vx: 1.1 + rand() * 1.1, vy: -0.45 - rand() * 0.4, phase: rand() * Math.PI * 2 });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalMat = new THREE.PointsMaterial({
    color: 0xf9a8d4,
    size: 0.48,
    transparent: true,
    opacity: 0.85,
  });
  const petals = new THREE.Points(petalGeo, petalMat);
  scene.add(petals);

  const smokeSources = [
    { x: -16.5, y: 8.6, z: -2.2, color: 0xf1f5f9 },
    { x: 24.5, y: 9.0, z: -81.5, color: 0xf1f5f9 },
    { x: 96.5, y: 9.2, z: 5.5, color: 0xf1f5f9 },
    { x: -75.5, y: 8.6, z: 31.2, color: 0xf1f5f9 },
    { x: -34, y: 1.4, z: 18, color: 0xff9233 },
  ];
  const smokePuffs = [];
  const puffGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  smokeSources.forEach((src) => {
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(
        puffGeo,
        new THREE.MeshBasicMaterial({ color: src.color, transparent: true, opacity: 0.55 })
      );
      scene.add(m);
      smokePuffs.push({ mesh: m, src, life: k * 0.25 });
    }
  });

  // ============================================================
  // 7. 8 GLOWING ISLAND CIRCUIT TIME-TRIAL CHECKPOINT GATES!
  // Activated live when player clicks "Start Time Trial" in Circuit tab!
  // ============================================================
  const circuitPoints = [
    { x: 0, z: -36, rotY: -0.25, label: 'River Bridge' },
    { x: 0, z: -64, rotY: 0.1, label: 'Schoolama Entrance' },
    { x: 42, z: -74, rotY: Math.PI / 2, label: 'North Ridge' },
    { x: 64, z: -44, rotY: -0.6, label: 'Feedback Lab' },
    { x: 68, z: 22, rotY: -0.2, label: 'Moh Studios' },
    { x: 48, z: 68, rotY: -0.9, label: 'BMO Reserve' },
    { x: 16, z: 46, rotY: -0.35, label: 'Duck Pond Curve' },
    { x: 0, z: 0, rotY: 0, label: 'Moh Square Finish' },
  ];
  const gateRingGeo = new THREE.TorusGeometry(4.4, 0.28, 10, 28, Math.PI);
  circuitPoints.forEach((pt, idx) => {
    const gMat = new THREE.MeshStandardMaterial({
      color: 0xd5ef86,
      emissive: 0xd5ef86,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.9,
    });
    const gate = new THREE.Mesh(gateRingGeo, gMat);
    gate.position.set(pt.x, 0.1, pt.z);
    gate.rotation.y = pt.rotY;
    gate.visible = false;
    scene.add(gate);
    ctx.circuitGates.push({ mesh: gate, mat: gMat, x: pt.x, z: pt.z, idx, label: pt.label });
  });

  // ============================================================
  // PER-FRAME LIVING NATURE ANIMATION TICK
  // ============================================================
  ctx.animatedUpdates.push((elapsed, dt, nightFactor) => {
    windUniforms.uTime.value = elapsed;

    // Gentle swaying aquatic kelp underwater
    kelpStalks.forEach((k) => {
      k.mesh.rotation.z = Math.sin(elapsed * 2.2 + k.phase) * 0.24;
    });

    pondRipples.forEach((r) => {
      const t = (elapsed * 0.45 + r.phase) % 1;
      const sc = 0.88 + t * 0.24;
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.material.opacity = Math.sin(t * Math.PI) * 0.48;
    });

    // Underwater Swimming Fish (River, Pond & Ocean!)
    fishes.forEach((f) => {
      f.tail.rotation.y = Math.sin(elapsed * 14 + (f.t || f.angle) * 10) * 0.55;
      if (f.mode === 'river') {
        f.t = (f.t + f.speed * dt) % 1;
        const pos = riverCurve.getPointAt(f.t);
        const tan = riverCurve.getTangentAt(f.t).normalize();
        const rightX = -tan.z;
        const rightZ = tan.x;
        f.jumpPhase += dt;
        let fy = f.swimDepth + Math.sin(elapsed * 2.2 + f.t * 14) * 0.12;
        if (f.jumpPhase > 9.5 && f.jumpPhase < 10.65) {
          const jt = (f.jumpPhase - 9.5) / 1.15;
          fy = f.swimDepth + Math.sin(jt * Math.PI) * 2.35;
          f.group.rotation.x = -(0.5 - jt) * 1.45;
        } else {
          f.group.rotation.x = 0;
          if (f.jumpPhase >= 10.65) f.jumpPhase = 0;
        }
        f.group.position.set(pos.x + rightX * f.laneOffset, fy, pos.z + rightZ * f.laneOffset);
        f.group.rotation.y = Math.atan2(tan.x, tan.z);
      } else if (f.mode === 'pond') {
        f.angle += f.speed * dt;
        const fx = 28 + Math.cos(f.angle) * f.radius;
        const fz = 37 + Math.sin(f.angle) * f.radius;
        f.group.position.set(fx, f.swimDepth + Math.sin(elapsed * 2.0 + f.angle) * 0.1, fz);
        const heading =
          f.speed > 0
            ? Math.atan2(-Math.sin(f.angle), Math.cos(f.angle))
            : Math.atan2(Math.sin(f.angle), -Math.cos(f.angle));
        f.group.rotation.y = heading;
      } else {
        f.angle += f.speed * dt;
        const fx = Math.cos(f.angle) * f.radius;
        const fz = Math.sin(f.angle) * f.radius;
        f.group.position.set(fx, f.swimDepth + Math.sin(elapsed * 1.6 + f.angle) * 0.15, fz);
        f.group.rotation.y = Math.atan2(-Math.sin(f.angle), Math.cos(f.angle));
      }
    });

    birds.forEach((b) => {
      b.angle += b.speed * dt;
      const nx = b.cx + Math.cos(b.angle) * b.rx;
      const nz = b.cz + Math.sin(b.angle) * b.rz;
      const dx = -Math.sin(b.angle) * b.rx * b.speed;
      const dz = Math.cos(b.angle) * b.rz * b.speed;
      b.group.position.set(nx, b.alt + Math.sin(elapsed * 1.6 + b.flapOffset) * 1.2, nz);
      b.group.rotation.y = Math.atan2(dx, dz);
      const flap = Math.sin(elapsed * 8.5 + b.flapOffset) * 0.52;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    });

    const showBf = nightFactor < 0.65;
    butterflies.forEach((bf) => {
      bf.group.visible = showBf;
      if (!showBf) return;
      bf.group.position.set(
        bf.bx + Math.sin(elapsed * 1.3 + bf.phase) * 3.4,
        1.1 + Math.sin(elapsed * 3.4 + bf.phase) * 0.55,
        bf.bz + Math.cos(elapsed * 1.1 + bf.phase) * 3.4
      );
      bf.group.rotation.y = elapsed * 0.9 + bf.phase;
      const fl = Math.sin(elapsed * 19 + bf.phase) * 0.78;
      bf.wl.rotation.y = fl;
      bf.wr.rotation.y = -fl;
    });

    const pArr = petalGeo.attributes.position.array;
    for (let i = 0; i < petalCount; i++) {
      const v = petalVel[i];
      pArr[i * 3] += (v.vx + Math.sin(elapsed + v.phase) * 0.45) * dt;
      pArr[i * 3 + 1] += v.vy * dt;
      pArr[i * 3 + 2] += Math.cos(elapsed * 0.8 + v.phase) * 0.35 * dt;
      if (pArr[i * 3 + 1] < 0.15) {
        pArr[i * 3 + 1] = 12 + rand() * 6;
        pArr[i * 3] = (rand() - 0.5) * 190;
      }
      if (pArr[i * 3] > 105) pArr[i * 3] = -105;
    }
    petalGeo.attributes.position.needsUpdate = true;

    smokePuffs.forEach((sp) => {
      sp.life = (sp.life + dt * 0.32) % 1;
      sp.mesh.position.set(
        sp.src.x + sp.life * 1.8 + Math.sin(elapsed * 2 + sp.life * 6) * 0.25,
        sp.src.y + sp.life * 4.4,
        sp.src.z + Math.cos(elapsed * 1.5 + sp.life * 5) * 0.25
      );
      sp.mesh.rotation.y = elapsed + sp.life * 3;
      const s = 0.55 + sp.life * 1.3;
      sp.mesh.scale.setScalar(s);
      sp.mesh.material.opacity = Math.sin(sp.life * Math.PI) * 0.58;
    });
  });
}
