// ============================================================
// INPUT CONTROLLER: KEYBOARD + FREE CAMERA ORBIT/ZOOM +
// 360° MOBILE JOYSTICK WITH DEDICATED REVERSE (REV), JUMP, BOOST & DRIFT
// ============================================================

export function createInputController(callbacks) {
  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    brake: false,
    boost: false,
  };

  const joy = {
    active: false,
    pointerId: null,
    x: 0,
    y: 0,
    mag: 0,
    boost: false,
    brake: false,
    reverse: false,
  };

  // Free Interactive Camera Orbit + Zoom state (mouse drag / canvas touch drag / wheel / pinch!)
  const orbit = {
    dragging: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    yawOffset: 0,         // Radians offset around SUV
    pitchOffset: 0,       // Radians vertical tilt offset
    zoomDistance: 1.0,    // Multiplier 0.55 (close-up) .. 1.9 (wide overview)
    userControlled: false,
    idleTimer: 0,
  };

  window.addEventListener('keydown', (e) => {
    if (callbacks.isIntroOpen()) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        callbacks.closeIntro();
      }
      return;
    }

    if (e.key === 'Escape') {
      callbacks.onEscape();
      return;
    }

    if (e.code === 'KeyM' && !isTypingInInput(e)) {
      e.preventDefault();
      callbacks.toggleAtlas();
      return;
    }

    if (callbacks.isModalOpen() || isTypingInInput(e)) return;

    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        keys.up = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        keys.down = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        keys.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        keys.right = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keys.boost = true;
        break;
      case 'Space':
        keys.brake = true;
        e.preventDefault();
        break;
      case 'KeyF':
        callbacks.onJump();
        break;
      case 'KeyH':
        callbacks.onHorn();
        break;
      case 'KeyE':
      case 'Enter':
        e.preventDefault();
        callbacks.onActionE();
        break;
      case 'KeyC':
        callbacks.onToggleCamera();
        break;
      case 'KeyV':
        resetOrbit();
        break;
      case 'KeyT':
        callbacks.onCycleSky();
        break;
      case 'KeyR':
        callbacks.onReset();
        break;
    }
  });

  window.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        keys.up = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        keys.down = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        keys.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        keys.right = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keys.boost = false;
        break;
      case 'Space':
        keys.brake = false;
        break;
    }
  });

  function resetOrbit() {
    orbit.yawOffset = 0;
    orbit.pitchOffset = 0;
    orbit.zoomDistance = 1.0;
    orbit.userControlled = false;
    orbit.idleTimer = 0;
  }

  // ============================================================
  // FREE CAMERA DRAG-ORBIT & ZOOM ON CANVAS HOST
  // ============================================================
  const canvasHost = document.getElementById('canvasHost');
  const activeCanvasPointers = new Map();
  let lastPinchDist = 0;

  canvasHost.addEventListener('pointerdown', (e) => {
    if (callbacks.isIntroOpen() || callbacks.isModalOpen()) return;
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvasHost.setPointerCapture(e.pointerId);

    if (activeCanvasPointers.size === 1) {
      orbit.dragging = true;
      orbit.pointerId = e.pointerId;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
    } else if (activeCanvasPointers.size === 2) {
      orbit.dragging = false;
      const pts = [...activeCanvasPointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  canvasHost.addEventListener('pointermove', (e) => {
    if (!activeCanvasPointers.has(e.pointerId)) return;
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeCanvasPointers.size === 2) {
      const pts = [...activeCanvasPointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) {
        const delta = (lastPinchDist - dist) * 0.0045;
        orbit.zoomDistance = Math.max(0.55, Math.min(1.9, orbit.zoomDistance + delta));
      }
      lastPinchDist = dist;
      return;
    }

    if (orbit.dragging && e.pointerId === orbit.pointerId) {
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.yawOffset -= dx * 0.0065;
      orbit.pitchOffset = Math.max(-0.42, Math.min(0.55, orbit.pitchOffset + dy * 0.005));
      orbit.userControlled = true;
      orbit.idleTimer = 0;
    }
  });

  function endCanvasPointer(e) {
    activeCanvasPointers.delete(e.pointerId);
    if (e.pointerId === orbit.pointerId) {
      orbit.dragging = false;
      orbit.pointerId = null;
    }
    if (activeCanvasPointers.size < 2) lastPinchDist = 0;
  }
  canvasHost.addEventListener('pointerup', endCanvasPointer);
  canvasHost.addEventListener('pointercancel', endCanvasPointer);

  // Double-click canvas to snap camera smoothly back to default!
  canvasHost.addEventListener('dblclick', () => {
    if (!callbacks.isIntroOpen() && !callbacks.isModalOpen()) resetOrbit();
  });

  // Mouse Wheel Zoom
  canvasHost.addEventListener(
    'wheel',
    (e) => {
      if (callbacks.isIntroOpen() || callbacks.isModalOpen()) return;
      e.preventDefault();
      orbit.zoomDistance = Math.max(0.55, Math.min(1.9, orbit.zoomDistance + e.deltaY * 0.0008));
    },
    { passive: false }
  );

  // ============================================================
  // MOBILE 360° VIRTUAL JOYSTICK + REVERSE / JUMP / BOOST / DRIFT
  // ============================================================
  const joystickBase = document.getElementById('joystickBase');
  const joystickKnob = document.getElementById('joystickKnob');
  const touchBoostBtn = document.getElementById('touchBoostBtn');
  const touchBrakeBtn = document.getElementById('touchBrakeBtn');
  const touchRevBtn = document.getElementById('touchRevBtn');
  const touchJumpBtn = document.getElementById('touchJumpBtn');

  function updateJoy(clientX, clientY) {
    const r = joystickBase.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joystickKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    joy.x = dx / maxR;
    joy.y = dy / maxR;
    joy.mag = Math.min(1, dist / maxR);
  }

  joystickBase.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    joy.active = true;
    joy.pointerId = e.pointerId;
    joystickBase.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });

  joystickBase.addEventListener('pointermove', (e) => {
    if (!joy.active || e.pointerId !== joy.pointerId) return;
    updateJoy(e.clientX, e.clientY);
  });

  function releaseJoy(e) {
    if (!joy.active || (e && e.pointerId !== joy.pointerId)) return;
    joy.active = false;
    joy.pointerId = null;
    joy.x = 0;
    joy.y = 0;
    joy.mag = 0;
    joystickKnob.style.transform = 'translate3d(0, 0, 0)';
  }
  joystickBase.addEventListener('pointerup', releaseJoy);
  joystickBase.addEventListener('pointercancel', releaseJoy);

  function bindHold(el, prop) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joy[prop] = true;
      el.classList.add('is-pressed');
    });
    const off = () => {
      joy[prop] = false;
      el.classList.remove('is-pressed');
    };
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  }
  bindHold(touchBoostBtn, 'boost');
  bindHold(touchBrakeBtn, 'brake');
  bindHold(touchRevBtn, 'reverse');

  if (touchJumpBtn) {
    touchJumpBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      touchJumpBtn.classList.add('is-pressed');
      callbacks.onJump();
    });
    const unJump = () => touchJumpBtn.classList.remove('is-pressed');
    touchJumpBtn.addEventListener('pointerup', unJump);
    touchJumpBtn.addEventListener('pointercancel', unJump);
    touchJumpBtn.addEventListener('pointerleave', unJump);
  }

  function isTypingInInput(e) {
    const tag = e.target && e.target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
  }

  // Real HTML5 Gamepad Polling Support (Matches the Gamepad Controls tab!)
  let prevPadJump = false;
  let prevPadHorn = false;
  function pollGamepad(dt) {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return null;
    const dead = (v) => (Math.abs(v) > 0.14 ? v : 0);
    const steer = -dead(gp.axes[0] || 0);
    const r2 = gp.buttons[7] ? gp.buttons[7].value : 0;
    const l2 = gp.buttons[6] ? gp.buttons[6].value : 0;
    const throttle = r2 - l2;
    const boost = !!(gp.buttons[1] && gp.buttons[1].pressed);
    const brake = !!(gp.buttons[2] && gp.buttons[2].pressed);
    const jumpPressed = !!(gp.buttons[0] && gp.buttons[0].pressed);
    const hornPressed = !!((gp.buttons[3] && gp.buttons[3].pressed) || (gp.buttons[10] && gp.buttons[10].pressed));
    if (jumpPressed && !prevPadJump) callbacks.onJump();
    if (hornPressed && !prevPadHorn) callbacks.onHorn();
    prevPadJump = jumpPressed;
    prevPadHorn = hornPressed;
    // Right stick camera orbit!
    const rx = dead(gp.axes[2] || 0);
    const ry = dead(gp.axes[3] || 0);
    if (rx || ry) {
      orbit.yawOffset -= rx * 2.1 * dt;
      orbit.pitchOffset = Math.max(-0.42, Math.min(0.55, orbit.pitchOffset + ry * 1.4 * dt));
      orbit.userControlled = true;
      orbit.idleTimer = 0;
    }
    return { steer, throttle, boost, brake };
  }

  return { keys, joy, orbit, resetOrbit, pollGamepad };
}
