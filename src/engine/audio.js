// ============================================================
// UPGRADED AUDIO ENGINE — REAL CC0 CAR HORN + LAYERED SUV SFX
// Real car-horn.mp3 + dual-osc V8 growl + turbo whine + drift screech
// + hydraulic jump/land + wood/stone prop clatter + chimes + duck quack
// ============================================================

export function createAudioEngine(getSharedContext) {
  let ctx = null;
  let initialized = false;
  let masterGain = null;
  let engineFilter = null;
  let engineOsc1 = null;
  let engineOsc2 = null;
  let turboOsc = null;
  let engineGain = null;
  let turboGain = null;
  let driftGain = null;
  let hornBuffer = null;
  let hornLoading = false;
  let enabled = false;

  async function loadHornSample() {
    if (!ctx || hornBuffer || hornLoading) return;
    hornLoading = true;
    try {
      const res = await fetch('./assets/audio/car-horn.mp3');
      if (res.ok) {
        const arr = await res.arrayBuffer();
        hornBuffer = await ctx.decodeAudioData(arr);
      }
    } catch (_) {
      // Graceful fallback to dual-Klaxon acoustic chord below
    } finally {
      hornLoading = false;
    }
  }

  function ensureContext() {
    if (!ctx) {
      ctx = getSharedContext ? getSharedContext() : new (window.AudioContext || window.webkitAudioContext)();
    }
    if (!initialized && ctx) {
      initialized = true;
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.65;
      masterGain.connect(ctx.destination);

      // Layered Luxury SUV Engine (warm low sub + filtered V8 rumble)
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 210;
      engineFilter.Q.value = 1.6;

      engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      engineOsc1 = ctx.createOscillator();
      engineOsc1.type = 'sawtooth';
      engineOsc1.frequency.value = 42;

      engineOsc2 = ctx.createOscillator();
      engineOsc2.type = 'triangle';
      engineOsc2.frequency.value = 21;

      engineOsc1.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGain);
      engineOsc1.start();
      engineOsc2.start();

      // Turbocharger Nitro Boost Whine
      turboOsc = ctx.createOscillator();
      turboOsc.type = 'sine';
      turboOsc.frequency.value = 260;
      turboGain = ctx.createGain();
      turboGain.gain.value = 0;
      turboOsc.connect(turboGain);
      turboGain.connect(masterGain);
      turboOsc.start();

      // Filtered White Noise Buffer for Realistic Tire Drift Screech!
      const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = 'bandpass';
      screechFilter.frequency.value = 1480;
      screechFilter.Q.value = 6.5;

      driftGain = ctx.createGain();
      driftGain.gain.value = 0;
      noiseSrc.connect(screechFilter);
      screechFilter.connect(driftGain);
      driftGain.connect(masterGain);
      noiseSrc.start();

      loadHornSample();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function setEnabled(next) {
    enabled = !!next;
    if (enabled) {
      ensureContext();
      if (engineGain && ctx) engineGain.gain.setTargetAtTime(0.022, ctx.currentTime, 0.08);
    } else if (engineGain && ctx) {
      engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      turboGain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      driftGain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function updateEngine(speed, boosting, driftIntensity = 0, underwater = 0) {
    if (!enabled || !engineOsc1 || !ctx) return;
    const absSpd = Math.abs(speed);
    const driftAmt = typeof driftIntensity === 'boolean' ? (driftIntensity ? 0.8 : 0) : Math.max(0, Math.min(1, driftIntensity));
    const baseFreq = 38 + absSpd * 3.1 + (boosting ? 18 : 0) + driftAmt * 14;
    engineOsc1.frequency.setTargetAtTime(baseFreq * (1 - underwater * 0.28), ctx.currentTime, 0.05);
    engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, ctx.currentTime, 0.05);
    if (engineFilter) {
      engineFilter.frequency.setTargetAtTime(210 + driftAmt * 85 - underwater * 120, ctx.currentTime, 0.08);
    }
    engineGain.gain.setTargetAtTime((0.024 + Math.min(0.045, absSpd * 0.0014)) * (1 - underwater * 0.35), ctx.currentTime, 0.06);

    // Turbo whine
    turboOsc.frequency.setTargetAtTime(240 + absSpd * 18, ctx.currentTime, 0.06);
    turboGain.gain.setTargetAtTime(boosting && absSpd > 6 && underwater < 0.2 ? 0.028 : 0, ctx.currentTime, 0.08);

    // Continuous sports tire screech scaled smoothly to sideways slip intensity!
    const screech = driftAmt > 0.05 && underwater < 0.15 ? Math.min(0.065, driftAmt * 0.058) : 0;
    driftGain.gain.setTargetAtTime(screech, ctx.currentTime, 0.04);
  }

  function playSplash(intensity = 1) {
    if (!ctx && !enabled) return;
    ensureContext();
    const now = ctx.currentTime;
    const dur = 0.52;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(280, now + dur);
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.32, 0.2 * intensity), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);

    // Playful underwater bloop-bubble harmonics!
    [290, 420, 580].forEach((f, i) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + 0.08 + i * 0.09);
      o.frequency.exponentialRampToValueAtTime(f * 1.55, now + 0.19 + i * 0.09);
      og.gain.setValueAtTime(0.045, now + 0.08 + i * 0.09);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.21 + i * 0.09);
      o.connect(og);
      og.connect(masterGain);
      o.start(now + 0.08 + i * 0.09);
      o.stop(now + 0.23 + i * 0.09);
    });
  }

  function playHorn() {
    ensureContext();
    // Always allow horn to sound cleanly even if engine SFX is muted!
    if (hornBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = hornBuffer;
      const g = ctx.createGain();
      g.gain.value = 0.65;
      src.connect(g);
      g.connect(masterGain);
      src.start();
    } else {
      // Load for next tap + play rich dual-Klaxon brass fallback (F4 + A4)
      loadHornSample();
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.025);
      g.gain.setValueAtTime(0.14, now + 0.28);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      filter.connect(g);
      g.connect(masterGain);
      [349.23, 440.0].forEach((f) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.connect(filter);
        o.start(now);
        o.stop(now + 0.38);
      });
    }
  }

  function tone(freqStart, freqEnd, duration, type = 'sine', vol = 0.075, delay = 0) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    o.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + duration + 0.02);
  }

  function playJump() {
    tone(140, 440, 0.22, 'triangle', 0.09);
  }

  function playLand() {
    tone(110, 42, 0.14, 'sine', 0.11);
  }

  function playPropHit() {
    tone(220 + Math.random() * 140, 95, 0.09, 'triangle', 0.06);
  }

  function playChime() {
    tone(523.25, 659.25, 0.18, 'sine', 0.065);
    tone(783.99, 1046.5, 0.24, 'sine', 0.055, 0.09);
  }

  function playCoin(step = 0) {
    const scale = [587, 659, 740, 784, 880, 987, 1108, 1174];
    const f = scale[step % scale.length];
    tone(f, f * 1.35, 0.22, 'triangle', 0.09);
  }

  function playDuckQuack() {
    ensureContext();
    const now = ctx.currentTime;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(950, now);
    f.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    f.Q.value = 3.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(320, now);
    o.frequency.exponentialRampToValueAtTime(210, now + 0.16);
    o.connect(f);
    f.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + 0.19);
  }

  function playCelebrate() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      tone(f, f * 1.03, 0.28, 'triangle', 0.085, idx * 0.085);
    });
  }

  return {
    toggle,
    setEnabled,
    isEnabled: () => enabled,
    updateEngine,
    playHorn,
    playJump,
    playLand,
    playSplash,
    playPropHit,
    playChime,
    playCoin,
    playDuckQuack,
    playCelebrate,
  };
}
