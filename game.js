const cv = document.getElementById('c'), g = cv.getContext('2d');
const H = 180, GROUND = 138, WORLD = 1600;
let W = 320;
// fill the whole landscape screen, keeping pixels square
function fit() { W = Math.max(240, Math.min(420, Math.round(H * innerWidth / innerHeight))); cv.width = W; cv.height = H; }
addEventListener('resize', fit); fit();
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---- 3x5 pixel font ----
const FONT = {F:'111100110100100',G:'011100101101011',Q:'010101101011001',V:'101101101101010',A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',H:'101101111101101',I:'111010010010111',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',W:'101101111111101',Y:'101101010010010',Z:'111001010100111','!':'010010010000010',':':'000010000010000'};
const WIDE = {M:'1000111011101011000110001', N:'1000111001101011001110001'};
const textWidth = s => [...s].reduce((w, ch) => w + (WIDE[ch] ? 6 : 4), -1);
function text(s, x, y, c, scale = 1) {
  for (const ch of s) {
    const f = WIDE[ch] || FONT[ch], cols = WIDE[ch] ? 5 : 3;
    if (f) for (let i = 0; i < f.length; i++) if (f[i] === '1') R(x + (i % cols) * scale, y + (i / cols | 0) * scale, scale, scale, c);
    x += (cols + 1) * scale;
  }
}

// ---- Toronto, a rainy day ----
const layer = (step, minH, maxH) => { const a = []; for (let x = 0; x < WORLD; ) { const w = step + (rnd() * step | 0); a.push({x, w: w - 3, h: minH + rnd() * (maxH - minH) | 0, s: rnd() * 1e6 | 0}); x += w; } return a; };
const far = layer(18, 30, 82), near = layer(40, 46, 70);
const puddles = [];
for (let x = 150; x < WORLD - 60; x += 90 + rnd() * 90 | 0) puddles.push({x, w: 26 + rnd() * 26 | 0});

function cnTower(x) {
  const c = '#76818f', base = GROUND - 6;
  R(x - 5, base - 60, 10, 60, c); R(x - 3, 40, 6, base - 100, c); R(x - 1, 40, 1, base - 40, '#99a3ae');
  R(x - 11, 40, 22, 4, c); R(x - 13, 44, 26, 5, '#59636f'); R(x - 9, 49, 18, 3, c);
  for (let i = -11; i < 12; i += 3) R(x + i, 45, 1, 2, '#e6edf2');
  R(x - 2, 18, 4, 22, c); R(x - 4, 22, 8, 4, '#59636f'); R(x - 1, 2, 2, 16, c); R(x - 1, 2, 2, 3, '#d8343c');
}
function streetcar(x) {
  const y = GROUND - 30;
  R(x + 2, y - 2, 92, 2, '#3a3f47'); R(x + 40, y - 8, 1, 6, '#3a3f47'); R(x + 34, y - 9, 14, 1, '#3a3f47');
  R(x, y, 96, 24, '#d5202c'); R(x, y + 14, 96, 3, '#fff');
  for (let i = 5; i < 90; i += 12) R(x + i, y + 3, 9, 9, '#a9d3e6');
  R(x + 66, y - 1, 24, 4, '#111'); text('QUEEN', x + 68, y - 1, '#ffb02e');
  text('TTC', x + 42, y + 18, '#fff');
  for (const w of [10, 24, 66, 80]) R(x + w, y + 23, 8, 5, '#1c1f24');
}

