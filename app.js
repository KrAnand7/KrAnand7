/* Builds the page from data.js and runs the animations. No need to edit. */
(() => {
'use strict';
const D = DATA, E = window.Engine, K = window.Models, html = document.documentElement;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { min, max, sin, cos, PI, abs, exp, floor, round, sqrt, hypot } = Math, { clamp, ease, pop, wrap, C } = K;
const lerp = (a, b, t) => a + (b - a) * t, part = (v, a, b) => clamp((v - a) / (b - a)), has = a => a && a.length;
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const map = (a, f) => (a || []).map(f).join(''), slug = t => 'x-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/* a miniature is chosen by name in data.js, or guessed from the title */
const GUESS = [[/front|interface|web|site/i, 'browser phone'], [/back|api|server|service/i, 'server gears'], [/data|sql/i, 'database'], [/\bai\b|machine|llm|chat/i, 'ai'], [/cloud|devops|aws|azure/i, 'cloud'], [/mobile|app/i, 'phone'], [/award|champion|winner/i, 'trophy'], [/engineer|developer|trainee|intern/i, 'laptop'], [/auto/i, 'automation'], [/education|tech|degree/i, 'cap'], [/language/i, 'talk'], [/travel|interest/i, 'globe']];
const pick = (name, title, other = 'laptop') => { const l = String(name || (GUESS.find(g => g[0].test(title)) || [])[1] || other).split(/[ ,]+/).filter(n => K.M[n] || K.Scenes[n]); return l.length ? l : [other]; };

/* ---------- the page ---------- */
const rise = t => String(t).split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
let letters = 0;
const stop = (co, cls, label, title, text) => `<li class="stop ${cls}" data-co="${esc(co)}"><i></i><div class="box">${label ? `<small>${esc(label)}</small>` : ''}<h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`;
$('.me').innerHTML = `<img src="${esc(D.avatar)}" alt=""><span>${esc(D.name)}</span>`;
$('nav').innerHTML = [['about', 'About', D.about], ['skills', 'Skills', has(D.skills)], ['work', 'Experience', has(D.experience)], ['projects', 'Projects', has(D.projects)], ['contact', 'Contact', D.contact]].filter(x => x[2]).map(x => `<a href="#${x[0]}">${x[1]}</a>`).join('');

$('main').innerHTML = `
<div class="open">
<section class="hero" id="top"><div class="wrap">
 <div class="text"><h1 aria-label="${esc(D.name)}">${D.name.split(' ').map(w => `<span class="line" aria-hidden="true">${[...w].map(c => `<span class="ch" style="--i:${letters++}">${esc(c)}</span>`).join('')}</span>`).join('')}</h1><p>${esc(D.intro)}</p>
 <div class="btns">${has(D.projects) ? '<a class="btn" href="#projects">See my projects</a>' : ''}<a class="btn line" href="#contact">Contact me</a></div></div>
 <div class="photo" id="photo"><figure id="face"><i></i><div><img src="${esc(D.photo)}" alt="Portrait of ${esc(D.name)}"></div></figure></div>
</div></section>
<section class="about" id="about"><div class="wrap"><div class="col"><p class="lead" id="lead">${D.about.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p>
 <div class="facts">${map(D.facts, f => `<div><b data-count>${esc(f.big)}</b>${esc(f.text)}</div>`)}</div></div></div></section>
</div>
${has(D.skills) ? `<section class="skills" id="skills"><div class="pin wrap">
 <div class="scene" aria-hidden="true">${map(D.skills, s => `<div class="layer">${esc(s.layer)}</div>`)}</div>
 <div class="tell"><h2 data-in>${rise('My stack, layer by layer')}</h2><div class="panels">${map(D.skills, s => `<div class="panel"><h3>${esc(s.layer)}</h3><p>${esc(s.note)}</p><ul>${(s.items || []).map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('')}</ul></div>`)}</div></div></div></section>` : ''}
${has(D.otherSkills) ? `<div class="wrap also">${map(D.otherSkills, ([k, v]) => `<p><strong>${esc(k)}</strong>${esc(v)}</p>`)}</div>` : ''}
${has(D.experience) ? `<section class="work" id="work"><div class="stick"><canvas class="isles" aria-hidden="true"></canvas><div class="wrap"><h2 data-in>${rise('Experience')}</h2><p class="where" id="where"></p></div><div class="zone"></div>
 <ol class="track">${map(D.experience, j => stop(j.company, 'role', j.period, j.role, j.summary) + map(j.highlights, h => stop(j.company, h.award ? 'award' : '', h.label, h.title, h.text)))}</ol></div></section>` : ''}
${has(D.projects) ? `<section class="projects wrap" id="projects"><h2 data-in>${rise('Projects')}</h2>${D.projects.map((p, i) => `<article class="card c${i % 3 + 1}" style="top:${84 + min(i, 4) * 20}px"><div class="say"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><p>${esc(p.meta)}${/^https?:\/\//.test(p.link) ? `<br><a href="${esc(p.link)}" target="_blank" rel="noopener">View project</a>` : ''}</p></div><div class="pic"><canvas class="art" aria-hidden="true"></canvas></div></article>`).join('')}</section>` : ''}
${has(D.extras) ? `<div class="extras wrap">${map(D.extras, x => `<section class="extra" id="${slug(x.title)}" style="--n:${x.items.length}"><h2 data-in>${rise(x.title)}</h2><div class="items">${map(x.items, i => `<div data-in><canvas class="toy" aria-hidden="true"></canvas><strong>${esc(i.title)}</strong><p>${esc(i.text).replace(/ \/ /g, '&nbsp;/&nbsp;')}</p></div>`)}</div></section>`)}</div>` : ''}
<section class="contact" id="contact"><div class="wrap"><h2 data-in>${rise(D.contact.heading)}</h2><p class="mail"><a href="mailto:${esc(D.contact.email)}">${esc(D.contact.email)}</a></p>
 <div class="btns"><button class="btn" id="copy">Copy email</button><a class="btn line" href="${esc(D.contact.github)}" target="_blank" rel="noopener">Visit my GitHub</a></div></div><canvas class="parade" aria-hidden="true"></canvas></section>`;

const bar = $('#bar'), avatar = $('.me img'), lead = $('#lead'), words = $$('#lead span'), layers = $$('.layer'), panels = $$('.panel'), stops = $$('.stop'), cards = $$('.card'), links = $$('nav a'), targets = links.map(a => $(a.hash)), track = $('.track');
const hero = $('.hero'), photo = $('#photo'), face = $('#face'), about = $('.about'), skills = $('#skills'), scene = $('.scene'), work = $('#work'), n = layers.length;
const LAND = .45, layerAt = r => clamp((-r.top - innerHeight * LAND) / (r.height - innerHeight * (1 + LAND)));   /* the first part of the pinned scroll is for the landing */
/* scroll length grows with the number of entries */
if (skills) skills.style.height = `${n * 80 + 100 + LAND * 100}vh`;
if (work) work.style.height = `${stops.length * 45 + 60}vh`;
if (panels[0]) panels[0].classList.add('on');

/* headings and boxes come in once, when they are first seen */
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); if (e.target.matches('.facts')) count(e.target); } }), { threshold: .3 });
$$('[data-in], .facts').forEach(e => seen.observe(e));
function count(box) {
  if (calm) return;
  $$('[data-count]', box).forEach((el, j) => { const full = el.textContent, t0 = performance.now() + j * 160; el.setAttribute('aria-label', full);
    (function step(now) { const f = clamp((now - t0) / 1300), q = 1 - (1 - f) ** 3; el.textContent = f >= 1 ? full : full.replace(/\d+/g, d => round(d * q)).replace(/[A-Z]/g, (c, i) => i < q * full.length * 1.1 ? c : String.fromCharCode(65 + floor(now / 45 + i * 7) % 26)); if (f < 1) requestAnimationFrame(step); })(performance.now()); });
}

