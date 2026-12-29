import * as THREE from 'three';
import {
  addContactShadow,
  createBrickGroundTexture,
  createCircuitGroundTexture,
  createAnimatedTeleprompter,
} from '../textures.js';

// ============================================================
// ALL 5 HANDCRAFTED MINECRAFT-DUNGEONS-STYLE PROJECT CITIES
// Pitched shingle roofs, timber beams, carved stone plinths,
// glowing night windows, animated landmarks & playable Easter eggs!
// ============================================================

export function buildAllFiveCities(ctx) {
  buildSchoolamaCampus(ctx);
  buildFeedbackEngineLab(ctx);
  buildMohStudiosTown(ctx);
  buildBmoReserveDistrict(ctx);
  buildNearStudioLot(ctx);
}

// ============================================================
// CITY 1 (NORTH): SCHOOLAMA CAMPUS (0, -74)
// ============================================================
function buildSchoolamaCampus(ctx) {
  const { scene, mat, addCollider, addSignboard, buildDungeonsBuilding } = ctx;

  // Hand-laid Mossy Brick University Quad
  const quad = new THREE.Mesh(
    new THREE.CircleGeometry(24.5, 40),
    new THREE.MeshStandardMaterial({ map: createBrickGroundTexture(), roughness: 0.88 })
  );
  quad.rotation.x = -Math.PI / 2;
  quad.position.set(0, 0.045, -76);
  quad.receiveShadow = true;
  scene.add(quad);

  // Landmark 1A: PostgreSQL & Prisma 23-Model Data Vault (-22, -80)
  // Carved octagonal stone rotunda with glowing stacked PostgreSQL rings & copper dome!
  const vault = new THREE.Group();
  vault.position.set(-22, 0, -80);
  const vBase = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.0, 1.3, 8), mat.stone);
  vBase.position.y = 0.65;
  vBase.castShadow = true;
  const vCore = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 6.4, 8), mat.slateDark);
  vCore.position.y = 4.3;
  vCore.castShadow = true;
  const vDome = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.4, 8), mat.shingleEmerald);
  vDome.position.y = 8.7;
  vDome.castShadow = true;
  vault.add(vBase, vCore, vDome);

  // 4 Stone Corner Buttresses + 3 Levitating Glowing Prisma Rings
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.8, 0.9), mat.terracotta);
    buttress.position.set(Math.cos(a) * 3.4, 3.8, Math.sin(a) * 3.4);
    buttress.castShadow = true;
    vault.add(buttress);
  }
  const dbRings = [];
  [2.7, 4.4, 6.1].forEach((ry) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.17, 10, 28), mat.cyanGlow);
    r.rotation.x = Math.PI / 2;
    r.position.y = ry;
    vault.add(r);
    dbRings.push(r);
  });
  addContactShadow(vault, 11, 11, 0.06, 0.68);
  scene.add(vault);
  ctx.addCircleCollider(-22, -80, 4.4);
  ctx.animatedUpdates.push((elapsed) => {
    dbRings.forEach((r, i) => {
      r.position.y = 2.7 + i * 1.7 + Math.sin(elapsed * 2 + i) * 0.15;
    });
  });

  addSignboard({
    x: -16,
    z: -87,
    rotY: 0.25,
    kicker: 'POSTGRESQL + PRISMA',
    title: '23-Model Data Vault',
    sub: 'Admin · Student · Exam · Fee',
    accent: '#e07a5f',
  });

  // Landmark 1B: NextAuth + OTP Timber-Framed Security Gatehouse (8.8, -61)
  const gate = buildDungeonsBuilding({
    x: 9,
    z: -61,
    rotY: 0,
    w: 5.0,
    h: 3.4,
    d: 4.2,
    wallMat: mat.paper,
    roofMat: mat.shingleTerra,
    windowMat: mat.warmWindow,
    cols: 2,
    rows: 1,
    hasChimney: false,
    roofHeight: 1.9,
  });
  const armPivot = new THREE.Group();
  armPivot.position.set(-2.5, 1.45, 0.5);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 0.24), mat.lime);
  arm.position.set(-2.5, 0, 0);
  armPivot.add(arm);
  gate.add(armPivot);
  ctx.animatedUpdates.push((elapsed) => {
    armPivot.rotation.z = -0.35 - Math.sin(elapsed * 1.1) * 0.35;
  });

  // Landmark 1C: Stripe Fee & Billing Exchange (22, -80) — Pitched Emerald-Roof Treasury!
  buildDungeonsBuilding({
    x: 22.5,
    z: -80,
    rotY: -Math.PI / 2,
    w: 7.8,
    h: 4.6,
    d: 6.0,
    wallMat: mat.marble,
    roofMat: mat.shingleEmerald,
    windowMat: mat.warmWindow,
    cols: 3,
    rows: 2,
    hasChimney: true,
    hasAwning: true,
    awningMat: mat.emerald,
    roofHeight: 2.5,
  });

  addSignboard({
    x: 16,
    z: -87,
    rotY: -0.25,
    kicker: 'STRIPE + NODEMAILER',
    title: 'Fee Billing Exchange',
    sub: 'Fee → PaymentSession → Receipt',
    accent: '#e07a5f',
  });

  // Landmark 1D: Grand Collegiate Exams Hall + Soaring Stone Clocktower (0, -102)
  const hall = buildDungeonsBuilding({
    x: 0,
    z: -102,
    rotY: 0,
    w: 13.6,
    h: 5.4,
    d: 7.2,
    wallMat: mat.terracotta,
    roofMat: mat.shingleSlate,
    windowMat: mat.warmWindow,
    cols: 5,
    rows: 2,
    hasChimney: false,
    roofHeight: 3.1,
  });
  // Collegiate Stone Clocktower rising cleanly through the center gable!
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.9, 12.6, 3.9), mat.stone);
  tower.position.set(0, 6.3, 0);
  tower.castShadow = true;
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 4.4), mat.darkOak);
  belfry.position.set(0, 12.6, 0);
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(2.9, 3.9, 4), mat.shingleEmerald);
  spireTip.rotation.y = Math.PI / 4;
  spireTip.position.set(0, 14.8, 0);
  spireTip.castShadow = true;
  const clockFrame = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 16), mat.brass);
  clockFrame.rotation.x = Math.PI / 2;
  clockFrame.position.set(0, 10.6, 1.98);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.12, 20), mat.warmWindow);
  clockFace.position.set(0, 10.6, 2.1);
  const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.08), mat.forest);
  clockHand.position.set(0, 10.8, 2.14);
  hall.add(tower, belfry, spireTip, clockFrame, clockFace, clockHand);
  ctx.animatedUpdates.push((elapsed) => {
    clockHand.rotation.z = -elapsed * 0.6;
  });

  // EASTER EGG #2: SCHOOLAMA SOCCER PITCH + GIANT BOUNCY BALL + GOALPOST!
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 18),
    new THREE.MeshStandardMaterial({ color: 0x3f844e, roughness: 0.9 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(-10, 0.055, -67);
  pitch.receiveShadow = true;
  scene.add(pitch);

  const goal = new THREE.Group();
  goal.position.set(-10, 0, -75);
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 0.28), mat.paper);
  postL.position.set(-2.6, 1.6, 0);
  const postR = postL.clone();
  postR.position.x = 2.6;
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.28, 0.28), mat.paper);
  crossbar.position.set(0, 3.2, 0);
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 3.1, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.45 })
  );
  net.position.set(0, 1.55, -0.9);
  goal.add(postL, postR, crossbar, net);
  scene.add(goal);

  const ballMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
  );
  ballMesh.position.set(-10, 1.15, -66.5);
  ballMesh.castShadow = true;
  scene.add(ballMesh);

  const ballProp = {
    mesh: ballMesh,
    kind: 'soccer',
    homeX: -10,
    homeY: 1.15,
    homeZ: -66.5,
    vx: 0,
    vy: 0,
    vz: 0,
    vrx: 0,
    vrz: 0,
    radius: 1.15,
    isBall: true,
  };
  ctx.dynamicProps.push(ballProp);
  ctx.easterObjects.soccerBall = ballProp;
  ctx.easterObjects.soccerGoal = { x: -10, z: -75.4, halfW: 2.5, scoredCooldown: 0 };
}

