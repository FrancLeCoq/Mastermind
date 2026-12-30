/* ══════════════════════════════════════════════════════════════
   MASTERMIND 3D — Francis : modèle, squelette, regard, humeurs, gestes.
   L'avant regarde vers +z. Chaque articulation suit un ressort :
   humeur, regard et gestes se fondent les uns dans les autres.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const FR = { body: '#b0602a', bodyD: '#87441c', bodyL: '#d38a45', neck: '#c9732f', neckL: '#e39a52', teal: '#0c8273', tealL: '#22b59b', tealD: '#075a54', red: '#d81f2e', redL: '#f0424a', beak: '#f2a516', beakL: '#ffc83d', leg: '#f0a51c', beret: '#2a5cb4', beretL: '#5590ea', black: '#15141c' };

function buildFrancis() {
  const M = mkMat(), F = { mat: M, extras: {} }, G = () => new THREE.Group(), add = (p, fn, m = M) => { const q = mesh(fn, m); p.add(q); return q; };
  const root = F.root = G(), hips = F.hips = G(), tail = F.tail = G(), neck = F.neck = G(), head = F.head = G(), jaw = F.jaw = G(), wat = F.wat = G(), hat = F.hat = G();
  root.add(hips); hips.position.y = 1.55;
  // Une couronne de plumes autour d'une ellipse
  const ring = (g, n, y, rx, rz, tilt, len, w, col, tip, o = {}) => { const a0 = o.a0 === undefined ? -PI : o.a0, a1 = o.a1 === undefined ? PI : o.a1, full = a1 - a0 > 6; for (let i = 0; i < n; i++) { const a = a0 + (i + (full ? (o.off || 0) : .5)) / n * (a1 - a0); g.at(Math.sin(a) * rx, y, Math.cos(a) * rz, a).plume(len, w, o.cv === undefined ? .5 : o.cv, i % 2 ? col : (o.col2 || col), tip, { r: [PI - tilt, 0, 0], n: 5, th: .3, gloss: .12, sway: .02 }); } g.home(); };

  // ── Corps ──
  add(hips, g => {
    g.sph(1, FR.bodyD, { seg: 30, seg2: 22, s: [1.14, 1.18, 1.26], p: [0, .5, -.05], top: FR.bodyL, gloss: .1 });
    g.sph(1, FR.body, { seg: 22, seg2: 16, s: [.92, .8, .8], p: [0, 1.05, .28], top: FR.neckL });
    g.sph(1, FR.bodyD, { s: [.72, .6, .8], p: [0, .72, -.95], r: [.5, 0, 0], top: FR.body });
    // Plumage en écailles, plus clair sur le poitrail
    ring(g, 13, .52, 1.08, 1.14, .1, .52, .3, FR.body, '#c96a2b', { col2: '#a3551f', cv: .55 });
    ring(g, 13, .9, 1.03, 1.1, .2, .56, .3, '#b86428', '#d97c36', { col2: FR.body, off: .5 });
    ring(g, 12, 1.24, .9, .96, .34, .6, .3, '#c8662a', '#e28c44', { col2: '#b66228' });
    ring(g, 9, .95, .62, 1.42, -.35, .62, .24, '#bb6326', '#e07f36', { a0: PI - .9, a1: PI + .9, cv: -.5 });
  });

  // ── Queue en faucilles ──
  hips.add(tail); tail.position.set(0, .95, -1.12);
  add(tail, g => {
    // Deux éventails : grandes faucilles dressées, puis petites plumes retombantes
    const T = []; for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; T.push([u * .62, .1 + Math.abs(u) * .22, 3.5 - Math.abs(u) * .5, .33, 2 + Math.abs(u) * .15, 0]); } for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; T.push([u * .8, .55 + Math.abs(u) * .18, 2.7 - Math.abs(u) * .35, .29, 2.05, 1]); } for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; T.push([u * .85, .95, 1.9, .25, 1.75, 2]); }
    T.forEach(([z, x, l, w, c, k], i) => { g.at(z * .45, -k * .12, -k * .02, PI - z * .55); g.plume(l, w, c, [FR.teal, FR.tealD, '#0a6b60'][k], i % 2 ? FR.tealL : '#17a08b', { r: [x - .28, 0, z * .55], n: 12, th: .32, gloss: .6, sway: .03, shape: t => t < .15 ? .4 + t * 4 : t > .66 ? Math.pow((1 - t) / .34, .6) : 1 }); });
    g.home(); for (let i = -2; i < 3; i++) { g.at(i * .22, -.1, .1, PI + i * .3); g.plume(.9, .24, 1, '#ae5c26', '#e08a3e', { r: [.75, 0, -i * .16], n: 5 }); } g.home();
  });

  // ── Cou et tête ──
  hips.add(neck); neck.position.set(0, 1.12, .3);
  add(neck, g => {
    g.lathe([[.01, -.5], [.86, -.36], [.92, -.05], [.78, .45], [.68, .85], [.62, 1.15], [.01, 1.5]], FR.body, { top: FR.neckL, seg: 26 });
    ring(g, 15, .3, .82, .82, .28, .82, .22, '#c4702f', '#f0a252', { cv: -.35, col2: '#b46228' });
    ring(g, 14, .72, .7, .7, .22, .8, .21, '#d87a34', '#f4ad5c', { cv: -.3, off: .5, col2: '#c96a2b' });
    ring(g, 13, 1.02, .64, .64, .18, .7, .2, '#e08a40', '#f8b968', { cv: -.25, col2: '#d2742f' });
  });
  neck.add(head); head.position.set(0, 1.18, .1); head.scale.setScalar(1.13);
  add(head, g => {
    g.sph(1, FR.neck, { seg: 26, seg2: 20, s: [.83, .82, .84], p: [0, .28, 0], top: '#e58d44' });
    for (const s of [1, -1]) {
      g.sph(1, FR.red, { s: [.3, .4, .34], p: [s * .56, .02, .5], gloss: .35, top: FR.redL });                 // joues
      g.sph(1, FR.red, { s: [.1, .3, .22], p: [s * .8, -.08, .12], gloss: .3 });                                // oreillons
    }
    // Crête : passe devant le béret
    g.sph(1, FR.red, { s: [.2, .34, .3], p: [0, .82, .74], r: [.5, 0, 0], gloss: .4, top: FR.redL }).sph(1, FR.red, { s: [.19, .3, .26], p: [.08, 1.12, .62], r: [.1, 0, -.35], gloss: .4, top: FR.redL }).sph(1, FR.redL, { s: [.16, .24, .2], p: [.14, 1.34, .42], r: [0, 0, -.6], gloss: .4 });
    // Bec supérieur, légèrement crochu
    const B = []; for (let i = 0; i <= 8; i++) { const t = i / 8; B.push([0, .16 - t * t * .3 + Math.sin(t * PI) * .05, .62 + t * .82]); }
    g.tube(B, .3, .02, t => new THREE.Color(FR.beak).lerp(new THREE.Color(FR.beakL), Math.sin(t * PI) * .8), { seg: 14, gloss: .6, s: [1.12, 1, 1], rad: t => .33 * Math.pow(1 - t, .62) + .015 });
    for (const s of [1, -1]) g.sph(.035, '#8a4a08', { seg: 6, seg2: 5, p: [s * .17, .26, .98] });
  });
  head.add(jaw); jaw.position.set(0, .02, .66);
  add(jaw, g => { const B = []; for (let i = 0; i <= 6; i++) { const t = i / 6; B.push([0, -.02 - t * .04, t * .56]); } g.tube(B, .24, .02, '#dd8f10', { seg: 12, gloss: .5, s: [1.1, .62, 1], rad: t => .27 * Math.pow(1 - t, .6) + .015 }).sph(1, '#9c1526', { s: [.15, .05, .26], p: [0, .07, .22] }); });
  head.add(wat); wat.position.set(0, -.12, .74);
  add(wat, g => { for (const s of [1, -1]) g.sph(1, FR.redL, { seg: 14, s: [.21, .46, .17], p: [s * .2, -.42, .02], r: [0, 0, s * .1], gloss: .45, top: FR.red }); });
  // Pièce de 1 F pendue aux lunettes
  F.coin = G(); head.add(F.coin); F.coin.position.set(.72, .2, .82);
  add(F.coin, g => { g.cyl(.25, .25, .05, '#c9cdd6', { seg: 22, p: [.05, -.42, 0], r: [H2, 0, 0], gloss: 1 }).tor(.24, .025, '#eef1f6', { p: [.05, -.42, .025], gloss: 1, seg: 22, seg2: 5 }).box(.045, .22, .03, '#6d7280', { p: [.02, -.42, .035] }).box(.12, .04, .03, '#6d7280', { p: [.07, -.33, .035] }).box(.09, .04, .03, '#6d7280', { p: [.06, -.41, .035] }); for (let i = 0; i < 4; i++) g.tor(.03, .01, '#dfe3ea', { p: [.03, -.03 - i * .045, 0], r: [0, i % 2 * H2, 0], seg: 8, seg2: 4, gloss: 1 }); });
  // Yeux
  F.eyes = G(); head.add(F.eyes); F.pupils = [];
  add(F.eyes, g => { for (const s of [1, -1]) g.sph(1, '#ffffff', { seg: 16, seg2: 12, s: [.27, .31, .2], p: [s * .36, .4, .66], r: [0, s * .3, 0], emit: .12, gloss: .7 }); }, MAT);
  for (const s of [1, -1]) { const p = G(); p.position.set(s * .37, .39, .8); add(p, g => g.sph(1, '#4a2210', { seg: 14, seg2: 10, s: [.165, .19, .08], gloss: 1, top: '#7a3d1c' }).sph(1, '#0b0708', { seg: 12, seg2: 8, s: [.095, .115, .06], p: [0, 0, .04], gloss: 1 }).sph(.045, '#ffffff', { seg: 8, seg2: 6, p: [.06, .08, .085], emit: 1 }).sph(.022, '#ffffff', { seg: 6, seg2: 5, p: [-.05, -.06, .085], emit: .8 }), MAT); F.eyes.add(p); F.pupils.push(p); }
  F.lids = [1, -1].map(s => { const p = G(); p.position.set(s * .36, .4, .66); p.rotation.y = s * .3; add(p, g => g.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, H2), '#c4702f', { s: [.29, .33, .23], r: [0, 0, 0] })); head.add(p); return p; });
  F.brows = [1, -1].map(s => { const p = G(); p.position.set(s * .38, .82, .78); add(p, g => g.sph(1, '#4a1c0a', { seg: 10, seg2: 6, s: [.24, .06, .07], r: [0, s * .3, 0] })); head.add(p); return p; });
  // Lunettes
  F.glasses = G(); head.add(F.glasses);
  add(F.glasses, g => {
    for (const s of [1, -1]) {
      const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, k = .16, c = Math.cos(a), n = Math.sin(a), e = .52; const x = Math.sign(c) * Math.pow(Math.abs(c), e) * .33 * (1 + n * .1), y = Math.sign(n) * Math.pow(Math.abs(n), e) * .285; P.push([s * .39 + x, .41 + y, .9 - Math.abs(s * .39 + x) * Math.abs(s * .39 + x) * .22]); }
      g.tube(P, .062, .062, FR.black, { seg: 8, gloss: 1 }); g.box(.05, .09, .75, FR.black, { p: [s * .79, .52, .42], r: [0, s * .06, 0], gloss: .8 });
    }
    g.box(.16, .08, .07, FR.black, { p: [0, .5, .92], gloss: 1 });
  });


  // ── Couvre-chefs ──
  head.add(hat); hat.position.set(0, .86, -.16); hat.rotation.x = -.13;
  const cock = (g, x, y, z, ry, k = 1) => { g.at(x, y, z, ry, k); for (const [r, c, d] of [[.25, '#f4f6fb', 0], [.19, '#d92336', .03], [.11, '#f4f6fb', .06], [.055, '#2456a8', .09]]) g.cyl(r, r, .05, c, { seg: 20, p: [0, 0, d], r: [H2, 0, 0], gloss: .5 }); g.home(); };
  const beret = (g, c = FR.beret, l = FR.beretL) => { g.lathe([[.74, -.22], [.82, -.2], [.88, -.1], [1.1, -.02], [1.24, .14], [1.2, .34], [.98, .56], [.65, .72], [.3, .79], [.01, .8]], c, { top: l, seg: 34, r: [.08, 0, -.2], p: [.1, .02, -.12], gloss: .22 }).tube([[-.06, .78, -.12], [-.1, .92, -.14], [-.02, 1.02, -.16]], .075, .05, c, { seg: 8 }); g.tor(.8, .07, '#16356b', { p: [0, -.17, -.06], r: [H2 + .06, -.12, 0], seg: 28, seg2: 7 }); };
  F.beret = add(hat, g => { beret(g); cock(g, -.7, .3, .84, -.72, 1.12); });
  F.extras.night = add(hat, g => { g.lathe([[.82, -.1], [.8, .15], [.6, .6], [.35, .95], [.2, 1.1]], '#4b5fc9', { top: '#7d8ff0', seg: 22 }).tube([[0, 1.05, 0], [.25, 1.3, 0], [.62, 1.25, 0], [.92, .95, .05], [1.05, .6, .08]], .22, .08, '#7d8ff0').sph(.19, '#ffffff', { p: [1.07, .48, .08] }).tor(.82, .13, '#ffffff', { p: [0, -.08, 0], r: [H2, 0, 0] }); }); F.extras.night.visible = false;

  // ── Ailes en deux segments ──
  F.wings = [1, -1].map(s => {
    const side = G(), up = G(), lo = G(); side.scale.x = s; hips.add(side); side.position.set(s * .98, 1.12, .06); side.add(up); up.add(lo); lo.position.set(.06, -.72, -.1);
    add(up, g => { g.sph(1, '#a3551f', { s: [.3, .68, .56], p: [.05, -.36, -.04], top: '#c4702f' }); for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) g.plume(.56, .2, .35, r % 2 ? '#ae5c26' : '#bb682e', '#dc8440', { p: [.24 + r * .02, -.02 - r * .24, i * .3 - .04], r: [PI - .1 + i * -.12, 0, .16], n: 5, th: .3 }); });
    add(lo, g => { g.sph(1, '#994d1a', { s: [.2, .48, .42], p: [0, -.26, -.06] }); for (let i = 0; i < 6; i++) g.plume(1.05 - Math.abs(i - 2) * .06 + i * .05, .17, .3, i % 2 ? '#834018' : '#9a5120', '#cf7534', { p: [.12 - i * .025, -.05 - i * .015, .3 - i * .13], r: [PI + .12 + i * .13, 0, .1], n: 6, th: .24 }); for (let i = 0; i < 4; i++) g.plume(.6, .16, .3, '#ae5c26', '#e08a3e', { p: [.2, .02, .24 - i * .16], r: [PI + .1 + i * .1, 0, .16], n: 5 }); });
    return { side, up, lo };
  });
  const hand = G(); F.wings[1].lo.add(hand); hand.position.set(.05, -.95, .05); F.hand = hand;

  // ── Pattes ──
  F.legs = [1, -1].map(s => {
    const th = G(), sh = G(), ft = G(); root.add(th); th.add(sh); sh.position.y = -.62; sh.add(ft); ft.position.y = -.72;
    add(th, g => { g.limb(.62, .46, .2, '#8b4619', { bulge: .1 }); for (let i = 0; i < 9; i++) { g.at(0, 0, 0, i / 9 * TAU); g.plume(.42, .15, -.2, '#934a1e', '#b8602a', { p: [0, -.36, .27], r: [PI + .2, 0, 0], n: 4 }); } g.home(); });
    add(sh, g => { g.limb(.72, .14, .12, FR.leg, { bulge: 0, gloss: .4, top: '#ffc04a' }); for (let i = 1; i < 5; i++) g.tor(.13, .022, '#c97d0c', { p: [0, -i * .14, 0], r: [H2, 0, 0], seg: 12, seg2: 5 }); });
    add(ft, g => { for (const a of [-.55, 0, .55, PI]) { const l = a === PI ? .3 : .58; g.at(0, 0, 0, a); g.limb(l, .12, .085, FR.leg, { p: [0, -.02, .02], r: [-H2 + .06, 0, 0], bulge: .05, gloss: .4 }).cone(.06, .18, '#6b3f0c', { p: [0, -.06, l + .13], r: [H2 + .25, 0, 0], seg: 7 }); } g.home().sph(.15, FR.leg, { gloss: .4 }); });
    return { th, sh, ft, s };
  });
  root.traverse(o => { if (o.isMesh) o.userData.skin = 1; });
  return F;
}
/* ══════════ Francis vivant ══════════
   Il garde le code, suit des yeux chaque œuf, vérifie les propositions case par case
   et réagit au résultat. Trois couches se superposent :
   l'humeur (fond), le regard (où il se passe quelque chose), les gestes (ponctuels). */