/* ---------- 3D: one drawing engine, many canvases ---------- */
let gpu = null, quality = 1; const views = [];
const pen = E && new E.Pen(), spring = (k = 110, c = 11) => ({ x: 0, v: 0, go(to, dt) { for (let i = 0; i < 2; i++) { this.v += ((to - this.x) * k - this.v * c) * dt / 2; this.x += this.v * dt / 2; } return this.x; } });
const phone = min(screen.width, screen.height) < 600, near = new IntersectionObserver(l => l.forEach(e => { e.target.view.on = e.isIntersecting; }), { rootMargin: '80px' });
class View {
  constructor(c, paint) { this.c = c; this.x = c.getContext('2d'); this.paint = paint; this.on = false; this.t = 0; c.view = this; views.push(this); near.observe(c); this.size(); }
  size() { const d = min(devicePixelRatio || 1, phone ? 2 : 1.6) * quality, w = round(this.c.clientWidth * d), h = round(this.c.clientHeight * d); this.W = this.c.clientWidth; this.H = this.c.clientHeight; if (w !== this.c.width || h !== this.c.height) { this.c.width = w; this.c.height = h; this.dirty = null; } }
  clear() { if (this.dirty) { this.x.clearRect(...this.dirty); this.dirty = null; } }
  /* a picture may say which part of its canvas it really uses: [left, bottom, right, top] in units */
  part(s) {
    const w = this.c.width, h = this.c.height; s.dist = s.dist || 2.4 * s.tall; if (!s.crop) return Object.assign(s, { w, h, sx: 0, sy: 0 }); const k = h / s.tall, [a, b, c, d] = s.crop;
    const l = clamp(floor(w / 2 + a * k), 0, w), r = clamp(round(w / 2 + c * k), 0, w), t = clamp(floor(h / 2 - d * k), 0, h), u = clamp(round(h / 2 - b * k), 0, h); if (r - l < 2 || u - t < 2) return null;
    return Object.assign(s, { w: r - l, h: u - t, sx: l, sy: t, tall: (u - t) / k, ox: ((l + r) / 2 - w / 2) / k, oy: (h / 2 - (t + u) / 2) / k });
  }
}
/* every picture in view is drawn on one sheet, then copied to its own canvas in one go */
function drawAll(list, dt) {
  let x = 0, y = 0, row = 0; const g = gpu.canvas, W = max(...views.map(v => v.c.width), 1); list = list.filter(v => v.c.width && v.c.height);
  for (const v of list) { if (x + v.c.width > W) { x = 0; y += row; row = 0; } v.px = x; v.py = y; x += v.c.width; row = max(row, v.c.height); }
  if (W > g.width || W < g.width * .8) g.width = W; if (y + row > g.height || y + row < g.height * .3) g.height = y + row;
  for (const v of list) { v.t += dt; pen.clear(); let s = v.paint(pen, v.t, dt, v); s = v.shown = s && v.part(s); if (s) { s.x = v.px; s.y = v.py; gpu.draw(pen, s); } }
  for (const v of list) { const s = v.shown; v.clear(); if (s) { v.x.drawImage(g, s.x, g.height - s.y - s.h, s.w, s.h, s.sx, s.sy, s.w, s.h); v.dirty = [s.sx, s.sy, s.w, s.h]; } }
}
function fit() {
  hero.style.top = min(0, innerHeight - hero.offsetHeight) + 'px'; rule();
  if (gpu) views.forEach(v => v.size());
}
const mouse = { x: -1e4, y: -1e4, nx: 0, ny: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });
document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; mouse.nx = mouse.ny = 0; });
const mixes = {}, mix = (a, b, t) => { t = round(clamp(t) * 24); return mixes[a + b + t] || (mixes[a + b + t] = '#' + [1, 3, 5].map(i => round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t / 24)).toString(16).padStart(2, '0')).join('')); };
const mul = E && E.mul, trs = E && E.trs, blend = E && E.blend;

