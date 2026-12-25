/* The 3D miniatures. Each one is built from blocks, stands on y = 0 and faces the viewer.
   p = pen, t = seconds, k = how awake it is, from 0 (resting) to 1 (moving).
   data.js chooses them by name: browser, phone, server, gears, database, ai, cloud, laptop, desk,
   atm, automation, trophy, pharma, map, voice, printer, records, cap, talk, globe, plane. */
window.Models = (() => {
'use strict';
const { sin, cos, PI, min, max, abs, exp, floor, round, hypot } = Math, TAU = PI * 2;
const W = '#f6f6f4', N = '#14213d', B = '#2747d9', S = '#b4cdec', A = '#ffb52e', D = '#2b3c6b', G = '#8ea3d2', P = '#dfe4ee';
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = v => (v = clamp(v), v * v * (3 - 2 * v)), wrap = (v, n) => ((v % n) + n) % n, pop = x => x <= 0 ? 0 : 1 - exp(-6 * x) * cos(9 * x);

/* ---------- small parts ---------- */
const word = (p, x, y, z, h, text, c, o = {}) => { const u = p.label(text, 120); return p.panel(x, y, z, h * u.ratio, h, .003, c, Object.assign({ R: .01, b: .0008, tex: u }, o)); };
const disc = (p, x, y, z, r, d, c, o) => p.at(x, y, z, { rx: PI / 2 }, () => p.cyl(0, -d / 2, 0, r, d, c, Object.assign({ b: .025 }, o)));
const tick = (p, x, y, z, s, c) => { p.rod([x - s * .5, y, z], [x - s * .12, y - s * .38, z], s * .12, c); p.rod([x - s * .12, y - s * .38, z], [x + s * .52, y + s * .4, z], s * .12, c); };
const badge = (p, x, y, z, r, c = B) => { if (r < .01) return; disc(p, x, y, z, r, .09, c); tick(p, x, y + r * .02, z + .06, r * .85, W); };
const ring = (p, x, y, z, r, th, c, n = 18, from = 0, to = TAU, o) => { let q = null; for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n, e = [x + cos(a) * r, y + sin(a) * r, z]; if (q) p.rod(q, e, th, c, o); q = e; } };
const cog = (p, x, y, z, r, a, c, hub = W) => p.at(x, y, z, { rx: PI / 2 }, () => p.at(0, 0, 0, { ry: a }, () => {
  const n = max(7, round(r * 22)); p.cyl(0, -.08, 0, r * .8, .16, c, { b: .025 });
  for (let i = 0; i < n; i++) { const q = i / n * TAU; p.box(cos(q) * r * .86, -.07, sin(q) * r * .86, r * .36, .14, r * 2.5 / n, c, { ry: -q, b: .022 }); }
  p.cyl(0, -.1, 0, r * .32, .2, hub, { b: .025 });
}));
const page = (p, w, h, marks = 0, c = W) => {
  p.panel(0, 0, 0, w, h, .03, c, { R: .04 }); p.panel(-w * .14, h * .84, .018, w * .5, h * .06, .012, N, { R: .01 });
  for (let i = 0; i < 6; i++) { const l = [.76, .7, .76, .6, .74, .44][i], hot = marks > 0 && (i === 2 || i === 3), y = h * (.69 - i * .105);
    if (hot) { const m = clamp(marks * 2 - (i - 2)); p.panel(-w * .4 + w * (l + .06) * m / 2, y - h * .022, .02, w * (l + .06) * m, h * .085, .014, A, { R: .012, lit: .35 }); }
    p.panel(-w * .38 + w * l / 2, y, hot ? .03 : .018, w * l, h * .036, .012, hot ? N : G, { R: .008 }); }
};
const capsule = (p, x, y, z, o, c1 = B, c2 = W, s = 1) => p.at(x, y, z, Object.assign({ s }, o), () => { p.rod([-.1, 0, 0], [-.005, 0, 0], .085, c1, { gloss: .9 }); p.rod([.005, 0, 0], [.1, 0, 0], .085, c2, { gloss: .9 }); });
const lens = (p, x, y, z, r, c = N) => { ring(p, x, y, z, r, r * .13, c, 22); p.rod([x + r * .78, y - r * .78, z], [x + r * 1.6, y - r * 1.6, z], r * .19, A); };
const confetti = (p, t, k, n = 26, w = 1.3, h = 1.9) => { if (k > .02) for (let i = 0; i < n; i++) { const f = wrap(t * (.22 + (i % 5) * .035) + i * .381, 1), a = i * 2.4; p.box(cos(a) * w * (.35 + (i % 7) / 10) + sin(t + i) * .08, h * (1 - f), sin(a) * w * .6, .07 * k, .012, .045 * k, [A, S, W, B][i % 4], { rx: t * 3 + i, ry: t * 2 + i, b: .002, fog: p.fog, lit: .35 }); } };

const M = {
  browser(p, t, k) {
    const z = .055 + .11 * k, tap = k * max(0, sin(t * 2.2)) ** 10;
    p.panel(0, .04, 0, 1.4, 1.04, .1, W, { R: .1 }).panel(0, .905, .014, 1.4, .175, .1, N, { R: .08 });
    [A, S, W].forEach((c, i) => p.ball(-.57 + i * .1, .992, .068, .032, c, { lit: .35 })); p.panel(.2, .945, .066, .66, .09, .02, D, { R: .045 });
    p.panel(-.32, .4, z, .56, .42, .06, B, { R: .06 }).ball(-.45, .7, z + .035, .055, A, { lit: .4 }); p.panel(-.28, .43, z + .035, .4, .1, .02, S, { R: .05 });
    p.panel(.33, .72, z, .5, .1, .05, N, { R: .04 }).panel(.29, .6, z - .02, .42, .05, .03, G, { R: .025 }).panel(.25, .51, z - .02, .34, .05, .03, G, { R: .025 });
    p.panel(.21, .3, z + .03 - tap * .08, .3, .14, .08, A, { R: .07, lit: .15 }); [0, 1, 2].forEach(i => p.panel(-.42 + i * .42, .12, z - .03, .34, .12, .03, i === 1 ? S : P, { R: .04 }));
  },
  phone(p, t, k) {
    const z = .075 + .06 * k, q = ease(sin(t * 1.4) * 3 + .5);
    p.panel(0, .02, 0, .68, 1.24, .12, N, { R: .14 }).panel(0, .075, .045, .59, 1.13, .04, B, { R: .1 }).panel(0, 1.11, .07, .18, .045, .02, N, { R: .022 });
    [W, S, W, S, A, W, W, W, S].forEach((c, i) => p.panel(-.17 + (i % 3) * .17, .5 - floor(i / 3) * .17, z, .13, .13, .04, c, { R: .04 }));
    p.panel(0, .76 + (1 - q) * .1 * k, z + .05 * q * k, .5, .24, .04, W, { R: .06 }); p.at(0, .76 + (1 - q) * .1 * k, z + .05 * q * k + .024, {}, () => { p.ball(-.15, .12, 0, .05, A); p.panel(.07, .14, 0, .26, .04, .012, N, { R: .015 }).panel(.03, .07, 0, .18, .035, .012, G, { R: .015 }); });
  },
  server(p, t, k) {
    for (let i = 0; i < 3; i++) p.at(0, .03 + i * .37, k * .09 * max(0, sin(t * 1.6 - i * 1.3)), {}, () => {
      p.box(0, 0, 0, 1.04, .32, .8, i === 1 ? S : W, { R: .08, b: .05 }).panel(0, .045, .395, .92, .23, .03, N, { R: .05 });
      for (let j = 0; j < 5; j++) p.panel(-.37 + j * .07, .095, .413, .032, .13, .012, D, { R: .012 });
      for (let j = 0; j < 4; j++) { const on = sin(t * (3 + j * 1.7 + i) + j * 2.1 + i * 1.3) > -.25; p.ball(.1 + j * .095, .16, .412, .028, [A, S, S, W][j], { lit: on ? 1 : .05 }); if (on && !j) p.spark(.1, .16, .44, .1, A, .5 * k); }
    });
  },
  gears(p, t, k) {
    const a = t * (.2 + k * .8); p.box(.04, 0, 0, 1.1, .08, .5, N, { R: .12 }); p.box(-.24, .06, -.02, .12, .5, .1, N); p.box(.42, .06, -.02, .1, .86, .1, N);
    cog(p, -.24, .56, .1, .47, a, B); cog(p, .42, .93, .1, .27, -a * 1.7 + .24, S, N); cog(p, .4, .34, .12, .22, -a * 2.1, A, N);
  },
  database(p, t, k) {
    for (let i = 0; i < 3; i++) { const y = .03 + i * (.33 + k * .045) + k * .035 * sin(t * 2.4 - i * .9), top = i === 2; p.cyl(0, y, 0, .52, .28, top ? B : W, { b: .07 }).cyl(0, y + .105, 0, .526, .07, top ? S : B, { b: .01 });
      const on = sin(t * 4 - i * 1.4) > -.1; p.ball(.2, y + .205, .47, .028, A, { lit: on ? 1 : .2 }); }
    if (k > .02) for (let i = 0; i < 4; i++) { const f = wrap(t * .5 + i / 4, 1); p.box(cos(i * 1.7) * .2, 1.12 + k * .1 + f * .55, sin(i * 1.7) * .2, .11 * k * sin(f * PI), .11 * k * sin(f * PI), .11 * k * sin(f * PI), i % 2 ? A : S, { ry: t + i, b: .02, lit: .3 }); }
  },
  ai(p, t, k) {
    const y = .84 + .05 * sin(t * 1.7), u = p.label('AI', 150); p.box(0, .1, 0, 1.04, .17, 1.04, N, { R: .13 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { p.box(-.36 + i * .18, .05, s * .55, .075, .06, .17, S, { gloss: .8 }); p.box(s * .55, .05, -.36 + i * .18, .17, .06, .075, S, { gloss: .8 }); }
    p.box(0, .26, 0, .76, .05, .76, B, { R: .11, lit: .2 + .2 * k }).box(0, .309, .08, .5, .006, .5 / u.ratio, B, { tex: u, b: .001, lit: .2 + .2 * k });
    p.ball(0, y, 0, .165 + .015 * k * sin(t * 5), A, { lit: .8 }).spark(0, y, 0, .62, A, .35 + .25 * k);
    for (let i = 0; i < 4; i++) { const a = t * (1 + i * .27) + i * 1.7, r = .44; p.ball(cos(a) * r, y + sin(a + i * 1.9) * .17, sin(a) * r, .05, [W, S, B, W][i], { lit: .25 }); }
    for (let i = 0; i < 5; i++) { const f = wrap(t * .8 + i / 5, 1); p.ball(0, .33 + f * (y - .45), 0, .018, A, { lit: 1 }); }
  },
  cloud(p, t, k) {
    const b = .04 * sin(t * 1.5) * k; [[-.42, .3, 0, .28], [0, .42, 0, .4], [.42, .3, .02, .3], [.15, .26, .2, .26], [-.2, .24, .2, .24]].forEach(([x, y, z, r]) => p.ball(x, y + b, z, r, W));
    for (let i = 0; i < 3; i++) { const f = wrap(t * .6 + i / 3, 1); p.ball(-.3 + i * .3, .1 - f * .1 + b, .3, .05, i % 2 ? A : B, { lit: .5 }); }
  },
  laptop(p, t, k) {
    p.box(0, 0, .14, 1.36, .075, .88, S, { R: .09 }).box(0, .072, .04, 1.16, .012, .42, N, { R: .04, b: .004 }).box(0, .072, .42, .38, .008, .2, G, { R: .03, b: .003 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) p.box(-.48 + i * .12, .08, -.09 + r * .13, .09, .018 - .012 * k * max(0, sin(t * 11 + i * 2.3 + r * 4)) ** 12, .09, D, { b: .008 });
    p.at(0, .07, -.28, { rx: -.24 }, () => { p.panel(0, 0, 0, 1.36, .92, .06, N, { R: .08 }).panel(0, .06, .024, 1.24, .8, .02, '#0c1630', { R: .04 });
      const T = wrap(t * 1.3, 11); [[0, .5, A], [.1, .66, S], [.2, .4, W], [.2, .58, S], [.1, .3, W], [0, .16, A]].forEach(([x, w, c], i) => { const f = 1 - k + k * clamp(T - i); if (f > .02) p.panel(-.52 + x + w * f / 2, .72 - i * .105, .04, w * f, .048, .014, c, { R: .02, lit: .85 }); }); });
  },
  desk(p, t, k) {
    p.box(0, 0, -.12, .56, .05, .36, S, { R: .1 }).box(0, .04, -.2, .11, .4, .08, S);
    p.at(0, .3, -.12, {}, () => { p.panel(0, 0, 0, 1.56, .98, .09, N, { R: .08 }).panel(0, .06, .036, 1.44, .86, .03, W, { R: .04 }).panel(-.55, .06, .05, .32, .86, .02, B, { R: .04 });
      [0, 1, 2, 3].forEach(i => p.panel(-.55, .7 - i * .14, .064, .2, .05, .012, i === floor(wrap(t * .7, 4)) ? A : S, { R: .02 })); p.panel(.02, .78, .055, .6, .06, .014, N, { R: .02 });
      for (let i = 0; i < 6; i++) { const h = .1 + .42 * (.5 + .5 * sin(i * 1.3 + t * 1.4 * k)); p.panel(-.22 + i * .155, .14, .065 + .02 * k, .1, h, .035, i === 4 ? A : i % 2 ? S : B, { R: .025 }); } });
    p.box(-.12, 0, .44, .94, .055, .3, W, { R: .06 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) p.box(-.48 + i * .12, .05, .38 + r * .12, .085, .02, .08, G, { b: .008 });
    p.cyl(.66, 0, .4, .12, .26, A, { b: .03 }).cyl(.66, .235, .4, .095, .03, N, { b: .005 }); ring(p, .8, .14, .4, .07, .022, A, 10, -1.6, 1.6);
    for (let i = 0; i < 3; i++) { const f = wrap(t * .4 + i / 3, 1); p.spark(.66 + sin(f * 5 + i) * .05, .32 + f * .4, .4, .1, W, .3 * sin(f * PI) * k); }
  },
  atm(p, t, k) {
    p.box(0, 0, 0, 1.02, 1.5, .74, W, { R: .1, b: .06 }).box(0, 1.17, .02, 1.08, .36, .78, B, { R: .1, b: .05 }); word(p, 0, 1.225, .413, .25, 'ATM', B);
    p.panel(-.08, .74, .37, .68, .37, .03, N, { R: .04 }).panel(-.08, .77, .388, .6, .31, .012, S, { R: .03, lit: .5 }); const s = floor(wrap(t * .5, 3)); if (s === 2) tick(p, -.08, .93, .4, .2, B); else [0, 1, 2].forEach(i => p.panel(-.2 + (s ? .03 : 0), .98 - i * .075, .398, [.3, .22, .26][i], .035, .01, i ? B : N, { R: .01 }));
    p.panel(.4, .86, .372, .1, .22, .02, N, { R: .02 }).box(0, .54, .42, .9, .08, .3, S, { R: .05 }); for (let i = 0; i < 9; i++) p.box(-.22 + (i % 3) * .11, .61, .35 + floor(i / 3) * .085, .08, .025, .06, i === 8 ? A : W, { b: .008 }); p.box(.24, .61, .43, .22, .02, .16, N, { R: .02 });
    p.panel(0, .3, .372, .66, .1, .02, N, { R: .03 }); const q = ease(wrap(t * .5, 1) * 2.2) * (1 - ease(wrap(t * .5, 1) * 6 - 5)); p.box(0, .335, .36 + q * .17 * (.4 + .6 * k), .5, .022, .3, A, { R: .02, b: .006 }).box(0, .356, .36 + q * .17 * (.4 + .6 * k), .16, .004, .16, W, { R: .08, b: .002 });
    badge(p, .56, 1.0 + .04 * sin(t * 2), .6, .21 + .02 * k * sin(t * 3), N);
  },
  automation(p, t, k) {
    p.box(0, .2, 0, 2, .13, .56, N, { R: .065, b: .06 }); [-.75, .75].forEach(x => p.box(x, 0, 0, .12, .22, .44, D)); for (let i = 0; i < 9; i++) p.box(wrap(i * .2222 + t * .35 * (.25 + .75 * k), 2) - 1, .331, 0, .03, .006, .5, D, { b: .001 });
    for (let i = 0; i < 4; i++) { const x = wrap(i * .5 + t * .35 * (.25 + .75 * k), 2) - 1, s = clamp((1 - abs(x)) * 7); if (abs(x) < .16) continue; p.at(x, .335, 0, { s }, () => { if (x < 0) p.box(0, 0, 0, .26, .06, .3, S, { ry: i * .9, R: .02 }).box(.03, .06, .01, .22, .05, .26, A, { ry: i * .9 + .5, R: .02 }); else p.at(0, 0, 0, { rx: -.12, ry: .3, s: .5 }, () => page(p, .62, .8, 1)); }); }
    p.box(0, .33, 0, .56, .8, .72, B, { R: .1, b: .05 }).panel(0, .33, .3, .56, .5, .14, B, { R: .08 }); cog(p, 0, .84, .4, .2, t * (.3 + k * 1.6), W, A); p.cyl(0, 1.12, 0, .09, .1, A, { lit: .3 + .7 * (sin(t * 6) > 0 ? k : 0) }); if (sin(t * 6) > 0) p.spark(0, 1.2, 0, .3, A, .6 * k);
  },
  trophy(p, t, k) {
    const g = { gloss: 1.1 }; p.box(0, 0, 0, .8, .32, .8, N, { R: .09, b: .05 }); word(p, 0, .055, .403, .21, 'ACE', N); p.cyl(0, .32, 0, .28, .07, A, g).cyl(0, .38, 0, .085, .2, A, g).ball(0, .56, 0, .13, A, g);
    p.cyl(0, .6, 0, .2, .56, A, { taper: 2.05, gloss: 1.1, b: .03 }).cyl(0, 1.13, 0, .43, .06, A, g).cyl(0, 1.165, 0, .37, .03, '#b87a12', { b: .004 });
    for (const s of [-1, 1]) p.on([s, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], () => 0), ring(p, s * .42, .93, 0, .17, .04, A, 12, s > 0 ? -1.7 : 1.4, s > 0 ? 1.7 : 4.9, g);
    p.at(0, .89, .345, { rx: .22 }, () => { for (let i = 0; i < 5; i++) p.at(0, 0, 0, { rz: i * TAU / 5 }, () => p.box(0, -.005, 0, .13, .18, .06, W, { taper: .03, b: .004 })); }); confetti(p, t, k);
    p.spark(0, .9, .2, 1.1, A, .16 * k);
  },
  pharma(p, t, k) {
    p.at(-.3, 0, -.3, { ry: .16, s: .86 }, () => M.browser(p, t, k * .5));
    p.cyl(.5, 0, .2, .27, .52, W, { b: .07 }).cyl(.5, .13, .2, .276, .25, S, { b: .01 }).cyl(.5, .52, .2, .22, .16, B, { b: .03 }); p.box(.5, .2, .47, .06, .13, .03, B, { b: .008 }).box(.5, .235, .47, .13, .06, .03, B, { b: .008 });
    const h = i => abs(sin(t * 2.6 + i * 1.1)) * .2 * k; capsule(p, -.12, .1 + h(0), .46, { ry: .5, rz: h(0) * 3 }); capsule(p, -.5, .1 + h(1.4), .5, { ry: -.6, rz: -h(1.4) * 3 }, A, W); capsule(p, .14, .1 + h(2.6), .68, { ry: -.2, rz: h(2.6) * 2 }, S, B, .9);
  },
  map(p, t, k) {
    [0, 1, 2].forEach(i => p.box((i - 1) * .59, .05, 0, .6, .05, 1.24, i % 2 ? W : P, { rz: (i % 2 ? -1 : 1) * .06, R: .03, b: .015 })); const y = .105;
    p.box(0, y, .3, 1.7, .012, .08, G, { b: .003 }).box(-.3, y, 0, .08, .012, 1.16, G, { b: .003 }).box(.42, y, 0, .08, .012, 1.16, G, { b: .003 }).box(.06, y, -.3, .74, .012, .08, G, { b: .003 });
    [[-.62, .02, .22, .34, B], [-.62, -.34, .2, .2, S], [.05, 0, .26, .24, S], [.68, .02, .2, .42, W], [.68, -.36, .18, .2, B], [.05, .46, .24, .1, S], [.68, .47, .16, .16, A]].forEach(([x, z, w, h, c]) => p.box(x, y, z, w, h, w, c, { R: .03 }));
    const R = [[-.78, .3], [-.3, .3], [-.3, -.3], [.42, -.3], [.42, .3], [.8, .3]], L = [.48, .6, .72, .6, .38], T = 2.78, at = d => { for (let i = 0; i < 5; i++) { if (d <= L[i]) { const f = d / L[i]; return [R[i][0] + (R[i + 1][0] - R[i][0]) * f, R[i][1] + (R[i + 1][1] - R[i][1]) * f]; } d -= L[i]; } return R[5]; };
    const u = k > .02 ? wrap(t * .16, 1.15) : .6, d = min(1, u) * T; for (let q = 0; q < d; q += .1) { const e = at(q); p.cyl(e[0], y + .01, e[1], .026, .014, A, { b: .004, lit: .7 }); }
    const e = at(d), hop = abs(sin(t * 5)) * .1 * k; p.at(e[0], y + .02 + hop, e[1], {}, () => { p.cyl(0, 0, 0, .03, .3, B, { taper: 5.4, b: .01, fine: true }).ball(0, .36, 0, .185, B, { gloss: .7 }).ball(0, .39, .13, .085, W); }); p.spark(e[0], y + .05, e[1], .3, A, .5 * k);
  },
  voice(p, t, k) {
    p.cyl(0, 0, 0, .34, .08, N, { b: .035 }).rod([0, .05, 0], [0, .4, 0], .045, S); ring(p, 0, .84, 0, .33, .04, S, 14, PI, TAU); p.rod([0, .4, 0], [0, .52, 0], .045, S);
    p.rod([0, .7, 0], [0, 1.12, 0], .235, B, { gloss: .8 }).rod([0, .96, 0], [0, 1.13, 0], .242, W, { gloss: .5 }); for (let i = 0; i < 4; i++) p.cyl(0, .93 + i * .085, 0, .247 - i * i * .004, .02, G, { b: .005 });
    const e = .3 + .7 * abs(sin(t * .9)); for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { const h = .1 + (.62 - j * .07) * abs(sin(t * 4.2 + j * 1.3 + s * .4)) * e * (.25 + .75 * k); p.box(s * (.45 + j * .15), .86 - h / 2, 0, .085, h, .085, j % 2 ? S : A, { R: .042, b: .042, lit: .35 }); }
  },
  printer(p, t, k) {
    const q = wrap(t * .3, 1); p.box(0, 0, 0, 1.6, .64, .98, W, { R: .15, b: .08 }).panel(0, .2, .485, 1.18, .16, .03, N, { R: .05 }).box(0, .63, -.06, 1.26, .09, .62, S, { R: .1 }).panel(0, .68, -.36, .96, .56, .04, W, { rx: -.32, R: .03 });
    p.panel(.6, .44, .49, .2, .1, .02, B, { R: .03, lit: .5 }).ball(.38, .49, .495, .03, A, { lit: 1 }); p.at(0, .24, .48 + q * .42 * k, { rx: PI / 2 - .06 }, () => p.at(0, -.3, 0, {}, () => page(p, .96, .62, 0)));
  },
  records(p, t, k) {
    p.panel(0, .02, 0, 1.16, 1.5, .08, B, { R: .1 }).panel(0, .1, .045, 1, 1.28, .03, W, { R: .05 }).panel(0, 1.42, .06, .46, .15, .1, N, { R: .06 }).ball(0, 1.55, .04, .07, N);
    p.panel(-.28, .98, .065, .3, .3, .02, S, { R: .06 }).ball(-.28, 1.18, .07, .06, N).panel(-.28, 1.0, .075, .18, .1, .03, N, { R: .05 }); p.panel(.18, 1.2, .064, .42, .06, .014, N, { R: .02 }).panel(.14, 1.1, .064, .34, .04, .014, G, { R: .015 }).panel(.1, 1.02, .064, .26, .04, .014, G, { R: .015 });
    p.panel(0, .5, .064, .88, .36, .014, '#e6edf9', { R: .04 }); const beat = x => { const q = wrap(x, .44); return q > .16 && q < .2 ? (q - .16) * 3.4 : q >= .2 && q < .26 ? .136 - (q - .2) * 4.6 : q >= .26 && q < .3 ? -.14 + (q - .26) * 3.5 : 0; };
    const f = wrap(t * .55, 1.25); let o = null; for (let i = 0; i <= 44; i++) { const x = i / 44, e = [-.42 + x * .84, .68 + beat(x * .88), .085]; if (o && (x < f || k < .02)) p.rod(o, e, .014, B, { lit: .3 }); o = e; } if (f < 1) p.ball(-.42 + f * .84, .68 + beat(f * .88), .1, .04, A, { lit: 1 }).spark(-.42 + f * .84, .68 + beat(f * .88), .13, .2, A, .7);
    [.36, .27, .18].forEach((y, i) => { p.panel(-.38, y, .066, .06, .06, .018, i < 2 ? B : S, { R: .015 }).panel(.02 - i * .05, y + .01, .064, .62 - i * .1, .036, .014, G, { R: .015 }); });
  },
  cap(p, t, k) {
    const y = .5 + .05 * sin(t * 1.6) * k, sw = sin(t * 2.1) * .07 * k; p.box(0, 0, 0, 1.2, .2, .86, B, { ry: .12, R: .04 }).box(.03, .03, .03, 1.17, .14, .84, W, { ry: .12 }); p.box(.04, .2, 0, 1.04, .17, .76, A, { ry: -.14, R: .04 }).box(.07, .225, .03, 1.01, .12, .74, W, { ry: -.14 });
    p.at(0, y, 0, { rz: -.07, rx: .05 }, () => { p.cyl(0, 0, 0, .37, .24, N, { taper: .92, b: .04 }).box(0, .23, 0, 1.12, .055, 1.12, N, { ry: PI / 4, R: .05, b: .02 }).cyl(0, .285, 0, .05, .03, A); p.rod([0, .3, 0], [.44, .29, .3], .016, A).rod([.44, .29, .3], [.5 + sw, .02, .34], .016, A); p.cyl(.5 + sw, -.13, .34, .045, .16, A, { taper: .6, b: .01 }); });
  },
  talk(p, t, k) {
    const bub = (x, y, z, w, h, c, s, side) => { p.at(x, y + .035 * k * sin(t * 2 + side * 1.6), z, { rz: side * -.05 }, () => { p.panel(0, 0, 0, w, h, .16, c, { R: .16, b: .05 }); p.box(side * w * .26, -.13, 0, .2, .2, .12, c, { rz: PI / 4, b: .03 }); word(p, 0, h * .16, .083, h * .68, s, c); }); };
    bub(-.34, .72, -.1, .98, .68, B, 'Hello', -1); bub(.32, .2, .2, 1.12, .7, W, 'नमस्ते', 1);
  },
  plane(p, t, k) {
    p.rod([0, 0, -.3], [0, 0, .3], .09, W, { gloss: .8 }).box(-.27, -.02, -.02, .44, .03, .2, B, { ry: -.35, R: .03, b: .012 }).box(.27, -.02, -.02, .44, .03, .2, B, { ry: .35, R: .03, b: .012 }); p.box(0, .02, -.33, .34, .025, .11, B, { R: .03, b: .01 }).box(0, .04, -.33, .03, .2, .12, A, { b: .01 }); p.ball(0, .05, .24, .05, N, { gloss: 1 });
  },
  globe(p, t, k) {
    const y = .74, r = .54, a = t * .35 * (.3 + .7 * k) - .5; p.cyl(0, 0, 0, .32, .07, N, { b: .03 }).rod([0, .05, 0], [0, .2, 0], .05, N); p.at(0, y, 0, { rz: -.3 }, () => p.at(0, 0, 0, { ry: a }, () => { p.ball(0, 0, 0, r, B, { gloss: .8 }); land().forEach(([x, q, z, h]) => p.ball(x * r * .985, q * r * .985, z * r * .985, h ? .062 : .034, h ? A : W, { fine: false, lit: h ? .6 : .1 })); }));
    ring(p, 0, y + .02, 0, .7, .055, N, 20, .12, PI - .12); for (const s of [-1, 1]) p.at(s * .68, y - .02, 0, { rz: PI / 2 }, () => p.cyl(0, -.1, 0, .2, .2, A, { b: .06 }).cyl(0, s < 0 ? -.13 : .09, 0, .14, .05, N, { b: .02 }));
    const f = -t * .9 * (.35 + .65 * k); p.at(0, y, 0, { rx: .35, rz: .22 }, () => p.at(cos(f) * .98, 0, sin(f) * .98, { ry: -f + PI, s: .62 }, () => M.plane(p, t, k)));
  },
};
/* the world in dots, ten degrees apart; Mumbai is the bright one */
let dots = null;
function land() {
  if (dots) return dots; dots = [];
  ['............#####..###......#.......', '.....#######.####..#.....##########.', '..###########.##...#..#############.', '....########..##....###############.', '......######......##.#############..', '......#####.......##.####.#######...', '.......####.......####.###.#####....', '........##.......########..###.#....', '.........##......########...##..#...', '..........###.....########......#...', '..........#####......####......#.#..', '..........####.......###.........#..', '...........###.......###.......###..', '...........##........##........####.', '...........#.........#..........##..', '...........#......................#.'].forEach((row, i) => [...row].forEach((c, j) => { if (c !== '#') return; const la = (75 - i * 10) * PI / 180, lo = (j * 10 - 180) * PI / 180; dots.push([sin(lo) * cos(la), sin(la), cos(lo) * cos(la), 0]); }));
  const la = 19 * PI / 180, lo = 73 * PI / 180; dots.push([sin(lo) * cos(la), sin(la), cos(lo) * cos(la), 1]); return dots;
}

/* a head, as the points a scanner would see. It is worked out a few rows at a time, so the page never waits */
const head = (() => {
  const len = hypot, sph = (x, y, z, a, b, c, r) => len(x - a, y - b, z - c) - r, ell = (x, y, z, a, b, c, p, q, r) => { const k = len((x - a) / p, (y - b) / q, (z - c) / r); return (k - 1) * min(p, q, r); };
  const cap = (x, y, z, a, b, r) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [x - a[0], y - a[1], z - a[2]], h = clamp((v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)); return len(v[0] - d[0] * h, v[1] - d[1] * h, v[2] - d[2] * h) - r; };
  const U = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, C = (a, b, k) => -U(-a, b, k);
  const f = (X, y, z) => { const x = abs(X);
    let d = ell(x, y, z, 0, .36, -.14, .7, .7, .8); d = U(d, ell(x, y, z, 0, -.2, .14, .56, .7, .6), .22); d = U(d, sph(x, y, z, .3, -.52, .22, .19), .24); d = U(d, sph(x, y, z, 0, -.76, .5, .15), .2); d = U(d, sph(x, y, z, .33, -.14, .48, .19), .16); d = U(d, cap(x, y, z, [0, .3, .66], [.34, .32, .56], .09), .12);
    d = C(d, sph(x, y, z, .25, .13, .9, .2), .1); d = U(d, ell(x, y, z, .25, .12, .6, .13, .085, .12), .025); d = U(d, cap(x, y, z, [0, .26, .7], [0, -.1, .93], .07), .07); d = U(d, sph(x, y, z, .075, -.13, .8, .065), .05);
    d = U(d, ell(x, y, z, 0, -.4, .7, .19, .045, .09), .05); d = C(d, ell(x, y, z, 0, -.445, .82, .17, .012, .08), .03); d = U(d, ell(x, y, z, 0, -.5, .68, .15, .05, .09), .06); d = U(d, ell(x, y, z, .7, .06, -.04, .07, .2, .13), .05);
    d = U(d, cap(x, y, z, [0, -.6, -.14], [0, -1.5, -.2], .34), .16); return U(d, ell(x, y, z, 0, -1.72, -.14, 1.16, .36, .42), .2); };
  const o = [], rows = 84, m = 136; let r = 0, done = null;
  const row = () => { const y = 1.1 - r / (rows - 1) * 2.66; for (let i = 0; i <= m / 2; i++) { const a = (i + (r % 2) / 2) / m * TAU, sx = sin(a), sz = cos(a); let q = 1.3, hit = false; for (let n = 0; n < 30; n++) { const d = f(sx * q, y, sz * q - .05); if (d < .004) { hit = true; break; } q -= d * .85; if (q < .02) break; }
    if (!hit || q < .05 || a > PI + .001) continue; const x = sx * q, z = sz * q - .05, e = .01, nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e), l = len(nx, ny, nz) || 1, w = wrap(sin(i * 12.99 + r * 78.2) * 437.5, 1);
    o.push(x, y, z, w, nx / l, ny / l, nz / l); if (x > .004) o.push(-x, y, z, wrap(w * 7.3, 1), -nx / l, ny / l, nz / l); } r++; };
  return ms => { const end = performance.now() + ms; while (!done) { if (r < rows) row(); else { done = new Float32Array(o); break; } if (performance.now() > end) return null; } return done; };
})();

/* ---------- the three project scenes ---------- */
const Scenes = {
  /* a page leaves the printer, the lens finds the answer, the payment lands */
  print(p, t, k) {
    const T = wrap(t, 9), out = ease(T / 1.6), up = ease((T - 1.4) / 1.4), look = ease((T - 2.8) / .8), read = clamp((T - 3.4) / 1.8), paid = T - 5.6, bye = ease((T - 8.2) / .8);
    p.at(0, -1.5, 0, {}, () => p.at(0, 0, 0, { ry: -.42 }, () => {
      p.box(0, 0, 0, 2.5, .95, 1.55, W, { R: .22, b: .11 }).panel(0, .3, .77, 1.84, .24, .04, N, { R: .07 }).box(0, .93, -.1, 2, .14, 1, S, { R: .16 }).panel(0, 1.02, -.56, 1.5, .8, .06, W, { rx: -.32, R: .05 }).panel(0, 1.0, -.5, 1.5, .7, .04, P, { rx: -.36, R: .05 });
      p.panel(.98, .64, .775, .3, .16, .03, B, { R: .04, lit: .6 }).ball(.68, .72, .785, .045, A, { lit: 1 }).ball(.55, .72, .785, .045, sin(t * 5) > 0 ? S : D, { lit: .6 }); p.box(0, .05, .98, 1.7, .05, .6, S, { R: .1 });
      const a = up, q = 1 - bye; if (T < 8.95) p.on(E().blend(E().mul(E().trs(0, .36, .4 + out * .8, { rx: PI / 2 - .05 }), E().trs(0, -.7, 0)), E().trs(-.1, 1.5 + .05 * sin(t * 1.8) + bye * 1.4, .95, { ry: .3, rx: -.02, s: 1.24 * q + .001 }), a), () => { page(p, 1.36, 1.74, read); if (paid > 0) badge(p, .62, .16, .12, .26 * pop(paid * .9), B); });
      if (look > 0 && bye < 1) p.at(-.3 + 1 * ease(read) + (1 - look) * 1.6, 2.5 - .34 * ease(read * 2 - .8) + (1 - look) * .8, 1.45, { ry: .3, s: look * (1 - bye) }, () => lens(p, 0, 0, 0, .36));
      if (paid > .2 && bye < 1) for (let i = 0; i < 3; i++) { const f = clamp((paid - .2 - i * .22) / .7), y = .2 + i * .115 + (1 - f * f) * 2.6 + (f >= 1 ? 0 : 0), u = p.label('₹', 120); if (f > 0) p.at(1.75, y, .7, { s: 1 - bye }, () => { p.cyl(0, 0, 0, .3, .1, A, { gloss: 1, b: .025 }).box(0, .1, 0, .3 * min(1, u.ratio), .004, .3, A, { tex: u, b: .001, gloss: .6 }); }); }
    }));
    p.floor = { m: E().mul(p.m, E().trs(0, -1.52, .4)), w: 7, d: 6, dark: .34, soft: .2 };
  },
  /* a face is scanned line by line, then marked present */
  face(p, t, k) {
    const T = wrap(t, 7), scan = T < 4 ? 1.2 - 2.3 * ease(T / 3.6) : -9, ok = T - 4; p.clouds.push({ key: 'head', points: () => head(1e9), m: E().mul(p.m, E().trs(0, .12, 0, { ry: .5 * sin(t * .5), s: 1.18 })), size: .05, scan: scan, in: clamp(k * 1.3), a: N, b: B, w: W, c: A });
    if (T < 4) { const y = .12 + scan * 1.18; p.rod([-1.12, y, .9], [1.12, y, .9], .016, A, { lit: 1 }); for (let i = 0; i < 9; i++) p.spark(-1.1 + i * .275, y, .9, .3, A, .34, .3); }
    const c = ok > 0 ? A : B, s = 1 + .04 * (ok > 0 ? (1 - pop(ok)) : 0); for (const x of [-1, 1]) for (const y of [-1, 1]) { const X = x * 1.32 * s, Y = .1 + y * 1.5 * s; p.rod([X, Y, .5], [X - x * .42, Y, .5], .045, c).rod([X, Y, .5], [X, Y - y * .42, .5], .045, c); }
    if (ok > 0) { const q = pop(ok * .9) * (1 - ease((T - 6.6) / .4)); p.at(.72, -1.16, 1.15, { s: q + .001 }, () => { const u = p.label('Present', 120), w = .34 * u.ratio; p.panel(.14, -.27, 0, w + .72, .54, .12, B, { R: .27, b: .05 }); p.panel(.32, -.17, .066, w, .34, .008, B, { tex: u, b: .001 }); disc(p, -w / 2 - .02, 0, .06, .17, .05, W); tick(p, -w / 2 - .02, 0, .1, .17, B); }); }
    p.floor = { m: E().mul(p.m, E().trs(0, 0, -1.1, { rx: PI / 2 })), w: 6, d: 6, dark: .22, soft: .3 };
  },
  /* the clipboard, with record cards filing past it */
  patient(p, t, k) {
    p.at(0, -1.62, 0, {}, () => {
      p.at(-.15, 0, 0, { ry: -.3 + .06 * sin(t * .7), s: 1.75 }, () => M.records(p, t, 1));
      for (let i = 0; i < 4; i++) { const f = wrap(t * .11 + i / 4, 1), a = -.6 + f * 4.4, s = ease(f * 6) * ease((1 - f) * 6); p.at(cos(a) * 1.6 + .12, 1.55 + sin(f * TAU) * .34 + .04 * sin(t * 2 + i), sin(a) * 1.35 + .1, { ry: -.5 * cos(a), s: s + .001 }, () => { const c = [W, S, W, S][i]; p.panel(0, -.32, 0, .98, .64, .06, c, { R: .08 }).ball(-.28, .1, .04, .09, B).panel(-.28, -.16, .035, .26, .16, .03, B, { R: .08 }); p.panel(.18, .08, .034, .42, .06, .014, N, { R: .02 }).panel(.14, -.03, .034, .34, .045, .014, G, { R: .015 }).panel(.1, -.13, .034, .26, .045, .014, G, { R: .015 }); if (i % 2) p.ball(.4, .22, .04, .045, A, { lit: .5 }); }); }
      p.at(1.3, .02, .8, { ry: -.4 }, () => { p.cyl(0, 0, 0, .3, .6, W, { b: .08 }).cyl(0, .14, 0, .306, .3, B, { b: .01 }).cyl(0, .6, 0, .24, .18, A, { b: .03 }); p.box(0, .21, .3, .07, .17, .03, W, { b: .008 }).box(0, .26, .3, .17, .07, .03, W, { b: .008 }); }); capsule(p, .7, .12, 1.15, { ry: .5 }, A, W, 1.25); capsule(p, -1.3, .12, .95, { ry: -.4 }, S, B, 1.25);
    });
    p.floor = { m: E().mul(p.m, E().trs(0, -1.62, .3)), w: 7, d: 6, dark: .5, soft: .2, tint: '#050a18' };
  },
};
const E = () => window.Engine;
return { M, Scenes, head, word, badge, confetti, clamp, ease, pop, wrap, C: { W, N, B, S, A, D, G, P } };
})();
