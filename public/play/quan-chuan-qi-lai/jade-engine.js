(() => {
  'use strict';
  // Photorealistic per-pixel FBM mineral/jade/crystal shader engine + live flashlight ("打灯鉴玉") & patina rubbing ("盘玉包浆")!
  const C = window.JadeCatalog;
  const W = 560, H = 560, TAU = Math.PI * 2;
  const spriteCache = new Map();

  function surface(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Fast deterministic 2D value noise & FBM for organic jade moss, cotton, sakura petals, banding
  function h2(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy, seed), b = h2(ix + 1, iy, seed);
    const c = h2(ix, iy + 1, seed), d = h2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, seed) {
    return vnoise(x, y, seed) * 0.54 + vnoise(x * 2.13, y * 2.13, seed + 19) * 0.30 + vnoise(x * 4.31, y * 4.31, seed + 47) * 0.16;
  }
  function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
  function mix(a, b, t) { return a + (b - a) * t; }

  // Material optical presets [baseRGB, subsurfaceRGB, inclusionRGB, glossPower, translucency, seed]
  const MATS = {
    imperial:  { b:[28,158,92],   s:[155,255,198], inc:[12,88,48],   g:52, tr:0.86, mode:'moss',   seed:11 },
    moss:      { b:[158,214,186], s:[232,255,244], inc:[22,126,82],  g:56, tr:0.90, mode:'moss',   seed:23 },
    mutton:    { b:[236,230,214], s:[255,253,244], inc:[208,198,176],g:24, tr:0.74, mode:'fat',    seed:37 },
    russet:    { b:[234,225,205], s:[255,248,232], inc:[182,84,42],  g:28, tr:0.70, mode:'russet', seed:41 },
    qingshui:  { b:[138,208,208], s:[224,255,254], inc:[74,158,162], g:54, tr:0.90, mode:'water',  seed:53 },
    spring:    { b:[186,154,214], s:[242,230,255], inc:[78,176,128], g:48, tr:0.84, mode:'moss',   seed:67 },
    spinach:   { b:[32,108,66],   s:[108,210,142], inc:[10,44,24],   g:44, tr:0.68, mode:'speck',  seed:73 },
    moonstone: { b:[218,226,238], s:[246,251,255], inc:[95,182,255], g:58, tr:0.86, mode:'moon',   seed:83 },
    rutile:    { b:[235,212,158], s:[255,248,214], inc:[232,168,28], g:64, tr:0.92, mode:'rutile', seed:97 },
    phantom:   { b:[214,234,224], s:[244,255,248], inc:[26,118,74],  g:60, tr:0.92, mode:'phantom',seed:109 },
    sakura:    { b:[236,192,198], s:[255,240,242], inc:[255,248,248],g:44, tr:0.82, mode:'sakura', seed:127 },
    rose:      { b:[242,174,196], s:[255,236,244], inc:[255,218,230],g:50, tr:0.88, mode:'silk',   seed:139 },
    strawberry:{ b:[226,116,142], s:[255,214,224], inc:[176,28,58],  g:56, tr:0.88, mode:'berry',  seed:151 },
    amethyst:  { b:[136,88,196],  s:[224,196,255], inc:[78,34,132],  g:62, tr:0.88, mode:'crack',  seed:163 },
    nanhong:   { b:[210,64,46],   s:[255,152,126], inc:[246,196,178],g:42, tr:0.72, mode:'band',   seed:173 },
    amber:     { b:[226,158,36],  s:[255,232,138], inc:[255,216,96], g:38, tr:0.78, mode:'cloud',  seed:181 },
    lapis:     { b:[34,66,154],   s:[92,136,232],  inc:[242,202,94], g:32, tr:0.35, mode:'lapis',  seed:193 },
    turquoise: { b:[68,186,184],  s:[156,238,234], inc:[52,44,36],   g:34, tr:0.30, mode:'turq',   seed:199 },
    obsidian:  { b:[26,28,36],    s:[78,92,114],   inc:[88,196,192], g:72, tr:0.25, mode:'eye',    seed:211 },
    alashan:   { b:[202,166,136], s:[246,228,208], inc:[146,102,74], g:26, tr:0.46, mode:'band',   seed:223 },
    gold:      { b:[226,176,66],  s:[255,244,186], inc:[146,98,18],  g:40, tr:0.20, mode:'gold',   seed:233 }
  };

  // Render true photographic pixel-shaded natural stone / jade sphere or barrel or spacer!
  function renderStonePixel(matKey, shape, variantSeed) {
    const cacheKey = matKey + '/' + shape + '/' + variantSeed;
    if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey);
    const M = MATS[matKey] || MATS.moss;
    const S = 112, half = S / 2;
    const cv = surface(S, S), g = cv.getContext('2d');
    const img = g.createImageData(S, S), d = img.data;
    const seed = M.seed + variantSeed * 31;

    const rx = shape === 'spacer' ? 24 : shape === 'barrel' ? 40 : 45;
    const ry = shape === 'spacer' ? 41 : shape === 'barrel' ? 47 : 45;

    // Studio key light from top-left (-0.42, -0.52, 0.74) + subsurface exit light bottom-right
    const lx = -0.44, ly = -0.52, lz = 0.73;
    const hx = -0.25, hy = -0.30, hz = 0.92; // Blinn-Phong half vector

    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const nx0 = (x - half) / rx;
        const ny0 = (y - half) / ry;
        let dist2 = shape === 'barrel'
          ? Math.pow(Math.abs(nx0), 2.5) + Math.pow(Math.abs(ny0), 2.2)
          : shape === 'spacer'
            ? Math.pow(Math.abs(nx0), 2.8) + Math.pow(Math.abs(ny0), 2.0)
            : nx0 * nx0 + ny0 * ny0;

        const idx = (y * S + x) * 4;
        if (dist2 >= 1) { d[idx + 3] = 0; continue; }

        const nz = Math.sqrt(Math.max(0.001, 1 - dist2));
        const len = Math.hypot(nx0, ny0, nz);
        const nx = nx0 / len, ny = ny0 / len, nzz = nz / len;

        // 3D-mapped organic mineral coordinates (warped by sphere curvature!)
        const u = nx * 2.2 + 3.1, v = ny * 2.2 + 2.7;
        const n1 = fbm(u, v, seed);
        const n2 = fbm(u * 1.9 + n1 * 1.4, v * 1.9 - n1 * 1.2, seed + 7);

        let cr = M.b[0], cg = M.b[1], cb = M.b[2];

        // Mineral-specific realistic geological patterns!
        if (M.mode === 'moss') {
          const wisp = Math.max(0, (n2 - 0.50) * 2.7);
          const cotton = Math.max(0, (n1 - 0.58) * 1.6);
          cr = mix(cr, M.inc[0], Math.min(0.82, wisp));
          cg = mix(cg, M.inc[1], Math.min(0.82, wisp));
          cb = mix(cb, M.inc[2], Math.min(0.82, wisp));
          cr = mix(cr, 252, cotton * 0.32); cg = mix(cg, 255, cotton * 0.34); cb = mix(cb, 250, cotton * 0.30);
        } else if (M.mode === 'russet') {
          // Hotan jade warm russet skin (枣红皮) on top-right edge!
          const skin = Math.max(0, Math.min(1, (nx * 0.65 - ny * 0.55 + n1 * 0.65 - 0.25) * 2.1));
          cr = mix(cr, M.inc[0], skin * 0.85); cg = mix(cg, M.inc[1], skin * 0.85); cb = mix(cb, M.inc[2], skin * 0.85);
        } else if (M.mode === 'phantom') {
          // Green phantom crystal (绿幽灵聚宝盆) — dense mineral garden on lower half!
          const garden = Math.max(0, Math.min(1, (ny + 0.15 + (n2 - 0.5) * 0.65) * 2.2));
          cr = mix(cr, M.inc[0], garden * 0.88); cg = mix(cg, M.inc[1], garden * 0.88); cb = mix(cb, M.inc[2], garden * 0.88);
        } else if (M.mode === 'sakura') {
          // Sakura agate floating white-pink petals
          const petal = Math.pow(Math.max(0, n2 - 0.48) * 2.1, 1.4);
          cr = mix(cr, 255, Math.min(0.85, petal)); cg = mix(cg, 244, Math.min(0.85, petal)); cb = mix(cb, 246, Math.min(0.85, petal));
        } else if (M.mode === 'band') {
          const wave = 0.5 + 0.5 * Math.sin((u * 2.8 + v * 1.4 + n1 * 3.8) * 2.2);
          cr = mix(cr, M.inc[0], wave * 0.45); cg = mix(cg, M.inc[1], wave * 0.45); cb = mix(cb, M.inc[2], wave * 0.45);
        } else if (M.mode === 'cloud') {
          const cMix = Math.max(0, (n2 - 0.38) * 1.7);
          cr = mix(cr, M.inc[0], Math.min(0.75, cMix)); cg = mix(cg, M.inc[1], Math.min(0.75, cMix)); cb = mix(cb, M.inc[2], Math.min(0.75, cMix));
        } else if (M.mode === 'lapis') {
          const py = h2(x >> 1, y >> 1, seed + 5) > 0.965 ? 1 : 0;
          const vein = Math.max(0, (n2 - 0.65) * 2.2);
          cr = mix(cr, 230, vein * 0.35); cg = mix(cg, 232, vein * 0.35); cb = mix(cb, 240, vein * 0.35);
          if (py) { cr = 248; cg = 212; cb = 104; }
        } else if (M.mode === 'turq') {
          // Turquoise iron-line matrix webbing (铁线)
          const web = Math.abs(n2 - 0.5) < 0.026 ? 1 : 0;
          if (web) { cr = mix(cr, M.inc[0], 0.72); cg = mix(cg, M.inc[1], 0.72); cb = mix(cb, M.inc[2], 0.72); }
        } else if (M.mode === 'berry') {
          const dot = h2(x >> 1, y >> 1, seed + 9) > 0.945 ? 1 : 0;
          if (dot) { cr = M.inc[0]; cg = M.inc[1]; cb = M.inc[2]; }
        } else if (M.mode === 'speck') {
          const dot = h2(x >> 1, y >> 1, seed + 13) > 0.95 ? 1 : 0;
          if (dot) { cr = M.inc[0]; cg = M.inc[1]; cb = M.inc[2]; }
        } else if (M.mode === 'moon') {
          // Ethereal blue adularescence band!
          const blueBand = Math.exp(-Math.pow((nx + 0.14) * 3.1 + (ny - 0.12) * 1.4, 2));
          cr = mix(cr, M.inc[0], blueBand * 0.72); cg = mix(cg, M.inc[1], blueBand * 0.78); cb = mix(cb, M.inc[2], blueBand * 0.92);
        } else if (M.mode === 'eye') {
          const rEye = Math.hypot(nx - 0.18, ny - 0.16);
          const ring = Math.exp(-Math.pow((rEye - 0.34) * 9, 2));
          cr = mix(cr, 95, ring * 0.45); cg = mix(cg, 198, ring * 0.55); cb = mix(cb, 205, ring * 0.65);
        } else if (M.mode === 'gold') {
          // Vintage brushed satin gold (古法磨砂金)
          const grain = (h2(x, y, seed) - 0.5) * 18;
          cr += grain; cg += grain * 0.85; cb += grain * 0.4;
        } else if (M.mode === 'crack') {
          const crack = Math.abs(n2 - 0.52) < 0.018 ? 0.55 : 0;
          cr = mix(cr, 255, crack); cg = mix(cg, 248, crack); cb = mix(cb, 255, crack);
        } else {
          cr = mix(cr, M.inc[0], (n1 - 0.5) * 0.38); cg = mix(cg, M.inc[1], (n1 - 0.5) * 0.38); cb = mix(cb, M.inc[2], (n1 - 0.5) * 0.38);
        }

        // Physical lighting: diffuse + jade subsurface caustic exit glow + rim Fresnel + crisp studio window specular!
        const ndl = Math.max(0, nx * lx + ny * ly + nzz * lz);
        const shade = M.mode === 'gold' ? (0.42 + 0.72 * ndl) : (0.50 + 0.52 * ndl);

        // Subsurface light transmission exiting the opposite side of translucent jade!
        const backDist = Math.hypot(nx - 0.32, ny - 0.34);
        const sss = Math.max(0, 1 - backDist * 1.18) * M.tr * (0.55 + 0.45 * n1);

        // Fresnel rim reflection (glassy jade edge)
        const fresnel = Math.pow(1 - nzz, 2.8) * (0.28 + M.tr * 0.25);

        // Specular highlight
        const ndh = Math.max(0, nx * hx + ny * hy + nzz * hz);
        const spec = Math.pow(ndh, M.g) * (M.mode === 'gold' ? 0.75 : M.mode === 'fat' ? 0.45 : 0.92);
        // Crisp studio softbox reflection spot
        const boxSpec = (nx > -0.52 && nx < -0.18 && ny > -0.58 && ny < -0.26) ? Math.pow(Math.max(0, ndh), 14) * 0.45 : 0;

        let r = cr * shade + M.s[0] * sss * 0.58 + (255 - cr * 0.35) * (spec + boxSpec + fresnel * 0.45);
        let gr = cg * shade + M.s[1] * sss * 0.58 + (255 - cg * 0.35) * (spec + boxSpec + fresnel * 0.45);
        let b = cb * shade + M.s[2] * sss * 0.58 + (255 - cb * 0.35) * (spec + boxSpec + fresnel * 0.45);

        // Subtle dark ambient occlusion right at the silhouette edge so beads pop against ANY background
        const edgeAA = Math.min(1, (1 - dist2) * 14);
        const rimDark = 0.80 + 0.20 * Math.min(1, nzz * 2.4);

        d[idx] = clamp(r * rimDark);
        d[idx + 1] = clamp(gr * rimDark);
        d[idx + 2] = clamp(b * rimDark);
        d[idx + 3] = clamp(edgeAA * 255);
      }
    }
    g.putImageData(img, 0, 0);

    // Extra overlay for Gold Rutilated Quartz (金发晶真实发丝!)
    if (M.mode === 'rutile') {
      g.save();
      g.beginPath(); g.arc(half, half, rx - 2, 0, TAU); g.clip();
      for (let i = 0; i < 18; i++) {
        const a = 0.25 + (h2(i, 1, seed) - 0.5) * 1.1;
        const off = (h2(i, 2, seed) - 0.5) * 62;
        g.strokeStyle = i % 3 === 0 ? 'rgba(255,244,175,0.88)' : 'rgba(218,154,24,0.72)';
        g.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
        g.beginPath();
        g.moveTo(half - Math.cos(a) * 50 + off * 0.4, half - Math.sin(a) * 50 + off * 0.5);
        g.lineTo(half + Math.cos(a) * 50 + off * 0.4, half + Math.sin(a) * 50 + off * 0.5);
        g.stroke();
      }
      g.restore();
    }

    spriteCache.set(cacheKey, cv);
    return cv;
  }

  function renderAccentSprite(id) {
    const cacheKey = 'accent/' + id;
    if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey);
    const S = 128, cx = 64, cy = 64;
    const cv = surface(S, S), g = cv.getContext('2d');

    if (id === 'jade-donut') {
      // Sculpted Imperial Emerald Peace Buckle using real pixel-jade texture!
      const base = renderStonePixel('imperial', 'round', 0);
      g.save();
      g.beginPath(); g.arc(cx, cy, 52, 0, TAU); g.arc(cx, cy, 17, 0, TAU, true); g.clip('evenodd');
      g.drawImage(base, 6, 6, 116, 116);
      g.strokeStyle = 'rgba(255,255,255,0.68)'; g.lineWidth = 4;
      g.beginPath(); g.arc(cx - 2, cy - 2, 36, 3.3, 4.9); g.stroke();
      g.restore();
      // Gold clasp loop
      g.strokeStyle = '#e0ae3c'; g.lineWidth = 4.5;
      g.beginPath(); g.arc(cx, cy - 51, 8, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(14,54,32,0.28)'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(cx, cy, 52, 0, TAU); g.stroke();
      g.beginPath(); g.arc(cx, cy, 17, 0, TAU); g.stroke();
    } else if (id === 'jade-lotus') {
      // Carved Mutton-Fat Jade Lotus Pod (白玉莲蓬)
      const base = renderStonePixel('mutton', 'round', 1);
      g.save();
      g.beginPath(); g.ellipse(cx, cy + 4, 42, 46, 0, 0, TAU); g.clip();
      g.drawImage(base, 12, 12, 104, 104);
      // Carved vertical lotus grooves
      g.strokeStyle = 'rgba(166,152,126,0.45)'; g.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(cx + i * 14, cy - 38); g.quadraticCurveTo(cx + i * 18, cy + 4, cx + i * 10, cy + 46); g.stroke();
      }
      g.restore();
      // Tiny golden lotus seeds on top
      [[-12,-24],[0,-28],[12,-24],[-6,-16],[6,-16]].forEach(([dx, dy]) => {
        g.fillStyle = '#e5b84b'; g.beginPath(); g.arc(cx + dx, cy + dy, 3.4, 0, TAU); g.fill();
      });
    } else if (id === 'jade-butterfly') {
      const base = renderStonePixel('mutton', 'round', 2);
      g.save();
      for (const s of [-1, 1]) {
        g.save();
        g.beginPath();
        g.moveTo(cx, cy - 5);
        g.bezierCurveTo(cx + s * 22, cy - 48, cx + s * 58, cy - 34, cx + s * 46, cy - 2);
        g.bezierCurveTo(cx + s * 52, cy + 30, cx + s * 20, cy + 44, cx, cy + 12);
        g.closePath();
        g.save(); g.clip(); g.drawImage(base, 4, 4, 120, 120); g.restore();
        g.strokeStyle = 'rgba(176,162,138,0.65)'; g.lineWidth = 2; g.stroke();
        g.restore();
      }
      const gg = g.createLinearGradient(cx - 5, cy - 22, cx + 5, cy + 22);
      gg.addColorStop(0, '#fff2b0'); gg.addColorStop(0.5, '#dfb03c'); gg.addColorStop(1, '#9d6d18');
      g.fillStyle = gg; g.beginPath(); g.ellipse(cx, cy + 2, 5.5, 22, 0, 0, TAU); g.fill();
      g.restore();
    } else if (id === 'gold-ingot') {
      const topG = g.createRadialGradient(cx - 8, cy - 16, 3, cx, cy - 6, 26);
      topG.addColorStop(0, '#fffce0'); topG.addColorStop(0.5, '#f6c84d'); topG.addColorStop(1, '#b37a18');
      g.fillStyle = topG; g.beginPath(); g.ellipse(cx, cy - 8, 22, 17, 0, 0, TAU); g.fill();
      const boat = g.createLinearGradient(cx - 50, cy - 12, cx + 50, cy + 32);
      boat.addColorStop(0, '#ffe896'); boat.addColorStop(0.35, '#f5c242'); boat.addColorStop(0.7, '#c78b1e'); boat.addColorStop(1, '#f7d165');
      g.fillStyle = boat; g.strokeStyle = '#996610'; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx - 50, cy - 8); g.quadraticCurveTo(cx, cy + 8, cx + 50, cy - 8);
      g.quadraticCurveTo(cx + 44, cy + 32, cx, cy + 34); g.quadraticCurveTo(cx - 44, cy + 32, cx - 50, cy - 8);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,235,0.72)'; g.beginPath(); g.ellipse(cx - 18, cy + 12, 16, 5, 0.2, 0, TAU); g.fill();
    }
    spriteCache.set(cacheKey, cv);
    return cv;
  }

  function getSprite(id, variant = 0) {
    const it = C.byId[id];
    if (!it) return surface(112, 112);
    if (['donut', 'lotus', 'butterfly', 'ingot'].includes(it.shape)) return renderAccentSprite(id);
    return renderStonePixel(it.mat, it.shape, variant % 3);
  }

  class Engine {
    constructor(canvas, onChange) {
      this.canvas = canvas;
      canvas.width = W; canvas.height = H;
      this.onChange = onChange || function() {};
      this.bgTheme = 'dark'; // 'dark' | 'wood' | 'moss' | 'linen'
      this.items = []; // [{id, variant, born, bounce, fromX, fromY, rare?}]
      this.rotation = 0;
      this.angVel = 0;
      this.patina = 0;
      this.view3D = false;
      this.pitch = 0;       // 0 (top-down) -> 1.12 rad (~64 deg showcase tilt)
      this.targetPitch = 0;
      this.yawVel = 0;
      this.pitchVel = 0;
      this.torchOn = false;
      this.torchX = W / 2;
      this.torchY = H / 2 - 154;
      this.fx = [];
      this.autoTimer = 0;
      this.autoQueue = null;
      this.frame = 0;
      this.request();
    }

    maxSlots() { return 16; }
    isFull() { return this.items.length >= 16; }

    set3D(on) {
      this.view3D = !!on;
      this.targetPitch = this.view3D ? 0.78 : 0;
      if (this.view3D) this.yawVel = 0.032; // gentle luxury turntable sweep on enter!
      this.notify();
    }

    orbit(dx, dy) {
      this.rotation += dx * 0.011;
      this.yawVel = Math.max(-0.18, Math.min(0.18, dx * 0.008));
      this.targetPitch = Math.max(0.08, Math.min(1.12, this.targetPitch + dy * 0.0085));
      this.pitch = this.targetPitch;
      this.request();
    }

    project3D(x3, y3, z3) {
      const cx = W / 2, cy = H / 2 + Math.sin(this.pitch) * 14;
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const ry = y3 * cp - z3 * sp;
      const rz = y3 * sp + z3 * cp;
      const focal = 960;
      const scale = focal / (focal - rz);
      return { x: cx + x3 * scale, y: cy + ry * scale, z: rz, scale };
    }

    slotPos(index, rot) {
      const R = 166;
      const a = -Math.PI / 2 + (index / 16) * TAU + (rot || 0);
      const x3 = Math.cos(a) * R, y3 = Math.sin(a) * R;
      const p = this.project3D(x3, y3, 18);
      return { x: p.x, y: p.y, z: p.z, scale: p.scale, angle: a };
    }

    spawnSpark(x, y, color, big) {
      const now = performance.now();
      this.fx.push({ kind:'ring', x, y, born:now, dur: big ? 460 : 320, r0:14, r1: big ? 74 : 44, color: color || 'rgba(255,244,205,0.82)' });
      const n = big ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + Math.random() * 0.4;
        const sp = (big ? 38 : 20) + Math.random() * 24;
        this.fx.push({ kind:'star', x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, born:now, dur: big ? 480 : 350, s: big ? 7 : 4.5, color: i % 2 ? '#ffe38a' : '#fffdf4' });
      }
      this.request();
    }

    add(id, fromX, fromY, rare) {
      if (this.items.length >= 16 || !C.byId[id]) return false;
      const now = performance.now();
      const idx = this.items.length;
      const pos = this.slotPos(idx, this.rotation);
      this.items.push({ id, variant: idx % 3, born: now, bounce: 0, fromX: fromX || W / 2, fromY: fromY || H - 20, rare: rare || null });
      if (idx > 0) this.items[idx - 1].bounce = now;
      this.spawnSpark(pos.x, pos.y, rare ? rare.color : '#e8fff2', this.items.length === 16 || !!rare);
      this.notify();
      return true;
    }

    addRare(rare) {
      if (!rare || !C.byId[rare.baseId]) return false;
      if (!this.isFull()) return this.add(rare.baseId, W / 2, H / 2, rare);
      // If full, replace the last non-rare bead (or index 0) so treasure always fits!
      let target = -1;
      for (let i = this.items.length - 1; i >= 0; i--) {
        if (!this.items[i].rare) { target = i; break; }
      }
      if (target < 0) target = this.items.length - 1;
      const now = performance.now();
      const pos = this.slotPos(target, this.rotation);
      this.items[target] = { id: rare.baseId, variant: target % 3, born: now, bounce: 0, fromX: W / 2, fromY: H / 2, rare };
      this.spawnSpark(pos.x, pos.y, rare.color || '#ffe38a', true);
      this.notify();
      return true;
    }

    removeAt(idx) {
      if (idx < 0 || idx >= this.items.length) return false;
      this.items.splice(idx, 1);
      this.notify();
      return true;
    }

    hitTest(x, y) {
      // Check front-most beads first in 3D depth order
      const list = this.items.map((_, i) => ({ i, p: this.slotPos(i, this.rotation) })).sort((a, b) => b.p.z - a.p.z);
      for (const e of list) {
        if (Math.hypot(e.p.x - x, e.p.y - y) < 34 * e.p.scale) return e.i;
      }
      return -1;
    }

    undo() { this.stopAuto(); if (!this.items.length) return false; this.items.pop(); this.notify(); return true; }
    clear() { this.stopAuto(); this.items = []; this.patina = 0; this.rotation = 0; this.angVel = 0; this.notify(); }
    stopAuto() { if (this.autoTimer) { clearInterval(this.autoTimer); this.autoTimer = 0; } this.autoQueue = null; }

    flushAuto() {
      if (!this.autoQueue) return;
      const q = this.autoQueue;
      this.stopAuto();
      while (q.i < q.seq.length && !this.isFull()) this.add(q.seq[q.i++]);
      if (q.onDone) q.onDone();
    }

    playSequence(seq, bgTheme, onSound, onDone) {
      this.stopAuto(); this.clear();
      if (bgTheme) this.bgTheme = bgTheme;
      const q = { seq, i: 0, onDone };
      this.autoQueue = q;
      const step = () => {
        if (q.i >= q.seq.length || this.isFull()) { this.stopAuto(); if (q.onDone) q.onDone(); return; }
        const id = q.seq[q.i++];
        this.add(id);
        if (onSound) onSound(id, q.i);
      };
      step();
      this.autoTimer = setInterval(step, 88);
    }

    rub(deltaAngle, x, y, onRubSound, onPatinaFull) {
      if (this.items.length < 4) return;
      this.rotation += deltaAngle;
      this.angVel = Math.max(-0.24, Math.min(0.24, deltaAngle * 0.86));
      const prev = this.patina;
      this.patina = Math.min(100, this.patina + Math.min(4.2, Math.abs(deltaAngle) * 14));
      if (Math.abs(deltaAngle) > 0.02) {
        if (onRubSound) onRubSound();
        if (Math.random() < 0.32) this.spawnSpark(x, y, 'rgba(255,244,195,0.75)', false);
      }
      if (prev < 100 && this.patina >= 100) {
        this.spawnSpark(W / 2, H / 2, '#ffe585', true);
        if (onPatinaFull) onPatinaFull();
      }
      this.notify();
    }

    notify() { this.request(); this.onChange(); }
    request() { if (!this.frame) this.frame = requestAnimationFrame(now => { this.frame = 0; this.paint(this.canvas, true, now); }); }

    paint(canvas, live, now) {
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.save();
      g.scale(canvas.width / W, canvas.height / H);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';

      let more = false;
      if (live) {
        if (Math.abs(this.angVel) > 0.0008) { this.rotation += this.angVel; this.angVel *= 0.92; more = true; }
        if (Math.abs(this.yawVel) > 0.0008) { this.rotation += this.yawVel; this.yawVel *= 0.94; more = true; }
        if (Math.abs(this.targetPitch - this.pitch) > 0.002) {
          this.pitch += (this.targetPitch - this.pitch) * 0.16;
          more = true;
        } else {
          this.pitch = this.targetPitch;
        }
      }

      const cx = W / 2, cy = H / 2 + Math.sin(this.pitch) * 14, R = 166;
      const theme = this.bgTheme || 'dark';
      const dark = theme !== 'linen';
      const cosP = Math.max(0.28, Math.cos(this.pitch));
      const sinP = Math.sin(this.pitch);

      // 1) Seamless background on exported snapshot (4 Oriental gallery styles!)
      if (!live) {
        const bg = g.createRadialGradient(cx, cy - 30, 30, cx, cy, 340);
        if (theme === 'wood') { bg.addColorStop(0, '#362319'); bg.addColorStop(0.55, '#22150f'); bg.addColorStop(1, '#140c08'); }
        else if (theme === 'moss') { bg.addColorStop(0, '#24352a'); bg.addColorStop(0.55, '#16231c'); bg.addColorStop(1, '#0d1510'); }
        else if (theme === 'linen') { bg.addColorStop(0, '#fcfaf3'); bg.addColorStop(0.65, '#f0eadc'); bg.addColorStop(1, '#e1d8c5'); }
        else { bg.addColorStop(0, '#23302b'); bg.addColorStop(0.55, '#17211d'); bg.addColorStop(1, '#0e1412'); }
        g.fillStyle = bg; g.fillRect(0, 0, W, H);
      }

      // Sculpted 3D-foreshortened circular Oriental pedestal / dish
      const dishR = 238, dishY = cy + sinP * 8, dishThick = sinP * 26;
      g.save();
      g.shadowColor = dark ? 'rgba(0,0,0,0.62)' : 'rgba(72,62,48,0.18)';
      g.shadowBlur = 28; g.shadowOffsetY = 12 + dishThick * 0.4;
      // 3D pedestal side wall (visible when tilted!)
      if (dishThick > 2) {
        g.fillStyle = theme === 'wood' ? '#1c100a' : theme === 'moss' ? '#121b15' : theme === 'linen' ? '#cfc4af' : '#101815';
        g.beginPath();
        g.ellipse(cx, dishY + dishThick, dishR, dishR * cosP, 0, 0, Math.PI);
        g.lineTo(cx - dishR, dishY);
        g.ellipse(cx, dishY, dishR, dishR * cosP, 0, Math.PI, 0, true);
        g.closePath();
        g.fill();
      }
      g.restore();

      g.save();
      g.translate(cx, dishY);
      g.scale(1, cosP);
      const dish = g.createRadialGradient(-40, -50, 20, 0, 0, 244);
      if (theme === 'wood') {
        dish.addColorStop(0, '#4f3322'); dish.addColorStop(0.68, '#362116'); dish.addColorStop(1, '#23140c');
      } else if (theme === 'moss') {
        dish.addColorStop(0, '#2c3d32'); dish.addColorStop(0.68, '#1e2c23'); dish.addColorStop(1, '#141e18');
      } else if (theme === 'linen') {
        dish.addColorStop(0, '#fffdf7'); dish.addColorStop(0.75, '#f4efe2'); dish.addColorStop(1, '#e5dcc9');
      } else {
        dish.addColorStop(0, '#293832'); dish.addColorStop(0.75, '#1c2722'); dish.addColorStop(1, '#141c19');
      }
      g.fillStyle = dish;
      g.beginPath(); g.arc(0, 0, dishR, 0, TAU); g.fill();

      // Theme-specific subtle surface craft (woodgrain rings / zen moss cushions)
      if (theme === 'wood') {
        g.strokeStyle = 'rgba(224,185,120,0.09)'; g.lineWidth = 1.4;
        for (let r = 46; r < 228; r += 26) { g.beginPath(); g.arc(6, -4, r, 0, TAU); g.stroke(); }
      } else if (theme === 'moss') {
        [[-148, -110, 56], [156, 98, 62], [-125, 134, 48], [138, -124, 44]].forEach(([mx, my, mr]) => {
          const mg = g.createRadialGradient(mx, my, 4, mx, my, mr);
          mg.addColorStop(0, 'rgba(72,148,88,0.34)');
          mg.addColorStop(0.6, 'rgba(42,96,56,0.18)');
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
        });
      }

      // Rim border
      g.strokeStyle = theme === 'wood' ? 'rgba(224,185,112,0.36)' : theme === 'moss' ? 'rgba(138,198,144,0.28)' : dark ? 'rgba(214,192,140,0.26)' : 'rgba(138,154,140,0.36)';
      g.lineWidth = 1.8;
      g.beginPath(); g.arc(0, 0, dishR - 2, 0, TAU); g.stroke();

      // Patina halo on dish
      if (this.patina > 8) {
        const aura = g.createRadialGradient(0, 0, 115, 0, 0, 226);
        const a = (this.patina / 100) * (dark ? 0.28 : 0.22);
        aura.addColorStop(0, `rgba(170,248,208,${a.toFixed(3)})`);
        aura.addColorStop(0.65, `rgba(255,226,142,${(a * 0.68).toFixed(3)})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = aura; g.beginPath(); g.arc(0, 0, 226, 0, TAU); g.fill();
      }
      g.restore();

      // 3D Perspective Silk Elastic Cord (projected along 48 vertices!)
      g.save();
      g.strokeStyle = dark ? 'rgba(228,208,166,0.52)' : 'rgba(155,140,115,0.56)';
      g.lineWidth = 3.5;
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU;
        const p = this.project3D(Math.cos(a) * R, Math.sin(a) * R, 18);
        if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
      }
      g.closePath(); g.stroke();
      g.restore();

      // Subtle empty slot pearls (3D projected)
      for (let i = this.items.length; i < 16; i++) {
        const p = this.slotPos(i, this.rotation);
        g.fillStyle = dark ? 'rgba(214,200,168,0.24)' : 'rgba(128,118,100,0.24)';
        g.beginPath(); g.arc(p.x, p.y, 4 * p.scale, 0, TAU); g.fill();
      }

      // Ultra-minimal center prompt (ONLY 4 chars!)
      if (live && this.items.length === 0) {
        g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = dark ? 'rgba(232,222,198,0.55)' : 'rgba(98,88,74,0.55)';
        g.font = '600 18px "Songti SC","STSong",serif';
        g.fillText('点玉入绳', cx, dishY);
        g.restore();
      }

      // 2) Z-SORTED 3D Bead Rendering (back-to-front so front beads naturally overlap!)
      const baseSz = 78;
      const renderList = this.items.map((item, idx) => {
        const target = this.slotPos(idx, this.rotation);
        let x = target.x, y = target.y, sc = target.scale;
        if (live) {
          const age = (now - item.born) / 240;
          if (age < 1) {
            const u = 1 - Math.pow(1 - Math.max(0, age), 3);
            x = item.fromX + (target.x - item.fromX) * u;
            y = item.fromY + (target.y - item.fromY) * u;
            sc *= age < 0.72 ? (0.76 + 0.34 * (age / 0.72)) : (1.1 - 0.1 * ((age - 0.72) / 0.28));
            more = true;
          } else if (item.bounce && (now - item.bounce) < 210) {
            const bu = (now - item.bounce) / 210;
            const kick = Math.sin(bu * Math.PI) * 5;
            x += Math.cos(target.angle - 1.57) * kick;
            y += Math.sin(target.angle - 1.57) * kick * cosP;
            more = true;
          }
        }
        return { item, idx, target, x, y, z: target.z, sc };
      }).sort((a, b) => a.z - b.z);

      // Visible Before/After Patina Evolution:
      // 0% -> subtle raw matte frost ("新料微雾") that visibly melts away as you polish -> 100% glassy 起莹光!
      const rawFrost = Math.max(0, 1 - this.patina / 58);
      const oilGloss = Math.max(0, Math.min(1, this.patina / 100));
      const glassFire = Math.max(0, (this.patina - 65) / 35);

      for (const node of renderList) {
        const { item, target, x, y, sc } = node;
        const meta = C.byId[item.id];
        const drawSz = baseSz * (meta ? meta.sz : 1);
        const spr = getSprite(item.id, item.variant);

        // Ground contact shadow on 3D tilted dish (shifts with tilt!)
        g.save();
        g.fillStyle = dark ? 'rgba(0,0,0,0.44)' : 'rgba(54,44,32,0.22)';
        g.beginPath();
        g.ellipse(x + 3, y + (10 + sinP * 14) * sc, drawSz * 0.36 * sc, drawSz * 0.26 * cosP * sc + 5, 0, 0, TAU);
        g.fill();
        g.restore();

        g.save();
        g.translate(x, y);
        if (meta && (meta.shape === 'spacer' || meta.shape === 'barrel' || meta.shape === 'donut')) {
          const tangX = -Math.sin(target.angle), tangY = Math.cos(target.angle) * cosP;
          g.rotate(Math.atan2(tangY, tangX));
        }
        g.scale(sc, sc);

        // Rare Rough-Stone Treasure (SSR/UR) luminous back aura
        if (item.rare) {
          g.save();
          g.globalCompositeOperation = 'screen';
          const rg = g.createRadialGradient(0, 0, drawSz * 0.14, 0, 0, drawSz * 0.62);
          rg.addColorStop(0, item.rare.color || '#ffe38a');
          rg.addColorStop(0.55, 'rgba(255,232,148,0.22)');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = item.rare.tier === 'UR' ? 0.78 : item.rare.tier === 'SSR' ? 0.62 : 0.36;
          g.fillStyle = rg;
          g.beginPath(); g.arc(0, 0, drawSz * 0.62, 0, TAU); g.fill();
          g.restore();
        }

        g.drawImage(spr, -drawSz / 2, -drawSz / 2, drawSz, drawSz);

        // 1) Raw Stone Matte Frost (0% -> 58% visibly polishes off!)
        if (rawFrost > 0.03 && meta && meta.mat !== 'gold' && !item.rare) {
          g.save();
          const fr = g.createRadialGradient(0, 0, drawSz * 0.05, 0, 0, drawSz * 0.43);
          fr.addColorStop(0, `rgba(232,238,232,${(rawFrost * 0.26).toFixed(3)})`);
          fr.addColorStop(0.75, `rgba(195,205,198,${(rawFrost * 0.20).toFixed(3)})`);
          fr.addColorStop(1, 'rgba(195,205,198,0)');
          g.fillStyle = fr;
          g.beginPath(); g.arc(0, 0, drawSz * 0.43, 0, TAU); g.fill();
          g.restore();
        }

        // 2) View-Angle Reactive 3D Sheen (moonstone blue flash & dynamic tilt specular!)
        if (this.pitch > 0.08 && meta) {
          const anglePhase = Math.sin(target.angle * 2 + this.pitch * 2.4);
          const shiftX = Math.cos(target.angle) * this.pitch * drawSz * 0.12;
          const shiftY = -this.pitch * drawSz * 0.14;
          if (meta.mat === 'moonstone' && anglePhase > 0.15) {
            g.save();
            g.globalCompositeOperation = 'screen';
            const mg = g.createRadialGradient(shiftX, shiftY, 1, shiftX, shiftY, drawSz * 0.38);
            mg.addColorStop(0, `rgba(145,215,255,${(anglePhase * 0.65).toFixed(3)})`);
            mg.addColorStop(1, 'rgba(90,170,255,0)');
            g.fillStyle = mg; g.beginPath(); g.arc(0, 0, drawSz * 0.42, 0, TAU); g.fill();
            g.restore();
          } else if (anglePhase > 0.35) {
            g.save();
            g.globalCompositeOperation = 'screen';
            const sg = g.createRadialGradient(shiftX - drawSz * 0.1, shiftY - drawSz * 0.08, 1, 0, 0, drawSz * 0.34);
            sg.addColorStop(0, `rgba(255,252,238,${(anglePhase * 0.30).toFixed(3)})`);
            sg.addColorStop(1, 'rgba(255,252,238,0)');
            g.fillStyle = sg; g.beginPath(); g.arc(0, 0, drawSz * 0.38, 0, TAU); g.fill();
            g.restore();
          }
        }

        // 3) Live Flashlight Translucency ("🔦 打灯鉴玉")
        if (live && this.torchOn && meta) {
          const dist = Math.hypot(x - this.torchX, y - this.torchY);
          if (dist < 142) {
            const k = Math.pow(1 - dist / 142, 1.35);
            const M = MATS[meta.mat] || MATS.moss;
            const tr = Math.max(0.24, M.tr + oilGloss * 0.25);
            g.globalCompositeOperation = 'screen';
            const glow = g.createRadialGradient(0, 0, 2, 0, 0, drawSz * 0.58);
            glow.addColorStop(0, `rgba(${M.s[0]},${M.s[1]},${M.s[2]},${(k * Math.min(1, tr) * 0.95).toFixed(3)})`);
            glow.addColorStop(0.55, `rgba(${M.b[0]},${M.b[1]},${M.b[2]},${(k * Math.min(1, tr) * 0.58).toFixed(3)})`);
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = glow;
            g.beginPath(); g.arc(0, 0, drawSz * 0.58, 0, TAU); g.fill();
            g.globalCompositeOperation = 'source-over';
          }
        }

        // 4) Patina Oil Sheen (30%+) & Glassy 起莹光 Rim Fluorescence (65% -> 100%!)
        if (oilGloss > 0.12) {
          const sg = g.createRadialGradient(-drawSz * 0.16, -drawSz * 0.16, 1, 0, 0, drawSz * 0.38);
          sg.addColorStop(0, `rgba(255,254,244,${(oilGloss * 0.44).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(255,254,244,0)');
          g.fillStyle = sg; g.beginPath(); g.arc(0, 0, drawSz * 0.38, 0, TAU); g.fill();
        }
        if (glassFire > 0.05 || (item.rare && (item.rare.tier === 'SSR' || item.rare.tier === 'UR'))) {
          const gf = Math.max(glassFire, item.rare ? 0.85 : 0);
          g.save();
          g.globalCompositeOperation = 'screen';
          g.strokeStyle = `rgba(218,255,235,${(gf * 0.55).toFixed(3)})`;
          g.lineWidth = 2.2;
          g.beginPath(); g.arc(0, 0, drawSz * 0.39, 0.35, 1.55); g.stroke();
          // Crisp star glint on top-left specular
          g.fillStyle = `rgba(255,255,248,${(gf * 0.85).toFixed(3)})`;
          const gx = -drawSz * 0.15, gy = -drawSz * 0.17, gr = 4.8 * gf;
          g.beginPath();
          g.moveTo(gx, gy - gr); g.lineTo(gx + gr * 0.25, gy - gr * 0.25); g.lineTo(gx + gr, gy);
          g.lineTo(gx + gr * 0.25, gy + gr * 0.25); g.lineTo(gx, gy + gr); g.lineTo(gx - gr * 0.25, gy + gr * 0.25);
          g.lineTo(gx - gr, gy); g.lineTo(gx - gr * 0.25, gy - gr * 0.25); g.closePath();
          g.fill();
          g.restore();
        }
        g.restore();
      }

      // 3) Flashlight beam cone overlay when torch is ON!
      if (live && this.torchOn) {
        g.save();
        g.globalCompositeOperation = 'screen';
        const beam = g.createRadialGradient(this.torchX, this.torchY, 4, this.torchX, this.torchY, 130);
        beam.addColorStop(0, 'rgba(255,253,235,0.48)');
        beam.addColorStop(0.4, 'rgba(230,255,242,0.18)');
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = beam;
        g.beginPath(); g.arc(this.torchX, this.torchY, 130, 0, TAU); g.fill();
        g.restore();
      }

      // 4) Sparkles & water rings
      if (live && this.fx.length) {
        const keep = [];
        for (const f of this.fx) {
          const u = (now - f.born) / f.dur;
          if (u >= 1) continue;
          more = true; keep.push(f);
          g.save(); g.globalAlpha = Math.max(0, 1 - u);
          if (f.kind === 'ring') {
            const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - u, 2));
            g.strokeStyle = f.color; g.lineWidth = 2.8 * (1 - u) + 1;
            g.beginPath(); g.arc(f.x, f.y, r, 0, TAU); g.stroke();
          } else {
            const ease = 1 - Math.pow(1 - u, 2);
            const px = f.x + f.vx * ease, py = f.y + f.vy * ease;
            g.translate(px, py); g.rotate(u * 2.4);
            const sr = f.s * (1 - u * 0.45);
            g.beginPath();
            for (let j = 0; j < 8; j++) { const r = j % 2 ? sr * 0.35 : sr; g.lineTo(Math.cos(j * TAU / 8) * r, Math.sin(j * TAU / 8) * r); }
            g.closePath(); g.fillStyle = f.color; g.fill();
          }
          g.restore();
        }
        this.fx = keep;
      }

      g.restore();
      if (more) this.request();
    }

    snapshot(scale = 2) {
      const c = surface(W * scale, H * scale);
      const prevTorch = this.torchOn;
      this.torchOn = false;
      this.paint(c, false, 0);
      this.torchOn = prevTorch;
      return c;
    }
  }

  window.JadeArt = { Engine, getSprite, surface };
})();