/* ---------- 1. the miniatures: down past the story, onto the stack ---------- */
const minis = []; (D.skills || []).forEach((s, L) => pick(s.model, s.layer).slice(0, 3).forEach((m, j, a) => minis.push({ m, L, j, of: a.length })));
minis.sort((a, b) => a.j - b.j || a.L - b.L); minis.forEach((q, i) => { q.i = i; });
const act = (D.skills || []).map(() => spring(70, 12)), dips = act.map(() => spring(160, 9)), S = { flight: 0, land: 0, on: 0 };
const SPOT = [[], [[0, 0]], [[-.78, -.16], [.8, .02]], [[-1.05, 0], [0, -.35], [1.05, 0]]];

const box = {}, spot = e => e ? e.getBoundingClientRect() : null;
function measure() {
  box.photo = spot(photo); box.about = spot(about); box.scene = spot(scene); box.skills = spot(skills); box.work = spot(work); box.lead = spot(lead); box.cards = cards.map(c => c.getBoundingClientRect().top); box.links = targets.map(e => e.getBoundingClientRect().top); box.page = html.scrollHeight;
  for (const v of views) if (v.on || calm) v.r = v.c.getBoundingClientRect();
}
/* where everything is this frame */
function plan(dt) {
  const w = html.clientWidth, h = innerHeight, ar = box.about, wide = w >= 1000, N = minis.length, tall = h / 100, k = calm ? 1 : 1 - exp(-dt * 11);
  const X = x => (x - w / 2) / 100, Y = y => (h / 2 - y) / 100;
  S.flight += (clamp(scrollY / (h * .85)) - S.flight) * k; let base = null, top = [], s = 1;
  const sr = box.scene, kr = box.skills, T = views.time;
  if (kr) {
    S.land += (part(kr.top, h * .5, -h * LAND * .9) - S.land) * k; const p = layerAt(kr), live = kr.top < -h * LAND * .85, now = live ? min(n - 1, floor(p * n)) : -1, l = S.land, open = ease(part(l, .22, .6));
    s = min(sr.width / 400, sr.height / 665); S.k = s; S.kr = kr;
    act.forEach((a, i) => { a.go(i === now ? 1 : 0, dt); dips[i].go(0, dt); }); S.on += ((live ? 1 : 0) - S.on) * min(1, dt * 5);
    const gap = act.map((a, i) => i ? .175 + open * (lerp(.98, .56, S.on) + (n > 4 ? 0 : 1.42) * a.x) : 9); let y = 0; for (let i = n - 1; i >= 0; i--) { top[i] = y; y += gap[i]; } const mid = (top[0] + .3 * (1 - (act[0] ? act[0].x : 0)) + (act[0] ? act[0].x : 0) * .9) / 2; S.gap = gap; S.top = top; S.now = now;
    base = mul(trs(X(sr.left + sr.width / 2), Y(sr.top + sr.height / 2), 0, { rx: .56 + mouse.sy * .06, s }), mul(trs(0, 0, 0, { ry: PI / 4 + mouse.sx * .16 + (p - .5) * .34 - (1 - ease(part(kr.top, h * .9, -h * .1))) * 2.4 }), trs(0, -mid, 0)));
  }
  S.base = base;
  /* past the story: a turning column on wide screens, waiting out of sight at the sides on small ones */
  const ms = max(.5, box.photo.width * .00195);
  minis.forEach((q, i) => {
    const bob = sin(T * 1.7 + i * 1.9) * .05, g0 = i * 2.1 + T * .4 + S.flight * 2.4 + scrollY / h * 1.6, side = min(w / 200 - .95, 4.25) - 1.05; q.k = .45;
    let m = wide ? mul(trs(side + cos(g0) * .82, Y(max(ar.top + 56, 84)) - (i + .5) / N * (tall - 1) + bob, sin(g0) * .9 + .4, { rx: .4, s: .92 + .12 * sin(g0) }), trs(0, -.5, 0, { ry: -.5 + sin(g0) * .5 })) : trs((i % 2 ? 1 : -1) * (w / 200 + 1.3), kr ? Y(sr.top + sr.height / 2) + 2.2 * s : -tall, .5, { rx: .4, s: ms });
    /* and down onto its own layer */
    if (base) {
      const c = ease(part(kr.top, h * .98, h * .22) * 2 - (wide ? N - 1 - i : i) / N); if (c > 0) { const g = i / N * PI * 2 + T * .5 + kr.top / h * 2, m3 = mul(trs(X(sr.left + sr.width / 2) + cos(g) * 1.5 * s, Y(sr.top + sr.height / 2) + (2.35 - sin(g) * .55) * s + bob, sin(g) * 1.2 * s, { rx: .5, s: .8 * s }), trs(0, -.5, 0, { ry: -.4 + sin(g) * .4 })); m = blend(m, m3, c); if (wide) m[7] -= sin(c * PI) * .7; }
      const l = part(S.land, .3 + i * .075, .62 + i * .075), e = ease(l);
      if (l > 0) {
        const [u, v] = SPOT[q.of][q.j], room = S.gap[q.L], size = max(.12, min(1.06, (room - .19) / 1.3)) * lerp(.98, 1.04, act[q.L].x) * (q.of > 2 ? .8 : 1), y0 = S.top[q.L] + .165 - dips[q.L].x;
        const seat = mul(base, trs((u - v) * .7071, y0, (u + v) * .7071, { ry: -.62, s: size })); m = blend(m, seat, e); const arc = sin(e * PI) * s; if (q.L) { m[11] += arc * 2.7; m[3] += arc * (q.L % 2 ? -1 : 1) * .9; } else m[7] += arc * .7; q.k = lerp(q.k, act[q.L].x, e);
        if (l >= 1 && !q.landed) { q.landed = true; dips[q.L].v += 1.5; } if (l < .9) q.landed = false;
      }
    }
    q.at = m;
  });
}
const put = (p, q) => p.on(q.at, () => K.M[q.m](p, views.time + q.i * 1.7, q.k));
function sky(p, t, dt, view) {
  const w = html.clientWidth, h = innerHeight, tall = h / 100, l = S.land; if (skills && box.skills.bottom < -80) return null; if (!skills && scrollY > h * 2.4) return null;
  minis.forEach(q => put(p, q));
  if (S.base && S.kr.top < h * 1.05) p.on(S.base, () => {
    const c = i => mix(C.W, C.B, act[i].x);
    (D.skills || []).forEach((s, i) => { const y = S.top[i] - dips[i].x, u = p.label(s.layer, 120), g = min(.34, 2.1 / u.ratio), L = g * u.ratio; p.box(0, y, 0, 2.6, .165, 2.6, c(i), { R: .24, b: .05 }).box(-1.08 + L / 2, y + .1655, 1.1 - g / 2, L, .003, g, c(i), { tex: u, b: .0008 }); });
    /* requests go down one side, answers come back up the other */
    const H = S.top[0], on = ease(part(l, .7, .95)); if (on > 0 && n > 1) for (const e of [-1, 1]) { const q = e * 1.12; p.rod([q, .16, q], [q, max(.17, H * on), q], .022, C.G); for (let i = 0; i < 3; i++) { const f = wrap(t * .24 + i / 3, 1), y = .16 + (e > 0 ? 1 - f : f) * H; p.ball(q, y, q, .065 * on * min(1, 6 * f, 6 * (1 - f)), C.A, { lit: .8 }).spark(q, y, q, .28 * on, C.A, .5 * min(1, 6 * f, 6 * (1 - f)), .4); } }
  });
  const wall = 1 - ease(part(l, .25, .5));
  let x0 = 99, x1 = -99, y0 = 99, y1 = -99; minis.forEach(q => { const k = 1 / (1 - q.at[11] / (2.4 * tall)), X = q.at[3] * k, Y = q.at[7] * k; if (abs(X) < w / 200 + 1) { x0 = min(x0, X - 1.2 * k); x1 = max(x1, X + 1.7 * k); y0 = min(y0, Y - 1.7 * k); y1 = max(y1, Y + 1.7 * k); } });
  if (wall > .02) p.floor = x1 < x0 ? null : { m: trs((x0 + x1) / 2, (y0 + y1) / 2, -.45, { rx: PI / 2 }), w: x1 - x0, d: y1 - y0, dark: .3 * wall, soft: .3 }; else if (S.base) p.floor = { m: mul(S.base, trs(0, -.03, 0)), w: 9, d: 9, dark: .3 * ease(part(l, .5, .8)), soft: .26 };
  if (S.base && S.kr.top < h * 1.05) { const s = S.k, x = S.base[3], y = S.base[7]; x0 = min(x0, x - 2.5 * s); x1 = max(x1, x + 4.2 * s); y0 = min(y0, y - 3.7 * s); y1 = max(y1, y + 3.9 * s); } if (x1 < x0) return null;
  const u = ease(part(l, .1, .5)); return { tall, crop: [x0 - .3, y0 - .3, x1 + .3, y1 + .3], reach: max(7.2, w / 200, tall * .8), soft: .06, light: [lerp(-.36, -.46, u), lerp(.62, .8, u), lerp(1, .58, u)] };
}

