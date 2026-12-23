const cv = document.getElementById('c');
let g = cv.getContext('2d');
const H = 180, GROUND = 138, WORLD = 1600;
let W = 320;
// fill the whole landscape screen, keeping pixels square
function fit() { W = Math.max(240, Math.min(420, Math.round(H * innerWidth / innerHeight))); cv.width = W; cv.height = H; }
addEventListener('resize', fit); fit();
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---- 3x5 pixel font ----
const FONT = {'-':'000000111000000','?':'110001010000010',F:'111100110100100',G:'011100101101011',Q:'010101101011001',V:'101101101101010',A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',H:'101101111101101',I:'111010010010111',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',W:'101101111111101',Y:'101101010010010',Z:'111001010100111','!':'010010010000010',':':'000010000010000'};
const WIDE = {W:'1000110001101011010101010', M:'1000111011101011000110001', N:'1000111001101011001110001'};
const textWidth = s => [...s].reduce((w, ch) => w + (WIDE[ch] ? 6 : 4), -1);
function text(s, x, y, c, scale = 1) {
  for (const ch of s) {
    const f = WIDE[ch] || FONT[ch], cols = WIDE[ch] ? 5 : 3;
    if (f) for (let i = 0; i < f.length; i++) if (f[i] === '1') R(x + (i % cols) * scale, y + (i / cols | 0) * scale, scale, scale, c);
    x += (cols + 1) * scale;
  }
}

// ---- Toronto, a rainy day ----
const far = []; for (let x = 0; x < WORLD; ) { const w = 30 + (rnd() * 26 | 0); far.push({x, w: w - 4, h: 50 + rnd() * 62 | 0, s: rnd() * 1e6 | 0}); x += w; }
// shopfronts, with the odd side street so the skyline shows through
const near = []; for (let x = 0, i = 0; x < WORLD; i++) { const w = 104 + (rnd() * 40 | 0); near.push({x, w, h: 98 + rnd() * 28 | 0, s: rnd() * 1e6 | 0}); x += w + (i % 2 ? 46 : 3); }
const puddles = [];
for (let x = 190; x < WORLD - 80; x += 130 + rnd() * 110 | 0) puddles.push({x, w: 30 + rnd() * 22 | 0});
const SHOPS = ['COFFEE', 'RECORDS', 'NOODLES', 'BOOKS', 'DONUTS', 'PIZZA', 'VINTAGE', 'BIKES'];