// ============================================================
// CITY 2 (NORTH-EAST): FEEDBACK ENGINE LAB (72, -48)
// Dark Rune-Stone & Soul-Cyan Dungeons Magic-Tech Citadel!
// ============================================================
function buildFeedbackEngineLab(ctx) {
  const { scene, mat, addCollider, addSignboard, buildDungeonsBuilding } = ctx;

  const labFloor = new THREE.Mesh(
    new THREE.CircleGeometry(24.5, 40),
    new THREE.MeshStandardMaterial({ map: createCircuitGroundTexture(), roughness: 0.72, metalness: 0.22 })
  );
  labFloor.rotation.x = -Math.PI / 2;
  labFloor.position.set(74, 0.048, -48);
  labFloor.receiveShadow = true;
  scene.add(labFloor);

  // Pulsing Glowing Soul-Cyan Fiber-Optic Conduits + Data Packets!
  const conduitPts = [
    [62, -56, 78, -62],
    [78, -62, 90, -48],
    [90, -48, 72, -34],
    [72, -34, 62, -56],
  ];
  const packets = [];
  conduitPts.forEach(([x1, z1, x2, z2], idx) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(x2 - x1, z2 - z1);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.36, len), mat.cyanGlow);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = angle;
    strip.position.set((x1 + x2) / 2, 0.075, (z1 + z2) / 2);
    scene.add(strip);

    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.6), mat.cyanGlow);
    pkt.position.set(x1, 0.35, z1);
    scene.add(pkt);
    packets.push({ mesh: pkt, x1, z1, x2, z2, offset: idx * 0.25 });
  });
  ctx.animatedUpdates.push((elapsed) => {
    packets.forEach((p) => {
      const t = (elapsed * 0.35 + p.offset) % 1;
      p.mesh.position.x = p.x1 + (p.x2 - p.x1) * t;
      p.mesh.position.z = p.z1 + (p.z2 - p.z1) * t;
      p.mesh.rotation.y = elapsed * 3;
    });
  });

  // Landmark 2A: MongoDB Atlas RAG Spellbook Crystal Sanctuary (78, -70)
  const rag = new THREE.Group();
  rag.position.set(78, 0, -70);
  const ragBase = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 1.8, 8), mat.slateDark);
  ragBase.position.y = 0.9;
  ragBase.castShadow = true;
  const ragRing = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.2, 10, 32), mat.cyanGlow);
  ragRing.rotation.x = Math.PI / 2;
  ragRing.position.y = 1.85;
  const ragDome = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 1), mat.cyanWindow);
  ragDome.position.y = 4.9;
  ragDome.castShadow = true;
  const pdfGroup = new THREE.Group();
  pdfGroup.position.y = 4.8;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.24), i % 2 === 0 ? mat.paper : mat.amber);
    book.position.set(Math.cos(a) * 4.7, Math.sin(i) * 0.5, Math.sin(a) * 4.7);
    book.rotation.y = -a;
    pdfGroup.add(book);
  }
  rag.add(ragBase, ragRing, ragDome, pdfGroup);
  addContactShadow(rag, 11.5, 11.5, 0.06, 0.7);
  scene.add(rag);
  ctx.addCircleCollider(78, -70, 4.6);
  ctx.animatedUpdates.push((elapsed) => {
    pdfGroup.rotation.y = elapsed * 0.7;
    ragDome.rotation.y = -elapsed * 0.35;
  });

  // Landmark 2B: Groq LLaMA 3 Socratic Neural Obelisk Sanctuary (97, -48)
  const groq = new THREE.Group();
  groq.position.set(97, 0, -48);
  const gPed = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 6.4), mat.slateDark);
  gPed.position.y = 1.1;
  gPed.castShadow = true;
  [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([px, pz]) => {
    const ob = new THREE.Mesh(new THREE.BoxGeometry(0.85, 7.6, 0.85), mat.slateDark);
    ob.position.set(px, 4.6, pz);
    ob.castShadow = true;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.55), mat.cyanGlow);
    tip.position.set(px, 8.75, pz);
    groq.add(ob, tip);
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2.1, 0.45, 56, 10), mat.cyanGlow);
  knot.position.y = 5.6;
  knot.castShadow = true;
  groq.add(gPed, knot);
  addContactShadow(groq, 9.5, 9.5, 0.06, 0.68);
  scene.add(groq);
  ctx.addOBBCollider(97, -48, 3.2, 3.2, 0);
  ctx.animatedUpdates.push((elapsed) => {
    knot.rotation.x = elapsed * 0.6;
    knot.rotation.y = elapsed * 0.85;
  });

  // Landmark 2C: Monaco + Piston Containment Forge (56, -63)
  buildDungeonsBuilding({
    x: 56,
    z: -63,
    rotY: 0.45,
    w: 7.4,
    h: 4.2,
    d: 5.4,
    wallMat: mat.slateDark,
    roofMat: mat.shingleSlate,
    windowMat: mat.cyanWindow,
    cols: 3,
    rows: 1,
    hasChimney: true,
    roofHeight: 2.2,
  });

  // Landmark 2D: Lecturer Analytics Astrolabe Observatory (72, -25)
  const obs = buildDungeonsBuilding({
    x: 72,
    z: -25,
    rotY: Math.PI,
    w: 7.2,
    h: 5.0,
    d: 5.8,
    wallMat: mat.slateDark,
    roofMat: mat.shingleSlate,
    windowMat: mat.cyanWindow,
    cols: 3,
    rows: 2,
    hasChimney: false,
    roofHeight: 2.2,
  });
  const astrolabe = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 10, 24), mat.brass);
  astrolabe.position.set(0, 9.4, 0);
  obs.add(astrolabe);
  ctx.animatedUpdates.push((elapsed) => {
    astrolabe.rotation.y = elapsed * 1.1;
    astrolabe.rotation.x = Math.sin(elapsed * 0.8) * 0.45;
  });

  addSignboard({
    x: 61,
    z: -33,
    rotY: 0.9,
    kicker: 'FEEDBACK ENGINE LAB',
    title: 'RAG + Groq + Piston',
    sub: 'Socratic AI Coding Tutor',
    accent: '#38bdf8',
    bg: '#132030',
  });

  // EASTER EGG #3: 3 Glowing Cyan Energy Speed Arches
  [
    { x: 67, z: -50, rotY: 0.45 },
    { x: 77, z: -49, rotY: 1.45 },
    { x: 82, z: -42, rotY: -0.6 },
  ].forEach((gc, idx) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.24, 10, 26, Math.PI), mat.cyanGlow);
    arch.position.set(gc.x, 0.1, gc.z);
    arch.rotation.y = gc.rotY;
    scene.add(arch);
    ctx.easterObjects.boostGates.push({ x: gc.x, z: gc.z, idx, hit: false, mesh: arch });
  });
}

