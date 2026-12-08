(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});

  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let muted = BA.Storage ? BA.Storage.isMuted() : false;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.65;
      masterGain.connect(ctx.destination);

      // Pre-build 1.5s white noise buffer for explosions, snares, sparks, crumble
      const sampleRate = ctx.sampleRate;
      const len = Math.floor(sampleRate * 1.5);
      noiseBuffer = ctx.createBuffer(1, len, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return ctx;
    } catch (_) {
      ctx = null;
      return null;
    }
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    return c;
  }

  function ready() {
    if (muted) return false;
    const c = unlock();
    return Boolean(c && masterGain);
  }

  function playTone(freqStart, freqEnd, dur, type, vol, startTime) {
    if (!ready()) return;
    const t = startTime || ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    }
    g.gain.setValueAtTime(Math.max(0.0001, vol || 0.2), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playNoise(dur, filterFreq, filterType, vol, startTime) {
    if (!ready() || !noiseBuffer) return;
    const t = startTime || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType || 'lowpass';
    filter.frequency.setValueAtTime(filterFreq || 800, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, vol || 0.2), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  const Audio = {
    unlock,

    getContext() {
      return ensureContext();
    },

    now() {
      const c = ensureContext();
      return c ? c.currentTime : 0;
    },

    isMuted() {
      return muted;
    },

    setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      if (BA.Storage) BA.Storage.setMuted(muted);
      if (masterGain && ctx) {
        masterGain.gain.setValueAtTime(muted ? 0 : 0.65, ctx.currentTime);
      }
    },

    playBlast(intensity = 1) {
      if (!ready()) return;
      const mag = Math.min(1.5, Math.max(0.4, intensity));
      const t = ctx.currentTime;
      playTone(150 * mag, 34, 0.34, 'triangle', 0.45 * mag, t);
      playTone(95, 28, 0.28, 'sine', 0.4 * mag, t);
      playNoise(0.32, 950, 'lowpass', 0.42 * mag, t);
    },

    playImplode(intensity = 1) {
      if (!ready()) return;
      const mag = Math.min(1.5, Math.max(0.4, intensity));
      const t = ctx.currentTime;
      // Reverse-suck sweep + deep sub pop
      playTone(65, 420, 0.16, 'sawtooth', 0.2 * mag, t);
      playTone(320, 48, 0.22, 'sine', 0.36 * mag, t + 0.08);
      playNoise(0.18, 1800, 'bandpass', 0.22 * mag, t);
    },

    playFuseTick() {
      if (!ready()) return;
      playNoise(0.035, 3200, 'highpass', 0.08);
    },

    playSpark() {
      if (!ready()) return;
      playTone(920, 1450, 0.06, 'sine', 0.09);
      playNoise(0.05, 4200, 'highpass', 0.06);
    },

    playJump() {
      if (!ready()) return;
      playTone(210, 420, 0.11, 'sine', 0.16);
    },

    playLand() {
      if (!ready()) return;
      playTone(130, 60, 0.07, 'triangle', 0.12);
    },

    playSwitch() {
      if (!ready()) return;
      const t = ctx.currentTime;
      playTone(520, 780, 0.08, 'square', 0.14, t);
      playTone(780, 1040, 0.1, 'triangle', 0.14, t + 0.05);
    },

    playCollect() {
      if (!ready()) return;
      const t = ctx.currentTime;
      playTone(660, 880, 0.08, 'sine', 0.17, t);
      playTone(990, 1320, 0.14, 'triangle', 0.16, t + 0.06);
    },

    playRockBreak() {
      if (!ready()) return;
      playNoise(0.16, 620, 'bandpass', 0.22);
      playTone(140, 55, 0.12, 'square', 0.16);
    },

    playClink() {
      if (!ready()) return;
      const t = ctx.currentTime;
      playTone(1650, 1480, 0.12, 'sine', 0.2, t);
      playTone(2340, 2100, 0.14, 'triangle', 0.14, t + 0.02);
    },

    playShatter() {
      if (!ready()) return;
      const t = ctx.currentTime;
      playNoise(0.28, 3600, 'highpass', 0.34, t);
      playTone(1900, 740, 0.16, 'sawtooth', 0.2, t);
      playTone(1320, 480, 0.2, 'triangle', 0.18, t + 0.04);
    },

    playWin() {
      if (!ready()) return;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        playTone(f, f, 0.22, 'triangle', 0.2, t + idx * 0.09);
      });
    },

    playFail() {
      if (!ready()) return;
      const t = ctx.currentTime;
      playTone(320, 170, 0.2, 'sawtooth', 0.18, t);
      playTone(190, 95, 0.32, 'triangle', 0.22, t + 0.14);
    },

    playUiClick() {
      if (!ready()) return;
      playTone(720, 880, 0.045, 'sine', 0.11);
    },

    // Sample-accurate scheduled rhythm instruments for BEATBLAST
    scheduleKick(when) {
      if (!ready()) return;
      const t = when || ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.22);
    },

    scheduleSnare(when) {
      if (!ready()) return;
      const t = when || ctx.currentTime;
      playNoise(0.14, 1800, 'highpass', 0.24, t);
      playTone(210, 115, 0.09, 'triangle', 0.2, t);
    },

    scheduleHat(when, accent) {
      if (!ready()) return;
      const t = when || ctx.currentTime;
      playNoise(accent ? 0.08 : 0.045, 5800, 'highpass', accent ? 0.13 : 0.075, t);
    },

    scheduleBass(when, freq, dur) {
      if (!ready()) return;
      const t = when || ctx.currentTime;
      const d = dur || 0.22;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq || 110, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + d);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(filter);
      filter.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + d + 0.02);
    },

    scheduleDrop(when) {
      if (!ready()) return;
      const t = when || ctx.currentTime;
      playTone(170, 38, 0.32, 'triangle', 0.42, t);
      playNoise(0.24, 1100, 'lowpass', 0.3, t);
    }
  };

  BA.Audio = Audio;
})(typeof window !== 'undefined' ? window : globalThis);