function city(cam, t) {
  R(0, 0, W, H, '#9fb4c4'); R(0, 48, W, 40, '#aec1ce'); R(0, 84, W, 60, '#bfced7');
  for (let i = 0; i < 9; i++) {
    const x = ((i * 97 + t * .08 - cam * .1) % (W + 90) + W + 90) % (W + 90) - 70, y = 6 + i * 23 % 34;
    R(x, y, 56, 8, '#c9d4dc'); R(x + 10, y - 5, 30, 5, '#c9d4dc'); R(x + 4, y + 8, 46, 2, '#8fa3b4');
  }
  for (const b of far) {
    const x = b.x - cam * .2; if (x > W || x + b.w < 0) continue;
    R(x, GROUND - b.h, b.w, b.h, ['#8496a8', '#8ea1b0', '#7d8fa3'][b.s % 3]);
    for (let j = 4; j < b.h - 8; j += 5) R(x + 2, GROUND - b.h + j, b.w - 4, 2, '#a3b6c4');
  }
  const domeX = 330 - cam * .2;
  for (let i = 0; i < 16; i++) { const h = Math.round(30 * Math.sqrt(1 - ((i - 7.5) / 8) ** 2)); R(domeX + i * 4, GROUND - 24 - h, 4, h + 24, i % 4 ? '#dfe4e8' : '#c3cbd2'); }
  cnTower(Math.round(270 - cam * .2));
  const bricks = ['#b0543f', '#c9a06b', '#8f4a3c', '#6f8b86', '#a86a45'];
  for (const b of near) {
    const x = Math.round(b.x - cam * .7); if (x > W || x + b.w < 0) continue;
    const y = GROUND - 6 - b.h, col = bricks[b.s % 5];
    R(x, y, b.w, b.h, col); R(x - 1, y, b.w + 2, 3, '#e8dcc6');
    if (b.s % 2) { R(x + b.w / 2 - 8, y - 4, 16, 4, col); R(x + b.w / 2 - 4, y - 7, 8, 3, col); }  // old Toronto gables
    for (let i = 4; i < b.w - 8; i += 10) for (let j = 7; j < b.h - 28; j += 13) {
      R(x + i - 1, y + j - 1, 8, 10, '#e8dcc6'); R(x + i, y + j, 6, 8, '#5f7f96'); R(x + i, y + j, 6, 2, '#b9d4e2');
    }
    const awn = ['#2b6cb0', '#c53030', '#2f855a'][b.s % 3];
    R(x + 3, y + b.h - 20, b.w - 6, 16 + 4, '#3b3430'); R(x + 6, y + b.h - 13, b.w - 12, 13, '#7fa3b8');
    for (let i = 2; i < b.w - 4; i += 4) R(x + i, y + b.h - 20, 4, 6, (i / 4 | 0) % 2 ? '#f4efe4' : awn);
  }
  streetcar(Math.round(((t * .9 - cam) % 900 + 900) % 900 - 140));
  // poles, streetcar wire and street sign
  R(0, 92, W, 1, '#4a505a88');
  for (let lx = 60; lx < WORLD; lx += 190) {
    const x = lx - cam; if (x < -50 || x > W + 50) continue;
    R(x, 70, 2, GROUND - 70, '#4d4038');
    R(x - 17, 76, 37, 9, '#fff'); R(x - 16, 77, 35, 7, '#1f5fa8'); text('QUEEN ST', x - 14, 78, '#fff');
  }
  R(0, GROUND, W, 12, '#b4b8bc'); R(0, GROUND, W, 2, '#d8dcdf');
  for (let x = -(cam % 24); x < W; x += 24) R(x, GROUND + 2, 1, 10, '#9a9fa5');
  R(0, GROUND + 12, W, 3, '#7b8087'); R(0, GROUND + 15, W, H, '#565c66');
  for (const ry of [24, 34]) R(0, GROUND + ry, W, 1, '#9ea6b0');  // streetcar tracks
  for (const p of puddles) {
    const x = p.x - cam; if (x > W || x + p.w < 0) continue;
    R(x + 2, GROUND, p.w - 4, 1, '#e4f4ff'); R(x, GROUND + 1, p.w, 3, '#5f93bd'); R(x + 3, GROUND + 4, p.w - 6, 1, '#4a7599');
    R(x + 4 + (t / 9 + p.x) % (p.w - 8), GROUND + 2, 4, 1, '#eefaff');
  }
}

// ---- characters ----
const make = (name, x, look) => ({name, x, y: GROUND, vx: 0, vy: 0, dir: 1, step: 0, umbrella: false, ground: true, say: '', sayT: 0, wasWet: false, ...look});
const chars = [
  make('MARTIN', 74, {hair:'#33241c', skin:'#eab592', shirt:'#e8481c', trim:'#b8330f', pants:'#8d949c', shorts: true, brolly:'#e8453c', boots: true}),
  make('HAMZA', 48, {hair:'#2a1a14', skin:'#dd9f78', shirt:'#f5a11c', tee:'#6fb1e4', pants:'#3d4560', brolly:'#8a5cf0', boots: false}),
];
let active = 0, cam = 0, t = 0;
const drops = [], splashes = [], jumpMarks = [];