function cnTower(x) {
  const c = '#76818f', lit = '#97a2ae', dark = '#59636f';
  for (let y = 34; y < GROUND; y++) { const half = 5 + (y - 34) / 13 | 0; R(x - half, y, half * 2, 1, c); R(x - 1, y, 2, 1, lit); }
  R(x - 14, 17, 28, 3, lit); R(x - 20, 20, 40, 4, c); R(x - 23, 24, 46, 7, dark); R(x - 18, 31, 36, 3, c); R(x - 11, 34, 22, 3, dark);
  for (let i = -21; i < 21; i += 4) R(x + i, 26, 2, 3, '#e6edf2');
  R(x - 4, 4, 8, 13, c); R(x - 6, 8, 12, 4, dark); R(x - 1, 0, 2, 4, '#d8343c');
}
function streetcar(x) {
  const y = GROUND - 68;
  R(x + 70, y - 14, 1, 10, '#3a3f47'); R(x + 71, y - 16, 1, 3, '#3a3f47'); R(x + 56, y - 17, 30, 1, '#3a3f47');
  R(x + 8, y - 5, 190, 5, '#3a3f47');
  R(x + 3, y, 200, 1, '#f0646c'); R(x + 1, y + 1, 204, 3, '#d5202c'); R(x, y + 4, 206, 50, '#d5202c'); R(x + 2, y + 54, 202, 4, '#8f141d');
  R(x, y + 34, 206, 5, '#f4f1ea'); R(x, y + 40, 206, 2, '#f4f1ea');
  for (let i = 8; i < 190; i += 25) {
    R(x + i, y + 10, 21, 22, '#33424e'); R(x + i + 1, y + 11, 19, 20, '#a9d3e6');
    R(x + i + 3, y + 12, 3, 9, '#d8eef7'); R(x + i + 8, y + 22, 7, 9, '#5d7a8c'); R(x + i + 10, y + 18, 4, 4, '#5d7a8c');
  }
  R(x + 150, y + 1, 46, 9, '#15171a'); text('501 QUEEN', x + 154, y + 3, '#ffb02e');
  text('TTC', x + 98, y + 46, '#fff'); R(x + 202, y + 44, 3, 4, '#fff2b0');
  for (const w of [22, 48, 146, 172]) { R(x + w, y + 54, 16, 14, '#1c1f24'); R(x + w - 2, y + 57, 20, 8, '#1c1f24'); R(x + w + 5, y + 58, 6, 6, '#8d949c'); }
}
function shopfront(b, x) {
  const [col, shade, light] = [['#b0543f','#8c3f30','#c4695a'], ['#c9a06b','#a67f4f','#dcb884'], ['#8f4a3c','#70372c','#a55d4d'], ['#6f8b86','#566f6b','#85a19c'], ['#a86a45','#865033','#bd8059']][b.s % 5];
  const base = GROUND, y = base - b.h, trim = '#e8dcc6';
  R(x, y, b.w, b.h, col);
  for (let j = 5; j < b.h - 70; j += 4) { R(x, y + j, b.w, 1, shade); for (let i = (j % 8 ? 2 : 7); i < b.w; i += 11) R(x + i, y + j - 3, 1, 3, shade); }  // brickwork
  R(x - 2, y, b.w + 4, 4, trim); R(x, y + 4, b.w, 2, '#b8ac96');
  if (b.s % 2) { R(x + b.w / 2 - 22, y - 6, 44, 6, col); R(x + b.w / 2 - 12, y - 11, 24, 5, col); R(x + b.w / 2 - 13, y - 13, 26, 2, trim); R(x + b.w / 2 - 4, y - 8, 8, 6, '#5f7f96'); }
  const n = (b.w - 8) / 30 | 0, m = (b.w - n * 30) / 2 | 0;
  for (let i = 0; i < n; i++) {
    const wx = x + m + i * 30 + 6, wy = y + 10, wh = Math.max(14, b.h - 90);
    R(wx - 2, wy - 3, 22, 3, trim); R(wx - 1, wy, 20, wh, '#4a3a34'); R(wx, wy + 1, 18, wh - 2, (b.s + i) % 3 ? '#5f7f96' : '#f2cf7a');
    R(wx + 2, wy + 2, 3, wh - 5, '#b9d4e2'); R(wx + 8, wy + 1, 2, wh - 2, trim); R(wx, wy + (wh >> 1), 18, 2, trim); R(wx - 3, wy + wh, 24, 3, trim); R(wx - 2, wy + wh + 3, 22, 1, shade);
  }
  // sign board, striped awning, display window and door
  const sy = base - 76, name = SHOPS[b.s % SHOPS.length], awn = ['#2b6cb0', '#c53030', '#2f855a'][b.s % 3];
  R(x + 3, sy, b.w - 6, 76, '#3b3430'); R(x + 6, sy + 2, b.w - 12, 11, '#201c1a'); text(name, x + ((b.w - textWidth(name)) >> 1), sy + 5, '#ffd674');
  for (let i = 2; i < b.w - 2; i += 8) { const w = Math.min(8, b.w - 2 - i), c = (i >> 3) % 2 ? '#f4efe4' : awn; R(x + i, sy + 14, w, 10, c); R(x + i + 1, sy + 24, w - 2, 3, c); }
  const dx = x + b.w - 40;
  R(x + 8, sy + 29, b.w - 54, 37, '#e8dcc6'); R(x + 10, sy + 31, b.w - 58, 33, '#7fa3b8');
  for (let i = 16; i < b.w - 62; i += 20) { R(x + i, sy + 52, 11, 12, ['#c97b4a', '#d9c35a', '#7a5c9a'][(b.s + i) % 3]); R(x + i + 2, sy + 48, 7, 4, '#e8dcc6'); R(x + i + 3, sy + 34, 2, 12, '#b9d4e2'); }
  R(x + 8, sy + 68, b.w - 54, 8, shade); R(x + 8, sy + 68, b.w - 54, 2, light);
  R(dx, sy + 27, 30, 49, trim); R(dx + 2, sy + 29, 26, 47, '#5a3a2c'); R(dx + 6, sy + 33, 18, 24, '#7fa3b8'); R(dx + 8, sy + 35, 3, 18, '#b9d4e2'); R(dx + 22, sy + 58, 3, 3, '#ffd674');
}

