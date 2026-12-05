(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const C = window.JadeCatalog, A = window.JadeArt, S = window.JadeSocial, store = window.JadeStore;

  let cat = 'jade', engine, inspireIdx = 0, displayed = null, certCanvas = null;
  let toastTimer = 0, holdTimer = 0, rubTimer = 0, fullNotified = false, patinaNotified = false, dragState = null;

  function make(tag, txt, cls) { const el = document.createElement(tag); if (txt != null) el.textContent = txt; if (cls) el.className = cls; return el; }
  function notice(msg) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2100); }

  function playBeadSound(id, idx) {
    const it = C.byId[id]; if (!it) return;
    if (it.mat === 'gold') JadeAudio.play('gold', idx || 0);
    else if (it.cat === 'crystal') JadeAudio.play('crystal', idx || 0);
    else JadeAudio.play('jade', idx || 0);
  }

  function addBead(id, btnEl) {
    if (engine.isFull()) { notice('已串满 · 转圈盘玉或点完成出图'); return; }
    let fx = 280, fy = 540;
    if (btnEl) {
      const b = btnEl.getBoundingClientRect(), cb = $('tray').getBoundingClientRect();
      if (cb.width > 0) {
        fx = (b.left + b.width / 2 - cb.left) * 560 / cb.width;
        fy = (b.top + b.height / 2 - cb.top) * 560 / cb.height;
      }
    }
    if (engine.add(id, fx, fy)) {
      playBeadSound(id, engine.items.length);
      if (engine.isFull() && !fullNotified) {
        fullNotified = true;
        JadeAudio.play('close');
        notice('已合圈 ✨ 可打灯看水头或转圈盘包浆');
      }
    }
  }

  function renderBeadBar() {
    const bar = $('bead-bar');
    bar.textContent = '';
    C.items.filter(it => it.cat === cat).forEach(item => {
      const b = make('button', null, 'bead-btn');
      b.type = 'button';
      const spr = A.getSprite(item.id, 0);
      const ic = A.surface(72, 72);
      ic.getContext('2d').drawImage(spr, 0, 0, 72, 72);
      b.append(ic, make('span', item.name));

      let held = false, downAt = 0;
      const stopHold = () => { if (holdTimer) { clearInterval(holdTimer); holdTimer = 0; } };
      b.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        held = false; downAt = performance.now();
        stopHold();
        holdTimer = setTimeout(() => {
          held = true;
          addBead(item.id, b);
          holdTimer = setInterval(() => {
            if (engine.isFull()) stopHold();
            else addBead(item.id, b);
          }, 110);
        }, 260);
      });
      b.addEventListener('pointerup', () => {
        stopHold();
        if (!held && performance.now() - downAt < 380) addBead(item.id, b);
      });
      b.addEventListener('pointerleave', stopHold);
      b.addEventListener('pointercancel', stopHold);
      bar.appendChild(b);
    });
  }

  function updateUI() {
    const n = engine.items.length, pat = Math.round(engine.patina);
    $('count-pill').textContent = n + '/16';
    $('patina-pill').hidden = pat === 0;
    $('patina-pill').textContent = pat >= 100 ? '玻璃起莹 100% ✨' : pat >= 55 ? '起胶 ' + pat + '%' : '包浆 ' + pat + '%';
    $('undo-btn').disabled = $('clear-btn').disabled = $('done-btn').disabled = n === 0;
    $('done-btn').classList.toggle('ready', engine.isFull());
    $('done-btn').textContent = engine.isFull() ? '✨ 鉴定出图 →' : '完成出图 →';
    $('torch-btn').setAttribute('aria-pressed', String(engine.torchOn));
    $('view3d-btn').setAttribute('aria-pressed', String(engine.view3D));
  }

  function applyTheme(theme, silent) {
    const id = C.themeById[theme] ? theme : 'dark';
    engine.bgTheme = id;
    ['dark', 'wood', 'moss', 'linen'].forEach(t => document.body.classList.toggle('theme-' + t, t === id));
    store.data.bgTheme = id; store.save();
    engine.notify();
    if (!silent) notice('展台 · ' + C.themeById[id].name);
  }

  function socialUI() {
    const canC = S.can('comment');
    $('comment-btn').hidden = !canC;
    $('comment-btn').disabled = S.locked('comment');
  }

  function showPane(name) {
    $('cert-pane').hidden = name !== 'cert';
    $('history-pane').hidden = name !== 'history';
    $('rank-pane').hidden = name !== 'rank';
    $('rough-pane').hidden = name !== 'rough';
    $('modal').hidden = false;
  }

  function openCertView(work, productCanvas, fromHistory) {
    displayed = work;
    certCanvas = S.renderCard(work, productCanvas, work.bgTheme || engine.bgTheme);
    $('poster').textContent = '';
    $('poster').appendChild(certCanvas);
    $('social-status').textContent = '';
    $('image-preview').hidden = true;
    const valStr = work.value < 100 ? '¥' + work.value : '¥' + Math.round(work.value).toLocaleString();
    $('submit-rank-btn').textContent = '🏆 冲今日最贵榜（' + valStr + '）';
    $('again-btn').textContent = fromHistory ? '↻ 拿回盘玩' : '再串一串';
    $('again-btn').onclick = () => {
      closeModal();
      if (fromHistory && Array.isArray(work.seq)) {
        applyTheme(work.bgTheme || 'dark', true);
        engine.clear();
        work.seq.forEach((entry, i) => {
          const id = typeof entry === 'string' ? entry : entry.id;
          const rare = typeof entry === 'object' ? entry.rare : null;
          engine.items.push({ id, rare, variant: i % 3, born: -1000, bounce: 0, fromX: 280, fromY: 280 });
        });
        engine.patina = work.patina || 0;
        engine.view3D = !!work.view3D;
        engine.pitch = engine.targetPitch = work.pitch || 0;
        engine.rotation = work.rotation || 0;
        fullNotified = engine.isFull(); patinaNotified = engine.patina >= 100;
        engine.notify();
        notice('已取出「' + work.title + '」继续盘玩 ✨');
      } else {
        engine.clear(); fullNotified = false; patinaNotified = false;
      }
    };
    showPane('cert');
    S.prepare(certCanvas, socialUI);
  }

  function openResult() {
    engine.flushAuto();
    if (!engine.items.length) return;
    const seq = engine.items.map(x => x.rare ? { id: x.id, rare: x.rare } : x.id);
    const ap = C.appraise(seq, engine.patina);
    const prod = engine.snapshot(2);
    const thumb = A.surface(260, 260);
    thumb.getContext('2d').drawImage(prod, 0, 0, 260, 260);
    const work = Object.assign({
      id: 'jade-' + Date.now().toString(36),
      date: S.day(),
      bgTheme: engine.bgTheme,
      view3D: engine.view3D,
      pitch: engine.pitch,
      rotation: engine.rotation,
      seq,
      thumb: thumb.toDataURL('image/jpeg', 0.80)
    }, ap);
    store.recordWork(work);
    JadeAudio.play('shutter');
    openCertView(work, prod, false);
  }

  function openHistory() {
    const works = store.data.works || [];
    const best = store.data.bestVal || 0;
    $('hist-meta').textContent = works.length + ' 件 · 最高 ' + JadeRank.formatYuan(best);
    const grid = $('hist-grid'); grid.textContent = '';
    if (!works.length) {
      grid.appendChild(make('div', '还没有藏品，串一串点「完成出图」就会收进这里 📿', 'hist-empty'));
    } else {
      works.forEach(w => {
        const card = make('button', null, 'hist-card');
        card.type = 'button';
        const im = new Image(); im.src = w.thumb; im.alt = w.title;
        const valStr = w.value < 100 ? '¥' + w.value : '¥' + Math.round(w.value).toLocaleString();
        card.append(im, make('b', w.title), make('small', valStr + ' · 包浆 ' + (w.patina || 0) + '%'));
        card.onclick = () => {
          const tmp = A.surface(560, 560);
          const eng = new A.Engine(tmp);
          eng.bgTheme = w.bgTheme || 'dark';
          eng.patina = w.patina || 0;
          eng.pitch = eng.targetPitch = w.pitch || 0;
          eng.rotation = w.rotation || 0;
          (w.seq || []).forEach((entry, i) => {
            const id = typeof entry === 'string' ? entry : entry.id;
            const rare = typeof entry === 'object' ? entry.rare : null;
            eng.items.push({ id, rare, variant: i % 3, born: -1000, bounce: 0, fromX: 280, fromY: 280 });
          });
          openCertView(w, eng.snapshot(2), true);
        };
        grid.appendChild(card);
      });
    }
    showPane('history');
  }

  function openRough() {
    showPane('rough');
    $('rough-quick-btn').hidden = false;
    $('rough-actions').hidden = true;
    $('rough-res').textContent = '手指在原石上摩擦去皮，开窗出高货 ✨';
    JadeRough.start($('rough-cv'), st => {
      $('rough-pct').textContent = st.revealed ? '开窗完成 ✨' : '擦石皮 ' + st.pct + '%';
      if (st.revealed && st.rare) {
        const r = st.rare;
        const res = $('rough-res');
        res.textContent = '';
        res.append(
          make('span', r.tier, 'rough-tag tier-' + r.tier),
          document.createTextNode(r.label + ' · 单颗估值 '),
          make('b', '¥' + r.price.toLocaleString()),
          document.createElement('br'),
          document.createTextNode(r.line)
        );
        $('rough-quick-btn').hidden = true;
        $('rough-actions').hidden = false;
      }
    });
  }

  async function openRank(submitVal) {
    showPane('rank');
    $('rank-mine').textContent = submitVal ? '正在提交估值并刷新今日榜…' : '正在读取今日最贵玉石榜…';
    $('rank-list').textContent = '';
    $('rank-note').textContent = '';
    const res = await JadeRank.fetchRank(submitVal || 0);
    if (!res.ok) {
      $('rank-mine').textContent = res.msg;
      return;
    }
    const { rows, mine, isLocal } = res.data;
    const states = {
      EXACT: '我的今日排名 · 第 ' + mine.rank + ' 名（' + JadeRank.formatYuan(mine.score) + '）',
      OVER_LIMIT: '我的排名 · 500 名以外（继续盘包浆冲榜！）',
      NO_SCORE: '今天还没上榜，串一串盘出包浆冲榜吧 ✨',
      NOT_PARTICIPATING: '尚未参与今日榜'
    };
    $('rank-mine').textContent = states[mine.status] || '今日最贵榜';
    const ul = $('rank-list');
    if (!rows.length) {
      const li = make('li'); li.textContent = '今日榜虚位以待，快来做第一名！'; ul.appendChild(li);
    } else {
      rows.forEach(r => {
        const li = make('li', null, r.isMe ? 'me' : '');
        const medal = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : String(r.rank);
        li.append(make('span', medal, 'rk'), make('span', r.nickname || '玉阁玩家', 'nm'), make('span', JadeRank.formatYuan(r.score), 'sc'));
        ul.appendChild(li);
      });
    }
    $('rank-note').textContent = isLocal
      ? '当前为本地预览榜，上传小红书小工具并开启「排行榜」权限后自动同步全服今日榜 ✨'
      : '提示：多盘包浆到 100% 可让玉石估值翻倍冲进前排 ✨';
  }

  function closeModal() {
    $('modal').hidden = true;
    $('full-image').removeAttribute('src');
    displayed = null; certCanvas = null;
  }

  function triggerRub() {
    if (engine.items.length < 4) { notice('先串几颗玉石再盘哦'); return; }
    if (rubTimer) { clearInterval(rubTimer); rubTimer = 0; }
    let t = 0;
    rubTimer = setInterval(() => {
      t++;
      engine.rub(0.16, 280 + Math.cos(t * 0.4) * 165, 280 + Math.sin(t * 0.4) * 165, () => JadeAudio.play('rub'), () => {
        if (!patinaNotified) { patinaNotified = true; JadeAudio.play('patina'); notice('✨ 百年包浆已成'); }
      });
      if (t >= 26 || engine.patina >= 100) { clearInterval(rubTimer); rubTimer = 0; }
    }, 34);
  }

  function bindTray() {
    const cv = $('tray');
    function pt(e) { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * 560 / b.width, (e.clientY - b.top) * 560 / b.height]; }
    cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      const [x, y] = pt(e);
      if (engine.torchOn) { engine.torchX = x; engine.torchY = y; engine.request(); }
      dragState = { id: e.pointerId, x, y, moved: 0, angle: Math.atan2(y - 280, x - 280) };
      try { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (_) {}
    });
    cv.addEventListener('pointermove', e => {
      const [x, y] = pt(e);
      if (engine.torchOn && (!dragState || dragState.id === e.pointerId)) {
        engine.torchX = x; engine.torchY = y; engine.request();
      }
      if (!dragState || dragState.id !== e.pointerId) return;
      const dx = x - dragState.x, dy = y - dragState.y;
      dragState.moved += Math.hypot(dx, dy);
      const ang = Math.atan2(y - 280, x - 280);
      let da = ang - dragState.angle;
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      dragState.x = x; dragState.y = y; dragState.angle = ang;
      if (!engine.torchOn && dragState.moved > 5) {
        if (engine.view3D) {
          engine.orbit(dx, dy);
        } else if (engine.items.length >= 4) {
          engine.rub(da, x, y, () => JadeAudio.play('rub'), () => {
            if (!patinaNotified) { patinaNotified = true; JadeAudio.play('patina'); notice('✨ 玻璃起莹 · 百年包浆已成'); }
          });
        }
      }
    });
    function endDrag(e) {
      if (!dragState || (e && e.pointerId != null && e.pointerId !== dragState.id)) return;
      const st = dragState; dragState = null;
      if (!engine.torchOn && st.moved < 10) {
        const hit = engine.hitTest(st.x, st.y);
        if (hit >= 0) { engine.removeAt(hit); fullNotified = false; JadeAudio.play('pop'); }
      }
    }
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('blur', () => { dragState = null; });
  }

  async function start() {
    await store.load();
    engine = new A.Engine($('tray'), updateUI);
    applyTheme(store.data.bgTheme || 'dark', true);
    JadeAudio.set(store.data.sound);
    JadeMusic.set(store.data.sound);
    $('sound-btn').setAttribute('aria-pressed', String(store.data.sound));
    $('sound-btn').textContent = store.data.sound ? '🔊' : '🔇';

    bindTray();
    renderBeadBar();
    updateUI();

    document.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
      cat = b.dataset.cat;
      document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      renderBeadBar();
    });

    $('torch-btn').onclick = () => {
      engine.torchOn = !engine.torchOn;
      if (engine.torchOn) { engine.torchX = 280; engine.torchY = 114; notice('🔦 拖动光束打灯看玉石水头'); }
      updateUI(); engine.request();
    };
    $('theme-btn').onclick = () => {
      const idx = C.themes.findIndex(t => t.id === engine.bgTheme);
      const next = C.themes[(idx + 1) % C.themes.length];
      applyTheme(next.id, false);
    };
    $('sound-btn').onclick = () => {
      store.data.sound = !store.data.sound; store.save();
      JadeAudio.set(store.data.sound); JadeMusic.set(store.data.sound);
      $('sound-btn').setAttribute('aria-pressed', String(store.data.sound));
      $('sound-btn').textContent = store.data.sound ? '🔊' : '🔇';
    };

    $('inspire-btn').onclick = () => {
      const p = C.inspirations[inspireIdx % C.inspirations.length];
      inspireIdx++;
      fullNotified = false; patinaNotified = false;
      applyTheme(p.bg || 'dark', true);
      engine.playSequence(p.seq, p.bg, (id, i) => playBeadSound(id, i), () => {
        fullNotified = true; JadeAudio.play('close'); notice('✨ ' + p.name);
      });
    };
    $('rough-btn').onclick = openRough;
    $('rough-quick-btn').onclick = () => JadeRough.reveal();
    $('rough-again-btn').onclick = openRough;
    $('rough-equip-btn').onclick = () => {
      const r = JadeRough.current();
      if (!r) return;
      closeModal();
      engine.addRare(r);
      JadeAudio.play(r.tier === 'UR' || r.tier === 'SSR' ? 'ssr' : 'jade');
      notice('✨ 已串入 ' + r.tier + '·' + r.label + '！');
    };
    $('view3d-btn').onclick = () => {
      engine.set3D(!engine.view3D);
      notice(engine.view3D ? '🧊 3D 赏玩模式：拖动自由看光影' : '已切回 2D 盘玉模式');
    };
    $('rub-btn').onclick = triggerRub;
    $('undo-btn').onclick = () => { if (engine.undo()) { fullNotified = false; JadeAudio.play('pop'); } };
    $('clear-btn').onclick = () => { engine.clear(); fullNotified = false; patinaNotified = false; JadeAudio.play('pop'); };
    $('done-btn').onclick = openResult;
    $('history-btn').onclick = openHistory;
    $('rank-btn').onclick = () => openRank(0);
    $('submit-rank-btn').onclick = () => { if (displayed) openRank(Math.round(displayed.value)); };
    $('close-btn').onclick = closeModal;
    $('modal').onclick = e => { if (e.target === $('modal')) closeModal(); };
    $('comment-btn').onclick = () => { if (displayed) S.send('comment', displayed, msg => { $('social-status').textContent = msg; }, socialUI); };
    $('save-btn').onclick = () => {
      if (!certCanvas || !displayed) return;
      S.saveImage(certCanvas, displayed.title + '-全串起来.jpg', (status, url) => {
        $('social-status').textContent = status === 'album' ? '已存高清图到相册 ✨' : status === 'download' ? '已开始下载' : '长按下方图片保存';
        if (status === 'preview' || (status === 'download' && navigator.maxTouchPoints > 0)) {
          $('full-image').src = url; $('image-preview').hidden = false;
        }
      });
    };
  }

  start().catch(() => notice('加载失败，请重试'));
})();
