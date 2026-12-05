(() => {
  'use strict';
  const root = document.documentElement, slot = document.querySelector('.tray-slot'), can = document.getElementById('tray');
  let frame = 0, nativeTimer = 0;

  function measureTextZoom() {
    try {
      const p = document.createElement('span');
      p.textContent = '测';
      p.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:14px;line-height:1;visibility:hidden;pointer-events:none';
      document.body.appendChild(p);
      const fs = parseFloat(getComputedStyle(p).fontSize) || 14;
      p.remove();
      const zoom = fs / 14;
      const fix = zoom > 1.08 ? Math.max(0.52, Math.min(1, 1 / zoom)) : 1;
      root.style.setProperty('--font-fix', fix.toFixed(3));
      root.classList.toggle('compact-ui', zoom > 1.14 || window.innerWidth < 365);
    } catch (_) {}
  }

  function size() {
    frame = 0;
    const vv = window.visualViewport;
    const height = Math.floor(vv && vv.scale === 1 ? Math.min(innerHeight, vv.height) : innerHeight);
    root.style.setProperty('--play-height', height + 'px');
    measureTextZoom();
    if (!slot || !can) return;
    const rect = slot.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const side = Math.max(195, Math.floor(Math.min(rect.width * 0.96, rect.height * 0.97, 500)));
      can.style.width = side + 'px';
      can.style.height = side + 'px';
    }
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(size); }
  function safe(info) {
    if (!info) return;
    let top = Math.max(34, Number(info.safeArea && info.safeArea.top) || 0);
    const btn = info.menuButtons || {}, valid = r => r && r.width > 0 && r.height > 0;
    (valid(btn.capsule) ? [btn.capsule] : [btn.back, btn.me, btn.share].filter(valid)).forEach(r => { top = Math.max(top, r.bottom + 4); });
    root.style.setProperty('--top-space', Math.ceil(top) + 'px');
    schedule();
  }

  const x = window.xhs;
  safe(x && x.launchOptions && x.launchOptions.miniToolEnv && x.launchOptions.miniToolEnv.windowInfo);
  function measure() {
    const s = x && x.miniTool;
    if (s && s.getWindowInfo) Promise.resolve().then(() => s.getWindowInfo()).then(safe).catch(() => {});
  }
  window.addEventListener('resize', () => { schedule(); clearTimeout(nativeTimer); nativeTimer = setTimeout(measure, 180); });
  window.addEventListener('orientationchange', schedule);
  window.addEventListener('pageshow', schedule);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule);
  if (window.ResizeObserver && slot) new ResizeObserver(schedule).observe(slot);
  document.addEventListener('dblclick', e => {
    if (!e.target || !e.target.closest || !e.target.closest('input,textarea,#full-image')) e.preventDefault();
  }, { passive: false });
  window.refreshJadeViewport = schedule;
  size(); measure();
})();