function city(cam, t) {
  R(0, 0, W, H, '#9fb4c4'); R(0, 44, W, 44, '#aec1ce'); R(0, 88, W, 56, '#bfced7');
  for (let i = 0; i < 7; i++) {
    const x = ((i * 131 + t * .08 - cam * .1) % (W + 130) + W + 130) % (W + 130) - 100, y = 8 + i * 19 % 30;
    R(x + 22, y - 10, 30, 4, '#c9d4dc'); R(x + 14, y - 6, 52, 6, '#c9d4dc'); R(x, y, 90, 9, '#c9d4dc'); R(x + 8, y + 9, 72, 3, '#8fa3b4');
  }
  for (const b of far) {
    const x = Math.round(b.x - cam * .2); if (x > W || x + b.w < 0) continue;
    R(x, GROUND - b.h, b.w, b.h, ['#8496a8', '#8ea1b0', '#7d8fa3'][b.s % 3]);
    for (let j = 4; j < b.h - 8; j += 6) for (let i = 3; i < b.w - 3; i += 5) R(x + i, GROUND - b.h + j, 3, 3, (b.s + i + j) % 7 ? '#a3b6c4' : '#c9dbe6');
  }
  const domeX = Math.round(420 - cam * .2);
  for (let i = -44; i < 44; i++) { const h = Math.round(46 * Math.sqrt(1 - (i / 44) ** 2)); R(domeX + i, GROUND - 40 - h, 1, h + 40, i % 11 ? '#dfe4e8' : '#c3cbd2'); }
  cnTower(Math.round(330 - cam * .2));
  for (const b of near) { const x = Math.round(b.x - cam * .75); if (x < W + 4 && x + b.w > -4) shopfront(b, x); }
  streetcar(Math.round(((t * .9 - cam) % 1100 + 1100) % 1100 - 240));
  R(0, 46, W, 1, '#4a505a88');
  for (let lx = 70; lx < WORLD; lx += 330) {
    const x = Math.round(lx - cam); if (x < -40 || x > W + 40) continue;
    R(x, 20, 3, GROUND - 20, '#4d4038'); R(x, 20, 1, GROUND - 20, '#6b5a4d'); R(x - 2, GROUND - 6, 7, 6, '#3a302a');
    R(x - 21, 28, 45, 13, '#fff'); R(x - 20, 29, 43, 11, '#1f5fa8'); text('QUEEN ST', x - 15, 32, '#fff');
  }
  R(0, GROUND, W, 12, '#b4b8bc'); R(0, GROUND, W, 2, '#d8dcdf');
  for (let x = -(Math.round(cam) % 36); x < W; x += 36) R(x, GROUND + 2, 1, 10, '#9a9fa5');
  R(0, GROUND + 12, W, 3, '#7b8087'); R(0, GROUND + 15, W, H, '#565c66');
  for (const ry of [24, 34]) R(0, GROUND + ry, W, 1, '#9ea6b0');
  for (const p of puddles) {
    const x = Math.round(p.x - cam); if (x > W || x + p.w < 0) continue;
    R(x + 5, GROUND - 1, p.w - 10, 1, '#e4f4ff'); R(x + 1, GROUND, p.w - 2, 1, '#8fbcdd'); R(x, GROUND + 1, p.w, 3, '#5f93bd'); R(x + 4, GROUND + 4, p.w - 8, 2, '#4a7599');
    R(x + 5 + (t / 9 + p.x) % (p.w - 14), GROUND + 2, 8, 1, '#eefaff');
  }
}

