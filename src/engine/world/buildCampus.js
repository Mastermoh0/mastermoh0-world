import * as THREE from 'three';
import {
  createMeadowGrassTexture,
  createCobbleRoadTexture,
  createFoliageTexture,
  addContactShadow,
  getContactShadowTexture,
} from '../textures.js';
import { CITIES, LANDMARKS } from '../../data/worldData.js';

// ============================================================
// WHIMSICAL MINECRAFT-DUNGEONS LANDSCAPE:
// Lush meadow grass, curved winding cobblestone roads, shimmering
// river + arched stone bridge, windmill ridge, campfire glade,
// golden relic duck pond, layered blocky trees & glowing night fireflies!
// ============================================================

export function buildCampusAndHub(ctx) {
  const { scene, sky, mat } = ctx;

  // 1. VERTEX-SCULPTED ISLAND TERRAIN WITH CARVED RIVERBED, DUCK POND & SANDY BEACH!
  // Dry meadow stays flat at y=0, while river (-2.45m), pond (-2.25m) & ocean (-3.6m) carve real 3D basins!
  const grassTex = createMeadowGrassTexture(56);
  const terrainGeo = new THREE.PlaneGeometry(310, 310, 148, 148);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrass = new THREE.Color(0xffffff);   // Shows crisp lush meadow grass texture!
  const cSand = new THREE.Color(0xe8d2a2);    // Warm golden sandy beach & riverbanks
  const cBed = new THREE.Color(0x52807a);     // Deep teal-sand underwater riverbed & seabed
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = ctx.getTerrainHeight(vx, vz);
    posAttr.setY(i, vy);

    const r = Math.hypot(vx, vz);
    if (vy < -0.55) {
      const t = THREE.MathUtils.clamp((-vy - 0.55) / 1.8, 0, 1);
      tmpCol.lerpColors(cSand, cBed, t);
    } else if (vy < -0.02 || r > 113.5) {
      const t = vy < -0.02 ? THREE.MathUtils.clamp(-vy / 0.35, 0, 1) : THREE.MathUtils.clamp((r - 113.5) / 4.0, 0, 1);
      tmpCol.lerpColors(cGrass, cSand, t);
    } else {
      tmpCol.copy(cGrass);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const ground = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: grassTex,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  ground.receiveShadow = true;
  scene.add(ground);

  // 3. WHIMSICAL WINDING S-CURVE COBBLESTONE JOURNEY ROADS!
  // Moh Square Central Hand-Laid Cobblestone Roundabout
  const plazaCobble = createCobbleRoadTexture(6, 6);
  const plazaDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(16.8, 17.4, 0.1, 48),
    new THREE.MeshStandardMaterial({ map: plazaCobble, roughness: 0.88 })
  );
  plazaDisk.position.set(0, 0.02, 0);
  plazaDisk.receiveShadow = true;
  scene.add(plazaDisk);

  const plazaTrim = new THREE.Mesh(
    new THREE.RingGeometry(16.6, 17.4, 48),
    new THREE.MeshStandardMaterial({ color: 0xd5ef86, roughness: 0.55, side: THREE.DoubleSide })
  );
  plazaTrim.rotation.x = -Math.PI / 2;
  plazaTrim.position.set(0, 0.075, 0);
  scene.add(plazaTrim);

  // Journey 1 (North): Moh Square -> Race Start -> Arched River Bridge -> Schoolama Campus
  const roadNorth = ctx.buildCurvedRoad([[0, -14], [9, -24], [0, -36], [-8, -48], [0, -64]], 7.4, 48);
  // Journey 2 (North-East): Moh Square -> Single Clean Arched River Bridge -> Straight Clear Line to Feedback Engine Lab!
  const roadNE = ctx.buildCurvedRoad([[12, -10], [22, -13], [35, -23], [49, -34], [62, -44]], 7.2, 48);
  // Journey 3 (East): Moh Square -> Windmill Ridge Curve -> Moh Studios Town
  const roadEast = ctx.buildCurvedRoad([[14, 4], [30, 14], [46, 4], [60, 18], [72, 22]], 7.2, 48);
  // Journey 4 (South-East): Moh Square -> Lucky Duck Pond Glade -> BMO Reserve District
  const roadSE = ctx.buildCurvedRoad([[8, 14], [22, 28], [16, 46], [30, 58], [40, 68]], 7.0, 48);
  // Journey 5 (West): Moh Square -> Whispering Campfire Curve -> Near Studio Lot
  const roadWest = ctx.buildCurvedRoad([[-14, 2], [-28, 14], [-42, 0], [-56, 12], [-66, 8]], 7.2, 48);

  // Scenic Perimeter Backroads linking adjacent cities into a grand continuous loop!
  const loopNNE = ctx.buildCurvedRoad([[18, -76], [42, -74], [60, -58]], 5.6, 32);
  const loopESE = ctx.buildCurvedRoad([[74, 38], [68, 56], [52, 68]], 5.6, 32);
  const loopNW = ctx.buildCurvedRoad([[-18, -68], [-48, -50], [-68, -16]], 5.4, 36);

  // 4. ARCHED COBBLESTONE RIVER BRIDGES (Aligned DEAD-CENTER on each river crossing!)
  // Main Bridge to Schoolama (x=0, z=-36) -> EASTER EGG #7!
  ctx.buildArchedBridge({ x: 0, z: -36, rotY: -0.25, width: 8.8, length: 18.6, archHeight: 0.9 });
  ctx.easterObjects.bridgeZone = { x: 0, z: -36, r: 5.5 };
  // Eastern Bridge to Feedback Engine Lab — dead-center at t=0.365 on roadNE!
  const neBridgeP = roadNE.curve.getPointAt(0.365);
  const neBridgeTan = roadNE.curve.getTangentAt(0.365).normalize();
  ctx.buildArchedBridge({
    x: neBridgeP.x,
    z: neBridgeP.z,
    rotY: Math.atan2(neBridgeTan.x, neBridgeTan.z),
    width: 8.6,
    length: 19.0,
    archHeight: 0.88,
  });

  // 4B. ICONIC 3D ISLAND CIRCUIT RACE START ARCH (Placed directly along North Highway right outside Moh Square!)
  {
    const rp = roadNorth.curve.getPointAt(0.16);
    const rt = roadNorth.curve.getTangentAt(0.16).normalize();
    ctx.buildRaceStartArch({ x: rp.x, z: rp.z, rotY: Math.atan2(rt.x, rt.z) });
  }

  // 5. TIMBER & STONE HIGHWAY ENTRANCE GANTRIES — MATHEMATICALLY CENTERED ON EACH ROAD CURVE!
  // Cleanly before each city plaza so teleports & entrances stay 100% open!
  const gantryConfigs = [
    { road: roadNorth, t: 0.72, cityName: 'Schoolama Campus', subtitle: 'Next.js · Prisma · PostgreSQL', accent: '#e07a5f' },
    { road: roadNE, t: 0.74, cityName: 'Feedback Engine Lab', subtitle: 'RAG · Groq LLaMA 3 · Piston', accent: '#38bdf8' },
    { road: roadEast, t: 0.76, cityName: 'Moh Studios Town', subtitle: 'Web Design · Motion · Showcases', accent: '#a3e635' },
    { road: roadSE, t: 0.76, cityName: 'BMO Reserve', subtitle: 'Socket.io · Dexie Offline · YNAB', accent: '#f4c150' },
    { road: roadWest, t: 0.76, cityName: 'Near Studio Lot', subtitle: 'Native Java Android Teleprompter', accent: '#f59e0b' },
  ];
  const gantrySpots = [];
  gantryConfigs.forEach(({ road, t, cityName, subtitle, accent }) => {
    const p = road.curve.getPointAt(t);
    const tan = road.curve.getTangentAt(t).normalize();
    ctx.addHighwayGantry({ x: p.x, z: p.z, rotY: Math.atan2(tan.x, tan.z), cityName, subtitle, accent });
    gantrySpots.push({ x: p.x, z: p.z, r: 12.0 });
  });

  // Painted Welcome Plaque on Moh Square South Apron
  ctx.addGroundLabel('MASTERMOH0 WORLD', 'DRIVE THE WINDING ROADS · 16 ACHIEVEMENTS', 0, 21.5, 0, 1.05);

  // 6. MOH SQUARE CENTERPIECE: Carved Stone & Timber Compass Spire + Developer HQ Cottage!
  const hubMonument = new THREE.Group();
  hubMonument.position.set(11.5, 0, -9.5);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.1, 1.1, 8), mat.stone);
  plinth.position.y = 0.55;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  const spire = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.8, 1.5), mat.paper);
  spire.position.y = 3.2;
  spire.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.2, 4), mat.shingleEmerald);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 6.7;
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.16, 10, 28), mat.lime);
  ring1.position.y = 4.6;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.12, 10, 24), mat.cyanGlow);
  ring2.position.y = 4.6;
  hubMonument.add(plinth, spire, cap, ring1, ring2);
  addContactShadow(hubMonument, 9.2, 9.2, 0.06, 0.65);
  scene.add(hubMonument);
  ctx.addCircleCollider(11.5, -9.5, 3.6);
  ctx.animatedUpdates.push((elapsed) => {
    ring1.rotation.x = elapsed * 0.8;
    ring1.rotation.y = elapsed * 0.55;
    ring2.rotation.y = -elapsed * 1.1;
    ring2.rotation.z = elapsed * 0.7;
  });

  // Cozy Minecraft-Dungeons Developer HQ Cottage at Moh Square (-17, 1)
  ctx.buildDungeonsBuilding({
    x: -18,
    z: -1,
    rotY: Math.PI * 0.36,
    w: 7.4,
    h: 4.2,
    d: 5.4,
    wallMat: mat.paper,
    roofMat: mat.shingleEmerald,
    windowMat: mat.warmWindow,
    cols: 2,
    rows: 1,
    hasChimney: true,
    hasAwning: true,
    awningMat: mat.forest,
  });

  // ============================================================
  // ROADSIDE JOURNEY LANDMARKS & BETWEEN-CITY EASTER EGGS!
  // ============================================================

  // EASTER EGG #1 (Moh Square): 10-Pin Bowling Alley & Timber Ramp
  ctx.addRamp({ x: -12, z: 24, width: 5.0, length: 6.8, height: 1.65, rotY: Math.PI, color: 0xd5ef86, tag: 'hub-ramp' });
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col <= row; col++) {
      ctx.addBowlingPin(-20 - row * 1.35, 25 + (col - row / 2) * 1.35);
    }
  }

  // EASTER EGG #8 (East Journey Road): WINDMILL RIDGE & SMASHABLE HAY BALES!
  const windmill = new THREE.Group();
  windmill.position.set(44, 0, -4);
  windmill.rotation.y = -0.3;
  const wmBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 8.6, 8), mat.stone);
  wmBase.position.y = 4.3;
  wmBase.castShadow = true;
  const wmCap = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2.8, 8), mat.shingleTerra);
  wmCap.position.y = 10.0;
  wmCap.castShadow = true;
  const wmDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.3), mat.darkOak);
  wmDoor.position.set(0, 1.1, 3.4);
  const wmWin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.2), mat.warmWindow);
  wmWin.position.set(0, 5.4, 2.95);

  const sailHub = new THREE.Group();
  sailHub.position.set(0, 7.6, 2.9);
  const hubPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 10), mat.darkOak);
  hubPeg.rotation.x = Math.PI / 2;
  sailHub.add(hubPeg);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.6, 0.18), mat.darkOak);
    spar.position.y = 2.8;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 4.4, 0.08), mat.paper);
    cloth.position.set(0.55, 3.1, 0.06);
    cloth.castShadow = true;
    blade.add(spar, cloth);
    sailHub.add(blade);
  }
  windmill.add(wmBase, wmCap, wmDoor, wmWin, sailHub);
  addContactShadow(windmill, 9.5, 9.5, 0.06, 0.65);
  scene.add(windmill);
  ctx.addCircleCollider(44, -4, 3.5);
  ctx.animatedUpdates.push((_, dt) => {
    sailHub.rotation.z -= dt * 0.95;
  });

  // 6 Golden Hay Bales stacked right by the Windmill Road Curve!
  [
    [40, 0.72, 2.2], [41.6, 0.72, 2.2], [43.2, 0.72, 2.2],
    [40.8, 2.15, 2.2], [42.4, 2.15, 2.2], [41.6, 3.58, 2.2],
  ].forEach(([hx, hy, hz]) => ctx.addKnockableBlock(hx, hy, hz, 0xffffff, 'hay', true));

  // EASTER EGG #9 (South-East Glade): LUCKY GOLDEN RELIC DUCK FLOATING ON DEEP CARVED POND!
  const pondX = 28;
  const pondZ = 37;

  // Cute Minecraft-Dungeons Blocky Golden Crowned Duck floating right on the water surface!
  const duck = new THREE.Group();
  duck.position.set(pondX, ctx.WATER_Y + 0.04, pondZ);
  const goldDuckMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.45 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 2.5), goldDuckMat);
  dBody.position.y = 0.72;
  dBody.castShadow = true;
  const dHead = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 1.3), goldDuckMat);
  dHead.position.set(0, 1.9, 0.85);
  dHead.castShadow = true;
  const dBeak = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.72), beakMat);
  dBeak.position.set(0, 1.65, 1.75);
  const dCrown = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.75), mat.lime);
  dCrown.position.set(0, 2.7, 0.85);
  const dEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), mat.forest);
  dEyeL.position.set(-0.55, 2.05, 1.45);
  const dEyeR = dEyeL.clone();
  dEyeR.position.x = 0.55;
  duck.add(dBody, dHead, dBeak, dCrown, dEyeL, dEyeR);
  scene.add(duck);
  ctx.easterObjects.luckyDuck = { group: duck, x: pondX, z: pondZ, jumpPhase: 0 };
  ctx.animatedUpdates.push((elapsed, dt) => {
    const ld = ctx.easterObjects.luckyDuck;
    const baseDuckY = ctx.WATER_Y + 0.04;
    if (ld.jumpPhase > 0) {
      ld.jumpPhase = Math.max(0, ld.jumpPhase - dt * 1.4);
      duck.position.y = baseDuckY + Math.sin(ld.jumpPhase * Math.PI) * 3.2;
      duck.rotation.y += dt * 10;
    } else {
      duck.position.y = baseDuckY + Math.sin(elapsed * 2.4) * 0.12;
      duck.rotation.y = Math.sin(elapsed * 0.7) * 0.6;
    }
  });

  // EASTER EGG #10 (West Journey Road): WHISPERING CAMPFIRE CLEARING!
  const campX = -34;
  const campZ = 18;
  const campGroup = new THREE.Group();
  campGroup.position.set(campX, 0, campZ);
  // Ring of mossy campfire stones + crossed logs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.7), mat.stone);
    st.position.set(Math.cos(a) * 1.5, 0.22, Math.sin(a) * 1.5);
    st.rotation.y = a;
    st.castShadow = true;
    campGroup.add(st);
  }
  const log1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.42), mat.darkOak);
  log1.position.y = 0.24;
  log1.rotation.y = 0.6;
  const log2 = log1.clone();
  log2.rotation.y = -0.6;
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xff7b29 });
  const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const flame1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.85), fireMat);
  flame1.position.y = 0.9;
  const flame2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.0, 0.52), flameInnerMat);
  flame2.position.y = 1.05;
  const campLight = new THREE.PointLight(0xff8c3b, 9, 22, 1.4);
  campLight.position.y = 2.2;
  // Rustic timber bench beside campfire
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 0.9), mat.oak);
  bench.position.set(0, 0.42, 3.3);
  bench.castShadow = true;
  campGroup.add(log1, log2, flame1, flame2, campLight, bench);
  scene.add(campGroup);
  ctx.easterObjects.campfire = { x: campX, z: campZ, r: 6.2 };
  ctx.animatedUpdates.push((elapsed) => {
    const f = 0.85 + Math.sin(elapsed * 16) * 0.2;
    flame1.scale.set(1, f, 1);
    flame2.scale.set(1, 0.85 + Math.cos(elapsed * 21) * 0.22, 1);
    campLight.intensity = 6 + Math.sin(elapsed * 13) * 2.5 + sky.skyState.nightFactor * 8;
  });

  // Glowing Cyan Crystal Outcrops safely set well back on scenic grass flanks (>= 10m clear of Feedback road!)
  [
    [22, -36], [32, -41], [48, -19], [56, -24],
  ].forEach(([cx, cz]) => {
    const cGrp = new THREE.Group();
    cGrp.position.set(cx, 0, cz);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), mat.slateDark);
    rock.position.y = 0.85;
    rock.castShadow = true;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.52, 2.7, 5), mat.cyanGlow);
    shard.position.set(0.2, 2.0, 0);
    shard.rotation.z = 0.22;
    cGrp.add(rock, shard);
    scene.add(cGrp);
    ctx.addCircleCollider(cx, cz, 1.3);
  });

  // 7. MINECRAFT DUNGEONS MULTI-TIERED BLOCKY-LEAFY TREES (~130 instanced trees — GUARANTEED OFF ALL ROADS & ENTRANCES!)
  const treePositions = [];
  const clearCircles = [
    { x: 0, z: 0, r: 24 },
    { x: 0, z: -76, r: 30 },     // Schoolama Campus + wide entrance quad!
    { x: 74, z: -48, r: 29 },    // Feedback Engine Lab
    { x: 82, z: 22, r: 29 },     // Moh Studios Town
    { x: 44, z: 74, r: 28 },     // BMO Reserve District
    { x: -76, z: 8, r: 29 },     // Near Studio Lot
    { x: -17, z: 25, r: 12 },    // Bowling alley
    { x: 43, z: -2, r: 11 },     // Windmill
    { x: 28, z: 37, r: 12 },     // Duck pond basin
    { x: -34, z: 18, r: 10 },    // Campfire
    { x: 0, z: -36, r: 13 },     // Main River Bridge approaches
    { x: neBridgeP.x, z: neBridgeP.z, r: 14 }, // Eastern Feedback Bridge approaches!
    ...gantrySpots,
    ...LANDMARKS.map((lm) => ({ x: lm.x, z: lm.z, r: lm.radius + 3.5 })),
  ];

  // Helper: exact minimum distance to ANY curved road centerline!
  const minDistToAnyRoad = (tx, tz) => {
    let minD = Infinity;
    for (const path of ctx.roadPaths) {
      for (let i = 0; i < path.length; i++) {
        const d = Math.hypot(tx - path[i][0], tz - path[i][1]);
        if (d < minD) minD = d;
      }
    }
    return minD;
  };

  // Strict road, river, bridge, gantry & city entrance exclusion so NO tree EVER blocks driving!
  const nearAnyRoad = (tx, tz) => {
    if (Math.hypot(tx, tz) > 108) return true;
    if (ctx.getTerrainHeight(tx, tz) < -0.02) return true;
    if (ctx.getRiverDistance(tx, tz) < 9.2) return true;
    if (minDistToAnyRoad(tx, tz) < 9.4) return true;
    return false;
  };

  let seed = 109;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let attempt = 0; attempt < 650 && treePositions.length < 135; attempt++) {
    const tx = (rand() - 0.5) * 234;
    const tz = (rand() - 0.5) * 234;
    let blocked = nearAnyRoad(tx, tz);
    if (!blocked) {
      for (const cz of clearCircles) {
        if (Math.hypot(tx - cz.x, tz - cz.z) < cz.r) {
          blocked = true;
          break;
        }
      }
    }
    if (!blocked) {
      treePositions.push({ x: tx, z: tz, s: 0.85 + rand() * 0.62, rot: rand() * Math.PI * 2 });
    }
  }

  // Stylized Minecraft Dungeons Blocky-Tiered Leaf Canopies with Painterly Foliage Texture!
  const trunkGeo = new THREE.BoxGeometry(0.62, 2.7, 0.62);
  trunkGeo.translate(0, 1.35, 0);
  const foliageTex = createFoliageTexture('#387a49', '#5ca15e', '#245735');
  const canopyBaseGeo = new THREE.BoxGeometry(3.2, 1.75, 3.2);
  canopyBaseGeo.translate(0, 3.15, 0);
  const canopyTopGeo = new THREE.BoxGeometry(2.1, 1.45, 2.1);
  canopyTopGeo.translate(0, 4.55, 0);

  const leafMat = new THREE.MeshStandardMaterial({ map: foliageTex, roughness: 0.86 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, mat.darkOak, treePositions.length);
  const crownLowInst = new THREE.InstancedMesh(canopyBaseGeo, leafMat, treePositions.length);
  const crownTopInst = new THREE.InstancedMesh(canopyTopGeo, leafMat, treePositions.length);
  trunkInst.castShadow = true;
  crownLowInst.castShadow = true;
  crownTopInst.castShadow = true;
  crownLowInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  treePositions.forEach((t, idx) => {
    dummy.position.set(t.x, 0, t.z);
    dummy.rotation.set(0, t.rot, 0);
    dummy.scale.setScalar(t.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownLowInst.setMatrixAt(idx, dummy.matrix);
    crownTopInst.setMatrixAt(idx, dummy.matrix);
    // Dreamy Minecraft Dungeons + Blossom palette: emerald, moss, cherry-blossom pink, coral-red & golden amber!
    const palette = [0xffffff, 0xd9f2b4, 0xffffff, 0xf9a8d4, 0xffffff, 0xf08c6c, 0xd9f2b4, 0xf6c453, 0xffffff];
    const tint = palette[idx % palette.length];
    cColor.setHex(tint);
    crownLowInst.setColorAt(idx, cColor);
    crownTopInst.setColorAt(idx, cColor);
    // Tight tree-trunk circle collider ONLY (matches the visual wood trunk, not the overhead leaves!)
    ctx.addCircleCollider(t.x, t.z, 0.36 * t.s);
  });
  scene.add(trunkInst, crownLowInst, crownTopInst);

  // 8. WROUGHT-IRON HANGING STREET LANTERNS — AUTOMATICALLY PLACED ON GRASS VERGES OUTSIDE ALL ROADS!
  const lampCoords = [];
  [roadNorth, roadNE, roadEast, roadSE, roadWest, loopNNE, loopESE, loopNW].forEach((rd, rIdx) => {
    const samples = rIdx < 5 ? [0.28, 0.55, 0.72] : [0.35, 0.65];
    samples.forEach((t, sIdx) => {
      const p = rd.curve.getPointAt(t);
      const tan = rd.curve.getTangentAt(t).normalize();
      const side = (rIdx + sIdx) % 2 === 0 ? 1 : -1;
      const lx = p.x + -tan.z * 5.8 * side;
      const lz = p.z + tan.x * 5.8 * side;
      if (ctx.getTerrainHeight(lx, lz) >= -0.01 && minDistToAnyRoad(lx, lz) >= 5.1) {
        lampCoords.push([lx, lz]);
      }
    });
  });
  // Add warm plaza perimeter lamps safely outside Moh Square & city rings
  [
    [-16, -9], [16, 10], [-18, -70], [18, -70],
    [86, -56], [84, -36], [88, 14], [88, 30],
    [56, 78], [32, 82], [-84, -2], [-84, 18],
  ].forEach(([lx, lz]) => {
    if (ctx.getTerrainHeight(lx, lz) >= -0.01 && minDistToAnyRoad(lx, lz) >= 4.9) {
      lampCoords.push([lx, lz]);
    }
  });

  const poleGeo = new THREE.BoxGeometry(0.24, 5.2, 0.24);
  poleGeo.translate(0, 2.6, 0);
  const poleInst = new THREE.InstancedMesh(poleGeo, mat.darkOak, lampCoords.length);
  poleInst.castShadow = true;

  const bulbGeo = new THREE.BoxGeometry(0.54, 0.64, 0.54);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xffcf6b,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCoords.length);

  const poolGeo = new THREE.PlaneGeometry(7.8, 7.8);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    color: 0xffd273,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const poolInst = new THREE.InstancedMesh(poolGeo, poolMat, lampCoords.length);

  lampCoords.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 5.3, lz);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 0.085, lz);
    dummy.updateMatrix();
    poolInst.setMatrixAt(i, dummy.matrix);
  });
  sky.registerStreetLamp(bulbMat, poolMat);
  scene.add(poleInst, bulbInst, poolInst);

  // 9. MAGICAL GLOWING NIGHTTIME FIREFLIES drifting over meadows & river!
  const ffCount = 120;
  const ffPos = new Float32Array(ffCount * 3);
  const ffBase = [];
  for (let i = 0; i < ffCount; i++) {
    const fx = (rand() - 0.5) * 210;
    const fy = 1.2 + rand() * 3.8;
    const fz = (rand() - 0.5) * 210;
    ffPos[i * 3] = fx;
    ffPos[i * 3 + 1] = fy;
    ffPos[i * 3 + 2] = fz;
    ffBase.push({ fx, fy, fz, phase: rand() * Math.PI * 2 });
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xe6ff99,
    size: 0.72,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  scene.add(fireflies);

  ctx.animatedUpdates.push((elapsed, _dt, nightFactor) => {
    ffMat.opacity = Math.max(0, (nightFactor - 0.2) * 1.15);
    if (ffMat.opacity > 0.02) {
      const arr = ffGeo.attributes.position.array;
      for (let i = 0; i < ffCount; i++) {
        const b = ffBase[i];
        arr[i * 3] = b.fx + Math.sin(elapsed * 0.9 + b.phase) * 1.6;
        arr[i * 3 + 1] = b.fy + Math.sin(elapsed * 1.7 + b.phase) * 0.75;
        arr[i * 3 + 2] = b.fz + Math.cos(elapsed * 0.8 + b.phase) * 1.6;
      }
      ffGeo.attributes.position.needsUpdate = true;
    }
  });

  // 10. Glowing Landmark Pads + City Outer Trim Rings
  LANDMARKS.forEach((lm) => ctx.addLandmarkPad(lm));
  CITIES.forEach((c) => {
    if (c.id === 'hub') return;
    const disk = new THREE.Mesh(
      new THREE.RingGeometry(20.5, 21.3, 48),
      new THREE.MeshBasicMaterial({ color: c.color, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    disk.rotation.x = -Math.PI / 2;
    disk.position.set(c.x, 0.06, c.z);
    scene.add(disk);
  });
}