// ============================================================
// CITY 3 (EAST): MOH STUDIOS TOWN (76, 22)
// ============================================================
function buildMohStudiosTown(ctx) {
  const { scene, mat, addCollider, addSignboard, buildDungeonsBuilding } = ctx;

  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(24.5, 40),
    new THREE.MeshStandardMaterial({ map: mat.paper.map, roughness: 0.86 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(82, 0.045, 22);
  plaza.receiveShadow = true;
  scene.add(plaza);

  // Landmark 3A: Iconic Double-Arch Moh Studios Atelier HQ (78, 11)
  const hq = new THREE.Group();
  hq.position.set(78, 0, 11);
  const hqBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.0, 5.2), mat.stone);
  hqBase.position.y = 0.5;
  hqBase.castShadow = true;
  const hqBack = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.8, 3.6), mat.forest);
  hqBack.position.set(0, 3.2, -0.5);
  hqBack.castShadow = true;
  const hqWin = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.2), mat.limeWindow);
  hqWin.position.set(0, 3.1, 1.32);
  hq.add(hqBase, hqBack, hqWin);

  [
    { cx: -1.9, r: 1.75 },
    { cx: 1.75, r: 1.55 },
  ].forEach(({ cx, r }) => {
    const cL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 3.8, 0.68), mat.lime);
    cL.position.set(cx - r, 2.8, 1.6);
    cL.castShadow = true;
    const cR = cL.clone();
    cR.position.x = cx + r;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.36, 12, 24, Math.PI), mat.lime);
    arc.position.set(cx, 4.7, 1.6);
    arc.castShadow = true;
    hq.add(cL, cR, arc);
  });
  addContactShadow(hq, 11.5, 7.2, 0.06, 0.68);
  scene.add(hq);
  ctx.addOBBCollider(78, 11, 4.6, 2.5, 0);

  // Landmark 3B: Adron Homes Modern Tiered Villa (98, 7)
  buildDungeonsBuilding({
    x: 98,
    z: 7,
    rotY: -0.45,
    w: 8.2,
    h: 4.8,
    d: 6.0,
    wallMat: mat.paper,
    roofMat: mat.shingleEmerald,
    windowMat: mat.warmWindow,
    cols: 3,
    rows: 2,
    hasChimney: true,
    hasAwning: true,
    awningMat: mat.emerald,
    roofHeight: 2.3,
  });

  // Landmark 3C: ORÍKÌ Botanical Apothecary Boutique (103, 22)
  buildDungeonsBuilding({
    x: 103,
    z: 22,
    rotY: -Math.PI / 2,
    w: 7.8,
    h: 4.4,
    d: 5.6,
    wallMat: mat.terracotta,
    roofMat: mat.shingleTerra,
    windowMat: mat.warmWindow,
    cols: 3,
    rows: 1,
    hasChimney: true,
    hasAwning: true,
    awningMat: mat.forest,
    roofHeight: 2.4,
  });

  // Landmark 3D: Rubitec Solar Micro-Grid Yard + Inverter House (98, 37)
  const solar = new THREE.Group();
  solar.position.set(98, 0, 37);
  solar.rotation.y = -2.4;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.5, 0.24), mat.steel);
      stand.position.set((col - 1) * 2.3, 0.75, (row - 0.5) * 2.7);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 1.55), mat.steel);
      frame.position.set((col - 1) * 2.3, 1.58, (row - 0.5) * 2.7);
      frame.rotation.x = 0.42;
      const cell = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.4), mat.solarCell);
      cell.rotation.x = -Math.PI / 2 + 0.42;
      cell.position.set((col - 1) * 2.3, 1.67, (row - 0.5) * 2.7 + 0.04);
      frame.castShadow = true;
      solar.add(stand, frame, cell);
    }
  }
  addContactShadow(solar, 9, 7, 0.06, 0.52);
  scene.add(solar);
  ctx.addOBBCollider(98, 37, 3.6, 2.8, -2.4);

  addSignboard({
    x: 68,
    z: 33,
    rotY: Math.PI * 0.72,
    kicker: 'MOH STUDIOS TOWN',
    title: 'Web & Motion Agency',
    sub: 'Adron · ORÍKÌ · Rubitec Solar',
    accent: '#d5ef86',
  });

  // EASTER EGG #4: Towering 10-Block Smashable Moh Studios Brand Pyramid!
  const bx = 76;
  const bz = 34;
  const colors = [0xd5ef86, 0x1b4c3b, 0xf2f0e6, 0xd5ef86];
  for (let i = 0; i < 4; i++) ctx.addKnockableBlock(bx + (i - 1.5) * 1.5, 0.72, bz, colors[i]);
  for (let i = 0; i < 3; i++) ctx.addKnockableBlock(bx + (i - 1) * 1.5, 2.16, bz, colors[(i + 1) % 4]);
  for (let i = 0; i < 2; i++) ctx.addKnockableBlock(bx + (i - 0.5) * 1.5, 3.6, bz, colors[(i + 2) % 4]);
  ctx.addKnockableBlock(bx, 5.04, bz, 0xd5ef86);
}