/* ---------- 2. experience: islands on a track ---------- */
const tale = []; (D.experience || []).forEach(j => { tale.push(pick(j.model, j.role)[0]); (j.highlights || []).forEach(h => tale.push(pick(h.model, h.title, h.award ? 'trophy' : 'laptop')[0])); });
const W = { at: 0, speed: 0, step: 0, span: 0 }, shift = () => stops.length > 1 ? W.at / (stops.length - 1) * W.span : 0;
function rule() { if (stops.length < 2) return; W.step = stops[1].offsetLeft - stops[0].offsetLeft; W.span = max(0, W.step * stops.length - 24 - min(1120, html.clientWidth - 40)); }
const lifts = tale.map(() => spring(80, 9));
function isles(p, t, dt, view) {
  const w = view.W, h = view.H, z = $('.zone'), top = z.offsetTop, room = z.offsetHeight, step = W.step, left = stops[0].offsetLeft - shift(), box = stops[0].firstElementChild.nextElementSibling.offsetWidth, s = min(1.3, room / 268, box / 256);
  const line = (h / 2 - top - room - 9.5) / 100;
  tale.forEach((m, j) => {
    const x = (left + j * step + box / 2 - w / 2) / 100, on = lifts[j].go(clamp(1.15 - abs(j - W.at) * 1.5), dt); if (abs(x) > w / 200 + 2.4) return; const y = (h / 2 - top - room * .74) / 100 + on * .1 * s; p.fog = .52 * (1 - clamp(on));
    p.at(x, y, 0, { rx: .5, s: s * lerp(.8, 1, on) }, () => p.at(0, 0, 0, { ry: PI / 4 + (j - W.at) * .16 + mouse.sx * .12 }, () => { p.box(0, -.16, 0, 2, .16, 2, mix(C.D, C.B, on), { R: .22, b: .05, gloss: .5 }); p.at(-.04, 0, .04, { ry: -.72, s: .94 + .1 * on }, () => K.M[m](p, t + j * 2.3, clamp(on))); }));
    if (on > .1) p.spark(x, y - .55 * s, -1.2, 2.3 * s, C.B, .55 * on); p.fog = 0;
  });
  /* the light that runs ahead of the line */
  const x0 = (left + W.at * step + 9 - w / 2) / 100; p.ball(x0, line, .2, .075, C.A, { lit: 1 }).spark(x0, line, .3, .42 + .3 * W.speed, C.A, .8); for (let i = 1; i < 9; i++) p.spark(x0 - i * (.06 + .16 * W.speed) * (W.dir || 1), line, .2, .2 - i * .016, C.A, (.5 - i * .05) * (.25 + W.speed));
  return { tall: h / 100, crop: [-99, line - .5, 99, (h / 2 - top) / 100 + 1], reach: max(w / 200, 3.4), centre: [0, (h / 2 - top - room / 2) / 100, 0], rim: .34, soft: .06 };
}

