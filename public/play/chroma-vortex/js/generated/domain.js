/* Generated from src/domain-bridge.ts by npm run build:offline. */
(function() {
	// \0rolldown/runtime.js
	var __defProp = Object.defineProperty;
	var __exportAll = (all, no_symbols) => {
		let target = {};
		for (var name in all) __defProp(target, name, {
			get: all[name],
			enumerable: true
		});
		if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
		return target;
	};
	// src/domain/pigment.ts
	var pigment_exports = /* @__PURE__ */ __exportAll({
		TUBES: () => TUBES,
		applyMud: () => applyMud,
		clamp01: () => clamp01,
		deltaE: () => deltaE,
		finishPigment: () => finishPigment,
		hexToRgb: () => hexToRgb,
		lerp: () => lerp,
		mixParts: () => mixParts,
		pigmentToRgb: () => pigmentToRgb,
		rgbToHex: () => rgbToHex,
		rgbToHsl: () => rgbToHsl,
		rgbToLab: () => rgbToLab,
		rybToRgb: () => rybToRgb,
		scoreAgainstHex: () => scoreAgainstHex,
		scoreFromDeltaE: () => scoreFromDeltaE,
		tubeRgb: () => tubeRgb
	});
	var CUBE = {
		c000: [
			1,
			1,
			1
		],
		c100: [
			.86,
			.118,
			.09
		],
		c010: [
			.965,
			.82,
			.07
		],
		c001: [
			.11,
			.265,
			.69
		],
		c110: [
			.91,
			.505,
			.07
		],
		c011: [
			.16,
			.575,
			.2
		],
		c101: [
			.47,
			.1,
			.56
		],
		c111: [
			.365,
			.268,
			.185
		]
	};
	function lerp(a, b, t) {
		return a + (b - a) * t;
	}
	function lerp3(a, b, t) {
		return [
			lerp(a[0], b[0], t),
			lerp(a[1], b[1], t),
			lerp(a[2], b[2], t)
		];
	}
	function clamp01(x) {
		if (x < 0) return 0;
		if (x > 1) return 1;
		return x;
	}
	function rybToRgb(r, y, b) {
		r = clamp01(r);
		y = clamp01(y);
		b = clamp01(b);
		const c00 = lerp3(CUBE.c000, CUBE.c100, r);
		const c10 = lerp3(CUBE.c010, CUBE.c110, r);
		const c01 = lerp3(CUBE.c001, CUBE.c101, r);
		const c11 = lerp3(CUBE.c011, CUBE.c111, r);
		return lerp3(lerp3(c00, c10, y), lerp3(c01, c11, y), b);
	}
	function applyMud(r, y, b) {
		const mud = Math.min(1, Math.min(r, y, b) * 3.15);
		if (mud <= 1e-4) return {
			r,
			y,
			b
		};
		const k = mud * .88;
		return {
			r: r + (1 - r) * k,
			y: y + (1 - y) * k,
			b: b + (1 - b) * k
		};
	}
	function mixParts(parts) {
		let tr = 0, ty = 0, tb = 0, tw = 0, tk = 0, tm = 0;
		for (const p of parts) {
			const m = p.mass;
			if (!(m > 0)) continue;
			tr += p.r * m;
			ty += p.y * m;
			tb += p.b * m;
			tw += (p.w || 0) * m;
			tk += (p.k || 0) * m;
			tm += m;
		}
		if (tm <= 0) return {
			r: 0,
			y: 0,
			b: 0,
			w: 0,
			k: 0,
			mass: 0,
			rgb: [
				.82,
				.78,
				.72
			]
		};
		return finishPigment(tr / tm, ty / tm, tb / tm, tw / tm, tm, tk / tm);
	}
	function finishPigment(r, y, b, w, mass, k = 0) {
		w = clamp01(w);
		const mx = Math.max(r, y, b);
		let nr = 0, ny = 0, nb = 0;
		if (mx > 1e-6) {
			nr = r / mx;
			ny = y / mx;
			nb = b / mx;
		}
		const mudded = applyMud(nr, ny, nb);
		const rgbP = rybToRgb(mudded.r, mudded.y, mudded.b);
		k = clamp01(k);
		const lift = k < 1 ? clamp01(w / (1 - k)) : 0;
		const rgb = [
			clamp01(rgbP[0] * (1 - lift) + .985 * lift),
			clamp01(rgbP[1] * (1 - lift) + .975 * lift),
			clamp01(rgbP[2] * (1 - lift) + .955 * lift)
		];
		if (k > 0) for (let c = 0; c < 3; c++) rgb[c] = lerp(rgb[c], 27 / 255, k);
		return {
			r,
			y,
			b,
			w,
			k,
			mass,
			rgb
		};
	}
	function pigmentToRgb(r, y, b, w = 0, k = 0) {
		return finishPigment(r, y, b, w || 0, 1, k).rgb;
	}
	function rgbToHex(rgb) {
		let h = "#";
		for (let i = 0; i < 3; i++) {
			const v = Math.round(clamp01(rgb[i]) * 255);
			h += (v < 16 ? "0" : "") + v.toString(16);
		}
		return h.toUpperCase();
	}
	function hexToRgb(hex) {
		const h = hex.replace("#", "");
		return [
			parseInt(h.slice(0, 2), 16) / 255,
			parseInt(h.slice(2, 4), 16) / 255,
			parseInt(h.slice(4, 6), 16) / 255
		];
	}
	function srgbToLinear(c) {
		return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
	}
	function rgbToLab(rgb) {
		const R = srgbToLinear(clamp01(rgb[0]));
		const G = srgbToLinear(clamp01(rgb[1]));
		const B = srgbToLinear(clamp01(rgb[2]));
		const x = R * .4124564 + G * .3575761 + B * .1804375;
		const y = R * .2126729 + G * .7151522 + B * .072175;
		const z = R * .0193339 + G * .119192 + B * .9503041;
		const xn = .95047, yn = 1, zn = 1.08883;
		function f(t) {
			return t > .008856 ? Math.cbrt(t) : 7.787037 * t + 16 / 116;
		}
		const fx = f(x / xn), fy = f(y / yn), fz = f(z / zn);
		return {
			L: 116 * fy - 16,
			a: 500 * (fx - fy),
			b: 200 * (fy - fz)
		};
	}
	function deltaE(lab1, lab2) {
		const dL = lab1.L - lab2.L;
		const da = lab1.a - lab2.a;
		const db = lab1.b - lab2.b;
		return Math.sqrt(dL * dL + da * da + db * db);
	}
	function scoreFromDeltaE(dE) {
		if (dE <= 8) return Math.round(100 - dE / 8 * 10);
		if (dE <= 18) return Math.round(90 - (dE - 8) / 10 * 15);
		if (dE <= 50) return Math.round(75 - (dE - 18) / 32 * 50);
		return Math.max(0, Math.round(25 - (dE - 50) * .5));
	}
	function scoreAgainstHex(rgb, targetHex) {
		const actual = rgbToLab(rgb);
		const target = rgbToLab(hexToRgb(targetHex));
		const dE = deltaE(actual, target);
		return {
			deltaE: dE,
			score: scoreFromDeltaE(dE),
			lightnessDelta: actual.L - target.L
		};
	}
	function rgbToHsl(rgb) {
		const r = clamp01(rgb[0]), g = clamp01(rgb[1]), b = clamp01(rgb[2]);
		const max = Math.max(r, g, b), min = Math.min(r, g, b);
		const l = (max + min) / 2;
		const d = max - min;
		let h = 0, s = 0;
		if (d > 1e-6) {
			s = d / (1 - Math.abs(2 * l - 1));
			if (max === r) h = (g - b) / d % 6;
			else if (max === g) h = (b - r) / d + 2;
			else h = (r - g) / d + 4;
			h *= 60;
			if (h < 0) h += 360;
		}
		return {
			h,
			s,
			l
		};
	}
	var TUBES = {
		red: {
			r: 1,
			y: .02,
			b: 0,
			w: 0,
			label: "红"
		},
		orange: {
			r: .96,
			y: .72,
			b: 0,
			w: 0,
			label: "橙"
		},
		yellow: {
			r: .02,
			y: 1,
			b: 0,
			w: 0,
			label: "黄"
		},
		green: {
			r: .05,
			y: .92,
			b: .78,
			w: .02,
			label: "绿"
		},
		teal: {
			r: 0,
			y: .42,
			b: .95,
			w: .04,
			label: "青"
		},
		blue: {
			r: 0,
			y: .04,
			b: 1,
			w: 0,
			label: "蓝"
		},
		purple: {
			r: .82,
			y: 0,
			b: .88,
			w: .04,
			label: "紫"
		},
		pink: {
			r: .92,
			y: .12,
			b: .18,
			w: .42,
			label: "粉"
		},
		white: {
			r: 0,
			y: 0,
			b: 0,
			w: 1,
			label: "白"
		},
		black: {
			r: 0,
			y: 0,
			b: 0,
			w: 0,
			k: 1,
			label: "黑"
		}
	};
	function tubeRgb(name) {
		const t = TUBES[name];
		return pigmentToRgb(t.r, t.y, t.b, t.w, "k" in t ? t.k : 0);
	}
	// src/domain/scoring.ts
	var scoring_exports = /* @__PURE__ */ __exportAll({
		evaluateRound: () => evaluateRound,
		passScore: () => 75
	});
	function evaluateRound(level, { choice, recipe = [] }) {
		if (level.mode === "tutorial") return {
			score: 100,
			pass: true
		};
		if (level.mode === "guess") {
			const pass = choice === level.correct;
			return {
				score: pass ? 100 : 60,
				pass
			};
		}
		if (level.mode !== "match") throw new Error("Unsupported scoring mode");
		if (!recipe.length || recipe.length > level.drops) throw new RangeError("Invalid drop count");
		const counts = {};
		for (const color of recipe) {
			if (!level.palette.includes(color)) throw new RangeError("Unavailable tube: " + color);
			counts[color] = (counts[color] || 0) + 1;
		}
		const { rgb } = mixParts(level.palette.map((color) => ({
			...TUBES[color],
			mass: counts[color] ?? 0
		})));
		const { score, deltaE, lightnessDelta } = scoreAgainstHex(rgb, level.targetHex);
		return {
			score,
			pass: score >= 75,
			match: {
				targetHex: level.targetHex,
				recipeHex: rgbToHex(rgb),
				counts,
				used: recipe.length,
				budget: level.drops,
				deltaE,
				lightnessDelta
			}
		};
	}
	// src/domain/campaign.ts
	var legacyOrder = [
		1,
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9
	];
	function savedId(value) {
		const id = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
		return typeof id === "number" && Number.isSafeInteger(id) && id > 0 ? id : void 0;
	}
	function createCampaign(definitions, order) {
		const definitionsById = new Map(definitions.map((level) => [level.id, level]));
		if (!order.length || definitionsById.size !== definitions.length || new Set(order).size !== order.length || order.length !== definitions.length) throw new Error("The campaign order must list each level exactly once");
		const levels = order.map((id, index) => {
			const level = definitionsById.get(id);
			if (!level || savedId(id) !== id) throw new Error("Invalid campaign level ID: " + id);
			return {
				...level,
				position: index + 1
			};
		});
		const byId = new Map(levels.map((level) => [level.id, level]));
		function resume(progress) {
			const saved = byId.get(progress.currentLevel);
			if (saved && !progress.cleared.includes(saved.id)) return saved;
			return levels.find((level) => !progress.cleared.includes(level.id)) ?? levels[0];
		}
		function restoreProgress(old) {
			const highest = Math.max(0, Math.trunc(Number(old.highestCleared) || 0));
			const ids = Array.isArray(old.cleared) ? old.cleared : legacyOrder.slice(0, highest);
			const cleared = [...new Set(ids.map(savedId).filter((id) => id !== void 0))];
			const current = savedId(old.currentLevel);
			return {
				currentLevel: current !== void 0 && byId.has(current) ? current : resume({
					currentLevel: 0,
					cleared
				}).id,
				cleared
			};
		}
		function nextAfter(id) {
			const level = byId.get(id);
			return level && levels[level.position];
		}
		function completedCount(progress) {
			return levels.filter((level) => progress.cleared.includes(level.id)).length;
		}
		return {
			levels,
			byId,
			nextAfter,
			resume,
			restoreProgress,
			completedCount
		};
	}
	// src/domain/levels.ts
	var levels_exports = /* @__PURE__ */ __exportAll({
		EIGHT_HEX: () => EIGHT_HEX,
		KHAKI_HEX: () => KHAKI_HEX,
		campaign: () => campaign,
		levels: () => levels,
		tube: () => tube
	});
	function tube(name) {
		return {
			name,
			...TUBES[name]
		};
	}
	var EIGHT = [
		"red",
		"orange",
		"yellow",
		"green",
		"teal",
		"blue",
		"purple",
		"pink"
	];
	var EIGHT_HEX = rgbToHex(mixParts(EIGHT.map(function(n) {
		const t = TUBES[n];
		return {
			r: t.r,
			y: t.y,
			b: t.b,
			w: t.w,
			mass: 1
		};
	})).rgb);
	var KHAKI_HEX = rgbToHex(mixParts([
		{
			r: TUBES.red.r,
			y: TUBES.red.y,
			b: TUBES.red.b,
			w: 0,
			mass: 1
		},
		{
			r: TUBES.yellow.r,
			y: TUBES.yellow.y,
			b: TUBES.yellow.b,
			w: 0,
			mass: 1
		},
		{
			r: TUBES.blue.r,
			y: TUBES.blue.y,
			b: TUBES.blue.b,
			w: 0,
			mass: 1
		},
		{
			r: 0,
			y: 0,
			b: 0,
			w: 1,
			mass: 1.25
		}
	]).rgb);
	var definitions = [
		{
			id: 1,
			title: "原色觉醒",
			art: "lime",
			hue: 0,
			difficulty: 1,
			name: "入门",
			mode: "tutorial",
			palette: [
				"red",
				"yellow",
				"blue"
			],
			startLocked: ["red"],
			scooped: ["yellow", "blue"],
			blobs: [{
				color: "yellow",
				x: .32,
				y: .5,
				radius: .72,
				mass: 8.4
			}, {
				color: "blue",
				x: .68,
				y: .5,
				radius: .72,
				mass: 8.4
			}],
			prompts: {
				start: "先把黄和蓝搅在一起",
				green: "绿了。把红倒进去",
				mud: "越搅越脏"
			}
		},
		{
			id: 2,
			title: "万色漩涡",
			art: "pink",
			hue: 0,
			difficulty: 1,
			name: "全搅进去",
			mode: "guess",
			palette: [],
			guessFirst: true,
			saveName: "脏棕",
			prompt: "八种颜色，搅完会变成啥？",
			afterGuess: "搅开看看",
			right: "对了，就是这摊脏棕。",
			wrong: "这八种颜料混在一起会变成脏棕色。",
			correct: "mud",
			options: [
				{
					id: "white",
					label: "白色",
					hex: "#F3F0EA"
				},
				{
					id: "black",
					label: "黑色",
					hex: "#1B1B1B"
				},
				{
					id: "rainbow",
					label: "彩虹",
					hex: "rainbow"
				},
				{
					id: "mud",
					label: "脏棕",
					hex: EIGHT_HEX
				}
			],
			blobs: EIGHT.map(function(name, i) {
				const a = -Math.PI / 2 + i / 8 * Math.PI * 2;
				return {
					color: name,
					x: .5 + Math.cos(a) * .26,
					y: .5 + Math.sin(a) * .26,
					radius: .24,
					mass: 3.1
				};
			})
		},
		{
			id: 3,
			title: "橙色碰撞",
			art: "orange",
			hue: 0,
			difficulty: 1,
			name: "猜色",
			mode: "guess",
			palette: [],
			guessFirst: true,
			saveName: "橙",
			prompt: "红加黄，你觉得是？",
			afterGuess: "搅开看看",
			right: "橙。颜料也是这么混的。",
			wrong: "红加黄，是橙。",
			correct: "orange",
			options: [
				{
					id: "orange",
					label: "橙",
					hex: rgbToHex(pigmentToRgb(1, 1, 0, 0))
				},
				{
					id: "green",
					label: "绿",
					hex: rgbToHex(pigmentToRgb(0, 1, 1, 0))
				},
				{
					id: "brown",
					label: "棕",
					hex: rgbToHex(pigmentToRgb(1, 1, 1, 0))
				},
				{
					id: "pink",
					label: "粉",
					hex: rgbToHex(pigmentToRgb(.95, .12, .12, .46))
				}
			],
			blobs: [{
				color: "red",
				x: .32,
				y: .5,
				radius: .72,
				mass: 8.2
			}, {
				color: "yellow",
				x: .68,
				y: .5,
				radius: .72,
				mass: 8.2
			}]
		},
		{
			id: 4,
			title: "紫电反应",
			art: "blue",
			hue: 30,
			difficulty: 1,
			name: "猜色",
			mode: "guess",
			palette: [],
			guessFirst: true,
			saveName: "紫",
			prompt: "红加蓝呢？",
			afterGuess: "搅开看看",
			right: "紫。还算干净。",
			wrong: "红加蓝，是紫。",
			correct: "purple",
			options: [
				{
					id: "purple",
					label: "紫",
					hex: rgbToHex(pigmentToRgb(1, 0, 1, 0))
				},
				{
					id: "green",
					label: "绿",
					hex: rgbToHex(pigmentToRgb(0, 1, 1, 0))
				},
				{
					id: "brown",
					label: "棕",
					hex: rgbToHex(pigmentToRgb(1, 1, 1, 0))
				},
				{
					id: "blue",
					label: "蓝",
					hex: rgbToHex(pigmentToRgb(0, 0, 1, 0))
				}
			],
			blobs: [{
				color: "red",
				x: .32,
				y: .48,
				radius: .72,
				mass: 8.2
			}, {
				color: "blue",
				x: .68,
				y: .52,
				radius: .72,
				mass: 8.2
			}]
		},
		{
			id: 5,
			title: "卡其迷雾",
			art: "orange",
			hue: 20,
			difficulty: 2,
			name: "猜色",
			mode: "guess",
			palette: [],
			guessFirst: true,
			saveName: "卡其",
			prompt: "红黄蓝，再加一点白。",
			afterGuess: "搅开看看",
			right: "卡其。三原色一碰，就往泥里走。",
			wrong: "是卡其。再加白也洗不回鲜色。",
			correct: "khaki",
			options: [
				{
					id: "khaki",
					label: "卡其",
					hex: KHAKI_HEX
				},
				{
					id: "graypurple",
					label: "灰紫",
					hex: "#8A7C8C"
				},
				{
					id: "skin",
					label: "肌色",
					hex: "#D9A07A"
				},
				{
					id: "latte",
					label: "浅咖",
					hex: "#A07B5A"
				}
			],
			blobs: [
				{
					color: "red",
					x: .28,
					y: .32,
					radius: .48,
					mass: 5.4
				},
				{
					color: "yellow",
					x: .72,
					y: .32,
					radius: .48,
					mass: 5.4
				},
				{
					color: "blue",
					x: .5,
					y: .72,
					radius: .48,
					mass: 5.4
				},
				{
					color: "white",
					x: .5,
					y: .5,
					radius: .3,
					mass: 3.8
				}
			]
		},
		{
			id: 6,
			title: "落日甜橙",
			art: "orange",
			hue: -10,
			difficulty: 2,
			name: "对色",
			mode: "match",
			palette: [
				"red",
				"yellow",
				"white"
			],
			drops: 6,
			targetHex: "#E88A1A",
			targetName: "橙子橙",
			saveName: "橙子橙",
			prompt: "调一摊橙子橙",
			seedWhite: 0
		},
		{
			id: 7,
			title: "草地回声",
			art: "lime",
			hue: 22,
			difficulty: 2,
			name: "对色",
			mode: "match",
			palette: [
				"red",
				"yellow",
				"blue",
				"white"
			],
			drops: 6,
			targetHex: "#3F8C3A",
			targetName: "草地绿",
			saveName: "草地绿",
			prompt: "调一摊草地绿",
			seedWhite: 0
		},
		{
			id: 8,
			title: "暖瓷肤色",
			art: "pink",
			hue: 55,
			difficulty: 2,
			name: "对色",
			mode: "match",
			palette: [
				"red",
				"yellow",
				"blue",
				"white"
			],
			drops: 8,
			targetHex: "#D9A07A",
			targetName: "皮肤色",
			saveName: "皮肤色",
			prompt: "调一摊皮肤色。小心，很容易搅成泥。",
			seedWhite: 0
		},
		{
			id: 9,
			title: "晚霞切片",
			art: "orange",
			hue: -27,
			difficulty: 3,
			name: "对色",
			mode: "match",
			palette: [
				"red",
				"yellow",
				"blue",
				"white"
			],
			drops: 8,
			targetHex: "#E86B4A",
			targetName: "晚霞",
			saveName: "晚霞",
			prompt: "最后一关：晚霞。要暖，要一点粉，别脏。",
			seedWhite: 0
		}
	];
	for (const { id, title, colorName, art, hue, palette, recipe } of [
		{
			id: 10,
			title: "薰衣草田",
			colorName: "薰衣草",
			art: "pink",
			hue: -48,
			palette: [
				"red",
				"blue",
				"white"
			],
			recipe: [
				"red",
				"blue",
				"white",
				"white"
			]
		},
		{
			id: 11,
			title: "薄荷涌流",
			colorName: "薄荷奶绿",
			art: "blue",
			hue: -27,
			palette: [
				"yellow",
				"blue",
				"white"
			],
			recipe: [
				"yellow",
				"blue",
				"white",
				"white",
				"white"
			]
		},
		{
			id: 12,
			title: "玫瑰陶土",
			colorName: "玫瑰陶土",
			art: "pink",
			hue: 32,
			palette: [
				"red",
				"yellow",
				"blue",
				"white"
			],
			recipe: [
				"red",
				"red",
				"yellow",
				"white",
				"white"
			]
		}
	]) {
		const target = mixParts(recipe.map((color) => ({
			...TUBES[color],
			mass: 1
		})));
		definitions.push({
			id,
			title,
			art,
			hue,
			difficulty: 3,
			mode: "match",
			palette,
			drops: 7,
			targetHex: rgbToHex(target.rgb),
			targetName: colorName,
			saveName: colorName,
			prompt: "调出" + colorName + "，颜色相似度达到 75 分即可过关。"
		});
	}
	var campaign = createCampaign(definitions, [
		1,
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9,
		10,
		11,
		12
	]);
	var levels = campaign.levels;
	// src/domain/cards.ts
	function collect(cards, hex, name, source, date) {
		const key = hex.toUpperCase();
		const card = cards[key] ?? {
			name,
			sources: [],
			date
		};
		const existing = card.sources.find((s) => s.kind === source.kind && s.level === source.level);
		if (!existing) cards[key] = {
			...card,
			sources: [...card.sources, source]
		};
		else if ((source.score ?? -1) > (existing.score ?? -1)) cards[key] = {
			...card,
			sources: card.sources.map((s) => s === existing ? {
				...s,
				score: source.score
			} : s)
		};
		return cards[key];
	}
	// src/domain/rounds.ts
	var rounds_exports = /* @__PURE__ */ __exportAll({
		settleRound: () => settleRound,
		startRound: () => startRound
	});
	function startRound(level, save, started) {
		if (level.mode !== "free") save.currentLevel = level.id;
		return {
			level,
			started,
			hiddenAt: null,
			submitted: false,
			score: 0,
			red: false,
			choice: null,
			drops: 0,
			recipe: []
		};
	}
	function settleRound(round, save, input, catalog = campaign) {
		const { level } = round;
		if (round.submitted || level.mode === "free") return null;
		const result = evaluateRound(level, round);
		const ms = Math.max(1, Math.round(input.now - round.started));
		const record = {
			id: level.id,
			player: save.player,
			date: input.date,
			score: result.score,
			ms
		};
		const next = catalog.nextAfter(level.id);
		const rewardName = level.mode === "tutorial" ? "三原色棕" : level.saveName;
		const updated = {
			...save,
			records: [...save.records, record]
		};
		if (result.pass) {
			updated.cards = { ...save.cards };
			collect(updated.cards, result.match?.recipeHex ?? input.mixedHex, rewardName, {
				kind: "reward",
				level: level.id,
				score: result.score
			}, input.date);
			if (!save.cleared.includes(level.id)) updated.cleared = [...save.cleared, level.id];
			updated.currentLevel = next?.id ?? catalog.resume(updated).id;
		}
		Object.assign(save, updated);
		round.score = result.score;
		round.submitted = true;
		return {
			...result,
			ms,
			next,
			rewardName,
			allCleared: catalog.completedCount(save) === catalog.levels.length
		};
	}
	// src/domain-bridge.ts
	Object.assign(window, { MixGame: {
		pigment: pigment_exports,
		scoring: scoring_exports,
		rounds: rounds_exports,
		collect,
		...levels_exports
	} });
})();