// ============================================================
// CITY 4 (SOUTH-EAST): BMO RESERVE DISTRICT (42, 74)
// ============================================================
function buildBmoReserveDistrict(ctx) {
  const { scene, mat, addCollider, addSignboard, buildDungeonsBuilding } = ctx;

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(23.5, 40),
    new THREE.MeshStandardMaterial({ map: mat.marble.map, roughness: 0.8 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(44, 0.045, 74);
  floor.receiveShadow = true;
  scene.add(floor);

  // Landmark 4A: Socket.io Broadcast Belltower (22, 76)
  const spire = new THREE.Group();
  spire.position.set(22, 0, 76);
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 4.8), mat.marble);
  sBase.position.y = 1.7;
  sBase.castShadow = true;
  const sRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.0, 4), mat.shingleEmerald);
  sRoof.rotation.y = Math.PI / 4;
  sRoof.position.y = 4.4;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 7.6, 10), mat.brass);
  mast.position.y = 7.4;
  mast.castShadow = true;
  const pulseRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.14, 10, 28), mat.lime);
  pulseRing1.rotation.x = Math.PI / 2;
  const pulseRing2 = pulseRing1.clone();
  spire.add(sBase, sRoof, mast, pulseRing1, pulseRing2);
  addContactShadow(spire, 9.2, 9.2, 0.06, 0.65);
  scene.add(spire);
  ctx.addOBBCollider(22, 76, 2.5, 2.5, 0);
  ctx.animatedUpdates.push((elapsed) => {
    const t1 = (elapsed * 0.55) % 1;
    const t2 = (elapsed * 0.55 + 0.5) % 1;
    pulseRing1.position.y = 4.0 + t1 * 6.5;
    pulseRing1.scale.setScalar(0.5 + t1 * 1.45);
    pulseRing2.position.y = 4.0 + t2 * 6.5;
    pulseRing2.scale.setScalar(0.5 + t2 * 1.45);
  });

  // Landmark 4B: Dexie.js Offline Vault Citadel (46, 93)
  const vault = buildDungeonsBuilding({
    x: 46,
    z: 93,
    rotY: Math.PI,
    w: 9.2,
    h: 5.2,
    d: 6.4,
    wallMat: mat.marble,
    roofMat: mat.shingleEmerald,
    windowMat: mat.limeWindow,
    cols: 2,
    rows: 1,
    hasChimney: false,
    roofHeight: 2.7,
  });
  const door = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.5, 20), mat.brass);
  door.rotation.x = Math.PI / 2;
  door.position.set(0, 2.8, 3.4);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 10, 20), mat.paper);
  wheel.position.set(0, 2.8, 3.74);
  vault.add(door, wheel);
  ctx.animatedUpdates.push((elapsed) => {
    wheel.rotation.z = elapsed * 0.9;
  });

  // Landmark 4C: Zero-Based YNAB Animated 3D Recharts Exchange (65, 68)
  const chart = new THREE.Group();
  chart.position.set(65, 0, 68);
  chart.rotation.y = -0.8;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.8, 3.6), mat.stone);
  plinth.position.y = 0.4;
  chart.add(plinth);
  const bars = [];
  [2.6, 4.4, 3.5, 6.2, 5.1].forEach((h, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, h, 1.25), i % 2 === 0 ? mat.emerald : mat.brass);
    b.position.set((i - 2) * 1.55, 0.8 + h / 2, 0);
    b.castShadow = true;
    chart.add(b);
    bars.push({ mesh: b, baseH: h, idx: i });
  });
  addContactShadow(chart, 10.2, 4.4, 0.06, 0.58);
  scene.add(chart);
  ctx.addOBBCollider(65, 68, 4.4, 1.8, -0.8);
  ctx.animatedUpdates.push((elapsed) => {
    bars.forEach((b) => {
      const s = 1 + Math.sin(elapsed * 2.2 + b.idx * 0.9) * 0.12;
      b.mesh.scale.y = s;
      b.mesh.position.y = 0.8 + (b.baseH * s) / 2;
    });
  });

  addSignboard({
    x: 52,
    z: 56,
    rotY: -2.4,
    kicker: 'BMO BUDGET APP',
    title: 'YNAB Reserve Plaza',
    sub: 'Socket.io · Dexie · Recharts',
    accent: '#f4c150',
  });

  // EASTER EGG #5: 8 Spinning Golden Budget Coins!
  const coinGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.24, 18);
  coinGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const cx = 44 + Math.cos(angle) * 12.5;
    const cz = 74 + Math.sin(angle) * 12.5;
    const coin = new THREE.Mesh(coinGeo, mat.brass);
    coin.position.set(cx, 1.38, cz);
    coin.castShadow = true;
    scene.add(coin);
    ctx.easterObjects.bmoCoins.push({ mesh: coin, x: cx, z: cz, collected: false });
  }
  ctx.animatedUpdates.push((elapsed) => {
    ctx.easterObjects.bmoCoins.forEach((c, idx) => {
      if (!c.collected) {
        c.mesh.rotation.y = elapsed * 2.8 + idx * 0.4;
        c.mesh.position.y = 1.38 + Math.sin(elapsed * 3.2 + idx) * 0.22;
      }
    });
  });
}