/* ---------- 3. projects, 4. education, 5. the parade ---------- */
function art(m, i) {
  const go = { x: 0 }; return (p, t, dt, view) => {
    const r = view.r, k = calm ? 1 : part(innerHeight - r.top, 0, r.height * .75), q = go.x += (k - go.x) * (calm ? 1 : min(1, dt * 7)), e = ease(q), big = K.Scenes[m], tall = max(5.5, 5.3 * view.H / view.W);
    p.at(0, -.1 - (1 - e) * .9, 0, { rx: .2 + mouse.sy * .06, s: .72 + .28 * e }, () => p.at(0, 0, 0, { ry: mouse.sx * .22 + (1 - e) * 1.1 }, () => { if (big) big(p, t, q); else { p.at(0, -1.3, 0, { rx: .2, ry: -.4, s: 2.1 }, () => { p.box(0, -.16, 0, 2, .16, 2, C.W, { R: .22, b: .05 }); K.M[m](p, t, 1); }); } }));
    return { tall, reach: 4.4, rim: i % 3 === 1 ? 0 : .16, soft: .06, fog: C.N };
  };
}
function toy(m, i) { const hop = spring(90, 7); return (p, t, dt, view) => { hop.go(view.c.parentNode.matches(':hover') ? 1 : 0, dt); p.at(0, -.72 + hop.x * .07, 0, { rx: .36, s: 1 + hop.x * .06 }, () => p.at(0, 0, 0, { ry: -.42 + mouse.sx * .25 + hop.x * .5 }, () => { K.M[m](p, t + i * 3, 1); p.floor = { m: mul(p.m, trs(0, -.01, 0)), w: 5, d: 5, dark: .24, soft: .16 }; })); return { tall: 2.35, reach: 2, soft: .05 }; }; }