// ---- characters ----
const make = (name, x, look) => ({name, x, y: GROUND, vx: 0, vy: 0, dir: 1, step: 0, umbrella: false, ground: true, say: '', sayT: 0, wasWet: false, ...look});
const chars = [
  make('MARTIN', 74, {hair:'#33241c', skin:'#eab592', shirt:'#e8481c', trim:'#b8330f', cuff:'#8d949c', low:'#c98f72', shine:'#5a4030', pants:'#8d949c', pantsDark:'#6f767e', shorts: true, can: true, brolly:'#e8453c', boots: true}),
  make('HAMZA', 48, {hair:'#2a1a14', skin:'#dd9f78', shirt:'#f5a11c', trim:'#c9780a', cuff:'#c9780a', low:'#b87c5a', shine:'#4c332a', tee:'#6fb1e4', pants:'#3d4560', pantsDark:'#2c3247', brolly:'#8a5cf0', boots: false}),
];
let active = 0, cam = 0, t = 0;
const drops = [], splashes = [], jumpMarks = [];

// each person is painted on their own little canvas, outlined, then placed
const SW = 40, SH = 54, FX = 20, FY = 51;
const art = document.createElement('canvas'), rim = document.createElement('canvas');
art.width = rim.width = SW; art.height = rim.height = SH;
const ag = art.getContext('2d'), rg = rim.getContext('2d');

// coordinates below are relative to the feet; y goes up as it gets more negative
const P = (x, y, w, h, c) => R(FX + x, FY + y, w, h, c);
function oval(cx, cy, rx, ry, c) {
  for (let j = -ry; j < ry; j++) { const w = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); P(cx - w, cy + j, w * 2, 1, c); }
}
function limb(x0, y0, x1, y1, w, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) P(Math.round(x0 + (x1 - x0) * i / n) - (w >> 1), Math.round(y0 + (y1 - y0) * i / n), w, 1, c);
}

// one leg from the hip to the ankle at (ax, ay); side view points the foot forward
function leg(c, hx, ax, ay, side, shade) {
  const skin = shade ? c.low : c.skin;
  if (c.shorts) {
    limb(hx, -19, ax, ay, 3, skin); limb(hx, -20, Math.round((hx + ax) / 2), -15, 5, shade ? c.pantsDark : c.pants);
    const tx = Math.round((hx + ax) / 2);                                   // tall green boot
    limb(tx, -10, ax, ay, 4, '#5f7d32'); P(tx - 2, -10, 5, 1, '#9ab861');
    P(ax - 2, ay, side ? 6 : 5, 2, '#5f7d32'); P(ax - 2, ay + 2, side ? 7 : 5, 1, '#2f3f17');
  } else {
    limb(hx, -20, ax, ay, 4, shade ? c.pantsDark : c.pants);
    P(ax - 2, ay, side ? 6 : 5, 2, skin); P(ax, ay, side ? 3 : 1, 1, '#ff3fa4');   // flip flop
    P(ax - 3, ay + 2, side ? 8 : 7, 1, '#ff3fa4');
  }
}

function head(c, side) {
  const { skin, low, hair, shine } = c;
  P(-2, -35, 4, 3, low);
  if (!side) { P(-7, -41, 2, 3, skin); P(5, -41, 2, 3, skin); }
  oval(0, -40, 6, 6, skin);
  if (side) {
    oval(-1, -43, 6, 4, hair); P(-7, -43, 3, 6, hair); P(-2, -41, 2, 2, low); P(6, -40, 1, 2, skin);
    if (c.tee) oval(2, -46, 4, 2, hair);
  } else {
    oval(0, -44, 6, 3, hair); P(-6, -44, 2, 5, hair); P(4, -44, 2, 5, hair);
    if (c.tee) oval(1, -46, 5, 2, hair); else P(-5, -43, 5, 1, hair);
  }
  P(-1, -47, 3, 1, shine);
  for (const e of side ? [2] : [-4, 1]) { P(e, -42, 3, 1, hair); P(e, -40, 1, 2, '#fff'); P(e + 1, -40, 2, 2, '#2a1c18'); }
  if (!side) P(0, -39, 1, 2, low);
  const m = side ? 2 : -3, w = side ? 4 : 6;
  if (c.tee) { P(m, -37, w, 1, '#4a2e22'); P(m + 1, -36, w - 2, 1, '#fff'); P(m + 1, -35, w - 2, 1, '#7a2f2f'); }
  else P(m + 1, -36, w - 2, 1, '#9a5a4c');
}