const SIZE = 3;
function sprite(c, cam) {
  const x = Math.round(c.x - cam), y = Math.round(c.y);
  g.save(); g.translate(x, y); g.scale(SIZE, SIZE); g.translate(-x, -y);
  person(c, cam); g.restore();
}
function person(c, cam) {
  const x = Math.round(c.x - cam), y = Math.round(c.y), d = c.dir;
  const px = (dx, dy, w, h, col) => R(d > 0 ? x + dx : x - dx - w, y + dy, w, h, col);
  const walk = c.ground && c.vx ? (c.step / 6 | 0) % 2 : 0;
  const legs = !c.ground ? [[-5, -2], [2, -1]] : walk ? [[-5, 0], [2, 0]] : [[-3, 0], [0, 0]];
  const facing = c.ground && !c.vx && !c.umbrella;
  for (const [lx, lift] of facing ? [] : legs) {
    if (c.shorts) { px(lx, -11 + lift, 3, 3, c.pants); px(lx, -8 + lift, 3, 8, c.skin); }
    else px(lx, -9 + lift, 3, 9, c.pants);
    if (c.boots) { px(lx, -6 + lift, 3, 6, '#5f7d32'); px(lx, -2 + lift, 5, 2, '#5f7d32'); px(lx, -6 + lift, 3, 1, '#9ab861'); px(lx, lift - 1, 5, 1, '#2f3f17'); }
    else { px(lx, -3 + lift, 3, 2, c.skin); px(lx, -2 + lift, 5, 1, c.skin); px(lx + 3, -3 + lift, 1, 1, '#ff3fa4'); px(lx - 1, lift - 1, 7, 1, '#ff3fa4'); }
  }
  if (facing) return (c.tee ? front : frontMartin)(c, x, y);
  px(-4, -19, 8, 10, c.shirt); px(-4, -11, 8, 2, '#0003');
  px(-4, -28, 8, 9, c.skin); px(-5, -30, 10, 4, c.hair); px(-5, -27, 3, 5, c.hair);
  px(1, -24, 2, 2, '#1a1420'); px(2, -21, 2, 1, '#8c4a3c');
  if (c.tee) {
    px(1, -19, 3, 9, c.tee); px(2, -16, 2, 1, '#1d2a44'); px(-6, -20, 4, 4, '#d9860f');
    px(-3, -31, 8, 2, c.hair); px(3, -29, 3, 2, c.hair);
    px(1, -22, 3, 1, '#5a3524'); px(1, -21, 3, 1, '#fff');
  }
  if (c.shorts) {
    px(-6, -20, 4, 4, c.trim); px(2, -19, 1, 9, c.trim); px(2, -20, 2, 2, '#8d949c');
    px(-3, -31, 7, 2, c.hair); px(2, -28, 3, 1, c.hair);
  }
  if (c.umbrella) {
    px(2, -17, 4, 3, c.shirt); px(6, -17, 2, 3, c.skin);
    R(x + d * 6 - (d < 0 ? 1 : 0), y - 34, 1, 20, '#cfd3e6');
    const ux = x + d * 3;
    for (const [w, dy] of [[8, -41], [18, -40], [26, -38], [30, -36]]) R(ux - w / 2, y + dy, w, 2, c.brolly);
    for (let i = -15; i < 15; i += 6) R(ux + i, y - 34, 3, 1, c.brolly);
    R(ux - 1, y - 43, 1, 2, '#cfd3e6'); R(ux - 8, y - 39, 4, 1, '#fff6');
  } else px(-1 + (walk ? 2 : 0), -18, 3, 8, '#0000'), px(-1 + walk, -18, 3, 7, c.shirt), px(-1 + walk, -11, 3, 2, c.skin);
}

function front(c, x, y) {
  for (const l of [-4, 1]) {                                               // two feet in flip flops
    R(x + l, y - 10, 3, 9, c.pants); R(x + l, y - 2, 3, 1, c.skin); R(x + l + 1, y - 2, 1, 1, '#ff3fa4'); R(x + l - 1, y - 1, 5, 1, '#ff3fa4');
  }
  R(x - 6, y - 20, 12, 11, c.shirt); R(x - 6, y - 10, 12, 1, '#c9780a');   // jacket
  R(x - 3, y - 20, 6, 11, c.tee);                                          // tee
  for (const i of [-2, 0, 2]) R(x + i, y - 16, 1, i ? 3 : 2, '#1d2a44');    // lettering
  R(x, y - 18, 1, 1, '#111');                                              // clip mic
  for (const s of [-1, 1]) { R(x + (s < 0 ? -8 : 6), y - 18, 2, 8, c.shirt); R(x + (s < 0 ? -8 : 6), y - 10, 2, 2, c.skin); R(x + (s < 0 ? -6 : 3), y - 21, 3, 3, '#d9860f'); }
  R(x - 4, y - 29, 8, 9, c.skin); R(x - 2, y - 20, 4, 1, c.skin); R(x - 5, y - 26, 1, 3, c.skin); R(x + 4, y - 26, 1, 3, c.skin);
  R(x - 4, y - 31, 8, 3, c.hair); R(x - 5, y - 30, 2, 4, c.hair); R(x + 3, y - 30, 2, 4, c.hair); R(x - 1, y - 32, 5, 1, c.hair);
  R(x - 3, y - 27, 2, 1, c.hair); R(x + 1, y - 27, 2, 1, c.hair);          // brows
  R(x - 3, y - 26, 1, 2, '#1a1420'); R(x + 2, y - 26, 1, 2, '#1a1420');
  R(x - 2, y - 23, 4, 1, '#5a3524'); R(x - 2, y - 22, 4, 1, '#fff'); R(x - 1, y - 21, 2, 1, '#7a2f2f');
}

