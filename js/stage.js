/* ══════════════════════════════════════════════════════════════
   MASTERMIND 3D — mise en scène : relie les règles (game.js) au plateau,
   à la caméra et à Francis. C'est ici que se décide quand il réagit.
   Sans WebGL, un plateau à plat prend le relais.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const Bubble = {
  t: 0, w: 0, h: 0,
  show(txt, d = 2.2) { const e = this.e || (this.e = el('bubble')); e.textContent = txt.replace(/ ([?!:…])/g, '\u00a0$1'); e.className = ''; if (Stage.gl) { const h = Francis.home, a = toScreen(h[0], h[1] + 4, h[2])[0], u = toScreen(h[0] + 1, h[1] + 4, h[2])[0] - a; e.style.maxWidth = clamp(Gfx.w - 14 - a - u * 1.3, 92, 158) + 'px'; this.left = false; const f = document.querySelector('.franc').getBoundingClientRect(), l = document.querySelector('.lives').getBoundingClientRect(); this.chips = document.body.dataset.screen !== 'menu' && f.width ? [l.right, f.left, f.bottom] : null; } void e.offsetWidth; e.className = 'show'; this.w = e.offsetWidth; this.h = e.offsetHeight; this.t = d; this.zz = false; this.move(); },
  hide() { if (this.e && this.t > 0) { this.t = 0; this.e.className = 'bye'; } },
  move() { if (!Stage.gl) { this.e.style.translate = `${innerWidth / 2 + 48}px 92px`; return; } const p = Francis.spot('head'), R = toScreen(p.x + 1.15, p.y - .1, p.z), a = R[0] + 8, b = toScreen(p.x - 1.15, p.y - .1, p.z)[0] - 8 - this.w, W = Gfx.w - this.w - 5, u = (a - b - this.w) / 6;
    /* à droite de Francis ; à gauche s'il se penche tant que la bulle mordrait sur son visage */
    if (!this.left && a - W > u && 5 - b < a - W) this.left = true; else if (this.left && 5 - b > u && a - W < 5 - b) this.left = false;
    this.e.dataset.side = this.left ? 'l' : 'r'; const x = clamp(this.left ? b : a, 5, W), C = this.chips, top = C && (x < C[0] + 4 || x + this.w > C[1] - 4) ? C[2] + 6 : 8, y = R[1] - this.h * .7;
    this.e.dataset.low = y < top - this.h * .3 ? 1 : 0; this.e.style.translate = `${x}px ${clamp(y, top, Gfx.h - this.h)}px`; },
  update(dt) { if (this.t <= 0) return; this.t -= dt; if (this.t <= 0) { this.e.className = 'bye'; return; } this.move(); }
};

