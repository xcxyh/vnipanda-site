(() => {
  'use strict';
  // Real crystalline jade & gold clink ASMR synthesizer + native micro-haptics (zero external files!)
  let ctx, enabled = true, lastRub = 0, lastScrape = 0, lastHaptic = 0;

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Tactile micro-haptics (supports XHS SDK vibrateShort + standard navigator.vibrate)
  function haptic(style = 'light') {
    const now = performance.now();
    if (now - lastHaptic < 48) return;
    lastHaptic = now;
    try {
      const x = window.xhs;
      if (x && typeof x.vibrateShort === 'function') { x.vibrateShort({ type: style }); return; }
      if (x && x.miniTool && typeof x.miniTool.vibrateShort === 'function') { x.miniTool.vibrateShort({ type: style }); return; }
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(style === 'heavy' ? 24 : style === 'medium' ? 14 : 8);
      }
    } catch (_) {}
  }

  function partial(freq, delay, dur, gain, type = 'sine') {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.01);
  }

  function play(type, variant = 0) {
    if (type === 'jade' || type === 'crystal' || type === 'gold') haptic('light');
    else if (type === 'close' || type === 'patina' || type === 'ssr') haptic('medium');
    else if (type === 'rub' || type === 'scrape') haptic('light');

    if (!enabled || document.hidden || !unlock()) return;
    const jitter = 0.96 + ((variant * 7 + Math.random() * 5) % 9) * 0.012;

    if (type === 'jade') {
      partial(2480 * jitter, 0, 0.14, 0.15, 'sine');
      partial(4180 * jitter, 0, 0.09, 0.09, 'sine');
      partial(6320 * jitter, 0.002, 0.045, 0.045, 'triangle');
      partial(1320 * jitter, 0, 0.05, 0.06, 'sine');
    } else if (type === 'crystal') {
      partial(3120 * jitter, 0, 0.17, 0.14, 'sine');
      partial(5420 * jitter, 0, 0.11, 0.08, 'sine');
      partial(7850 * jitter, 0.002, 0.05, 0.035, 'triangle');
    } else if (type === 'gold') {
      partial(3650 * jitter, 0, 0.24, 0.13, 'sine');
      partial(5180 * jitter, 0.004, 0.18, 0.075, 'triangle');
      partial(2240 * jitter, 0, 0.12, 0.07, 'sine');
    } else if (type === 'rub') {
      if (ctx.currentTime - lastRub < 0.075) return;
      lastRub = ctx.currentTime;
      const f = (2200 + Math.random() * 900);
      partial(f, 0, 0.085, 0.09, 'sine');
      partial(f * 1.68, 0.003, 0.055, 0.05, 'sine');
    } else if (type === 'scrape') {
      // Crisp mineral sandpapering sound when peeling rough jade boulder crust!
      if (ctx.currentTime - lastScrape < 0.065) return;
      lastScrape = ctx.currentTime;
      const f = 920 + Math.random() * 780;
      partial(f, 0, 0.05, 0.07, 'triangle');
      partial(f * 2.1, 0.004, 0.04, 0.045, 'sawtooth');
    } else if (type === 'ssr') {
      // Luminous imperial jade treasure fanfare!
      [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((f, i) => {
        partial(f, i * 0.055, 0.52, 0.12, 'sine');
        partial(f * 2, i * 0.055 + 0.008, 0.28, 0.05, 'triangle');
      });
    } else if (type === 'close') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        partial(f * 2, i * 0.055, 0.34, 0.10, 'sine');
        partial(f * 3, i * 0.055, 0.18, 0.04, 'triangle');
      });
    } else if (type === 'patina') {
      [587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        partial(f * 1.5, i * 0.06, 0.42, 0.11, 'sine');
        partial(f * 3, i * 0.06 + 0.01, 0.22, 0.045, 'triangle');
      });
    } else if (type === 'pop') {
      partial(760, 0, 0.07, 0.09, 'sine');
      partial(480, 0.015, 0.06, 0.06, 'sine');
    } else if (type === 'shutter') {
      partial(2600, 0, 0.06, 0.12, 'triangle');
      partial(1800, 0.05, 0.09, 0.08, 'sine');
    }
  }

  window.JadeAudio = { unlock, play, haptic, set: on => { enabled = on; } };
})();
