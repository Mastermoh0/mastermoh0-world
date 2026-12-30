import * as THREE from 'three';

/**
 * Upgraded Designer-Vinyl 3D Character Rigs (Blue Moh & Red Moh)
 * + Classic Stitched 3D Football + Warm Ivory Studio Environment.
 * Zero random floating shapes. Matte-satin PBR vinyl finish.
 */

export const PALETTE = {
  ivory: 0xefece1,
  ivoryFloor: 0xf4f1e6,
  oak: 0xd2b48c,
  oakDark: 0xb89568,
  charcoal: 0x1f2124,
  clayRed: 0xc94a38,
  clayRedDark: 0xa6392a,
  cobaltBlue: 0x2e5bd6,
  cobaltBlueDark: 0x2144a8,
  skin: 0x9e694b,
  skinShade: 0x86543a,
  hair: 0x1b191d,
  shoeWhite: 0xf9f8f4,
  soleCream: 0xe6e1d3,
};

function makeSoccerBallTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#f7f5ee";
  ctx.fillRect(0, 0, size, size);

  // Subtle stitched seam grid
  ctx.strokeStyle = "rgba(31,33,36,0.22)";
  ctx.lineWidth = 3;
  for (let y = 0; y <= size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x <= size; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  // Classic charcoal pentagon patches spaced across equirectangular UV
  function drawPentagon(cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#22252a";
    ctx.fill();
    ctx.strokeStyle = "#111215";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const centers = [
    [64, 128], [192, 128], [320, 128], [448, 128],
    [128, 256], [256, 256], [384, 256], [0, 256], [512, 256],
    [64, 384], [192, 384], [320, 384], [448, 384],
    [256, 42], [256, 470],
  ];
  for (const [cx, cy] of centers) {
    drawPentagon(cx, cy, 34);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createFootball() {
  const group = new THREE.Group();
  const tex = makeSoccerBallTexture();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 32, 24),
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.48,
      metalness: 0.04,
    }),
  );
  ball.castShadow = true;
  ball.receiveShadow = true;
  group.add(ball);
  return group;
}

export function createMiniPhone() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.40, 0.035),
    new THREE.MeshStandardMaterial({ color: 0x1f2124, roughness: 0.35, metalness: 0.3 }),
  );
  body.castShadow = true;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.185, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.25, roughness: 0.2 }),
  );
  screen.position.z = 0.019;
  group.add(body, screen);
  return group;
}

/**
 * Soft-square sculpted designer-vinyl head geometry via LatheGeometry
 * (fuller cheeks, gentle chin taper, smooth crown — much friendlier than a raw sphere).
 */