function frontMartin(c, x, y) {
  for (const l of [-4, 1]) {                                               // two tall green boots
    R(x + l, y - 11, 3, 3, c.pants); R(x + l, y - 8, 3, 2, c.skin);
    R(x + l, y - 7, 3, 7, '#5f7d32'); R(x + l, y - 7, 3, 1, '#9ab861'); R(x + l - (l < 0 ? 1 : 0), y - 1, 4, 1, '#2f3f17');
  }
  R(x - 6, y - 20, 12, 10, c.shirt); R(x - 6, y - 11, 12, 1, c.trim);       // zipped rain jacket
  R(x, y - 18, 1, 8, c.trim); R(x - 2, y - 20, 4, 2, '#8d949c'); R(x, y - 18, 1, 1, '#111');
  for (const s of [-1, 1]) { R(x + (s < 0 ? -8 : 6), y - 18, 2, 8, c.shirt); R(x + (s < 0 ? -8 : 6), y - 10, 2, 2, c.skin); R(x + (s < 0 ? -6 : 2), y - 21, 4, 3, c.trim); }
  R(x + 6, y - 11, 2, 4, '#2456c9'); R(x + 6, y - 10, 2, 1, '#cfd9ee');      // can
  R(x - 4, y - 29, 8, 9, c.skin); R(x - 5, y - 26, 1, 3, c.skin); R(x + 4, y - 26, 1, 3, c.skin);
  R(x - 4, y - 31, 8, 3, c.hair); R(x - 5, y - 30, 2, 4, c.hair); R(x + 3, y - 30, 2, 3, c.hair); R(x - 4, y - 28, 3, 1, c.hair);
  R(x - 3, y - 27, 2, 1, c.hair); R(x + 1, y - 27, 2, 1, c.hair);
  R(x - 3, y - 26, 1, 2, '#1a1420'); R(x + 2, y - 26, 1, 2, '#1a1420');
  R(x - 2, y - 22, 4, 1, '#9a5a4c');
}

// ---- play ----
const keys = {};
const jump = c => { if (c.ground) { c.vy = -4.7; c.ground = false; } };
function press(k) {
  if (k === 'jump') { const c = chars[active]; if (c.ground) { jumpMarks.push({x: c.x, dir: c.dir}); jump(c); } }
  if (k === 'umbrella') chars[active].umbrella = !chars[active].umbrella;
  if (k === 'swap') { active = 1 - active; jumpMarks.length = 0; chars[active].say = ''; }
}
const MAP = {ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right', ArrowUp:'jump', w:'jump', ' ':'jump', u:'umbrella', e:'umbrella', c:'swap', Tab:'swap'};
addEventListener('keydown', e => { const k = MAP[e.key.length > 1 ? e.key : e.key.toLowerCase()]; if (!k) return; e.preventDefault(); if (!e.repeat) press(k); keys[k] = true; });
addEventListener('keyup', e => { keys[MAP[e.key.length > 1 ? e.key : e.key.toLowerCase()]] = false; });
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys[b.dataset.k] = true; press(b.dataset.k); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => keys[b.dataset.k] = false);
}

const inPuddle = x => puddles.some(p => x > p.x && x < p.x + p.w);
function splash(c, big) {
  const n = big ? (c.boots ? 34 : 22) : 3;
  for (let i = 0; i < n; i++) splashes.push({x: c.x + (Math.random() - .5) * 30, y: GROUND, vx: (Math.random() - .5) * (big ? 3.4 : 1.2), vy: -Math.random() * (big ? 3.2 : 1.4) - .4, life: 40});
  if (big) { c.say = c.boots ? 'SPLASH!' : 'COLD TOES!'; c.sayT = 50; }
}