// ============================================================
// CITY 5 (WEST): NEAR STUDIO LOT (-74, 8)
// ============================================================
function buildNearStudioLot(ctx) {
  const { scene, mat, addCollider, addSignboard, buildDungeonsBuilding } = ctx;

  const lotFloor = new THREE.Mesh(
    new THREE.CircleGeometry(24.5, 40),
    new THREE.MeshStandardMaterial({ map: mat.stone.map, roughness: 0.88 })
  );
  lotFloor.rotation.x = -Math.PI / 2;
  lotFloor.position.set(-76, 0.045, 8);
  lotFloor.receiveShadow = true;
  scene.add(lotFloor);

  // Landmark 5A: LIVE SCROLLING TRANSLUCENT TELEPROMPTER SCAFFOLD (-74, -12)
  const prompterRig = new THREE.Group();
  prompterRig.position.set(-74, 0, -12);
  [-4.5, 4.5].forEach((px) => {
    const truss = new THREE.Mesh(new THREE.BoxGeometry(0.52, 7.6, 0.52), mat.darkOak);
    truss.position.set(px, 3.8, 0);
    truss.castShadow = true;
    const spot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.75), mat.warmWindow);
    spot.position.set(px, 7.6, 0.4);
    prompterRig.add(truss, spot);
  });

  const livePrompter = createAnimatedTeleprompter();
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.3, 4.95),
    new THREE.MeshBasicMaterial({ map: livePrompter.texture, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
  );
  glassPane.position.set(0, 4.65, 0);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(8.8, 5.4, 0.28), mat.slateDark);
  frame.position.set(0, 4.65, -0.18);
  frame.castShadow = true;
  prompterRig.add(frame, glassPane);
  addContactShadow(prompterRig, 10.5, 3.4, 0.06, 0.58);
  scene.add(prompterRig);
  ctx.addOBBCollider(-74, -12, 4.5, 0.6, 0);

  let prompterTick = 0;
  ctx.animatedUpdates.push((elapsed, dt) => {
    prompterTick += dt;
    if (prompterTick >= 0.08) {
      prompterTick = 0;
      livePrompter.update(elapsed);
    }
  });

  // Landmark 5B: Giant Sculpted Cinema Camera with SPINNING FILM REELS! (-96, 8)
  const camStage = new THREE.Group();
  camStage.position.set(-96, 0, 8);
  camStage.rotation.y = Math.PI / 2;

  [
    [-1.8, -1.2, 0.28, -0.2],
    [1.8, -1.2, -0.28, -0.2],
    [0, 1.9, 0, 0.34],
  ].forEach(([lx, lz, rz, rx]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.5, 0.36), mat.darkOak);
    leg.position.set(lx * 0.65, 2.0, lz * 0.65);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    camStage.add(leg);
  });

  const camBody = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 5.2), mat.slateDark);
  camBody.position.set(0, 5.0, -0.4);
  camBody.castShadow = true;
  const matteBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.3, 1.2), mat.forest);
  matteBox.position.set(0, 5.0, 3.4);
  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.32, 1.9, 18), mat.steel);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, 5.0, 2.55);
  const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.95, 18), mat.cyanWindow);
  lensGlass.position.set(0, 5.0, 4.02);

  // Twin Spinning Film Reels atop Cinema Camera!
  const reelGeo = new THREE.CylinderGeometry(1.35, 1.35, 0.48, 16);
  reelGeo.rotateZ(Math.PI / 2);
  const reel1 = new THREE.Mesh(reelGeo, mat.brass);
  reel1.position.set(0, 7.6, -1.5);
  reel1.castShadow = true;
  const reel2 = new THREE.Mesh(reelGeo, mat.brass);
  reel2.position.set(0, 7.6, 1.2);
  reel2.castShadow = true;

  const recMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2b2b, emissiveIntensity: 2.2 });
  const recLamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), recMat);
  recLamp.position.set(1.55, 6.65, 1.8);

  camStage.add(camBody, matteBox, lensBarrel, lensGlass, reel1, reel2, recLamp);
  addContactShadow(camStage, 7.5, 7.5, 0.06, 0.65);
  scene.add(camStage);
  ctx.addCircleCollider(-96, 8, 2.4);
  ctx.animatedUpdates.push((elapsed, dt) => {
    reel1.rotation.x += dt * 1.4;
    reel2.rotation.x += dt * 1.4;
    recMat.emissiveIntensity = Math.sin(elapsed * 5) > 0 ? 2.8 : 0.25;
  });

  // Landmark 5C: Warm Material 3 Production Bungalow (-74, 30)
  buildDungeonsBuilding({
    x: -74,
    z: 30,
    rotY: Math.PI,
    w: 8.2,
    h: 4.4,
    d: 5.4,
    wallMat: mat.paper,
    roofMat: mat.shingleAmber,
    windowMat: mat.warmWindow,
    cols: 3,
    rows: 1,
    hasChimney: true,
    hasAwning: true,
    awningMat: mat.amber,
    roofHeight: 2.4,
  });

  addSignboard({
    x: -63,
    z: 22,
    rotY: -Math.PI * 0.72,
    kicker: 'NEAR · JAVA ANDROID',
    title: 'Offline Teleprompter',
    sub: 'Material 3 · Floating Reader · APK',
    accent: '#f59e0b',
  });

  // EASTER EGG #6: Yellow Director's Stunt Jump Ramp
  ctx.addRamp({ x: -78, z: 8, width: 5.6, length: 8.2, height: 2.35, rotY: Math.PI / 2, color: 0xf59e0b, tag: 'near-stunt' });
}
