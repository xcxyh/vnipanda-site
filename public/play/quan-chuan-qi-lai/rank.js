(() => {
  'use strict';
  // Xiaohongshu Mini-Tool Ranking API (board=1, period="day"): Compete for the Most Expensive Jade Bracelet!
  const board = 1, period = 'day';
  let cache = null, busy = false, blocked = false, cooldown = 0;

  function readVer(opts) {
    const v = opts && opts.miniToolEnv && opts.miniToolEnv.buildVersion;
    return /^[1-9]\d{6,}$/.test(String(v)) && Number.isSafeInteger(Number(v)) ? Math.floor(Number(v) / 1e3) : 0;
  }

  function timed(p, ms = 6000) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(Error('timeout')), ms);
      Promise.resolve(p).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
    });
  }

  async function resolveSdk() {
    const x = window.xhs, s = x && x.miniTool;
    if (!s) return { sdk: null, ver: 0, isLocal: !x };
    let ver = readVer(x.launchOptions);
    if (!ver && typeof s.getLaunchOptions === 'function') {
      try { ver = readVer(await timed(s.getLaunchOptions(), 2500)); } catch (_) {}
    }
    const ok = !blocked && ver >= 9510 && ['submitScore', 'getRankList', 'getMyRank'].every(k => typeof s[k] === 'function');
    return { sdk: ok ? s : null, ver, isLocal: false };
  }

  function formatYuan(score) {
    const n = Math.round(Number(score) || 0);
    return '¥' + n.toLocaleString();
  }

  // Local browser preview leaderboard so the developer can test UI cleanly outside XHS app
  function mockRankData(myScore) {
    const best = Math.max(myScore || 0, (window.JadeStore && JadeStore.data.bestVal) || 0);
    const base = [
      { nickname: '翡翠小富婆', score: 88800 },
      { nickname: '盘玉十年的阿橘', score: 42600 },
      { nickname: '清冷白月光', score: 34300 },
      { nickname: '暴富黄水晶', score: 26800 },
      { nickname: '南红爱好者', score: 18800 }
    ];
    if (best > 0) base.push({ nickname: '我（本地预览）', score: best, isMe: true });
    base.sort((a, b) => b.score - a.score);
    const rows = base.map((r, i) => Object.assign({ rank: i + 1 }, r));
    const me = rows.find(r => r.isMe);
    return {
      isLocal: true,
      rows,
      mine: me ? { status: 'EXACT', rank: me.rank, score: me.score } : { status: 'NO_SCORE', score: 0 }
    };
  }

  async function fetchRank(submitVal) {
    if (busy) return { ok: false, msg: '榜单加载中…' };
    if (cooldown > Date.now()) return { ok: false, msg: '榜单正忙，稍后再试' };
    busy = true;
    try {
      const { sdk, isLocal } = await resolveSdk();
      if (isLocal) {
        return { ok: true, data: mockRankData(submitVal) };
      }
      if (!sdk) {
        return { ok: false, msg: '当前小红书版本暂不支持今日最贵榜' };
      }
      const intScore = Math.max(0, Math.round(Number(submitVal) || 0));
      if (intScore > 0) {
        await timed(sdk.submitScore({ board, score: intScore }), 6000);
        cache = null;
      }
      if (cache && Date.now() < cache.until) {
        return { ok: true, data: cache };
      }
      for (let attempt = 0; ; attempt++) {
        try {
          const [list, mine] = await timed(Promise.all([sdk.getRankList({ board, period }), sdk.getMyRank({ board, period })]), 6000);
          if (!Array.isArray(list.data) || !mine || typeof mine.status !== 'string') throw Error('bad_resp');
          cache = { rows: list.data, mine, until: Date.now() + 35e3, isLocal: false };
          return { ok: true, data: cache };
        } catch (err) {
          if (Number(err && err.errCode) !== 2002 || attempt >= 2) throw err;
          await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
        }
      }
    } catch (err) {
      const code = Number(err && err.errCode);
      if ([1005, 1006, 10003].includes(code)) {
        blocked = true;
        return { ok: false, msg: '榜单暂未开通，作品记录已保存在藏馆 ✨' };
      }
      if (code === 2008 || code === 2009) cooldown = Date.now() + 5000;
      return { ok: false, msg: code === 2002 ? '榜单生成中，稍后再看' : '暂时读不到今日榜，稍后再试' };
    } finally {
      busy = false;
    }
  }

  window.JadeRank = { fetchRank, formatYuan };
})();