const Stage = {
  gl: false, imgs: [], t: 0, n: 0, lastSay: {},
  init() {
    try {
      if (Gfx.init(el('gc'), el('stage'))) {
        Parts.init(); Francis.init(); World.init(); this.plumes = new Feathers(36); Table.init(); this.imgs = COLORS.map((_, c) => eggThumb(c)); this.gl = true;
        Francis.onCrow = () => { const p = Francis.spot('beak'); Parts.stars(p.x, p.y, p.z + .4, 12); Gfx.shake = Math.max(Gfx.shake, .25); };
        Francis.onSneeze = () => { const p = Francis.spot('beak'); this.plumes.burst(p, 5, 3); Parts.burst(p.x, p.y, p.z + .4, 14, { c: ['#ffffff', '#cfe8ff'], v: 4, l: .6, s: .16, g: 3, o: .7 }); this.say('sneeze', 1); };
        Francis.onPeek = (x, k) => { Table.peek(Math.round(x + (Table.n - 1) / 2), k); if (k > .95 && !this.peeked) { this.peeked = true; if (Math.random() < .6) this.say('peek', 1.6); } if (!k) this.peeked = false; };
        Table.onLand = i => { const p = Table.slotPos(i); Francis.bump(.55); Parts.burst(p.x, p.y, p.z + .2, 5, { c: ['#fff3d0', '#ffd98a'], v: 2, l: .35, s: .13, add: 1, k: 2, g: 3 }); };
        Table.onPop = () => { Francis.bump(.8); };
      }
    } catch (e) { console.warn('3D indisponible', e); this.gl = false; }
    if (!this.gl) { el('flat').hidden = false; document.body.classList.add('flat', 'ready'); this.mood('pilote'); return; }
    Gfx.onResize = () => this.frame(true); this.rest(true); this.frame(true);
    el('stage').addEventListener('pointerdown', e => this.poke(e.clientX, e.clientY));
    this.last = performance.now(); const loop = now => { requestAnimationFrame(loop); if (document.hidden || this.manual) { this.last = now; return; } const ms = now - this.last; if (ms < 12) return; this.last = now; if (this.n > 60) Gfx.adapt(ms); this.step(clamp(ms / 1e3, .001, .05)); Gfx.render(); if (++this.n === 2) document.body.classList.add('ready'); }; requestAnimationFrame(loop);
  },
  step(dt) {
    const t = this.t += dt; U.uTime.value = t; Gfx.flash = damp(Gfx.flash, 0, 5, dt); Francis.update(dt, t); Table.update(dt, t); World.update(dt, t); this.plumes.update(dt); Parts.update(dt); Cam.update(dt, t); this.hot(); Bubble.update(dt);
    if (Francis.asleep) { if (!this.slept || t - this.slept > 3.4) { this.slept = t; Bubble.show(t_('sleep'), 2.6); } } else this.slept = 0;
    if (this.party > 0) { this.party -= dt; this.pT = (this.pT || 0) - dt; if (this.pT < 0) { this.pT = .5; const [x, y, z] = Francis.home; Parts.confetti(x + rnd(-3.5, 3.5), y + 5.5, z + 2, 16); } }
  },
  /** Zone libre entre les éléments de l'interface → cadrage de la caméra */
  frame(snap) {
    if (!this.gl) return; const s = document.body.dataset.screen, W = Gfx.w, H = Gfx.h, side = matchMedia('(orientation:landscape) and (max-height:520px)').matches; let r, v = 'menu';
    if (s === 'menu') { const q = document.querySelector('.screen:not(.hidden)'); if (!q || !q.children.length || q.id === 'screenGame') return; const a = q.children[0], b = q.querySelector('[data-card]'); r = { l: 8, r: W - 8, t: a.offsetTop + a.offsetHeight + 4, b: b.offsetTop - 4 }; if (side) { r.r = b.offsetLeft - 8; r.b = H - 6; } }
    else {
      const top = el('hudBar').offsetTop + el('hudBar').offsetHeight + 6; v = s; r = { l: 6, r: W - 6, t: top, b: el('desk').offsetTop - 8 }; if (side) { r.r = el('desk').offsetLeft - 8; r.b = H - 8; } if (s === 'end') { if (!side) r.b = el('modalBox').offsetTop - 10; }
      else { const w = Math.min(r.r - r.l, 900), wc = Table.W + 1.24, L = clamp(((r.b - r.t) / w * wc - 3.9) / .906 - 3.9, 5.2, 8.4); if (Math.abs(L - Table.Ls) > .3) { Table.build(G ? G.slots : Table.n, Table.max, L); Table.target(true); } }
    }
    Cam.fit(v, r, snap);
  },
  /** Les boutons transparents suivent les cases 3D de la rangée en cours */
  hot() { const b = el('slots').children; if (document.body.dataset.screen !== 'game' || !b.length) return; const y = YA; for (let i = 0; i < b.length; i++) { const p = Table.world(Table.slotX(i), y, .3), s = toScreen(p.x, p.y, p.z), q = Table.world(Table.slotX(i) + SP / 2, y, .3), k = (toScreen(q.x, q.y, q.z)[0] - s[0]) * 2, h = k * 1.2, m = `translate(${(s[0] - k / 2).toFixed(1)}px,${(s[1] - h / 2).toFixed(1)}px)`; if (b[i]._m !== m) { b[i]._m = m; b[i].style.transform = m; b[i].style.width = k.toFixed(1) + 'px'; b[i].style.height = h.toFixed(1) + 'px'; } } },
  say(k, d, n) { const L = I18N[lang].say[k]; let i = Math.random() * L.length | 0; if (L.length > 1 && i === this.lastSay[k]) i = (i + 1) % L.length; this.lastSay[k] = i; Bubble.show(L[i].replace('%N', n), d); },
  eggImg(c) { return this.gl ? `<img src="${this.imgs[c]}" alt="" draggable="false">` : `<span class="fegg" style="background-color:${COLORS[c]}"></span>`; },

  /* ── Menus ── */
  rest(first) { Bubble.hide(); this.party = 0; if (!this.gl) { this.mood('pilote'); return; } Table.start({ slots: Table.n, maxTries: Table.max, guesses: [], current: new Array(Table.n).fill(null), selIndex: 0 }, true); Table.live = false; Francis.setMood('calm'); Francis.awayT = 0; Francis.act = null; Francis.idle = true; if (first) Francis.yaw = .3; Francis.play('wave'); },
  refuse() { if (!this.gl) { this.mood('triste', 'shake'); return; } Francis.wake(); Francis.play('no'); },
  /** Un doigt sur Francis : il réagit, jamais deux fois de suite pareil */
  poke(x, y) {
    if (!this.gl) return; const p = Francis.spot('head'), a = toScreen(p.x, p.y + 1.2, p.z), b = toScreen(p.x, Francis.home[1] + 1.6, p.z), h = b[1] - a[1]; if (Math.abs(x - a[0]) > h * .42 || y < a[1] - 10 || y > b[1]) return;
    if (Francis.wake()) { this.say('wake', 1.5); return; } if (document.body.dataset.screen === 'end' || Table.seq) { Francis.bump(1.4); return; }
    Francis.bump(1.8); this.pk = ((this.pk || 0) + 1 + (Math.random() * 3 | 0)) % 5; Francis.play(['laugh', 'cheer', 'scare', 'no', 'cock'][this.pk], this.pk === 1 ? 1 : undefined); if (this.pk === 2) this.plumes.burst(p, 7); this.say('tap', 1.5);
  },

  /* ── Partie ── */
  start(resumed) {
    this.party = 0; if (!this.gl) { this.mood('pilote'); this.flat(); return; }
    Table.start(G, resumed && !!G.phase); Table.live = !G.phase; Francis.act = null; Francis.awayT = 0; Francis.idle = !G.phase; Francis.setMood(this.tension()); this.frame(); if (G.phase) return;
    Francis.lookAt(Table.world(0, Table.ys, .3), 1.1); later(950, () => { if (!Francis.act) Francis.play(resumed ? 'wave' : 'rub'); this.say(resumed ? 'back' : 'start', 2.4); });
  },
  /** Humeur de fond selon les essais restants */
  tension() { const n = G.maxTries - G.guesses.length; return n <= 1 ? 'panic' : n <= 3 ? 'worried' : 'calm'; },
  stir() { if (!this.gl) return; if (Francis.wake()) this.say('wake', 1.4); },
  select(i) { if (!this.gl) return; this.stir(); Table.sel = i; Francis.lookAt(Table.slotPos(i), 1.1); },
  place(i, c, from) {
    if (!this.gl) return; this.stir(); let f = null; if (from) { const r = from.getBoundingClientRect(); f = Table.local(r.left + r.width / 2, r.top + r.height / 2); const p = fromScreen(r.left + r.width / 2, r.top + r.height / 2, Cam.D - 3); Francis.lookAt(p, .3); setTimeout(() => Francis.lookAt(Table.slotPos(i), 1.2), 170); }
    Table.put(i, c, f); Table.sel = G.selIndex;
  },
  erase(i) { if (!this.gl) return; this.stir(); Table.drop(i); Francis.lookAt(Table.slotPos(i, .4), .8); Francis.bump(.7); },
  missing(i) { if (!this.gl) { this.mood('stupefait', 'shake'); return; } this.stir(); Francis.lookAt(Table.slotPos(i), 1.6); Francis.play('tap'); this.say('fill', 1.8); },
  /** Appelé à chaque changement de la rangée en cours */
  row(full) {
    if (!this.gl) { this.flat(); return; } Table.sel = G.selIndex; if (G.phase) { Table.live = false; return; }
    if (full && !this.full && !Table.seq) { this.full = true; const m = this.tension(); if (m === 'calm') Francis.setMood('ready'); later(620, () => { if (this.full && !Table.seq && !Francis.act) { Francis.play('nod'); if (Math.random() < .35) this.say('ready', 1.6); } }); }
    if (!full) { if (this.full && !Table.seq) Francis.setMood(this.tension()); this.full = false; }
  },
  submit(g, won, lost, end) {
    this.full = false; if (!this.gl) { this.flat(); const s = g.black + g.white; this.mood(won ? 'coeur' : lost ? 'triste' : s ? 'pilote' : 'stupefait', won ? 'jump' : 'shake'); if (end) later(won ? 900 : 700, end); return; }
    Bubble.hide(); Francis.wake(); Francis.act = null; Francis.idle = false; const best = G.best; G.best = Math.max(best, g.black * 2 + g.white); Francis.setMood(G.guesses.length >= G.maxTries && !won ? 'panic' : 'check'); if (end) Table.live = false;
    const f = flow; Table.submit(g, won || lost, () => { if (f !== flow) return; if (end) this.finish(won, end); else { Francis.idle = true; this.react(g, best); } });
  },
  /** Le verdict vient de tomber : la réaction dépend du progrès, pas seulement du score */
  react(g, best) {
    const s = g.black * 2 + g.white, sum = g.black + g.white, n = G.slots, left = G.maxTries - G.guesses.length, m = this.tension(), first = best < 0, p = Francis.spot('head'); Francis.setMood(m);
    if (!sum) { Francis.play('scare'); this.plumes.burst(p, 12); Gfx.shake = .5; this.say('zero', 2); }
    else if (g.black === n - 1) { Francis.play('cheer'); Parts.stars(p.x, p.y + .6, p.z + .8, 12); this.say('hot', 2); }
    else if (sum === n) { Francis.play('clap'); this.say('mixed', 2.4); }
    else if (first) { Francis.play(s >= n ? 'nod' : 'shrug'); if (s >= n) this.say('warm', 1.8); }
    else if (s > best) { Francis.play(pick(['nod', 'clap', 'wink'])); this.say('warm', 1.8); }
    else if (s === best) { Francis.play('shrug'); this.say('same', 1.6); }
    else { Francis.play(pick(['no', 'facepalm', 'laugh'])); this.say('cold', 1.8); }
    if (left === 1) later(2100, () => { this.say('last', 2.4); }); else if (left === 3 || left === 2) later(2100, () => { this.say('few', 2, left); });
  },
  /** Fin de manche : les bérets s'envolent, puis la fenêtre s'ouvre */
  finish(won, open) {
    if (!this.gl) { this.mood(won ? 'coeur' : 'triste', won ? 'jump' : 'shake'); open(); return; }
    Table.live = false; Francis.idle = false; Table.reveal(G.secret, won); const p = Francis.spot('head');
    if (won) { Francis.setMood('joy'); Francis.play('cock', 1.9); this.say('win', 2.2); Gfx.flash = calm ? 0 : .22; this.party = 4.5; this.plumes.burst(p, 10); }
    else { Francis.setMood('sad'); this.say('lose', 2.4); }
    later(won ? 1900 : 1700, open);
  },
  /** Indice : clin d'œil, il attrape l'œuf et le lance dans la bonne case */
  hint(i, c) {
    if (!this.gl) { this.flat(); return; } this.stir(); Table.drop(i); const g = G, f = flow; Francis.onToss = () => { if (f !== flow || G !== g || G.phase || G.current[i] !== c || Table.seq) return; const h = Francis.spot('hand'); Table.put(i, c, Table.g.worldToLocal(h)); const e = Table.cur.eggs[i]; e.dur = .6; Parts.stars(h.x, h.y, h.z + .2, 6); Francis.lookAt(Table.slotPos(i), 1.4); };
    Francis.play('toss'); this.say('hint', 2.2);
  },

  /* ── Plateau à plat ── */
  mood(k, cls) { const m = el('flatCoq'); m.src = `assets/coq_${k}.png`; m.className = ''; if (cls) { void m.offsetWidth; m.className = cls; } },
  flat() {
    if (!G) return; const egg = (c, x = '') => c == null ? `<span class="fegg no ${x}"></span>` : `<span class="fegg ${x}" style="background-color:${COLORS[c]}"></span>`;
    el('flatSecret').innerHTML = G.secret.map(c => G.phase ? egg(c) : '<span class="fegg q">?</span>').join('');
    const row = (P, i, g) => `<div class="frow${g ? '' : ' on'}"><b>${i + 1}</b><div class="pg">${P.map((c, k) => egg(c, !g && k === G.selIndex ? 'sel' : '')).join('')}</div><div class="fb">${P.map((_, k) => `<i class="${g ? k < g.black ? 'good' : k < g.black + g.white ? 'near' : '' : ''}"></i>`).join('')}</div></div>`;
    el('flatRows').innerHTML = G.guesses.map((g, i) => row(g.pegs, i, g)).join('') + (G.phase ? '' : row(G.current, G.guesses.length)); el('flatRows').querySelectorAll('.frow.on .fegg').forEach((e, i) => { e.onclick = () => { G.selIndex = i; renderRow(); }; }); const last = el('flatRows').lastChild; if (last) last.scrollIntoView({ block: 'nearest' });
  }
};
const t_ = k => I18N[lang].say[k][0];

/* =====================================================================
   INIT
   ===================================================================== */
window.addEventListener('load', () => {
  if (tg) { tg.ready(); tg.expand(); }
  Stage.init();
  setLang(lang); show('screenMenu');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Stage.frame());
  detectHolder();
});
