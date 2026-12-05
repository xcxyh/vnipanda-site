(() => {
  'use strict';
  // Ultra-clean 1080x1350 Gallery-Grade Jade Photo Card (85% LESS TEXT, looks like real boutique jewelry photography!)
  const sdk = () => window.xhs && window.xhs.miniTool;
  const preview = new URLSearchParams(location.search).get('preview') === '1';
  const methods = { comment:'interactionOpenApi', share:'share', note:'postNote' };
  let seq = 0, poster = null, uri = '', path = '', state = 'idle', busy = false, build = 0;

  function version(opts) { return Math.floor(Number(opts && opts.miniToolEnv && opts.miniToolEnv.buildVersion) / 1000) || 0; }
  build = version(window.xhs && window.xhs.launchOptions);
  if (!build && sdk() && sdk().getLaunchOptions) Promise.resolve(sdk().getLaunchOptions()).then(o => { build = version(o); }).catch(() => {});
  function can(action) {
    if (!window.xhs) return true;
    const s = sdk();
    return preview || !!(s && typeof s[methods[action]] === 'function' && (!build || action !== 'comment' || build >= 9490));
  }

  function roundBox(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  // Minimalist Museum Photo Card: 75% giant glowing jade bracelet, 25% ultra-clean typography!
  function renderCard(work, productCanvas, themeOrDark) {
    const cv = JadeArt.surface(1080, 1350), g = cv.getContext('2d');
    g.scale(2, 2); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const F = '"PingFang SC","Microsoft YaHei",sans-serif';
    const S = '"Songti SC","STSong","PingFang SC",serif';

    const theme = typeof themeOrDark === 'string' ? themeOrDark : (themeOrDark ? 'dark' : 'linen');
    const darkTheme = theme !== 'linen';
    const bgCol = theme === 'wood' ? '#1c120d' : theme === 'moss' ? '#121b16' : darkTheme ? '#131b18' : '#f7f3e8';
    const ink = darkTheme ? '#f5efe1' : '#2d2720';
    const sub = darkTheme ? '#a9b8af' : '#736a5c';
    const gold = '#e0b963';
    const cinnabar = '#c9464f';

    g.fillStyle = bgCol; g.fillRect(0, 0, 540, 675);

    // Huge crisp hero bracelet photo (top 480px!)
    g.save();
    roundBox(g, 20, 20, 500, 480, 18); g.clip();
    g.drawImage(productCanvas, 20, 10, 500, 500);
    g.restore();

    // Subtle thin gold hairline border around photo
    g.strokeStyle = darkTheme ? 'rgba(224,185,99,0.28)' : 'rgba(130,118,96,0.25)';
    g.lineWidth = 1.2;
    roundBox(g, 20, 20, 500, 480, 18); g.stroke();

    // Top-left whisper-minimal brand watermark
    g.fillStyle = darkTheme ? 'rgba(245,239,225,0.72)' : 'rgba(46,102,80,0.82)';
    g.font = '800 17px ' + S;
    g.fillText('全串起来', 38, 52);

    // Top-right crisp Cinnabar seal stamp (just 4 chars!)
    g.save();
    g.translate(466, 62); g.rotate(0.11);
    g.strokeStyle = cinnabar; g.lineWidth = 2;
    roundBox(g, -36, -17, 72, 34, 5); g.stroke();
    g.fillStyle = cinnabar; g.textAlign = 'center';
    g.font = '900 13px ' + S;
    g.fillText(work.stamp, 0, 5);
    g.restore();

    // Bottom clean editorial caption block (ZERO clutter, ZERO energy bars!)
    const valStr = work.value < 100 ? '¥' + work.value : '¥' + work.value.toLocaleString();

    g.fillStyle = ink; g.font = '900 28px ' + S;
    g.fillText(work.title, 28, 544, 330);

    g.fillStyle = work.roast ? '#d47c6a' : gold;
    g.textAlign = 'right'; g.font = '800 24px monospace';
    g.fillText(valStr, 512, 543);
    g.textAlign = 'left';

    // 1 witty sharp line
    g.fillStyle = sub; g.font = '600 15px ' + F;
    g.fillText(work.line, 28, 578, 484);

    // Divider
    g.strokeStyle = darkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(80,70,56,0.14)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(28, 602); g.lineTo(512, 602); g.stroke();

    // Stone tags + Patina (1 crisp line!)
    g.fillStyle = sub; g.font = '13px ' + F;
    g.fillText((work.usedNames || []).join(' · '), 28, 628, 355);

    g.fillStyle = gold; g.textAlign = 'right'; g.font = 'bold 13px ' + F;
    g.fillText('包浆 ' + work.patina + '%', 512, 628);
    g.textAlign = 'left';

    // Tiny subtle bottom CTA
    g.fillStyle = darkTheme ? 'rgba(224,185,99,0.78)' : '#2e6650';
    g.font = '600 12px ' + F;
    g.fillText('点左下角《全串起来》串同款玉石 📿', 28, 654);

    return cv;
  }

  function encodePoster(canvas) {
    try { const j = canvas.toDataURL('image/jpeg', 0.92); if (j && j.startsWith('data:image/jpeg;')) return j; } catch (_) {}
    return canvas.toDataURL('image/png');
  }

  function limit(p, ms) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(Error('timeout')), ms);
      Promise.resolve(p).then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
    });
  }

  function prepare(canvas, changed) {
    const id = ++seq; poster = canvas; uri = ''; path = ''; state = 'loading'; busy = false; changed();
    if (!poster) return;
    try { uri = encodePoster(poster); } catch (_) { state = 'failed'; changed(); return; }
    const s = sdk();
    if (!s || typeof s.writeTempFile !== 'function') { state = 'unavailable'; changed(); return; }
    Promise.resolve().then(async () => {
      const cands = [uri];
      if (!uri.startsWith('data:image/png;')) { try { cands.push(poster.toDataURL('image/png')); } catch (_) {} }
      for (const data of cands) {
        try {
          const r = await limit(s.writeTempFile({ data }), 4500);
          const p = r && (r.filePath || r.tempFilePath || r.path) || '';
          if (p) return p;
        } catch (_) {}
      }
      return '';
    }).then(p => {
      if (id !== seq) return;
      path = p; state = path ? 'ready' : 'failed'; changed();
    }, () => { if (id === seq) { state = 'failed'; changed(); } });
  }

  function pickHumanComment(work) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    if (work.roast) return pick(['笑死给我估了个这价😂', '被鉴定师吐槽了哈哈😂', '主打一个全都要 😂']);
    if (work.patina >= 95) return pick(['盘出包浆了，交作业！', '越盘越亮停不下来了', '这水头怎么样，交作业']);
    return pick(['交作业！刚串的玉石串', '哒哒哒串完好解压，交作业', '大家看看这配色怎么样']);
  }

  function send(action, work, report, changed) {
    if (busy || !poster) return;
    const s = sdk(), token = seq;
    if (!s || typeof s[methods[action]] !== 'function') {
      report(!window.xhs || preview ? '本地预览：真机在小红书内点击将带 1080×1350 高清图直达评论区 ✨' : '请在小红书内打开。');
      return;
    }
    if (action === 'comment' && !path) {
      report(state === 'loading' ? '准备高清图中…' : '请再点一次');
      if (state !== 'loading') prepare(poster, changed);
      return;
    }
    const content = pickHumanComment(work);
    busy = true; changed();
    try {
      const call = action === 'comment'
        ? s.interactionOpenApi({ payload:{ action:'post_comment', content, media_bean:[{ media_type:'image', cover_image_url:path }] }, saveToAlbum:true })
        : s.share({ type:'image', image_resource:path || uri });
      limit(call, 6000).then(r => {
        if (token !== seq) return;
        if (action === 'comment' && r && [false, 0, 'false'].includes(r.routed)) report('首次请先点开一下原笔记评论区再进哦');
        else report('已打开评论草稿 ✨');
      }, e => {
        if (token === seq) report(/cancel/i.test(String(e && e.errMsg)) ? '已取消' : '请先点开评论区再试');
      }).then(() => { if (token === seq) { busy = false; changed(); } });
    } catch (_) {
      busy = false; report('暂时无法打开'); changed();
    }
  }

  async function saveImage(canvas, filename, report) {
    const dataURL = encodePoster(canvas), s = sdk();
    let status = 'preview';
    try {
      if (s && typeof s.saveImageToPhotosAlbum === 'function') {
        let filePath = dataURL;
        if (typeof s.writeTempFile === 'function') {
          try { const tmp = await limit(s.writeTempFile({ data: dataURL }), 4500); filePath = tmp.filePath || dataURL; } catch (_) {}
        }
        const r = await limit(s.saveImageToPhotosAlbum({ filePath }), 30000);
        if (!r || r.errMsg !== 'saveImageToPhotosAlbum:ok') throw Error('denied');
        status = 'album';
      } else if (!window.xhs && typeof canvas.toBlob === 'function') {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url; a.download = filename;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 20000);
          status = 'download';
        }
      }
    } catch (_) { status = 'preview'; }
    if (report) report(status, dataURL);
    return dataURL;
  }

  window.JadeSocial = {
    renderCard, prepare, send, saveImage, can,
    locked: action => busy || (action === 'comment' && state === 'loading'),
    day: () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
  };
})();