const SLIM = { automation: .74, map: .78, voice: .74, pharma: .86, talk: .86, globe: .84 };     /* the wide ones, so nobody gets pushed off their stand */
const ORDER = 'browser atm phone trophy server map database voice ai laptop gears globe cap automation desk pharma talk cloud records printer'.split(' ');
const crowd = ORDER.filter(m => minis.some(q => q.m === m) || tale.includes(m) || (D.extras || []).some(x => x.items.some(i => pick(i.model, i.title)[0] === m))).map(m => ({ m, y: calm ? 0 : 6, v: 0, turn: 0, spin: 0, k: 0, pad: 0 })); let party = 0, begun = 0;
function parade(p, t, dt, view) {
  const w = view.W, h = view.H, r = view.r, N = min(crowd.length, max(4, floor(w / (w < 700 ? 88 : 124)))), gap = min(150, w * .955 / N), s = min(1.1, gap / 122), my = mouse.y - r.top, mx = mouse.x - r.left, sees = r.top < innerHeight - h * .45;
  if (sees) begun += dt; party = max(0, party - dt * .5);
  for (let i = 0; i < N; i++) {
    const q = crowd[i], px = w / 2 + (i - (N - 1) / 2) * gap, over = abs(mx - px) < gap * .5 && my > h * .12 && my < h; if (over && !q.over && q.y < .02) { q.v = 4.4; q.spin = q.spin < .5 ? 1 : q.spin; } q.over = over;
    if (begun > i * .1 + .1 && !calm) { q.v -= 16 * dt; q.y += q.v * dt; if (q.y < 0) { q.y = 0; if (q.v < -2) q.pad = 1; q.v = q.v < -1.6 ? -q.v * .36 : 0; } } q.turn += q.spin > 0 ? dt * 9 : 0; if (q.turn >= PI * 2) { q.turn = 0; q.spin = 0; } q.k += ((over || party > 0 ? 1 : .5) - q.k) * min(1, dt * 5); q.pad = max(0, q.pad - dt * 1.6);
    const x = (px - w / 2) / 100, y0 = (h / 2 - h * .77) / 100 + sin(i * 1.7) * .08 * s; p.at(x, y0 - q.pad * .05, 0, { rx: .42, s: s * .8 }, () => { p.cyl(0, -.17, 0, .71, .15, mix(C.D, C.B, max(q.pad, over ? 1 : 0)), { gloss: .5, b: .05 }); p.at(0, q.y / (s * .8), 0, { ry: -.36 + mouse.sx * .3 + q.turn, s: SLIM[q.m] || 1.02 }, () => K.M[q.m](p, t + i * 1.9, q.k)); });
  }
  if (party > 0) for (let i = 0; i < 70; i++) { const f = 1 - party, a = i * 2.4, z = (i % 9) / 9; p.box(sin(a) * w / 210 * (.3 + f), h / 200 - f * (h / 100) * (.6 + z) + .4 + sin(a * 3) * .4, cos(a) * .8, .1, .014, .06, [C.A, C.S, C.W, C.B][i % 4], { rx: t * 4 + i, ry: t * 3 + i, b: .002, lit: .4 }); }
  return { tall: h / 100, dist: 26, reach: max(w / 200, 2.6), centre: [0, -.2, 0], rim: .34, soft: .06 };
}