function makeSculptedHeadGeo() {
  const pts = [
    new THREE.Vector2(0.0, -0.66),
    new THREE.Vector2(0.26, -0.64),
    new THREE.Vector2(0.52, -0.54),
    new THREE.Vector2(0.69, -0.34),
    new THREE.Vector2(0.75, -0.08),
    new THREE.Vector2(0.74, 0.22),
    new THREE.Vector2(0.67, 0.48),
    new THREE.Vector2(0.48, 0.66),
    new THREE.Vector2(0.22, 0.74),
    new THREE.Vector2(0.0, 0.76),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(1.02, 1.0, 0.94);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted crewneck shirt torso via LatheGeometry (sloped shoulders + tapered hem).
 */
function makeSculptedTorsoGeo() {
  const pts = [
    new THREE.Vector2(0.0, -0.44),
    new THREE.Vector2(0.45, -0.43),
    new THREE.Vector2(0.47, -0.35),
    new THREE.Vector2(0.44, -0.10),
    new THREE.Vector2(0.42, 0.22),
    new THREE.Vector2(0.38, 0.38),
    new THREE.Vector2(0.24, 0.45),
    new THREE.Vector2(0.0, 0.46),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(1.06, 1.0, 0.82);
  geo.computeVertexNormals();
  return geo;
}

export function createStylizedMoh(variant) {
  const isRed = variant === "red";
  const root = new THREE.Group();

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: PALETTE.skin,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
  });
  const shirtColor = isRed ? PALETTE.clayRed : PALETTE.cobaltBlue;
  const shirtDark = isRed ? PALETTE.clayRedDark : PALETTE.cobaltBlueDark;

  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.64,
    metalness: 0.02,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: shirtDark,
    roughness: 0.68,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: PALETTE.charcoal,
    roughness: 0.74,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: PALETTE.shoeWhite,
    roughness: 0.45,
    metalness: 0.02,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: PALETTE.soleCream,
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: PALETTE.hair,
    roughness: 0.82,
    metalness: 0.02,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.12 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x45171b, roughness: 0.5 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

  // Contact shadow disc on floor
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 32),
    new THREE.MeshBasicMaterial({
      color: 0x1f2124,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.008;
  root.add(contactShadow);

  // Body pivot (feet rest cleanly at y = 0)
  const body = new THREE.Group();
  root.add(body);

  // Pelvis / waistband connecting torso and legs cleanly
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.39, 0.24, 24), pantsMat);
  pelvis.scale.set(1.04, 1, 0.82);
  pelvis.position.set(0, 0.80, 0);
  pelvis.castShadow = true;
  body.add(pelvis);

  // Articulated Legs (Hip -> Upper Leg -> Knee -> Lower Leg -> Detailed Sneaker)
  function makeLeg(xSign) {
    const hip = new THREE.Group();
    hip.position.set(xSign * 0.21, 0.74, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.22, 10, 18), pantsMat);
    thigh.position.y = -0.17;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.34, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.128, 0.20, 10, 18), pantsMat);
    shin.position.y = -0.14;
    shin.castShadow = true;
    knee.add(shin);

    // Pant cuff
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.025, 8, 18), pantsMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.25;
    knee.add(cuff);

    // Ankle + Sculpted Low-Top Sneaker
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.29, 0);
    knee.add(ankle);

    // Midsole
    const midsole = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.22, 10, 18), soleMat);
    midsole.rotation.x = Math.PI / 2;
    midsole.scale.set(1.05, 1.0, 0.48);
    midsole.position.set(0, -0.05, 0.08);
    midsole.castShadow = true;
    ankle.add(midsole);

    // Shoe upper + rounded toe cap
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.132, 0.18, 10, 18), shoeMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.0, 1.0, 0.68);
    upper.position.set(0, 0.0, 0.06);
    upper.castShadow = true;
    ankle.add(upper);

    // Colored heel tab accent
    const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.05), shirtMat);
    heelTab.position.set(0, 0.03, -0.11);
    ankle.add(heelTab);

    return { hip, knee, ankle };
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg.hip, rightLeg.hip);

  // Torso (Crewneck Tee with Collar + Hem Cuff)
  const torso = new THREE.Group();
  torso.position.set(0, 1.24, 0);
  body.add(torso);

  const chest = new THREE.Mesh(makeSculptedTorsoGeo(), shirtMat);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 10, 28), collarMat);
  hem.rotation.x = Math.PI / 2;
  hem.scale.set(1.06, 0.82, 1);
  hem.position.y = -0.40;
  torso.add(hem);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.048, 12, 26), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.43;
  torso.add(collar);

  // Sculpted Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 20), skinMat);
  neck.position.set(0, 0.52, 0);
  neck.castShadow = true;
  torso.add(neck);

  // Articulated Arms (Shoulder -> Sleeve -> Elbow -> Forearm -> Sculpted Mitten Hand + Thumb)
  function makeArm(xSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(xSign * 0.47, 0.30, 0);

    // Tapered short sleeve
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.155, 0.30, 18), shirtMat);
    sleeve.position.set(xSign * 0.06, -0.14, 0);
    sleeve.rotation.z = xSign * 0.24;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), shirtMat);
    shoulderCap.position.set(xSign * 0.01, -0.02, 0);
    shoulder.add(shoulderCap);

    // Elbow pivot
    const elbow = new THREE.Group();
    elbow.position.set(xSign * 0.11, -0.30, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 10, 16), skinMat);
    forearm.position.set(xSign * 0.03, -0.16, 0.02);
    forearm.rotation.z = xSign * 0.08;
    forearm.castShadow = true;
    elbow.add(forearm);

    // Sculpted Mitten Hand + Thumb
    const hand = new THREE.Group();
    hand.position.set(xSign * 0.04, -0.34, 0.03);
    elbow.add(hand);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), skinMat);
    palm.scale.set(0.95, 1.08, 0.78);
    palm.castShadow = true;
    hand.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.06, 8, 12), skinMat);
    thumb.position.set(-xSign * 0.085, 0.01, 0.05);
    thumb.rotation.z = xSign * 0.65;
    hand.add(thumb);

    const propAnchor = new THREE.Group();
    propAnchor.position.set(0, -0.04, 0.14);
    hand.add(propAnchor);

    return { shoulder, elbow, hand, propAnchor };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm.shoulder, rightArm.shoulder);

  // Sculpted Big Chibi Head
  const head = new THREE.Group();
  head.position.set(0, 1.18, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(makeSculptedHeadGeo(), skinMat);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  head.add(cranium);

  // Sculpted Ears (with inner ear recess)
  function makeEar(xSign) {
    const eg = new THREE.Group();
    eg.position.set(xSign * 0.75, -0.04, -0.02);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), skinMat);
    outer.scale.set(0.65, 1.05, 0.82);
    outer.castShadow = true;
    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: PALETTE.skinShade, roughness: 0.7 }),
    );
    inner.scale.set(0.5, 0.85, 0.5);
    inner.position.set(xSign * 0.04, 0, 0.04);
    eg.add(outer, inner);
    return eg;
  }
  head.add(makeEar(-1), makeEar(1));

  // Cohesive Sculpted Hair — built from offset LatheGeometry above browline (zero clipping / zero mask!)
  const hairGroup = new THREE.Group();
  head.add(hairGroup);

  // Clean contoured skullcap that sits strictly above the forehead (y >= 0.30) and wraps smoothly down the back
  const capPts = [
    new THREE.Vector2(0.755, 0.28),
    new THREE.Vector2(0.715, 0.50),
    new THREE.Vector2(0.525, 0.69),
    new THREE.Vector2(0.255, 0.78),
    new THREE.Vector2(0.0, 0.805),
  ];
  const capGeo = new THREE.LatheGeometry(capPts, 40);
  capGeo.scale(1.025, 1.0, 0.945);
  capGeo.computeVertexNormals();

  if (isRed) {
    // Solid fitted crown cap tilted slightly back so forehead & eyebrows stay 100% clean
    const crownCap = new THREE.Mesh(capGeo, hairMat);
    crownCap.rotation.x = -0.22;
    crownCap.position.set(0, 0.03, -0.04);
    crownCap.castShadow = true;
    hairGroup.add(crownCap);

    // Back-of-head hair wrap (strictly -Z behind the ears: phi in [1.18*PI, 1.82*PI])
    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.775, 28, 20, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.16, Math.PI * 0.44),
      hairMat,
    );
    backHair.scale.set(1.02, 1.0, 0.945);
    backHair.position.set(0, 0.04, -0.02);
    backHair.castShadow = true;
    hairGroup.add(backHair);

    // Sculpted layered curly-top silhouette (high above forehead, y >= 0.58)
    const crestPts = [
      [0.0, 0.84, 0.14, 0.30],
      [-0.26, 0.80, 0.16, 0.27],
      [0.26, 0.80, 0.16, 0.27],
      [-0.48, 0.66, 0.06, 0.25],
      [0.48, 0.66, 0.06, 0.25],
      [0.0, 0.90, -0.10, 0.33],
      [-0.30, 0.82, -0.14, 0.29],
      [0.30, 0.82, -0.14, 0.29],
      [-0.52, 0.60, -0.18, 0.26],
      [0.52, 0.60, -0.18, 0.26],
      [0.0, 0.72, -0.40, 0.33],
      [-0.30, 0.60, -0.42, 0.27],
      [0.30, 0.60, -0.42, 0.27],
    ];
    for (const [cx, cy, cz, cr] of crestPts) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(cr, 18, 16), hairMat);
      tuft.scale.set(1.08, 0.86, 1.04);
      tuft.position.set(cx, cy, cz);
      tuft.castShadow = true;
      hairGroup.add(tuft);
    }
  } else {
    // Blue Moh: Crisp contoured low-fade cap (strictly above forehead, zero clipping!)
    const fadeCap = new THREE.Mesh(capGeo, hairMat);
    fadeCap.rotation.x = -0.16;
    fadeCap.position.set(0, 0.02, -0.02);
    fadeCap.castShadow = true;
    hairGroup.add(fadeCap);

    // Back-of-head fade wrap (strictly -Z behind the ears)
    const backFade = new THREE.Mesh(
      new THREE.SphereGeometry(0.77, 28, 18, Math.PI * 1.22, Math.PI * 0.56, Math.PI * 0.18, Math.PI * 0.36),
      hairMat,
    );
    backFade.scale.set(1.02, 1.0, 0.945);
    backFade.position.set(0, 0.03, -0.02);
    hairGroup.add(backFade);

    // Neat curved mustache (TubeGeometry) + sculpted chin goatee
    const stacheCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.15, -0.25, 0.67),
      new THREE.Vector3(-0.06, -0.22, 0.71),
      new THREE.Vector3(0.0, -0.23, 0.715),
      new THREE.Vector3(0.06, -0.22, 0.71),
      new THREE.Vector3(0.15, -0.25, 0.67),
    ]);
    const stache = new THREE.Mesh(new THREE.TubeGeometry(stacheCurve, 16, 0.024, 10, false), hairMat);
    head.add(stache);

    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), hairMat);
    goatee.scale.set(1.15, 0.76, 0.55);
    goatee.position.set(0, -0.52, 0.58);
    head.add(goatee);
  }

  // Expressive Eyes with Sculpted Upper Eyelids (eliminates blank-stare doll look!)
  function makeEye(xSign) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(xSign * 0.25, 0.06, 0.64);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 20), eyeWhiteMat);
    sclera.scale.set(1.0, 1.08, 0.62);
    eyeGroup.add(sclera);

    const pupilGroup = new THREE.Group();
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 18), irisMat);
    iris.scale.set(1.0, 1.05, 0.55);
    iris.position.set(0, 0, 0.062);
    pupilGroup.add(iris);

    const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), eyeWhiteMat);
    glint1.position.set(0.028, 0.036, 0.105);
    pupilGroup.add(glint1);

    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeWhiteMat);
    glint2.position.set(-0.024, -0.022, 0.102);
    pupilGroup.add(glint2);
    eyeGroup.add(pupilGroup);

    // Sculpted upper eyelid with full outer clearance (tucked cleanly behind top brow at rest,
    // rotates forward smoothly for blinking/tired poses with ZERO sclera clipping!)
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.148, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      skinMat,
    );
    eyelid.scale.set(1.06, 1.12, 0.78);
    eyelid.rotation.x = -1.35;
    eyeGroup.add(eyelid);

    return { eyeGroup, pupilGroup, eyelid };
  }

  const eyeL = makeEye(-1);
  const eyeR = makeEye(1);
  head.add(eyeL.eyeGroup, eyeR.eyeGroup);

  // Curved Sculpted Eyebrows (clean, friendly proportion)
  function makeBrow(xSign) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xSign * 0.13, 0.24, 0.66),
      new THREE.Vector3(xSign * 0.25, 0.27, 0.66),
      new THREE.Vector3(xSign * 0.36, 0.23, 0.61),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.021, 8, false), hairMat);
    return mesh;
  }
  const browL = makeBrow(-1);
  const browR = makeBrow(1);
  head.add(browL, browR);

  // Soft Sculpted Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 16), skinMat);
  nose.scale.set(1.22, 0.82, 0.88);
  nose.position.set(0, -0.08, 0.72);
  head.add(nose);

  // Warm Friendly Smile / Speech Mouth Rig
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.33, 0.66);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.03, -0.02),
    new THREE.Vector3(-0.07, -0.03, 0.02),
    new THREE.Vector3(0.0, -0.045, 0.03),
    new THREE.Vector3(0.07, -0.03, 0.02),
    new THREE.Vector3(0.14, 0.03, -0.02),
  ]);
  const smileLine = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.024, 8, false), mouthMat);
  mouthGroup.add(smileLine);

  const openMouth = new THREE.Group();
  const openCav = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), mouthMat);
  openCav.scale.set(1.2, 0.72, 0.45);
  openCav.position.set(0, -0.01, -0.01);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.042, 0.04), toothMat);
  teeth.position.set(0, 0.035, 0.02);
  openMouth.add(openCav, teeth);
  mouthGroup.add(openMouth);

  head.add(mouthGroup);

  return {
    root,
    body,
    torso,
    head,
    hairGroup,
    eyeL,
    eyeR,
    browL,
    browR,
    mouthGroup,
    openMouth,
    smileLine,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    contactShadow,
  };
}