function update() {
  t++;
  const lead = chars[active], pal = chars[1 - active];
  lead.vx = ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 1.4;
  // follower keeps a few steps behind and copies your jumps where you made them
  const gap = lead.x - pal.x, far = Math.abs(gap);
  pal.vx = far > (pal.vx ? 68 : 86) ? Math.sign(gap) * (far > 160 ? 2.1 : 1.4) : 0;
  const m = jumpMarks[0];
  if (m && pal.ground && (pal.x - m.x) * m.dir >= 0) { jump(pal); jumpMarks.shift(); }
  for (const c of chars) {
    if (c.vx) { c.dir = Math.sign(c.vx); c.step++; }
    c.x = Math.max(24, Math.min(WORLD - 24, c.x + c.vx));
    let landed = false;
    if (!c.ground) { c.vy += .24; c.y += c.vy; if (c.y >= GROUND) { c.y = GROUND; c.vy = 0; c.ground = true; landed = true; } }
    const wet = c.ground && inPuddle(c.x);
    if (wet && (landed || !c.wasWet)) splash(c, true); else if (wet && c.vx && t % 7 === 0) splash(c, false);
    c.wasWet = wet;
    if (c.sayT) c.sayT--;
  }
  cam += (Math.max(0, Math.min(WORLD - W, lead.x - W / 2)) - cam) * .12;

  for (let i = 0; i < 4; i++) drops.push({x: cam - 20 + Math.random() * (W + 80), y: -8 - Math.random() * 20, vx: -.7, vy: 4 + Math.random(), bounced: false});
  for (let i = drops.length - 1; i >= 0; i--) {
    const p = drops[i], oy = p.y;
    if (p.bounced) p.vy += .2;
    p.x += p.vx; p.y += p.vy;
    if (!p.bounced) for (const c of chars) {
      if (!c.umbrella) continue;
      const dx = p.x - (c.x + c.dir * 3 * SIZE); if (Math.abs(dx) > 16 * SIZE) continue;
      const top = c.y - SIZE * (41 - 6 * (dx / (16 * SIZE)) ** 2);   // dome shape
      if (oy <= top && p.y >= top) { p.y = top; p.vy = -p.vy * (.22 + Math.random() * .18); p.vx = dx / (9 * SIZE) + (Math.random() - .5) * .6; p.bounced = true; }
    }
    if (p.y >= GROUND + 1) {
      if (Math.random() < .2) splashes.push({x: p.x, y: GROUND, vx: (Math.random() - .5), vy: -.9, life: 10});
      drops.splice(i, 1);
    }
  }
  for (let i = splashes.length - 1; i >= 0; i--) {
    const s = splashes[i]; s.vy += .18; s.x += s.vx; s.y += s.vy;
    if (--s.life <= 0 || s.y > GROUND + 2) splashes.splice(i, 1);
  }
}

function draw() {
  const c = Math.round(cam);
  city(c, t);
  sprite(chars[1 - active], c); sprite(chars[active], c);
  for (const p of drops) { R(p.x - c, p.y, 1, p.bounced ? 2 : 3, p.bounced ? '#fff' : '#3d6f9dcc'); if (!p.bounced) R(p.x - c + 1, p.y - 2, 1, 2, '#3d6f9d55'); }
  for (const s of splashes) R(s.x - c, s.y, s.life > 20 ? 2 : 1, s.life > 20 ? 2 : 1, '#eefaff');
  for (const ch of chars) if (ch.sayT) {
    const w = textWidth(ch.say) + 6, x = Math.round(ch.x - c - w / 2), y = Math.max(2, Math.round(ch.y - (ch.umbrella ? 144 : 114)));
    R(x, y, w, 11, '#fff'); R(x + w / 2 - 1, y + 11, 3, 2, '#fff'); text(ch.say, x + 3, y + 3, '#1b1f3a');
  }
  const a = chars[active];
  R(Math.round(a.x - c) - 2, GROUND + 7, 5, 1, '#fff'); R(Math.round(a.x - c) - 1, GROUND + 6, 3, 1, '#fff');
  R(18, 6, 80, 19, '#0b0d18cc'); text('SLUSHY NOOBZ', 22, 9, '#4fe3ff'); text('YOU: ' + a.name, 22, 17, '#fff');
}

let last = 0, acc = 0;
function loop(now) {
  acc += Math.min(100, now - (last || now)); last = now;
  for (; acc >= 1000 / 60; acc -= 1000 / 60) update();
  draw(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