function frontPose(c) {
  for (const s of [-1, 1]) leg(c, s * 3 - (s < 0 ? 1 : 0), s * 4 - (s < 0 ? 1 : 0), -3, false, false);
  for (const s of [-1, 1]) {                                                // arms
    limb(s * 8, -31, s * 10, -21, 4, c.shirt); P(s * 10 - 2, -21, 4, 1, c.cuff); P(s * 10 - 2, -20, 4, 3, c.skin);
  }
  if (c.can) { P(8, -20, 4, 6, '#2456c9'); P(8, -20, 4, 1, '#cfd9ee'); P(8, -17, 4, 1, '#8db0ff'); }
  P(-6, -33, 12, 2, c.shirt); P(-7, -31, 14, 12, c.shirt); P(-7, -20, 14, 1, c.trim);
  if (c.tee) {                                                              // open jacket over the tee
    P(-4, -33, 8, 14, c.tee); P(-2, -33, 4, 1, c.skin);
    P(-5, -33, 1, 14, c.trim); P(4, -33, 1, 14, c.trim);
    for (const [dx, h] of [[-3, 3], [-1, 4], [1, 3]]) P(dx, -28, 1, h, '#1d2a44');   // lettering
  } else {
    P(0, -31, 1, 12, c.trim); P(-3, -34, 6, 2, '#8d949c'); P(-5, -34, 2, 3, c.trim); P(3, -34, 2, 3, c.trim);
  }
  P(-1, -31, 2, 2, '#14141a');                                              // clip mic
  head(c, false);
}

function sidePose(c, pose) {
  const air = pose === 'air', step = pose === 'walk' ? Math.sin(c.step / 6) : 0, sw = Math.round(step * 5);
  const lift = v => Math.max(0, Math.round(v * 2));
  if (air) { leg(c, -1, -7, -7, true, true); leg(c, 1, 5, -6, true, false); }
  else {
    leg(c, -1, -sw - 1, -3 - lift(-Math.cos(c.step / 6) * Math.abs(step)), true, true);
    leg(c, 1, sw + 1, -3 - lift(Math.cos(c.step / 6) * Math.abs(step)), true, false);
  }
  limb(-2, -30, air ? -8 : -sw - 2, air ? -26 : -20, 4, c.trim);            // far arm
  P(-4, -33, 8, 2, c.shirt); P(-5, -31, 10, 12, c.shirt); P(-5, -20, 10, 1, c.trim);
  P(-7, -34, 4, 6, c.trim);                                                 // hood
  if (c.tee) P(2, -33, 3, 14, c.tee); else P(4, -31, 1, 12, c.trim);
  head(c, true);
  if (pose !== 'brolly' && !c.umbrella) {
    const hx = air ? 8 : sw + 1, hy = air ? -33 : -20;
    limb(0, -30, hx, hy, 4, c.shirt); P(hx - 1, hy, 3, 3, c.skin);
    if (c.can) { P(hx, hy - 1, 3, 5, '#2456c9'); P(hx, hy - 1, 3, 1, '#cfd9ee'); }
  } else { limb(0, -30, 3, -25, 4, c.shirt); limb(3, -25, 6, -29, 4, c.shirt); P(5, -31, 3, 3, c.skin); }
}

function umbrella(c, x, y) {
  const cx = x + c.dir * 6, top = y - 64;
  R(cx - (c.dir < 0 ? 1 : 0), top + 4, 1, 32, '#cfd3e6'); R(cx - 1, top - 2, 2, 3, '#cfd3e6');
  for (let i = -24; i < 24; i++) {
    const t = Math.round(9 * (i / 24) ** 2), h = 12 - t + 2 - Math.round(2 * Math.sin(Math.PI * ((i + 24) % 9.6) / 9.6));
    R(cx + i, top + t, 1, h, c.brolly); R(cx + i, top + t, 1, 1, '#ffffff66');
    if ((i + 24) % 9.6 < 1) R(cx + i, top + t + 1, 1, h - 1, '#00000040');
  }
}

