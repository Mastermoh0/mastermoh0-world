// ============================================================
// SERENE ACOUSTIC CABIN GAME SOUNDTRACK (100% Procedural Web Audio)
// Inspired by Stardew Valley / Minecraft / A Short Hike:
// Warm nylon fingerpicking, soft felt piano chords, gentle pad,
// seamless organic variation & Day/Night harmonic adaptation!
// ============================================================

export function createCabinMusicEngine(getSharedContext) {
  let ctx = null;
  let initialized = false;
  let masterGain = null;
  let reverbNode = null;
  let enabled = false;
  let timerId = null;
  let stepIndex = 0;
  let chordIndex = 0;
  let currentNightFactor = 0;
  let trackIdx = 0;

  // 3 Cozy Acoustic Cabin Soundtracks (Selectable from Options & displayed in NOW PLAYING!)
  const TRACKS = [
    {
      name: 'CABIN SERENADE',
      tempoMs: 370,
      chords: [
        { bass: 174.61, pad: [174.61, 220.0, 261.63, 329.63], arp: [261.63, 329.63, 392.0, 440.0, 523.25], melody: [523.25, 587.33, 659.25, 440.0] },
        { bass: 146.83, pad: [146.83, 220.0, 261.63, 329.63], arp: [220.0, 261.63, 329.63, 349.23, 440.0], melody: [440.0, 523.25, 587.33, 349.23] },
        { bass: 116.54, pad: [174.61, 220.0, 293.66, 349.23], arp: [233.08, 293.66, 349.23, 440.0, 587.33], melody: [587.33, 523.25, 440.0, 349.23] },
        { bass: 130.81, pad: [196.0, 220.0, 293.66, 329.63], arp: [261.63, 293.66, 329.63, 392.0, 523.25], melody: [523.25, 440.0, 392.0, 329.63] },
      ],
    },
    {
      name: 'RIVERBEND FOLK',
      tempoMs: 345,
      chords: [
        { bass: 196.0, pad: [196.0, 246.94, 293.66, 369.99], arp: [293.66, 369.99, 440.0, 493.88, 587.33], melody: [587.33, 659.25, 739.99, 493.88] },
        { bass: 164.81, pad: [164.81, 246.94, 293.66, 329.63], arp: [246.94, 293.66, 329.63, 392.0, 493.88], melody: [493.88, 587.33, 659.25, 392.0] },
        { bass: 130.81, pad: [196.0, 246.94, 329.63, 392.0], arp: [261.63, 329.63, 392.0, 493.88, 587.33], melody: [659.25, 587.33, 493.88, 392.0] },
        { bass: 146.83, pad: [185.0, 220.0, 293.66, 369.99], arp: [293.66, 329.63, 369.99, 440.0, 587.33], melody: [587.33, 493.88, 440.0, 369.99] },
      ],
    },
    {
      name: 'STARLIGHT HEARTH',
      tempoMs: 410,
      chords: [
        { bass: 130.81, pad: [196.0, 246.94, 261.63, 329.63], arp: [261.63, 329.63, 392.0, 493.88, 523.25], melody: [523.25, 493.88, 392.0, 329.63] },
        { bass: 110.0, pad: [164.81, 220.0, 261.63, 329.63], arp: [220.0, 261.63, 329.63, 392.0, 493.88], melody: [440.0, 392.0, 329.63, 261.63] },
        { bass: 174.61, pad: [174.61, 220.0, 261.63, 329.63], arp: [261.63, 329.63, 349.23, 440.0, 523.25], melody: [523.25, 440.0, 349.23, 329.63] },
        { bass: 196.0, pad: [196.0, 246.94, 293.66, 329.63], arp: [246.94, 293.66, 329.63, 392.0, 493.88], melody: [493.88, 440.0, 392.0, 293.66] },
      ],
    },
  ];

  // Create lush warm room reverb impulse response (gives cozy wooden cabin acoustics!)
  function createCabinReverb(audioCtx) {
    const length = audioCtx.sampleRate * 2.4;
    const impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    const conv = audioCtx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  function ensureContext() {
    if (!ctx) {
      ctx = getSharedContext ? getSharedContext() : new (window.AudioContext || window.webkitAudioContext)();
    }
    if (!initialized && ctx) {
      initialized = true;
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;

      // Warm master low-pass to keep everything velvety and serene
      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 2800;

      reverbNode = createCabinReverb(ctx);
      const reverbWet = ctx.createGain();
      reverbWet.gain.value = 0.42;

      masterGain.connect(warmFilter);
      warmFilter.connect(ctx.destination);
      warmFilter.connect(reverbNode);
      reverbNode.connect(reverbWet);
      reverbWet.connect(ctx.destination);
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  // Warm Nylon-String Acoustic Guitar Pluck
  function playAcousticPluck(freq, time, vel = 0.09) {
    if (!ctx || !masterGain) return;
    const osc = ctx.createOscillator();
    const bodyOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq * 2, time);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, time);
    harmGain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650 - currentNightFactor * 420, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + 1.6);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0008, time + 2.1);

    osc.connect(filter);
    bodyOsc.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc.start(time);
    bodyOsc.start(time);
    osc.stop(time + 2.15);
    bodyOsc.stop(time + 2.15);
  }

  // Soft Felt Cabin Piano Note (intimate warm chime)
  function playFeltPiano(freq, time, vel = 0.075, dur = 3.2) {
    if (!ctx || !masterGain) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0015, time); // Gentle warm detune

    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1300 - currentNightFactor * 300, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  // Lush Warm Cozy Cabin Pad Swell on Chord Changes
  function playWarmPad(freqs, time) {
    if (!ctx || !masterGain) return;
    freqs.forEach((f) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.022, time + 1.4);
      g.gain.setValueAtTime(0.022, time + 3.2);
      g.gain.exponentialRampToValueAtTime(0.0005, time + 5.2);
      o.connect(g);
      g.connect(masterGain);
      o.start(time);
      o.stop(time + 5.3);
    });
  }

  // Relaxed fingerpicking pulse
  function tickMusic() {
    if (!enabled || !ctx || document.hidden) return;
    const now = ctx.currentTime + 0.04;
    const track = TRACKS[trackIdx];
    const chord = track.chords[chordIndex % track.chords.length];
    const barStep = stepIndex % 16; // 2 bars per chord

    // Warm Pad & Acoustic Bass on beat 0
    if (barStep === 0) {
      playWarmPad(chord.pad, now);
      playAcousticPluck(chord.bass, now, 0.11);
    }

    // Gentle acoustic fingerpicking arpeggio pattern
    const arpPattern = [0, -1, 1, 2, -1, 3, 2, -1, 0, -1, 2, 4, -1, 3, 1, -1];
    const noteIdx = arpPattern[barStep];
    if (noteIdx >= 0) {
      const freq = chord.arp[noteIdx % chord.arp.length];
      if (currentNightFactor < 0.55 || barStep % 4 === 0 || barStep % 4 === 2) {
        playAcousticPluck(freq, now, 0.072 - currentNightFactor * 0.015);
      }
    }

    // Sparse, heartfelt felt-piano melody notes
    if (barStep === 2 || barStep === 10 || (barStep === 14 && Math.random() > 0.4)) {
      const mel = chord.melody[Math.floor(Math.random() * chord.melody.length)];
      const octaveMul = currentNightFactor > 0.5 && Math.random() > 0.5 ? 0.5 : 1;
      playFeltPiano(mel * octaveMul, now + 0.03, 0.068, 3.4);
    }

    stepIndex++;
    if (stepIndex % 16 === 0) {
      chordIndex = (chordIndex + 1) % track.chords.length;
    }
  }

  function restartTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (enabled) {
      tickMusic();
      timerId = setInterval(tickMusic, TRACKS[trackIdx].tempoMs);
    }
  }

  function start() {
    if (enabled) return true;
    enabled = true;
    ensureContext();
    masterGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.6);
    restartTimer();
    return true;
  }

  function stop() {
    enabled = false;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(0.0, ctx.currentTime, 0.35);
    }
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    return false;
  }

  function toggle() {
    return enabled ? stop() : start();
  }

  function nextTrack() {
    trackIdx = (trackIdx + 1) % TRACKS.length;
    stepIndex = 0;
    chordIndex = 0;
    if (enabled) restartTimer();
    return TRACKS[trackIdx].name;
  }

  function getTrackName() {
    return TRACKS[trackIdx].name;
  }

  function setNightFactor(nf) {
    currentNightFactor = nf;
  }

  return {
    start,
    stop,
    toggle,
    nextTrack,
    getTrackName,
    isEnabled: () => enabled,
    setNightFactor,
  };
}
