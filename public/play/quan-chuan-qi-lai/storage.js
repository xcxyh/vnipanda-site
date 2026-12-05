(() => {
  'use strict';
  const key = 'jade-atelier.v2';
  const data = { sound: true, bgTheme: 'dark', bestVal: 0, works: [] };
  let backend = 'memory', sdk, queue = Promise.resolve();

  function apply(raw) {
    if (!raw) return;
    try {
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return;
      data.sound = o.sound !== false;
      data.bgTheme = ['dark', 'wood', 'moss', 'linen'].includes(o.bgTheme) ? o.bgTheme : 'dark';
      data.bestVal = Math.max(0, Number(o.bestVal) || 0);
      if (Array.isArray(o.works)) {
        data.works = o.works.filter(w => w && w.id && w.thumb && Array.isArray(w.seq)).slice(0, 12);
      }
    } catch (_) {}
  }

  function timed(p) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(Error('timeout')), 2200);
      Promise.resolve(p).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
    });
  }

  async function load() {
    try {
      if (window.xhs) {
        sdk = window.xhs.miniTool;
        let opts = window.xhs.launchOptions;
        if ((!opts || !opts.miniToolEnv) && sdk && sdk.getLaunchOptions) opts = await timed(sdk.getLaunchOptions());
        const ver = Math.floor(Number(opts && opts.miniToolEnv && opts.miniToolEnv.buildVersion) / 1000);
        if (ver >= 9460 && sdk && sdk.getStorage && sdk.setStorage) backend = 'sdk';
        else if (ver > 0 && ver < 9460) backend = 'browser';
      } else backend = 'browser';
      if (backend === 'sdk') {
        try { const v = await timed(sdk.getStorage({ key })); apply(v && v.data); }
        catch (e) { if (!/not found|not exist|不存在/i.test(String(e && (e.errMsg || e.message)))) throw e; }
      }
      if (backend === 'browser') apply(localStorage.getItem(key));
    } catch (_) { backend = 'memory'; }
  }

  async function persist() {
    if (backend === 'memory') return false;
    const snap = Object.assign({}, data, { works: data.works.slice() });
    for (;;) {
      try {
        const raw = JSON.stringify(snap);
        if (backend === 'sdk') {
          if (new Blob([raw]).size > 960 * 1024) throw Error('quota');
          const r = await timed(sdk.setStorage({ key, data: raw }));
          if (!r || r.errMsg !== 'setStorage:ok') throw r;
        } else localStorage.setItem(key, raw);
        data.works = snap.works;
        return true;
      } catch (_) {
        if (snap.works.length > 1) { snap.works.pop(); continue; }
        return false;
      }
    }
  }

  function save() { queue = queue.then(persist, persist); return queue; }

  function recordWork(work) {
    data.bestVal = Math.max(data.bestVal || 0, Math.round(Number(work.value) || 0));
    data.works = [work].concat(data.works.filter(w => w.id !== work.id)).slice(0, 12);
    return save();
  }

  function removeWork(id) {
    data.works = data.works.filter(w => w.id !== id);
    return save();
  }

  window.JadeStore = { data, load, save, recordWork, removeWork };
})();