function sprite(c, cam) {
  const x = Math.round(c.x - cam), y = Math.round(c.y);
  const pose = !c.ground ? 'air' : c.vx ? 'walk' : c.umbrella ? 'brolly' : 'front';
  const screen = g;
  g = ag; ag.clearRect(0, 0, SW, SH);
  if (pose === 'front') frontPose(c); else sidePose(c, pose);
  g = screen;
  rg.clearRect(0, 0, SW, SH); rg.globalCompositeOperation = 'source-over';
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) rg.drawImage(art, a, b);
  rg.globalCompositeOperation = 'source-in'; rg.fillStyle = '#1c1620'; rg.fillRect(0, 0, SW, SH);
  if (c.umbrella) umbrella(c, x, y);
  g.save(); g.translate(x, y); if (pose !== 'front' && c.dir < 0) g.scale(-1, 1);
  g.drawImage(rim, -FX, -FY); g.drawImage(art, -FX, -FY); g.restore();
  if (c.umbrella) R(x + c.dir * 6 - 2, y - 31, 4, 3, c.skin);               // fingers over the handle
}

// ---- play ----
const keys = {};
const jump = c => { if (c.ground) { c.vy = -4.4; c.ground = false; } };
function press(k) {
  if (k === 'jump') { const c = chars[active]; if (c.ground) { jumpMarks.push({x: c.x, dir: c.dir}); jump(c); } }
  if (k === 'umbrella') chars[active].umbrella = !chars[active].umbrella;
  if (k === 'swap') { active = 1 - active; jumpMarks.length = 0; chars[active].say = ''; }
}
const MAP = {ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right', ArrowUp:'jump', w:'jump', ' ':'jump', u:'umbrella', e:'umbrella', c:'swap', Tab:'swap'};
addEventListener('keydown', e => { const k = MAP[e.key.length > 1 ? e.key : e.key.toLowerCase()]; if (!k) return; e.preventDefault(); if (!e.repeat) press(k); keys[k] = true; });
addEventListener('keyup', e => { keys[MAP[e.key.length > 1 ? e.key : e.key.toLowerCase()]] = false; });
for (const b of document.querySelectorAll('#pad button')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys[b.dataset.k] = true; press(b.dataset.k); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => keys[b.dataset.k] = false);
}

const inPuddle = x => puddles.some(p => x > p.x && x < p.x + p.w);
function splash(c, big) {
  const n = big ? (c.boots ? 34 : 22) : 3;
  for (let i = 0; i < n; i++) splashes.push({x: c.x + (Math.random() - .5) * 16, y: GROUND, vx: (Math.random() - .5) * (big ? 3.4 : 1.2), vy: -Math.random() * (big ? 3.2 : 1.4) - .4, life: 40});
  if (big) { c.say = c.boots ? 'WATER YOU TALKING ABOUT?' : 'TOE-TALLY SOAKED!'; c.sayT = 100; }
}

function update() {
  t++;
  const lead = chars[active], pal = chars[1 - active];
  lead.vx = ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 1.5;
  // follower keeps a few steps behind and copies your jumps where you made them
  const gap = lead.x - pal.x, far = Math.abs(gap);
  pal.vx = far > (pal.vx ? 34 : 44) ? Math.sign(gap) * (far > 110 ? 2.3 : 1.5) : 0;
  const m = jumpMarks[0];
  if (m && pal.ground && (pal.x - m.x) * m.dir >= 0) { jump(pal); jumpMarks.shift(); }
  for (const c of chars) {
    if (c.vx) { c.dir = Math.sign(c.vx); c.step++; }
    c.x = Math.max(12, Math.min(WORLD - 12, c.x + c.vx));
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
      const dx = p.x - (c.x + c.dir * 6); if (Math.abs(dx) > 24) continue;
      const top = c.y - 64 + 9 * (dx / 24) ** 2;   // dome shape
      if (oy <= top && p.y >= top) { p.y = top; p.vy = -p.vy * (.22 + Math.random() * .18); p.vx = dx / 14 + (Math.random() - .5) * .6; p.bounced = true; }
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
    const w = textWidth(ch.say) + 6, x = Math.round(ch.x - c - w / 2), y = Math.round(ch.y - (ch.umbrella ? 79 : 63));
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
