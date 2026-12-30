import * as THREE from 'three';
import { addContactShadow, createSuvSpareBadgeTexture, createTimberPlankTexture } from './textures.js';

// ============================================================
// SCULPTED FANCY LUXURY SUV V2 (G-Class / Adventure Cruiser)
// Slatted chrome grille, rooftop expedition rack & glowing lantern,
// Moh Studios rear spare-wheel crest, LED lightbar, nitro flames,
// hydraulic bunny-hop jump, night volumetric headlights & skid marks!
// ============================================================

export function createLuxurySUV(scene) {
  const root = new THREE.Group();
  const chassisPivot = new THREE.Group();
  root.add(chassisPivot);

  const carShadow = addContactShadow(root, 3.8, 6.0, 0.055, 0.92);

  // Luxury Painterly-Metallic Materials
  const bodyPaint = new THREE.MeshStandardMaterial({
    color: 0x246b53,
    roughness: 0.22,
    metalness: 0.44,
  });
  const bodyDarkPaint = new THREE.MeshStandardMaterial({
    color: 0x154233,
    roughness: 0.28,
    metalness: 0.38,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x141b18,
    roughness: 0.38,
    metalness: 0.35,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xedf2ef,
    roughness: 0.14,
    metalness: 0.88,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd5ef86,
    roughness: 0.26,
    metalness: 0.22,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x99d6c2,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181c1a, roughness: 0.9 });
  const luggageMat = new THREE.MeshStandardMaterial({
    map: createTimberPlankTexture('#b57c4b', '#875731', '#cb9361', 1, 1),
    roughness: 0.65,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffce8,
    emissive: 0xfff1ba,
    emissiveIntensity: 1.4,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xd62828,
    emissive: 0xff2e2e,
    emissiveIntensity: 0.65,
  });
  const reverseLightMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0xffffff,
    emissiveIntensity: 0,
  });

  // Lower Sculpted Armored Chassis
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.74, 4.65), bodyPaint);
  lowerBody.position.set(0, 0.88, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  chassisPivot.add(lowerBody);

  // Rocker panels & sculpted side steps
  [-1.18, 1.18].forEach((x) => {
    const pinstripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 4.3), goldTrimMat);
    pinstripe.position.set(x, 0.98, 0);
    chassisPivot.add(pinstripe);

    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 2.3), trimMat);
    doorTrim.position.set(x, 0.66, -0.05);
    chassisPivot.add(doorTrim);

    const step = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.25), chromeMat);
    step.position.set(x * 1.04, 0.48, -0.05);
    chassisPivot.add(step);
  });

  // Sculpted Hood Power Dome & Side Intake Vents
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 1.62), bodyDarkPaint);
  hood.position.set(0, 1.29, 1.36);
  hood.castShadow = true;
  chassisPivot.add(hood);

  const hoodCrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 1.52), goldTrimMat);
  hoodCrest.position.set(0, 1.39, 1.36);
  chassisPivot.add(hoodCrest);

  // Bold Flared Wheel Arches (4 Corners)
  [
    [-1.18, 1.42],
    [1.18, 1.42],
    [-1.18, -1.42],
    [1.18, -1.42],
  ].forEach(([x, z]) => {
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 1.24), trimMat);
    arch.position.set(x, 0.72, z);
    chassisPivot.add(arch);
  });

  // Panoramic Greenhouse Cabin + Driver Seat Cockpit (Blue Moh sits visibly inside!)
  const driverSeat = new THREE.Group();
  driverSeat.position.set(0, 1.32, -0.22);
  chassisPivot.add(driverSeat);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.038, 8, 16), trimMat);
  steeringWheel.position.set(0, 1.54, 0.36);
  steeringWheel.rotation.x = 0.42;
  chassisPivot.add(steeringWheel);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.86, 2.58), glassMat);
  cabin.position.set(0, 1.64, -0.44);
  cabin.renderOrder = 3;
  chassisPivot.add(cabin);

  // Corner A/B/C Pillars for Real Luxury SUV Detailing
  [
    [-1.02, 0.82],
    [1.02, 0.82],
    [-1.02, -0.35],
    [1.02, -0.35],
    [-1.02, -1.7],
    [1.02, -1.7],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.14), bodyPaint);
    p.position.set(px, 1.64, pz);
    chassisPivot.add(p);
  });

  // Open Panoramic Sunroof Frame (keeps luggage rack on rear roof while letting Blue Moh shine clearly!)
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.16, 1.12), bodyPaint);
  roofBack.position.set(0, 2.11, -1.19);
  roofBack.castShadow = true;
  const roofFrontBar = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.16, 0.34), bodyPaint);
  roofFrontBar.position.set(0, 2.11, 0.7);
  roofFrontBar.castShadow = true;
  [-0.94, 0.94].forEach((rx) => {
    const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 1.24), bodyPaint);
    sideBar.position.set(rx, 2.11, -0.05);
    chassisPivot.add(sideBar);
  });
  chassisPivot.add(roofBack, roofFrontBar);

  // Roof Rack Rails & Crossbars
  [-0.88, 0.88].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 2.25), chromeMat);
    rail.position.set(x, 2.26, -0.48);
    chassisPivot.add(rail);
  });
  [-1.35, -0.45, 0.45].forEach((z) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.08), trimMat);
    bar.position.set(0, 2.28, z);
    chassisPivot.add(bar);
  });

  // Adventure Luggage Crate & Glowing Camp Lantern on Rear Roof Panel (cleanly behind open sunroof!)
  const trunkBox = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.32, 0.72), luggageMat);
  trunkBox.position.set(-0.26, 2.38, -1.26);
  trunkBox.castShadow = true;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.34, 0.12), trimMat);
  strap.position.set(-0.26, 2.38, -1.26);
  const roofLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 8), headlightMat);
  roofLantern.position.set(0.46, 2.36, -1.22);
  chassisPivot.add(trunkBox, strap, roofLantern);

  // 4-Pod LED Roof Lightbar
  for (let i = 0; i < 4; i++) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.14), headlightMat);
    pod.position.set((i - 1.5) * 0.42, 2.28, 0.66);
    chassisPivot.add(pod);
  }

  // Side Mirrors
  [-1.24, 1.24].forEach((x) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), bodyPaint);
    mirror.position.set(x, 1.4, 0.66);
    chassisPivot.add(mirror);
  });

  // Luxury Slatted Front Grille, Bull-Bar & Circular Halo Headlights (+Z is Front)
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.36, 0.36), trimMat);
  frontBumper.position.set(0, 0.62, 2.32);
  chassisPivot.add(frontBumper);

  const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.12), chromeMat);
  bullBar.position.set(0, 0.82, 2.52);
  const bullL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.1), chromeMat);
  bullL.position.set(-0.66, 0.68, 2.52);
  const bullR = bullL.clone();
  bullR.position.x = 0.66;
  chassisPivot.add(bullBar, bullL, bullR);

  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.46, 0.1), trimMat);
  grilleFrame.position.set(0, 0.98, 2.33);
  chassisPivot.add(grilleFrame);
  for (let i = -1; i <= 1; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.05), chromeMat);
    slat.position.set(0, 0.98 + i * 0.13, 2.38);
    chassisPivot.add(slat);
  }

  const ringGeo = new THREE.TorusGeometry(0.19, 0.038, 10, 20);
  [-0.86, 0.86].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), headlightMat);
    hl.position.set(x, 0.98, 2.35);
    chassisPivot.add(hl);
    const ring = new THREE.Mesh(ringGeo, goldTrimMat);
    ring.position.set(x, 0.98, 2.36);
    chassisPivot.add(ring);
  });

  // Nighttime Volumetric Headlight Cones + Real Road PointLight!
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff6d6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(2.4, 12.5, 18, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  [-0.86, 0.86].forEach((x) => {
    const cone = new THREE.Mesh(beamGeo, beamMat);
    cone.position.set(x, 0.74, 8.3);
    chassisPivot.add(cone);
  });

  const headlightPool = new THREE.PointLight(0xfff1c1, 0, 25, 1.45);
  headlightPool.position.set(0, 1.25, 6.2);
  chassisPivot.add(headlightPool);

  // Rear Bumper, Taillights, Reverse Lamps & Moh Studios Spare Tire Crest (-Z)
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.34, 0.32), trimMat);
  rearBumper.position.set(0, 0.6, -2.32);
  chassisPivot.add(rearBumper);

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.14, 0.1), taillightMat);
  tailBar.position.set(0, 1.04, -2.35);
  chassisPivot.add(tailBar);

  [-0.78, 0.78].forEach((x) => {
    const rev = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.1), reverseLightMat);
    rev.position.set(x, 0.86, -2.35);
    chassisPivot.add(rev);
  });

  const spareCase = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 24), trimMat);
  spareCase.rotation.x = Math.PI / 2;
  spareCase.position.set(0, 1.28, -2.47);
  spareCase.castShadow = true;
  chassisPivot.add(spareCase);

  const spareCrest = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 24),
    new THREE.MeshBasicMaterial({ map: createSuvSpareBadgeTexture() })
  );
  spareCrest.rotation.y = Math.PI;
  spareCrest.position.set(0, 1.28, -2.63);
  chassisPivot.add(spareCrest);

  // Twin Nitro Exhaust Flame Cones
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x7ef9ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xd5ef86,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameGeo = new THREE.ConeGeometry(0.24, 1.85, 10);
  flameGeo.rotateX(-Math.PI / 2);
  const boostFlames = [];
  [-0.7, 0.7].forEach((x) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.32, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(x, 0.48, -2.45);
    chassisPivot.add(pipe);

    const outer = new THREE.Mesh(flameGeo, flameMat);
    outer.position.set(x, 0.48, -3.3);
    const inner = new THREE.Mesh(flameGeo, innerFlameMat);
    inner.scale.set(0.55, 0.55, 0.65);
    inner.position.set(x, 0.48, -2.98);
    chassisPivot.add(outer, inner);
    boostFlames.push(outer, inner);
  });

  // 4 Chunky Luxury Alloy Wheels with Steering Front Pivots
  const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.42, 22);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.44, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const capGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.46, 10);
  capGeo.rotateZ(Math.PI / 2);

  const frontPivots = [];
  const wheelMeshes = [];
  [
    { x: -1.2, z: 1.42, front: true },
    { x: 1.2, z: 1.42, front: true },
    { x: -1.2, z: -1.42, front: false },
    { x: 1.2, z: -1.42, front: false },
  ].forEach(({ x, z, front }) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.52, z);
    const spin = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    const cap = new THREE.Mesh(capGeo, goldTrimMat);
    spin.add(tire, rim, cap);
    pivot.add(spin);
    root.add(pivot);
    wheelMeshes.push(spin);
    if (front) frontPivots.push(pivot);
  });

  scene.add(root);

  // Dust & Tire Smoke Particles Pool (larger cap for thick billowing GTA drift smoke!)
  const dustParticles = [];
  const dustGeo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
  const dustBaseMat = new THREE.MeshBasicMaterial({ color: 0xf4ecd8, transparent: true, opacity: 0.68 });

  function spawnDust(x, y, z, scale = 1, colorHex = 0xf4ecd8, lifeSec = 0.56) {
    if (dustParticles.length > 110) return;
    const mat = dustBaseMat.clone();
    mat.color.setHex(colorHex);
    const mesh = new THREE.Mesh(dustGeo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
    mesh.scale.setScalar(scale);
    scene.add(mesh);
    dustParticles.push({
      mesh,
      life: lifeSec,
      maxLife: lifeSec,
      vy: 1.05 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 1.1,
      vz: (Math.random() - 0.5) * 1.1,
    });
  }

  // Ring-Buffer Tire Skid Marks (220 marks so long GTA powerslides & full donuts stay painted!)
  const MAX_SKIDS = 220;
  const skidPool = [];
  let skidCursor = 0;
  const skidGeo = new THREE.PlaneGeometry(0.38, 1.05);
  const skidMat = new THREE.MeshBasicMaterial({
    color: 0x0a0e0c,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  function stampSkid(x, z, rotY) {
    let mesh = skidPool[skidCursor];
    if (!mesh) {
      mesh = new THREE.Mesh(skidGeo, skidMat);
      mesh.rotation.x = -Math.PI / 2;
      scene.add(mesh);
      skidPool[skidCursor] = mesh;
    }
    mesh.position.set(x, 0.072, z);
    mesh.rotation.z = -rotY;
    skidCursor = (skidCursor + 1) % MAX_SKIDS;
  }

  let hornFlash = 0;
  function triggerHornFlash() {
    hornFlash = 0.42;
  }

  function updateVisuals(dt, { speed, steer, lateralSpeed = 0, throttle, braking, drifting = false, reversing, boosting, airborneHeight, nightFactor, elapsed }) {
    frontPivots.forEach((p) => (p.rotation.y = steer * 0.85));
    wheelMeshes.forEach((w) => (w.rotation.x += speed * dt * 1.85));

    // Dramatic GTA sports body roll leaning outward during sideways powerslides!
    const slipRoll = THREE.MathUtils.clamp(lateralSpeed * 0.018, -0.22, 0.22);
    const targetRoll = -steer * Math.min(1, Math.abs(speed) / 14) * 0.14 + slipRoll;
    const targetPitch =
      airborneHeight > 0.15
        ? -0.1
        : braking && !drifting && Math.abs(speed) > 2
        ? 0.09
        : boosting || drifting
        ? -0.075
        : -throttle * 0.045;

    chassisPivot.rotation.z = THREE.MathUtils.damp(chassisPivot.rotation.z, targetRoll, 9, dt);
    chassisPivot.rotation.x = THREE.MathUtils.damp(chassisPivot.rotation.x, targetPitch, 8, dt);
    chassisPivot.position.y = Math.sin(elapsed * 22) * 0.008;

    carShadow.position.y = 0.055 - airborneHeight;
    const shadowScale = Math.max(0.45, 1 - airborneHeight * 0.09);
    carShadow.scale.set(shadowScale, shadowScale, 1);
    carShadow.material.opacity = Math.max(0.25, 0.9 - airborneHeight * 0.12);

    taillightMat.emissiveIntensity = braking ? 3.2 : 0.65 + nightFactor * 0.85;
    reverseLightMat.emissiveIntensity = reversing || speed < -0.5 ? 2.6 : 0;

    if (hornFlash > 0) hornFlash = Math.max(0, hornFlash - dt);
    const hlBoost = hornFlash > 0 ? 3.8 : 1.15 + nightFactor * 2.3;
    headlightMat.emissiveIntensity = hlBoost;
    beamMat.opacity = hornFlash > 0 ? 0.25 : nightFactor * 0.2;
    headlightPool.intensity = hornFlash > 0 ? 6 : nightFactor * 8.5;

    if (boosting && Math.abs(speed) > 3) {
      const flicker = 0.85 + Math.sin(elapsed * 65) * 0.25;
      flameMat.opacity = 0.82;
      innerFlameMat.opacity = 0.96;
      boostFlames.forEach((f, idx) => {
        f.scale.z = (idx % 2 === 0 ? 1.18 : 0.72) * flicker;
      });
    } else {
      flameMat.opacity = 0;
      innerFlameMat.opacity = 0;
    }

    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        p.mesh.material.dispose();
        dustParticles.splice(i, 1);
      } else {
        p.mesh.position.x += (p.vx || 0) * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += (p.vz || 0) * dt;
        p.mesh.rotation.y += dt * 2.4;
        const r = p.life / p.maxLife;
        p.mesh.scale.setScalar(1 + (1 - r) * 1.85);
        p.mesh.material.opacity = r * 0.68;
      }
    }
  }

  function setPaint(bodyHex, darkHex, trimHex) {
    bodyPaint.color.setHex(bodyHex);
    bodyDarkPaint.color.setHex(darkHex);
    goldTrimMat.color.setHex(trimHex);
  }

  function spawnSplash(x, y, z, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 0.6 + Math.random() * 1.9;
      spawnDust(
        x + Math.cos(a) * dist,
        y + 0.25 + Math.random() * 0.75,
        z + Math.sin(a) * dist,
        0.75 + Math.random() * 0.8,
        i % 3 === 0 ? 0xffffff : 0x7dd3fc
      );
    }
  }

  return {
    root,
    driverSeat,
    setPaint,
    spawnDust,
    spawnSplash,
    stampSkid,
    triggerHornFlash,
    updateVisuals,
  };
}
