(() => {
  'use strict';
  // 《玉佩叮咚》 · Gentle Chinese pentatonic guzheng & celadon chime BGM (72 BPM, zero MP3 bloat)
  const seq = [
    64, 67, 69, 72, 76, 72, 69, 67,
    62, 64, 67, 72, 74, 72, 69, 64,
    60, 64, 67, 72, 76, 79, 76, 72,
    62, 67, 69, 74, 72, 69, 67, 64
  ];
  const bass = [48, 0, 55, 0, 45, 0, 52, 0, 50, 0, 57, 0, 43, 0, 55, 0];
  let enabled = true, active = false, present = true, timer = 0, step = 0, next = 0, bus, ctx;
  const beat = 60 / 138;

  function pluck(midi, t, dur, gain, bright) {
    if (!midi) return;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = bright ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function pump() {
    if (next < ctx.currentTime - 0.2) next = ctx.currentTime + 0.02;
    while (next < ctx.currentTime + 0.18) {
      const m = seq[step % seq.length];
      pluck(m, next, 0.85, 0.058, false);
      if (step % 4 === 0) pluck(m + 12, next + 0.01, 0.45, 0.018, true);
      const b = bass[Math.floor(step / 2) % bass.length];
      if (step % 2 === 0 && b) pluck(b, next, 0.95, 0.055, false);
      next += beat;
      step = (step + 1) % 32;
    }
  }

  function sync() {
    if (!enabled || !present || !active || document.hidden) {
      if (timer) { clearInterval(timer); timer = 0; if (bus) { bus.disconnect(); bus = null; } }
      return;
    }
    if (timer) return;
    ctx = JadeAudio.unlock();
    if (!ctx) return;
    bus = ctx.createGain();
    bus.gain.value = 0.65;
    bus.connect(ctx.destination);
    next = ctx.currentTime + 0.04;
    pump();
    timer = setInterval(pump, 90);
  }

  function gesture() { active = true; sync(); }
  document.addEventListener('pointerdown', gesture, { capture: true, passive: true });
  document.addEventListener('keydown', gesture);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { present = false; sync(); });
  window.addEventListener('pageshow', () => { present = true; sync(); });
  window.JadeMusic = { set(on) { enabled = on; sync(); } };
})();
