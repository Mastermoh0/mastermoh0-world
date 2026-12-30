import * as THREE from 'three';
import { createStylizedMoh, createMiniPhone } from './characters.js';

// ============================================================
// BLUE MOH & RED MOH WORLD CHARACTER SYSTEM
// Obeys Character Bible v2.0 Rig Rules:
// • Clean eyelids: rest -1.35 rad, smug -0.82 rad, blink +0.25 rad
// • Shoulder clearance: leftArm.z <= -0.16, rightArm.z >= +0.16
// • Blue Moh (Player 1): waves outside SUV on intro, hops into the
//   cockpit to drive once you enter, reacts to steering/jumps/water!
// • Red Moh (Systems NPCs): bouncy companion/marshal/coach placed at
//   key island hubs with head-tracking, horn surprise & victory cheers!
// ============================================================

function applyExpression(rig, expr, blinkAmt) {
  const isSmirk = expr === 'smirk';
  const isHappy = expr === 'happy';
  const isShocked = expr === 'shocked';

  // Eyelid blend (strictly within [-1.35, +0.25] for zero sclera clipping!)
  const baseLidL = isSmirk ? -0.82 : -1.35;
  const baseLidR = isSmirk ? -1.2 : -1.35;
  rig.eyeL.eyelid.rotation.x = THREE.MathUtils.lerp(baseLidL, 0.25, blinkAmt);
  rig.eyeR.eyelid.rotation.x = THREE.MathUtils.lerp(baseLidR, 0.25, blinkAmt);

  // Expressive eyebrows
  rig.browL.position.y = isShocked ? 0.07 : isSmirk ? -0.025 : isHappy ? 0.03 : 0;
  rig.browR.position.y = isShocked ? 0.07 : isSmirk ? 0.045 : isHappy ? 0.03 : 0;
  rig.browL.rotation.z = isSmirk ? -0.1 : 0;
  rig.browR.rotation.z = isSmirk ? 0.14 : 0;

  // Smile vs Open excited/shocked mouth
  rig.openMouth.visible = isHappy || isShocked;
  rig.smileLine.visible = !rig.openMouth.visible;
  if (isShocked) {
    rig.openMouth.scale.set(0.75, 1.35, 1);
  } else {
    rig.openMouth.scale.set(1.05, 0.95, 1);
  }
}

function applyPose(rig, variant, pose, t, steer = 0) {
  const isRed = variant === 'red';
  const breathHz = isRed ? 3.0 : 2.4;
  const breathAmp = isRed ? 0.038 : 0.025;

  // Reset base posture cleanly
  rig.body.position.y = Math.sin(t * breathHz * Math.PI) * breathAmp;
  rig.torso.rotation.set(0, 0, 0);
  rig.leftLeg.hip.rotation.set(0, 0, 0);
  rig.rightLeg.hip.rotation.set(0, 0, 0);
  rig.leftLeg.knee.rotation.set(0, 0, 0);
  rig.rightLeg.knee.rotation.set(0, 0, 0);
  rig.leftArm.shoulder.rotation.set(0, 0, -0.22);
  rig.rightArm.shoulder.rotation.set(0, 0, 0.22);
  rig.leftArm.elbow.rotation.set(0, 0, 0);
  rig.rightArm.elbow.rotation.set(0, 0, 0);

  if (pose === 'drive') {
    // Seated comfortably inside SUV cockpit holding steering wheel!
    rig.body.position.y = Math.sin(t * 6) * 0.015;
    rig.leftLeg.hip.rotation.x = -1.35;
    rig.rightLeg.hip.rotation.x = -1.35;
    rig.leftLeg.knee.rotation.x = 1.1;
    rig.rightLeg.knee.rotation.x = 1.1;
    rig.leftArm.shoulder.rotation.set(-1.15 - steer * 0.35, 0, -0.24);
    rig.rightArm.shoulder.rotation.set(-1.15 + steer * 0.35, 0, 0.24);
    rig.leftArm.elbow.rotation.x = -0.45;
    rig.rightArm.elbow.rotation.x = -0.45;
    rig.head.rotation.y = THREE.MathUtils.clamp(steer * 0.75, -0.55, 0.55);
    rig.head.rotation.z = -steer * 0.14;
  } else if (pose === 'wave') {
    rig.rightArm.shoulder.rotation.set(-0.35, 0, 2.35 + Math.sin(t * 9.5) * 0.28);
    rig.rightArm.elbow.rotation.z = 0.25 + Math.sin(t * 9.5) * 0.18;
    rig.leftArm.shoulder.rotation.set(-0.35, 0, -0.24);
    rig.leftArm.elbow.rotation.x = -0.75;
    rig.torso.rotation.z = Math.sin(t * 3.0) * 0.04;
  } else if (pose === 'victory') {
    const hop = Math.abs(Math.sin(t * 7.5));
    rig.body.position.y = hop * 0.42;
    rig.leftArm.shoulder.rotation.set(-0.2, 0, -2.55 - hop * 0.2);
    rig.rightArm.shoulder.rotation.set(-0.2, 0, 2.55 + hop * 0.2);
    rig.leftLeg.hip.rotation.x = hop * 0.22;
    rig.rightLeg.hip.rotation.x = -hop * 0.15;
  } else if (pose === 'phone') {
    rig.leftArm.shoulder.rotation.set(-0.95, 0.18, -0.22);
    rig.leftArm.elbow.rotation.set(-0.78, 0, 0);
    rig.rightArm.shoulder.rotation.set(-0.18, 0, 0.26);
    rig.head.rotation.x = 0.14;
  } else if (pose === 'shocked') {
    const hop = Math.abs(Math.sin(t * 14));
    rig.body.position.y = hop * 0.55;
    rig.leftArm.shoulder.rotation.set(-0.5, 0, -2.1);
    rig.rightArm.shoulder.rotation.set(-0.5, 0, 2.1);
  }
}