const Francis = {
  home: [0, 0, 0], yaw: 0, scale: 1, mood: 'calm', act: null, actT: 0, actD: 1, arg: null, idleT: 0, awayT: 0, nextAct: 5, sleepy: 0, side: 1, eye: null, eyeT: 0, glance: [0, 0], glanceT: 0, blinkT: 2, blink: 0, tearT: 0, idle: true, hidden: 0, _s: {},
  P: ['y', 'sq', 'lean', 'roll', 'twist', 'nk', 'nkr', 'nky', 'hd', 'hdy', 'hdr', 'jaw', 'wl', 'wr', 'wlx', 'wrx', 'el', 'er', 'bl', 'br', 'tail', 'tailr', 'lid', 'brow', 'cr', 'wat', 'dx', 'pup'],
  D: { cock: 2.3, peck: 1.5, stretch: 2, scratch: 1.6, sneeze: 1.9, cheer: 1.7, scare: 1.5, laugh: 1.6, nod: 1.15, no: 1.35, shrug: 1.5, peek: 2.6, toss: 1.1, clap: 1.7, wave: 2, yawn: 2.2, preen: 2.2, facepalm: 1.7, rub: 1.8, wink: 1.2, tap: 1.4 },
  init() {
    this.F = buildFrancis(); this.S = {}; for (const k of this.P) this.S[k] = new Spring(0, 190, 15);
    this.S.wat = new Spring(0, 90, 5); this.S.sq = new Spring(0, 260, 13); this.S.y = new Spring(0, 200, 13); this.S.dx = new Spring(0, 60, 12); this.S.lid.k = 420; this.S.lid.d = 38; this.cap = new Spring(0, 150, 13);
    this.S.tail = new Spring(0, 120, 9); scene.add(this.F.root);
  },
  /** Lance un geste. L'argument sert à « peek » (quel béret) et « toss ». */
  play(n, d, arg) { this.act = n; this.actT = 0; this.actD = d || this.D[n] || 1; this.arg = arg; this.fired = 0; this.idleT = 0; },
  /** Le joueur vient de toucher à quelque chose : Francis se réveille et regarde. */
  wake() { const s = this.sleepy > .5; this.awayT = 0; this.idleT = 0; if (s) { this.sleepy = 0; this.play('scare', 1.1); this.S.y.kick(5); } if (['peek', 'yawn', 'preen', 'scratch', 'stretch', 'sneeze'].includes(this.act)) this.act = null; return s; },
  /** Regarde un point du monde pendant t secondes */
  lookAt(p, t = 1.2) { this.eye = p; this.eyeT = t; },
  /** Petite impulsion physique, jamais deux fois pareille */
  bump(k = 1) { const S = this.S; this.side = -this.side; S.sq.kick(-2.6 * k); S.nk.kick(rnd(1.2, 2.6) * k); S.hdr.kick(rnd(1.2, 2.6) * k * this.side); S.wat.kick(rnd(4, 7) * k * this.side); S.tail.kick(rnd(2, 5) * k); S.brow.kick(2.5 * k); },
  setMood(m) { if (this.mood === m) return; this.mood = m; this.moodT = 0; this.idleT = 0; },
  get asleep() { return this.sleepy > .6; },
  spot(n) { const F = this.F, o = { beak: F.jaw, hand: F.hand, head: F.head, eyeL: F.pupils[0], eyeR: F.pupils[1] }[n]; o.updateWorldMatrix(true, false); return new THREE.Vector3(0, n === 'head' ? .4 : 0, n === 'beak' ? .5 : 0).applyMatrix4(o.matrixWorld); },
  update(dt, t) {
    const F = this.F, S = this.S, T = this._s, sn = Math.sin, m = this.mood; for (const k of this.P) T[k] = 0; T.wl = T.wr = .1; T.el = T.er = .12;
    this.idleT += dt; this.awayT += dt; this.moodT = (this.moodT || 0) + dt; const idle = this.idleT, br = sn(t * 2.1);
    // ── Fond : respiration, queue, clignement ──
    T.sq = br * .014; T.nk = br * .03; T.wl += br * .035; T.wr += br * .035; T.tail = .1 + sn(t * 1.3) * .07; T.tailr = sn(t * .9) * .12; T.roll = sn(t * .8) * .025;
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = m === 'panic' ? rnd(.6, 1.6) : rnd(1.6, 4.5); this.blink = Math.random() < .2 ? .34 : .13; } this.blink -= dt; if (this.blink > .21 || this.blink > 0 && this.blink < .13) T.lid = 1;
    // ── Regard : la cible du moment, sinon il flâne ──
    this.eyeT -= dt; let yw, pt;
    if (this.eye && this.eyeT > 0) { const h = this.spot('head'), dx = this.eye.x - h.x, dy = this.eye.y - h.y, dz = Math.max(1, this.eye.z - h.z); yw = clamp(Math.atan2(dx, dz) - this.yaw, -1, 1); pt = clamp(Math.atan2(-dy, Math.hypot(dx, dz)) * .7, -.4, .6); }
    else { this.glanceT -= dt; if (this.glanceT < 0) { this.glanceT = rnd(1.1, 3.4); this.glance = Math.random() < .4 ? [rnd(-.3, .3), rnd(.35, .6)] : [rnd(-.65, .65), rnd(-.12, .2)]; } yw = this.glance[0]; pt = this.glance[1]; }
    T.nky = yw * .4; T.hdy = yw * .55; T.nk += pt * .28; T.hd = pt * .62; T.hdr = -yw * .1; T.lean = Math.max(0, pt) * .14;
    // ── Sommeil si le joueur s'absente ──
    const sleep = m === 'calm' && this.idle && this.awayT > 26 && !this.act; this.sleepy = damp(this.sleepy, sleep ? 1 : 0, sleep ? 1.2 : 7, dt);
    // ── Humeurs ──
    if (m === 'ready') { const q = sn(t * 6); T.sq += q * .02; T.brow = .45; T.jaw = .06; T.wl = T.wr = .34 + q * .06; T.tail = .35; T.nk -= .06; }
    if (m === 'worried') { const q = sn(t * 27) * .018; T.brow = -.42; T.roll += q; T.wr = .16; T.wrx = -1.3; T.br = 1.6 + sn(t * 13) * .06; T.er = -.55; T.jaw = .1 + Math.max(0, sn(t * 13)) * .1; T.cr = .08; T.wl = .05; T.tail = -.12; }
    if (m === 'panic') { const q = sn(t * 38) * .035; T.brow = -.75; T.roll += q; T.hdr += q * 1.6; T.wl = .42 - q; T.wr = .42 + q; T.wlx = T.wrx = -1.35; T.bl = T.br = 1.6; T.el = T.er = -.3; T.jaw = .24 + sn(t * 31) * .06; T.cr = .2; T.tail = -.45; T.lid = Math.min(T.lid, 1) * .9 - .12; T.pup = -.3; }
    if (m === 'check') { const u = Math.min(1, this.moodT * 5); T.lean = .3 * u; T.wr = lerp(.1, .14, u); T.wrx = -1.12 * u; T.br = 1.6 * u; T.er = lerp(.12, -.42, u); T.wl = .16; T.brow = -.12 + sn(t * 5) * .1; T.tail = .45 * u; T.sq -= .02; T.lid = Math.max(T.lid, .16); T.nk += .1 * u; }
    if (m === 'joy') { const b = t * 8.6, s = sn(b); T.roll = s * .15; T.y = Math.abs(s) * .5; T.twist = sn(b * .5) * .32; T.nkr = -s * .2; T.wl = .6 + Math.max(0, s) * 1.6; T.wr = .6 + Math.max(0, -s) * 1.6; T.jaw = .34; T.brow = .5; T.tail = .35 + s * .15; T.hd = -.12; T.nk = -.08; T.sq += -Math.abs(Math.cos(b)) * .05; T.dx = sn(b * .25) * .7; }
    if (m === 'sad') { const q = sn(t * 1.5); T.nk = .42 + q * .03; T.hd = .3; T.nky = sn(t * .7) * .12; T.hdy = sn(t * 1.9) * .16; T.brow = -.8; T.wl = T.wr = 0; T.wlx = T.wrx = -.12; T.tail = -.75; T.cr = .26; T.lid = Math.max(T.lid, .42); T.sq = Math.max(0, sn(t * 5.5)) * -.025; T.jaw = Math.max(0, sn(t * 5.5)) * .08; }
    if (this.sleepy > .05) { const k = this.sleepy, q = sn(t * 1.1); T.cr = lerp(T.cr, .4, k); T.nk = lerp(T.nk, .42 + q * .06, k); T.hd = lerp(T.hd, .3, k); T.lid = Math.max(T.lid, k); T.sq = q * .035; T.jaw = Math.max(0, q) * .16 * k; T.nky = .22 * k; T.hdy = 0; T.lean = .1 * k; }
    // ── Petites manies quand il attend ──
    if (this.idle && !this.act && !sleep && this.eyeT <= 0 && idle > this.nextAct && (m === 'calm' || m === 'worried' || m === 'ready')) { this.nextAct = rnd(4.5, 8); if (m === 'calm') { if (this.awayT > 19) this.play('yawn'); else this.play(pick(['peek', 'peek', 'scratch', 'preen', 'stretch', 'sneeze', 'peck', 'rub', 'laugh', 'tap'])); } else if (m === 'worried') this.play(pick(['peek', 'rub', 'tap', 'no'])); else this.play(pick(['nod', 'tap', 'clap'])); }
    // ── Gestes ──
    if (this.act) {
      const a = this.actT += dt, p = a / this.actD, on = smooth(0, .14, p) * smooth(1, .84, p), at = (q, f) => { if (p >= q && !(this.fired & 1)) { this.fired |= 1; f && f(); } };
      if (p >= 1) { this.act = null; this.idleT = 0; } else switch (this.act) {
        case 'cock': { const u = smooth(0, .16, p), v = smooth(.18, .3, p) * smooth(1, .86, p); at(.2, this.onCrow); T.cr = .25 * u * (1 - v); T.sq = -.07 * u * (1 - v) + .1 * v; T.nk = lerp(.35 * u, -.4, v); T.hd = lerp(.2 * u, -.55, v); T.jaw = v * (.75 + sn(a * 38) * .06); T.wl = T.wr = lerp(.1, 1.75 + sn(a * 30) * .08, v); T.wlx = T.wrx = -.2; T.el = T.er = .1; T.tail = v * .4; T.lid = v; T.brow = .4; T.lean = -.14 * v; T.nky = T.hdy = 0; T.wat = sn(a * 24) * .4 * v; break; }
        case 'peck': { const q = Math.max(0, sn(p * PI * 5)); T.lean = (.3 + q * .22) * on; T.nk = (.45 + q * .4) * on; T.hd = .35 * on; T.tail = .6 * on; T.wl = T.wr = .1 + .3 * on; T.jaw = q * .3; T.nky *= .4; break; }
        case 'stretch': T.wl = T.wr = .1 + 2 * on; T.wlx = T.wrx = .4 * on; T.sq += .08 * on; T.nk = -.28 * on; T.hd = -.28 * on; T.lid = on; T.jaw = .5 * on; T.tail = .5 * on; break;
        case 'yawn': T.nk = -.3 * on; T.hd = -.3 * on; T.lid = on; T.jaw = .85 * on; T.wr = .1 + .08 * on; T.wrx = -1.38 * on; T.br = 1.55 * on; T.er = .12 - .65 * on; T.sq += .06 * on; T.brow = .5 * on; T.hdr = sn(a * 9) * .04 * on; break;
        case 'scratch': T.roll = -.16 * on; T.nkr = -.4 * on; T.hdr = -.35 * on; T.wr = .1 + 1.75 * on; T.wrx = -.75 * on; T.er = .12 + (1.75 + sn(a * 34) * .22) * on; T.lid = on * .75; T.jaw = .12 * on; T.nky = .2 * on; break;
        case 'preen': { const s = this.side; T.nky = .95 * s * on; T.hdy = .75 * s * on; T.nk = .35 * on; T.hd = (.35 + sn(a * 15) * .14) * on; T[s > 0 ? 'wl' : 'wr'] = .1 + .75 * on; T[s > 0 ? 'wlx' : 'wrx'] = -.5 * on; T.lid = Math.max(T.lid, .5 * on); T.jaw = Math.max(0, sn(a * 15)) * .16 * on; break; }
        case 'sneeze': if (p < .55) { const u = smooth(0, .5, p); T.nk = -.42 * u; T.hd = -.36 * u; T.lid = u; T.jaw = .35 * u + sn(a * 20) * .06; T.sq += .06 * u; T.brow = .5 * u; T.nky = T.hdy = 0; } else { at(.55, () => { S.sq.kick(-6); S.nk.kick(13); S.hd.kick(9); this.onSneeze && this.onSneeze(); }); T.nk = .45 * on; T.hd = .25 * on; T.lid = on; T.lean = .2 * on; } break;
        case 'cheer': { const q = Math.abs(sn(p * PI * 3)); T.y += q * 1.05; T.wl = T.wr = .1 + 2.2 * on + sn(a * 25) * .15; T.nk = -.18 * on; T.hd = -.18 * on; T.jaw = .55 * on; T.brow = .5; T.tail = .5 * on; T.cr = (1 - q) * .12; T.nky *= .3; T.hdy *= .3; break; }
        case 'scare': { const u = smooth(0, .08, p) * smooth(1, .7, p); at(.03, () => { S.y.kick(5); S.wat.kick(14); }); T.y += Math.max(0, sn(smooth(0, .4, p) * PI)) * .9; T.wl = T.wr = .1 + 1.9 * u + sn(a * 40) * .08 * u; T.jaw = .85 * u; T.brow = -.5 + 1.2 * u; T.lid = -.2; T.pup = -.42 * u; T.sq += .1 * u; T.nk = -.2 * u; T.hd = T.hd * .5; T.hdr = sn(a * 40) * .07 * u; T.lean = -.12 * u; break; }
        case 'laugh': { const q = sn(a * 22) * on; T.sq += q * .035; T.nk = -.2 * on; T.hd = -.2 * on + q * .07; T.jaw = .5 * on + q * .14; T.lid = on * .9; T.wr = T.wl = .1 + .06 * on; T.wrx = T.wlx = -.5 * on; T.br = T.bl = (.95 + q * .1) * on; T.er = T.el = .12 - .75 * on; T.brow = .5; T.roll += q * .03; break; }
        case 'nod': { const q = sn(p * PI * 5); T.nk = (.06 + q * .2) * on; T.hd = (.08 + q * .34) * on; T.brow = .5 * on; T.jaw = Math.max(0, -q) * .22 * on; T.nky *= .35; T.hdy *= .35; T.wl = T.wr = .1 + .3 * on; T.tail = .4 * on; T.lid = Math.max(T.lid, .3 * on); break; }
        case 'no': { const q = sn(p * PI * 6); T.nky = q * .3 * on; T.hdy = q * .5 * on; T.brow = -.45 * on; T.lid = Math.max(T.lid, .45 * on); T.nk = .1 * on; T.hd = .16 * on; T.wat = -q * .7 * on; T.hdr = 0; break; }
        case 'shrug': T.wl = T.wr = .1 + .8 * on; T.wlx = T.wrx = -.35 * on; T.el = T.er = .12 + 1.15 * on; T.hdr = .26 * this.side * on; T.nkr = .1 * this.side * on; T.brow = .55 * on; T.jaw = .14 * on; T.sq += .03 * on; T.hd = -.05; T.nky *= .3; T.hdy *= .3; T.lid = Math.max(T.lid, .3 * on); break;
        case 'peek': { // il soulève un béret… et ricane
          const q = this.arg || 0, l = smooth(.05, .3, p) * smooth(.98, .8, p), g = smooth(.45, .55, p) * smooth(.95, .85, p); if (this.onPeek) this.onPeek(q, smooth(.16, .34, p) * smooth(.9, .72, p)); T.lean = .3 * l; T.nk = .42 * l; T.hd = .5 * l + sn(a * 24) * .05 * g; T.nky = clamp(q * .3, -.5, .5) * l; T.hdy = clamp(q * .4, -.6, .6) * l; T.tail = .55 * l; T.jaw = g * (.24 + sn(a * 24) * .12); T.lid = g * .55; T.brow = .5 * l; T.sq += sn(a * 24) * .02 * g; const w = q >= 0 ? 'l' : 'r'; T['w' + w] = .1 + .25 * l; T['w' + w + 'x'] = -1.1 * l; T['e' + w] = .12 - .1 * l; T['b' + w] = .25 * l; break; }
        case 'toss': { const u = smooth(0, .34, p) * smooth(.52, .4, p), v = smooth(.4, .52, p) * smooth(1, .75, p); at(.44, this.onToss); T.wr = .1 + 1.5 * u + .85 * v; T.wrx = 1.1 * u - 1.75 * v; T.er = .5 * u; T.twist = .3 * u - .25 * v; T.lean = -.12 * u + .26 * v; T.jaw = .3 * v; T.brow = .5; T.lid = this.F && v > .1 ? .15 : 0; break; }
        case 'clap': { const q = sn(a * 17) * .5 + .5; T.wl = T.wr = lerp(.1, .12 + q * .34, on); T.wlx = T.wrx = -.95 * on; T.bl = T.br = .95 * on; T.el = T.er = lerp(.12, -.5 + q * .3, on); T.sq += q * .03 * on; T.jaw = .3 * on; T.brow = .5 * on; T.nk = -.1 * on; T.y += Math.abs(sn(a * 8.5)) * .16 * on; break; }
        case 'wave': T.wr = .1 + (2.3 + sn(a * 13) * .3) * on; T.wrx = -.3 * on; T.er = .12 + (.3 + sn(a * 13) * .25) * on; T.hdr = .16 * on; T.jaw = (.28 + sn(a * 10) * .12) * on; T.brow = .5 * on; T.nk = -.1 * on; T.nky = T.hdy = 0; T.hd = 0; break;
        case 'facepalm': T.wr = .1 + .2 * on; T.wrx = -1.75 * on; T.br = 1.25 * on; T.er = .12 - .7 * on; T.hd = .3 * on; T.nk = .3 * on; T.lid = on; T.hdy = sn(a * 7) * .14 * on; T.nky = 0; T.brow = -.5 * on; T.tail = -.3 * on; T.sq -= .03 * on; break;
        case 'rub': { const q = sn(a * 15) * .14; T.wl = lerp(.1, .12 + q, on); T.wr = lerp(.1, .12 - q, on); T.wlx = (-.75 + q) * on; T.wrx = (-.75 - q) * on; T.bl = T.br = .9 * on; T.el = T.er = lerp(.12, -.72, on); T.brow = .3 * on; T.jaw = .1 * on; T.lid = Math.max(T.lid, .3 * on); T.lean += .1 * on; break; }
        case 'tap': { const q = Math.max(0, sn(a * 15)); T.wr = .1 + .12 * on; T.wrx = (-.55 - q * .12) * on; T.br = (.8 + q * .3) * on; T.er = .12 - .3 * on; T.hdr = .14 * on; T.lid = Math.max(T.lid, .34 * on); T.brow = .2; break; }
        case 'wink': T.lid = 0; this.winkK = on; T.jaw = .2 * on; T.hdr = -.22 * on; T.brow = .4 * on; T.wr = .1 + 1.2 * on; T.wrx = -.9 * on; T.er = .5 * on; T.nky = T.hdy = 0; break;
      }
      if (this.act !== 'wink') this.winkK = 0;
    } else this.winkK = 0;
    if (this.lastAct === 'peek' && this.act !== 'peek' && this.onPeek) this.onPeek(0, 0); this.lastAct = this.act;
    if (calm) { T.y *= .2; T.roll *= .4; T.dx = 0; }
    // ── Ressorts → articulations ──
    for (const k of this.P) { S[k].t = T[k]; S[k].step(dt); } const v = k => S[k].v, [hx0, hy0, hz0] = this.home;
    const cr = clamp(v('cr'), 0, .95), jc = this.room || .6, jump = jc * (1 - Math.exp(-Math.max(0, v('y')) / jc)); F.root.position.set(hx0 + v('dx'), hy0 + jump - this.hidden * 6.2 * this.scale, hz0); F.root.rotation.y = this.yaw + v('twist'); F.root.visible = this.hidden < .98;
    const sq = clamp(v('sq'), -.3, .3); F.root.scale.set(this.scale * (1 - sq * .55), this.scale * (1 + sq), this.scale * (1 - sq * .55));
    F.hips.position.y = 1.55 - cr; F.hips.position.z = -cr * .12; F.hips.rotation.set(v('lean') + cr * .12, 0, v('roll'));
    F.neck.rotation.set(v('nk') - v('lean') * .35, v('nky'), v('nkr')); F.head.rotation.set(v('hd') - v('nk') * .45, v('hdy'), v('hdr')); F.jaw.rotation.x = Math.max(0, v('jaw')); F.wat.rotation.set(-v('nk') * .5 - v('hd') * .5, 0, v('wat') * .5 - v('hdr') * .7); F.coin.rotation.set(-v('nk') * .4, 0, v('wat') * .8 - v('hdr'));
    F.tail.rotation.set(-v('tail'), v('tailr'), 0); const W = (g, r, x, e, b) => { b = Math.max(0, b); g.up.rotation.set(x, 0, Math.max(-.08, r)); g.lo.rotation.set(x * .15 - b, b * .78, e); }; W(F.wings[0], v('wl'), v('wlx'), v('el'), v('bl')); W(F.wings[1], v('wr'), v('wrx'), v('er'), v('br'));
    const lid = clamp(v('lid'), -.2, 1); F.lids.forEach((l, i) => l.rotation.x = lerp(-1.35, .85, Math.max(0, lid, i ? 0 : this.winkK || 0))); F.brows.forEach((b, i) => { b.position.y = .84 + v('brow') * .12; b.rotation.z = (i ? -1 : 1) * v('brow') * .5; }); F.pupils.forEach((p, i) => { p.position.x = (i ? -1 : 1) * .37 + clamp(v('hdy'), -.8, .8) * .13; p.position.y = .39 - clamp(v('hd'), -.5, .5) * .2; p.scale.setScalar(1 + v('pup')); });
    // Jambes : cinématique inverse, les pieds restent plantés
    F.legs.forEach(L => {
      const s = L.s, l1 = .62, l2 = .72, hx = s * .46, hy = 1.42 - cr, hz = F.hips.position.z, ax = s * .5, ay = .14 + (jump > .15 ? .1 : 0), az = .12, dx = ax - hx, dy = ay - hy, dz = az - hz, d = clamp(Math.hypot(dx, dy, dz), .25, l1 + l2 - .01), rx = Math.atan2(-dz, -dy), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), B = Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
      L.th.position.set(hx, hy, hz); L.th.rotation.set(rx + A, 0, Math.asin(clamp(dx / d, -1, 1))); L.sh.rotation.x = -(A + B); L.ft.rotation.x = B - rx + (jump > .15 ? .5 : 0);
    });
    // Bonnet de nuit à la place du béret
    this.cap.t = this.sleepy > .6 ? 1 : 0; const c = Math.max(0, this.cap.step(dt)); F.extras.night.visible = c > .03; F.extras.night.scale.setScalar(Math.max(.001, c)); F.beret.visible = c < .5;
    // Larmes, sueur, ronflements
    if (m === 'sad' && this.hidden < .1) { this.tearT -= dt; if (this.tearT < 0) { this.tearT = .16; const e = this.spot(Math.random() < .5 ? 'eyeL' : 'eyeR'); Parts.emit(e.x, e.y - .2, e.z + .15, rnd(-.5, .5), rnd(.2, 1), rnd(.3, .8), .9, .26, '#7cc8ff', .9, 9, 0, 1, 1); } }
    if ((m === 'panic' || m === 'worried') && Math.random() < dt * (m === 'panic' ? 7 : 2)) { const h = this.spot('head'), s = Math.random() < .5 ? -1 : 1; Parts.emit(h.x + s * .8, h.y + rnd(.2, .7), h.z + .5, s * rnd(1, 2.4), rnd(1.5, 3), rnd(0, .6), .6, .2, '#a9dcff', .9, 11, 0, 1, 1); }
  }
};