/* ---------- things that follow the scroll ---------- */
function follow(dt) {
  const h = innerHeight, hp = clamp(scrollY / (h * .7)), av = calm ? 1 : hp; bar.style.transform = `scaleX(${clamp(scrollY / (box.page - h))})`; if (av !== avatar.at) { avatar.at = av; avatar.style.opacity = av; avatar.style.transform = `scale(${av})`; }
  let cur = ''; links.forEach((a, i) => { if (box.links[i] < h * .4) cur = a.hash; }); links.forEach(a => a.classList.toggle('on', a.hash === cur)); if (calm) return;
  const wr = box.work, kr = box.skills, l = box.lead, tops = box.cards;
  if (scrollY < h * 1.6) { face.style.transform = `perspective(1100px) rotateY(${mouse.sx * 7}deg) rotateX(${-mouse.sy * 6}deg) scale(${1 - hp * .22})`; if (abs(mouse.sx - (hero.mx || 0)) + abs(mouse.sy - (hero.my || 0)) > .004) { face.style.setProperty('--mx', hero.mx = mouse.sx); face.style.setProperty('--my', hero.my = mouse.sy); } $('.hero .wrap').style.transform = `translateY(${-hp * 40}px)`; hero.style.opacity = 1 - max(0, hp - .3) * .7; }
  const lp = clamp((h * .85 - l.top) / (l.height + h * .3)); words.forEach((w, i) => { const o = round(clamp(.2 + (lp * words.length * 1.05 - i) * .5, .2, 1) * 50) / 50; if (o !== w.at) w.style.opacity = w.at = o; });
  if (kr) { const active = min(n - 1, floor(layerAt(kr) * n)); panels.forEach((el, i) => el.classList.toggle('on', i === active)); if (!gpu && kr.top < h && kr.bottom > 0) { const p = layerAt(kr), open = part(kr.top, h * .3, -h * LAND), gap = min(100, 300 / max(1, n - 1)); layers.forEach((el, i) => { el.style.transform = `rotateX(58deg) rotateZ(-45deg) translateZ(${((n - 1) / 2 - i) * gap * (.16 + open * .84) + (i === active ? 18 : 0)}px)`; el.style.zIndex = n - i; el.classList.toggle('on', i === active); }); } }
  if (wr && wr.top < h && wr.bottom > 0) {
    const goal = clamp(-wr.top / (wr.height - h)) * (stops.length - 1), was = W.at; W.at += (goal - W.at) * (1 - exp(-dt * 9)); if (abs(goal - W.at) < .0005) W.at = goal; const v = (W.at - was) / max(dt, .001); W.speed += (min(1, abs(v) * .5) - W.speed) * min(1, dt * 8); if (abs(v) > .05) W.dir = v > 0 ? 1 : -1;
    const now = round(W.at); track.style.transform = `translate3d(${-shift()}px,0,0)`;
    stops.forEach((el, i) => { el.classList.toggle('on', i === now); el.firstElementChild.style.transform = `scaleX(${clamp(W.at - i)})`; }); if ($('#where').textContent !== stops[now].dataset.co) $('#where').textContent = stops[now].dataset.co;
  }
  cards.forEach((c, i) => { if (i === cards.length - 1) return; const q = clamp(1 - (tops[i + 1] - 130) / (h * .6)); c.style.transform = q > 0 && getComputedStyle(c).position === 'sticky' ? `scale(${1 - q * .06})` : ''; });
}