function makeNpcBubble(text, accent = '#d5ef86') {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15, 24, 21, 0.9)';
  ctx.beginPath();
  ctx.roundRect(6, 12, 408, 72, 16);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.font = '700 22px "Manrope", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 210, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(3.4, 0.78, 1);
  sp.position.y = 3.95;
  sp.visible = false;
  return sp;
}

export function createCharacterSystem(scene, suv) {
  // 1. BLUE MOH (PLAYER 1): Starts waving outside SUV on Moh Square -> hops into cockpit once driving!
  const blueRig = createStylizedMoh('blue');
  const bluePhone = createMiniPhone();
  blueRig.leftArm.propAnchor.add(bluePhone);
  blueRig.root.scale.setScalar(0.68);
  blueRig.root.position.set(-2.9, 0, 10.6);
  blueRig.root.rotation.y = 0.55;
  scene.add(blueRig.root);

  let blueSeated = false;
  let celebrateTimer = 0;

  // Mount Blue Moh smoothly inside the Luxury SUV panoramic cabin!
  function seatBlueInSUV() {
    if (blueSeated) return;
    blueSeated = true;
    bluePhone.visible = false;
    blueRig.contactShadow.visible = false;
    scene.remove(blueRig.root);
    suv.driverSeat.add(blueRig.root);
    blueRig.root.scale.setScalar(0.58);
    blueRig.root.position.set(0, -0.68, 0.08);
    blueRig.root.rotation.set(0, 0, 0);
  }

  // 2. RED MOH NPC SQUAD (Systems Guides, Race Marshal & Soccer Coach — all safely off roads!)
  const npcConfigs = [
    {
      id: 'npc-hub',
      x: 8.2,
      z: 8.2,
      baseRotY: -0.95,
      defaultPose: 'wave',
      defaultExpr: 'smirk',
      hasPhone: false,
      label: 'RED MOH · HONK [H] AT ME!',
      accent: '#f472b6',
    },
    {
      id: 'npc-race',
      x: 11.4,
      z: -16.2,
      baseRotY: -1.1,
      defaultPose: 'wave',
      defaultExpr: 'happy',
      hasPhone: false,
      label: 'RACE MARSHAL · PRESS [E] AT ARCH!',
      accent: '#d5ef86',
    },
    {
      id: 'npc-schoolama',
      x: -3.2,
      z: -74.5,
      baseRotY: -0.8,
      defaultPose: 'idle',
      defaultExpr: 'happy',
      hasPhone: false,
      label: 'COACH MOH · SCORE A GOAL!',
      accent: '#e07a5f',
    },
    {
      id: 'npc-feedback',
      x: 75.5,
      z: -57.5,
      baseRotY: -2.4,
      defaultPose: 'phone',
      defaultExpr: 'smirk',
      hasPhone: true,
      label: 'SYSTEMS MOH · RAG + GROQ LAB',
      accent: '#38bdf8',
    },
  ];

  const npcs = npcConfigs.map((cfg, idx) => {
    const rig = createStylizedMoh('red');
    if (cfg.hasPhone) {
      rig.leftArm.propAnchor.add(createMiniPhone());
    }
    rig.root.scale.setScalar(0.68);
    rig.root.position.set(cfg.x, 0, cfg.z);
    rig.root.rotation.y = cfg.baseRotY;
    const bubble = makeNpcBubble(cfg.label, cfg.accent);
    rig.root.add(bubble);
    scene.add(rig.root);
    return {
      ...cfg,
      rig,
      bubble,
      blinkPhase: idx * 1.3 + 0.7,
      shockTimer: 0,
      cheerTimer: 0,
    };
  });

  function triggerCelebration(duration = 2.6) {
    celebrateTimer = Math.max(celebrateTimer, duration);
    npcs.forEach((n) => {
      n.cheerTimer = Math.max(n.cheerTimer, duration);
    });
  }

  // Playful Horn Surprise Reaction when you honk near any Red Moh!
  function onHornNear(carPos) {
    let surprisedNpc = null;
    for (const n of npcs) {
      if (Math.hypot(carPos.x - n.x, carPos.z - n.z) < 16) {
        n.shockTimer = 1.65;
        surprisedNpc = n;
      }
    }
    return surprisedNpc;
  }

  function update(elapsed, dt, { carPos, steer, speed, boosting, airborne, inWater }) {
    if (celebrateTimer > 0) celebrateTimer = Math.max(0, celebrateTimer - dt);

    // Natural Blink wave (blinks briefly every ~3.8s)
    const getBlink = (phase) => {
      const m = (elapsed + phase) % 3.9;
      return m < 0.14 ? Math.sin((m / 0.14) * Math.PI) : 0;
    };

    // Update Blue Moh
    const blueBlink = getBlink(0.2);
    if (!blueSeated) {
      applyPose(blueRig, 'blue', 'wave', elapsed, 0);
      applyExpression(blueRig, 'happy', blueBlink);
      blueRig.head.rotation.y = Math.sin(elapsed * 0.9) * 0.25;
    } else {
      const blueExpr =
        inWater || airborne
          ? 'shocked'
          : celebrateTimer > 0 || boosting
          ? 'happy'
          : 'neutral';
      applyPose(blueRig, 'blue', 'drive', elapsed, steer);
      if (celebrateTimer > 0) {
        // Happy one-hand celebration pump out the cockpit!
        blueRig.rightArm.shoulder.rotation.set(-0.3, 0, 2.25 + Math.sin(elapsed * 12) * 0.25);
      }
      applyExpression(blueRig, blueExpr, blueBlink);
    }

    // Update all 4 Red Moh NPCs (head-tracking, horn surprise, victory cheers, proximity bubble!)
    for (const n of npcs) {
      if (n.shockTimer > 0) n.shockTimer = Math.max(0, n.shockTimer - dt);
      if (n.cheerTimer > 0) n.cheerTimer = Math.max(0, n.cheerTimer - dt);

      const dist = Math.hypot(carPos.x - n.x, carPos.z - n.z);
      const near = dist < 17;
      n.bubble.visible = near;

      // Smoothly turn toward the SUV when Muhammad drives close!
      if (near) {
        const targetYaw = Math.atan2(carPos.x - n.x, carPos.z - n.z);
        let diff = ((targetYaw - n.rig.root.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        n.rig.root.rotation.y += diff * Math.min(1, dt * 4.5);
      }

      const pose =
        n.shockTimer > 0
          ? 'shocked'
          : n.cheerTimer > 0
          ? 'victory'
          : near && n.defaultPose === 'idle'
          ? 'wave'
          : n.defaultPose;

      const expr =
        n.shockTimer > 0
          ? 'shocked'
          : n.cheerTimer > 0
          ? 'happy'
          : n.defaultExpr;

      applyPose(n.rig, 'red', pose, elapsed + n.blinkPhase, 0);
      applyExpression(n.rig, expr, getBlink(n.blinkPhase));
    }
  }

  return {
    seatBlueInSUV,
    triggerCelebration,
    onHornNear,
    update,
  };
}
