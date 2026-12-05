(() => {
  'use strict';

  // Genuine Oriental Jade, Natural Crystals, Rare Minerals & Vintage Gold Spacers
  const items = [
    // 1. 翡翠玉石 (Oriental Jade)
    { id:'imperial-jade', name:'帝王绿', cat:'jade', shape:'round', sz:1.0, mat:'imperial', price:1680, tag:'wealth' },
    { id:'moss-jade', name:'冰种飘花', cat:'jade', shape:'round', sz:1.0, mat:'moss', price:1280, tag:'noble' },
    { id:'mutton-jade', name:'羊脂白玉', cat:'jade', shape:'round', sz:1.0, mat:'mutton', price:1180, tag:'calm' },
    { id:'russet-jade', name:'籽料红皮', cat:'jade', shape:'barrel', sz:1.04, mat:'russet', price:1480, tag:'noble' },
    { id:'qing-jade', name:'晴水料', cat:'jade', shape:'round', sz:1.0, mat:'qingshui', price:780, tag:'calm' },
    { id:'spring-jade', name:'春彩紫翡', cat:'jade', shape:'round', sz:1.0, mat:'spring', price:1080, tag:'noble' },
    { id:'spinach-jade', name:'菠菜碧玉', cat:'jade', shape:'round', sz:1.0, mat:'spinach', price:860, tag:'shield' },

    // 2. 天然水晶 (Natural Crystals)
    { id:'moonstone', name:'蓝月光', cat:'crystal', shape:'round', sz:1.0, mat:'moonstone', price:680, tag:'calm' },
    { id:'rutilated', name:'金发晶', cat:'crystal', shape:'round', sz:1.02, mat:'rutile', price:980, tag:'wealth' },
    { id:'phantom', name:'绿幽灵', cat:'crystal', shape:'round', sz:1.0, mat:'phantom', price:920, tag:'wealth' },
    { id:'sakura', name:'樱花玛瑙', cat:'crystal', shape:'round', sz:1.0, mat:'sakura', price:520, tag:'love' },
    { id:'rose-quartz', name:'冰粉晶', cat:'crystal', shape:'round', sz:1.0, mat:'rose', price:380, tag:'love' },
    { id:'strawberry', name:'金草莓', cat:'crystal', shape:'round', sz:1.0, mat:'strawberry', price:560, tag:'love' },
    { id:'amethyst', name:'薰衣紫晶', cat:'crystal', shape:'round', sz:1.0, mat:'amethyst', price:480, tag:'noble' },

    // 3. 奇珍文玩 (Rare Stones)
    { id:'nanhong', name:'南红冰飘', cat:'mineral', shape:'round', sz:1.0, mat:'nanhong', price:760, tag:'wealth' },
    { id:'amber', name:'鸡油蜜蜡', cat:'mineral', shape:'barrel', sz:1.04, mat:'amber', price:880, tag:'wealth' },
    { id:'lapis', name:'帝王青金', cat:'mineral', shape:'round', sz:1.0, mat:'lapis', price:620, tag:'calm' },
    { id:'turquoise', name:'高瓷绿松', cat:'mineral', shape:'round', sz:0.98, mat:'turquoise', price:740, tag:'shield' },
    { id:'obsidian', name:'彩眼黑曜', cat:'mineral', shape:'round', sz:1.0, mat:'obsidian', price:420, tag:'shield' },
    { id:'alashan', name:'阿拉善', cat:'mineral', shape:'round', sz:1.0, mat:'alashan', price:460, tag:'calm' },

    // 4. 古法配饰 (Heirloom Accents & Main Charms)
    { id:'gold-spacer', name:'古法金隔', cat:'accent', shape:'spacer', sz:0.72, mat:'gold', price:980, tag:'wealth' },
    { id:'gold-bead', name:'古法金珠', cat:'accent', shape:'round', sz:0.86, mat:'gold', price:1380, tag:'wealth' },
    { id:'jade-donut', name:'平安扣', cat:'accent', shape:'donut', sz:1.24, mat:'imperial', price:2680, tag:'shield' },
    { id:'jade-lotus', name:'白玉莲蓬', cat:'accent', shape:'lotus', sz:1.14, mat:'mutton', price:1580, tag:'calm' },
    { id:'jade-butterfly', name:'白玉蝴蝶', cat:'accent', shape:'butterfly', sz:1.22, mat:'mutton', price:1680, tag:'love' },
    { id:'gold-ingot', name:'小金元宝', cat:'accent', shape:'ingot', sz:1.18, mat:'gold', price:1880, tag:'wealth' }
  ];

  const toMap = arr => { const m = {}; arr.forEach(x => { m[x.id] = x; }); return m; };
  const byId = toMap(items);

  // Four Oriental gallery display stages (🌗 1-tap cycle)
  const themes = [
    { id:'dark', name:'墨玉丝绒', dark:true },
    { id:'wood', name:'沉香木托', dark:true },
    { id:'moss', name:'青苔古石', dark:true },
    { id:'linen', name:'素雅宣纸', dark:false }
  ];
  const themeById = toMap(themes);

  // Blind-box rough stone treasures (🪨 开原石 — wipes stone crust to reveal high-tier jade!)
  const rarePool = [
    { tier:'R', weight:34, label:'冰糯晴水', baseId:'qing-jade', color:'#8ae5e0', price:2800, line:'水润透亮，清凉稳气场' },
    { tier:'SR', weight:32, label:'高冰正阳绿', baseId:'moss-jade', color:'#45e695', price:6600, line:'阳绿满色，起胶感拉满' },
    { tier:'SSR', weight:16, label:'洒金红皮极品籽', baseId:'russet-jade', color:'#ff9e5e', price:13800, line:'油若凝脂，天然洒金红皮' },
    { tier:'SSR', weight:13, label:'玻璃种帝王绿', baseId:'imperial-jade', color:'#1df287', price:19800, line:'打灯全透起莹光，镇馆孤品！' },
    { tier:'UR', weight:5, label:'传世春带彩帝王', baseId:'spring-jade', color:'#e59bff', price:36800, line:'一玉紫绿双绝，拍行天价孤品！' }
  ];

  function rollRare() {
    const total = rarePool.reduce((s, r) => s + r.weight, 0);
    let pick = Math.random() * total;
    for (const r of rarePool) {
      pick -= r.weight;
      if (pick <= 0) return Object.assign({}, r);
    }
    return Object.assign({}, rarePool[1]);
  }

  // Curated boutique recipes for 1-tap inspiration ("✨ 换一串")
  const inspirations = [
    { name:'清冷白月光', bg:'dark', seq:['jade-lotus','gold-spacer','mutton-jade','moonstone','mutton-jade','qing-jade','mutton-jade','gold-spacer','moonstone','gold-spacer','mutton-jade','qing-jade','mutton-jade','moonstone','mutton-jade','gold-spacer'] },
    { name:'老钱帝王绿', bg:'moss', seq:['jade-donut','gold-spacer','imperial-jade','moss-jade','imperial-jade','mutton-jade','moss-jade','gold-bead','moss-jade','mutton-jade','imperial-jade','moss-jade','imperial-jade','gold-spacer','moss-jade','gold-spacer'] },
    { name:'暴富金发晶', bg:'wood', seq:['gold-ingot','gold-spacer','rutilated','amber','rutilated','phantom','rutilated','gold-bead','amber','gold-bead','rutilated','phantom','rutilated','amber','rutilated','gold-spacer'] },
    { name:'春日樱花玉', bg:'linen', seq:['jade-butterfly','gold-spacer','sakura','rose-quartz','mutton-jade','sakura','strawberry','gold-spacer','sakura','gold-spacer','strawberry','sakura','mutton-jade','rose-quartz','sakura','gold-spacer'] },
    { name:'古风朱砂翠', bg:'wood', seq:['jade-donut','gold-spacer','nanhong','mutton-jade','spinach-jade','nanhong','russet-jade','gold-spacer','spinach-jade','gold-spacer','russet-jade','nanhong','spinach-jade','mutton-jade','nanhong','gold-spacer'] },
    { name:'星夜防小人', bg:'dark', seq:['jade-donut','gold-spacer','obsidian','lapis','obsidian','turquoise','obsidian','gold-bead','lapis','gold-bead','obsidian','turquoise','obsidian','lapis','obsidian','gold-spacer'] }
  ];

  // Ultra-concise, high-topic cyber jade appraisal (supports both string IDs and {id, rare} objects)
  function appraise(entries, patina) {
    const list = (entries || []).map(e => typeof e === 'string' ? { id: e } : e);
    const n = list.length;
    const cnt = {}, tags = { wealth:0, love:0, calm:0, shield:0, noble:0 };
    let baseVal = 0, goldCnt = 0, rareCnt = 0, bestRare = null;
    const tierRank = { R: 1, SR: 2, SSR: 3, UR: 4 };
    const uniq = new Set();

    list.forEach(entry => {
      const it = byId[entry.id]; if (!it) return;
      cnt[entry.id] = (cnt[entry.id] || 0) + 1;
      uniq.add(entry.id);
      if (entry.rare && entry.rare.price) {
        baseVal += entry.rare.price;
        rareCnt++;
        if (!bestRare || (tierRank[entry.rare.tier] || 0) > (tierRank[bestRare.tier] || 0)) bestRare = entry.rare;
      } else {
        baseVal += it.price;
      }
      if (it.mat === 'gold') goldCnt++;
      if (tags[it.tag] != null) tags[it.tag]++;
    });

    const mult = 1 + (Math.min(100, patina || 0) / 100) * 0.95;
    let val = Math.round((baseVal * mult) / 100) * 100;
    const topTag = Object.entries(tags).sort((a, b) => b[1] - a[1])[0][0];

    let title = '冰润玉阁高定', stamp = '冰种高货', line = '温润生光，戴上好运贴贴', roast = false;

    if (n < 6 && !bestRare) {
      val = 9.9; title = '极简空气串'; stamp = '空气级'; line = '珠子还没绳长，心诚则灵 😂'; roast = true;
    } else if (bestRare && bestRare.tier === 'UR') {
      val = Math.max(88800, val); title = '传世天价帝王串'; stamp = 'UR传世'; line = '开出紫绿双绝孤品，直接登顶拍行 👑';
    } else if (bestRare && bestRare.tier === 'SSR') {
      val = Math.max(58800, val); title = '玻璃种镇馆孤品'; stamp = 'SSR高货'; line = '打灯全透起莹光，榜一大哥让个座 ✨';
    } else if (goldCnt >= Math.max(8, Math.floor(n * 0.6))) {
      val = Math.max(88800, val * 2); title = '纯金大金链'; stamp = '土豪金'; line = '手腕酸了但财神喊大哥 👑';
    } else if (uniq.size >= 8 && !rareCnt) {
      val = 18.8; title = '赛博大杂烩'; stamp = '玄学混战'; line = '月老财神在绳上打起来了 😂'; roast = true;
    } else if (topTag === 'wealth') {
      val = Math.max(18800, val); title = '暴富招财局'; stamp = '帝王招财'; line = '财神爷连夜把你设成置顶 💰';
    } else if (topTag === 'love') {
      val = Math.max(9900, val); title = '十里桃花串'; stamp = '满园春色'; line = '出门买奶茶都能被要微信 🌸';
    } else if (topTag === 'shield') {
      val = Math.max(12800, val); title = '职场防坑结界'; stamp = '金刚护体'; line = '老板画的饼根本近不了身 🛡️';
    } else if (topTag === 'calm') {
      val = Math.max(16800, val); title = '人间清醒玉'; stamp = '羊脂凝脂'; line = '内耗退散，姐情绪稳得一批 🫧';
    } else if (topTag === 'noble') {
      val = Math.max(26800, val); title = '老钱风孤品'; stamp = '玻璃种'; line = '走哪都像刚从拍卖行出来 ✨';
    }

    if (patina >= 98 && !roast && !(bestRare && (bestRare.tier === 'UR' || bestRare.tier === 'SSR'))) stamp = '百年包浆';

    const usedNames = Object.entries(cnt)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => byId[id].name);
    if (bestRare && !usedNames.includes(bestRare.label)) usedNames.unshift(bestRare.tier + '·' + bestRare.label);

    return {
      title, stamp, line, value: val, roast,
      rareTier: bestRare ? bestRare.tier : '',
      patina: Math.round(patina || 0),
      count: n,
      usedNames: usedNames.slice(0, 5)
    };
  }

  window.JadeCatalog = { items, byId, themes, themeById, rarePool, rollRare, inspirations, appraise };
})();