/* ---------- the clock ---------- */
let last = 0, slow = 0, ticks = 0; views.time = 0;
function frame(now) {
  requestAnimationFrame(frame); const gone = (now - last) / 1000 || .016, dt = min(.05, gone); last = now; views.time += dt; measure(); mouse.sx += (mouse.nx - mouse.sx) * min(1, dt * 5); mouse.sy += (mouse.ny - mouse.sy) * min(1, dt * 5); if (gpu && (scrollY < box.about.height + innerHeight * 1.4 || (skills && box.skills.bottom > -innerHeight))) plan(dt); follow(dt); if (!gpu) return; views.forEach(v => v.on || v.clear()); try { drawAll(views.filter(v => v.on), dt); } catch (e) { return plain(e); }
  if (gone < .12) { slow = slow * .96 + gone * .04; if (++ticks > 150 && slow > .0245 && quality > .55) { quality *= .82; ticks = 0; slow = .016; fit(); } }
}
/* the page and its letters come first; the 3D joins as soon as the browser has it ready */
const plain = e => { gpu = null; html.classList.remove('solid'); fit(); if (e) console.warn(e); };
function start() {
  if (E && !/[?&]flat/.test(location.search)) try { const c = document.createElement('canvas'); c.width = c.height = 4; gpu = E.create(c); if (gpu) c.addEventListener('webglcontextlost', () => plain()); } catch (e) { gpu = null; console.warn(e); }
  if (!gpu) return plain(); const g = gpu; gpu = null;
  (function wait() { let ok; try { ok = g.ready(); } catch (e) { return plain(e); } if (!ok) return setTimeout(wait, 30); gpu = g; dress(); })();
}
function dress() {
  if (gpu) {
    pen.label = gpu.label; if (calm) { still(); return; }
    new View($('#sky'), sky); if (work) new View($('.isles'), isles);
    $$('.art').forEach((c, i) => new View(c, art(pick(D.projects[i].model, D.projects[i].title)[0], i)));
  }
  { const all = (D.extras || []).flatMap(x => x.items); $$('.toy').forEach((c, i) => new View(c, toy(pick(all[i].model, all[i].title)[0], i))); new View($('.parade'), parade); }
  fit(); document.fonts.load('800 60px "Bricolage Grotesque"').then(() => { if (gpu) gpu.refresh(); fit(); }, () => 0);
  const idle = window.requestIdleCallback || (f => setTimeout(f, 60)); if ((D.projects || []).some(p => pick(p.model, p.title)[0] === 'face')) setTimeout(() => idle(function bake() { const p = K.head(5); if (!p) return idle(bake); if (gpu) gpu.cloud('head', () => p); }), 1800);
}
/* for people who ask their device for less movement: the same pictures, standing still */
function still() {
  const flat = f => (p, t, dt, v) => f(p, 5.4, .016, v); $$('.art').forEach((c, i) => new View(c, flat(art(pick(D.projects[i].model, D.projects[i].title)[0], i)))); const all = (D.extras || []).flatMap(x => x.items); $$('.toy').forEach((c, i) => new View(c, flat(toy(pick(all[i].model, all[i].title)[0], i)))); new View($('.parade'), flat(parade));
  const c = document.createElement('canvas'); c.className = 'stack'; if (scene) { scene.append(c); new View(c, (p, t, dt, v) => { const s = min(v.W / 460, v.H / 720); act.forEach(a => { a.x = 0; }); p.at(0, -1.72 * s, 0, { rx: .56, s }, () => p.at(0, 0, 0, { ry: PI / 4 }, () => { D.skills.forEach((k, i) => { const y = (n - 1 - i) * (4.3 / n), u = p.label(k.layer, 120), g = .34; p.box(0, y, 0, 2.6, .165, 2.6, i ? C.W : C.B, { R: .24, b: .05 }).box(-1.08 + g * u.ratio / 2, y + .1655, 1.1 - g / 2, g * u.ratio, .003, g, i ? C.W : C.B, { tex: u, b: .0008 }); minis.filter(q => q.L === i).forEach(q => { const [a, b] = SPOT[q.of][q.j]; p.at((a - b) * .7071, y + .165, (a + b) * .7071, { ry: -.62, s: .68 }, () => K.M[q.m](p, 2.3, 1)); }); }); p.floor = { m: mul(p.m, trs(0, -.03, 0)), w: 9, d: 9, dark: .3, soft: .26 }; })); return { tall: v.H / 100, reach: 5 }; }); }
  const all2 = () => { if (!gpu) return; fit(); measure(); try { drawAll(views, .016); } catch (e) { return plain(e); } follow(.016); }; all2(); addEventListener('resize', all2); addEventListener('scroll', () => { measure(); follow(.016); }, { passive: true }); document.fonts.load('800 60px "Bricolage Grotesque"').then(() => { if (gpu) gpu.refresh(); all2(); }, () => 0);
}
addEventListener('resize', fit); if (calm) { measure(); follow(.016); }
if (E && window.WebGL2RenderingContext && !/[?&]flat/.test(location.search)) html.classList.add('solid');
fit(); if (!calm) requestAnimationFrame(t => { last = t; frame(t); }); else addEventListener('scroll', () => { if (!gpu) { measure(); follow(.016); } }, { passive: true });
requestAnimationFrame(() => setTimeout(start, 60));
if (location.hash.length > 1) { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))), go = () => e && e.scrollIntoView({ behavior: 'instant' }); go(); addEventListener('load', go); }

$('#copy').addEventListener('click', e => { const b = e.target; Promise.resolve().then(() => navigator.clipboard.writeText(D.contact.email)).then(() => 'Email copied', () => { const r = document.createRange(); r.selectNodeContents($('.mail')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return 'Address selected, now copy it'; }).then(t => { b.textContent = t; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = 'Copy email'; }, 3500); if (!calm && t === 'Email copied') { party = 1; crowd.forEach((q, i) => { if (q.y < .1) { q.v = 3.6 + (i % 3); q.spin = 1; } }); } }); });
})();
