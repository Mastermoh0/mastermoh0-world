import * as THREE from 'three';
import {
  addContactShadow,
  createSignTexture,
  createGantryTexture,
  createGroundLabelTexture,
  createStoneBrickTexture,
  createRoofShingleTexture,
  createTimberPlankTexture,
  createCobbleRoadTexture,
  createSolarCellTexture,
  createHayTexture,
} from '../textures.js';

// ============================================================
// MINECRAFT DUNGEONS–INSPIRED ARCHITECTURAL BUILDER HELPERS
// Winding spline cobblestone roads, arched bridges, pitched-roof
// timber-and-stone cottages/halls, flower boxes, chimneys & props
// ============================================================

export function createWorldContext(scene, sky) {
  const staticColliders = [];
  const ramps = [];
  const bridges = [];
  const dynamicProps = [];
  const padRings = [];
  const animatedUpdates = [];
  const roadPaths = []; // Stored for accurate winding roads on the Mini-Map!
  const whisperBeacons = [];
  const circuitGates = [];
  const specialPads = { raceStart: null, whisperShrine: null };
  const WATER_Y = -0.22;

  // Shared Meandering River Spline & Water Depth Field (used by Terrain, Fish, Bridges & Sinking SUV Physics!)
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-126, 0, -40),
    new THREE.Vector3(-58, 0, -34),
    new THREE.Vector3(-18, 0, -36),
    new THREE.Vector3(14, 0, -34),
    new THREE.Vector3(42, 0, -14),
    new THREE.Vector3(124, 0, -10),
  ]);
  const riverLookupPts = riverCurve.getPoints(96);

  function getRiverDistance(x, z) {
    let minD2 = Infinity;
    for (let i = 0; i < riverLookupPts.length; i++) {
      const p = riverLookupPts[i];
      const dx = x - p.x;
      const dz = z - p.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD2) minD2 = d2;
    }
    return Math.sqrt(minD2);
  }

  // Exact Continuous Terrain Elevation (0 on dry island, negative carved depths in river, pond & ocean!)
  function getTerrainHeight(x, z) {
    let h = 0;

    // 1. Island coastline & deep ocean surround (dry meadow <= 115, sandy beach 115..128, deep ocean > 128)
    const r = Math.hypot(x, z);
    if (r > 115) {
      const tBeach = THREE.MathUtils.smoothstep(r, 115, 134);
      h = Math.min(h, -3.6 * tBeach);
    }

    // 2. Carved Meandering River Channel (bank width ~6.5, deep riverbed -2.4m)
    if (z > -54 && z < 8) {
      const dRiver = getRiverDistance(x, z);
      if (dRiver < 6.8) {
        const tRiv = 1 - THREE.MathUtils.smoothstep(dRiver, 2.8, 6.8);
        h = Math.min(h, -2.45 * tRiv);
      }
    }

    // 3. Carved Lucky Golden Duck Pond Basin (x=28, z=37, deep pond floor -2.25m)
    const dPond = Math.hypot(x - 28, z - 37);
    if (dPond < 8.6) {
      const tPond = 1 - THREE.MathUtils.smoothstep(dPond, 4.4, 8.6);
      h = Math.min(h, -2.25 * tPond);
    }

    return h;
  }

  function getBridgeHeightAt(x, z) {
    let best = -Infinity;
    for (const b of bridges) {
      const dx = x - b.x;
      const dz = z - b.z;
      const cos = Math.cos(b.rotY);
      const sin = Math.sin(b.rotY);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= b.width * 0.5 && Math.abs(lz) <= b.length * 0.54) {
        const u = THREE.MathUtils.clamp((lz + b.length * 0.5) / b.length, 0, 1);
        const arch = Math.sin(u * Math.PI) * b.archHeight + 0.14;
        if (arch > best) best = arch;
      }
    }
    return best;
  }

  const easterObjects = {
    bowlingPins: [],
    soccerBall: null,
    soccerGoal: null,
    boostGates: [],
    mohBlocks: [],
    bmoCoins: [],
    hayBales: [],
    campfire: null,
    bridgeZone: null,
    luckyDuck: null,
  };

  // Rich Hand-Painted Material Library
  const stoneTex = createStoneBrickTexture(['#cbbba3', '#bfa991', '#d6c6ae', '#b29d85'], '#766756', true, 2, 2);
  const terraWallTex = createStoneBrickTexture(['#cf7859', '#c16a4c', '#da8667', '#b55e42'], '#7c4533', false, 2, 2);
  const plasterTex = createStoneBrickTexture(['#efe8d8', '#e6decb', '#f5f0e2', '#ddd4bf'], '#c5bba4', false, 2, 2);
  const slateWallTex = createStoneBrickTexture(['#263447', '#1f2b3b', '#2e3e54', '#1a2433'], '#111824', false, 2, 2);
  const marbleTex = createStoneBrickTexture(['#e5ece6', '#d8e3db', '#eff5f0', '#cddad0'], '#9ab0a2', false, 2, 2);

  const oakTex = createTimberPlankTexture('#9a6a42', '#6f4828', '#b48155', 2, 2);
  const darkOakTex = createTimberPlankTexture('#5c3e26', '#3d2716', '#724f32', 2, 2);

  const shingleTerraTex = createRoofShingleTexture('#c2553a', '#a5432c', '#df765a', 3, 2);
  const shingleEmeraldTex = createRoofShingleTexture('#1f5e48', '#154635', '#348165', 3, 2);
  const shingleSlateTex = createRoofShingleTexture('#33475e', '#263649', '#4c6582', 3, 2);
  const shingleAmberTex = createRoofShingleTexture('#d48422', '#b36b17', '#eda446', 3, 2);

  const mat = {
    forest: new THREE.MeshStandardMaterial({ color: 0x0f241d, roughness: 0.5, metalness: 0.12 }),
    forestMid: new THREE.MeshStandardMaterial({ color: 0x1b3d31, roughness: 0.54 }),
    lime: new THREE.MeshStandardMaterial({ color: 0xd5ef86, roughness: 0.35, metalness: 0.08 }),
    paper: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.78 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.86 }),
    terracotta: new THREE.MeshStandardMaterial({ map: terraWallTex, roughness: 0.8 }),
    slateDark: new THREE.MeshStandardMaterial({ map: slateWallTex, roughness: 0.58, metalness: 0.22 }),
    marble: new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.62, metalness: 0.08 }),
    oak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.82 }),
    darkOak: new THREE.MeshStandardMaterial({ map: darkOakTex, roughness: 0.85 }),
    shingleTerra: new THREE.MeshStandardMaterial({ map: shingleTerraTex, roughness: 0.76 }),
    shingleEmerald: new THREE.MeshStandardMaterial({ map: shingleEmeraldTex, roughness: 0.72 }),
    shingleSlate: new THREE.MeshStandardMaterial({ map: shingleSlateTex, roughness: 0.72 }),
    shingleAmber: new THREE.MeshStandardMaterial({ map: shingleAmberTex, roughness: 0.72 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.74 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.24, metalness: 0.8 }),
    emerald: new THREE.MeshStandardMaterial({ color: 0x1f6e53, roughness: 0.44, metalness: 0.16 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }),
    solarCell: new THREE.MeshStandardMaterial({ map: createSolarCellTexture(), roughness: 0.22, metalness: 0.55 }),
    hay: new THREE.MeshStandardMaterial({ map: createHayTexture(), roughness: 0.92 }),
    cobbleRoad: new THREE.MeshStandardMaterial({ map: createCobbleRoadTexture(2, 16), roughness: 0.88 }),
  };

  // Night-Lit Window & Magic-Glow Materials (automatically glow at dusk & night!)
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0x4b5c69,
    emissive: 0xffd275,
    emissiveIntensity: 0,
    roughness: 0.18,
    metalness: 0.45,
  });
  const cyanWindowMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a4c,
    emissive: 0x38bdf8,
    emissiveIntensity: 0,
    roughness: 0.16,
    metalness: 0.55,
  });
  const limeWindowMat = new THREE.MeshStandardMaterial({
    color: 0x264236,
    emissive: 0xd5ef86,
    emissiveIntensity: 0,
    roughness: 0.2,
    metalness: 0.45,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });

  sky.registerNightWindow(warmWindowMat, 2.45);
  sky.registerNightWindow(cyanWindowMat, 2.65);
  sky.registerNightWindow(limeWindowMat, 2.05);
  sky.registerNightGlow(cyanGlowMat, 0.6, 2.35);

  mat.warmWindow = warmWindowMat;
  mat.cyanWindow = cyanWindowMat;
  mat.limeWindow = limeWindowMat;
  mat.cyanGlow = cyanGlowMat;

  // Tight, Exact Oriented Bounding Box (OBB) & Circle Colliders — ZERO invisible diagonal walls!
  function addOBBCollider(x, z, hx, hz, rotY = 0) {
    staticColliders.push({ type: 'obb', x, z, hx, hz, rotY });
  }

  function addCircleCollider(x, z, r) {
    staticColliders.push({ type: 'circle', x, z, r });
  }

  function addCollider(x, z, rx, rz, rotY = 0) {
    staticColliders.push({ type: 'obb', x, z, hx: rx, hz: rz, rotY });
  }

  // ============================================================
  // CURVED WHIMSICAL COBBLESTONE ROAD BUILDER (CatmullRomCurve3!)
  // Automatically respects carved river basins so roads meet bridges cleanly!
  // ============================================================
  function buildCurvedRoad(controlPts, width = 7.2, segments = 48) {
    const vecs = controlPts.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(vecs);
    const pts = curve.getPoints(segments);
    roadPaths.push(pts.map((p) => [p.x, p.z]));

    const positions = [];
    const uvs = [];
    const indices = [];
    let totalLen = 0;

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) totalLen += p.distanceTo(pts[i - 1]);
      const tangent = curve.getTangent(i / segments).normalize();
      const right = new THREE.Vector3(-tangent.z, 0, tangent.x);

      const leftPt = p.clone().addScaledVector(right, -width * 0.5);
      const rightPt = p.clone().addScaledVector(right, width * 0.5);

      const yL = getTerrainHeight(leftPt.x, leftPt.z) + 0.042;
      const yR = getTerrainHeight(rightPt.x, rightPt.z) + 0.042;

      positions.push(leftPt.x, yL, leftPt.z);
      positions.push(rightPt.x, yR, rightPt.z);

      const vCoord = totalLen / 7.5;
      uvs.push(0, vCoord, 1, vCoord);

      if (i < pts.length - 1) {
        // Skip ribbon segment strictly over deep water so arched bridges span cleanly over open river!
        const midX = (p.x + pts[i + 1].x) * 0.5;
        const midZ = (p.z + pts[i + 1].z) * 0.5;
        if (getTerrainHeight(midX, midZ) > -0.45) {
          const base = i * 2;
          indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const tex = createCobbleRoadTexture(1, 1);
    const roadMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 })
    );
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    return { curve, pts };
  }

  // ============================================================
  // MINECRAFT DUNGEONS HANDCRAFTED BUILDING BUILDER
  // Stepped stone foundation, timber corner beams, pitched gabled
  // shingle roof with overhanging rafters, framed windows, flower
  // boxes, front doorway & optional chimney!
  // ============================================================
  function buildDungeonsBuilding({
    x,
    z,
    rotY = 0,
    w = 8.4,
    h = 4.6,
    d = 6.2,
    wallMat = mat.paper,
    roofMat = mat.shingleTerra,
    windowMat = mat.warmWindow,
    cols = 3,
    rows = 1,
    hasChimney = true,
    hasAwning = false,
    awningMat = mat.forest,
    roofHeight = 2.6,
    collide = true,
  }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // 1. Carved Stone Foundation Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, 0.72, d + 0.65), mat.stone);
    plinth.position.y = 0.36;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // 2. Main Textured Masonry / Plaster Walls
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = 0.72 + h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // 3. Heavy Timber Corner Buttress Posts & Horizontal Eave Beams
    const postGeo = new THREE.BoxGeometry(0.42, h + 0.2, 0.42);
    [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [-w / 2, d / 2],
      [w / 2, d / 2],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, mat.darkOak);
      post.position.set(px, 0.72 + h * 0.5, pz);
      post.castShadow = true;
      g.add(post);
    });

    const eaveF = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.3, 0.3), mat.darkOak);
    eaveF.position.set(0, 0.72 + h, d / 2 + 0.08);
    const eaveB = eaveF.clone();
    eaveB.position.z = -d / 2 - 0.08;
    g.add(eaveF, eaveB);

    // 4. Pitched Overhanging Gabled Shingle Roof!
    const roofOverX = w + 1.3;
    const roofOverD = d + 1.2;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-roofOverD / 2, 0);
    gableShape.lineTo(0, roofHeight);
    gableShape.lineTo(roofOverD / 2, 0);
    gableShape.closePath();

    // Inner gable wall triangles
    const gableInner = new THREE.Shape();
    gableInner.moveTo(-d / 2, 0);
    gableInner.lineTo(0, roofHeight - 0.15);
    gableInner.lineTo(d / 2, 0);
    gableInner.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableInner, { depth: w, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2);
    gableGeo.translate(-w / 2, 0.72 + h, 0);
    const gableMesh = new THREE.Mesh(gableGeo, wallMat);
    gableMesh.castShadow = true;
    g.add(gableMesh);

    // Two pitched shingled roof slabs meeting at ridge beam
    const slopeLen = Math.hypot(roofOverD / 2, roofHeight);
    const slopeAngle = Math.atan2(roofHeight, roofOverD / 2);
    const slabGeo = new THREE.BoxGeometry(roofOverX, 0.34, slopeLen + 0.35);

    const roofFront = new THREE.Mesh(slabGeo, roofMat);
    roofFront.position.set(0, 0.72 + h + roofHeight * 0.5, roofOverD * 0.25);
    roofFront.rotation.x = slopeAngle;
    roofFront.castShadow = true;
    roofFront.receiveShadow = true;

    const roofBack = new THREE.Mesh(slabGeo, roofMat);
    roofBack.position.set(0, 0.72 + h + roofHeight * 0.5, -roofOverD * 0.25);
    roofBack.rotation.x = -slopeAngle;
    roofBack.castShadow = true;
    roofBack.receiveShadow = true;

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(roofOverX + 0.2, 0.38, 0.42), mat.darkOak);
    ridge.position.set(0, 0.72 + h + roofHeight + 0.05, 0);
    ridge.castShadow = true;
    g.add(roofFront, roofBack, ridge);

    // 5. Recessed Framed Windows + Timber Shutters + Flower Boxes!
    const winW = Math.min(1.15, (w - 1.6) / (cols * 1.45));
    const winH = Math.min(1.3, (h - 1.1) / (rows * 1.35));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = (c - (cols - 1) / 2) * ((w - 1.4) / Math.max(1, cols));
        const wy = 1.6 + (r + 0.5) * ((h - 1.1) / rows);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.24, winH + 0.24, 0.14), mat.darkOak);
        frame.position.set(wx, wy, d / 2 + 0.04);
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), windowMat);
        pane.position.set(wx, wy, d / 2 + 0.12);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.38, 0.16, 0.28), mat.stone);
        sill.position.set(wx, wy - winH / 2 - 0.1, d / 2 + 0.1);
        g.add(frame, pane, sill);
      }
    }

    // Arched Wooden Front Door & Carved Stone Steps
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.3, 0.18), mat.darkOak);
    doorFrame.position.set(0, 1.86, d / 2 + 0.04);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.05, 0.2), mat.oak);
    door.position.set(0, 1.75, d / 2 + 0.07);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 0.95), mat.stone);
    steps.position.set(0, 0.225, d / 2 + 0.65);
    g.add(doorFrame, door, steps);

    // Optional Front Awning
    if (hasAwning) {
      const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.22, 1.55), awningMat);
      awn.position.set(0, 3.25, d / 2 + 0.72);
      awn.rotation.x = 0.22;
      awn.castShadow = true;
      g.add(awn);
    }

    // Optional Cozy Stone Chimney!
    if (hasChimney) {
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, roofHeight + 1.4, 1.1), mat.stone);
      chim.position.set(w * 0.3, 0.72 + h + roofHeight * 0.65, -d * 0.2);
      chim.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.25, 1.35), mat.darkOak);
      cap.position.set(w * 0.3, 0.72 + h + roofHeight + 0.7, -d * 0.2);
      g.add(chim, cap);
    }

    addContactShadow(g, w + 3.2, d + 3.2, 0.06, 0.68);
    scene.add(g);

    if (collide) {
      // Exact tight Oriented Bounding Box matching the carved plinth footprint (zero invisible corner air!)
      addOBBCollider(x, z, w * 0.5 + 0.12, d * 0.5 + 0.12, rotY);
    }
    return g;
  }

  // ============================================================
  // ARCHED COBBLESTONE & TIMBER RIVER BRIDGE (Spans Deep Carved River!)
  // ============================================================
  function buildArchedBridge({ x, z, rotY = 0, width = 8.6, length = 18.0, archHeight = 0.85 }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // Arched Wooden Plank Deck Segments (smooth drivable curve over the river!)
    const segs = 12;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      const u0 = i / segs;
      const u1 = (i + 1) / segs;
      const um = (u0 + u1) * 0.5;
      const y0 = Math.sin(u0 * Math.PI) * archHeight + 0.14;
      const y1 = Math.sin(u1 * Math.PI) * archHeight + 0.14;
      const ym = (y0 + y1) * 0.5;
      const pitch = Math.atan2(y1 - y0, segLen);
      const zPos = (um - 0.5) * length;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, segLen + 0.14), mat.oak);
      plank.position.set(0, ym - 0.17, zPos);
      plank.rotation.x = -pitch;
      plank.receiveShadow = true;
      plank.castShadow = true;
      g.add(plank);
    }

    // Deep Stone Bridge Abutment Piers rooted firmly down into the sandy riverbed!
    [-length * 0.38, length * 0.38].forEach((pz) => {
      [-width * 0.38, width * 0.38].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.4, 1.8), mat.stone);
        pier.position.set(px, -1.25, pz);
        pier.castShadow = true;
        g.add(pier);
      });
    });

    // Side Parapet Rails + Warm Bridge Lanterns following the arch
    [-width / 2 + 0.28, width / 2 - 0.28].forEach((px) => {
      [-length * 0.46, -length * 0.16, length * 0.16, length * 0.46].forEach((pz) => {
        const u = (pz + length * 0.5) / length;
        const ay = Math.sin(u * Math.PI) * archHeight + 0.14;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.45, 0.62), mat.stone);
        post.position.set(px, ay + 0.62, pz);
        post.castShadow = true;
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.38), mat.warmWindow);
        lantern.position.set(px, ay + 1.55, pz);
        g.add(post, lantern);
      });

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, length * 0.94), mat.darkOak);
      rail.position.set(px, archHeight * 0.72 + 0.85, 0);
      rail.castShadow = true;
      g.add(rail);
    });

    scene.add(g);

    // Register drivable arched deck so SUV crosses dry & high above the deep river!
    bridges.push({ x, z, rotY, width, length, archHeight });

    // TWO Exact Rotated OBB Parapet Rails (center lane 100% unobstructed!)
    [-width / 2 + 0.28, width / 2 - 0.28].forEach((px) => {
      const wx = x + Math.cos(rotY) * px;
      const wz = z - Math.sin(rotY) * px;
      addOBBCollider(wx, wz, 0.28, length * 0.48, rotY);
    });
    return g;
  }

  // Signboard with Timber Post Framing (Never clips text!)
  function addSignboard({ x, z, rotY = 0, kicker, title, sub, accent = '#d5ef86', bg = '#152821', scale = 1 }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    const legGeo = new THREE.BoxGeometry(0.44, 2.2, 0.44);
    const l1 = new THREE.Mesh(legGeo, mat.darkOak);
    l1.position.set(-2.5, 1.1, 0);
    l1.castShadow = true;
    const l2 = new THREE.Mesh(legGeo, mat.darkOak);
    l2.position.set(2.5, 1.1, 0);
    l2.castShadow = true;
    g.add(l1, l2);

    const board = new THREE.Mesh(new THREE.BoxGeometry(6.7, 3.65, 0.38), mat.darkOak);
    board.position.set(0, 3.92, 0);
    board.castShadow = true;
    g.add(board);

    const screenTex = createSignTexture(kicker, title, sub, { bg, accent });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(6.28, 3.34), new THREE.MeshBasicMaterial({ map: screenTex }));
    front.position.set(0, 3.92, 0.21);
    g.add(front);

    addContactShadow(g, 7.2, 2.4, 0.05, 0.55);
    scene.add(g);

    // Tight rotated OBB matching the thin timber signboard footprint (no invisible air box!)
    addOBBCollider(x, z, 2.85 * scale, 0.32 * scale, rotY);
    return g;
  }

  // Timber & Stone Highway Entrance Gantry
  function addHighwayGantry({ x, z, rotY = 0, cityName, subtitle, accent = '#d5ef86' }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    [-6.2, 6.2].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.5), mat.stone);
      base.position.set(px, 0.9, 0);
      base.castShadow = true;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.82, 6.6, 0.82), mat.darkOak);
      post.position.set(px, 4.4, 0);
      post.castShadow = true;
      g.add(base, post);
      const wx = x + Math.cos(rotY) * px;
      const wz = z - Math.sin(rotY) * px;
      addCircleCollider(wx, wz, 0.72);
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.8, 2.7, 0.64), mat.darkOak);
    beam.position.set(0, 7.3, 0);
    beam.castShadow = true;
    const capRoof = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.45, 1.35), mat.shingleSlate);
    capRoof.position.set(0, 8.75, 0);
    capRoof.castShadow = true;
    g.add(beam, capRoof);

    const tex = createGantryTexture(cityName, subtitle, accent);
    const signMat = new THREE.MeshBasicMaterial({ map: tex });
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 2.28), signMat);
    f1.position.set(0, 7.3, 0.34);
    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 2.28), signMat);
    f2.rotation.y = Math.PI;
    f2.position.set(0, 7.3, -0.34);
    g.add(f1, f2);

    scene.add(g);
    return g;
  }

  function addGroundLabel(text, sub, x, z, rotY = 0, scale = 1, color = '#f6f3e8') {
    const tex = createGroundLabelTexture(text, sub, color);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(12.5 * scale, 3.1 * scale),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotY;
    mesh.position.set(x, 0.08, z);
    scene.add(mesh);
    return mesh;
  }

  function addLandmarkPad(landmark) {
    const g = new THREE.Group();
    g.position.set(landmark.x, 0.085, landmark.z);

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(landmark.radius * 0.62, 32),
      new THREE.MeshBasicMaterial({ color: landmark.color, transparent: true, opacity: 0.22, depthWrite: false })
    );
    fill.rotation.x = -Math.PI / 2;
    g.add(fill);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(landmark.radius * 0.56, landmark.radius * 0.68, 32),
      new THREE.MeshBasicMaterial({ color: landmark.color, side: THREE.DoubleSide, transparent: true, opacity: 0.94, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    g.add(ring);

    scene.add(g);
    padRings.push({ ring, fill, landmark });
  }

  function addRamp({ x, z, width = 5.4, length = 7.5, height = 2.0, rotY = 0, color = 0xd5ef86, tag = '' }) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, height);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    geo.translate(-length / 2, 0, -width / 2);
    geo.rotateY(-Math.PI / 2);

    const rampMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: oakTex, color, roughness: 0.6 })
    );
    rampMesh.position.set(x, 0.02, z);
    rampMesh.rotation.y = rotY;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    scene.add(rampMesh);

    ramps.push({ x, z, width, length, height, rotY, tag });
    return rampMesh;
  }

  function addBowlingPin(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 1.55, 12), mat.paper);
    body.position.y = 0.78;
    body.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.27, 0.22, 12), mat.terracotta);
    stripe.position.y = 1.2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mat.paper);
    head.position.y = 1.66;
    head.castShadow = true;
    g.add(body, stripe, head);
    scene.add(g);

    const prop = {
      mesh: g,
      kind: 'pin',
      homeX: x,
      homeY: 0,
      homeZ: z,
      vx: 0,
      vy: 0,
      vz: 0,
      vrx: 0,
      vrz: 0,
      radius: 0.48,
      knocked: false,
    };
    dynamicProps.push(prop);
    easterObjects.bowlingPins.push(prop);
    return prop;
  }

  function addKnockableBlock(x, y, z, colorHex, kind = 'mohBlock', useHay = false) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.4, 1.4),
      useHay ? mat.hay : new THREE.MeshStandardMaterial({ map: stoneTex, color: colorHex, roughness: 0.55 })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const prop = {
      mesh,
      kind,
      homeX: x,
      homeY: y,
      homeZ: z,
      vx: 0,
      vy: 0,
      vz: 0,
      vrx: 0,
      vrz: 0,
      radius: 0.85,
      isBox: true,
      knocked: false,
    };
    dynamicProps.push(prop);
    if (kind === 'mohBlock') easterObjects.mohBlocks.push(prop);
    if (kind === 'hay') easterObjects.hayBales.push(prop);
    return prop;
  }

  function addWindowGrid(parent, { cols, rows, width, height, yCenter, zPos, xPos = 0, rotY = 0, windowMat = warmWindowMat }) {
    const g = new THREE.Group();
    g.position.set(xPos, yCenter, zPos);
    g.rotation.y = rotY;
    const cellW = width / cols;
    const cellH = height / rows;
    const paneGeo = new THREE.PlaneGeometry(cellW * 0.62, cellH * 0.6);
    const frameGeo = new THREE.BoxGeometry(cellW * 0.72, cellH * 0.7, 0.08);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = (c - (cols - 1) / 2) * cellW;
        const py = (r - (rows - 1) / 2) * cellH;
        const f = new THREE.Mesh(frameGeo, mat.darkOak);
        f.position.set(px, py, -0.02);
        const p = new THREE.Mesh(paneGeo, windowMat);
        p.position.set(px, py, 0.03);
        g.add(f, p);
      }
    }
    parent.add(g);
  }

  // ============================================================
  // CHECKERED 3D ISLAND CIRCUIT START/FINISH ARCH + RACE PAD!
  // ============================================================
  function buildRaceStartArch({ x, z, rotY = 0 }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // Wide pillars safely outside the 7.4m road (at ±6.0m)
    [-6.0, 6.0].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 1.3), mat.stone);
      base.position.set(px, 0.7, 0);
      base.castShadow = true;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.2, 0.62), mat.slateDark);
      post.position.set(px, 4.0, 0);
      post.castShadow = true;
      // Glowing Race Start Lights
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.76, 0.76),
        new THREE.MeshStandardMaterial({ color: 0xd5ef86, emissive: 0xd5ef86, emissiveIntensity: 2.0 })
      );
      lamp.position.set(px, 7.2, 0);
      g.add(base, post, lamp);

      const wx = x + Math.cos(rotY) * px;
      const wz = z - Math.sin(rotY) * px;
      addCircleCollider(wx, wz, 0.65);
    });

    // Overhead Checkered Racing Banner Canvas
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx2 = c.getContext('2d');
    ctx2.fillStyle = '#0f172a';
    ctx2.fillRect(0, 0, 512, 128);
    // Checkered stripes along left & right ends (2 columns wide so title has generous padding!)
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 2; col++) {
        ctx2.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#0f172a';
        ctx2.fillRect(col * 24, r * 32, 24, 32);
        ctx2.fillRect(512 - (col + 1) * 24, r * 32, 24, 32);
      }
    }
    ctx2.fillStyle = '#d5ef86';
    ctx2.font = '800 30px "Manrope", sans-serif';
    ctx2.textAlign = 'center';
    ctx2.textBaseline = 'middle';
    ctx2.fillText('ISLAND CIRCUIT RACE', 256, 48);
    ctx2.fillStyle = '#f8fafc';
    ctx2.font = '600 18px "JetBrains Mono", monospace';
    ctx2.fillText('DRIVE THROUGH · PRESS E TO START', 256, 88);

    const bannerTex = new THREE.CanvasTexture(c);
    bannerTex.colorSpace = THREE.SRGBColorSpace;
    const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(12.8, 2.3, 0.56), mat.slateDark);
    beam.position.set(0, 6.9, 0);
    beam.castShadow = true;
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.05), bannerMat);
    f1.position.set(0, 6.9, 0.3);
    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.05), bannerMat);
    f2.rotation.y = Math.PI;
    f2.position.set(0, 6.9, -0.3);
    g.add(beam, f1, f2);

    // Checkered Start Stripe painted right across the road!
    const stripeC = document.createElement('canvas');
    stripeC.width = 256;
    stripeC.height = 64;
    const scx = stripeC.getContext('2d');
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 10; col++) {
        scx.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#111827';
        scx.fillRect(col * 25.6, r * 32, 25.6, 32);
      }
    }
    const stripeTex = new THREE.CanvasTexture(stripeC);
    stripeTex.colorSpace = THREE.SRGBColorSpace;
    const startLine = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.8),
      new THREE.MeshBasicMaterial({ map: stripeTex, transparent: true, opacity: 0.92 })
    );
    startLine.rotation.x = -Math.PI / 2;
    startLine.position.set(0, 0.09, 0);
    g.add(startLine);

    // Pulsing Glowing Race Pad Ring
    const raceRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
    );
    raceRing.rotation.x = -Math.PI / 2;
    raceRing.position.set(0, 0.1, 0);
    g.add(raceRing);

    animatedUpdates.push((elapsed) => {
      raceRing.scale.setScalar(1 + Math.sin(elapsed * 3.4) * 0.05);
    });

    scene.add(g);
    specialPads.raceStart = { x, z, rotY, radius: 5.4 };
    return g;
  }

  // ============================================================
  // VISITOR WHISPER CRYSTAL BEACON (Planted live in 3D from Menu!)
  // ============================================================
  function addWhisperBeacon(x, z, flag, message, isShrine = false) {
    const g = new THREE.Group();
    const gy = Math.max(0, getTerrainHeight(x, z));
    g.position.set(x, gy, z);

    if (isShrine) {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.55, 8), mat.stone);
      ped.position.y = 0.275;
      ped.castShadow = true;
      g.add(ped);

      const interactRing = new THREE.Mesh(
        new THREE.RingGeometry(3.2, 3.65, 32),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
      );
      interactRing.rotation.x = -Math.PI / 2;
      interactRing.position.y = 0.1;
      g.add(interactRing);

      animatedUpdates.push((elapsed) => {
        interactRing.scale.setScalar(1 + Math.sin(elapsed * 3.0) * 0.055);
      });
      specialPads.whisperShrine = { x, z, radius: 4.8 };
    }

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(isShrine ? 0.72 : 0.58, 0), crystalMat);
    crystal.scale.set(0.8, 1.55, 0.8);
    crystal.position.y = isShrine ? 1.65 : 1.15;
    g.add(crystal);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 1.05, 20),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.09;
    g.add(halo);

    // Floating Visitor Message Sprite Plaque
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const cx2 = c.getContext('2d');
    cx2.fillStyle = 'rgba(15, 20, 28, 0.9)';
    cx2.beginPath();
    cx2.roundRect(8, 18, 496, 92, 18);
    cx2.fill();
    cx2.strokeStyle = isShrine ? 'rgba(244, 114, 182, 0.88)' : 'rgba(213, 239, 134, 0.75)';
    cx2.lineWidth = 4;
    cx2.stroke();
    cx2.font = '700 24px "Manrope", sans-serif';
    cx2.fillStyle = '#ffffff';
    cx2.textAlign = 'center';
    cx2.textBaseline = 'middle';
    cx2.fillText(`${flag}  ${message.slice(0, 30)}`, 256, isShrine ? 54 : 65);
    if (isShrine) {
      cx2.font = '600 17px "JetBrains Mono", monospace';
      cx2.fillStyle = '#f9a8d4';
      cx2.fillText('PRESS E NEAR CRYSTAL TO LEAVE A WHISPER', 256, 86);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(5.6, 1.4, 1);
    sprite.position.y = isShrine ? 3.4 : 2.85;
    g.add(sprite);

    scene.add(g);
    const entry = { group: g, crystal, tex, x, z, flag, message, isShrine, baseY: isShrine ? 1.65 : 1.15 };
    whisperBeacons.push(entry);
    // Cap non-shrine beacons at 30 and dispose old GPU textures cleanly (zero memory leak!)
    const nonShrine = whisperBeacons.filter((b) => !b.isShrine);
    if (nonShrine.length > 30) {
      const oldest = nonShrine[0];
      scene.remove(oldest.group);
      if (oldest.tex) oldest.tex.dispose();
      const idx = whisperBeacons.indexOf(oldest);
      if (idx >= 0) whisperBeacons.splice(idx, 1);
    }
    return g;
  }

  // Single shared updater for all Whisper crystals (no unbounded closure accumulation!)
  animatedUpdates.push((elapsed) => {
    for (let i = 0; i < whisperBeacons.length; i++) {
      const wb = whisperBeacons[i];
      wb.crystal.rotation.y = elapsed * 1.8;
      wb.crystal.position.y = wb.baseY + Math.sin(elapsed * 2.6 + wb.x) * 0.2;
    }
  });

  function resetDynamicProps() {
    for (const p of dynamicProps) {
      p.mesh.position.set(p.homeX, p.homeY, p.homeZ);
      p.mesh.rotation.set(0, 0, 0);
      p.vx = p.vy = p.vz = p.vrx = p.vrz = 0;
      p.knocked = false;
    }
    for (const c of easterObjects.bmoCoins) {
      c.collected = false;
      c.mesh.visible = true;
    }
  }

  return {
    scene,
    sky,
    mat,
    WATER_Y,
    riverCurve,
    getRiverDistance,
    getTerrainHeight,
    getBridgeHeightAt,
    staticColliders,
    ramps,
    bridges,
    dynamicProps,
    padRings,
    animatedUpdates,
    roadPaths,
    whisperBeacons,
    circuitGates,
    specialPads,
    easterObjects,
    addCollider,
    addOBBCollider,
    addCircleCollider,
    addWhisperBeacon,
    buildRaceStartArch,
    buildCurvedRoad,
    buildDungeonsBuilding,
    buildArchedBridge,
    addSignboard,
    addHighwayGantry,
    addGroundLabel,
    addLandmarkPad,
    addRamp,
    addBowlingPin,
    addKnockableBlock,
    addWindowGrid,
    resetDynamicProps,
  };
}
