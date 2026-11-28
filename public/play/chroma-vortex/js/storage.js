(function (game) {
  "use strict";
  const key = "quan-jiao-jinqu-v1";
  function load() {
    let old;
    try {
      old = JSON.parse(localStorage.getItem(key));
    } catch {
      old = null;
    }
    old = old && typeof old === "object" ? old : {};
    const cards = old.cards && typeof old.cards === "object" ? old.cards : {};
    for (const [key, item] of Object.entries(old.gallery ?? {})) {
      const id = Number(key);
      if (!Number.isSafeInteger(id) || id <= 0) continue;
      if (item && /^#[0-9a-f]{6}$/i.test(item.hex)) {
        game.collection.collect(
          cards,
          item.hex,
          item.name,
          { kind: "reward", level: id, score: item.score },
          null,
        );
      }
    }
    return {
      ...game.campaign.restoreProgress(old),
      cards,
      records: Array.isArray(old.records) ? old.records : [],
      player: typeof old.player === "string" ? old.player : "玩家 01",
      muted: old.muted === true,
      musicEnabled: typeof old.musicEnabled === "boolean" ? old.musicEnabled : old.muted !== true,
      brushDiameter: Number.isFinite(old.brushDiameter) ? old.brushDiameter : undefined,
    };
  }
  function save(data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  game.storage = { load, save };
})(window.MixGame);
