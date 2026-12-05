(() => {
  'use strict';
  // Tactile Rough-Stone Peeling ("🪨 开原石 · 擦石皮开窗打灯出高货")
  const C = window.JadeCatalog;
  const A = window.JadeArt;
  const S = 320;

  let cv, g, crust, cg, rare = null, revealed = false, flash = 0;
  let cells = new Uint8Array(144), peeled = 0, dust = [], dragging = false, raf = 0, onState = null;

  function boulderPath(ctx) {
    ctx.beginPath();
    const pts = [
      [162, 34], [228, 48], [272, 102], [282, 174], [254, 242],
      [194, 282], [116, 280], [56, 238], [38, 166], [56, 94], [104, 46]
    ];
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i], p2 = pts[(i + 1) % pts.length];
      ctx.quadraticCurveTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
    }
    ctx.closePath();
  }

  function buildCrust() {
    crust = A.surface(S, S);
    cg = crust.getContext('2d');
    cg.save();
    boulderPath(cg);
    cg.clip();

    // Realistic Burmese "黑乌沙 / 莫西沙" weathered stone rind
    const bg = cg.createRadialGradient(132, 118, 18, 160, 165, 165);
    bg.addColorStop(0, '#6a685c');
    bg.addColorStop(0.55, '#46453c');
    bg.addColorStop(1, '#252622');
    cg.fillStyle = bg;
    cg.fillRect(0, 0, S, S);

    // Organic mineral sand-grain & weathered Burmese "黑乌沙" rock crust
    let sd = 1337 + Math.floor(Math.random() * 9000);
    const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < 65; i++) {
      const x = 40 + rnd() * 240, y = 40 + rnd() * 240, r = 10 + rnd() * 28;
      cg.fillStyle = rnd() > 0.5 ? 'rgba(130,126,112,0.12)' : 'rgba(20,22,19,0.18)';
      cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill();
    }
    for (let i = 0; i < 720; i++) {
      const x = 34 + rnd() * 252, y = 34 + rnd() * 252, r = 0.8 + rnd() * 2.2;
      cg.fillStyle = rnd() > 0.62 ? 'rgba(224,218,198,0.16)' : 'rgba(14,16,14,0.32)';
      cg.beginPath(); cg.arc(x, y, r, 0, Math.PI * 2); cg.fill();
    }

    // Subtle organic "松花/蟒带" mineral hint flecks on skin hinting at inner treasure!
    const hintCol = rare ? rare.color : '#5fe39e';
    cg.globalAlpha = 0.28;
    for (let i = 0; i < 20; i++) {
      const a = rnd() * Math.PI * 2, d = 14 + rnd() * 88;
      cg.fillStyle = hintCol;
      cg.beginPath(); cg.arc(160 + Math.cos(a) * d, 160 + Math.sin(a) * d, 1.8 + rnd() * 3.2, 0, Math.PI * 2); cg.fill();
    }
    cg.globalAlpha = 1;

    // Hairline stone fissures
    cg.strokeStyle = 'rgba(20,22,18,0.42)';
    cg.lineWidth = 1.4;
    cg.beginPath();
    cg.moveTo(84, 96); cg.lineTo(132, 134); cg.lineTo(114, 186);
    cg.moveTo(212, 88); cg.lineTo(186, 146); cg.lineTo(226, 204);
    cg.stroke();
    cg.restore();

    // Outer tactile shadow rim on boulder
    cg.save();
    boulderPath(cg);
    cg.strokeStyle = 'rgba(255,244,214,0.18)';
    cg.lineWidth = 2;
    cg.stroke();
    cg.restore();
  }

  function paint() {
    raf = 0;
    if (!g || !rare) return;
    g.clearRect(0, 0, S, S);

    // Subtle dark velvet spotlight backdrop
    const rad = g.createRadialGradient(160, 160, 24, 160, 160, 154);
    rad.addColorStop(0, revealed ? 'rgba(224,185,99,0.24)' : 'rgba(62,92,76,0.22)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rad; g.fillRect(0, 0, S, S);

    // Inner jade core clipped to boulder silhouette (always gleaming underneath!)
    g.save();
    boulderPath(g);
    g.clip();
    const coreBg = g.createRadialGradient(160, 150, 12, 160, 160, 136);
    coreBg.addColorStop(0, rare.color || '#3ce896');
    coreBg.addColorStop(0.55, '#193b2d');
    coreBg.addColorStop(1, '#0d1914');
    g.fillStyle = coreBg;
    g.fillRect(0, 0, S, S);

    // Hero treasure bead gleaming at the heart of the rough stone!
    const spr = A.getSprite(rare.baseId, 0);
    const bsz = revealed ? 164 : 138;
    g.save();
    g.shadowColor = rare.color || '#ffe38a';
    g.shadowBlur = revealed ? 34 : 16;
    g.drawImage(spr, 160 - bsz / 2, 160 - bsz / 2, bsz, bsz);
    g.restore();

    // Glassy fluorescent rim when revealed
    if (revealed) {
      g.save();
      g.globalCompositeOperation = 'screen';
      const gl = g.createRadialGradient(132, 126, 6, 160, 160, 118);
      gl.addColorStop(0, 'rgba(255,255,244,0.52)');
      gl.addColorStop(0.55, 'rgba(180,255,220,0.18)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gl; g.fillRect(0, 0, S, S);
      g.restore();
    }
    g.restore();

    // Unpeeled stone crust overlay (until revealed!)
    if (!revealed && crust) g.drawImage(crust, 0, 0);

    // Flying rock dust particles
    if (dust.length) {
      const keep = [];
      for (const p of dust) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= 0.045;
        if (p.life <= 0) continue;
        keep.push(p);
        g.fillStyle = `rgba(${p.col},${p.life.toFixed(2)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      dust = keep;
      if (dust.length) request();
    }

    // Flashlight reveal burst
    if (flash > 0.02) {
      g.save();
      g.globalCompositeOperation = 'screen';
      g.fillStyle = `rgba(255,248,215,${flash.toFixed(2)})`;
      g.beginPath(); g.arc(160, 160, 152, 0, Math.PI * 2); g.fill();
      g.restore();
      flash *= 0.84;
      request();
    }
  }

  function request() { if (!raf) raf = requestAnimationFrame(paint); }

  function reveal() {
    if (revealed) return;
    revealed = true;
    peeled = 100;
    flash = 0.88;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      dust.push({ x: 160, y: 160, vx: Math.cos(a) * (2.5 + Math.random() * 3.5), vy: Math.sin(a) * (2.5 + Math.random() * 3.5) - 1, r: 2.5 + Math.random() * 2, life: 1, col: '245,222,140' });
    }
    if (window.JadeAudio) JadeAudio.play(rare && (rare.tier === 'UR' || rare.tier === 'SSR') ? 'ssr' : 'close');
    if (onState) onState({ revealed: true, pct: 100, rare });
    request();
  }

  function scratch(x, y) {
    if (revealed || !cg) return;
    cg.save();
    cg.globalCompositeOperation = 'destination-out';
    const rg = cg.createRadialGradient(x, y, 10, x, y, 30);
    rg.addColorStop(0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.7, 'rgba(0,0,0,0.85)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    cg.fillStyle = rg;
    cg.beginPath(); cg.arc(x, y, 30, 0, Math.PI * 2); cg.fill();
    cg.restore();

    // Mark coarse inner cells (x,y within [52..268] -> 12x12 grid = 144 cells)
    const gx = Math.floor((x - 52) / 18), gy = Math.floor((y - 52) / 18);
    let added = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = gx + dx, cy = gy + dy;
        if (cx >= 0 && cx < 12 && cy >= 0 && cy < 12) {
          const idx = cy * 12 + cx;
          if (!cells[idx]) { cells[idx] = 1; added++; }
        }
      }
    }
    if (added > 0) {
      let count = 0;
      for (let i = 0; i < 144; i++) count += cells[i];
      peeled = Math.min(100, Math.round((count / 108) * 100));
    }

    // Spawn mineral dust
    for (let i = 0; i < 3; i++) {
      dust.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2, r: 1.8 + Math.random() * 2, life: 0.9, col: '188,184,168' });
    }
    if (window.JadeAudio) JadeAudio.play('scrape');
    if (peeled >= 52) reveal();
    else if (onState) onState({ revealed: false, pct: peeled, rare });
    request();
  }

  function bindCanvas(canvasEl) {
    if (cv === canvasEl) return;
    cv = canvasEl;
    cv.width = S; cv.height = S;
    g = cv.getContext('2d');
    const pt = e => {
      const b = cv.getBoundingClientRect();
      return [(e.clientX - b.left) * S / b.width, (e.clientY - b.top) * S / b.height];
    };
    cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); dragging = true;
      const [x, y] = pt(e); scratch(x, y);
      try { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (_) {}
    });
    cv.addEventListener('pointermove', e => {
      if (!dragging) return;
      const [x, y] = pt(e); scratch(x, y);
    });
    const stop = () => { dragging = false; };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);
    window.addEventListener('pointerup', stop);
    window.addEventListener('blur', stop);
  }

  function start(canvasEl, callback) {
    onState = callback;
    bindCanvas(canvasEl);
    rare = C.rollRare();
    revealed = false;
    flash = 0;
    peeled = 0;
    cells = new Uint8Array(144);
    dust = [];
    buildCrust();
    if (onState) onState({ revealed: false, pct: 0, rare });
    request();
  }

  window.JadeRough = { start, reveal, current: () => (revealed ? rare : null) };
})();
